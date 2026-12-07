/**
 * xmas.js — Hiệu ứng Giáng Sinh tinh tế & mượt mà
 * Bao gồm:
 *  - Tuyết rơi Canvas đa lớp (bông tuyết tròn lấp lánh + hoa tuyết 6 cánh xoay nhẹ)
 *  - Dây đèn LED Giáng Sinh nhấp nháy ấm áp ở mép trên cùng
 *  - Mũ Ông già Noel SVG đội nghiêng trên logo sidebar
 *  - Cụm trang trí Cây thông Noel & Hộp quà mini ở góc dưới phải
 *  - Nút bật/tắt hiệu ứng (#xmasToggleBtn), lưu trạng thái vào localStorage
 */
(function () {
    const STORAGE_KEY = 'wms_xmas_enabled';
    let isEnabled = localStorage.getItem(STORAGE_KEY) !== 'false';
    let animId = null;
    let canvas = null;
    let ctx = null;
    let flakes = [];

    // ── Inject Christmas CSS ──────────────────────────────────────────────
    function injectStyles() {
        if (document.getElementById('xmasEffectStyles')) return;
        const style = document.createElement('style');
        style.id = 'xmasEffectStyles';
        style.textContent = `
            /* Snow Canvas */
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
            body.xmas-off #xmasCornerTree {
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
                height: 34px;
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
                height: 28px;
                pointer-events: none;
            }
            .xmas-bulb-row {
                position: relative;
                width: 100%;
                display: flex;
                justify-content: space-around;
                align-items: flex-start;
                padding: 0 18px;
            }
            .xmas-bulb-wrap {
                display: flex;
                flex-direction: column;
                align-items: center;
                transform-origin: top center;
                animation: xmasSway 3.6s ease-in-out infinite;
            }
            .xmas-bulb-wrap:nth-child(even) {
                animation-direction: reverse;
                animation-duration: 4.1s;
            }
            .xmas-bulb-cap {
                width: 6px;
                height: 5px;
                background: #334155;
                border-radius: 2px 2px 0 0;
                margin-top: 6px;
            }
            .xmas-bulb {
                width: 9px;
                height: 13px;
                border-radius: 50% 50% 55% 55%;
                position: relative;
                animation: xmasGlow 2.4s ease-in-out infinite;
            }
            .xmas-bulb::after {
                content: '';
                position: absolute;
                top: 2px;
                left: 2px;
                width: 3px;
                height: 4px;
                background: rgba(255,255,255,0.75);
                border-radius: 50%;
            }
            .xmas-bulb.c1 { background: #f43f5e; box-shadow: 0 2px 10px rgba(244,63,94,0.65); animation-delay: 0s; }
            .xmas-bulb.c2 { background: #f59e0b; box-shadow: 0 2px 10px rgba(245,158,11,0.65); animation-delay: 0.6s; }
            .xmas-bulb.c3 { background: #10b981; box-shadow: 0 2px 10px rgba(16,185,129,0.65); animation-delay: 1.2s; }
            .xmas-bulb.c4 { background: #8b5cf6; box-shadow: 0 2px 10px rgba(139,92,246,0.65); animation-delay: 1.8s; }
            .xmas-bulb.c5 { background: #38bdf8; box-shadow: 0 2px 10px rgba(56,189,248,0.65); animation-delay: 0.9s; }

            @keyframes xmasGlow {
                0%, 100% { opacity: 0.95; filter: brightness(1.1); transform: scale(1); }
                50% { opacity: 0.45; filter: brightness(0.8); transform: scale(0.92); }
            }
            @keyframes xmasSway {
                0%, 100% { transform: rotate(-3deg); }
                50% { transform: rotate(3deg); }
            }

            /* Santa Hat on Sidebar Brand */
            .sidebar-brand {
                position: relative !important;
                overflow: visible !important;
            }
            .xmas-santa-hat {
                position: absolute;
                top: -15px;
                right: -12px;
                width: 32px;
                height: 32px;
                pointer-events: none;
                transform: rotate(18deg);
                filter: drop-shadow(0 3px 5px rgba(0,0,0,0.2));
                transition: opacity 0.3s ease;
                z-index: 5;
            }

            /* Corner Mini Christmas Tree */
            #xmasCornerTree {
                position: fixed;
                bottom: 12px;
                right: 16px;
                width: 68px;
                height: 80px;
                pointer-events: none;
                z-index: 60;
                opacity: 0.92;
                filter: drop-shadow(0 6px 14px rgba(124, 58, 237, 0.16));
                transition: opacity 0.4s ease;
            }
            .xmas-star-pulse {
                transform-origin: 34px 11px;
                animation: xmasStarBeat 2.2s ease-in-out infinite;
            }
            @keyframes xmasStarBeat {
                0%, 100% { transform: scale(1); filter: drop-shadow(0 0 4px rgba(251,191,36,0.8)); }
                50% { transform: scale(1.15); filter: drop-shadow(0 0 8px rgba(251,191,36,1)); }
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
                border-color: rgba(244, 63, 94, 0.3) !important;
                color: #e11d48 !important;
                box-shadow: 0 2px 10px rgba(244, 63, 94, 0.14);
            }
            html.dark-theme .xmas-toggle-btn.active,
            html.dark .xmas-toggle-btn.active {
                background: rgba(244, 63, 94, 0.18) !important;
                border-color: rgba(244, 63, 94, 0.4) !important;
                color: #fda4af !important;
            }

            @media (max-width: 768px) {
                #xmasCornerTree { display: none; }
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
        const count = window.innerWidth < 768 ? 14 : 26;
        let bulbsHtml = '';
        for (let i = 0; i < count; i++) {
            const cls = colors[i % colors.length];
            const topOffset = (i % 2 === 0) ? 0 : 3;
            bulbsHtml += `
                <div class="xmas-bulb-wrap" style="margin-top:${topOffset}px;">
                    <div class="xmas-bulb-cap"></div>
                    <div class="xmas-bulb ${cls}"></div>
                </div>
            `;
        }

        bar.innerHTML = `
            <svg class="xmas-wire-svg" viewBox="0 0 1200 28" preserveAspectRatio="none">
                <path d="M0,4 Q75,14 150,5 T300,6 T450,5 T600,6 T750,5 T900,6 T1050,5 T1200,4"
                      fill="none" stroke="rgba(51, 65, 85, 0.32)" stroke-width="1.5"/>
            </svg>
            <div class="xmas-bulb-row">${bulbsHtml}</div>
        `;
        document.body.appendChild(bar);
    }

    // ── Attach Santa Hat to Sidebar Brand ─────────────────────────────────
    function attachSantaHat() {
        const brand = document.querySelector('.sidebar-brand');
        if (!brand || brand.querySelector('.xmas-santa-hat')) return;
        const hat = document.createElement('div');
        hat.className = 'xmas-santa-hat';
        hat.setAttribute('aria-hidden', 'true');
        hat.innerHTML = `
            <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 44 C14 22, 30 12, 50 18 C46 28, 48 36, 52 44 Z" fill="#ef4444"/>
                <path d="M12 44 C16 30, 32 18, 48 20" stroke="#dc2626" stroke-width="2" fill="none" opacity="0.5"/>
                <circle cx="52" cy="18" r="6" fill="#ffffff"/>
                <rect x="8" y="40" width="46" height="10" rx="5" fill="#ffffff" stroke="#e2e8f0" stroke-width="1"/>
            </svg>
        `;
        brand.appendChild(hat);
    }

    // ── Corner Mini Christmas Tree & Gifts ────────────────────────────────
    function createCornerTree() {
        if (document.getElementById('xmasCornerTree')) return;
        const tree = document.createElement('div');
        tree.id = 'xmasCornerTree';
        tree.setAttribute('aria-hidden', 'true');
        tree.innerHTML = `
            <svg viewBox="0 0 70 82" fill="none" xmlns="http://www.w3.org/2000/svg">
                <!-- Shadow -->
                <ellipse cx="35" cy="76" rx="24" ry="4" fill="rgba(124,58,237,0.12)"/>
                <!-- Trunk -->
                <rect x="30" y="64" width="10" height="10" rx="2" fill="#92400e"/>
                <!-- Tree layers -->
                <path d="M35 28 L13 64 L57 64 Z" fill="#059669"/>
                <path d="M35 18 L17 48 L53 48 Z" fill="#10b981"/>
                <path d="M35 11 L22 33 L48 33 Z" fill="#34d399"/>
                <!-- Snow tips -->
                <path d="M35 11 L29 21 Q35 24 41 21 Z" fill="#ffffff" opacity="0.85"/>
                <!-- Ornaments -->
                <circle cx="29" cy="39" r="2.6" fill="#f43f5e"/>
                <circle cx="40" cy="43" r="2.4" fill="#fbbf24"/>
                <circle cx="25" cy="56" r="2.8" fill="#8b5cf6"/>
                <circle cx="44" cy="55" r="2.6" fill="#38bdf8"/>
                <circle cx="34" cy="51" r="2.4" fill="#f43f5e"/>
                <!-- Star -->
                <g class="xmas-star-pulse">
                    <path d="M34 3 L36.2 8.2 L41.8 8.7 L37.5 12.4 L38.8 17.9 L34 14.9 L29.2 17.9 L30.5 12.4 L26.2 8.7 L31.8 8.2 Z" fill="#fbbf24"/>
                </g>
                <!-- Gift box -->
                <rect x="46" y="63" width="14" height="12" rx="2.5" fill="#7c3aed"/>
                <rect x="52" y="63" width="2.5" height="12" fill="#fbbf24"/>
                <rect x="46" y="68" width="14" height="2" fill="#fbbf24"/>
                <rect x="11" y="66" width="12" height="10" rx="2" fill="#f43f5e"/>
                <rect x="16" y="66" width="2" height="10" fill="#ffffff"/>
            </svg>
        `;
        document.body.appendChild(tree);
    }

    // ── Snowfall Canvas ───────────────────────────────────────────────────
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
    }

    function resizeCanvas() {
        if (!canvas) return;
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        initFlakes();
    }

    function initFlakes() {
        const count = window.innerWidth < 768 ? 30 : 62;
        flakes = [];
        for (let i = 0; i < count; i++) {
            const isCrystal = i % 5 === 0;
            flakes.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                r: isCrystal ? (4 + Math.random() * 4) : (1.8 + Math.random() * 3.4),
                speedY: 0.55 + Math.random() * 1.15,
                speedX: (Math.random() - 0.5) * 0.45,
                swayPhase: Math.random() * Math.PI * 2,
                swaySpeed: 0.012 + Math.random() * 0.02,
                alpha: 0.45 + Math.random() * 0.48,
                isCrystal,
                angle: Math.random() * Math.PI * 2,
                spin: (Math.random() - 0.5) * 0.02
            });
        }
    }

    function drawCrystal(x, y, size, angle, alpha) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.strokeStyle = `rgba(124, 58, 237, ${alpha * 0.45})`;
        ctx.lineWidth = 1.2;
        for (let i = 0; i < 6; i++) {
            ctx.rotate(Math.PI / 3);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(0, size);
            ctx.stroke();
        }
        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.lineWidth = 0.9;
        for (let i = 0; i < 6; i++) {
            ctx.rotate(Math.PI / 3);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(0, size * 0.9);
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
            f.x += f.speedX + Math.sin(f.swayPhase) * 0.35;
            f.angle += f.spin;

            if (f.y > canvas.height + 12) {
                f.y = -10;
                f.x = Math.random() * canvas.width;
            }
            if (f.x > canvas.width + 12) f.x = -10;
            if (f.x < -12) f.x = canvas.width + 10;

            if (f.isCrystal) {
                drawCrystal(f.x, f.y, f.r, f.angle, f.alpha);
            } else {
                // Soft halo so snowflakes remain visible on light lavender backgrounds
                ctx.beginPath();
                ctx.arc(f.x, f.y, f.r + 0.8, 0, Math.PI * 2);
                ctx.fillStyle = isDark
                    ? `rgba(196, 181, 253, ${f.alpha * 0.25})`
                    : `rgba(139, 92, 246, ${f.alpha * 0.22})`;
                ctx.fill();

                ctx.beginPath();
                ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
                ctx.fill();
            }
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
