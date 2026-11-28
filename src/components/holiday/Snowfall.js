import React, { useEffect, useRef, useState } from 'react';

// Snow piles up along the bottom of the screen and, over ~5.5 minutes on the site,
// builds a snowman beside the scroll-to-top button. Preview fast with ?snowman=fast.
const BUILD = { start: 45, base: 150, middle: 225, head: 285, face: 305, hat: 325, done: 335 };
const STORE_KEY = 'bonita-snowman-seconds';
const BIN = 6;

const readSeconds = () => {
    try {
        return Number(sessionStorage.getItem(STORE_KEY)) || 0;
    } catch {
        return 0;
    }
};

const saveSeconds = (s) => {
    try {
        sessionStorage.setItem(STORE_KEY, String(Math.floor(s)));
    } catch {
        /* storage unavailable */
    }
};

const ease = (x) => 1 - Math.pow(1 - Math.min(Math.max(x, 0), 1), 3);
const stage = (t, a, b) => ease((t - a) / (b - a));

const Snowfall = () => {
    const canvasRef = useRef(null);
    const [built, setBuilt] = useState(false);

    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const speedUp = new URLSearchParams(window.location.search).get('snowman') === 'fast' ? 20 : 1;
        let width = 0;
        let height = 0;
        let flakes = [];
        let puffs = [];
        let pile = [];
        let maxPile = 26;
        let frame = 0;
        let last = performance.now();
        let seconds = readSeconds();
        let saved = seconds;
        let gust = 0;
        let lastScroll = window.scrollY;
        let doneShown = seconds >= BUILD.done;

        const makeFlake = (y) => ({
            x: Math.random() * width,
            y: y ?? Math.random() * height,
            r: 0.8 + Math.random() * 2.6,
            speed: 0.35 + Math.random() * 0.9,
            drift: Math.random() * Math.PI * 2,
            opacity: 0.35 + Math.random() * 0.55
        });

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const old = pile;
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width * dpr;
            canvas.height = height * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            maxPile = width < 768 ? 22 : 32;
            const bins = Math.ceil(width / BIN) + 2;
            pile = Array.from({ length: bins }, (_, i) => Math.min(old[i] ?? 3, maxPile * 1.9));
            const count = width < 768 ? 45 : 90;
            flakes = Array.from({ length: count }, () => makeFlake());
        };

        const capAt = (i) => {
            const fx = (i * BIN) / width;
            return fx > 0.7 ? maxPile * (1 + 0.9 * ((fx - 0.7) / 0.3)) : maxPile;
        };

        const pileAt = (x) => pile[Math.max(0, Math.min(pile.length - 1, Math.round(x / BIN)))] || 0;

        const onScroll = () => {
            const y = window.scrollY;
            const dy = y - lastScroll;
            lastScroll = y;
            gust = Math.max(-14, Math.min(14, gust + dy * 0.06));
            for (const f of flakes) f.y -= dy * 0.25 * (f.r / 3);
            if (Math.abs(dy) > 40) {
                for (let i = 0; i < 6; i++) {
                    const x = Math.random() * width;
                    puffs.push({ x, y: height - pileAt(x), vx: (Math.random() - 0.5) * 3 + gust * 0.3, vy: -2 - Math.random() * 3, life: 1 });
                }
                const k = Math.floor(Math.random() * pile.length);
                pile[k] = Math.max(2, pile[k] - 2);
            }
        };

        const drawPile = () => {
            ctx.beginPath();
            ctx.moveTo(0, height);
            for (let i = 0; i < pile.length; i++) ctx.lineTo(i * BIN, height - pile[i]);
            ctx.lineTo(width, height);
            ctx.closePath();
            const g = ctx.createLinearGradient(0, height - maxPile, 0, height);
            g.addColorStop(0, 'rgba(255,255,255,0.95)');
            g.addColorStop(1, 'rgba(214,232,250,0.92)');
            ctx.fillStyle = g;
            ctx.shadowColor = 'rgba(180,215,255,0.6)';
            ctx.shadowBlur = 10;
            ctx.fill();
            ctx.shadowBlur = 0;
            ctx.beginPath();
            for (let i = 0; i < pile.length; i++) ctx.lineTo(i * BIN, height - pile[i] + 1.5);
            ctx.strokeStyle = 'rgba(150,190,235,0.55)';
            ctx.lineWidth = 1.5;
            ctx.stroke();
        };

        const ball = (x, y, r) => {
            const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
            g.addColorStop(0, '#ffffff');
            g.addColorStop(1, '#cfe1f4');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
        };

        const dot = (x, y, r, c) => {
            ctx.fillStyle = c;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
        };

        let btnRect = null;
        let btnCheck = 0;
        const findButton = () => {
            if (btnCheck-- > 0) return btnRect;
            btnCheck = 15;
            const el = document.querySelector('.scroll-to-top.visible');
            const r = el && el.getBoundingClientRect();
            btnRect = r && r.width > 0 ? r : null;
            return btnRect;
        };

        const drawButtonCap = (r, t) => {
            const capH = Math.min(9, 2 + t / 25);
            ctx.fillStyle = '#ffffff';
            ctx.shadowColor = 'rgba(180,215,255,0.7)';
            ctx.shadowBlur = 6;
            ctx.beginPath();
            ctx.ellipse(r.left + r.width / 2, r.top + 3, r.width * 0.56, capH, 0, Math.PI, 0);
            ctx.fill();
            ctx.shadowBlur = 0;
        };

        const drawSnowman = (t, now) => {
            const btn = findButton();
            if (btn) drawButtonCap(btn, t);
            if (t < BUILD.start) return;
            const s = width < 768 ? 0.7 : 1;
            const cx = btn ? btn.left + btn.width / 2 : width - (width < 768 ? 44 : 60);
            const ground = btn ? btn.top + 2 : height - pileAt(cx) + 4;
            const r1 = 32 * s * stage(t, BUILD.start, BUILD.base);
            const r2 = 23 * s * stage(t, BUILD.base, BUILD.middle);
            const r3 = 16 * s * stage(t, BUILD.middle, BUILD.head);
            const y1 = ground - r1;
            const y2 = y1 - r1 - r2 * 0.75;
            const y3 = y2 - r2 - r3 * 0.75;
            ctx.save();
            ctx.shadowColor = 'rgba(4,10,24,0.35)';
            ctx.shadowBlur = 8;
            if (r1 > 0.5) ball(cx, y1, r1);
            if (r2 > 0.5) ball(cx, y2, r2);
            if (r3 > 0.5) ball(cx, y3, r3);
            ctx.restore();

            const face = stage(t, BUILD.head, BUILD.face);
            if (face > 0) {
                ctx.globalAlpha = face;
                dot(cx - 5 * s, y3 - 3 * s, 2 * s, '#1d2433');
                dot(cx + 5 * s, y3 - 3 * s, 2 * s, '#1d2433');
                dot(cx, y2 - 6 * s, 2.2 * s, '#1d2433');
                dot(cx, y2 + 5 * s, 2.2 * s, '#1d2433');
                dot(cx, y1 - 8 * s, 2.6 * s, '#1d2433');
                ctx.fillStyle = '#ff8a1e';
                ctx.beginPath();
                ctx.moveTo(cx, y3);
                ctx.lineTo(cx + 13 * s * face, y3 + 2 * s);
                ctx.lineTo(cx, y3 + 3.5 * s);
                ctx.fill();
                ctx.globalAlpha = 1;
            }

            const hat = stage(t, BUILD.face, BUILD.hat);
            if (hat > 0) {
                const hy = y3 - r3 + 3 * s - (1 - hat) * 30;
                ctx.globalAlpha = hat;
                ctx.fillStyle = '#1d2433';
                ctx.fillRect(cx - 14 * s, hy - 3 * s, 28 * s, 4 * s);
                ctx.fillRect(cx - 9 * s, hy - 19 * s, 18 * s, 17 * s);
                ctx.fillStyle = '#d62839';
                ctx.fillRect(cx - 9 * s, hy - 7 * s, 18 * s, 3.5 * s);
                const sway = Math.sin(now / 500) * 2 * s;
                ctx.fillStyle = '#d62839';
                ctx.beginPath();
                ctx.ellipse(cx, y3 + r3 - 1 * s, r3 * 1.05, 4 * s, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#b5172b';
                ctx.fillRect(cx + 5 * s + sway * 0.3, y3 + r3, 6 * s, 15 * s);
                ctx.globalAlpha = 1;
            }

            const arms = stage(t, BUILD.hat, BUILD.done);
            if (arms > 0) {
                ctx.globalAlpha = arms;
                ctx.strokeStyle = '#5a3d2b';
                ctx.lineWidth = 2.6 * s;
                ctx.lineCap = 'round';
                const wave = Math.sin(now / 260) * 0.35;
                ctx.beginPath();
                ctx.moveTo(cx + r2 * 0.85, y2);
                ctx.lineTo(cx + r2 * 0.85 + 20 * s, y2 - 10 * s);
                const ax = cx - r2 * 0.85;
                const len = 22 * s;
                const ang = -2.4 + wave;
                ctx.moveTo(ax, y2);
                ctx.lineTo(ax + Math.cos(ang) * len, y2 + Math.sin(ang) * len);
                ctx.stroke();
                ctx.globalAlpha = 1;
            }
        };

        const tick = (now) => {
            const dt = Math.min((now - last) / 1000, 0.1);
            last = now;
            seconds += dt * speedUp;
            if (seconds - saved > 5) {
                saved = seconds;
                saveSeconds(seconds);
            }
            if (!doneShown && seconds >= BUILD.done) {
                doneShown = true;
                setBuilt(true);
                setTimeout(() => setBuilt(false), 5000);
            }
            gust *= 0.94;
            ctx.clearRect(0, 0, width, height);

            for (const f of flakes) {
                f.drift += 0.01;
                f.y += f.speed * (1 + Math.abs(gust) * 0.05);
                f.x += Math.sin(f.drift) * 0.4 + gust * (f.r / 3);
                if (f.x < -5) f.x = width + 5;
                if (f.x > width + 5) f.x = -5;
                if (f.y < -10) f.y = height - 10;
                if (f.y >= height - pileAt(f.x)) {
                    const i = Math.round(f.x / BIN);
                    const corner = f.x > width * 0.7;
                    const cap = corner ? maxPile * (1 + 0.9 * ((f.x / width - 0.7) / 0.3)) : maxPile;
                    if (i >= 0 && i < pile.length && pile[i] < cap) {
                        const add = f.r * (corner ? 3.8 : 2.4) * speedUp ** 0.3;
                        pile[i] += add;
                        if (pile[i - 1] !== undefined) pile[i - 1] += add * 0.5;
                        if (pile[i + 1] !== undefined) pile[i + 1] += add * 0.5;
                    }
                    Object.assign(f, makeFlake(-5));
                }
                ctx.beginPath();
                ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity})`;
                ctx.fill();
            }

            for (let i = 1; i < pile.length - 1; i++) {
                pile[i] = Math.min(capAt(i), pile[i] * 0.9 + (pile[i - 1] + pile[i + 1]) * 0.05);
            }

            puffs = puffs.filter((p) => p.life > 0);
            for (const p of puffs) {
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.15;
                p.life -= 0.025;
                dot(p.x, p.y, 2, `rgba(255,255,255,${p.life})`);
            }

            drawPile();
            drawSnowman(seconds, now);
            frame = requestAnimationFrame(tick);
        };

        const onVisibility = () => {
            cancelAnimationFrame(frame);
            if (!document.hidden) {
                last = performance.now();
                frame = requestAnimationFrame(tick);
            } else {
                saveSeconds(seconds);
            }
        };

        resize();
        frame = requestAnimationFrame(tick);
        window.addEventListener('resize', resize);
        window.addEventListener('scroll', onScroll, { passive: true });
        document.addEventListener('visibilitychange', onVisibility);
        return () => {
            cancelAnimationFrame(frame);
            saveSeconds(seconds);
            window.removeEventListener('resize', resize);
            window.removeEventListener('scroll', onScroll);
            document.removeEventListener('visibilitychange', onVisibility);
        };
    }, []);

    return (
        <>
            <canvas ref={canvasRef} className="holiday-snowfall" aria-hidden="true" />
            {built && (
                <div className="snowman-toast" role="status">
                    ☃️ You built a snowman! Thanks for hanging out with us.
                </div>
            )}
        </>
    );
};

export default Snowfall;
