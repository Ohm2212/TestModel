window.AppState = {
    userSkills: [],
    selectedRole: '',
    allSkills: [],
    acceptedSkills: [],
    skillSynonyms: {},
    allRoles: [],
    curriculumRoles: [],
    latestResults: null,
    lastValidationMessage: null,
    inputDraft: '',
    catalogSearchDraft: '',
    recentSkills: [],
    STORAGE_KEYS: {
        skills: 'skillmatch_user_skills',
        recent: 'skillmatch_recent_skills',
        inputDraft: 'skillmatch_input_draft',
        catalogDraft: 'skillmatch_catalog_draft',
        results: 'skillmatch_latest_results'
    },
    listeners: {
        skills: [],
        role: [],
        results: []
    },

    get skillsVocabulary() {
        return this.allSkills;
    },
    set skillsVocabulary(val) {
        this.allSkills = val;
    },
    get rolesList() {
        return this.allRoles;
    },
    set rolesList(val) {
        this.allRoles = val;
    },
    get recommendations() {
        return this.latestResults;
    },
    set recommendations(val) {
        this.latestResults = val;
    },

    subscribe(type, fn) {
        if (this.listeners[type]) {
            this.listeners[type].push(fn);
            return () => {
                this.listeners[type] = this.listeners[type].filter(f => f !== fn);
            };
        }
        return () => {};
    },

    notify(type) {
        if (this.listeners[type]) {
            this.listeners[type].forEach(fn => {
                try { fn(this); } catch (e) { console.error(`Listener error for ${type}:`, e); }
            });
        }
        const badge = document.getElementById('headerSkillBadge');
        if (badge) {
            badge.textContent = String(this.userSkills.length);
            badge.style.display = this.userSkills.length > 0 ? 'inline-flex' : 'none';
            if (window.NavbarFX && typeof window.NavbarFX.syncActivePill === 'function') {
                window.NavbarFX.syncActivePill(true);
            }
        }
    },

    validateAndNormalizeSkill(rawInput) {
        const raw = String(rawInput || '').trim();
        if (!raw) {
            return { ok: false, raw, reason: 'กรุณาพิมพ์ชื่อทักษะก่อนกดเพิ่ม' };
        }

        if (/[^\x20-\x7E]/.test(raw)) {
            return {
                ok: false,
                raw,
                reason: 'ไม่อนุญาตให้กรอกภาษาไทยหรือสัญลักษณ์พิเศษ กรุณากรอกชื่อทักษะภาษาอังกฤษเท่านั้น'
            };
        }

        if (raw.length > 40) {
            return {
                ok: false,
                raw,
                reason: 'ข้อความยาวเกิน 40 ตัวอักษร กรุณาระบุทีละ 1 ทักษะ'
            };
        }

        const lower = raw.toLowerCase().replace(/\s+/g, ' ').trim();
        const allowedFormat = /^(?:[a-z0-9]|\.[a-z0-9])[a-z0-9 .+#/-]{0,39}$/;
        if (!allowedFormat.test(lower) || /[<>{}$;=!?@*\\]/.test(lower)) {
            return {
                ok: false,
                raw,
                reason: 'รูปแบบอักขระไม่ถูกต้อง ใช้ได้เฉพาะ a-z, 0-9 และ . + # / - เท่านั้น'
            };
        }

        const bannedNoise = new Set(['etc', 'tools', 'skills', 'technologies', 'unknown', 'none', 'null', 'undefined', 'n/a', 'na']);
        if (/^\d+$/.test(lower) || /(.)\1{4,}/.test(lower) || bannedNoise.has(lower)) {
            return {
                ok: false,
                raw,
                reason: 'ไม่รองรับตัวเลขล้วน คำซ้ำผิดปกติ หรือคำทั่วไปที่ไม่ใช่ทักษะไอที'
            };
        }

        const synonyms = this.skillSynonyms || {};
        const canonical = synonyms[lower] || lower;
        const isSynonym = canonical !== lower;

        const pool = this.allSkills || [];
        if (pool.length > 0) {
            const exact = pool.find(s => s.toLowerCase() === canonical);
            if (!exact) {
                const suggestions = pool.filter(s =>
                    s.toLowerCase().includes(lower) || (lower.length >= 3 && s.toLowerCase().startsWith(lower.slice(0, 3)))
                ).slice(0, 3);

                return {
                    ok: false,
                    raw,
                    reason: `ไม่พบ "${raw}" ในคลังทักษะของระบบ`,
                    suggestions
                };
            }
            return { ok: true, raw, canonical: exact, isSynonym };
        }

        return { ok: true, raw, canonical, isSynonym };
    },

    addSkill(skillName, options = {}) {
        const check = this.validateAndNormalizeSkill(skillName);
        if (!check.ok) {
            this.lastValidationMessage = {
                type: 'error',
                title: 'ไม่ผ่านการตรวจสอบ',
                text: check.reason,
                rejected: [{ raw: check.raw, reason: check.reason, suggestions: check.suggestions || [] }]
            };
            if (!options.silent) {
                Swal.fire({
                    icon: 'warning',
                    title: 'ไม่ผ่านการตรวจสอบ',
                    text: check.reason,
                    toast: true,
                    position: 'top-end',
                    showConfirmButton: false,
                    timer: 3000,
                    timerProgressBar: true,
                    customClass: { popup: 'rounded-lg text-xs' }
                });
            }
            return { ok: false, check };
        }

        const clean = check.canonical;

        if (this.userSkills.includes(clean)) {
            this.lastValidationMessage = {
                type: 'info',
                title: 'ทักษะซ้ำ',
                text: `มี "${clean}" อยู่ในรายการแล้ว`
            };
            if (!options.silent) {
                Swal.fire({
                    icon: 'info',
                    title: 'ทักษะซ้ำ',
                    text: `มี "${clean}" อยู่ในรายการแล้ว`,
                    toast: true,
                    position: 'top-end',
                    showConfirmButton: false,
                    timer: 2000,
                    timerProgressBar: true,
                    customClass: { popup: 'rounded-lg text-xs' }
                });
            }
            return { ok: false, duplicate: true, check };
        }

        this.userSkills.push(clean);
        this.recordRecentSkill(clean);
        this.savePersistedState();
        this.lastValidationMessage = check.isSynonym
            ? {
                type: 'info',
                title: 'แปลงคำพ้องแล้ว',
                text: `"${check.raw}" → "${clean}"`
            }
            : {
                type: 'success',
                title: 'เพิ่มทักษะแล้ว',
                text: `"${clean}"`
            };

        this.notify('skills');
        return { ok: true, canonical: clean, check };
    },

    removeSkill(index) {
        if (index >= 0 && index < this.userSkills.length) {
            this.userSkills.splice(index, 1);
            this.savePersistedState();
            this.notify('skills');
        }
    },

    clearSkills() {
        this.userSkills = [];
        this.latestResults = null;
        this.lastValidationMessage = null;
        this.savePersistedState();
        try { sessionStorage.removeItem(this.STORAGE_KEYS.results); } catch (e) { }
        this.notify('skills');
        this.notify('results');
    },

    setSkills(skills) {
        const cleanList = [];
        for (const s of (Array.isArray(skills) ? skills : [])) {
            const check = this.validateAndNormalizeSkill(s);
            if (check.ok && !cleanList.includes(check.canonical)) {
                cleanList.push(check.canonical);
            }
        }
        this.userSkills = cleanList;
        this.lastValidationMessage = null;
        this.savePersistedState();
        this.notify('skills');
    },

    loadPersistedState() {
        try {
            const dbSet = new Set((this.allSkills || []).map(s => s.toLowerCase()));
            const filterValid = (list) => {
                if (!Array.isArray(list)) return [];
                const out = [];
                for (const item of list) {
                    const clean = String(item || '').trim().toLowerCase();
                    if (!clean) continue;
                    if (dbSet.size === 0 || dbSet.has(clean)) {
                        if (!out.includes(clean)) out.push(clean);
                    }
                }
                return out;
            };

            const savedSkills = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.skills) || '[]');
            const savedRecent = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.recent) || '[]');
            const savedInputDraft = localStorage.getItem(this.STORAGE_KEYS.inputDraft);
            const savedCatalogDraft = localStorage.getItem(this.STORAGE_KEYS.catalogDraft);

            this.userSkills = filterValid(savedSkills);
            this.recentSkills = filterValid(savedRecent).slice(0, 8);
            this.inputDraft = typeof savedInputDraft === 'string' ? savedInputDraft : '';
            this.catalogSearchDraft = typeof savedCatalogDraft === 'string' ? savedCatalogDraft : '';
            try {
                const savedResults = sessionStorage.getItem(this.STORAGE_KEYS.results);
                this.latestResults = savedResults ? JSON.parse(savedResults) : null;
            } catch (e) {
                this.latestResults = null;
            }
            this.notify('skills');
        } catch (e) { }
    },

    savePersistedState() {
        try {
            localStorage.setItem(this.STORAGE_KEYS.skills, JSON.stringify(this.userSkills));
            localStorage.setItem(this.STORAGE_KEYS.recent, JSON.stringify(this.recentSkills));
            localStorage.setItem(this.STORAGE_KEYS.inputDraft, this.inputDraft || '');
            localStorage.setItem(this.STORAGE_KEYS.catalogDraft, this.catalogSearchDraft || '');
        } catch (e) { }
    },

    setInputDraft(val) {
        this.inputDraft = String(val ?? '');
        this.savePersistedState();
    },

    setCatalogSearchDraft(val) {
        this.catalogSearchDraft = String(val ?? '');
        this.savePersistedState();
    },

    recordRecentSkill(skill) {
        const clean = String(skill || '').trim().toLowerCase();
        if (!clean) return;
        this.recentSkills = [clean, ...this.recentSkills.filter(s => s !== clean)].slice(0, 8);
    },

    setUserSkills(skills) {
        this.setSkills(skills);
    },

    setRole(role) {
        this.selectedRole = (role || '').trim();
        this.notify('role');
    },

    setResults(results) {
        this.latestResults = results;
        try {
            if (results) {
                sessionStorage.setItem(this.STORAGE_KEYS.results, JSON.stringify(results));
            } else {
                sessionStorage.removeItem(this.STORAGE_KEYS.results);
            }
        } catch (e) { }
        this.notify('results');
    },

    setRecommendations(results) {
        this.setResults(results);
    },

    suggestSkills(rawQuery, limit = 8) {
        const raw = String(rawQuery || '').trim();
        if (!raw) return { invalidFormat: false, items: [] };

        if (/[^\x20-\x7E]/.test(raw) || /[<>{}$;=!?@*\\]/.test(raw)) {
            return { invalidFormat: true, items: [] };
        }

        const q = raw.toLowerCase().replace(/\s+/g, ' ');
        const pool = this.allSkills || [];
        const synonyms = this.skillSynonyms || {};
        const selectedSet = new Set(this.userSkills.map(s => s.toLowerCase()));

        const exactSynTarget = synonyms[q] || '';
        const prefixSynMap = new Map();
        for (const [alias, canonical] of Object.entries(synonyms)) {
            if (alias.startsWith(q)) {
                const prev = prefixSynMap.get(canonical);
                if (!prev || alias.length < prev.length) {
                    prefixSynMap.set(canonical, alias);
                }
            }
        }

        const scored = [];
        for (const skill of pool) {
            const s = skill.toLowerCase();
            const alreadySelected = selectedSet.has(s);

            let score = 0;
            let matchedAlias = null;

            if (s === q || (exactSynTarget && s === exactSynTarget)) {
                score = 100;
                if (s !== q && s === exactSynTarget) matchedAlias = q;
            } else if (s.startsWith(q)) {
                score = 90;
            } else if (prefixSynMap.has(s)) {
                score = 80;
                matchedAlias = prefixSynMap.get(s);
            } else if (s.split(/[\s./-]+/).some(w => w.startsWith(q))) {
                score = 70;
            } else if (s.includes(q)) {
                score = 60;
            }

            if (score > 0) {
                scored.push({ skill, score, matchedAlias, alreadySelected });
            }
        }

        scored.sort((a, b) =>
            b.score - a.score ||
            Number(a.alreadySelected) - Number(b.alreadySelected) ||
            a.skill.length - b.skill.length ||
            a.skill.localeCompare(b.skill)
        );

        return {
            invalidFormat: false,
            items: scored.slice(0, limit).map(({ skill, matchedAlias, alreadySelected }) => ({
                skill,
                matchedAlias,
                alreadySelected
            }))
        };
    }
};
