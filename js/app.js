/**
 * SkillMatch IT - Main Application Bootstrapper
 */
window.App = {
    async init() {
        console.log("🚀 Initializing SkillMatch IT SPA...");

        // 1. Register 3 Primary Pages + Careers Overview + Skills Catalog
        AppRouter.register('#/welcome', WelcomeView, { title: 'หน้าต้อนรับ | SkillMatch IT' });
        AppRouter.register('#/careers', CareersView, { title: '8 กลุ่มอาชีพ มคอ.2 | SkillMatch IT' });
        AppRouter.register('#/input', InputView, { title: 'กรอกและตรวจสอบทักษะ | SkillMatch IT' });
        AppRouter.register('#/results', ResultsView, { title: 'ผลการแนะนำกลุ่มอาชีพและงาน | SkillMatch IT' });
        AppRouter.register('#/skills', SkillsView, { title: 'คลังทักษะมาตรฐาน | SkillMatch IT' });

        // 2. Detect backend API
        await ApiClient.detectActiveBackend();

        // 3. Load catalog of skills, synonyms, and 8 career roles (with illustrations & keywords)
        const catalog = await ApiClient.loadSkillsAndRoles();
        console.log(`✅ Loaded ${catalog.skills.length} skills (${catalog.acceptedSkills.length} accepted) and ${catalog.curriculum_roles.length} roles.`);
        document.dispatchEvent(new CustomEvent('skillmatch:catalog-ready'));

        AppState.loadPersistedState();

        // 4. Start Router
        AppRouter.init();

        // 5. Global dropdown close listener
        document.addEventListener('click', (e) => {
            const dropdown = document.getElementById('suggestionsDropdown');
            const searchInput = document.getElementById('skillSearchInput');
            if (dropdown && searchInput &&
                !dropdown.contains(e.target) && e.target !== searchInput) {
                dropdown.classList.add('hidden');
            }
        });
    }
};

window.addEventListener('DOMContentLoaded', () => {
    App.init().catch(err => {
        console.error('❌ App initialization failed:', err);
        Swal.fire({
            icon: 'error',
            title: 'ไม่สามารถเริ่มต้นระบบได้',
            text: 'ไม่พบ Backend API กรุณาตรวจสอบว่าเซิร์ฟเวอร์ทำงานอยู่ แล้วรีเฟรชหน้าใหม่',
            confirmButtonColor: '#2563eb',
            confirmButtonText: 'รีเฟรช',
            customClass: { popup: 'rounded-2xl p-6', confirmButton: 'rounded-xl' }
        }).then(() => window.location.reload());
    });
});
