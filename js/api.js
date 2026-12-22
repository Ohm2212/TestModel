/**
 * API Client & Network Service for SkillMatch IT
 */
window.ApiClient = {
    baseUrl: (window.location.origin && window.location.origin.startsWith("http"))
        ? window.location.origin
        : "http://127.0.0.1:8000",

    escapeHTML(str) {
        const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
        return String(str ?? '').replace(/[&<>"']/g, tag => map[tag] || tag);
    },

    async detectActiveBackend() {
        const ports = [8000, 8001, 8080, 8888, 5000];
        const isHttpOrigin = Boolean(window.location.origin && window.location.origin.startsWith("http"));
        const isLocalHost = ["127.0.0.1", "localhost", ""].includes(window.location.hostname);

        if (isHttpOrigin) {
            try {
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 5000);
                const res = await fetch(`${window.location.origin}/health`, { method: "GET", signal: controller.signal });
                clearTimeout(timeoutId);
                const info = await res.json();
                if (info.status === "online") {
                    this.baseUrl = window.location.origin;
                    return this.baseUrl;
                }
            } catch (e) { }

            if (!isLocalHost) {
                this.baseUrl = window.location.origin;
                return this.baseUrl;
            }
        }

        for (const port of ports) {
            const testUrl = `http://127.0.0.1:${port}`;
            try {
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 600);
                const res = await fetch(`${testUrl}/health`, { method: "GET", signal: controller.signal });
                clearTimeout(timeoutId);
                const info = await res.json();
                if (info.status === "online") {
                    this.baseUrl = testUrl;
                    return this.baseUrl;
                }
            } catch (e) { }
        }
        return this.baseUrl;
    },

    async fetchWithRetry(endpoint, options = {}) {
        try {
            const res = await fetch(`${this.baseUrl}${endpoint}`, options);
            if (res.ok) return res;
            throw new Error(`HTTP ${res.status}`);
        } catch (err) {
            await this.detectActiveBackend();
            const retryRes = await fetch(`${this.baseUrl}${endpoint}`, options);
            if (!retryRes.ok) throw new Error(`HTTP ${retryRes.status} on retry`);
            return retryRes;
        }
    },

    async loadSkillsAndRoles() {
        try {
            const [skillsRes, rolesRes] = await Promise.all([
                this.fetchWithRetry("/api/skills", { method: "GET" }),
                this.fetchWithRetry("/api/roles", { method: "GET" })
            ]);

            const skillsData = await skillsRes.json();
            const rolesData = await rolesRes.json();

            if (skillsData && skillsData.skills) {
                AppState.allSkills = skillsData.skills;
            }
            if (skillsData && skillsData.accepted_skills) {
                AppState.acceptedSkills = skillsData.accepted_skills;
            } else {
                AppState.acceptedSkills = AppState.allSkills;
            }
            if (skillsData && skillsData.synonyms) {
                AppState.skillSynonyms = skillsData.synonyms;
            }
            if (rolesData && rolesData.roles) {
                AppState.allRoles = rolesData.roles;
            }
            if (rolesData && rolesData.curriculum_roles) {
                AppState.curriculumRoles = rolesData.curriculum_roles;
            }
            return {
                skills: AppState.allSkills,
                acceptedSkills: AppState.acceptedSkills,
                roles: AppState.allRoles,
                curriculum_roles: AppState.curriculumRoles
            };
        } catch (err) {
            console.warn("Error preloading skills/roles:", err);
            return { skills: [], acceptedSkills: [], roles: [], curriculum_roles: [] };
        }
    },

    async validateSkills(skills) {
        const response = await this.fetchWithRetry("/api/validate-skills", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ skills: skills || [] })
        });
        return await response.json();
    },

    async getRecommendations(role, skills) {
        const response = await this.fetchWithRetry("/recommend", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                preference: role || "",
                skills: skills || []
            })
        });
        return await response.json();
    }
};
