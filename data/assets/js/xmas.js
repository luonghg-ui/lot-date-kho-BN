/**
 * xmas.js — Hiệu ứng Giáng Sinh nổi bật, rõ nét & lung linh
 * Bao gồm:
 *  - Tuyết rơi Canvas nổi bật trên nền sáng (viền xanh băng + hoa tuyết 6 cánh chi tiết xoay lấp lánh)
 *  - Dây đèn LED Giáng Sinh cỡ lớn kèm nhánh thông & hào quang rực rỡ ở mép trên
 *  - Tuyết đọng mềm mại trên mép trên các Bento Stat Cards
 *  - Mũ Ông già Noel SVG trên logo sidebar + Cây thông Noel phát sáng ở góc dưới phải
 *  - Bụi sao lấp lánh nhẹ khi di chuột
 *  - Nút bật/tắt hiệu ứng (#xmasToggleBtn), lưu trạng thái vào localStorage
 */
(function () {
    const STORAGE_KEY = 'wms_xmas_enabled';
    let isEnabled = localStorage.getItem(STORAGE_KEY) !== 'false';
    let animId = null;
    let canvas = null;
    let ctx = null;
    let flakes = [];
    let sparkles = [];
    let lastSparkleTime = 0;

    // ── Inject Enhanced Christmas CSS ─────────────────────────────────────
    function injectStyles() {
        if (document.getElementById('xmasEffectStyles')) return;
        const style = document.createElement('style');
        style.id = 'xmasEffectStyles';
        style.textContent = `
            /* Snow & Sparkle Canvas */
            #xmasSnowCanvas {
                position: fixed;
                inset: 0;
                width: 100vw;
                height: 100vh;
                pointer-events: none;
                z-index: 9990;
                transition: opacity 0.4s ease;
            }
            body.xmas-off #xmasSnowCanvas,
            body.xmas-off #xmasLightsBar,
            body.xmas-off .xmas-santa-hat,
            body.xmas-off #xmasCornerTree,
            body.xmas-off .xmas-merry-badge {
                opacity: 0 !important;
                visibility: hidden !important;
                pointer-events: none !important;
            }

            /* Fairy Lights Garland at Top */
            #xmasLightsBar {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                height: 46px;
                pointer-events: none;
                z-index: 9985;
                overflow: hidden;
                display: flex;
                justify-content: space-between;
                transition: opacity 0.4s ease;
            }
            .xmas-wire-svg {
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 36px;
                pointer-events: none;
            }
            .xmas-bulb-row {
                position: relative;
                width: 100%;
                display: flex;
                justify-content: space-around;
                align-items: flex-start;
                padding: 0 14px;
            }
            .xmas-bulb-wrap {
                display: flex;
                flex-direction: column;
                align-items: center;
                transform-origin: top center;
                animation: xmasSway 3.2s ease-in-out infinite;
            }
            .xmas-bulb-wrap:nth-child(even) {
                animation-direction: reverse;
                animation-duration: 3.8s;
            }
            .xmas-bulb-cap {
                width: 8px;
                height: 6px;
                background: #1e293b;
                border-radius: 2px 2px 0 0;
                margin-top: 6px;
            }
            .xmas-bulb {
                width: 12px;
                height: 17px;
                border-radius: 50% 50% 55% 55%;
                position: relative;
                animation: xmasGlow 2s ease-in-out infinite;
            }
            .xmas-bulb::after {
                content: '';
                position: absolute;
                top: 3px;
                left: 3px;
                width: 4px;
                height: 5px;
                background: rgba(255,255,255,0.85);
                border-radius: 50%;
            }
            .xmas-bulb.c1 { background: #ef4444; box-shadow: 0 3px 14px rgba(239,68,68,0.85), 0 0 6px #ef4444; animation-delay: 0s; }
            .xmas-bulb.c2 { background: #f59e0b; box-shadow: 0 3px 14px rgba(245,158,11,0.85), 0 0 6px #f59e0b; animation-delay: 0.45s; }
            .xmas-bulb.c3 { background: #10b981; box-shadow: 0 3px 14px rgba(16,185,129,0.85), 0 0 6px #10b981; animation-delay: 0.9s; }
            .xmas-bulb.c4 { background: #8b5cf6; box-shadow: 0 3px 14px rgba(139,92,246,0.85), 0 0 6px #8b5cf6; animation-delay: 1.35s; }
            .xmas-bulb.c5 { background: #0ea5e9; box-shadow: 0 3px 14px rgba(14,165,233,0.85), 0 0 6px #0ea5e9; animation-delay: 1.8s; }

            @keyframes xmasGlow {
                0%, 100% { opacity: 1; filter: brightness(1.15); transform: scale(1.05); }
                50% { opacity: 0.5; filter: brightness(0.85); transform: scale(0.92); }
            }
            @keyframes xmasSway {
                0%, 100% { transform: rotate(-4deg); }
                50% { transform: rotate(4deg); }
            }

            /* Frosted Snow Cap on Stat Cards */
            body:not(.xmas-off) .stat-card-custom::after,
            body:not(.xmas-off) .stat-card::after {
                content: '';
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                height: 4px;
                background: linear-gradient(90deg, rgba(255,255,255,0.95) 0%, rgba(186,230,253,0.85) 35%, rgba(255,255,255,0.95) 70%, rgba(196,181,253,0.85) 100%);
                box-shadow: 0 2px 8px rgba(56, 189, 248, 0.25);
                pointer-events: none;
                z-index: 3;
            }

            /* Santa Hat on Sidebar Brand */
            .sidebar-brand {
                position: relative !important;
                overflow: visible !important;
            }
            .xmas-santa-hat {
                position: absolute;
                top: -17px;
                right: -13px;
                width: 36px;
                height: 36px;
                pointer-events: none;
                transform: rotate(18deg);
                filter: drop-shadow(0 4px 6px rgba(0,0,0,0.22));
                transition: opacity 0.3s ease;
                z-index: 5;
            }

            /* Merry Christmas Pill Badge */
            .xmas-merry-badge {
                display: inline-flex;
                align-items: center;
                gap: 5px;
                padding: 3px 10px;
                border-radius: 20px;
                background: linear-gradient(135deg, #fff1f2, #ffe4e6);
                border: 1px solid rgba(244, 63, 94, 0.28);
                color: #e11d48;
                font-size: 11px;
                font-weight: 700;
                margin-left: 8px;
                box-shadow: 0 2px 8px rgba(244, 63, 94, 0.14);
                vertical-align: middle;
                transition: opacity 0.3s ease;
            }
            html.dark-theme .xmas-merry-badge {
                background: rgba(244, 63, 94, 0.18);
                border-color: rgba(244, 63, 94, 0.4);
                color: #fda4af;
            }

            /* Corner Mini Christmas Tree */
            #xmasCornerTree {
                position: fixed;
                bottom: 12px;
                right: 16px;
                width: 92px;
                height: 108px;
                pointer-events: none;
                z-index: 60;
                opacity: 0.96;
                filter: drop-shadow(0 8px 18px rgba(124, 58, 237, 0.2));
                transition: opacity 0.4s ease;
            }
            .xmas-star-pulse {
                transform-origin: 46px 14px;
                animation: xmasStarBeat 1.8s ease-in-out infinite;
            }
            .xmas-ornament-blink {
                animation: xmasGlow 1.6s ease-in-out infinite;
            }
            @keyframes xmasStarBeat {
                0%, 100% { transform: scale(1); filter: drop-shadow(0 0 5px rgba(251,191,36,0.9)); }
                50% { transform: scale(1.18); filter: drop-shadow(0 0 11px rgba(251,191,36,1)); }
            }

            /* Toggle Button Festive Styling */
            .xmas-toggle-btn {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                gap: 6px;
                transition: all 0.22s ease;
            }
            .xmas-toggle-btn.active {
                background: linear-gradient(135deg, #fff1f2, #ffe4e6) !important;
                border-color: rgba(244, 63, 94, 0.35) !important;
                color: #e11d48 !important;
                box-shadow: 0 3px 12px rgba(244, 63, 94, 0.18);
            }
            html.dark-theme .xmas-toggle-btn.active,
            html.dark .xmas-toggle-btn.active {
                background: rgba(244, 63, 94, 0.2) !important;
                border-color: rgba(244, 63, 94, 0.45) !important;
                color: #fda4af !important;
            }

            @media (max-width: 768px) {
                #xmasCornerTree { display: none; }
                .xmas-merry-badge { display: none; }
                .xmas-bulb-wrap:nth-child(odd) { display: none; }
            }
        `;
        document.head.appendChild(style);
    }

    // ── Create Fairy Lights Garland ───────────────────────────────────────
    function createLightsBar() {
        if (document.getElementById('xmasLightsBar')) return;
        const bar = document.createElement('div');
        bar.id = 'xmasLightsBar';
        bar.setAttribute('aria-hidden', 'true');

        const colors = ['c1', 'c2', 'c3', 'c4', 'c5'];
        const count = window.innerWidth < 768 ? 14 : 28;
        let bulbsHtml = '';
        for (let i = 0; i < count; i++) {
            const cls = colors[i % colors.length];
            const topOffset = (i % 2 === 0) ? 0 : 4;
            bulbsHtml += `
                <div class="xmas-bulb-wrap" style="margin-top:${topOffset}px;">
                    <div class="xmas-bulb-cap"></div>
                    <div class="xmas-bulb ${cls}"></div>
                </div>
            `;
        }

        bar.innerHTML = `
            <svg class="xmas-wire-svg" viewBox="0 0 1200 36" preserveAspectRatio="none">
                <path d="M0,4 Q75,18 150,6 T300,7 T450,6 T600,7 T750,6 T900,7 T1050,6 T1200,4"
                      fill="none" stroke="rgba(21, 128, 61, 0.48)" stroke-width="2"/>
            </svg>
            <div class="xmas-bulb-row">${bulbsHtml}</div>
        `;
        document.body.appendChild(bar);
    }

    // ── Attach Santa Hat & Merry Christmas Badge ──────────────────────────
    function attachSantaHat() {
        const brand = document.querySelector('.sidebar-brand');
        if (brand && !brand.querySelector('.xmas-santa-hat')) {
            const hat = document.createElement('div');
            hat.className = 'xmas-santa-hat';
            hat.setAttribute('aria-hidden', 'true');
            hat.innerHTML = `
                <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 44 C14 22, 30 12, 50 18 C46 28, 48 36, 52 44 Z" fill="#ef4444"/>
                    <path d="M12 44 C16 30, 32 18, 48 20" stroke="#b91c1c" stroke-width="2" fill="none" opacity="0.45"/>
                    <circle cx="52" cy="18" r="6.5" fill="#ffffff" stroke="#e2e8f0" stroke-width="1"/>
                    <rect x="8" y="40" width="46" height="10" rx="5" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
                </svg>
            `;
            brand.appendChild(hat);
        }

        const titleEl = document.querySelector('.header-title-section h1, .brand-title');
        if (titleEl && !titleEl.querySelector('.xmas-merry-badge')) {
            const badge = document.createElement('span');
            badge.className = 'xmas-merry-badge';
            badge.innerHTML = '<span>🎄</span><span>Merry Christmas</span>';
            titleEl.appendChild(badge);
        }
    }

    // ── Corner Christmas Tree & Gifts ─────────────────────────────────────
    function createCornerTree() {
        if (document.getElementById('xmasCornerTree')) return;
        const tree = document.createElement('div');
        tree.id = 'xmasCornerTree';
        tree.setAttribute('aria-hidden', 'true');
        tree.innerHTML = `
            <svg viewBox="0 0 92 108" fill="none" xmlns="http://www.w3.org/2000/svg">
                <!-- Shadow -->
                <ellipse cx="46" cy="100" rx="32" ry="5" fill="rgba(124,58,237,0.16)"/>
                <!-- Trunk -->
                <rect x="40" y="84" width="12" height="14" rx="2.5" fill="#92400e"/>
                <!-- Tree layers -->
                <path d="M46 36 L16 84 L76 84 Z" fill="#047857"/>
                <path d="M46 23 L22 63 L70 63 Z" fill="#059669"/>
                <path d="M46 14 L29 42 L63 42 Z" fill="#10b981"/>
                <!-- Tinsel garlands -->
                <path d="M31 40 Q46 47 61 40" stroke="#fde047" stroke-width="2" stroke-linecap="round" fill="none" opacity="0.85"/>
                <path d="M24 61 Q46 70 68 61" stroke="#fde047" stroke-width="2.2" stroke-linecap="round" fill="none" opacity="0.85"/>
                <!-- Snow tips -->
                <path d="M46 14 L38 26 Q46 30 54 26 Z" fill="#ffffff" opacity="0.92"/>
                <!-- Ornaments -->
                <circle class="xmas-ornament-blink" cx="38" cy="50" r="3.2" fill="#ef4444" style="animation-delay:0s"/>
                <circle class="xmas-ornament-blink" cx="53" cy="54" r="3" fill="#fbbf24" style="animation-delay:0.5s"/>
                <circle class="xmas-ornament-blink" cx="33" cy="73" r="3.5" fill="#8b5cf6" style="animation-delay:1s"/>
                <circle class="xmas-ornament-blink" cx="58" cy="72" r="3.2" fill="#38bdf8" style="animation-delay:0.3s"/>
                <circle class="xmas-ornament-blink" cx="46" cy="66" r="3" fill="#f43f5e" style="animation-delay:0.8s"/>
                <!-- Star -->
                <g class="xmas-star-pulse">
                    <path d="M46 3 L48.8 9.8 L56.2 10.4 L50.6 15.2 L52.3 22.4 L46 18.5 L39.7 22.4 L41.4 15.2 L35.8 10.4 L43.2 9.8 Z" fill="#fbbf24"/>
                </g>
                <!-- Gift boxes -->
                <rect x="61" y="83" width="18" height="15" rx="3" fill="#7c3aed"/>
                <rect x="69" y="83" width="3" height="15" fill="#fbbf24"/>
                <rect x="61" y="89" width="18" height="2.5" fill="#fbbf24"/>
                <rect x="13" y="86" width="16" height="12" rx="2.5" fill="#ef4444"/>
                <rect x="20" y="86" width="2.5" height="12" fill="#ffffff"/>
                <rect x="13" y="91" width="16" height="2" fill="#ffffff"/>
            </svg>
        `;
        document.body.appendChild(tree);
    }

    // ── Snowfall & Sparkle Canvas ─────────────────────────────────────────
    function createSnowCanvas() {
        if (document.getElementById('xmasSnowCanvas')) {
            canvas = document.getElementById('xmasSnowCanvas');
            ctx = canvas.getContext('2d');
            return;
        }
        canvas = document.createElement('canvas');
        canvas.id = 'xmasSnowCanvas';
        canvas.setAttribute('aria-hidden', 'true');
        document.body.appendChild(canvas);
        ctx = canvas.getContext('2d');
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        document.addEventListener('mousemove', (e) => {
            if (!isEnabled) return;
            const now = Date.now();
            if (now - lastSparkleTime < 45) return;
            lastSparkleTime = now;
            if (sparkles.length < 30) {
                sparkles.push({
                    x: e.clientX + (Math.random() - 0.5) * 10,
                    y: e.clientY + (Math.random() - 0.5) * 10,
                    size: 2.5 + Math.random() * 2.5,
                    alpha: 0.9,
                    vy: 0.4 + Math.random() * 0.5,
                    color: Math.random() > 0.5 ? '#f59e0b' : '#38bdf8'
                });
            }
        }, { passive: true });
    }

    function resizeCanvas() {
        if (!canvas) return;
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        initFlakes();
    }

    function initFlakes() {
        const count = window.innerWidth < 768 ? 42 : 95;
        flakes = [];
        for (let i = 0; i < count; i++) {
            const isCrystal = i % 4 === 0;
            flakes.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                r: isCrystal ? (5.5 + Math.random() * 5) : (2.4 + Math.random() * 4.0),
                speedY: 0.65 + Math.random() * 1.35,
                speedX: (Math.random() - 0.5) * 0.5,
                swayPhase: Math.random() * Math.PI * 2,
                swaySpeed: 0.014 + Math.random() * 0.022,
                alpha: 0.6 + Math.random() * 0.38,
                isCrystal,
                angle: Math.random() * Math.PI * 2,
                spin: (Math.random() - 0.5) * 0.025
            });
        }
    }

    function drawCrystal(x, y, size, angle, alpha, isDark) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        // Outer ice-blue / violet outline so crystal pops on light backgrounds
        ctx.strokeStyle = isDark
            ? `rgba(186, 230, 253, ${alpha * 0.75})`
            : `rgba(56, 189, 248, ${alpha * 0.75})`;
        ctx.lineWidth = 1.9;
        for (let i = 0; i < 6; i++) {
            ctx.rotate(Math.PI / 3);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(0, size);
            ctx.moveTo(0, size * 0.58);
            ctx.lineTo(size * 0.25, size * 0.78);
            ctx.moveTo(0, size * 0.58);
            ctx.lineTo(-size * 0.25, size * 0.78);
            ctx.stroke();
        }
        // Crisp white core
        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.lineWidth = 1.1;
        for (let i = 0; i < 6; i++) {
            ctx.rotate(Math.PI / 3);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(0, size * 0.92);
            ctx.stroke();
        }
        ctx.restore();
    }

    function renderSnow() {
        if (!isEnabled || !ctx || !canvas) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const isDark = document.documentElement.classList.contains('dark-theme') ||
                       document.documentElement.classList.contains('dark');

        for (let i = 0; i < flakes.length; i++) {
            const f = flakes[i];
            f.swayPhase += f.swaySpeed;
            f.y += f.speedY;
            f.x += f.speedX + Math.sin(f.swayPhase) * 0.42;
            f.angle += f.spin;

            if (f.y > canvas.height + 14) {
                f.y = -12;
                f.x = Math.random() * canvas.width;
            }
            if (f.x > canvas.width + 14) f.x = -12;
            if (f.x < -14) f.x = canvas.width + 12;

            if (f.isCrystal) {
                drawCrystal(f.x, f.y, f.r, f.angle, f.alpha, isDark);
            } else {
                // Soft ice-blue halo for strong visibility on light backgrounds
                ctx.beginPath();
                ctx.arc(f.x, f.y, f.r + 1.2, 0, Math.PI * 2);
                ctx.fillStyle = isDark
                    ? `rgba(186, 230, 253, ${f.alpha * 0.35})`
                    : `rgba(56, 189, 248, ${f.alpha * 0.42})`;
                ctx.fill();

                ctx.beginPath();
                ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
                ctx.fill();
            }
        }

        // Mouse sparkle trail
        for (let i = sparkles.length - 1; i >= 0; i--) {
            const s = sparkles[i];
            s.y += s.vy;
            s.alpha -= 0.03;
            if (s.alpha <= 0) {
                sparkles.splice(i, 1);
                continue;
            }
            ctx.save();
            ctx.globalAlpha = s.alpha;
            ctx.fillStyle = s.color;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        animId = requestAnimationFrame(renderSnow);
    }

    function syncToggleUI() {
        const btn = document.getElementById('xmasToggleBtn');
        if (btn) {
            btn.classList.toggle('active', isEnabled);
            btn.title = isEnabled ? 'Tắt hiệu ứng Giáng Sinh' : 'Bật hiệu ứng Giáng Sinh';
        }
        document.body.classList.toggle('xmas-off', !isEnabled);
    }

    window.toggleXmasEffect = function () {
        isEnabled = !isEnabled;
        localStorage.setItem(STORAGE_KEY, isEnabled ? 'true' : 'false');
        syncToggleUI();
        if (isEnabled) {
            if (!animId) renderSnow();
        } else {
            if (animId) {
                cancelAnimationFrame(animId);
                animId = null;
            }
            sparkles = [];
            if (ctx && canvas) ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    };

    function initXmas() {
        injectStyles();
        createLightsBar();
        attachSantaHat();
        createCornerTree();
        createSnowCanvas();
        syncToggleUI();

        const btn = document.getElementById('xmasToggleBtn');
        if (btn) {
            btn.addEventListener('click', window.toggleXmasEffect);
        }

        if (isEnabled && !animId) {
            renderSnow();
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initXmas);
    } else {
        initXmas();
    }
})();
