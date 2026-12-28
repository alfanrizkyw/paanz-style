// =========================================================================
// 🌟 1. Games 專屬：精選 30 組高對比、不翻車潮玩陣容
// =========================================================================
const GAMES_CURATED_POOL = [
    { id: "2950", color: "#d3381c" },
    { id: "3541", color: "#016257" },
    { id: "2953", color: "#0f2350" },
    { id: "2604", color: "#d3336f" },
    { id: "24",   color: "#00688b" },
    { id: "1030", color: "#ec5415" },
    { id: "3488", color: "#044182" },
    { id: "4780", color: "#e95388" },
    { id: "2051", color: "#164a84" },
    { id: "4415", color: "#036122" },
    { id: "408",  color: "#28285a" },
    { id: "3660", color: "#e95388" },
    { id: "926",  color: "#044182" },
    { id: "1886", color: "#003d26" },
    { id: "1664", color: "#7f1184" },
    { id: "764",  color: "#3f4e93" },
    { id: "4040", color: "#d3381c" },
    { id: "3739", color: "#581074" },
    { id: "3873", color: "#044d78" },
    { id: "1839", color: "#69821b" },
    { id: "932",  color: "#7f1184" },
    { id: "4758", color: "#044182" },
    { id: "2085", color: "#003221" },
    { id: "43",   color: "#d5345e" },
    { id: "1853", color: "#241b36" },
    { id: "2041", color: "#008db7" }
];

let currentGamesPoolIndex = Math.floor(Math.random() * GAMES_CURATED_POOL.length);
let currentGamesPick = GAMES_CURATED_POOL[currentGamesPoolIndex];

window.gamesPlaylistInstance = {
    getCurrent: () => currentGamesPick,
    getNext: () => {
        currentGamesPoolIndex = (currentGamesPoolIndex + 1) % GAMES_CURATED_POOL.length;
        currentGamesPick = GAMES_CURATED_POOL[currentGamesPoolIndex];
        return currentGamesPick;
    },
    getPrev: () => {
        currentGamesPoolIndex = (currentGamesPoolIndex - 1 + GAMES_CURATED_POOL.length) % GAMES_CURATED_POOL.length;
        currentGamesPick = GAMES_CURATED_POOL[currentGamesPoolIndex];
        return currentGamesPick;
    }
};

// 搶在最前面鎖定 Games 底色
document.documentElement.style.backgroundColor = currentGamesPick.color;
document.body.style.backgroundColor = currentGamesPick.color;

