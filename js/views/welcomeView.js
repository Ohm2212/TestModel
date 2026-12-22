window.WelcomeView = {
    render() {
        const floatingCards = [
            { id: 'G1', cls: 'hidden md:block left-[2%] top-[7%] w-24 lg:w-28', rot: '-6deg', delay: '0s', drift: '' },
            { id: 'G2', cls: 'hidden lg:block left-[12%] top-[41%] w-24', rot: '4deg', delay: '0.8s', drift: 'drift-b' },
            { id: 'G3', cls: 'hidden md:block left-[3%] bottom-[8%] w-24 lg:w-28', rot: '-4deg', delay: '1.6s', drift: 'drift-b' },
            { id: 'G4', cls: 'hidden lg:block left-[22%] bottom-[6%] w-20', rot: '6deg', delay: '2.2s', drift: '' },
            { id: 'G5', cls: 'hidden md:block right-[3%] top-[8%] w-24 lg:w-28', rot: '6deg', delay: '0.5s', drift: 'drift-b' },
            { id: 'G6', cls: 'hidden lg:block right-[12%] top-[40%] w-24', rot: '-5deg', delay: '1.4s', drift: '' },
            { id: 'G7', cls: 'hidden md:block right-[3%] bottom-[9%] w-24 lg:w-28', rot: '4deg', delay: '2.0s', drift: '' },
            { id: 'G8', cls: 'hidden lg:block right-[22%] bottom-[6%] w-20', rot: '-6deg', delay: '1.1s', drift: 'drift-b' }
        ];

        return `
        <div class="welcome-stage w-full view-transition-in">
            <div class="welcome-float-layer" aria-hidden="true">
                ${floatingCards.map(c => `
                    <div class="welcome-float-card ${c.drift} ${c.cls}" data-role="${c.id}"
                        style="--float-rot: ${c.rot}; animation-delay: ${c.delay};">
                        <img src="/assets/roles/${c.id}.svg" alt="" class="w-full h-auto rounded-lg block">
                    </div>
                `).join('')}
                <div class="welcome-vignette"></div>
            </div>

            <section class="relative z-10 min-h-[62vh] flex flex-col items-center justify-center text-center max-w-4xl mx-auto px-2 sm:px-6 py-10 sm:py-20 space-y-6">
                <h1 class="text-3xl sm:text-5xl font-extrabold text-slate-900 leading-tight tracking-tight">
                    ค้นหาสายงานไอที<br class="sm:hidden">ที่เหมาะกับทักษะของคุณ
                </h1>

                <p class="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
                    ระบุทักษะด้านไอทีที่คุณถนัด เพื่อให้ระบบวิเคราะห์กลุ่มอาชีพ มคอ.2 และแนะนำตำแหน่งงานจริงที่ตรงกับคุณ
                </p>

                <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full sm:w-auto pt-2">
                    <a href="#/input"
                        class="btn-primary-blue min-h-[50px] px-7 py-3 rounded-xl text-base font-semibold inline-flex items-center justify-center gap-2 cursor-pointer">
                        <span>เริ่มกรอกทักษะ</span>
                        <i class="fa-solid fa-arrow-right text-xs"></i>
                    </a>
                    <a href="#/careers"
                        class="btn-secondary-blue min-h-[50px] px-6 py-3 rounded-xl text-base font-semibold inline-flex items-center justify-center gap-2 cursor-pointer">
                        <span>สำรวจ 8 กลุ่มอาชีพ</span>
                    </a>
                </div>

                <button type="button" onclick="openGuideModal()"
                    class="skill-chip text-sm font-medium text-blue-700 hover:underline cursor-pointer pt-1 px-2 py-1 rounded-lg">
                    ดูวิธีใช้งานระบบ
                </button>
            </section>
        </div>
        `;
    }
};
