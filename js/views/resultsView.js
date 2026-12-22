window.ResultsView = {
    showAllJobs: false,
    simulatedMissing: {},
    lastResultKey: null,

    getResultKey(data) {
        if (!data) return '';
        const skills = (data.validated_skills || []).join('|');
        const roleId = (data.target_career_analysis && data.target_career_analysis.target_role_id) || '';
        return `${roleId}::${skills}`;
    },

    render() {
        const data = AppState.recommendations;

        if (!data || data.status === 'error') {
            return `
            <div class="max-w-3xl mx-auto space-y-4 view-transition-in">
                <div>
                    <a href="#/input"
                        class="back-link inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600 py-1.5 pr-2 rounded-lg transition-colors">
                        <i class="fa-solid fa-arrow-left text-[11px]"></i>
                        <span>กลับหน้ากรอกทักษะ</span>
                    </a>
                </div>
                <div class="bg-white border border-slate-200 rounded-xl p-6 sm:p-10 text-center space-y-4">
                    <div class="space-y-1.5 max-w-md mx-auto">
                        <h1 class="text-lg sm:text-xl font-bold text-slate-900">ยังไม่มีผลการแนะนำ</h1>
                        <p class="text-sm text-slate-500">
                            กรอกทักษะก่อน แล้วผลกลุ่มอาชีพและตำแหน่งงาน Top 5 จะแสดงที่นี่
                        </p>
                    </div>
                    <a href="#/input" class="btn-primary-blue min-h-[44px] px-5 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2">
                        <i class="fa-solid fa-arrow-left text-xs"></i>
                        <span>ไปหน้ากรอกทักษะ</span>
                    </a>
                </div>
            </div>
            `;
        }

        const resultKey = this.getResultKey(data);
        if (resultKey !== this.lastResultKey) {
            this.simulatedMissing = {};
            this.lastResultKey = resultKey;
        }

        const targetAnalysis = data.target_career_analysis;
        const skillMatches = data.skill_matched_recommendations || [];
        const validatedSkills = data.validated_skills || AppState.userSkills || [];
        const userSkillSet = new Set(validatedSkills.map(s => s.toLowerCase()));
        const visibleJobs = this.showAllJobs ? skillMatches : skillMatches.slice(0, 5);

        return `
        <div class="w-full space-y-4 sm:space-y-5 view-transition-in">

            <div>
                <a href="#/input"
                    class="back-link inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-blue-600 py-1.5 pr-2 rounded-lg transition-colors">
                    <i class="fa-solid fa-arrow-left text-xs"></i>
                    <span>กลับหน้ากรอกทักษะ</span>
                </a>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
                <div class="lg:col-span-5 space-y-4 sm:space-y-5 lg:sticky lg:top-20">
                    <section class="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3">
                        <div class="flex items-center justify-between gap-2 text-sm">
                            <span class="font-semibold text-slate-700">
                                ทักษะที่คุณกรอก (${validatedSkills.length})
                            </span>
                            <a href="#/input" class="font-semibold text-blue-600 hover:underline">
                                แก้ไข
                            </a>
                        </div>
                        <div class="flex flex-wrap gap-2">
                            ${validatedSkills.map(s => `
                                <span class="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-xs sm:text-sm font-english">
                                    ${ApiClient.escapeHTML(s)}
                                </span>
                            `).join('')}
                        </div>
                    </section>

                    ${targetAnalysis ? this.renderRecommendedGroupCard(targetAnalysis, userSkillSet) : ''}
                </div>

                <div class="lg:col-span-7 space-y-4 sm:space-y-5">
                    <section class="space-y-3.5">
                        <div class="flex flex-wrap items-center justify-between gap-2">
                            <div class="space-y-0.5">
                                <h2 class="text-lg font-bold text-slate-900">
                                    ตำแหน่งงานที่เหมาะกับคุณ (Top ${visibleJobs.length})
                                </h2>
                                <p class="text-xs sm:text-sm text-slate-500">
                                    เทียบทักษะที่มีกับที่ควรฝึกเพิ่ม — คลิกทักษะที่ขาดเพื่อลองจำลองคะแนนได้ทันที
                                </p>
                            </div>
                        </div>

                        <div class="space-y-3.5">
                            ${visibleJobs.map((job, idx) => this.renderJobMatchCard(job, idx)).join('')}
                        </div>

                        ${skillMatches.length > 5 ? `
                            <div class="pt-1 text-center">
                                <button type="button" onclick="ResultsView.toggleShowAllJobs()"
                                    class="btn-secondary-blue w-full sm:w-auto px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer">
                                    ${this.showAllJobs ? 'แสดง Top 5' : `ดูเพิ่มทั้งหมด (${skillMatches.length} อันดับ)`}
                                </button>
                            </div>
                        ` : ''}
                    </section>

                    <details class="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5">
                        <summary class="py-1 text-sm font-semibold text-blue-600 cursor-pointer select-none">
                            ดูคีย์เวิร์ดและความน่าจะเป็นของทั้ง 8 กลุ่มอาชีพ
                        </summary>
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-4 mt-4 border-t border-slate-100">
                            ${this.renderAllGroupsKeywords(targetAnalysis, userSkillSet)}
                        </div>
                    </details>
                </div>
            </div>

        </div>
        `;
    },

    renderRecommendedGroupCard(analysis, userSkillSet) {
        const theme = JobComponents.getRoleTheme(analysis.target_role_id);
        const meta = JobComponents.getRoleMeta(analysis.target_role_id);
        const imageUrl = (meta && meta.image_url) || theme.imageUrl;
        const groupKeywords = JobComponents.getRoleKeywords(analysis.target_role_id);

        return `
        <section data-role="${ApiClient.escapeHTML(analysis.target_role_id)}"
            class="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div class="role-top-bar"></div>
            <div class="p-5 space-y-4">
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <span class="role-badge text-xs font-bold px-3 py-1 rounded-full">
                        กลุ่มอาชีพ มคอ.2 · อันดับ 1 จาก 8
                    </span>
                    <span class="text-xs sm:text-sm font-bold text-slate-700 font-english">
                        ${analysis.predicted_confidence}%
                    </span>
                </div>

                <div class="flex items-start gap-3.5 sm:gap-4">
                    <img src="${ApiClient.escapeHTML(imageUrl)}"
                         alt="${ApiClient.escapeHTML(analysis.target_role_title)}"
                         class="w-16 h-12 sm:w-24 sm:h-16 rounded-xl border border-slate-100 bg-slate-50 object-cover shrink-0">
                    <div class="min-w-0 flex-1 space-y-1">
                        <h1 class="text-lg sm:text-2xl font-bold text-slate-900 leading-snug break-words">
                            ${ApiClient.escapeHTML(analysis.target_role_id)} ${ApiClient.escapeHTML(analysis.target_role_title)}
                        </h1>
                        <p class="text-sm text-slate-600">
                            ${ApiClient.escapeHTML(analysis.target_role_en || '')}
                        </p>
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-2.5">
                    <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
                        <div class="text-xs text-slate-500">ความน่าจะเป็นอันดับ 1</div>
                        <div class="text-lg font-bold font-english text-slate-900 mt-0.5">${analysis.predicted_confidence}%</div>
                    </div>
                    <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
                        <div class="text-xs text-slate-500">ความพร้อมแกนหลัก</div>
                        <div class="text-lg font-bold font-english text-slate-900 mt-0.5">${analysis.matched_skills.length}/${analysis.total_skills_count}</div>
                    </div>
                </div>

                ${groupKeywords.length > 0 ? `
                    <div class="border-t border-slate-100 pt-3.5 space-y-2">
                        <div class="text-xs sm:text-sm font-semibold text-slate-500">5 ทักษะโดดเด่นของกลุ่มอาชีพ</div>
                        <div class="flex flex-wrap gap-2">
                            ${groupKeywords.map(kw => {
                                const matched = userSkillSet.has(kw.toLowerCase());
                                return `
                                <span class="px-2.5 py-1 rounded-lg text-xs sm:text-sm font-english ${matched ? 'role-tab-active font-semibold' : 'bg-slate-50 text-slate-700 border border-slate-200'}">
                                    ${ApiClient.escapeHTML(kw)}
                                </span>`;
                            }).join('')}
                        </div>
                    </div>
                ` : ''}
            </div>
        </section>
        `;
    },

    cleanJobTitle(title) {
        const raw = String(title || '').trim();
        const cleaned = raw
            .replace(/\((?:Pathum Thani|Chonburi|On Site[^)]*|PFSISTH\s*)\)/gi, '')
            .replace(/\s*-\s*(?:Chiang Mai|MRT\s*Phet[a-z]*|Vnet ESG Park[^)]*)/gi, '')
            .replace(/\s*Based in\s+[A-Za-z0-9\s]+$/i, '')
            .replace(/\s{2,}/g, ' ')
            .replace(/[\s\-–|,/]+$/g, '')
            .trim();
        return cleaned || raw;
    },

    renderJobMatchCard(job, index) {
        const jobKey = String(job.job_id || `idx-${index}`);
        const baseMatched = job.matched_skills || [];
        const baseMissing = job.missing_skills || [];
        const total = Math.max(1, job.total_skills_count || (baseMatched.length + baseMissing.length));
        const simSet = this.simulatedMissing[jobKey] || new Set();

        const simulatedList = baseMissing.filter(s => simSet.has(s));
        const remainingMissing = baseMissing.filter(s => !simSet.has(s));
        const liveMatchedCount = baseMatched.length + simulatedList.length;
        const liveScore = Math.min(100, Math.round((liveMatchedCount / total) * 100));
        const scoreDelta = liveScore - (Number(job.score) || 0);

        return `
        <article class="interactive-card bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex flex-wrap items-center gap-2">
                    <span class="bg-slate-100 text-slate-700 text-xs sm:text-sm font-semibold px-3 py-0.5 rounded-full">
                        อันดับ #${index + 1}
                    </span>
                    <span class="text-xs sm:text-sm text-slate-500 font-english">
                        ${liveMatchedCount}/${total} ทักษะ
                    </span>
                </div>
                <div class="flex items-center gap-2">
                    ${scoreDelta > 0 ? `
                        <span class="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full text-xs font-bold font-english">
                            +${scoreDelta}% จำลอง
                        </span>
                    ` : ''}
                    <span class="text-sm sm:text-base font-bold text-blue-600 font-english">
                        ตรงกัน ${liveScore}%
                    </span>
                </div>
            </div>

            <h3 class="text-base sm:text-lg font-bold text-slate-900 leading-snug break-words">
                ${ApiClient.escapeHTML(this.cleanJobTitle(job.title))}
            </h3>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-3 border-t border-slate-100">
                <div class="space-y-2">
                    <div class="text-xs sm:text-sm font-bold text-emerald-700">
                        ทักษะที่ตรงกันแล้ว (${liveMatchedCount})
                    </div>
                    <div class="flex flex-wrap gap-1.5">
                        ${baseMatched.map(s => `
                            <span class="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-lg text-xs sm:text-sm font-semibold font-english">
                                ${ApiClient.escapeHTML(s)}
                            </span>
                        `).join('')}
                        ${simulatedList.map(s => `
                            <button type="button"
                                data-job-key="${ApiClient.escapeHTML(jobKey)}"
                                data-skill="${ApiClient.escapeHTML(s)}"
                                onclick="ResultsView.handleSimulateClick(this)"
                                title="คลิกเพื่อยกเลิกการจำลองทักษะนี้"
                                class="skill-chip bg-emerald-50 text-emerald-700 border border-dashed border-emerald-300 px-2.5 py-1 rounded-lg text-xs sm:text-sm font-semibold font-english cursor-pointer">
                                ${ApiClient.escapeHTML(s)} (จำลอง)
                            </button>
                        `).join('')}
                        ${liveMatchedCount === 0 ? `<span class="text-xs text-slate-400">ยังไม่มีทักษะที่ตรงกัน</span>` : ''}
                    </div>
                </div>

                <div class="space-y-2">
                    <div class="flex items-center justify-between gap-2">
                        <span class="text-xs sm:text-sm font-bold text-sky-700">
                            ทักษะที่ควรฝึกเพิ่ม (${remainingMissing.length})
                        </span>
                        ${simSet.size > 0 ? `
                            <button type="button"
                                data-job-key="${ApiClient.escapeHTML(jobKey)}"
                                onclick="ResultsView.handleResetSimulation(this)"
                                class="text-xs font-semibold text-slate-500 hover:text-blue-600 cursor-pointer underline">
                                รีเซ็ตจำลอง
                            </button>
                        ` : ''}
                    </div>
                    <div class="flex flex-wrap gap-1.5">
                        ${remainingMissing.length > 0 ? remainingMissing.map(s => `
                            <button type="button"
                                data-job-key="${ApiClient.escapeHTML(jobKey)}"
                                data-skill="${ApiClient.escapeHTML(s)}"
                                onclick="ResultsView.handleSimulateClick(this)"
                                title="คลิกเพื่อจำลองคะแนนหากฝึกทักษะนี้เพิ่ม"
                                class="skill-chip bg-sky-50 text-sky-700 border border-sky-300 px-2.5 py-1 rounded-lg text-xs sm:text-sm font-semibold font-english cursor-pointer">
                                ${ApiClient.escapeHTML(s)}
                            </button>
                        `).join('') : `
                            <span class="inline-block bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-lg text-xs sm:text-sm font-semibold">
                                ทักษะครบถ้วนตามตำแหน่งนี้
                            </span>
                        `}
                    </div>
                </div>
            </div>
        </article>
        `;
    },

    handleSimulateClick(el) {
        if (!el) return;
        const jobKey = el.getAttribute('data-job-key');
        const skill = el.getAttribute('data-skill');
        if (!jobKey || !skill) return;

        if (!this.simulatedMissing[jobKey]) {
            this.simulatedMissing[jobKey] = new Set();
        }
        if (this.simulatedMissing[jobKey].has(skill)) {
            this.simulatedMissing[jobKey].delete(skill);
        } else {
            this.simulatedMissing[jobKey].add(skill);
        }
        this.rerenderKeepingScroll();
    },

    handleResetSimulation(el) {
        const jobKey = el ? el.getAttribute('data-job-key') : '';
        if (jobKey && this.simulatedMissing[jobKey]) {
            delete this.simulatedMissing[jobKey];
            this.rerenderKeepingScroll();
        }
    },

    rerenderKeepingScroll() {
        const y = window.scrollY;
        const container = document.getElementById('router-view');
        if (container) {
            container.innerHTML = this.render();
            window.scrollTo({ top: y, behavior: 'instant' });
        }
    },

    renderAllGroupsKeywords(analysis, userSkillSet) {
        const roles = [...(AppState.curriculumRoles || [])];
        const probs = (analysis && analysis.role_probabilities) || {};

        roles.sort((a, b) => (probs[b.id] || 0) - (probs[a.id] || 0));

        return roles.map(role => {
            const theme = JobComponents.getRoleTheme(role.id);
            const imageUrl = role.image_url || theme.imageUrl;
            const keywords = (role.keywords && role.keywords.length > 0) ? role.keywords : (role.core_skills || []);
            const prob = probs[role.id];
            const isTopTarget = analysis && analysis.target_role_id === role.id;

            return `
            <article data-role="${ApiClient.escapeHTML(role.id)}"
                class="rounded-xl overflow-hidden border ${isTopTarget ? 'border-blue-600' : 'border-slate-200'} bg-white">
                <div class="role-top-bar"></div>
                <div class="p-3.5 space-y-2.5">
                    <div class="flex items-start gap-3">
                        <img src="${ApiClient.escapeHTML(imageUrl)}"
                             alt="${ApiClient.escapeHTML(role.title)}"
                             class="w-16 h-12 rounded-lg border border-slate-100 bg-slate-50 object-cover shrink-0">
                        <div class="min-w-0 flex-1 space-y-0.5">
                            <div class="flex items-center justify-between gap-2 text-xs">
                                <span class="role-badge px-1.5 py-0.5 rounded font-bold font-english">${ApiClient.escapeHTML(role.id)}</span>
                                ${typeof prob === 'number' ? `<span class="font-bold text-slate-900 font-english">${prob}%</span>` : ''}
                            </div>
                            <h3 class="text-xs sm:text-sm font-bold text-slate-900 leading-snug break-words">
                                ${ApiClient.escapeHTML(role.title)} (${ApiClient.escapeHTML(role.en_title)})
                            </h3>
                        </div>
                    </div>

                    <div class="flex flex-wrap gap-1.5">
                        ${keywords.slice(0, 5).map(kw => {
                            const hasIt = userSkillSet.has(kw.toLowerCase());
                            return `
                            <span class="px-2 py-0.5 rounded text-xs font-english ${hasIt ? 'role-tab-active font-semibold' : 'bg-slate-50 text-slate-700 border border-slate-200'}">
                                ${ApiClient.escapeHTML(kw)}
                            </span>`;
                        }).join('')}
                    </div>
                </div>
            </article>
            `;
        }).join('');
    },

    toggleShowAllJobs() {
        this.showAllJobs = !this.showAllJobs;
        const container = document.getElementById('router-view');
        if (container) {
            container.innerHTML = this.render();
        }
    },

    onMount() {
        if (!AppState.recommendations && AppState.userSkills && AppState.userSkills.length > 0) {
            ApiClient.getRecommendations('', AppState.userSkills).then(data => {
                if (data && data.status !== 'error') {
                    AppState.setRecommendations(data);
                    if (AppRouter.currentRoute === '#/results') {
                        const container = document.getElementById('router-view');
                        if (container) {
                            container.innerHTML = this.render();
                        }
                    }
                }
            }).catch(() => { });
        }
    }
};
