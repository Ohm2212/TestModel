/**
 * Pure HTML5 Canvas 2D Antigravity Particle Field (Blue & White)
 * Zero external libraries — native requestAnimationFrame, pointer repulsion & spring physics.
 */
window.WelcomeCanvas = {
    canvas: null,
    ctx: null,
    rafId: null,
    particles: [],
    width: 0,
    height: 0,
    dpr: 1,
    pointer: { x: -9999, y: -9999, active: false },
    reducedMotion: false,
    tokens: ['python', 'sql', 'figma', 'react', 'cisco', 'git', 'uml', 'java', 'css3', 'html5', 'docker', 'linux'],
    options: {
        densityDivisor: 22000,
        coarseDensityDivisor: 36000,
        maxParticles: 58,
        coarseMaxParticles: 30,
        alphaScale: 1,
        showLabels: true
    },
    handlers: {},

    mount(canvasEl, options = {}) {
        this.destroy();
        if (!canvasEl || !canvasEl.getContext) return;

        this.options = Object.assign({
            densityDivisor: 22000,
            coarseDensityDivisor: 36000,
            maxParticles: 58,
            coarseMaxParticles: 30,
            alphaScale: 1,
            showLabels: true
        }, options);

        this.canvas = canvasEl;
        this.ctx = canvasEl.getContext('2d');
        this.reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        this.resize();
        this.seed();

        this.handlers.resize = () => {
            this.resize();
            this.seed();
            if (this.reducedMotion) this.renderFrame();
        };

        this.handlers.pointerMove = (e) => {
            if (!this.canvas) return;
            const rect = this.canvas.getBoundingClientRect();
            this.pointer.x = e.clientX - rect.left;
            this.pointer.y = e.clientY - rect.top;
            this.pointer.active = true;
        };

        this.handlers.pointerLeave = () => {
            this.pointer.active = false;
            this.pointer.x = -9999;
            this.pointer.y = -9999;
        };

        this.handlers.visibility = () => {
            if (document.hidden) {
                this.stopLoop();
            } else if (!this.reducedMotion && this.canvas) {
                this.startLoop();
            }
        };

        window.addEventListener('resize', this.handlers.resize, { passive: true });
        window.addEventListener('pointermove', this.handlers.pointerMove, { passive: true });
        document.addEventListener('pointerleave', this.handlers.pointerLeave);
        document.addEventListener('visibilitychange', this.handlers.visibility);

        if ('MutationObserver' in window) {
            this.themeObserver = new MutationObserver(() => {
                if (this.reducedMotion && this.canvas) this.renderFrame();
            });
            this.themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
        }

        if (this.reducedMotion) {
            this.renderFrame();
        } else {
            this.startLoop();
        }
    },

    resize() {
        if (!this.canvas) return;
        const rect = this.canvas.parentElement
            ? this.canvas.parentElement.getBoundingClientRect()
            : { width: window.innerWidth, height: window.innerHeight };

        this.width = Math.max(1, Math.floor(rect.width));
        this.height = Math.max(1, Math.floor(rect.height));
        this.dpr = Math.min(window.devicePixelRatio || 1, 2);

        this.canvas.width = Math.floor(this.width * this.dpr);
        this.canvas.height = Math.floor(this.height * this.dpr);
        this.canvas.style.width = `${this.width}px`;
        this.canvas.style.height = `${this.height}px`;
        this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    },

    seed() {
        const isCoarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
        const divisor = isCoarse ? this.options.coarseDensityDivisor : this.options.densityDivisor;
        const maxCount = isCoarse ? this.options.coarseMaxParticles : this.options.maxParticles;
        const baseCount = Math.round((this.width * this.height) / divisor);
        const count = Math.max(14, Math.min(maxCount, baseCount));

        this.particles = [];
        for (let i = 0; i < count; i++) {
            const x = Math.random() * this.width;
            const y = Math.random() * this.height;
            const isLabel = this.options.showLabels && !isCoarse && i < this.tokens.length;
            this.particles.push({
                x,
                y,
                vx: (Math.random() - 0.5) * 0.22,
                vy: -(0.14 + Math.random() * 0.28),
                ox: 0,
                oy: 0,
                r: isLabel ? 2.4 : (1.5 + Math.random() * 2.4),
                alpha: 0.2 + Math.random() * 0.38,
                label: isLabel ? this.tokens[i] : ''
            });
        }
    },

    startLoop() {
        if (this.rafId !== null) return;
        const tick = () => {
            this.update();
            this.renderFrame();
            this.rafId = window.requestAnimationFrame(tick);
        };
        this.rafId = window.requestAnimationFrame(tick);
    },

    stopLoop() {
        if (this.rafId !== null) {
            window.cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
    },

    update() {
        const radius = 145;
        const w = this.width;
        const h = this.height;

        for (let i = 0; i < this.particles.length; i++) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;

            // Wrap seamlessly from top back to bottom (antigravity rise)
            if (p.y < -24) {
                p.y = h + 20;
                p.x = Math.random() * w;
            }
            if (p.x < -24) p.x = w + 20;
            if (p.x > w + 24) p.x = -20;

            // Pointer repulsion with gentle spring return
            if (this.pointer.active) {
                const dx = (p.x + p.ox) - this.pointer.x;
                const dy = (p.y + p.oy) - this.pointer.y;
                const dist = Math.hypot(dx, dy);
                if (dist > 0 && dist < radius) {
                    const force = (1 - dist / radius) * 2.6;
                    p.ox += (dx / dist) * force;
                    p.oy += (dy / dist) * force;
                }
            }
            p.ox *= 0.92;
            p.oy *= 0.92;
        }
    },

    renderFrame() {
        if (!this.ctx) return;
        const ctx = this.ctx;
        const isDark = document.documentElement.classList.contains('dark');
        const aScale = this.options ? this.options.alphaScale : 1;
        const dotRGB = isDark ? '96, 165, 250' : '37, 99, 235';
        const linkRGB = isDark ? '56, 189, 248' : '37, 99, 235';
        const textAlpha = (isDark ? 0.16 : 0.14) * aScale;
        const linkDist = 115;

        ctx.clearRect(0, 0, this.width, this.height);

        // Draw delicate hairline connections between nearby floating nodes
        ctx.lineWidth = 1;
        for (let i = 0; i < this.particles.length; i++) {
            const a = this.particles[i];
            const ax = a.x + a.ox;
            const ay = a.y + a.oy;
            for (let j = i + 1; j < this.particles.length; j++) {
                const b = this.particles[j];
                const bx = b.x + b.ox;
                const by = b.y + b.oy;
                const d = Math.hypot(ax - bx, ay - by);
                if (d < linkDist) {
                    const opacity = (1 - d / linkDist) * (isDark ? 0.16 : 0.11) * aScale;
                    ctx.strokeStyle = `rgba(${linkRGB}, ${opacity.toFixed(3)})`;
                    ctx.beginPath();
                    ctx.moveTo(ax, ay);
                    ctx.lineTo(bx, by);
                    ctx.stroke();
                }
            }
        }

        // Draw nodes and occasional subtle skill labels
        ctx.font = '500 11px "JetBrains Mono", monospace';
        ctx.textBaseline = 'middle';

        for (let i = 0; i < this.particles.length; i++) {
            const p = this.particles[i];
            const px = p.x + p.ox;
            const py = p.y + p.oy;

            ctx.fillStyle = `rgba(${dotRGB}, ${((isDark ? p.alpha * 0.9 : p.alpha * 0.72) * aScale).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(px, py, p.r, 0, Math.PI * 2);
            ctx.fill();

            if (p.label) {
                ctx.fillStyle = `rgba(${dotRGB}, ${textAlpha.toFixed(3)})`;
                ctx.fillText(p.label, px + 8, py);
            }
        }
    },

    destroy() {
        this.stopLoop();
        if (this.handlers.resize) window.removeEventListener('resize', this.handlers.resize);
        if (this.handlers.pointerMove) window.removeEventListener('pointermove', this.handlers.pointerMove);
        if (this.handlers.pointerLeave) document.removeEventListener('pointerleave', this.handlers.pointerLeave);
        if (this.handlers.visibility) document.removeEventListener('visibilitychange', this.handlers.visibility);
        if (this.themeObserver) {
            this.themeObserver.disconnect();
            this.themeObserver = null;
        }
        this.handlers = {};
        this.canvas = null;
        this.ctx = null;
        this.particles = [];
    }
};
