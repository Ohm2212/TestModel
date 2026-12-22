window.WelcomeView = {
    render() {
        return `
        <div class="w-full space-y-8 sm:space-y-12 view-transition-in">

            <section class="max-w-4xl mx-auto py-6 sm:py-14 text-center space-y-5 sm:space-y-6">
                <p class="text-sm font-semibold text-blue-600">
                    SkillMatch IT · หลักสูตร มคอ.2
                </p>
                <h1 class="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 leading-tight">
                    ค้นหาสายงานไอทีที่เหมาะกับทักษะของคุณ
                </h1>
                <p class="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
                    บอกทักษะด้านไอทีที่คุณมี ระบบจะช่วยวิเคราะห์กลุ่มอาชีพและแนะนำตำแหน่งงานที่ตรงกับคุณที่สุด
                </p>

                <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
                    <a href="#/input"
                        class="btn-primary-blue w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl text-sm sm:text-base font-semibold inline-flex items-center justify-center gap-2 cursor-pointer">
                        <span>เริ่มกรอกทักษะ</span>
                        <i class="fa-solid fa-arrow-right text-xs"></i>
                    </a>
                    <a href="#/careers"
                        class="btn-secondary-blue w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl text-sm sm:text-base font-semibold inline-flex items-center justify-center gap-2 cursor-pointer">
                        <span>ดู 8 กลุ่มอาชีพ</span>
                    </a>
                </div>
            </section>

            <section class="border-t border-blue-200/80 pt-7 sm:pt-9 space-y-4">
                <div class="text-center sm:text-left">
                    <h2 class="text-base font-bold text-slate-700">
                        ขั้นตอนการใช้งาน
                    </h2>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                    <div class="welcome-step-card bg-white border border-blue-200/70 rounded-2xl p-5 sm:p-6 space-y-2.5">
                        <span class="inline-block text-xs font-bold font-english px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200">01</span>
                        <h3 class="text-base font-bold text-slate-900">กรอกทักษะที่มี</h3>
                        <p class="text-sm text-slate-500 leading-relaxed">
                            เลือกหรือพิมพ์ทักษะไอทีที่คุณถนัดจากคลังมาตรฐาน
                        </p>
                    </div>

                    <div class="welcome-step-card bg-white border border-blue-200/70 rounded-2xl p-5 sm:p-6 space-y-2.5">
                        <span class="inline-block text-xs font-bold font-english px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200">02</span>
                        <h3 class="text-base font-bold text-slate-900">วิเคราะห์ 8 กลุ่มอาชีพ</h3>
                        <p class="text-sm text-slate-500 leading-relaxed">
                            โมเดลจำแนกสายงาน มคอ.2 ที่ตรงกับทักษะของคุณ
                        </p>
                    </div>

                    <div class="welcome-step-card bg-white border border-blue-200/70 rounded-2xl p-5 sm:p-6 space-y-2.5">
                        <span class="inline-block text-xs font-bold font-english px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200">03</span>
                        <h3 class="text-base font-bold text-slate-900">แนะนำงานและ Skill Gap</h3>
                        <p class="text-sm text-slate-500 leading-relaxed">
                            ดูตำแหน่งงานจริงพร้อมทักษะที่ควรฝึกเพิ่มเติม
                        </p>
                    </div>
                </div>
            </section>

        </div>
        `;
    }
};
