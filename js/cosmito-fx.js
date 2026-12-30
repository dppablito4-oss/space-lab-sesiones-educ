/* ═══════════════════════════════════════════════════
   COSMITO FX — Canvas Full-Screen (Rayos Thor, Bifrost, Tiza, Partículas)
   + Sintetizador Web Audio API (0 KB de assets)
   Space Lab — Sesiones Educativas
   ═══════════════════════════════════════════════════ */

window.CosmitoFX = (() => {
    'use strict';

    let canvas = null;
    let ctx = null;
    let rafId = 0;
    let lastTime = 0;
    let audioCtx = null;
    let canvasActive = false;

    const bolts = [];
    const particles = [];
    const floatingTexts = [];
    const shockwaves = [];
    let flashAlpha = 0;
    let flashColor = '#E0F2FE';
    let tractorBeam = null;
    let bifrostBeam = null;

    function prefersReducedMotion() {
        return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    }

    function ensureCanvas() {
        if (canvas && document.body.contains(canvas)) return canvas;
        canvas = document.getElementById('cosmito-fx-canvas');
        if (!canvas) {
            canvas = document.createElement('canvas');
            canvas.id = 'cosmito-fx-canvas';
            canvas.className = 'cosmito-fx-canvas no-print';
            canvas.setAttribute('aria-hidden', 'true');
            document.body.appendChild(canvas);
        }
        ctx = canvas.getContext('2d');
        resizeCanvas();
        return canvas;
    }

    function collapseCanvas() {
        canvasActive = false;
        if (canvas) {
            canvas.width = 0;
            canvas.height = 0;
        }
    }

    function resizeCanvas() {
        if (!canvas || !ctx || !canvasActive) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(window.innerWidth * dpr);
        canvas.height = Math.floor(window.innerHeight * dpr);
        canvas.style.width = `${window.innerWidth}px`;
        canvas.style.height = `${window.innerHeight}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    window.addEventListener('resize', resizeCanvas, { passive: true });
    document.addEventListener('visibilitychange', () => {
        if (document.hidden && rafId) {
            window.cancelAnimationFrame(rafId);
            rafId = 0;
            bolts.length = 0;
            particles.length = 0;
            floatingTexts.length = 0;
            shockwaves.length = 0;
            flashAlpha = 0;
            tractorBeam = null;
            bifrostBeam = null;
            collapseCanvas();
        }
    });

    function isSoundEnabled() {
        if (prefersReducedMotion()) return false;
        const cfg = window.CosmitoConfig?.get?.();
        return cfg ? cfg.soundEnabled !== false : true;
    }

    function getAudioCtx() {
        if (!isSoundEnabled()) return null;
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        if (!audioCtx) {
            try {
                audioCtx = new Ctx();
            } catch (_err) {
                return null;
            }
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume().catch(() => {});
        }
        return audioCtx;
    }

    function playSound(type) {
        const ac = getAudioCtx();
        if (!ac) return;
        const now = ac.currentTime;

        try {
            if (type === 'bonk') {
                const osc = ac.createOscillator();
                const gain = ac.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(420, now);
                osc.frequency.exponentialRampToValueAtTime(115, now + 0.14);
                gain.gain.setValueAtTime(0.18, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
                osc.connect(gain).connect(ac.destination);
                osc.start(now);
                osc.stop(now + 0.17);
            } else if (type === 'pet') {
                [523.25, 659.25, 783.99].forEach((freq, idx) => {
                    const osc = ac.createOscillator();
                    const gain = ac.createGain();
                    osc.type = 'sine';
                    const t = now + idx * 0.055;
                    osc.frequency.setValueAtTime(freq, t);
                    gain.gain.setValueAtTime(0.001, t);
                    gain.gain.linearRampToValueAtTime(0.08, t + 0.02);
                    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
                    osc.connect(gain).connect(ac.destination);
                    osc.start(t);
                    osc.stop(t + 0.24);
                });
            } else if (type === 'bifrost') {
                [293.66, 440, 587.33, 880].forEach((freq, idx) => {
                    const osc = ac.createOscillator();
                    const gain = ac.createGain();
                    osc.type = 'sine';
                    const t = now + idx * 0.05;
                    osc.frequency.setValueAtTime(freq, t);
                    osc.frequency.exponentialRampToValueAtTime(freq * 1.12, t + 0.5);
                    gain.gain.setValueAtTime(0.001, t);
                    gain.gain.linearRampToValueAtTime(0.06, t + 0.08);
                    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
                    osc.connect(gain).connect(ac.destination);
                    osc.start(t);
                    osc.stop(t + 0.68);
                });
            } else if (type === 'ship') {
                const osc = ac.createOscillator();
                const lfo = ac.createOscillator();
                const lfoGain = ac.createGain();
                const gain = ac.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(240, now);
                osc.frequency.exponentialRampToValueAtTime(520, now + 0.34);
                lfo.frequency.setValueAtTime(14, now);
                lfoGain.gain.setValueAtTime(26, now);
                lfo.connect(lfoGain).connect(osc.frequency);
                gain.gain.setValueAtTime(0.09, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
                osc.connect(gain).connect(ac.destination);
                osc.start(now);
                lfo.start(now);
                osc.stop(now + 0.4);
                lfo.stop(now + 0.4);
            } else if (type === 'angry') {
                const osc = ac.createOscillator();
                const gain = ac.createGain();
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(155, now);
                osc.frequency.linearRampToValueAtTime(110, now + 0.18);
                gain.gain.setValueAtTime(0.07, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
                osc.connect(gain).connect(ac.destination);
                osc.start(now);
                osc.stop(now + 0.22);
            } else if (type === 'thunder') {
                const crack = ac.createOscillator();
                const crackGain = ac.createGain();
                crack.type = 'sawtooth';
                crack.frequency.setValueAtTime(1400, now);
                crack.frequency.exponentialRampToValueAtTime(90, now + 0.22);
                crackGain.gain.setValueAtTime(0.14, now);
                crackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
                crack.connect(crackGain).connect(ac.destination);
                crack.start(now);
                crack.stop(now + 0.25);

                const sampleRate = ac.sampleRate;
                const length = Math.floor(sampleRate * 0.85);
                const buffer = ac.createBuffer(1, length, sampleRate);
                const data = buffer.getChannelData(0);
                for (let i = 0; i < length; i++) {
                    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleRate * 0.28));
                }
                const noise = ac.createBufferSource();
                noise.buffer = buffer;
                const filter = ac.createBiquadFilter();
                filter.type = 'lowpass';
                filter.frequency.setValueAtTime(420, now);
                filter.frequency.exponentialRampToValueAtTime(95, now + 0.8);
                const noiseGain = ac.createGain();
                noiseGain.gain.setValueAtTime(0.24, now);
                noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
                noise.connect(filter).connect(noiseGain).connect(ac.destination);
                noise.start(now);
                noise.stop(now + 0.86);
            } else if (type === 'celebrate') {
                [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
                    const osc = ac.createOscillator();
                    const gain = ac.createGain();
                    osc.type = 'triangle';
                    const t = now + idx * 0.065;
                    osc.frequency.setValueAtTime(freq, t);
                    gain.gain.setValueAtTime(0.09, t);
                    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
                    osc.connect(gain).connect(ac.destination);
                    osc.start(t);
                    osc.stop(t + 0.25);
                });
            }
        } catch (_err) {
            // Ignore audio playback errors
        }
    }

    function buildBoltSegments(x1, y1, x2, y2, displace, depth) {
        if (depth <= 0) return [{ x1, y1, x2, y2 }];
        const mx = (x1 + x2) / 2 + (Math.random() - 0.5) * displace;
        const my = (y1 + y2) / 2 + (Math.random() - 0.5) * displace;
        return [
            ...buildBoltSegments(x1, y1, mx, my, displace * 0.55, depth - 1),
            ...buildBoltSegments(mx, my, x2, y2, displace * 0.55, depth - 1),
        ];
    }

    function addLightningBolt(x1, y1, x2, y2, color = '#7DD3FC', width = 3.2, life = 0.42) {
        const segs = buildBoltSegments(x1, y1, x2, y2, 76, 4);
        bolts.push({ segs, color, width, life, maxLife: life });

        if (segs.length > 4 && width > 1.8) {
            const branchStart = segs[Math.floor(segs.length * (0.3 + Math.random() * 0.4))];
            const angle = Math.atan2(y2 - y1, x2 - x1) + (Math.random() > 0.5 ? 0.55 : -0.55);
            const len = Math.hypot(x2 - x1, y2 - y1) * 0.42;
            bolts.push({
                segs: buildBoltSegments(branchStart.x2, branchStart.y2, branchStart.x2 + Math.cos(angle) * len, branchStart.y2 + Math.sin(angle) * len, 38, 3),
                color,
                width: width * 0.55,
                life: life * 0.85,
                maxLife: life * 0.85,
            });
        }
    }

    function triggerScreenShake(durationMs = 260) {
        if (prefersReducedMotion()) return;
        document.documentElement.classList.remove('cosmito-screen-shake');
        void document.documentElement.offsetWidth;
        document.documentElement.classList.add('cosmito-screen-shake');
        window.setTimeout(() => {
            document.documentElement.classList.remove('cosmito-screen-shake');
        }, durationMs);
    }

    function spawnSparks(x, y, count = 14, color = '#7DD3FC') {
        if (prefersReducedMotion()) return;
        ensureCanvas();
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 70 + Math.random() * 240;
            particles.push({
                kind: 'spark', x, y,
                vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
                size: 2 + Math.random() * 3, color,
                life: 0.35 + Math.random() * 0.45, maxLife: 0.8, gravity: 160,
            });
        }
        startLoop();
    }

    function spawnBifrost(x, y) {
        if (prefersReducedMotion()) return;
        ensureCanvas();
        bifrostBeam = { x, y: y + 36, life: 1.75, maxLife: 1.75 };
        playSound('bifrost');
        const rainbow = ['#EF4444', '#F97316', '#FACC15', '#22C55E', '#38BDF8', '#A855F7'];
        for (let i = 0; i < 24; i++) {
            particles.push({
                kind: 'star',
                x: x + (Math.random() - 0.5) * 64,
                y: y + 25 - Math.random() * 140,
                vx: (Math.random() - 0.5) * 50,
                vy: -90 - Math.random() * 110,
                size: 4 + Math.random() * 4.5,
                color: rainbow[i % rainbow.length],
                life: 0.9 + Math.random() * 0.6,
                maxLife: 1.5,
                gravity: -20,
                rot: Math.random() * Math.PI,
                vrot: 6,
            });
        }
        shockwaves.push({ x, y: y + 24, r: 10, maxR: 95, color: '#FACC15', life: 0.65, maxLife: 0.65 });
        startLoop();
    }

    function spawnChalkDust(x, y) {
        if (prefersReducedMotion()) return;
        ensureCanvas();
        const symbols = ['a+b', '∑', 'CNEB', '✓', 'π', '1+1'];
        for (let i = 0; i < 12; i++) {
            particles.push({
                kind: 'spark',
                x: x + (Math.random() - 0.5) * 34,
                y: y - 8 + (Math.random() - 0.5) * 24,
                vx: (Math.random() - 0.5) * 60,
                vy: -30 - Math.random() * 40,
                size: 2 + Math.random() * 2.5,
                color: i % 3 === 0 ? '#FEF08A' : '#F8FAFC',
                life: 0.55 + Math.random() * 0.4,
                maxLife: 0.95,
                gravity: 60,
            });
        }
        floatingTexts.push({
            text: symbols[Math.floor(Math.random() * symbols.length)],
            x: x + (Math.random() - 0.5) * 28,
            y: y - 34,
            vy: -34,
            color: '#F8FAFC',
            stroke: '#0F5C4A',
            size: 14,
            life: 0.9,
            maxLife: 0.9,
        });
        startLoop();
    }

    function spawnMagic(x, y) {
        if (prefersReducedMotion()) return;
        ensureCanvas();
        const colors = ['#A855F7', '#FDE047', '#38BDF8', '#F0ABFC'];
        for (let i = 0; i < 16; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 55 + Math.random() * 120;
            particles.push({
                kind: 'star', x, y: y - 6,
                vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 25,
                size: 4.5 + Math.random() * 4.5,
                color: colors[i % colors.length],
                life: 0.7 + Math.random() * 0.5, maxLife: 1.2, gravity: 20,
                rot: Math.random() * Math.PI, vrot: 7,
            });
        }
        startLoop();
    }

    function spawnHearts(x, y, count = 7) {
        if (prefersReducedMotion()) return;
        ensureCanvas();
        const colors = ['#FF6B9D', '#FF8EC7', '#FDA4AF', '#F43F5E'];
        for (let i = 0; i < count; i++) {
            particles.push({
                kind: 'heart',
                x: x + (Math.random() - 0.5) * 44,
                y: y - 10 + (Math.random() - 0.5) * 20,
                vx: (Math.random() - 0.5) * 45,
                vy: -55 - Math.random() * 65,
                size: 9 + Math.random() * 7,
                color: colors[i % colors.length],
                life: 0.9 + Math.random() * 0.55,
                maxLife: 1.45,
                gravity: -12,
                rot: (Math.random() - 0.5) * 0.4,
            });
        }
        startLoop();
    }

    function spawnBonk(x, y, word = '¡BONK!') {
        if (prefersReducedMotion()) return;
        ensureCanvas();
        const starColors = ['#FDE047', '#F97316', '#38BDF8', '#FFFFFF'];
        for (let i = 0; i < 10; i++) {
            const angle = (Math.PI * 2 * i) / 10 + Math.random() * 0.25;
            const speed = 85 + Math.random() * 130;
            particles.push({
                kind: 'star', x, y: y - 14,
                vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 40,
                size: 6 + Math.random() * 5,
                color: starColors[i % starColors.length],
                life: 0.55 + Math.random() * 0.3, maxLife: 0.85,
                gravity: 220, rot: Math.random() * Math.PI, vrot: (Math.random() - 0.5) * 9,
            });
        }
        floatingTexts.push({
            text: word, x: x + (Math.random() - 0.5) * 24, y: y - 42,
            vy: -52, color: '#FDE047', stroke: '#0F172A', size: 18, life: 0.85, maxLife: 0.85,
        });
        playSound('bonk');
        startLoop();
    }

    function spawnThruster(x, y, vx = 0, vy = 0) {
        if (prefersReducedMotion()) return;
        ensureCanvas();
        const colors = ['#38BDF8', '#76F3FF', '#FDE047', '#F97316'];
        for (let i = 0; i < 3; i++) {
            particles.push({
                kind: 'spark',
                x: x + (Math.random() - 0.5) * 18,
                y: y + 26 + (Math.random() - 0.5) * 8,
                vx: -vx * 0.2 + (Math.random() - 0.5) * 35,
                vy: 50 + Math.random() * 60 - vy * 0.1,
                size: 3 + Math.random() * 3.5,
                color: colors[Math.floor(Math.random() * colors.length)],
                life: 0.25 + Math.random() * 0.22, maxLife: 0.47, gravity: 30,
            });
        }
        startLoop();
    }

    function spawnConfetti(x, y, count = 26) {
        if (prefersReducedMotion()) return;
        ensureCanvas();
        const colors = ['#38BDF8', '#FDE047', '#32C86A', '#FF6B9D', '#A855F7', '#F97316'];
        for (let i = 0; i < count; i++) {
            const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.1;
            const speed = 130 + Math.random() * 230;
            particles.push({
                kind: 'confetti', x, y,
                vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
                size: 5 + Math.random() * 5,
                color: colors[i % colors.length],
                life: 1.0 + Math.random() * 0.7, maxLife: 1.7,
                gravity: 320, rot: Math.random() * Math.PI * 2, vrot: (Math.random() - 0.5) * 11,
            });
        }
        playSound('celebrate');
        startLoop();
    }

    function triggerUltimate(type, originX, originY) {
        if (prefersReducedMotion()) return;
        ensureCanvas();
        const W = window.innerWidth;
        const H = window.innerHeight;
        const ox = typeof originX === 'number' ? originX : W - 90;
        const oy = typeof originY === 'number' ? originY : H - 100;

        if (type === 'thor') {
            playSound('thunder');
            triggerScreenShake(320);
            flashColor = '#E0F2FE';
            flashAlpha = 0.52;

            const targets = [
                [0, 0], [W, 0], [0, H], [W, H],
                [W * 0.5, 0], [W * 0.25, H * 0.5], [W * 0.75, H * 0.35],
            ];
            targets.forEach(([tx, ty], i) => {
                window.setTimeout(() => {
                    const jitterX = tx + (Math.random() - 0.5) * 140;
                    const jitterY = ty + (Math.random() - 0.5) * 120;
                    addLightningBolt(ox, oy, jitterX, jitterY, i % 2 === 0 ? '#7DD3FC' : '#FEF08A', 3.4, 0.45);
                    spawnSparks(jitterX, jitterY, 8, '#7DD3FC');
                    startLoop();
                }, i * 55);
            });

            window.setTimeout(() => {
                flashAlpha = 0.36;
                addLightningBolt(ox + (Math.random() - 0.5) * 120, 0, ox, oy, '#FFFFFF', 4.4, 0.52);
                spawnSparks(ox, oy, 28, '#FEF08A');
                shockwaves.push({ x: ox, y: oy, r: 12, maxR: Math.max(W, H) * 0.55, color: '#7DD3FC', life: 0.55, maxLife: 0.55 });
                startLoop();
            }, 240);
        } else if (type === 'hyperdrive') {
            playSound('ship');
            triggerScreenShake(220);
            flashColor = '#BAE6FD';
            flashAlpha = 0.28;
            tractorBeam = { x: ox, y: oy + 20, life: 1.35, maxLife: 1.35 };
            for (let i = 0; i < 65; i++) {
                const angle = Math.random() * Math.PI * 2;
                const speed = 380 + Math.random() * 520;
                particles.push({
                    kind: 'warp',
                    x: ox + Math.cos(angle) * 20, y: oy + Math.sin(angle) * 20,
                    vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
                    size: 2 + Math.random() * 2.5,
                    color: i % 3 === 0 ? '#FDE047' : '#76F3FF',
                    life: 0.65 + Math.random() * 0.45, maxLife: 1.1, gravity: 0,
                });
            }
            shockwaves.push({ x: ox, y: oy, r: 18, maxR: Math.max(W, H) * 0.6, color: '#38BDF8', life: 0.65, maxLife: 0.65 });
        } else if (type === 'profe') {
            playSound('angry');
            triggerScreenShake(200);
            const stamps = ['¡ATENCIÓN!', '¡A PLANIFICAR!', '¡CNEB!', '¡A+!', '¡ORDEN EN AULA!', '¡RÚBRICA!'];
            stamps.forEach((label, idx) => {
                window.setTimeout(() => {
                    floatingTexts.push({
                        text: label,
                        x: 80 + Math.random() * Math.max(120, W - 160),
                        y: 90 + Math.random() * Math.max(120, H - 180),
                        vy: -24,
                        color: idx % 2 === 0 ? '#EF4444' : '#0F5C4A',
                        stroke: '#FFFFFF',
                        size: 22, life: 1.25, maxLife: 1.25,
                    });
                    spawnSparks(ox, oy, 6, '#F59E0B');
                    startLoop();
                }, idx * 90);
            });
        } else {
            playSound('thunder');
            triggerScreenShake(240);
            flashColor = '#DDD6FE';
            flashAlpha = 0.34;
            shockwaves.push({ x: ox, y: oy, r: 10, maxR: Math.max(W, H) * 0.65, color: '#A855F7', life: 0.65, maxLife: 0.65 });
            shockwaves.push({ x: ox, y: oy, r: 4, maxR: Math.max(W, H) * 0.45, color: '#76F3FF', life: 0.5, maxLife: 0.5 });
            for (let i = 0; i < 4; i++) {
                const angle = (Math.PI * 2 * i) / 4 + Math.random() * 0.4;
                addLightningBolt(ox, oy, ox + Math.cos(angle) * 380, oy + Math.sin(angle) * 380, '#C084FC', 2.8, 0.38);
            }
            spawnSparks(ox, oy, 36, '#76F3FF');
        }

        startLoop();
    }

    function drawHeart(c, x, y, size) {
        c.save();
        c.translate(x, y);
        c.beginPath();
        const s = size * 0.5;
        c.moveTo(0, s * 0.6);
        c.bezierCurveTo(-s * 1.4, -s * 0.3, -s * 0.8, -s * 1.3, 0, -s * 0.45);
        c.bezierCurveTo(s * 0.8, -s * 1.3, s * 1.4, -s * 0.3, 0, s * 0.6);
        c.fill();
        c.restore();
    }

    function drawStar(c, x, y, r, rot) {
        c.save();
        c.translate(x, y);
        c.rotate(rot);
        c.beginPath();
        for (let i = 0; i < 5; i++) {
            const a1 = (i * 2 * Math.PI) / 5 - Math.PI / 2;
            const a2 = a1 + Math.PI / 5;
            c.lineTo(Math.cos(a1) * r, Math.sin(a1) * r);
            c.lineTo(Math.cos(a2) * r * 0.45, Math.sin(a2) * r * 0.45);
        }
        c.closePath();
        c.fill();
        c.restore();
    }

    function step(now) {
        if (!ctx || !canvas) {
            rafId = 0;
            return;
        }
        const dt = Math.min(0.05, (now - lastTime) / 1000 || 0.016);
        lastTime = now;

        const W = window.innerWidth;
        const H = window.innerHeight;
        ctx.clearRect(0, 0, W, H);

        if (flashAlpha > 0.005) {
            ctx.save();
            ctx.globalAlpha = flashAlpha;
            ctx.fillStyle = flashColor;
            ctx.fillRect(0, 0, W, H);
            ctx.restore();
            flashAlpha = Math.max(0, flashAlpha - dt * 1.6);
        }

        // Bifrost rainbow pillar from sky onto Thor
        if (bifrostBeam) {
            bifrostBeam.life -= dt;
            if (bifrostBeam.life <= 0) {
                bifrostBeam = null;
            } else {
                const progress = bifrostBeam.life / bifrostBeam.maxLife;
                const alpha = Math.sin(progress * Math.PI) * 0.55;
                const width = 44 + Math.sin(now * 0.015) * 6;
                const grad = ctx.createLinearGradient(bifrostBeam.x - width, 0, bifrostBeam.x + width, 0);
                grad.addColorStop(0, 'rgba(239,68,68,0)');
                grad.addColorStop(0.18, `rgba(239,68,68,${alpha})`);
                grad.addColorStop(0.35, `rgba(250,204,21,${alpha})`);
                grad.addColorStop(0.5, `rgba(255,255,255,${alpha * 1.2})`);
                grad.addColorStop(0.65, `rgba(56,189,248,${alpha})`);
                grad.addColorStop(0.82, `rgba(168,85,247,${alpha})`);
                grad.addColorStop(1, 'rgba(168,85,247,0)');
                ctx.save();
                ctx.fillStyle = grad;
                ctx.fillRect(bifrostBeam.x - width, 0, width * 2, bifrostBeam.y);
                ctx.restore();
            }
        }

        if (tractorBeam) {
            tractorBeam.life -= dt;
            if (tractorBeam.life <= 0) {
                tractorBeam = null;
            } else {
                const alpha = Math.min(1, tractorBeam.life / tractorBeam.maxLife) * 0.38;
                const grad = ctx.createLinearGradient(tractorBeam.x, tractorBeam.y, tractorBeam.x, H);
                grad.addColorStop(0, `rgba(118, 243, 255, ${alpha})`);
                grad.addColorStop(1, 'rgba(118, 243, 255, 0)');
                ctx.save();
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.moveTo(tractorBeam.x - 16, tractorBeam.y);
                ctx.lineTo(tractorBeam.x + 16, tractorBeam.y);
                ctx.lineTo(tractorBeam.x + 160, H);
                ctx.lineTo(tractorBeam.x - 160, H);
                ctx.closePath();
                ctx.fill();
                ctx.restore();
            }
        }

        for (let i = shockwaves.length - 1; i >= 0; i--) {
            const sw = shockwaves[i];
            sw.life -= dt;
            if (sw.life <= 0) { shockwaves.splice(i, 1); continue; }
            const t = 1 - sw.life / sw.maxLife;
            const r = sw.r + (sw.maxR - sw.r) * t;
            ctx.save();
            ctx.globalAlpha = (1 - t) * 0.75;
            ctx.strokeStyle = sw.color;
            ctx.lineWidth = Math.max(1.5, 6 * (1 - t));
            ctx.beginPath();
            ctx.arc(sw.x, sw.y, r, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }

        for (let i = bolts.length - 1; i >= 0; i--) {
            const b = bolts[i];
            b.life -= dt;
            if (b.life <= 0) { bolts.splice(i, 1); continue; }
            const alpha = Math.max(0, b.life / b.maxLife);
            ctx.save();
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.beginPath();
            b.segs.forEach((s, idx) => {
                if (idx === 0) ctx.moveTo(s.x1, s.y1);
                ctx.lineTo(s.x2, s.y2);
            });
            ctx.globalAlpha = alpha * 0.28;
            ctx.strokeStyle = b.color;
            ctx.lineWidth = b.width * 3;
            ctx.stroke();
            ctx.globalAlpha = alpha;
            ctx.lineWidth = b.width;
            ctx.stroke();
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = Math.max(1, b.width * 0.42);
            ctx.stroke();
            ctx.restore();
        }

        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.life -= dt;
            if (p.life <= 0) { particles.splice(i, 1); continue; }
            p.vy += (p.gravity || 0) * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            if (p.vrot) p.rot = (p.rot || 0) + p.vrot * dt;

            const alpha = Math.min(1, p.life / (p.maxLife * 0.45));
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = p.color;
            ctx.strokeStyle = p.color;

            if (p.kind === 'heart') {
                drawHeart(ctx, p.x, p.y, p.size);
            } else if (p.kind === 'star') {
                drawStar(ctx, p.x, p.y, p.size, p.rot || 0);
            } else if (p.kind === 'warp') {
                ctx.lineWidth = p.size;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(p.x - p.vx * 0.045, p.y - p.vy * 0.045);
                ctx.stroke();
            } else if (p.kind === 'confetti') {
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rot || 0);
                ctx.fillRect(-p.size * 0.5, -p.size * 0.3, p.size, p.size * 0.6);
            } else {
                ctx.globalAlpha = alpha * 0.25;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size * 1.9, 0, Math.PI * 2);
                ctx.fill();
                ctx.globalAlpha = alpha;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        }

        for (let i = floatingTexts.length - 1; i >= 0; i--) {
            const ft = floatingTexts[i];
            ft.life -= dt;
            if (ft.life <= 0) { floatingTexts.splice(i, 1); continue; }
            ft.y += ft.vy * dt;
            const alpha = Math.min(1, ft.life / (ft.maxLife * 0.4));
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.font = `800 ${ft.size}px "Bricolage Grotesque", system-ui, sans-serif`;
            ctx.textAlign = 'center';
            ctx.lineWidth = 4;
            ctx.strokeStyle = ft.stroke;
            ctx.strokeText(ft.text, ft.x, ft.y);
            ctx.fillStyle = ft.color;
            ctx.fillText(ft.text, ft.x, ft.y);
            ctx.restore();
        }

        const stillActive =
            bolts.length > 0 ||
            particles.length > 0 ||
            floatingTexts.length > 0 ||
            shockwaves.length > 0 ||
            flashAlpha > 0.005 ||
            Boolean(tractorBeam) ||
            Boolean(bifrostBeam);

        if (stillActive) {
            rafId = window.requestAnimationFrame(step);
        } else {
            collapseCanvas();
            rafId = 0;
        }
    }

    function startLoop() {
        canvasActive = true;
        if (canvas && (canvas.width === 0 || canvas.height === 0)) resizeCanvas();
        if (!rafId) {
            lastTime = performance.now();
            rafId = window.requestAnimationFrame(step);
        }
    }

    return {
        playSound,
        spawnSparks,
        spawnBifrost,
        spawnChalkDust,
        spawnMagic,
        spawnHearts,
        spawnBonk,
        spawnThruster,
        spawnConfetti,
        triggerUltimate,
        triggerScreenShake,
    };
})();
