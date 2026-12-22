window.JobComponents = {
    ROLE_THEMES: {
        'G1': { roleId: 'G1', imageUrl: '/assets/roles/G1.svg', color: 'blue', accent: '#2563eb', badgeBg: 'bg-blue-50 text-blue-700 border-blue-200', barColor: 'bg-blue-600' },
        'G2': { roleId: 'G2', imageUrl: '/assets/roles/G2.svg', color: 'indigo', accent: '#4f46e5', badgeBg: 'bg-indigo-50 text-indigo-700 border-indigo-200', barColor: 'bg-indigo-600' },
        'G3': { roleId: 'G3', imageUrl: '/assets/roles/G3.svg', color: 'violet', accent: '#7c3aed', badgeBg: 'bg-violet-50 text-violet-700 border-violet-200', barColor: 'bg-violet-600' },
        'G4': { roleId: 'G4', imageUrl: '/assets/roles/G4.svg', color: 'teal', accent: '#0d9488', badgeBg: 'bg-teal-50 text-teal-700 border-teal-200', barColor: 'bg-teal-600' },
        'G5': { roleId: 'G5', imageUrl: '/assets/roles/G5.svg', color: 'cyan', accent: '#0891b2', badgeBg: 'bg-cyan-50 text-cyan-700 border-cyan-200', barColor: 'bg-cyan-600' },
        'G6': { roleId: 'G6', imageUrl: '/assets/roles/G6.svg', color: 'sky', accent: '#0284c7', badgeBg: 'bg-sky-50 text-sky-700 border-sky-200', barColor: 'bg-sky-600' },
        'G7': { roleId: 'G7', imageUrl: '/assets/roles/G7.svg', color: 'amber', accent: '#d97706', badgeBg: 'bg-amber-50 text-amber-700 border-amber-200', barColor: 'bg-amber-600' },
        'G8': { roleId: 'G8', imageUrl: '/assets/roles/G8.svg', color: 'rose', accent: '#e11d48', badgeBg: 'bg-rose-50 text-rose-700 border-rose-200', barColor: 'bg-rose-600' }
    },

    normalizeRoleKey(roleId) {
        if (!roleId) return 'G1';
        const raw = String(roleId).trim().toUpperCase();
        const aliasMap = {
            '8.1': 'G4', '8.2': 'G5', '8.3': 'G8', '8.4': 'G7',
            '8.5': 'G3', '8.6': 'G1', '8.7': 'G6', '8.8': 'G2'
        };
        return aliasMap[raw] || (this.ROLE_THEMES[raw] ? raw : 'G1');
    },

    getRoleTheme(roleId) {
        const key = this.normalizeRoleKey(roleId);
        return this.ROLE_THEMES[key] || this.ROLE_THEMES['G1'];
    },

    getRoleMeta(roleId) {
        const key = this.normalizeRoleKey(roleId);
        const roles = AppState.curriculumRoles || [];
        return roles.find(r => r.id === key) || null;
    },

    getRoleKeywords(roleId) {
        const meta = this.getRoleMeta(roleId);
        if (meta && Array.isArray(meta.keywords) && meta.keywords.length > 0) {
            return meta.keywords;
        }
        if (meta && Array.isArray(meta.core_skills) && meta.core_skills.length > 0) {
            return meta.core_skills;
        }
        return [];
    },

    getReadinessStatus(readiness) {
        const val = Number(readiness) || 0;
        if (val >= 80) {
            return {
                level: 'high',
                text: 'พร้อมทำงานสูง',
                badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                textColor: 'text-emerald-700'
            };
        }
        if (val >= 50) {
            return {
                level: 'medium',
                text: 'พร้อมทำงานปานกลาง',
                badgeBg: 'bg-blue-50 text-blue-700 border-blue-200',
                textColor: 'text-blue-700'
            };
        }
        return {
            level: 'low',
            text: 'ระดับเริ่มต้น ควรเสริมทักษะแกน',
            badgeBg: 'bg-slate-100 text-slate-700 border-slate-200',
            textColor: 'text-slate-600'
        };
    }
};
