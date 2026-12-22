window.CareersView = {
    searchQuery: '',

    render() {
        return `
        <div class="space-y-4 sm:space-y-6 view-transition-in">

            <div>
                <a href="#/welcome"
                    class="back-link inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600 py-1.5 pr-2 rounded-lg transition-colors">
                    <i class="fa-solid fa-arrow-left text-[11px]"></i>
                    <span>กลับหน้าต้อนรับ</span>
                </a>
            </div>

            <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div class="space-y-1">
                    <p class="text-xs font-semibold text-blue-600">
                        หลักสูตร มคอ.2 สาขาเทคโนโลยีสารสนเทศ
                    </p>
                    <h1 class="text-xl sm:text-3xl font-bold text-slate-900">
                        8 กลุ่มอาชีพตามหลักสูตร มคอ.2
                    </h1>
                    <p class="text-sm text-slate-500">
                        สำรวจทักษะหลักของแต่ละสายงาน หรือกดลองใช้ทักษะเพื่อวิเคราะห์ตำแหน่งงานทันที
                    </p>
                </div>
                <a href="#/input"
                    class="btn-primary-blue w-full sm:w-auto min-h-[44px] sm:min-h-0 px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-1.5 shrink-0">
                    <span>เริ่มกรอกทักษะ</span>
                    <i class="fa-solid fa-arrow-right text-xs"></i>
                </a>
            </div>

            <div class="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-4">
                <div class="relative">
                    <input type="text" id="careersSearchInput"
                        placeholder="ค้นหากลุ่มอาชีพหรือทักษะ เช่น G1, Web, Python, SQL, Figma"
                        value="${ApiClient.escapeHTML(this.searchQuery)}"
                        oninput="CareersView.onSearchChange(this.value)"
                        class="w-full py-2.5 px-3.5 pl-9 text-base sm:text-sm border border-slate-300 rounded-lg bg-slate-50 focus:bg-white placeholder:text-slate-400">
                    <span class="absolute left-3 top-3 text-slate-400 text-xs pointer-events-none">
                        <i class="fa-solid fa-magnifying-glass"></i>
                    </span>
                </div>
            </div>

            <div id="careersGrid" class="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5"></div>

        </div>
        `;
    },

    getFilteredRoles() {
        const roles = AppState.curriculumRoles || [];
        const q = String(this.searchQuery || '').trim().toLowerCase();
        if (!q) return roles;

        return roles.filter(role => {
            const keywords = (role.keywords && role.keywords.length > 0) ? role.keywords : (role.core_skills || []);
            const haystack = [
                role.id,
                role.title,
                role.en_title,
                ...keywords
            ].join(' ').toLowerCase();
            return haystack.includes(q);
        });
    },

    renderCards() {
        const grid = document.getElementById('careersGrid');
        if (!grid) return;

        const allRoles = AppState.curriculumRoles || [];
        if (allRoles.length === 0) {
            grid.innerHTML = `
                <div class="md:col-span-2 bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">
                    กำลังโหลดข้อมูลกลุ่มอาชีพ...
                </div>
            `;
            return;
        }

        const roles = this.getFilteredRoles();
        if (roles.length === 0) {
            grid.innerHTML = `
                <div class="md:col-span-2 bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-2">
                    <div class="text-sm font-semibold text-slate-700">ไม่พบกลุ่มอาชีพที่ตรงกับการค้นหา</div>
                    <p class="text-xs text-slate-500">ลองค้นด้วยชื่อสายงาน รหัส G1–G8 หรือชื่อทักษะภาษาอังกฤษ</p>
                </div>
            `;
            return;
        }

        grid.innerHTML = roles.map((role, idx) => this.renderRoleCard(role, idx)).join('');
    },

    renderRoleCard(role, index = 0) {
        const theme = JobComponents.getRoleTheme(role.id);
        const imageUrl = role.image_url || theme.imageUrl;
        const keywords = (role.keywords && role.keywords.length > 0) ? role.keywords : (role.core_skills || []);

        return `
        <article data-role="${ApiClient.escapeHTML(role.id)}" style="--stagger-idx: ${index}"
            class="stagger-item interactive-card bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between">
            <div class="role-top-bar"></div>
            <div class="role-header-band relative overflow-hidden p-4 sm:p-5 border-b border-slate-100">
                <div class="role-watermark text-5xl sm:text-6xl absolute right-3 top-2">${ApiClient.escapeHTML(role.id)}</div>
                <div class="relative z-10 flex items-start gap-3.5">
                    <img src="${ApiClient.escapeHTML(imageUrl)}"
                         alt="${ApiClient.escapeHTML(role.title)}"
                         class="w-16 h-12 sm:w-20 sm:h-14 rounded-xl border border-slate-200 bg-white object-cover shrink-0 shadow-sm">
                    <div class="min-w-0 flex-1 space-y-1">
                        <span class="role-badge inline-block px-2 py-0.5 rounded-md text-[11px] font-bold font-english">
                            ${ApiClient.escapeHTML(role.id)}
                        </span>
                        <h2 class="text-base sm:text-lg font-bold text-slate-900 leading-snug break-words">
                            ${ApiClient.escapeHTML(role.title)} (${ApiClient.escapeHTML(role.en_title)})
                        </h2>
                    </div>
                </div>
            </div>
            <div class="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                <div class="space-y-2">
                    <div class="text-xs font-semibold text-slate-400">ทักษะหลักของกลุ่มนี้</div>
                    <div class="flex flex-wrap gap-2">
                        ${keywords.slice(0, 8).map(kw => `
                            <span class="bg-slate-50 text-slate-700 border border-slate-200 px-3 py-1 rounded-lg text-xs sm:text-sm font-english">
                                ${ApiClient.escapeHTML(kw)}
                            </span>
                        `).join('')}
                    </div>
                </div>

                <div class="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span class="text-xs sm:text-sm text-slate-400">${keywords.length} ทักษะหลัก</span>
                    <button type="button" onclick="CareersView.tryRole('${ApiClient.escapeHTML(role.id)}')"
                        class="role-cta min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                        <span>ลองใช้ทักษะกลุ่มนี้</span>
                        <i class="fa-solid fa-arrow-right text-xs"></i>
                    </button>
                </div>
            </div>
        </article>
        `;
    },

    onSearchChange(val) {
        this.searchQuery = val || '';
        this.renderCards();
    },

    tryRole(roleId) {
        const roles = AppState.curriculumRoles || [];
        const found = roles.find(r => r.id === roleId);
        if (found) {
            AppState.setRole('');
            const dbSet = new Set((AppState.allSkills || []).map(s => s.toLowerCase()));
            const candidates = (found.keywords && found.keywords.length > 0) ? found.keywords : (found.core_skills || []);
            const dbSkills = candidates.filter(s => dbSet.has(s.toLowerCase())).slice(0, 5);
            AppState.setSkills(dbSkills);
        }
        AppRouter.navigate('#/input');
    },

    onMount() {
        this.renderCards();
        if (!AppState.curriculumRoles || AppState.curriculumRoles.length === 0) {
            setTimeout(() => {
                if (AppRouter.currentRoute === '#/careers' && AppState.curriculumRoles.length > 0) {
                    this.renderCards();
                }
            }, 400);
        }
    }
};
