window.ResultsView = {
    lockedSkill: null,

    render() {
        const data = AppState.recommendations;

        if (!data || data.status === 'error') {
            return `
            <div class="max-w-3xl mx-auto space-y-4 view-transition-in">
                <div>
                    <a href="#/input"
                        class="back-link inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-blue-600 py-1.5 pr-2 rounded-lg transition-colors">
                        <i class="fa-solid fa-arrow-left text-xs"></i>
                        <span>กลับหน้ากรอกทักษะ</span>
                    </a>
                </div>
                <div class="bg-white border border-slate-200 rounded-3xl p-8 sm:p-12 text-center space-y-4">
                    <div class="space-y-1.5 max-w-md mx-auto">
                        <h1 class="text-xl font-bold text-slate-900">ยังไม่มีผลการแนะนำ</h1>
                        <p class="text-sm text-slate-500">
                            กรอกทักษะก่อน แล้วผลกลุ่มอาชีพและตำแหน่งงาน Top 5 จะแสดงที่นี่
                        </p>
                    </div>
                    <a href="#/input" class="btn-primary-blue min-h-[44px] px-6 py-2.5 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2">
                        <i class="fa-solid fa-arrow-left text-xs"></i>
                        <span>ไปหน้ากรอกทักษะ</span>
                    </a>
                </div>
            </div>
            `;
        }

        const targetAnalysis = data.target_career_analysis;
        const skillMatches = data.skill_matched_recommendations || [];
        const top5 = skillMatches.slice(0, 5);
        const validatedSkills = data.validated_skills || AppState.userSkills || [];
        const userSkillSet = new Set(validatedSkills.map(s => s.toLowerCase()));
        if (this.lockedSkill && !userSkillSet.has(this.lockedSkill)) {
            this.lockedSkill = null;
        }
        const featuredJob = top5[0] || null;
        const gridJobs = top5.slice(1, 5);

        return `
        <div class="max-w-5xl mx-auto space-y-6 sm:space-y-7 view-transition-in">

            <section class="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-3">
                <div class="flex items-center justify-between gap-3">
                    <h2 class="text-base font-bold text-slate-900">
                        ทักษะที่กรอก (${validatedSkills.length})
                    </h2>
                    <a href="#/input" class="text-sm font-semibold text-blue-600 hover:underline inline-flex items-center gap-1.5 shrink-0">
                        <i class="fa-solid fa-pen text-xs"></i>
                        <span>แก้ไขทักษะ</span>
                    </a>
                </div>
                <div class="flex flex-wrap items-center gap-2">
                    ${validatedSkills.map(s => {
                        const lower = s.toLowerCase();
                        const isLocked = this.lockedSkill === lower;
                        const escapedAttr = ApiClient.escapeHTML(s).replace(/'/g, "\\'");
                        return `
                        <button type="button"
                            data-skill-pill="${ApiClient.escapeHTML(lower)}"
                            aria-pressed="${isLocked ? 'true' : 'false'}"
                            onmouseenter="ResultsView.highlightBySkill('${escapedAttr}')"
                            onmouseleave="ResultsView.clearSkillHighlight()"
                            onclick="ResultsView.toggleSkillLock('${escapedAttr}')"
                            class="px-3.5 py-1.5 rounded-xl text-sm font-semibold font-english transition-colors cursor-pointer ${isLocked ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-700'}"
                            title="ชี้หรือกดเพื่อไฮไลต์งานที่ใช้ทักษะนี้">
                            ${ApiClient.escapeHTML(s)}
                        </button>`;
                    }).join('')}
                </div>
            </section>

            ${targetAnalysis ? this.renderHeroCareerCard(targetAnalysis) : ''}

            ${top5.length > 0 ? `
                <section class="space-y-4">
                    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-1">
                        <h2 class="text-lg sm:text-xl font-bold text-slate-900">
                            Top ${top5.length} ตำแหน่งงานที่เหมาะกับคุณ
                        </h2>
                        <p class="text-xs sm:text-sm text-slate-500">
                            ชี้หรือกดทักษะด้านบนเพื่อไฮไลต์งานที่ใช้ทักษะนั้น
                        </p>
                    </div>

                    <div class="space-y-4">
                        ${featuredJob ? this.renderDarkJobCard(featuredJob, 0, true) : ''}

                        ${gridJobs.length > 0 ? `
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                ${gridJobs.map((job, i) => this.renderDarkJobCard(job, i + 1, false)).join('')}
                            </div>
                        ` : ''}
                    </div>
                </section>
            ` : ''}

            <details id="allGroupsDetails" class="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
                <summary class="py-1 text-sm font-semibold text-blue-600 cursor-pointer select-none">
                    ดูคีย์เวิร์ดและความน่าจะเป็นของทั้ง 8 กลุ่มอาชีพ
                </summary>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-4 mt-4 border-t border-slate-100">
                    ${this.renderAllGroupsKeywords(targetAnalysis, userSkillSet)}
                </div>
            </details>

        </div>
        `;
    },

    renderHeroCareerCard(analysis) {
        const theme = JobComponents.getRoleTheme(analysis.target_role_id);
        const meta = JobComponents.getRoleMeta(analysis.target_role_id);
        const imageUrl = (meta && meta.image_url) || theme.imageUrl;

        return `
        <section data-role="${ApiClient.escapeHTML(analysis.target_role_id)}"
            class="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div class="flex items-center gap-3.5 sm:gap-4 min-w-0">
                <img src="${ApiClient.escapeHTML(imageUrl)}"
                     alt="${ApiClient.escapeHTML(analysis.target_role_title)}"
                     class="w-16 h-12 sm:w-20 sm:h-14 rounded-xl border border-slate-100 bg-slate-50 object-cover shrink-0">
                <div class="min-w-0 space-y-1">
                    <span class="role-badge inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold">
                        กลุ่มอาชีพ มคอ.2 · อันดับ 1 จาก 8
                    </span>
                    <h1 class="text-xl sm:text-2xl font-bold text-slate-900 leading-tight break-words">
                        ${ApiClient.escapeHTML(analysis.target_role_id)} ${ApiClient.escapeHTML(analysis.target_role_title)}
                    </h1>
                    <p class="text-xs sm:text-sm text-slate-500 break-words">
                        ${ApiClient.escapeHTML(analysis.target_role_en || '')}
                    </p>
                </div>
            </div>

            <div class="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                <div class="text-sm sm:text-base font-bold text-slate-900 font-english">
                    ${analysis.predicted_confidence}%
                </div>
                <button type="button" onclick="ResultsView.openAllGroups()"
                    class="text-xs sm:text-sm font-semibold text-blue-600 hover:underline cursor-pointer">
                    ดูทั้ง 8 กลุ่ม
                </button>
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

    renderCardPattern(index) {
        const patterns = [
            `<svg class="w-full h-full ag-float-slow" viewBox="0 0 600 260" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden="true">
                <g stroke="#38bdf8" stroke-opacity="0.22" stroke-width="1">
                    <line x1="70" y1="60" x2="170" y2="115"/>
                    <line x1="170" y1="115" x2="290" y2="55"/>
                    <line x1="290" y1="55" x2="430" y2="130"/>
                    <line x1="430" y1="130" x2="540" y2="70"/>
                    <line x1="170" y1="115" x2="260" y2="205"/>
                    <line x1="430" y1="130" x2="365" y2="215"/>
                    <line x1="430" y1="130" x2="525" y2="195"/>
                </g>
                <g fill="#2dd4bf" class="ag-pulse-soft">
                    <circle cx="70" cy="60" r="4" fill-opacity="0.55"/>
                    <circle cx="170" cy="115" r="5" fill-opacity="0.7"/>
                    <circle cx="290" cy="55" r="3.5" fill-opacity="0.6"/>
                    <circle cx="430" cy="130" r="6" fill-opacity="0.75"/>
                    <circle cx="540" cy="70" r="4" fill-opacity="0.55"/>
                    <circle cx="260" cy="205" r="3.5" fill-opacity="0.5"/>
                    <circle cx="365" cy="215" r="3" fill-opacity="0.55"/>
                    <circle cx="525" cy="195" r="4" fill-opacity="0.6"/>
                </g>
                <circle cx="430" cy="130" r="52" stroke="#38bdf8" stroke-opacity="0.12" stroke-width="1.5"/>
                <circle cx="430" cy="130" r="92" stroke="#38bdf8" stroke-opacity="0.07" stroke-width="1"/>
            </svg>`,
            `<svg class="w-full h-full ag-float-slow" viewBox="0 0 420 260" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden="true">
                <g stroke="#60a5fa" stroke-opacity="0.28" stroke-width="2.5" stroke-linecap="round">
                    <line x1="40" y1="45" x2="58" y2="28"/>
                    <line x1="120" y1="30" x2="132" y2="55"/>
                    <line x1="210" y1="42" x2="232" y2="42"/>
                    <line x1="310" y1="28" x2="296" y2="54"/>
                    <line x1="378" y1="52" x2="395" y2="34"/>
                    <line x1="78" y1="108" x2="96" y2="94"/>
                    <line x1="172" y1="98" x2="188" y2="118"/>
                    <line x1="264" y1="92" x2="250" y2="116"/>
                    <line x1="342" y1="112" x2="366" y2="104"/>
                    <line x1="30" y1="168" x2="54" y2="168"/>
                    <line x1="138" y1="165" x2="122" y2="188"/>
                    <line x1="232" y1="158" x2="246" y2="182"/>
                    <line x1="322" y1="176" x2="340" y2="156"/>
                    <line x1="384" y1="178" x2="396" y2="202"/>
                </g>
                <g fill="#38bdf8" fill-opacity="0.12" class="ag-pulse-soft">
                    <circle cx="340" cy="60" r="46"/>
                    <circle cx="80" cy="195" r="34"/>
                </g>
            </svg>`,
            `<svg class="w-full h-full ag-float-slow" viewBox="0 0 420 260" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden="true">
                <g stroke="#38bdf8" stroke-opacity="0.24" stroke-width="1.2">
                    <polygon points="75,40 97,52 97,76 75,88 53,76 53,52" fill="#0ea5e9" fill-opacity="0.12"/>
                    <polygon points="185,22 207,34 207,58 185,70 163,58 163,34" fill="#38bdf8" fill-opacity="0.09"/>
                    <polygon points="295,46 317,58 317,82 295,94 273,82 273,58" fill="#0ea5e9" fill-opacity="0.14"/>
                    <polygon points="375,20 397,32 397,56 375,68 353,56 353,32" fill="#38bdf8" fill-opacity="0.08"/>
                    <polygon points="130,110 152,122 152,146 130,158 108,146 108,122" fill="#38bdf8" fill-opacity="0.1"/>
                    <polygon points="245,120 267,132 267,156 245,168 223,156 223,132" fill="#0ea5e9" fill-opacity="0.12"/>
                    <polygon points="355,112 377,124 377,148 355,160 333,148 333,124" fill="#38bdf8" fill-opacity="0.1"/>
                    <polygon points="295,188 317,200 317,224 295,236 273,224 273,200" fill="#0ea5e9" fill-opacity="0.12"/>
                </g>
            </svg>`,
            `<svg class="w-full h-full ag-float-slow" viewBox="0 0 420 260" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden="true">
                <g stroke="#38bdf8" stroke-width="1.2">
                    <circle cx="315" cy="95" r="32" stroke-opacity="0.28"/>
                    <circle cx="315" cy="95" r="64" stroke-opacity="0.2"/>
                    <circle cx="315" cy="95" r="98" stroke-opacity="0.14" stroke-dasharray="5 6"/>
                    <circle cx="315" cy="95" r="136" stroke-opacity="0.08"/>
                </g>
                <g fill="#7dd3fc" class="ag-pulse-soft">
                    <circle cx="315" cy="95" r="4" fill-opacity="0.8"/>
                    <circle cx="255" cy="70" r="3" fill-opacity="0.65"/>
                    <circle cx="362" cy="140" r="3.5" fill-opacity="0.6"/>
                    <circle cx="225" cy="135" r="2.5" fill-opacity="0.5"/>
                </g>
            </svg>`,
            `<svg class="w-full h-full ag-float-slow" viewBox="0 0 420 260" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden="true">
                <g fill="#60a5fa" fill-opacity="0.28">
                    <circle cx="52" cy="36" r="2"/><circle cx="102" cy="36" r="2"/><circle cx="152" cy="36" r="2"/><circle cx="202" cy="36" r="2"/><circle cx="252" cy="36" r="2"/><circle cx="302" cy="36" r="2"/><circle cx="352" cy="36" r="2"/>
                    <circle cx="52" cy="82" r="2"/><circle cx="102" cy="82" r="2"/><circle cx="152" cy="82" r="2"/><circle cx="202" cy="82" r="2"/><circle cx="252" cy="82" r="2"/><circle cx="302" cy="82" r="2"/><circle cx="352" cy="82" r="2"/>
                    <circle cx="52" cy="128" r="2"/><circle cx="102" cy="128" r="2"/><circle cx="152" cy="128" r="2"/><circle cx="202" cy="128" r="2"/><circle cx="252" cy="128" r="2"/><circle cx="302" cy="128" r="2"/><circle cx="352" cy="128" r="2"/>
                    <circle cx="52" cy="174" r="2"/><circle cx="102" cy="174" r="2"/><circle cx="152" cy="174" r="2"/><circle cx="202" cy="174" r="2"/><circle cx="252" cy="174" r="2"/><circle cx="302" cy="174" r="2"/><circle cx="352" cy="174" r="2"/>
                </g>
                <path d="M0 155 C90 110, 170 205, 270 140 C340 96, 390 120, 420 105" stroke="#38bdf8" stroke-opacity="0.28" stroke-width="1.6"/>
                <path d="M0 185 C100 138, 190 230, 300 162 C355 128, 395 148, 420 132" stroke="#2dd4bf" stroke-opacity="0.18" stroke-width="1.2"/>
            </svg>`
        ];
        return patterns[index % patterns.length];
    },

    renderDarkJobCard(job, index, isFeatured) {
        const bgColors = ['#07131d', '#0b1226', '#081524', '#091628', '#0c1626'];
        const accentColors = ['#2dd4bf', '#60a5fa', '#38bdf8', '#7dd3fc', '#93c5fd'];
        const bgColor = bgColors[index % bgColors.length];
        const accent = accentColors[index % accentColors.length];
        const score = Math.max(0, Math.min(100, Number(job.score) || 0));
        const matchedDisplay = job.matched_skills || [];
        const matchedSkills = matchedDisplay.map(s => String(s).toLowerCase());
        const missingSkills = job.missing_skills || [];
        const totalSkills = matchedDisplay.length + missingSkills.length;
        const matchedAttr = ApiClient.escapeHTML(matchedSkills.join('|'));

        return `
        <article
            class="ag-job-card ag-card-reveal flex flex-col justify-between gap-4 ${isFeatured ? 'p-5 sm:p-6 min-h-[185px]' : 'p-5 min-h-[175px]'}"
            style="background-color: ${bgColor}; animation-delay: ${index * 80}ms;"
            data-matched-skills="${matchedAttr}">

            <div class="ag-pattern-layer">
                ${this.renderCardPattern(index)}
            </div>
            <div class="ag-card-spotlight"></div>

            <div class="relative z-10 flex flex-wrap items-center justify-between gap-2">
                <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border border-white/15 bg-white/10 text-white">
                    ${isFeatured ? 'อันดับ #1 · ตรงกับคุณที่สุด' : `อันดับ #${index + 1}`}
                </span>
                <span class="text-sm sm:text-base font-bold font-english" style="color: ${accent};">
                    ตรงกัน <span data-count-up="${score}">0</span>% <span class="text-xs opacity-75">(${matchedDisplay.length}/${totalSkills})</span>
                </span>
            </div>

            <div class="relative z-10 space-y-3">
                <h3 class="${isFeatured ? 'text-xl sm:text-2xl' : 'text-lg sm:text-xl'} font-bold text-white leading-snug break-words">
                    ${ApiClient.escapeHTML(this.cleanJobTitle(job.title))}
                </h3>

                <div class="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div class="h-full rounded-full transition-all duration-700 ease-out"
                         style="width: 0%; background-color: ${accent};"
                         data-progress-bar data-target-width="${score}%"></div>
                </div>

                <div class="space-y-2 text-xs">
                    ${matchedDisplay.length > 0 ? `
                        <div class="flex flex-wrap items-center gap-1.5">
                            <span class="text-slate-400">ตรงแล้ว:</span>
                            ${matchedDisplay.map(s => `
                                <span class="px-2 py-0.5 rounded-md font-english bg-emerald-500/15 text-emerald-300 border border-emerald-400/25">
                                    ${ApiClient.escapeHTML(s)}
                                </span>
                            `).join('')}
                        </div>
                    ` : ''}
                    <div class="flex flex-wrap items-center gap-1.5">
                        <span class="text-slate-400">ฝึกเพิ่ม:</span>
                        ${missingSkills.length > 0
                            ? missingSkills.map(s => `
                                <span class="px-2 py-0.5 rounded-md font-english bg-white/10 text-slate-100 border border-white/15">
                                    ${ApiClient.escapeHTML(s)}
                                </span>
                            `).join('')
                            : `<span class="px-2.5 py-0.5 rounded-md font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">ทักษะครบถ้วน</span>`
                        }
                    </div>
                </div>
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

    applySkillHighlight(skill) {
        const target = String(skill || '').trim().toLowerCase();
        const cards = document.querySelectorAll('#router-view .ag-job-card');
        if (!target) {
            cards.forEach(card => {
                card.classList.remove('ag-card-highlighted', 'ag-card-dimmed');
            });
            return;
        }
        let matchCount = 0;
        cards.forEach(card => {
            const list = (card.getAttribute('data-matched-skills') || '').split('|').filter(Boolean);
            if (list.includes(target)) matchCount++;
        });
        if (matchCount === 0) {
            cards.forEach(card => {
                card.classList.remove('ag-card-highlighted', 'ag-card-dimmed');
            });
            return;
        }
        cards.forEach(card => {
            const list = (card.getAttribute('data-matched-skills') || '').split('|').filter(Boolean);
            if (list.includes(target)) {
                card.classList.add('ag-card-highlighted');
                card.classList.remove('ag-card-dimmed');
            } else {
                card.classList.remove('ag-card-highlighted');
                card.classList.add('ag-card-dimmed');
            }
        });
    },

    syncSkillPillsUI() {
        const pills = document.querySelectorAll('#router-view [data-skill-pill]');
        pills.forEach(btn => {
            const skill = btn.getAttribute('data-skill-pill') || '';
            const isActive = this.lockedSkill === skill;
            btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
            btn.classList.toggle('bg-blue-600', isActive);
            btn.classList.toggle('text-white', isActive);
            btn.classList.toggle('bg-slate-100', !isActive);
            btn.classList.toggle('text-slate-700', !isActive);
            btn.classList.toggle('hover:bg-blue-50', !isActive);
            btn.classList.toggle('hover:text-blue-700', !isActive);
        });
    },

    highlightBySkill(skill) {
        this.applySkillHighlight(skill);
    },

    toggleSkillLock(skill) {
        const target = String(skill || '').trim().toLowerCase();
        if (!target) return;
        this.lockedSkill = this.lockedSkill === target ? null : target;
        this.syncSkillPillsUI();
        this.applySkillHighlight(this.lockedSkill || '');
    },

    clearSkillHighlight() {
        this.applySkillHighlight(this.lockedSkill || '');
    },

    openAllGroups() {
        const details = document.getElementById('allGroupsDetails');
        if (details) {
            details.open = true;
            details.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    },

    initCardMotion() {
        const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const cards = document.querySelectorAll('#router-view .ag-job-card');

        if (!reduced) {
            cards.forEach(card => {
                card.addEventListener('mousemove', (e) => {
                    const rect = card.getBoundingClientRect();
                    card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
                    card.style.setProperty('--my', `${e.clientY - rect.top}px`);
                });
            });
        }

        const bars = document.querySelectorAll('#router-view [data-progress-bar]');
        setTimeout(() => {
            bars.forEach(bar => {
                bar.style.width = bar.getAttribute('data-target-width');
            });
        }, reduced ? 0 : 80);

        const counters = document.querySelectorAll('#router-view [data-count-up]');
        counters.forEach(el => {
            const targetVal = Number(el.getAttribute('data-count-up')) || 0;
            if (reduced || targetVal === 0) {
                el.textContent = String(targetVal);
                return;
            }
            const duration = 680;
            const start = performance.now();
            const tick = (now) => {
                const progress = Math.min(1, (now - start) / duration);
                const eased = 1 - Math.pow(1 - progress, 3);
                el.textContent = String(Math.round(targetVal * eased));
                if (progress < 1) {
                    requestAnimationFrame(tick);
                } else {
                    el.textContent = String(targetVal);
                }
            };
            requestAnimationFrame(tick);
        });
        this.syncSkillPillsUI();
        if (this.lockedSkill) {
            this.applySkillHighlight(this.lockedSkill);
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
                            this.initCardMotion();
                        }
                    }
                }
            }).catch(() => { });
            return;
        }
        this.initCardMotion();
    }
};
