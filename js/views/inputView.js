window.InputView = {
    _unsubSkills: null,
    currentSuggestions: [],
    activeSuggestionIndex: -1,
    activeRoleTab: 'G1',

    render() {
        const totalAccepted = (AppState.allSkills && AppState.allSkills.length) || 444;

        return `
        <div class="w-full space-y-4 view-transition-in">
            <div>
                <a href="#/welcome"
                    class="back-link inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-blue-600 py-1.5 pr-2 rounded-lg transition-colors">
                    <i class="fa-solid fa-arrow-left text-xs"></i>
                    <span>กลับหน้าต้อนรับ</span>
                </a>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
                <section class="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 lg:p-8 space-y-5">
                    <div class="flex flex-wrap items-start justify-between gap-2">
                        <div class="space-y-1.5">
                            <h1 class="text-xl sm:text-2xl font-bold text-blue-600">
                                คุณมีทักษะด้านไหนบ้าง?
                            </h1>
                            <p class="text-sm sm:text-base text-slate-600">
                                พิมพ์ทักษะที่มี เพื่อให้ระบบช่วยหาสายงานและตำแหน่งที่ตรงที่สุด
                            </p>
                        </div>
                        <span id="selectedSkillsStatusBadge"
                            class="px-3 py-1 rounded-full text-xs font-semibold shrink-0 ${AppState.userSkills.length > 0 ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-500 border border-slate-200'}">
                            ${AppState.userSkills.length > 0 ? `พร้อมวิเคราะห์ · ${AppState.userSkills.length} ทักษะ` : 'ยังไม่ได้เลือกทักษะ'}
                        </span>
                    </div>

                    <div class="space-y-2.5 relative">
                        <div class="flex gap-2">
                            <input type="text" id="skillSearchInput"
                                maxlength="80"
                                value="${ApiClient.escapeHTML(AppState.inputDraft || '')}"
                                placeholder="พิมพ์ทักษะ... (เช่น Python, SQL, Figma)"
                                autocomplete="off"
                                onfocus="InputView.onSkillSearchInput(this.value)"
                                onkeydown="InputView.handleInputKeydown(event)"
                                oninput="InputView.onSkillSearchInput(this.value)"
                                class="min-w-0 flex-1 py-3 px-4 text-base text-slate-900 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white placeholder:text-slate-400">
                            <button type="button" onclick="InputView.addFromInput()"
                                class="btn-secondary-blue min-h-[48px] px-4 sm:px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0">
                                <i class="fa-solid fa-plus text-xs"></i>
                                <span>เพิ่ม</span>
                            </button>
                        </div>

                        <div id="suggestionsDropdown"
                            class="hidden absolute z-30 left-0 right-0 top-full mt-1 bg-white rounded-xl border border-slate-200 max-h-60 overflow-y-auto p-1">
                        </div>

                        <p class="text-xs sm:text-sm text-slate-500">
                            รองรับเฉพาะชื่อทักษะไอทีภาษาอังกฤษในคลังระบบ (${totalAccepted} ทักษะ)
                        </p>
                    </div>

                    <div id="validationFeedbackBox" class="hidden"></div>

                    <div class="space-y-2">
                        <div id="skillsTagBox" class="flex flex-wrap gap-2 items-center"></div>
                        <div id="clearSkillsRow" class="${AppState.userSkills.length > 0 ? '' : 'hidden'} text-right">
                            <button type="button" onclick="InputView.clearAllSkills()"
                                class="text-xs sm:text-sm text-slate-400 hover:text-red-600 cursor-pointer">
                                ล้างทั้งหมด
                            </button>
                        </div>
                    </div>

                    <button id="submitBtn" type="button" onclick="InputView.handleRecommend()"
                        class="w-full btn-primary-blue min-h-[48px] py-3 px-5 rounded-xl font-semibold text-sm sm:text-base cursor-pointer">
                        วิเคราะห์สายงาน
                    </button>
                </section>

                <aside class="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
                    <div class="space-y-1">
                        <h2 class="text-sm sm:text-base font-bold text-slate-800">
                            ทักษะแนะนำตาม 8 กลุ่มอาชีพ
                        </h2>
                        <p class="text-xs sm:text-sm text-slate-500">
                            เลือกสายงานเพื่อดู 5 ทักษะโดดเด่นจากฐานข้อมูลจริง (แตะเพื่อเพิ่มหรือเอาออก)
                        </p>
                    </div>
                    <div id="roleTabsRow" class="flex flex-wrap gap-1.5">
                        ${this.renderRoleTabs()}
                    </div>
                    <div id="roleQuickSkillsBox" class="pt-3 border-t border-slate-100 space-y-3">
                        ${this.renderRoleSkillChipsMarkup()}
                    </div>
                    <div class="border-t border-slate-100 pt-4">
                        <a href="#/skills"
                            class="btn-secondary-blue w-full min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer">
                            <i class="fa-solid fa-layer-group text-xs"></i>
                            <span>เลือกจากคลังทักษะมาตรฐาน (${totalAccepted} ทักษะ)</span>
                        </a>
                    </div>
                </aside>
            </div>
        </div>
        `;
    },

    getActiveRole() {
        const roles = AppState.curriculumRoles || [];
        return roles.find(r => r.id === this.activeRoleTab) || roles[0] || null;
    },

    renderRoleTabs() {
        const roles = AppState.curriculumRoles || [];
        if (roles.length === 0) {
            return `<span class="text-xs text-slate-400">กำลังโหลดกลุ่มอาชีพ...</span>`;
        }
        const activeRole = this.getActiveRole();
        if (activeRole && this.activeRoleTab !== activeRole.id) {
            this.activeRoleTab = activeRole.id;
        }
        return roles.map(role => {
            const isActive = activeRole && role.id === activeRole.id;
            return `
                <button type="button" data-role="${ApiClient.escapeHTML(role.id)}"
                    onclick="InputView.setActiveRoleTab('${ApiClient.escapeHTML(role.id)}')"
                    class="role-tab ${isActive ? 'role-tab-active' : ''} px-3 py-1.5 rounded-lg text-xs font-bold font-english cursor-pointer">
                    ${ApiClient.escapeHTML(role.id)}
                </button>
            `;
        }).join('');
    },

    renderRoleSkillChipsMarkup() {
        const role = this.getActiveRole();
        if (!role) {
            return `<div class="text-xs text-slate-400">กำลังโหลดทักษะแนะนำ...</div>`;
        }
        const skills = (role.keywords && role.keywords.length > 0) ? role.keywords : (role.core_skills || []);
        const selectedSet = new Set((AppState.userSkills || []).map(s => s.toLowerCase()));
        const theme = JobComponents.getRoleTheme(role.id);
        const imageUrl = role.image_url || theme.imageUrl;

        return `
            <div class="role-header-band rounded-xl p-3 border border-slate-100 flex items-center gap-3" data-role="${ApiClient.escapeHTML(role.id)}">
                <img src="${ApiClient.escapeHTML(imageUrl)}" alt="${ApiClient.escapeHTML(role.title)}"
                    class="w-14 h-10 rounded-lg border border-slate-200 bg-white object-cover shrink-0 shadow-sm">
                <div class="min-w-0 space-y-0.5">
                    <div class="flex flex-wrap items-center gap-2">
                        <span class="role-badge px-2 py-0.5 rounded text-[11px] font-bold font-english">${ApiClient.escapeHTML(role.id)}</span>
                        <span class="text-xs sm:text-sm font-bold text-slate-800 truncate">${ApiClient.escapeHTML(role.title)}</span>
                    </div>
                    <div class="text-xs text-slate-500 truncate">${ApiClient.escapeHTML(role.en_title || '')}</div>
                </div>
            </div>
            <div class="flex flex-wrap gap-2" data-role="${ApiClient.escapeHTML(role.id)}">
                ${skills.map(sk => {
                    const clean = sk.toLowerCase();
                    const isSelected = selectedSet.has(clean);
                    return `
                        <button type="button" data-skill="${ApiClient.escapeHTML(clean)}"
                            onclick="InputView.toggleQuickSkillFromEl(this)"
                            class="skill-chip px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium font-english cursor-pointer inline-flex items-center gap-1.5 ${isSelected ? 'role-tab-active' : 'role-badge'}">
                            <i class="${isSelected ? 'fa-solid fa-check' : 'fa-solid fa-plus'} text-[10px]"></i>
                            <span>${ApiClient.escapeHTML(sk)}</span>
                        </button>
                    `;
                }).join('')}
            </div>
        `;
    },

    setActiveRoleTab(roleId) {
        this.activeRoleTab = roleId;
        const tabsRow = document.getElementById('roleTabsRow');
        if (tabsRow) tabsRow.innerHTML = this.renderRoleTabs();
        this.renderRoleSkillChips();
    },

    renderRoleSkillChips() {
        const box = document.getElementById('roleQuickSkillsBox');
        if (box) box.innerHTML = this.renderRoleSkillChipsMarkup();
    },

    toggleQuickSkillFromEl(el) {
        const skill = el ? el.getAttribute('data-skill') : '';
        if (skill) this.toggleQuickSkill(skill);
    },

    toggleQuickSkill(skill) {
        const clean = String(skill || '').trim().toLowerCase();
        if (!clean) return;
        const idx = (AppState.userSkills || []).indexOf(clean);
        if (idx !== -1) {
            AppState.removeSkill(idx);
        } else {
            AppState.addSkill(clean);
            this.renderValidationFeedback(AppState.lastValidationMessage);
        }
    },

    onMount() {
        this.currentSuggestions = [];
        this.activeSuggestionIndex = -1;
        if (this._unsubSkills) {
            this._unsubSkills();
            this._unsubSkills = null;
        }
        this._unsubSkills = AppState.subscribe('skills', () => {
            this.renderTags();
            this.renderRoleSkillChips();
        });

        this.renderTags();
        this.renderRoleSkillChips();
        this.renderValidationFeedback(AppState.lastValidationMessage);

        if (!AppState.curriculumRoles || AppState.curriculumRoles.length === 0) {
            setTimeout(() => {
                if (AppRouter.currentRoute === '#/input' && AppState.curriculumRoles.length > 0) {
                    const tabsRow = document.getElementById('roleTabsRow');
                    if (tabsRow) tabsRow.innerHTML = this.renderRoleTabs();
                    this.renderRoleSkillChips();
                }
            }, 400);
        }
    },

    renderTags() {
        const box = document.getElementById('skillsTagBox');
        const clearRow = document.getElementById('clearSkillsRow');
        const statusBadge = document.getElementById('selectedSkillsStatusBadge');
        if (statusBadge) {
            if (AppState.userSkills.length > 0) {
                statusBadge.className = 'px-3 py-1 rounded-full text-xs font-semibold shrink-0 bg-emerald-50 text-emerald-700 border border-emerald-200';
                statusBadge.textContent = `พร้อมวิเคราะห์ · ${AppState.userSkills.length} ทักษะ`;
            } else {
                statusBadge.className = 'px-3 py-1 rounded-full text-xs font-semibold shrink-0 bg-slate-100 text-slate-500 border border-slate-200';
                statusBadge.textContent = 'ยังไม่ได้เลือกทักษะ';
            }
        }
        if (!box) return;

        if (AppState.userSkills.length === 0) {
            box.innerHTML = '';
            if (clearRow) clearRow.classList.add('hidden');
            return;
        }

        if (clearRow) clearRow.classList.remove('hidden');
        box.innerHTML = AppState.userSkills.map((skill, idx) => `
            <span class="inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1.5 rounded-full text-xs font-medium font-english">
                <span>${ApiClient.escapeHTML(skill)}</span>
                <button type="button" onclick="InputView.removeSkill(${idx})" aria-label="ลบทักษะ ${ApiClient.escapeHTML(skill)}"
                    class="p-1 -mr-1 text-blue-500 hover:text-red-600 cursor-pointer">
                    <i class="fa-solid fa-xmark text-[10px]"></i>
                </button>
            </span>
        `).join('');
    },

    renderValidationFeedback(msg) {
        const box = document.getElementById('validationFeedbackBox');
        if (!box) return;

        if (!msg) {
            box.classList.add('hidden');
            box.innerHTML = '';
            return;
        }

        if (msg.type === 'error') {
            const rejectedList = msg.rejected || [];
            box.className = 'rounded-lg p-3.5 bg-red-50 border border-red-200 space-y-2 break-words';
            box.innerHTML = `
                <div class="flex items-start justify-between gap-2 text-xs text-red-900">
                    <div class="min-w-0">
                        <div class="font-bold">${ApiClient.escapeHTML(msg.title || 'ข้อมูลไม่ผ่านการตรวจสอบ')}</div>
                        <div class="text-red-700 mt-0.5">${ApiClient.escapeHTML(msg.text || '')}</div>
                    </div>
                    <button type="button" onclick="InputView.dismissValidationMessage()" aria-label="ปิดการแจ้งเตือน"
                        class="text-red-400 hover:text-red-700 cursor-pointer shrink-0">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>
                ${rejectedList.length > 0 ? `
                    <div class="space-y-1.5 pt-2 border-t border-red-200/70">
                        ${rejectedList.map(item => `
                            <div class="text-xs text-slate-700 space-y-1 break-words">
                                <div>
                                    <span class="font-semibold text-red-700 font-english">${ApiClient.escapeHTML(item.raw)}</span>
                                    <span class="text-slate-500"> — ${ApiClient.escapeHTML(item.reason)}</span>
                                </div>
                                ${item.suggestions && item.suggestions.length > 0 ? `
                                    <div class="flex flex-wrap items-center gap-1.5">
                                        <span class="text-slate-500 text-[11px]">ใกล้เคียง:</span>
                                        ${item.suggestions.map(sug => `
                                            <button type="button" onclick="InputView.applySuggestion('${sug.replace(/'/g, "\\'")}')"
                                                class="px-2 py-0.5 rounded bg-white hover:bg-blue-50 text-blue-700 border border-blue-200 text-[11px] font-semibold font-english cursor-pointer">
                                                + ${ApiClient.escapeHTML(sug)}
                                            </button>
                                        `).join('')}
                                    </div>
                                ` : ''}
                            </div>
                        `).join('')}
                    </div>
                ` : ''}
            `;
            box.classList.remove('hidden');
            return;
        }

        const isSuccess = msg.type === 'success';
        box.className = `rounded-lg px-3.5 py-2 border flex items-center justify-between gap-2 text-xs break-words ${isSuccess ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-blue-50 border-blue-200 text-blue-800'}`;
        box.innerHTML = `
            <div class="min-w-0">
                <span class="font-semibold">${ApiClient.escapeHTML(msg.title)}:</span>
                <span>${ApiClient.escapeHTML(msg.text)}</span>
            </div>
            <button type="button" onclick="InputView.dismissValidationMessage()" aria-label="ปิดการแจ้งเตือน"
                class="opacity-60 hover:opacity-100 cursor-pointer shrink-0">
                <i class="fa-solid fa-xmark"></i>
            </button>
        `;
        box.classList.remove('hidden');
    },

    dismissValidationMessage() {
        AppState.lastValidationMessage = null;
        this.renderValidationFeedback(null);
    },

    applySuggestion(skill) {
        const res = AppState.addSkill(skill);
        if (res.ok) {
            const input = document.getElementById('skillSearchInput');
            if (input) input.value = '';
        }
        this.renderValidationFeedback(AppState.lastValidationMessage);
    },

    addQuickSkill(skill) {
        AppState.addSkill(skill);
        this.renderValidationFeedback(AppState.lastValidationMessage);
    },

    removeSkill(index) {
        AppState.removeSkill(index);
    },

    clearAllSkills() {
        AppState.clearSkills();
        AppState.setResults(null);
        this.renderValidationFeedback(null);
    },

    addFromInput() {
        const input = document.getElementById('skillSearchInput');
        if (!input) return false;
        const val = input.value.trim();
        if (!val) return true;

        const tokens = val.split(/[,;\n]+/).map(t => t.trim()).filter(Boolean);
        let addedCount = 0;
        const rejected = [];

        for (const token of tokens) {
            const res = AppState.addSkill(token, { silent: true });
            if (res.ok) {
                addedCount++;
            } else if (!res.duplicate && res.check) {
                rejected.push({
                    raw: res.check.raw,
                    reason: res.check.reason,
                    suggestions: res.check.suggestions || []
                });
            }
        }

        if (rejected.length > 0) {
            AppState.lastValidationMessage = {
                type: 'error',
                title: `พบ ${rejected.length} คำที่ไม่ผ่านเกณฑ์`,
                text: 'กรุณาแก้ไขหรือเลือกคำมาตรฐานด้านล่าง',
                rejected
            };
            this.renderValidationFeedback(AppState.lastValidationMessage);
            return false;
        }

        if (addedCount > 0) {
            input.value = '';
            AppState.setInputDraft('');
            const dropdown = document.getElementById('suggestionsDropdown');
            if (dropdown) dropdown.classList.add('hidden');
            this.renderValidationFeedback(AppState.lastValidationMessage);
        }
        return true;
    },

    getActiveToken(rawValue) {
        const parts = String(rawValue || '').split(/[,;\n]/);
        const activeToken = (parts[parts.length - 1] || '').trim();
        const prefixTokens = parts.slice(0, -1).map(t => t.trim()).filter(Boolean);
        return { prefixTokens, activeToken };
    },

    highlightMatch(skill, query) {
        const s = String(skill || '');
        const q = String(query || '').trim().toLowerCase();
        if (!q) return ApiClient.escapeHTML(s);

        const idx = s.toLowerCase().indexOf(q);
        if (idx === -1) return ApiClient.escapeHTML(s);

        const before = ApiClient.escapeHTML(s.slice(0, idx));
        const match = ApiClient.escapeHTML(s.slice(idx, idx + q.length));
        const after = ApiClient.escapeHTML(s.slice(idx + q.length));
        return `${before}<mark class="bg-blue-100 text-blue-800 rounded px-0.5">${match}</mark>${after}`;
    },

    hideSuggestions() {
        const dropdown = document.getElementById('suggestionsDropdown');
        if (dropdown) dropdown.classList.add('hidden');
        this.currentSuggestions = [];
        this.activeSuggestionIndex = -1;
    },

    setActiveSuggestion(index) {
        this.activeSuggestionIndex = index;
        const dropdown = document.getElementById('suggestionsDropdown');
        if (!dropdown) return;
        const buttons = dropdown.querySelectorAll('[data-suggestion-idx]');
        buttons.forEach(btn => {
            if (btn.disabled) return;
            const idx = Number(btn.getAttribute('data-suggestion-idx'));
            if (idx === index) {
                btn.classList.add('bg-blue-50', 'text-blue-700');
                btn.classList.remove('hover:bg-slate-50');
            } else {
                btn.classList.remove('bg-blue-50', 'text-blue-700');
                btn.classList.add('hover:bg-slate-50');
            }
        });
    },

    findNextSelectableIndex(startIndex, step) {
        const len = this.currentSuggestions.length;
        if (len === 0) return -1;
        for (let offset = 1; offset <= len; offset++) {
            const idx = ((startIndex + step * offset) % len + len) % len;
            if (!this.currentSuggestions[idx].alreadySelected) {
                return idx;
            }
        }
        return -1;
    },

    renderSuggestionsDropdown(activeToken, headerLabel = '') {
        const dropdown = document.getElementById('suggestionsDropdown');
        if (!dropdown) return;

        const rows = this.currentSuggestions.map((item, idx) => {
            const isActive = !item.alreadySelected && idx === this.activeSuggestionIndex;
            const hintBadge = item.matchedAlias
                ? `<span class="text-[11px] text-slate-500">คำย่อ: <span class="font-english">${ApiClient.escapeHTML(item.matchedAlias)}</span></span>`
                : '';

            if (item.alreadySelected) {
                return `
                <button type="button" data-suggestion-idx="${idx}" disabled
                    class="w-full text-left px-3 py-2.5 sm:py-2 rounded flex items-center justify-between gap-2 text-xs opacity-60 cursor-not-allowed">
                    <div class="flex items-center gap-2 min-w-0">
                        <span class="font-medium text-slate-600 font-english truncate">${this.highlightMatch(item.skill, activeToken)}</span>
                        ${hintBadge}
                    </div>
                    <span class="text-[11px] text-slate-400 shrink-0">เลือกแล้ว</span>
                </button>
                `;
            }

            return `
            <button type="button" data-suggestion-idx="${idx}"
                onmouseenter="InputView.setActiveSuggestion(${idx})"
                onclick="InputView.selectSuggestedSkill('${item.skill.replace(/'/g, "\\'")}')"
                class="w-full text-left px-3 py-2.5 sm:py-2 rounded cursor-pointer flex items-center justify-between gap-2 text-xs ${isActive ? 'bg-blue-50 text-blue-700' : 'hover:bg-slate-50'}">
                <div class="flex items-center gap-2 min-w-0">
                    <span class="font-medium text-slate-800 font-english truncate">${this.highlightMatch(item.skill, activeToken)}</span>
                    ${hintBadge}
                </div>
                <span class="text-[11px] font-semibold text-blue-600 shrink-0">
                    <span class="hidden sm:inline">ใส่ในช่องพิมพ์</span>
                    <span class="sm:hidden">เลือก</span>
                </span>
            </button>
            `;
        }).join('');

        dropdown.innerHTML = `
            ${headerLabel ? `<div class="px-3 pt-1.5 pb-1 text-[11px] font-semibold text-slate-500">${ApiClient.escapeHTML(headerLabel)}</div>` : ''}
            <div class="space-y-0.5">${rows}</div>
            <div class="mt-1 pt-1.5 px-2.5 pb-1 border-t border-slate-100 text-[11px] text-slate-400">
                <span class="hidden sm:inline">↑ ↓ เลือก · คลิกหรือ Tab ใส่ในช่องพิมพ์ · Enter เพิ่ม</span>
                <span class="sm:hidden">แตะรายการเพื่อใส่ในช่องพิมพ์</span>
            </div>
        `;
        dropdown.classList.remove('hidden');
    },

    handleInputKeydown(e) {
        const dropdown = document.getElementById('suggestionsDropdown');
        const isOpen = dropdown && !dropdown.classList.contains('hidden') && this.currentSuggestions.length > 0;

        if (e.key === 'ArrowDown' && isOpen) {
            e.preventDefault();
            const next = this.findNextSelectableIndex(this.activeSuggestionIndex < 0 ? -1 : this.activeSuggestionIndex, 1);
            if (next !== -1) this.setActiveSuggestion(next);
            return;
        }

        if (e.key === 'ArrowUp' && isOpen) {
            e.preventDefault();
            const prev = this.findNextSelectableIndex(this.activeSuggestionIndex < 0 ? 0 : this.activeSuggestionIndex, -1);
            if (prev !== -1) this.setActiveSuggestion(prev);
            return;
        }

        if (e.key === 'Tab' && isOpen && this.activeSuggestionIndex >= 0) {
            const chosen = this.currentSuggestions[this.activeSuggestionIndex];
            if (chosen && !chosen.alreadySelected) {
                e.preventDefault();
                this.selectSuggestedSkill(chosen.skill);
            }
            return;
        }

        if (e.key === 'Escape') {
            this.hideSuggestions();
            return;
        }

        if (e.key === 'Enter') {
            e.preventDefault();
            const rawVal = e.target ? e.target.value : '';
            const hasMulti = /[,;\n]/.test(rawVal);
            const chosen = (isOpen && this.activeSuggestionIndex >= 0) ? this.currentSuggestions[this.activeSuggestionIndex] : null;
            const { activeToken } = this.getActiveToken(rawVal);

            if (!hasMulti && chosen && !chosen.alreadySelected && activeToken.toLowerCase() !== chosen.skill.toLowerCase()) {
                this.selectSuggestedSkill(chosen.skill);
            } else {
                this.addFromInput();
            }
        }
    },

    onSkillSearchInput(query) {
        AppState.setInputDraft(query);
        const dropdown = document.getElementById('suggestionsDropdown');
        if (!dropdown) return;

        const { activeToken } = this.getActiveToken(query);
        if (!activeToken) {
            const recent = AppState.recentSkills || [];
            if (recent.length > 0) {
                const selectedSet = new Set(AppState.userSkills.map(s => s.toLowerCase()));
                this.currentSuggestions = recent.map(skill => ({
                    skill,
                    matchedAlias: null,
                    alreadySelected: selectedSet.has(skill.toLowerCase())
                }));
                this.activeSuggestionIndex = this.currentSuggestions.findIndex(item => !item.alreadySelected);
                this.renderSuggestionsDropdown('', 'เคยพิมพ์ล่าสุด');
                return;
            }
            this.hideSuggestions();
            return;
        }

        const result = AppState.suggestSkills(activeToken, 8);
        if (result.invalidFormat) {
            this.currentSuggestions = [];
            this.activeSuggestionIndex = -1;
            dropdown.innerHTML = `
                <div class="p-2.5 text-xs text-red-700 bg-red-50 rounded">
                    กรอกได้เฉพาะชื่อทักษะภาษาอังกฤษเท่านั้น
                </div>
            `;
            dropdown.classList.remove('hidden');
            return;
        }

        if (result.items.length === 0) {
            this.currentSuggestions = [];
            this.activeSuggestionIndex = -1;
            dropdown.innerHTML = `
                <div class="p-2.5 text-xs text-slate-500 text-center">
                    ไม่พบคำที่ตรงกับ "${ApiClient.escapeHTML(activeToken)}"
                </div>
            `;
            dropdown.classList.remove('hidden');
            return;
        }

        this.currentSuggestions = result.items;
        this.activeSuggestionIndex = result.items.findIndex(item => !item.alreadySelected);
        this.renderSuggestionsDropdown(activeToken);
    },

    selectSuggestedSkill(skill) {
        const input = document.getElementById('skillSearchInput');
        const { prefixTokens } = input ? this.getActiveToken(input.value) : { prefixTokens: [] };

        if (input) {
            input.value = prefixTokens.length > 0 ? `${prefixTokens.join(', ')}, ${skill}` : skill;
            AppState.setInputDraft(input.value);
            input.focus();
            if (typeof input.setSelectionRange === 'function') {
                const len = input.value.length;
                input.setSelectionRange(len, len);
            }
        }
        this.hideSuggestions();
    },

    async handleRecommend() {
        const input = document.getElementById('skillSearchInput');
        if (input && input.value.trim()) {
            const ok = this.addFromInput();
            if (!ok) {
                Swal.fire({
                    icon: 'warning',
                    title: 'มีคำที่ยังไม่ผ่านการตรวจสอบ',
                    text: 'กรุณาแก้ไขหรือลบข้อความในช่องกรอกก่อนวิเคราะห์',
                    confirmButtonColor: '#2563eb',
                    customClass: { popup: 'rounded-xl p-5', confirmButton: 'rounded-lg px-5 py-2 text-xs' }
                });
                return;
            }
        }

        if (AppState.userSkills.length === 0) {
            Swal.fire({
                icon: 'warning',
                title: 'กรุณาระบุทักษะ',
                text: 'เพิ่มทักษะอย่างน้อย 1 รายการก่อนวิเคราะห์สายงาน',
                confirmButtonText: 'ตกลง',
                confirmButtonColor: '#2563eb',
                customClass: { popup: 'rounded-xl p-5', confirmButton: 'rounded-lg px-5 py-2 text-xs' }
            });
            return;
        }

        const btn = document.getElementById('submitBtn');
        if (btn) {
            btn.disabled = true;
            btn.textContent = 'กำลังตรวจสอบและวิเคราะห์...';
        }

        try {
            const validationRes = await ApiClient.validateSkills(AppState.userSkills);
            if (validationRes.rejected && validationRes.rejected.length > 0) {
                AppState.lastValidationMessage = {
                    type: 'error',
                    title: 'พบทักษะที่ไม่ผ่านการตรวจสอบ',
                    text: 'กรุณาตรวจสอบรายการด้านล่าง',
                    rejected: validationRes.rejected
                };
                this.renderValidationFeedback(AppState.lastValidationMessage);
                return;
            }
            AppState.setSkills(validationRes.accepted_skills || AppState.userSkills);

            AppState.setRole('');
            const data = await ApiClient.getRecommendations('', AppState.userSkills);
            if (data.status === 'error') {
                AppState.lastValidationMessage = {
                    type: 'error',
                    title: 'ไม่สามารถประมวลผลได้',
                    text: data.message || 'กรุณาตรวจสอบทักษะอีกครั้ง',
                    rejected: data.rejected_details || []
                };
                this.renderValidationFeedback(AppState.lastValidationMessage);
                return;
            }

            AppState.setRecommendations(data);
            AppRouter.navigate('#/results');
        } catch (err) {
            console.error(err);
            Swal.fire({
                icon: 'error',
                title: 'เกิดข้อผิดพลาด',
                text: err.message || 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้',
                confirmButtonColor: '#2563eb'
            });
        } finally {
            if (btn) {
                btn.disabled = false;
                btn.textContent = 'วิเคราะห์สายงาน';
            }
        }
    }
};
