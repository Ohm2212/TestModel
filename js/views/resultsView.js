window.ResultsView = {
    showAllJobs: false,

    render() {
        const data = AppState.recommendations;

        if (!data || data.status === 'error') {
            return `
            <div class="max-w-3xl mx-auto space-y-4 view-transition-in">
                <div>
                    <a href="#/input"
                        class="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600 py-1.5 pr-2 rounded-lg transition-colors">
                        <i class="fa-solid fa-arrow-left text-[11px]"></i>
                        <span>กลับหน้ากรอกทักษะ</span>
                    </a>
                </div>
                <div class="bg-white border border-slate-200 rounded-xl p-6 sm:p-10 text-center space-y-4">
                    <div class="space-y-1.5 max-w-md mx-auto">
                        <h1 class="text-lg sm:text-xl font-bold text-slate-900">ยังไม่มีผลการแนะนำ</h1>
                        <p class="text-sm text-slate-500">
                            กรอกทักษะในขั้นตอนที่ 2 ก่อน แล้วผลกลุ่มอาชีพและตำแหน่งงานจะแสดงที่นี่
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

        const targetAnalysis = data.target_career_analysis;
        const skillMatches = data.skill_matched_recommendations || [];
        const validatedSkills = data.validated_skills || AppState.userSkills || [];
        const userSkillSet = new Set(validatedSkills.map(s => s.toLowerCase()));
        const visibleJobs = this.showAllJobs ? skillMatches : skillMatches.slice(0, 3);

        return `
        <div class="w-full space-y-4 sm:space-y-5 view-transition-in">

            <div>
                <a href="#/input"
                    class="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-blue-600 py-1.5 pr-2 rounded-lg transition-colors">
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
                        <div class="flex items-center justify-between gap-2">
                            <h2 class="text-lg font-bold text-slate-900">
                                อาชีพ / ตำแหน่งงานที่เหมาะกับคุณ
                            </h2>
                            <span class="text-sm text-slate-500">
                                ${visibleJobs.length} อันดับ
                            </span>
                        </div>

                        <div class="space-y-3.5">
                            ${visibleJobs.map((job, idx) => this.renderJobMatchCard(job, idx)).join('')}
                        </div>

                        ${skillMatches.length > 3 ? `
                            <div class="pt-1 text-center">
                                <button type="button" onclick="ResultsView.toggleShowAllJobs()"
                                    class="btn-secondary-blue w-full sm:w-auto px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer">
                                    ${this.showAllJobs ? 'แสดง 3 อันดับแรก' : `ดูเพิ่มทั้งหมด (${skillMatches.length} อันดับ)`}
                                </button>
                            </div>
                        ` : ''}
                    </section>

                    <details class="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5">
                        <summary class="py-1 text-sm font-semibold text-blue-600 cursor-pointer select-none">
                            ดูคีย์เวิร์ดและรูปประกอบของทั้ง 8 กลุ่มอาชีพ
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
        <section class="bg-white border border-blue-200 rounded-2xl p-5 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="bg-blue-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
                    กลุ่มอาชีพ มคอ.2 · อันดับ 1 จาก 8
                </span>
                <span class="text-xs sm:text-sm font-bold text-blue-600">
                    ความน่าจะเป็นอันดับ 1 · ${analysis.predicted_confidence}% จาก 8 กลุ่ม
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
                        ${ApiClient.escapeHTML(analysis.target_role_en || '')} · ความพร้อมแกนหลัก ${analysis.matched_skills.length}/${analysis.total_skills_count}
                    </p>
                </div>
            </div>

            <div class="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                <div class="bg-blue-600 h-full rounded-full transition-all duration-500"
                     style="width: 0%" data-progress-bar data-target-width="${analysis.skill_readiness}%"></div>
            </div>

            ${groupKeywords.length > 0 ? `
                <div class="border-t border-slate-100 pt-3.5 space-y-2">
                    <div class="text-xs sm:text-sm font-semibold text-slate-500">คีย์เวิร์ดกลุ่มอาชีพ</div>
                    <div class="flex flex-wrap gap-2">
                        ${groupKeywords.map(kw => {
                            const matched = userSkillSet.has(kw.toLowerCase());
                            return `
                            <span class="px-2.5 py-1 rounded-lg text-xs sm:text-sm font-english ${matched ? 'bg-blue-600 text-white font-semibold' : 'bg-slate-50 text-slate-700 border border-slate-200'}">
                                ${ApiClient.escapeHTML(kw)}
                            </span>`;
                        }).join('')}
                    </div>
                </div>
            ` : ''}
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
        return `
        <article class="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="bg-slate-100 text-slate-700 text-xs sm:text-sm font-semibold px-3 py-0.5 rounded-full">
                    อาชีพแนะนำ #${index + 1}
                </span>
                <span class="text-sm sm:text-base font-bold text-blue-600">
                    ตรงกัน ${job.score}%
                </span>
            </div>

            <h3 class="text-base sm:text-lg font-bold text-slate-900 leading-snug break-words">
                ${ApiClient.escapeHTML(this.cleanJobTitle(job.title))}
            </h3>

            <div class="pt-3 border-t border-slate-100 space-y-2">
                ${job.missing_skills.length > 0 ? `
                    <div class="text-xs sm:text-sm font-bold text-sky-700">
                        ทักษะที่ควรฝึกเพิ่ม (${job.missing_skills.length})
                    </div>
                    <div class="flex flex-wrap gap-2">
                        ${job.missing_skills.map(s => `
                            <span class="bg-sky-50 text-sky-700 border border-sky-300 px-3 py-1 rounded-lg text-xs sm:text-sm font-semibold font-english">
                                ${ApiClient.escapeHTML(s)}
                            </span>
                        `).join('')}
                    </div>
                ` : `
                    <span class="inline-block bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-lg text-xs sm:text-sm font-semibold">
                        ทักษะครบถ้วนตามตำแหน่งนี้
                    </span>
                `}
            </div>
        </article>
        `;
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
            <article class="rounded-lg p-3.5 border ${isTopTarget ? 'border-blue-600' : 'border-slate-200'} space-y-2.5">
                <div class="flex items-start gap-3">
                    <img src="${ApiClient.escapeHTML(imageUrl)}"
                         alt="${ApiClient.escapeHTML(role.title)}"
                         class="w-16 h-12 rounded border border-slate-100 bg-slate-50 object-cover shrink-0">
                    <div class="min-w-0 flex-1">
                        <div class="flex items-center justify-between gap-2 text-[11px]">
                            <span class="font-bold text-blue-600 font-english">${ApiClient.escapeHTML(role.id)}</span>
                            ${typeof prob === 'number' ? `<span class="font-bold text-slate-900 font-english">${prob}%</span>` : ''}
                        </div>
                        <h3 class="text-xs font-bold text-slate-900 leading-snug break-words">
                            ${ApiClient.escapeHTML(role.title)} (${ApiClient.escapeHTML(role.en_title)})
                        </h3>
                    </div>
                </div>

                <div class="flex flex-wrap gap-1">
                    ${keywords.slice(0, 8).map(kw => {
                        const hasIt = userSkillSet.has(kw.toLowerCase());
                        return `
                        <span class="px-1.5 py-0.5 rounded text-[11px] font-english ${hasIt ? 'bg-blue-600 text-white font-semibold' : 'bg-slate-50 text-slate-700 border border-slate-200'}">
                            ${ApiClient.escapeHTML(kw)}
                        </span>`;
                    }).join('')}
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
            this.onMount();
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
                            this.animateBars();
                        }
                    }
                }
            }).catch(() => { });
            return;
        }
        this.animateBars();
    },

    animateBars() {
        setTimeout(() => {
            const bars = document.querySelectorAll('#router-view [data-progress-bar]');
            bars.forEach(bar => {
                bar.style.width = bar.getAttribute('data-target-width');
            });
        }, 50);
    }
};