document.addEventListener('DOMContentLoaded', () => {
    const shakyImgEl = document.getElementById('shakyimg');
    if (shakyImgEl) {
        const FRONT_IDS = ['01','02','03','04','05','06','07','08','09','10','11','12','13','15','21','22'];
        const frontId = FRONT_IDS[currentGamesPoolIndex % FRONT_IDS.length];
        const frontSrc = `myimg/about/base-shaky-${frontId}-turn.png`;
        shakyImgEl.src = frontSrc;
        shakyImgEl.classList.add('paanz-front-anim');

        const blockObserver = new MutationObserver(() => {
            if (shakyImgEl.src && !shakyImgEl.src.endsWith(frontSrc)) {
                if (!window.isSmashingShaky) {
                    shakyImgEl.src = frontSrc;
                }
            }
        });
        blockObserver.observe(shakyImgEl, { attributes: true, attributeFilter: ['src'] });
    }


    // =========================================================================
    // 🌟 2. 下面原程式：
    // =========================================================================
    gsap.registerPlugin(Observer);

    const backdrop = document.getElementById('stageBackdrop');
    const shakyChar = document.getElementById('shakyChar');
    const navLinks = document.getElementById('navLinks');
    const scene3D = document.querySelector('.carousel-3d-scene');
    const items = gsap.utils.toArray('.carousel-item');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const modeControl = document.getElementById('modeControl');
    const segPill = document.getElementById('segmentedPill');
    const segBtns = gsap.utils.toArray('.seg-btn');
    const totalItems = items.length;
    const cursorHint = document.getElementById('cursorHint');
    const spotlightGrid = document.getElementById('spotlightGrid');
    const expandTriggerBtn = document.getElementById('expandTriggerBtn');
    const collapseHint = document.getElementById('collapseHint');
    const bgKineticContainer = document.getElementById('bgKineticContainer');

    if (!backdrop || totalItems === 0) return;

    let selectedIndex = 0;
    let isExpanded = false;
    let currentMode = 0; // 0: 輪播, 1: 雲朵碰撞, 2: 皮球, 3: 漂浮黑洞, 4: 3D星環
    let rememberedMode = 2;
    let autoPlayTimer;
    let isAnimating = false;

    let mousePos = { x: -9999, y: -9999, vx: 0, vy: 0, lastX: 0, lastY: 0, normX: 0, normY: 0 };
    let globalTickerTime = 0;

    let cloudCards = [];
    let balls = [];
    let floatCards = [];
    let orbitAngle = 0;
    let orbitSpeed = 0.0005;
    let targetOrbitSpeed = 0.0005;
    let isDraggingOrbit = false;
    let dragStartX = 0;

    function getGridDimensions() {
        const winW = window.innerWidth;
        if (winW >= 1600) return { cardW: 228, cardH: 228, gapX: 24, gapY: 65 };
        if (winW >= 1360) return { cardW: 205, cardH: 205, gapX: 20, gapY: 58 };
        if (winW >= 1000) return { cardW: 165, cardH: 165, gapX: 16, gapY: 48 };
        return { cardW: 120, cardH: 120, gapX: 12, gapY: 40 };
    }

    function initCloudPhysics() {
        const { cardW, cardH, gapX, gapY } = getGridDimensions();
        const collisionRadius = Math.max(cardW, cardH) * 0.62;

        cloudCards = items.map((item, index) => {
            const col = index % 5;
            const row = Math.floor(index / 5);
            const baseX = (col - 2) * (cardW + gapX);
            const baseY = (row - 0.5) * (cardH + gapY);
            
            const moveAngle = Math.random() * Math.PI * 2;
            const speed = 0.6 + Math.random() * 0.4;

            return {
                baseX: baseX,
                baseY: baseY,
                x: baseX,
                y: baseY,
                vx: Math.cos(moveAngle) * speed,
                vy: Math.sin(moveAngle) * speed,
                radius: collisionRadius,
                cardW: cardW,
                cardH: cardH,
                rot: (Math.random() - 0.5) * 3,
                rotSpeed: (Math.random() - 0.5) * 0.08,
                isHovered: false
            };
        });
    }

    function initBallPhysics() {
        const winW = window.innerWidth;
        const winH = window.innerHeight;
        
        let size = 180;
        if (winW >= 1600) size = 185;
        else if (winW >= 1360) size = 165;
        else if (winW >= 1000) size = 135;
        else size = 100;

        const collisionRadius = size * 0.52;

        balls = items.map((item, index) => {
            let normalizedCurrent = ((selectedIndex % totalItems) + totalItems) % totalItems;
            let offset = index - normalizedCurrent;
            if (offset > Math.floor(totalItems / 2)) offset -= totalItems;
            else if (offset < -Math.floor(totalItems / 2)) offset += totalItems;

            const startX = offset * 18;
            const startY = 40;

            const angle = -Math.PI / 2 + (offset * 0.22);
            const speed = 12.0 + Math.random() * 3.0;

            return {
                x: startX,
                y: startY,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 4.0,
                baseRadius: collisionRadius,
                radius: collisionRadius,
                size: size,
                rot: offset * 6,
                rotSpeed: (Math.random() - 0.5) * 4,
                isHovered: false
            };
        });
    }

    function initFloatingJellyPhysics() {
        const winW = window.innerWidth;
        const winH = window.innerHeight;
        
        let cardSize = 185;
        let spanX = winW * 0.40;
        let spanY = winH * 0.24;

        if (winW >= 1600) { cardSize = 195; spanX = winW * 0.39; }
        else if (winW >= 1360) { cardSize = 170; spanX = winW * 0.40; }
        else if (winW >= 1000) { cardSize = 140; spanX = winW * 0.41; }
        else { cardSize = 105; spanX = winW * 0.38; spanY = winH * 0.22; }

        const layoutOffsets = [
            { rx: -0.88, ry: -0.68, rot: -4, scale: 0.98 },
            { rx: -0.44, ry: -0.85, rot:  3, scale: 1.02 },
            { rx:  0.00, ry: -0.65, rot: -2, scale: 1.00 },
            { rx:  0.44, ry: -0.85, rot:  3, scale: 1.02 },
            { rx:  0.88, ry: -0.68, rot: -3, scale: 0.98 },
            { rx: -0.84, ry:  0.58, rot:  4, scale: 1.00 },
            { rx: -0.42, ry:  0.80, rot: -3, scale: 0.98 },
            { rx:  0.00, ry:  0.58, rot:  2, scale: 1.05 },
            { rx:  0.42, ry:  0.80, rot: -4, scale: 0.98 },
            { rx:  0.84, ry:  0.58, rot:  2, scale: 1.00 }
        ];

        floatCards = layoutOffsets.map((cfg, index) => ({
            baseX: cfg.rx * spanX,
            baseY: cfg.ry * spanY,
            x: 0,
            y: 200,
            vx: (Math.random() - 0.5) * 10,
            vy: -20 - Math.random() * 10,
            rot: cfg.rot,
            scale: cfg.scale,
            size: cardSize,
            phase: index * 0.7,
            speed: 0.8 + (index % 3) * 0.25
        }));
    }

    function updateLayout(animate = true) {
        if (currentMode !== 0) return;

        const dur = animate ? 0.65 : 0;
        const ease = "power3.out";
        const isMobile = window.innerWidth < 768;

        items.forEach((item, index) => {
            let normalizedCurrent = ((selectedIndex % totalItems) + totalItems) % totalItems;
            let offset = index - normalizedCurrent;

            if (offset > Math.floor(totalItems / 2)) offset -= totalItems;
            else if (offset < -Math.floor(totalItems / 2)) offset += totalItems;

            const direction = Math.sign(offset);
            const absOffset = Math.abs(offset);

            if (!isExpanded) {
                let cardSize = isMobile ? 150 : 220;
                let xA = offset * 35 + (direction * 100);
                let zA = -absOffset * 50;
                let rotYA = direction * -60;

                if (offset === 0) {
                    xA = 0;
                    zA = 150;
                    rotYA = 0;
                }

                if (isMobile && offset !== 0) {
                    xA = offset * 25 + (direction * 60);
                    cardSize = 150;
                }

                gsap.to(item, {
                    x: xA,
                    y: 0,
                    z: zA,
                    rotationX: 0,
                    rotationY: rotYA,
                    rotationZ: 0,
                    scale: 1,
                    scaleX: 1,
                    scaleY: 1,
                    width: cardSize,
                    height: cardSize,
                    marginLeft: -cardSize / 2,
                    marginTop: -cardSize / 2,
                    zIndex: 100 - absOffset,
                    duration: dur,
                    ease: ease,
                    overwrite: "auto"
                });

                const img = item.querySelector('img');
                if (img) {
                    let targetBrightness = (offset === 0) ? 1 : 0.45;
                    gsap.to(img, { 
                        opacity: 1,
                        filter: `brightness(${targetBrightness})`, 
                        duration: dur, 
                        ease: ease, 
                        overwrite: "auto" 
                    });
                }

            } else {
                const radius = isMobile ? 480 : 1000;
                const angleStep = isMobile ? 28 : 22;
                const angleRad = (offset * angleStep) * (Math.PI / 180);

                let xB = Math.sin(angleRad) * radius;
                let zB = Math.cos(angleRad) * radius - radius + (offset === 0 ? 200 : 150);
                let rotYB = offset * angleStep;
                let cardW = isMobile ? 220 : 380;
                let cardH = isMobile ? 220 : 380;
                let scaleB = offset === 0 ? 1.08 : 0.88;

                gsap.to(item, {
                    x: xB,
                    y: 0,
                    z: zB,
                    rotationX: 0,
                    rotationY: rotYB,
                    rotationZ: 0,
                    scale: scaleB,
                    scaleX: scaleB,
                    scaleY: scaleB,
                    width: cardW,
                    height: cardH,
                    marginLeft: -cardW / 2,
                    marginTop: -cardH / 2,
                    zIndex: 100 - absOffset,
                    duration: dur,
                    ease: ease,
                    overwrite: "auto"
                });

                const img = item.querySelector('img');
                if (img) {
                    let targetBrightness = (offset === 0) ? 1 : 0.45;

                    gsap.to(img, { 
                        opacity: 1, 
                        filter: `brightness(${targetBrightness})`, 
                        duration: dur,
                        ease: ease, 
                        overwrite: "auto" 
                    });
                }
            }

            if (offset === 0) item.classList.add('active');
            else item.classList.remove('active');
        });
    }

    function masterPhysicsTicker() {
        if (!isExpanded) return;

        globalTickerTime += 0.025;
        const winW = window.innerWidth;
        const winH = window.innerHeight;

        // 【模式 1: 雲朵碰撞】
        if (currentMode === 1 && cloudCards.length > 0 && !isAnimating) {
            const maxBoundX = (winW / 2) - 40;
            const maxBoundY = (winH / 2) - 50;
            const restitution = 1.0;

            for (let i = 0; i < cloudCards.length; i++) {
                const c = cloudCards[i];
                
                if (!c.isHovered) {
                    c.x += c.vx;
                    c.y += c.vy;
                    c.rot += c.rotSpeed;

                    if (c.x + (c.cardW / 2) > maxBoundX) { c.x = maxBoundX - (c.cardW / 2); c.vx = -Math.abs(c.vx); }
                    else if (c.x - (c.cardW / 2) < -maxBoundX) { c.x = -maxBoundX + (c.cardW / 2); c.vx = Math.abs(c.vx); }

                    if (c.y + (c.cardH / 2) > maxBoundY) { c.y = maxBoundY - (c.cardH / 2); c.vy = -Math.abs(c.vy); }
                    else if (c.y - (c.cardH / 2) < -maxBoundY) { c.y = -maxBoundY + (c.cardH / 2); c.vy = Math.abs(c.vy); }

                    const mdx = c.x - mousePos.x;
                    const mdy = c.y - mousePos.y;
                    const mDist = Math.sqrt(mdx * mdx + mdy * mdy);
                    const mHitRadius = c.radius + 45;

                    if (mDist < mHitRadius && mDist > 0) {
                        const nx = mdx / mDist;
                        const ny = mdy / mDist;
                        c.vx += nx * 2.5 + (mousePos.vx * 0.2);
                        c.vy += ny * 2.5 + (mousePos.vy * 0.2);
                    }

                    const currentSpeed = Math.sqrt(c.vx * c.vx + c.vy * c.vy);
                    if (currentSpeed > 5.0) {
                        c.vx *= 0.92;
                        c.vy *= 0.92;
                    } else if (currentSpeed < 0.5) {
                        c.vx *= 1.04;
                        c.vy *= 1.04;
                    }
                }
            }

            for (let i = 0; i < cloudCards.length; i++) {
                for (let j = i + 1; j < cloudCards.length; j++) {
                    const c1 = cloudCards[i];
                    const c2 = cloudCards[j];
                    const dx = c2.x - c1.x;
                    const dy = c2.y - c1.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    const minDist = c1.radius + c2.radius;

                    if (dist < minDist && dist > 0) {
                        const nx = dx / dist;
                        const ny = dy / dist;
                        const overlap = (minDist - dist);

                        if (!c1.isHovered) {
                            c1.x -= nx * (overlap * 0.52);
                            c1.y -= ny * (overlap * 0.52);
                        }
                        if (!c2.isHovered) {
                            c2.x += nx * (overlap * 0.52);
                            c2.y += ny * (overlap * 0.52);
                        }

                        const kx = c1.vx - c2.vx;
                        const ky = c1.vy - c2.vy;
                        const p = (nx * kx + ny * ky) * restitution;
                        if (!c1.isHovered) {
                            c1.vx -= p * nx;
                            c1.vy -= p * ny;
                        }
                        if (!c2.isHovered) {
                            c2.vx += p * nx;
                            c2.vy += p * ny;
                        }
                    }
                }
            }

            items.forEach((item, index) => {
                const c = cloudCards[index];
                if (!c) return;
                gsap.set(item, {
                    x: c.x,
                    y: c.y,
                    z: c.isHovered ? 50 : 0,
                    rotationZ: c.rot,
                    rotationX: 0,
                    rotationY: 0,
                    scale: c.isHovered ? 1.08 : 1,
                    width: c.cardW,
                    height: c.cardH,
                    marginLeft: -c.cardW / 2,
                    marginTop: -c.cardH / 2,
                    zIndex: c.isHovered ? 500 : (10 + index)
                });
                const img = item.querySelector('img');
                if (img) gsap.set(img, { opacity: 1 });
            });

        // 【模式 2: 彈力皮球】
        } else if (currentMode === 2 && balls.length > 0) {
            const screenBoundX = (winW / 2) - 15;
            const screenBoundY = (winH * 0.46) - 40; 
            const gravity = 0.26;
            const airResistance = 0.99;
            const restitution = 0.68;

            for (let i = 0; i < balls.length; i++) {
                const b = balls[i];

                if (b.isHovered) {
                    b.vx = 0;
                    b.vy = 0;
                    b.rotSpeed = 0;
                    continue;
                }

                b.vy += gravity;
                b.vx *= airResistance;
                b.vy *= airResistance;
                b.rotSpeed *= 0.98;

                b.x += b.vx;
                b.y += b.vy;
                b.rot += b.rotSpeed;

                const mdx = b.x - mousePos.x;
                const mdy = b.y - mousePos.y;
                const mDist = Math.sqrt(mdx * mdx + mdy * mdy);
                const curR = b.radius;
                if (mDist < curR + 30 && mDist > 0) {
                    const nx = mdx / mDist;
                    const ny = mdy / mDist;
                    b.vx += nx * 4 + mousePos.vx * 0.3;
                    b.vy += ny * 4 - 3 + mousePos.vy * 0.3;
                }
            }

            for (let iter = 0; iter < 4; iter++) {
                for (let i = 0; i < balls.length; i++) {
                    for (let j = i + 1; j < balls.length; j++) {
                        const b1 = balls[i];
                        const b2 = balls[j];
                        const dx = b2.x - b1.x;
                        const dy = b2.y - b1.y;
                        const dist = Math.sqrt(dx * dx + dy * dy);

                        const r1 = b1.isHovered ? (b1.radius * 1.5) : b1.radius;
                        const r2 = b2.isHovered ? (b2.radius * 1.5) : b2.radius;
                        const minDist = r1 + r2;

                        if (dist < minDist && dist > 0) {
                            const nx = dx / dist;
                            const ny = dy / dist;
                            const overlap = (minDist - dist);

                            if (b1.isHovered) {
                                b2.x += nx * overlap;
                                b2.y += ny * overlap;
                            } else if (b2.isHovered) {
                                b1.x -= nx * overlap;
                                b1.y -= ny * overlap;
                            } else {
                                b1.x -= nx * (overlap * 0.5);
                                b1.y -= ny * (overlap * 0.5);
                                b2.x += nx * (overlap * 0.5);
                                b2.y += ny * (overlap * 0.5);

                                if (iter === 0) {
                                    const kx = b1.vx - b2.vx;
                                    const ky = b1.vy - b2.vy;
                                    const p = (nx * kx + ny * ky) * restitution;
                                    b1.vx -= p * nx;
                                    b1.vy -= p * ny;
                                    b2.vx += p * nx;
                                    b2.vy += p * ny;
                                }
                            }
                        }
                    }
                }

                for (let i = 0; i < balls.length; i++) {
                    const b = balls[i];
                    const curR = b.isHovered ? (b.radius * 1.5) : b.radius;

                    if (b.x + curR > screenBoundX) { b.x = screenBoundX - curR; if (iter === 0) b.vx = -Math.abs(b.vx) * restitution; }
                    else if (b.x - curR < -screenBoundX) { b.x = -screenBoundX + curR; if (iter === 0) b.vx = Math.abs(b.vx) * restitution; }

                    if (b.y - curR < -(winH * 0.54) + 20) { b.y = -(winH * 0.54) + 20 + curR; if (iter === 0) b.vy = Math.abs(b.vy) * restitution; }

                    if (b.y + curR > screenBoundY) {
                        b.y = screenBoundY - curR;
                        if (iter === 0) {
                            if (b.vy > 0.8) {
                                b.vy = -b.vy * restitution;
                                b.vx *= 0.92;
                            } else if (b.vy >= 0) {
                                b.vy = 0;
                                b.vx *= 0.85;
                            }
                        }
                    }
                }
            }

            items.forEach((item, index) => {
                const b = balls[index];
                if (!b) return;
                gsap.set(item, {
                    x: b.x,
                    y: b.y,
                    z: b.isHovered ? 80 : 0,
                    rotationZ: b.rot,
                    rotationX: 0,
                    rotationY: 0,
                    scale: b.isHovered ? 1.5 : 1,
                    width: b.size,
                    height: b.size,
                    marginLeft: -b.size / 2,
                    marginTop: -b.size / 2,
                    zIndex: b.isHovered ? 600 : (20 + index)
                });
                const img = item.querySelector('img');
                if (img) gsap.set(img, { opacity: 1 });
            });

        // 【模式 3: 3D 黑洞／失重浮動】
        } else if (currentMode === 3 && floatCards.length > 0) {
            const maxBoundX = (winW / 2) - 60;
            const maxBoundY = (winH / 2) - 80;

            items.forEach((item, index) => {
                const card = floatCards[index];
                if (!card) return;

                const breatheX = Math.cos(globalTickerTime * card.speed + card.phase) * 6;
                const breatheY = Math.sin(globalTickerTime * card.speed + card.phase) * 8;

                const dx = mousePos.x - (card.x + breatheX);
                const dy = mousePos.y - (card.y + breatheY);
                const dist = Math.sqrt(dx * dx + dy * dy);
                const hitRadius = card.size * 1.1;

                if (dist < hitRadius && dist > 0) {
                    const force = (1 - dist / hitRadius) * 22;
                    card.vx -= (dx / dist) * force;
                    card.vy -= (dy / dist) * force;
                }

                card.vx += (card.baseX - card.x) * 0.055;
                card.vy += (card.baseY - card.y) * 0.055;
                card.vx *= 0.88;
                card.vy *= 0.88;

                card.x += card.vx;
                card.y += card.vy;

                if (card.x > maxBoundX) { card.x = maxBoundX; card.vx *= -0.7; }
                if (card.x < -maxBoundX) { card.x = -maxBoundX; card.vx *= -0.7; }
                if (card.y > maxBoundY) { card.y = maxBoundY; card.vy *= -0.7; }
                if (card.y < -maxBoundY) { card.y = -maxBoundY; card.vy *= -0.7; }

                const currentTilt = card.rot + (card.vx * 0.7);
                gsap.set(item, {
                    x: card.x + breatheX,
                    y: card.y + breatheY,
                    z: 0,
                    rotationZ: currentTilt,
                    rotationX: 0,
                    rotationY: 0,
                    scale: card.scale,
                    scaleX: card.scale,
                    scaleY: card.scale,
                    width: card.size,
                    height: card.size,
                    marginLeft: -card.size / 2,
                    marginTop: -card.size / 2,
                    zIndex: 20 + index
                });

                const img = item.querySelector('img');
                if (img) gsap.set(img, { opacity: 1, filter: 'brightness(1)' });
            });

        // 【模式 4: 3D 星環】
        } else if (currentMode === 4 && !isAnimating) {
            if (!isDraggingOrbit) {
                orbitSpeed = targetOrbitSpeed + (orbitSpeed - targetOrbitSpeed) * 0.985;
            }
            orbitAngle += orbitSpeed;

            let cardSize = 240;
            let radiusX = winW * 0.38;
            let radiusZ = radiusX * 0.42;
            let tiltAmpY = 65;

            if (winW >= 1600) { cardSize = 260; radiusX = winW * 0.38; }
            else if (winW >= 1360) { cardSize = 230; radiusX = winW * 0.39; }
            else if (winW >= 1000) { cardSize = 180; radiusX = winW * 0.40; }
            else { cardSize = 130; radiusX = winW * 0.36; }

            items.forEach((item, index) => {
                const angle = orbitAngle + (index * (Math.PI * 2 / totalItems));
                const x = Math.cos(angle) * radiusX;
                const z = Math.sin(angle) * radiusZ;
                const y = Math.sin(angle * 2) * tiltAmpY + (mousePos.normY * 20);

                const depthFactor = (z + radiusZ) / (2 * radiusZ);
                const scale = 0.86 + depthFactor * 0.28; 
                const opacity = 0.85 + depthFactor * 0.15;

                gsap.set(item, {
                    x: x,
                    y: y,
                    z: z,
                    rotationY: mousePos.normX * 18,
                    rotationX: 0,
                    rotationZ: 0,
                    scale: scale,
                    scaleX: scale,
                    scaleY: scale,
                    width: cardSize,
                    height: cardSize,
                    marginLeft: -cardSize / 2,
                    marginTop: -cardSize / 2,
                    zIndex: Math.floor(depthFactor * 100)
                });

                const img = item.querySelector('img');
                if (img) gsap.set(img, { opacity: opacity });
            });
        }
    }

    gsap.ticker.add(masterPhysicsTicker);

    function setTargetMode(targetMode, isAutoRestore = false) {
        if (window.innerWidth < 768 || (isAnimating && !isAutoRestore)) return;
        if (currentMode === targetMode && !isAutoRestore) return;

        isAnimating = true;
        currentMode = targetMode;
        rememberedMode = targetMode;

        items.forEach(el => el.classList.remove('is-ball-hovered', 'is-orbit-hovered'));

        segBtns.forEach((btn, idx) => {
            if (idx === targetMode) btn.classList.add('active');
            else btn.classList.remove('active');
        });

        gsap.to(segPill, {
            x: targetMode * 44,
            duration: 0.35,
            ease: "power2.out"
        });

        gsap.killTweensOf(items);
        document.body.classList.remove('is-free-mode');
        document.body.classList.toggle('is-orbit', targetMode === 4);

        if (currentMode !== 0) {
            items.forEach(el => el.classList.remove('active'));
            gsap.killTweensOf('.carousel-item img');
            gsap.set('.carousel-item img', { filter: 'brightness(1)', opacity: 1 });
        }

        if (currentMode === 0) {
            mousePos = { x: -9999, y: -9999, vx: 0, vy: 0, lastX: 0, lastY: 0, normX: 0, normY: 0 };
            gsap.to(scene3D, { top: "54%", yPercent: -50, duration: 0.5, ease: "power2.out" });

            const isMobile = window.innerWidth < 768;
            const radius = isMobile ? 480 : 1000;
            const angleStep = isMobile ? 28 : 22;
            const cardW = isMobile ? 220 : 380;
            const cardH = isMobile ? 220 : 380;

            const tl = gsap.timeline({
                onComplete: () => {
                    isAnimating = false;
                    startAutoPlay();
                }
            });

            items.forEach((item, index) => {
                let normalizedCurrent = ((selectedIndex % totalItems) + totalItems) % totalItems;
                let offset = index - normalizedCurrent;

                if (offset > Math.floor(totalItems / 2)) offset -= totalItems;
                else if (offset < -Math.floor(totalItems / 2)) offset += totalItems;

                const direction = Math.sign(offset);
                const absOffset = Math.abs(offset);
                const angleRad = (offset * angleStep) * (Math.PI / 180);

                const targetX = Math.sin(angleRad) * radius;
                const targetZ = Math.cos(angleRad) * radius - radius + (offset === 0 ? 200 : 140);
                const targetRotY = offset * angleStep;
                const targetScale = offset === 0 ? 1.08 : 0.88;
                const cardZIndex = offset === 0 ? 500 : (100 - absOffset * 10);
                const delay = absOffset * 0.055;

                tl.fromTo(item,
                    {
                        x: 0,
                        y: 0,
                        z: -700,
                        scale: 0.15,
                        scaleX: 0.15,
                        scaleY: 0.15,
                        rotationX: -720,
                        rotationY: direction * 50,
                        rotationZ: direction * 10
                    },
                    {
                        x: targetX,
                        y: 0,
                        z: targetZ,
                        rotationX: 0,
                        rotationY: targetRotY,
                        rotationZ: 0,
                        scale: targetScale,
                        scaleX: targetScale,
                        scaleY: targetScale,
                        width: cardW,
                        height: cardH,
                        marginLeft: -cardW / 2,
                        marginTop: -cardH / 2,
                        zIndex: cardZIndex,
                        duration: 0.85,
                        ease: "back.out(1.8)"
                    },
                    delay
                );

                const img = item.querySelector('img');
                if (img) {
                    let targetBrightness = (offset === 0) ? 1 : 0.45;
                    tl.to(img, { 
                        opacity: 1, 
                        filter: `brightness(${targetBrightness})`, 
                        duration: 0.35 
                    }, delay);
                }

                if (offset === 0) item.classList.add('active');
                else item.classList.remove('active');
            });

        } else if (currentMode === 1) {
            stopAutoPlay();
            document.body.classList.add('is-free-mode', 'show-footer');

            initCloudPhysics();
            gsap.to(scene3D, { top: "54%", yPercent: -50, duration: 0.4, ease: "power2.out" });

            const tl = gsap.timeline({ 
                onComplete: () => { 
                    isAnimating = false;
                } 
            });

            items.forEach((item, index) => {
                const c = cloudCards[index];
                const col = index % 5;
                const row = Math.floor(index / 5);
                const randomRotY = (Math.random() - 0.5) * 50;
                const randomRotZ = (Math.random() - 0.5) * 25;
                const distFromCenter = Math.abs(col - 2) + row;
                const delay = distFromCenter * 0.04;

                tl.fromTo(item, 
                    {
                        z: -700,
                        scale: 0.35,
                        rotationY: randomRotY,
                        rotationZ: randomRotZ,
                        rotationX: 15
                    },
                    {
                        x: c.baseX,
                        y: c.baseY,
                        z: 0,
                        rotationY: 0,
                        rotationX: 0,
                        rotationZ: c.rot,
                        scale: 1,
                        scaleX: 1,
                        scaleY: 1,
                        width: c.cardW,
                        height: c.cardH,
                        marginLeft: -c.cardW / 2,
                        marginTop: -c.cardH / 2,
                        zIndex: 10 + index,
                        duration: 0.8,
                        ease: "back.out(2)"
                    }, 
                    delay
                );

                const img = item.querySelector('img');
                if (img) tl.to(img, { opacity: 1, duration: 0.3 }, delay);
            });

        } else if (currentMode === 2) {
            stopAutoPlay();
            document.body.classList.add('is-free-mode', 'show-footer');

            initBallPhysics();
            gsap.to(scene3D, { top: "54%", yPercent: -50, duration: 0.4, ease: "power2.out" });

            isAnimating = false;

            items.forEach((item, index) => {
                const b = balls[index];
                if (!b) return;

                gsap.set(item, {
                    x: b.x,
                    y: b.y,
                    z: 0,
                    rotationZ: b.rot,
                    rotationX: 0,
                    rotationY: 0,
                    scale: 0.5,
                    scaleX: 0.5,
                    scaleY: 0.5,
                    width: b.size,
                    height: b.size,
                    marginLeft: -b.size / 2,
                    marginTop: -b.size / 2,
                    zIndex: 20 + index
                });

                gsap.to(item, { 
                    scale: 1, 
                    scaleX: 1, 
                    scaleY: 1, 
                    duration: 0.4, 
                    ease: "power2.out" 
                });

                const img = item.querySelector('img');
                if (img) {
                    gsap.to(img, { opacity: 1, duration: 0.3 });
                }
            });

        } else if (currentMode === 3) {
            stopAutoPlay();
            document.body.classList.add('is-free-mode', 'show-footer');

            initFloatingJellyPhysics();
            gsap.to(scene3D, { top: "54%", yPercent: -50, duration: 0.5, ease: "power2.out" });

            items.forEach((item, index) => {
                const card = floatCards[index];
                gsap.set(item, {
                    x: 0,
                    y: 200,
                    scale: 0.3,
                    rotationZ: (Math.random() - 0.5) * 60
                });
                gsap.to(item, {
                    scale: card.scale,
                    duration: 0.65,
                    ease: "back.out(1.5)"
                });
                const img = item.querySelector('img');
                if (img) gsap.set(img, { opacity: 1, filter: 'brightness(1)' });
            });

            isAnimating = false;

        } else if (currentMode === 4) {
            stopAutoPlay();
            document.body.classList.add('is-free-mode', 'show-footer');

            gsap.to(scene3D, { top: "54%", yPercent: -50, duration: 0.5, ease: "power2.out" });

            const winW = window.innerWidth;
            let cardSize = 240;
            let radiusX = winW * 0.38;
            let radiusZ = radiusX * 0.42;
            let tiltAmpY = 65;

            if (winW >= 1600) { cardSize = 260; radiusX = winW * 0.38; }
            else if (winW >= 1360) { cardSize = 230; radiusX = winW * 0.39; }
            else if (winW >= 1000) { cardSize = 180; radiusX = winW * 0.40; }
            else { cardSize = 130; radiusX = winW * 0.36; }

            items.forEach((item) => {
                gsap.set(item, {
                    x: 0,
                    y: 0,
                    z: -450,
                    scale: 0.2,
                    scaleX: 0.2,
                    scaleY: 0.2,
                    width: cardSize,
                    height: cardSize,
                    marginLeft: -cardSize / 2,
                    marginTop: -cardSize / 2,
                    rotationY: 0,
                    rotationX: 0,
                    rotationZ: 0
                });
                const img = item.querySelector('img');
                if (img) gsap.set(img, { opacity: 1, filter: 'brightness(1)' });
            });

            orbitSpeed = 0.14; 
            targetOrbitSpeed = 0.0006;
            isAnimating = false;

            const expandTracker = { progress: 0 };
            gsap.to(expandTracker, {
                progress: 1,
                duration: 0.9,
                ease: "power2.out",
                onUpdate: () => {
                    const curRadX = radiusX * expandTracker.progress;
                    const curRadZ = radiusZ * expandTracker.progress;

                    items.forEach((item, index) => {
                        const angle = orbitAngle + (index * (Math.PI * 2 / totalItems));
                        const x = Math.cos(angle) * curRadX;
                        const z = Math.sin(angle) * curRadZ - (1 - expandTracker.progress) * 450;
                        const y = Math.sin(angle * 2) * tiltAmpY * expandTracker.progress + (mousePos.normY * 20 * expandTracker.progress);

                        const depthFactor = (z + radiusZ) / (2 * radiusZ);
                        const scale = 0.86 + depthFactor * 0.28;

                        gsap.set(item, {
                            x: x,
                            y: y,
                            z: z,
                            scale: scale,
                            scaleX: scale,
                            scaleY: scale,
                            zIndex: Math.floor(depthFactor * 100)
                        });
                    });
                }
            });
        }
    }

    segBtns.forEach((btn, index) => {
        btn.addEventListener('click', () => {
            if (isAnimating || currentMode === index) return;
            setTargetMode(index);
        });
    });

    function setExpandedState(expand) {
        if (window.innerWidth < 769 || isAnimating) return;
        if (isExpanded === expand) return;
        
        const isMobile = window.innerWidth < 768;

        if (expand) {
            isAnimating = true;

            if (cursorHint) cursorHint.classList.add('is-hidden');

            const tl = gsap.timeline();

            // 1. 原地蓄力壓扁
            tl.to(shakyChar, { 
                scaleY: 0.5, 
                scaleX: 1.15, 
                transformOrigin: "center bottom", 
                duration: 0.16, 
                ease: "power2.out" 
            })
            // 2. 極速衝天飛出
            .to(shakyChar, { 
                y: -600, 
                opacity: 0, 
                scaleY: 1.2, 
                scaleX: 0.9, 
                duration: 0.24, 
                ease: "power4.in" 
            })
            // 3. 底板展開（總時長 0.45s）
            .to(backdrop, { 
                top: 0, 
                left: 0, 
                xPercent: 0, 
                transform: "none", 
                width: "100vw", 
                maxWidth: "100vw", 
                height: "100vh", 
                borderRadius: 0, 
                backgroundColor: "rgba(18, 22, 26, 0.97)", 
                duration: 0.45, 
                ease: "power2.inOut" 
            })
            // 4. 底板展開至約 60% 後（結束前 0.18s），NAV 接力升空
            .to(navLinks, { 
                top: "35px", 
                duration: 0.35, 
                ease: "power2.out",
                onStart: () => {
                    document.body.classList.add('is-expanded');
                }
            }, "-=0.18");

            if (modeControl) {
                tl.to(modeControl, {
                    autoAlpha: 1,
                    pointerEvents: "auto",
                    duration: 0.35,
                    ease: "power2.out"
                }, "-=0.2");
            }

            // 5. 3D 舞台就位
            tl.to(scene3D, { 
                top: "54%", 
                yPercent: -50, 
                width: "100vw", 
                maxWidth: "100vw", 
                duration: 0.4, 
                ease: "power2.out",
                onStart: () => {
                    isExpanded = true;
                    isAnimating = false;
                    
                    gsap.to('.carousel-item img', { filter: 'brightness(1)', duration: 0.35, overwrite: "auto" });
                    setTargetMode(rememberedMode, true);
                },
                onComplete: () => document.body.classList.add('show-footer') 
            }, "-=0.3");

        } else {
            isExpanded = false;
            document.body.classList.remove('is-expanded', 'show-footer', 'is-free-mode', 'is-orbit');

            if (cursorHint) cursorHint.classList.remove('is-hidden');

            const initBackdropTop = isMobile ? "310px" : "500px";
            const initNavTop = isMobile ? "325px" : "535px";
            const initSceneTop = isMobile ? "360px" : "560px";

            currentMode = 0;
            mousePos = { x: -9999, y: -9999, vx: 0, vy: 0, lastX: 0, lastY: 0, normX: 0, normY: 0 };
            gsap.killTweensOf(items);

            const tl = gsap.timeline();

            if (modeControl) {
                tl.to(modeControl, {
                    autoAlpha: 0,
                    pointerEvents: "none",
                    duration: 0.2,
                    ease: "power2.in"
                }, 0);
            }

            updateLayout(true);
            startAutoPlay();

            gsap.set([backdrop, scene3D], { transformOrigin: "center bottom" });

            tl.to(scene3D, { top: initSceneTop, yPercent: 0, width: "800px", maxWidth: "90vw", duration: 0.4, ease: "power2.inOut" }, 0.1)
              .to(navLinks, { top: initNavTop, duration: 0.35, ease: "power2.out" }, "-=0.15")
              .to(backdrop, { top: initBackdropTop, left: "50%", xPercent: -50, width: "800px", maxWidth: "90vw", height: "500px", borderRadius: 10, backgroundColor: "rgba(45, 48, 58, 0.9)", duration: 0.4, ease: "power2.inOut" }, "-=0.15")
              .fromTo(shakyChar, 
                  { 
                      y: -500, 
                      opacity: 0, 
                      scaleY: 1.15, 
                      scaleX: 0.9 
                  },
                  { 
                      y: 0, 
                      opacity: 1, 
                      scaleY: 1, 
                      scaleX: 1, 
                      duration: 0.55, 
                      ease: "power2.in" 
                  }, 
                  "-=0.15"
              )
              .to(shakyChar, {
                  scaleY: 0.72,
                  scaleX: 1.25,
                  duration: 0.1,
                  ease: "power1.out"
              }, "-=0.02")
              .to([backdrop, scene3D], {
                  scaleY: 0.94,
                  scaleX: 1.045,
                  duration: 0.12,
                  ease: "power2.out"
              }, "<")
              .to(shakyChar, {
                  y: -95,
                  scaleY: 1.12,
                  scaleX: 0.92,
                  duration: 0.32,
                  ease: "power2.out"
              })
              .to([backdrop, scene3D], {
                  scaleY: 1.025,
                  scaleX: 0.985,
                  duration: 0.3,
                  ease: "power2.out"
              }, "<")
              .to(shakyChar, {
                  y: 0,
                  scaleY: 1,
                  scaleX: 1,
                  duration: 0.35,
                  ease: "bounce.out"
              })
              .to([backdrop, scene3D], {
                  scaleY: 1,
                  scaleX: 1,
                  duration: 0.45,
                  ease: "elastic.out(1.2, 0.35)"
              }, "-=0.2");
        }
    }

    if (expandTriggerBtn) {
        expandTriggerBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (!isExpanded) {
                setExpandedState(true);
            }
        });
    }

    if (collapseHint) {
        collapseHint.addEventListener('click', (e) => {
            e.stopPropagation();
            if (isExpanded) {
                setExpandedState(false);
            }
        });
    }

    window.addEventListener('mousemove', (e) => {
        const sceneRect = scene3D.getBoundingClientRect();
        const centerX = sceneRect.left + sceneRect.width / 2;
        const centerY = sceneRect.top + sceneRect.height / 2;

        const currentX = e.clientX - centerX;
        const currentY = e.clientY - centerY;

        mousePos.vx = currentX - mousePos.lastX;
        mousePos.vy = currentY - mousePos.lastY;
        mousePos.lastX = currentX;
        mousePos.lastY = currentY;

        mousePos.x = currentX;
        mousePos.y = currentY;

        mousePos.normX = (e.clientX / window.innerWidth) * 2 - 1;
        mousePos.normY = (e.clientY / window.innerHeight) * 2 - 1;

        if (cursorHint) {
            if (!isExpanded) {
                cursorHint.classList.remove('is-hidden');
                gsap.to(cursorHint, {
                    x: e.clientX - 20,
                    y: e.clientY + 40,
                    duration: 0.12,
                    ease: "power1.out",
                    overwrite: "auto"
                });
            } else {
                cursorHint.classList.add('is-hidden');
            }
        }

        if (spotlightGrid && isExpanded) {
            spotlightGrid.style.setProperty('--mouse-x', `${e.clientX}px`);
            spotlightGrid.style.setProperty('--mouse-y', `${e.clientY}px`);
        }

        if (isDraggingOrbit && currentMode === 4) {
            const deltaX = e.clientX - dragStartX;
            dragStartX = e.clientX;
            orbitAngle += deltaX * 0.006;
            orbitSpeed = deltaX * 0.008;
        }
    });

    window.addEventListener('mouseleave', () => {
        mousePos.x = -9999;
        mousePos.y = -9999;
        mousePos.vx = 0;
        mousePos.vy = 0;
        mousePos.normX = 0;
        mousePos.normY = 0;
        if (cursorHint) {
            cursorHint.classList.add('is-hidden');
        }
        if (spotlightGrid) {
            spotlightGrid.style.setProperty('--mouse-x', `-9999px`);
            spotlightGrid.style.setProperty('--mouse-y', `-9999px`);
        }
    });

    Observer.create({
        target: window,
        type: "wheel,touch,pointer",
        tolerance: 30,
        lockAxis: true,
        preventDefault: false,
        onDown: () => { if (!isExpanded) setExpandedState(true); },
        onUp: () => { if (isExpanded) setExpandedState(false); },
        onLeft: () => {
            if (isAnimating || currentMode !== 0) return;
            isAnimating = true;
            selectedIndex++;
            updateLayout(true);
            startAutoPlay();
            setTimeout(() => { isAnimating = false; }, 650);
        },
        onRight: () => {
            if (isAnimating || currentMode !== 0) return;
            isAnimating = true;
            selectedIndex--;
            updateLayout(true);
            startAutoPlay();
            setTimeout(() => { isAnimating = false; }, 650);
        }
    });

    window.addEventListener('mousedown', (e) => {
        if (currentMode !== 4 || isAnimating) return;
        isDraggingOrbit = true;
        dragStartX = e.clientX;
    });

    window.addEventListener('mouseup', () => {
        if (isDraggingOrbit && currentMode === 4) {
            isDraggingOrbit = false;
        }
    });

    window.addEventListener('touchstart', (e) => {
        if (currentMode !== 4 || isAnimating) return;
        isDraggingOrbit = true;
        dragStartX = e.touches[0].clientX;
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
        if (!isDraggingOrbit || currentMode !== 4) return;
        const touchX = e.touches[0].clientX;
        const deltaX = touchX - dragStartX;
        dragStartX = touchX;
        orbitAngle += deltaX * 0.006;
        orbitSpeed = deltaX * 0.008;
    }, { passive: true });

    window.addEventListener('touchend', () => {
        isDraggingOrbit = false;
    });

    function startAutoPlay() {
        stopAutoPlay();
        if (currentMode !== 0) return;
        autoPlayTimer = setInterval(() => {
            selectedIndex++;
            updateLayout(true);
        }, 2000);
    }

    function stopAutoPlay() {
        clearInterval(autoPlayTimer);
    }

    nextBtn.addEventListener('click', () => {
        if (currentMode !== 0) return;
        selectedIndex++;
        updateLayout(true);
        startAutoPlay();
    });

    prevBtn.addEventListener('click', () => {
        if (currentMode !== 0) return;
        selectedIndex--;
        updateLayout(true);
        startAutoPlay();
    });

    function spawnCometText(title) {
        if (!bgKineticContainer || !isExpanded || !title) return;

        const comet = document.createElement('div');
        comet.className = 'comet-item';
        comet.innerText = title;
        bgKineticContainer.appendChild(comet);

        const tracker = { y: 85, coreBrightness: 0.5 };
        const winH = window.innerHeight;

        const tl = gsap.timeline({
            onComplete: () => {
                comet.remove();
            }
        });

        tl.fromTo(comet,
            { top: "85px", opacity: 0 },
            { top: "100px", opacity: 0.4, duration: 0.22, ease: "power2.out" }
        )
        .to(tracker, {
            y: winH * 0.88,
            coreBrightness: 0,
            duration: 1.5,
            ease: "power1.inOut",
            onUpdate: () => {
                if (spotlightGrid) {
                    spotlightGrid.style.setProperty('--comet-y', `${tracker.y}px`);
                    spotlightGrid.style.setProperty('--comet-core', tracker.coreBrightness);
                }
            }
        }, "+=0.02")
        .to(comet, {
            top: "88%",
            opacity: 0,
            duration: 1.5,
            ease: "power1.inOut"
        }, "<");
    }

    items.forEach((item, index) => {
        item.addEventListener('mouseenter', () => {
            const title = item.querySelector('.imgp')?.innerText || '';
            spawnCometText(title);

            if (currentMode === 0) {
                stopAutoPlay();
                if (item.classList.contains('active')) {
                    gsap.to(item, {
                        y: -8,
                        scale: isExpanded ? 1.12 : 1.05,
                        duration: 0.35,
                        ease: "power2.out",
                        overwrite: "auto"
                    });
                }

            } else if (currentMode === 1 && cloudCards[index]) {
                cloudCards[index].isHovered = true;

            } else if (currentMode === 2 && balls[index]) {
                balls[index].isHovered = true;
                item.classList.add('is-ball-hovered');

                const targetBall = balls[index];
                const burstRadius = targetBall.size * 2.2;

                balls.forEach((other, oIdx) => {
                    if (oIdx === index) return;
                    const dx = other.x - targetBall.x;
                    const dy = other.y - targetBall.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);

                    if (dist < burstRadius) {
                        const forceRatio = Math.pow(1 - (dist / burstRadius), 0.6);
                        const liftHeight = 70 * forceRatio;
                        const sideShift = (dx >= 0 ? 1 : -1) * (35 * forceRatio);

                        other.vy = -10.5 * forceRatio;
                        other.vx = (dx >= 0 ? 1 : -1) * (2.8 * forceRatio);
                        other.rotSpeed = (dx >= 0 ? 1 : -1) * (4.0 * forceRatio);

                        const otherEl = items[oIdx];
                        if (otherEl) {
                            gsap.killTweensOf(otherEl);
                            gsap.to(other, {
                                y: other.y - liftHeight,
                                x: other.x + sideShift,
                                duration: 0.28,
                                ease: "power2.out"
                            });
                        }
                    }
                });

            } else if (currentMode === 4) {
                targetOrbitSpeed = 0.0001;
                item.classList.add('is-orbit-hovered');
            }
        });

        item.addEventListener('mouseleave', () => {
            if (currentMode === 0) {
                startAutoPlay();
                if (item.classList.contains('active')) {
                    const defaultScale = isExpanded ? 1.08 : 1.0;
                    gsap.to(item, {
                        y: 0,
                        scale: defaultScale,
                        duration: 0.35,
                        ease: "power2.out",
                        overwrite: "auto"
                    });
                }

            } else if (currentMode === 1 && cloudCards[index]) {
                cloudCards[index].isHovered = false;

            } else if (currentMode === 2 && balls[index]) {
                balls[index].isHovered = false;
                item.classList.remove('is-ball-hovered');
                balls[index].vy = -2.5;

            } else if (currentMode === 4) {
                targetOrbitSpeed = 0.0005;
                item.classList.remove('is-orbit-hovered');
            }
        });

        item.addEventListener('click', (e) => {
            if (currentMode === 0) {
                if (!item.classList.contains('active')) {
                    e.preventDefault();
                    let normalizedCurrent = ((selectedIndex % totalItems) + totalItems) % totalItems;
                    let targetIndex = items.indexOf(item);
                    let offset = targetIndex - normalizedCurrent;

                    if (offset > Math.floor(totalItems / 2)) offset -= totalItems;
                    else if (offset < -Math.floor(totalItems / 2)) offset += totalItems;

                    selectedIndex += offset;
                    updateLayout(true);
                    startAutoPlay();
                }
            }
        });
    });

    window.addEventListener('resize', () => {
        if (!isExpanded || currentMode === 0) {
            updateLayout(false);
        } else if (currentMode === 1) {
            initCloudPhysics();
        } else if (currentMode === 2) {
            initBallPhysics();
        } else if (currentMode === 3) {
            initFloatingJellyPhysics();
        }
    });

    updateLayout(false);
    startAutoPlay();

    if (!isExpanded && shakyChar) {
        gsap.set(shakyChar, {
            y: -500,
            opacity: 0,
            scaleY: 1.15,
            scaleX: 0.9
        });

        gsap.set([backdrop, scene3D], {
            transformOrigin: "center bottom"
        });

        const introTl = gsap.timeline({ delay: 0.1 });

        introTl.to(shakyChar, { 
            y: 0, 
            opacity: 1, 
            scaleY: 1, 
            scaleX: 1, 
            duration: 0.6, 
            ease: "power2.in" 
        })
        .to(shakyChar, {
            scaleY: 0.72,
            scaleX: 1.25,
            duration: 0.1,
            ease: "power1.out"
        }, "-=0.02")
        .to([backdrop, scene3D], {
            scaleY: 0.94,
            scaleX: 1.045,
            duration: 0.12,
            ease: "power2.out"
        }, "<")
        .to(shakyChar, {
            y: -95,
            scaleY: 1.12,
            scaleX: 0.92,
            duration: 0.32,
            ease: "power2.out"
        })
        .to([backdrop, scene3D], {
            scaleY: 1.025,
            scaleX: 0.985,
            duration: 0.3,
            ease: "power2.out"
        }, "<")
        .to(shakyChar, {
            y: 0,
            scaleY: 1,
            scaleX: 1,
            duration: 0.35,
            ease: "bounce.out"
        })
        .to([backdrop, scene3D], {
            scaleY: 1,
            scaleX: 1,
            duration: 0.45,
            ease: "elastic.out(1.2, 0.35)"
        }, "-=0.2");
    }
});