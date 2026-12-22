window.SkillsView = {
    searchQuery: '',
    selectedCategory: 'all',
    _unsubSkills: null,

    categories: [
        { id: 'all', label: 'ทั้งหมด' },
        { id: 'dev', label: 'Software & Web' },
        { id: 'infra', label: 'Systems & Network' },
        { id: 'data', label: 'Data & AI' },
        { id: 'design', label: 'UI/UX & Media' },
        { id: 'mgmt', label: 'Management & Analysis' },
        { id: 'sec', label: 'Cybersecurity' },
        { id: 'test', label: 'QA & Testing' }
    ],

    categorizeSkill(skill) {
        const s = skill.toLowerCase().trim();
        if (/(\b(ui|ux|figma|adobe|photoshop|illustrator|premiere|after effects|animation|wirefram|prototyp|graphic|video|blender|game|unity|motion|visual effects|design system|user flow|user research|product design)\b)/i.test(s) ||
            s.includes('ui/ux') || s.includes('wireframe') || s.includes('prototype') || s.includes('photoshop') || s.includes('illustrator') || s.includes('figma') || s.includes('adobe') || s.includes('animation') || s.includes('motion')) {
            return 'design';
        }
        if (/(\b(machine learning|deep learning|nlp|tensorflow|pytorch|scikit|pandas|numpy|data|analytics|power bi|tableau|big data|spark|etl|dashboard|reporting|excel)\b)/i.test(s) ||
            s.includes('data') || s.includes('analytics') || s.includes('learning') || s.includes('bi')) {
            return 'data';
        }
        if (/(\b(security|firewall|soc|siem|penetration|vulnerability|incident|cissp|ceh|cisco|vpn|devsecops|antivirus|access control|palo alto|fortinet|wireshark|ids|ips)\b)/i.test(s) ||
            s.includes('security') || s.includes('firewall') || s.includes('vpn') || s.includes('soc') || s.includes('siem')) {
            return 'sec';
        }
        if (/(\b(cloud|aws|azure|gcp|docker|kubernetes|k8s|terraform|ansible|jenkins|ci\/cd|cicd|linux|git|devops|server|active directory|network|routing|switching|dhcp|dns|tcp\/ip|hardware|troubleshooting|helpdesk|backup|windows|cctv|virtualization|vmware|prtg|subnetting|vlan|lan|printer|remote support|ticketing|inventory|customer service|ms office|office 365|powerpoint|clone|ghost)\b)/i.test(s) ||
            s.includes('network') || s.includes('server') || s.includes('troubleshooting') || s.includes('hardware') || s.includes('cloud') || s.includes('docker') || s.includes('kubernetes') || s.includes('linux') || s.includes('helpdesk')) {
            return 'infra';
        }
        if (/(\b(test|selenium|cypress|playwright|postman|qa|junit|pytest|jest|load testing|uat)\b)/i.test(s) ||
            s.includes('test') || s.includes('selenium') || s.includes('qa') || s.includes('postman')) {
            return 'test';
        }
        if (/(\b(agile|scrum|jira|trello|project management|sdlc|uml|use case|requirement|business analysis|system analysis|communication|budgeting|risk|coordination|presentation|negotiation|kanban|user story|dfd|er diagram|srs|system architecture|business process|process|project planning|roadmap|stakeholder|vendor|facilitation|documentation|time management|problem solving|market research|continuous improvement|erp)\b)/i.test(s) ||
            s.includes('project') || s.includes('analysis') || s.includes('agile') || s.includes('scrum') || s.includes('jira') || s.includes('management') || s.includes('communication') || s.includes('uml') || s.includes('requirement')) {
            return 'mgmt';
        }
        return 'dev';
    },

    render() {
        this.searchQuery = (AppState.catalogSearchDraft || '').trim().toLowerCase();
        return `
        <div class="space-y-4 sm:space-y-6 view-transition-in">

            <div>
                <a href="#/input"
                    class="back-link inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600 py-1.5 pr-2 rounded-lg transition-colors">
                    <i class="fa-solid fa-arrow-left text-[11px]"></i>
                    <span id="skillsBackCount">กลับหน้ากรอกทักษะ (${AppState.userSkills.length})</span>
                </a>
            </div>

            <div class="space-y-1">
                <h1 class="text-xl sm:text-3xl font-bold text-slate-900">
                    คลังทักษะมาตรฐาน (${AppState.allSkills.length || 539} รายการ)
                </h1>
                <p class="text-sm text-slate-500">
                    กดเลือกทักษะเพื่อเพิ่มหรือนำออกจากรายการในหน้ากรอกทักษะ
                </p>
            </div>

            <div class="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-6 space-y-4 sm:space-y-5">
                <div class="space-y-3">
                    <div class="relative">
                        <input type="text" id="catalogSearchInput"
                            placeholder="ค้นหาชื่อทักษะ เช่น Docker, React, SQL"
                            value="${ApiClient.escapeHTML(AppState.catalogSearchDraft || '')}"
                            onkeydown="SkillsView.handleSearchKeydown(event)"
                            oninput="SkillsView.onSearchChange(this.value)"
                            class="w-full py-2.5 px-3.5 pl-9 text-base sm:text-sm border border-slate-300 rounded-lg bg-white placeholder:text-slate-400">
                        <span class="absolute left-3 top-3 text-slate-400 text-xs pointer-events-none">
                            <i class="fa-solid fa-magnifying-glass"></i>
                        </span>
                    </div>

                    <div class="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar -mx-1 px-1">
                        ${this.categories.map(cat => `
                            <button type="button" onclick="SkillsView.setCategory('${cat.id}')"
                                class="px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold shrink-0 cursor-pointer transition ${this.selectedCategory === cat.id ? 'bg-blue-600 text-white' : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200'}">
                                ${cat.label}
                            </button>
                        `).join('')}
                    </div>
                </div>

                <div class="border-t border-slate-100 pt-4 space-y-3">
                    <div class="flex items-center justify-between text-xs sm:text-sm text-slate-500">
                        <span>รายการทักษะที่ตลาดไอทีไทยต้องการ <span id="skillResultCount" class="text-blue-600 font-semibold hidden"></span></span>
                        <span class="hidden sm:inline">คลิกเพื่อเพิ่มหรือนำออก</span>
                    </div>

                    <div id="skillsPillsContainer" class="flex flex-wrap gap-2 max-h-[55vh] sm:max-h-[520px] overflow-y-auto py-1"></div>
                </div>
            </div>
        </div>
        `;
    },

    onMount() {
        if (this._unsubSkills) {
            this._unsubSkills();
            this._unsubSkills = null;
        }
        this.searchQuery = (AppState.catalogSearchDraft || '').trim().toLowerCase();
        this.renderPills();
        this.updateBackCount();
        this._unsubSkills = AppState.subscribe('skills', () => {
            this.renderPills();
            this.updateBackCount();
        });
    },

    updateBackCount() {
        const el = document.getElementById('skillsBackCount');
        if (el) {
            el.textContent = `กลับหน้ากรอกทักษะ (${AppState.userSkills.length})`;
        }
    },

    setCategory(catId) {
        this.selectedCategory = catId;
        const app = document.getElementById('router-view');
        if (app) app.innerHTML = this.render();
        this.renderPills();
        this.updateBackCount();
    },

    onSearchChange(val) {
        AppState.setCatalogSearchDraft(val);
        this.searchQuery = val.trim().toLowerCase();
        this.renderPills();
    },

    handleSearchKeydown(e) {
        if (e.key === 'Escape') {
            const input = document.getElementById('catalogSearchInput');
            if (input) input.value = '';
            AppState.setCatalogSearchDraft('');
            this.searchQuery = '';
            this.renderPills();
            return;
        }
        if (e.key === 'Enter' && this.searchQuery) {
            e.preventDefault();
            const matches = this.getFilteredSkills();
            if (matches.length > 0) {
                this.toggleSkill(matches[0]);
            }
        }
    },

    getFilteredSkills() {
        const q = this.searchQuery;
        const synTarget = (q && AppState.skillSynonyms && AppState.skillSynonyms[q]) || '';

        const filtered = AppState.allSkills.filter(skill => {
            const s = skill.toLowerCase();
            const matchesQuery = !q || s.includes(q) || (synTarget && s === synTarget);
            if (!matchesQuery) return false;
            if (this.selectedCategory === 'all') return true;
            return this.categorizeSkill(skill) === this.selectedCategory;
        });

        if (q) {
            filtered.sort((a, b) => {
                const al = a.toLowerCase();
                const bl = b.toLowerCase();
                const scoreA = al === q || al === synTarget ? 3 : (al.startsWith(q) ? 2 : 1);
                const scoreB = bl === q || bl === synTarget ? 3 : (bl.startsWith(q) ? 2 : 1);
                return scoreB - scoreA || al.length - bl.length || al.localeCompare(bl);
            });
        }
        return filtered;
    },

    renderPills() {
        const container = document.getElementById("skillsPillsContainer");
        const countSpan = document.getElementById("skillResultCount");
        if (!container) return;

        const skills = this.getFilteredSkills();
        if (countSpan) {
            if (this.searchQuery) {
                countSpan.textContent = `(${skills.length})`;
                countSpan.classList.remove('hidden');
            } else {
                countSpan.textContent = '';
                countSpan.classList.add('hidden');
            }
        }

        if (skills.length === 0) {
            container.innerHTML = `<div class="w-full text-center py-8 text-slate-400 text-sm">ไม่พบทักษะที่ตรงกับการค้นหา</div>`;
            return;
        }

        container.innerHTML = skills.map(skill => {
            const isSelected = AppState.userSkills.includes(skill.toLowerCase());
            return `
                <button type="button" onclick="SkillsView.toggleSkill('${skill.replace(/'/g, "\\'")}')"
                    class="skill-chip px-3.5 py-2 sm:py-1.5 rounded-lg text-xs sm:text-sm font-medium font-english cursor-pointer inline-flex items-center gap-1.5 ${isSelected ? 'bg-blue-600 text-white' : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 hover:border-slate-300'}">
                    <i class="${isSelected ? 'fa-solid fa-check' : 'fa-solid fa-plus'} text-[10px]"></i>
                    <span>${ApiClient.escapeHTML(skill)}</span>
                </button>
            `;
        }).join('');
    },

    toggleSkill(skill) {
        const clean = skill.trim().toLowerCase();
        if (AppState.userSkills.includes(clean)) {
            const idx = AppState.userSkills.indexOf(clean);
            AppState.removeSkill(idx);
        } else {
            AppState.addSkill(clean);
        }
    }
};
