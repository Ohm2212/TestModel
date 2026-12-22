/**
 * SkillMatch IT — Welcome View (4-Slide Antigravity Presentation)
 * Pure HTML, CSS & Vanilla JS (zero Tailwind, zero FontAwesome, zero third-party UI libs).
 */
window.WelcomeView = {
    SAMPLE_ROLE_ID: 'G1',
    SAMPLE_FALLBACK: {
        id: 'G1',
        title: 'นักพัฒนาซอฟต์แวร์',
        en_title: 'Software Developer',
        skills: ['.net', 'angular', 'c#', 'rest api', 'java', 'sql']
    },
    SLIDE_LABELS: [
        'แนะนำตัว',
        'วิธีใช้',
        'ลองเล่นผลลัพธ์',
        'หน้าต่างๆ ในเว็บ'
    ],
    PAGE_MAP: [
        {
            href: '#/input',
            target: '',
            title: 'กรอกทักษะ',
            short: 'พิมพ์หรือเลือกทักษะที่มีจริง พร้อมชุดตัวอย่างสำเร็จรูป',
            detail: 'เริ่มจากใส่ทักษะภาษาอังกฤษที่ทำได้จริง ระบบช่วยตรวจคำซ้ำและแนะนำคำที่ตรงคลังมาตรฐาน',
            icon: '<path d="M4 6h16M4 12h10M4 18h7"/><circle cx="17.5" cy="16.5" r="2.5"/><path d="M19.5 18.5L21 20"/>'
        },
        {
            href: '#/results',
            target: '',
            title: 'ผลการแนะนำ',
            short: 'ดูสายงานที่ตรง อันดับงานจริง และทักษะที่ควรฝึกเพิ่ม',
            detail: 'หลังกรอกทักษะ หน้านี้จะสรุปสายงาน มคอ.2 ที่เหมาะที่สุด พร้อมตำแหน่งงานจริงและช่องว่างทักษะ',
            icon: '<path d="M4 19h16"/><rect x="6" y="11" width="3" height="6" rx="1"/><rect x="11" y="7" width="3" height="10" rx="1"/><rect x="16" y="13" width="3" height="4" rx="1"/>'
        },
        {
            href: '#/careers',
            target: '',
            title: '8 กลุ่มอาชีพ',
            short: 'สำรวจรายละเอียดครบทั้ง 8 สายงานตามหลักสูตร มคอ.2',
            detail: 'เปรียบเทียบลักษณะงาน คีย์เวิร์ดหลัก และแนวทางศึกษาต่อของแต่ละกลุ่มอาชีพได้ในที่เดียว',
            icon: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M3 12h18"/>'
        },
        {
            href: '#/skills',
            target: '',
            title: 'คลังทักษะ',
            short: 'ค้นหาและดูทักษะทั้งหมดที่มีงานรองรับจริงในระบบ',
            detail: 'เปิดเช็กคำศัพท์ทักษะมาตรฐานทั้งหมด ค้นหาง่าย และกดส่งเข้าหน้ากรอกทักษะได้ทันที',
            icon: '<path d="M12 3l8 4.5-8 4.5-8-4.5L12 3z"/><path d="M4 12l8 4.5 8-4.5"/><path d="M4 16.5L12 21l8-4.5"/>'
        },
        {
            href: '/inspect.html',
            target: '_blank',
            title: 'แกะรอยระบบ',
            short: 'เปิดดูเบื้องหลังการทำงานและขั้นตอนคำนวณของระบบ',
            detail: 'เหมาะสำหรับตรวจเช็กตรรกะการให้คะแนน โมเดล และการแมปทักษะแบบโปร่งใส (เปิดแท็บใหม่)',
            icon: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.2-4.2"/><path d="M9 11h4M11 9v4"/>'
        }
    ],

    selectedSkills: new Set(),
    activeSlide: 0,
    spotlightIdx: 0,
    displayedPct: 0,
    _pctRafId: null,
    _scrollRafId: null,
    _scrollHandler: null,
    _resizeHandler: null,
    _sampleAnimatedIn: false,
    observer: null,
    keyHandler: null,
    catalogHandler: null,

    escape(str) {
        if (window.ApiClient && typeof window.ApiClient.escapeHTML === 'function') {
            return window.ApiClient.escapeHTML(str);
        }
        const div = document.createElement('div');
        div.textContent = String(str ?? '');
        return div.innerHTML;
    },

    getSampleRole() {
        const roles = (window.AppState && Array.isArray(window.AppState.curriculumRoles))
            ? window.AppState.curriculumRoles
            : [];
        const meta = roles.find(r => r.id === this.SAMPLE_ROLE_ID);
        const skills = (meta && Array.isArray(meta.keywords) && meta.keywords.length > 0)
            ? meta.keywords.slice(0, 6)
            : this.SAMPLE_FALLBACK.skills;

        return {
            id: this.SAMPLE_ROLE_ID,
            title: (meta && meta.title) || this.SAMPLE_FALLBACK.title,
            en_title: (meta && meta.en_title) || this.SAMPLE_FALLBACK.en_title,
            skills
        };
    },

    ensureDefaultSelection() {
        const role = this.getSampleRole();
        const validSet = new Set(role.skills.map(s => s.toLowerCase()));
        // Keep only still-valid selections; seed 2 skills on first visit so UI feels alive immediately
        const kept = [...this.selectedSkills].filter(s => validSet.has(s.toLowerCase()));
        if (kept.length === 0 && !this._hasUserCleared) {
            this.selectedSkills = new Set(role.skills.slice(0, 2));
        } else {
            this.selectedSkills = new Set(kept);
        }
    },

    iconArrowRight() {
        return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg>';
    },

    iconCheck() {
        return '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg>';
    },

    computeSampleState() {
        const role = this.getSampleRole();
        this.ensureDefaultSelection();

        const have = role.skills.filter(s => this.selectedSkills.has(s));
        const miss = role.skills.filter(s => !this.selectedSkills.has(s));
        const total = role.skills.length || 1;
        const pct = Math.round((have.length / total) * 100);

        let hint = 'ลองกดเลือกทักษะที่คุณคุ้นเคยทางซ้าย';
        if (have.length > 0 && have.length < total) {
            hint = `เลือกแล้ว ${have.length} ตัว ลองฝึกเพิ่มอีก ${miss.length} ตัวเพื่อครบชุดตัวอย่าง`;
        } else if (have.length === total) {
            hint = 'ครบทั้ง 6 ทักษะตัวอย่างแล้ว พร้อมไปวิเคราะห์จริงได้เลย';
        }

        return { role, have, miss, total, pct, hint };
    },

    renderSamplePlayground() {
        const { role, have, miss, hint } = this.computeSampleState();
        const initialPct = this._sampleAnimatedIn ? Math.round(this.displayedPct) : 0;

        const chipsHTML = role.skills.map(skill => {
            const pressed = this.selectedSkills.has(skill);
            const escaped = this.escape(skill);
            return `
                <button type="button" class="w-chip" data-skill="${escaped}" aria-pressed="${pressed ? 'true' : 'false'}"
                    onclick="WelcomeView.toggleSampleSkill(this.dataset.skill)">
                    <span class="w-chip-check">${pressed ? this.iconCheck() : ''}</span>
                    <span>${escaped}</span>
                </button>
            `;
        }).join('');

        const haveHTML = have.length > 0
            ? have.map(s => `<span class="w-mini-token w-mini-have">${this.escape(s)}</span>`).join('')
            : '<span class="w-mini-token w-mini-miss">ยังไม่ได้เลือก</span>';

        const missHTML = miss.length > 0
            ? miss.map(s => `<span class="w-mini-token w-mini-miss">${this.escape(s)}</span>`).join('')
            : '<span class="w-mini-token w-mini-have">ครบชุดตัวอย่างแล้ว</span>';

        return `
            <div class="w-play-left">
                <div class="w-play-head">
                    <img class="w-role-thumb" src="/assets/roles/${this.escape(role.id)}.svg"
                        alt="${this.escape(role.title)}" onerror="this.style.display='none'">
                    <div>
                        <span class="w-role-code">${this.escape(role.id)}</span>
                        <h3 class="w-role-title">${this.escape(role.title)} (${this.escape(role.en_title)})</h3>
                    </div>
                </div>

                <p class="w-play-prompt">กดเปิด/ปิดทักษะที่คุณทำได้จริง แล้วดูผลลัพธ์ด้านขวาขยับทันที</p>

                <div class="w-chip-grid" id="wSampleChips" role="group" aria-label="เลือกทักษะตัวอย่างของ ${this.escape(role.title)}">
                    ${chipsHTML}
                </div>

                <p class="w-play-note">
                    แสดงเฉพาะ 1 สายงานตัวอย่างจากฐานข้อมูลจริง (คำนวณจากการกดของคุณตรงๆ ไม่มีการใส่เลขคะแนนหลอก)
                </p>
            </div>

            <div class="w-play-right" aria-live="polite">
                <div>
                    <div class="w-meter-row">
                        <div class="w-ring" id="wRing" style="--w-pct: ${initialPct};">
                            <span class="w-ring-val" id="wRingVal">${initialPct}%</span>
                        </div>
                        <div>
                            <div class="w-meter-label">ความตรงกับแกนหลักตัวอย่าง</div>
                            <div class="w-meter-count" id="wMeterCount">มีแล้ว ${have.length} / ${role.skills.length} ทักษะ</div>
                            <div class="w-meter-hint" id="wMeterHint">${hint}</div>
                        </div>
                    </div>

                    <div class="w-bar-track" style="margin-top: 1rem;">
                        <div class="w-bar-fill" id="wBarFill" style="width: ${initialPct}%;"></div>
                    </div>
                </div>

                <div class="w-gap-lists">
                    <div>
                        <div class="w-gap-group-title" id="wHaveTitle">มีแล้ว (${have.length})</div>
                        <div class="w-gap-tokens" id="wHaveTokens">${haveHTML}</div>
                    </div>
                    <div>
                        <div class="w-gap-group-title" id="wMissTitle">ลองฝึกเพิ่ม (${miss.length})</div>
                        <div class="w-gap-tokens" id="wMissTokens">${missHTML}</div>
                    </div>
                </div>

                <div class="w-play-actions">
                    <button type="button" class="w-reset-link" onclick="WelcomeView.resetSampleSkills()">
                        ล้างที่เลือก
                    </button>
                    <button type="button" class="w-btn w-btn-primary w-btn-sm" onclick="WelcomeView.sendSampleToInput()">
                        <span id="wSendBtnLabel">${have.length > 0 ? `ส่ง ${have.length} ทักษะนี้ไปลองจริง` : 'ไปหน้ากรอกทักษะ'}</span>
                        ${this.iconArrowRight()}
                    </button>
                </div>
            </div>
        `;
    },

    applySamplePctVisual(val) {
        const clamped = Math.max(0, Math.min(100, val));
        const ring = document.getElementById('wRing');
        const ringVal = document.getElementById('wRingVal');
        const barFill = document.getElementById('wBarFill');

        if (ring) ring.style.setProperty('--w-pct', clamped.toFixed(2));
        if (ringVal) ringVal.textContent = `${Math.round(clamped)}%`;
        if (barFill) barFill.style.width = `${clamped.toFixed(2)}%`;
    },

    animateSamplePct(targetPct, forceStartVal = null) {
        if (this._pctRafId !== null) {
            window.cancelAnimationFrame(this._pctRafId);
            this._pctRafId = null;
        }

        const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const startVal = forceStartVal !== null ? forceStartVal : this.displayedPct;

        if (reduced || Math.abs(targetPct - startVal) < 0.01) {
            this.displayedPct = targetPct;
            this.applySamplePctVisual(targetPct);
            return;
        }

        const duration = 560;
        const startTime = performance.now();

        const tick = (now) => {
            const progress = Math.min(1, (now - startTime) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            this.displayedPct = startVal + (targetPct - startVal) * eased;
            this.applySamplePctVisual(this.displayedPct);

            if (progress < 1) {
                this._pctRafId = window.requestAnimationFrame(tick);
            } else {
                this.displayedPct = targetPct;
                this.applySamplePctVisual(targetPct);
                this._pctRafId = null;
            }
        };

        this._pctRafId = window.requestAnimationFrame(tick);
    },

    updateSamplePlaygroundUI() {
        const { role, have, miss, pct, hint } = this.computeSampleState();

        const chipsWrap = document.getElementById('wSampleChips');
        if (chipsWrap) {
            chipsWrap.querySelectorAll('.w-chip').forEach(btn => {
                const skill = btn.getAttribute('data-skill') || '';
                const pressed = this.selectedSkills.has(skill);
                btn.setAttribute('aria-pressed', pressed ? 'true' : 'false');
                const check = btn.querySelector('.w-chip-check');
                if (check) check.innerHTML = pressed ? this.iconCheck() : '';
            });
        }

        const countEl = document.getElementById('wMeterCount');
        if (countEl) countEl.textContent = `มีแล้ว ${have.length} / ${role.skills.length} ทักษะ`;

        const hintEl = document.getElementById('wMeterHint');
        if (hintEl) hintEl.textContent = hint;

        const haveTitle = document.getElementById('wHaveTitle');
        if (haveTitle) haveTitle.textContent = `มีแล้ว (${have.length})`;

        const haveTokens = document.getElementById('wHaveTokens');
        if (haveTokens) {
            haveTokens.innerHTML = have.length > 0
                ? have.map(s => `<span class="w-mini-token w-mini-have">${this.escape(s)}</span>`).join('')
                : '<span class="w-mini-token w-mini-miss">ยังไม่ได้เลือก</span>';
        }

        const missTitle = document.getElementById('wMissTitle');
        if (missTitle) missTitle.textContent = `ลองฝึกเพิ่ม (${miss.length})`;

        const missTokens = document.getElementById('wMissTokens');
        if (missTokens) {
            missTokens.innerHTML = miss.length > 0
                ? miss.map(s => `<span class="w-mini-token w-mini-miss">${this.escape(s)}</span>`).join('')
                : '<span class="w-mini-token w-mini-have">ครบชุดตัวอย่างแล้ว</span>';
        }

        const sendLabel = document.getElementById('wSendBtnLabel');
        if (sendLabel) {
            sendLabel.textContent = have.length > 0 ? `ส่ง ${have.length} ทักษะนี้ไปลองจริง` : 'ไปหน้ากรอกทักษะ';
        }

        this._sampleAnimatedIn = true;
        this.animateSamplePct(pct);
    },

    updateSlideTitleScales() {
        const deck = document.getElementById('welcomeDeck');
        if (!deck) return;

        const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const deckRect = deck.getBoundingClientRect();
        const deckCenter = deckRect.top + deckRect.height / 2;
        const maxDist = Math.max(1, deckRect.height * 0.82);

        deck.querySelectorAll('.w-slide').forEach(slide => {
            const title = slide.querySelector('.w-scale-title');
            if (!title) return;

            if (reduced) {
                title.style.setProperty('--w-title-scale', '1');
                title.style.setProperty('--w-title-y', '0px');
                title.style.setProperty('--w-title-opacity', '1');
                return;
            }

            const slideRect = slide.getBoundingClientRect();
            const slideCenter = slideRect.top + slideRect.height / 2;
            const dist = Math.abs(slideCenter - deckCenter);
            const norm = Math.max(0, Math.min(1, 1 - dist / maxDist));
            const eased = 1 - Math.pow(1 - norm, 2.2);

            const scale = 0.80 + 0.20 * eased;
            const y = (1 - eased) * 26;
            const opacity = 0.18 + 0.82 * eased;

            title.style.setProperty('--w-title-scale', scale.toFixed(4));
            title.style.setProperty('--w-title-y', `${y.toFixed(2)}px`);
            title.style.setProperty('--w-title-opacity', opacity.toFixed(3));
        });
    },

    renderPageMap() {
        const cards = this.PAGE_MAP.map((p, idx) => `
            <a href="${p.href}" ${p.target ? `target="${p.target}" rel="noopener"` : ''}
                class="w-map-card ${idx === this.spotlightIdx ? 'is-spotlight' : ''}"
                data-map-idx="${idx}"
                onmouseenter="WelcomeView.setSpotlight(${idx})"
                onfocus="WelcomeView.setSpotlight(${idx})">
                <span class="w-map-icon" aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                        ${p.icon}
                    </svg>
                </span>
                <span class="w-map-title">${this.escape(p.title)}</span>
                <p class="w-map-desc">${this.escape(p.short)}</p>
                <span class="w-map-go">เปิดหน้านี้ ${this.iconArrowRight()}</span>
            </a>
        `).join('');

        const active = this.PAGE_MAP[this.spotlightIdx] || this.PAGE_MAP[0];
        return `
            <div class="w-map-grid">${cards}</div>
            <div class="w-map-spotlight" id="welcomeMapSpotlight" aria-live="polite">
                <span><strong>${this.escape(active.title)}</strong> — ${this.escape(active.detail)}</span>
                <a href="${active.href}" ${active.target ? `target="${active.target}" rel="noopener"` : ''}
                    class="w-btn w-btn-primary w-btn-sm">
                    <span>ไปที่หน้า${this.escape(active.title)}</span>
                    ${this.iconArrowRight()}
                </a>
            </div>
        `;
    },

    renderDots() {
        return this.SLIDE_LABELS.map((label, idx) => `
            <button type="button" class="w-dot" data-slide-dot="${idx}"
                aria-label="ไปสไลด์ ${idx + 1} ${this.escape(label)}"
                aria-current="${idx === this.activeSlide ? 'step' : 'false'}"
                onclick="WelcomeView.goToSlide(${idx})">
                <span class="w-dot-label">${this.escape(label)}</span>
            </button>
        `).join('');
    },

    render() {
        this._hasUserCleared = false;
        this.activeSlide = 0;

        return `
        <div class="w-root" id="welcomeRoot">
            <div class="w-aura" aria-hidden="true"></div>
            <canvas class="w-canvas" id="welcomeCanvas" aria-hidden="true"></canvas>

            <nav class="w-dots" aria-label="นำทางสไลด์หน้าแรก">
                ${this.renderDots()}
            </nav>

            <div class="w-progress-meta" id="welcomeSlideCounter" aria-live="polite">
                <strong>01</strong> / 04
            </div>

            <div class="w-deck" id="welcomeDeck">

                <!-- SLIDE 1 — แนะนำตัว -->
                <section class="w-slide is-active" data-slide-idx="0" aria-label="แนะนำตัว SkillMatch IT">
                    <div class="w-slide-inner">
                        <span class="w-eyebrow w-reveal">
                            <span class="w-eyebrow-dot" aria-hidden="true"></span>
                            8 กลุ่มอาชีพตามหลักสูตร มคอ.2
                        </span>

                        <h1 class="w-hero-title w-scale-title">
                            จับคู่ทักษะจริงของคุณ<br>
                            <span class="w-hero-accent">สู่สายงานไอทีที่ใช่</span>
                        </h1>

                        <p class="w-hero-sub w-reveal w-delay-2">
                            SkillMatch IT ช่วยวิเคราะห์จากทักษะที่คุณทำได้จริง เทียบกับฐานข้อมูลตำแหน่งงานในไทยครบ 8 สายงาน มคอ.2 พร้อมชี้ทักษะที่ควรฝึกเพิ่ม
                        </p>

                        <div class="w-actions w-reveal w-delay-3">
                            <a href="#/input" class="w-btn w-btn-primary">
                                <span>เริ่มกรอกทักษะ</span>
                                ${this.iconArrowRight()}
                            </a>
                            <button type="button" class="w-btn w-btn-ghost" onclick="WelcomeView.goToSlide(1)">
                                <span>ดูวิธีใช้สั้นๆ</span>
                            </button>
                        </div>
                    </div>

                    <button type="button" class="w-scroll-cue" onclick="WelcomeView.goToSlide(1)" aria-label="เลื่อนลงไปสไลด์วิธีใช้">
                        <span>เลื่อนลงดูต่อ</span>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M6 9l6 6 6-6"/>
                        </svg>
                    </button>
                </section>

                <!-- SLIDE 2 — วิธีใช้ -->
                <section class="w-slide" data-slide-idx="1" aria-label="วิธีใช้งานระบบ">
                    <div class="w-slide-inner">
                        <span class="w-eyebrow w-reveal">วิธีใช้</span>
                        <h2 class="w-section-title w-scale-title">เข้าใจระบบได้ใน 3 ขั้น</h2>
                        <p class="w-section-sub w-reveal w-delay-2">
                            ไม่ต้องเดาว่าตัวเองเหมาะกับงานไหน แค่ใส่สิ่งที่มี ระบบจัดการเทียบให้หมด
                        </p>

                        <div class="w-steps-wrap w-reveal w-delay-3">
                            <div class="w-steps-line" aria-hidden="true"></div>

                            <article class="w-step-card">
                                <span class="w-step-num">01</span>
                                <h3>ใส่ทักษะที่มีจริง</h3>
                                <p>พิมพ์ชื่อทักษะภาษาอังกฤษที่คุ้นเคย หรือกดเลือกจากชุดตัวอย่างและคลังทักษะมาตรฐาน</p>
                                <span class="w-step-tag">ทำได้ที่หน้า กรอกทักษะ</span>
                            </article>

                            <article class="w-step-card">
                                <span class="w-step-num">02</span>
                                <h3>ระบบช่วยเทียบสายงาน</h3>
                                <p>โมเดลนำทักษะไปคำนวณความสอดคล้องกับ 8 กลุ่มอาชีพตามหลักสูตร มคอ.2 ให้ทันที</p>
                                <span class="w-step-tag">คำนวณอัตโนมัติ</span>
                            </article>

                            <article class="w-step-card">
                                <span class="w-step-num">03</span>
                                <h3>ดูงานที่ตรงและสิ่งที่ขาด</h3>
                                <p>แสดงอันดับตำแหน่งงานที่เหมาะกับคุณ พร้อมแยกชัดว่าควรฝึกทักษะอะไรเพิ่มต่อ</p>
                                <span class="w-step-tag">พร้อมลิงก์สายงาน</span>
                            </article>
                        </div>

                        <div class="w-actions w-reveal w-delay-4">
                            <button type="button" class="w-btn w-btn-primary" onclick="WelcomeView.goToSlide(2)">
                                <span>ลองกดเล่นผลลัพธ์ตัวอย่าง</span>
                                ${this.iconArrowRight()}
                            </button>
                        </div>
                    </div>
                </section>

                <!-- SLIDE 3 — ตัวอย่างผลลัพธ์แบบโต้ตอบได้ (1 กลุ่ม) -->
                <section class="w-slide" data-slide-idx="2" aria-label="ลองเล่นผลลัพธ์ตัวอย่าง">
                    <div class="w-slide-inner">
                        <span class="w-eyebrow w-reveal">ลองเล่นก่อนใช้จริง</span>
                        <h2 class="w-section-title w-scale-title">ตัวอย่างผลลัพธ์ 1 กลุ่มอาชีพ</h2>
                        <p class="w-section-sub w-reveal w-delay-2">
                            ลองคลิกเลือกทักษะด้านล่าง เพื่อดูการเช็กความพร้อมและแยกทักษะที่ควรฝึกเพิ่มแบบสดๆ
                        </p>

                        <div class="w-play-card w-reveal w-delay-3" id="welcomeSampleCard">
                            ${this.renderSamplePlayground()}
                        </div>
                    </div>
                </section>

                <!-- SLIDE 4 — แผนที่หน้าต่างๆ ในเว็บ -->
                <section class="w-slide" data-slide-idx="3" aria-label="หน้าต่างๆ ในระบบ">
                    <div class="w-slide-inner">
                        <span class="w-eyebrow w-reveal">สำรวจระบบ</span>
                        <h2 class="w-section-title w-scale-title">ในเว็บมีหน้าไหนทำอะไรบ้าง</h2>
                        <p class="w-section-sub w-reveal w-delay-2">
                            ชี้หรือกดที่การ์ดเพื่อดูคำอธิบายสั้นๆ แล้วกระโดดเข้าใช้งานได้ทันที
                        </p>

                        <div class="w-reveal w-delay-3" style="width: 100%;" id="welcomePageMapWrap">
                            ${this.renderPageMap()}
                        </div>

                        <div class="w-actions w-reveal w-delay-4">
                            <a href="#/input" class="w-btn w-btn-primary">
                                <span>พร้อมแล้ว เริ่มกรอกทักษะเลย</span>
                                ${this.iconArrowRight()}
                            </a>
                            <button type="button" class="w-btn w-btn-ghost" onclick="WelcomeView.goToSlide(0)">
                                <span>กลับขึ้นสไลด์แรก</span>
                            </button>
                        </div>

                        <div class="w-inline-footer">
                            <strong>SkillMatch IT</strong>
                            <span>ระบบวิเคราะห์กลุ่มอาชีพ มคอ.2 และแนะนำตำแหน่งงานไอที</span>
                        </div>
                    </div>
                </section>

            </div>
        </div>
        `;
    },

    toggleSampleSkill(skill) {
        if (!skill) return;
        if (this.selectedSkills.has(skill)) {
            this.selectedSkills.delete(skill);
            if (this.selectedSkills.size === 0) {
                this._hasUserCleared = true;
            }
        } else {
            this.selectedSkills.add(skill);
            this._hasUserCleared = false;
        }
        this.updateSamplePlaygroundUI();
    },

    resetSampleSkills() {
        this._hasUserCleared = true;
        this.selectedSkills.clear();
        this.updateSamplePlaygroundUI();
    },

    sendSampleToInput() {
        const chosen = [...this.selectedSkills];
        const dbSet = new Set(((window.AppState && window.AppState.allSkills) || []).map(s => s.toLowerCase()));
        const valid = dbSet.size > 0 ? chosen.filter(s => dbSet.has(s.toLowerCase())) : chosen;
        if (window.AppState) {
            AppState.setRole('');
            if (valid.length > 0) {
                AppState.setSkills(valid);
            }
        }
        AppRouter.navigate('#/input');
    },

    setSpotlight(idx) {
        if (idx < 0 || idx >= this.PAGE_MAP.length || idx === this.spotlightIdx) return;
        this.spotlightIdx = idx;
        const wrap = document.getElementById('welcomePageMapWrap');
        if (!wrap) return;

        wrap.querySelectorAll('.w-map-card').forEach(el => {
            const i = Number(el.getAttribute('data-map-idx'));
            el.classList.toggle('is-spotlight', i === idx);
        });

        const active = this.PAGE_MAP[idx];
        const bar = document.getElementById('welcomeMapSpotlight');
        if (bar && active) {
            bar.innerHTML = `
                <span><strong>${this.escape(active.title)}</strong> — ${this.escape(active.detail)}</span>
                <a href="${active.href}" ${active.target ? `target="${active.target}" rel="noopener"` : ''}
                    class="w-btn w-btn-primary w-btn-sm">
                    <span>ไปที่หน้า${this.escape(active.title)}</span>
                    ${this.iconArrowRight()}
                </a>
            `;
        }
    },

    updateActiveSlideUI(idx) {
        this.activeSlide = idx;
        const counter = document.getElementById('welcomeSlideCounter');
        if (counter) {
            counter.innerHTML = `<strong>0${idx + 1}</strong> / 0${this.SLIDE_LABELS.length}`;
        }
        document.querySelectorAll('[data-slide-dot]').forEach(dot => {
            const i = Number(dot.getAttribute('data-slide-dot'));
            dot.setAttribute('aria-current', i === idx ? 'step' : 'false');
        });
    },

    goToSlide(idx) {
        const clamped = Math.max(0, Math.min(this.SLIDE_LABELS.length - 1, idx));
        const deck = document.getElementById('welcomeDeck');
        if (!deck) return;
        const target = deck.querySelector(`[data-slide-idx="${clamped}"]`);
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    },

    onMount() {
        const canvas = document.getElementById('welcomeCanvas');
        if (canvas && window.WelcomeCanvas) {
            window.WelcomeCanvas.mount(canvas);
        }

        const deck = document.getElementById('welcomeDeck');
        if (!deck) return;
        const slides = Array.from(deck.querySelectorAll('.w-slide'));

        this._sampleAnimatedIn = false;
        this.displayedPct = 0;

        this._scrollHandler = () => {
            if (this._scrollRafId !== null) return;
            this._scrollRafId = window.requestAnimationFrame(() => {
                this._scrollRafId = null;
                this.updateSlideTitleScales();
            });
        };
        this._resizeHandler = () => this.updateSlideTitleScales();

        deck.addEventListener('scroll', this._scrollHandler, { passive: true });
        window.addEventListener('resize', this._resizeHandler, { passive: true });
        this.updateSlideTitleScales();

        if ('IntersectionObserver' in window) {
            this.observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    const idx = Number(entry.target.getAttribute('data-slide-idx'));
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-active');
                        if (entry.intersectionRatio >= 0.35 || entry.boundingClientRect.height > deck.clientHeight) {
                            this.updateActiveSlideUI(idx);
                            if (idx === 2 && !this._sampleAnimatedIn) {
                                this._sampleAnimatedIn = true;
                                this.animateSamplePct(this.computeSampleState().pct, 0);
                            }
                        }
                    }
                });
            }, {
                root: deck,
                threshold: [0.15, 0.35, 0.65]
            });

            slides.forEach(slide => this.observer.observe(slide));
        } else {
            slides.forEach(slide => slide.classList.add('is-active'));
            this._sampleAnimatedIn = true;
            this.animateSamplePct(this.computeSampleState().pct, 0);
        }

        // Keyboard arrow navigation when user is not typing or focused on another control
        this.keyHandler = (e) => {
            if (window.AppRouter.currentRoute !== '#/welcome') return;
            const tag = (document.activeElement && document.activeElement.tagName) || '';
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
            const modal = document.getElementById('guideModal');
            if (modal && !modal.classList.contains('hidden')) return;

            if (e.key === 'ArrowDown' || e.key === 'PageDown') {
                e.preventDefault();
                this.goToSlide(this.activeSlide + 1);
            } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
                e.preventDefault();
                this.goToSlide(this.activeSlide - 1);
            } else if (e.key === 'Home') {
                e.preventDefault();
                this.goToSlide(0);
            } else if (e.key === 'End') {
                e.preventDefault();
                this.goToSlide(this.SLIDE_LABELS.length - 1);
            }
        };
        document.addEventListener('keydown', this.keyHandler);

        // Refresh sample group cleanly when catalog finishes loading (replaces fragile setTimeout)
        this.catalogHandler = () => {
            if (window.AppRouter.currentRoute !== '#/welcome') return;
            const card = document.getElementById('welcomeSampleCard');
            if (card) {
                card.innerHTML = this.renderSamplePlayground();
                if (this._sampleAnimatedIn) {
                    this.animateSamplePct(this.computeSampleState().pct);
                }
            }
        };
        document.addEventListener('skillmatch:catalog-ready', this.catalogHandler);
    },

    onUnmount() {
        if (window.WelcomeCanvas) {
            window.WelcomeCanvas.destroy();
        }
        if (this._pctRafId !== null) {
            window.cancelAnimationFrame(this._pctRafId);
            this._pctRafId = null;
        }
        if (this._scrollRafId !== null) {
            window.cancelAnimationFrame(this._scrollRafId);
            this._scrollRafId = null;
        }
        if (this._scrollHandler) {
            const deck = document.getElementById('welcomeDeck');
            if (deck) deck.removeEventListener('scroll', this._scrollHandler);
            this._scrollHandler = null;
        }
        if (this._resizeHandler) {
            window.removeEventListener('resize', this._resizeHandler);
            this._resizeHandler = null;
        }
        this._sampleAnimatedIn = false;
        this.displayedPct = 0;
        if (this.observer) {
            this.observer.disconnect();
            this.observer = null;
        }
        if (this.keyHandler) {
            document.removeEventListener('keydown', this.keyHandler);
            this.keyHandler = null;
        }
        if (this.catalogHandler) {
            document.removeEventListener('skillmatch:catalog-ready', this.catalogHandler);
            this.catalogHandler = null;
        }
    }
};
