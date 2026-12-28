document.addEventListener('DOMContentLoaded', () => {
    const originalCards = document.querySelectorAll('.step-card, .pbox-card');
    const titleMain = document.querySelector('.title-main');
    const titleAside = document.querySelector('.title-aside');
    const planGrid = document.querySelector('.plan-grid');

    if (!originalCards.length || !planGrid) return;

    const cards = [];
    const sensors = [];

    // 1. 初始化結構包裹（確保 05 卡永遠占滿整行）
    originalCards.forEach((card, index) => {
        if (!card.getAttribute('data-step')) {
            card.setAttribute('data-step', String(index + 1).padStart(2, '0'));
        }

        const sensor = document.createElement('div');
        sensor.className = 'card-sensor-wrapper';
        if (card.classList.contains('pbox-card')) {
            sensor.style.gridColumn = '1 / -1';
        }

        card.parentNode.insertBefore(sensor, card);
        sensor.appendChild(card);
        cards.push(card);
        sensors.push(sensor);
    });

    // 2. 展開：柔軟彩帶波浪抖開慢鏡頭
    window.triggerPlanEntrance = () => {
        // A. 標題自然浮出鎖定
        if (titleMain && titleAside) {
            gsap.fromTo(titleMain,
                { y: 30, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.5, ease: "back.out(1.5)" }
            );
            gsap.fromTo(titleAside,
                { x: 40, opacity: 0 },
                { x: 0, opacity: 1, duration: 0.6, ease: "power2.out", delay: 0.1 }
            );
        }

        // B. 隱藏卡片內部文字與內容，避免形變時文字縮放抖動
        cards.forEach(card => {
            gsap.set(card.children, { opacity: 0, y: 8 });
        });

        // C. 彩帶慢鏡頭波形展開（逐張連鎖抖落）
        sensors.forEach((sensor, index) => {
            const card = cards[index];
            const delay = index * 0.09;

            const tl = gsap.timeline({ delay: delay });

            // 階段一：收攏捲曲初始態（壓扁、斜剪、仰角）
            gsap.set(sensor, {
                scaleY: 0.18,
                scaleX: 0.88,
                rotationX: 28,
                skewX: index % 2 === 0 ? -6 : 6, // 左右向外微幅弧度
                y: 30,
                opacity: 0.2
            });

            // 階段二：絲滑抖開波形（向上甩起 -> 展平過衝 -> 熨平）
            tl.to(sensor, {
                scaleY: 1.05,
                scaleX: 0.98,
                rotationX: -8,
                skewX: 0,
                y: -5,
                opacity: 1,
                duration: 0.5,
                ease: "power2.out"
            })
            // 階段三：如柔軟皮革吸震熨平歸位
            .to(sensor, {
                scaleY: 1,
                scaleX: 1,
                rotationX: 0,
                y: 0,
                duration: 0.35,
                ease: "power1.out",
                clearProps: "transform,opacity"
            });

            // 階段四：卡片表面曲面高光掠過（光線順勢由底往頂刷過）
            tl.fromTo(card,
                { '--mouse-percent-y': '100%' },
                { '--mouse-percent-y': '0%', duration: 0.6, ease: "power1.inOut" },
                0
            );

            // 階段五：卡片熨平瞬間，文字與內容優雅淡入，乾淨俐落
            tl.to(card.children, {
                opacity: 1,
                y: 0,
                duration: 0.3,
                stagger: 0.03,
                ease: "power2.out"
            }, "-=0.25");
        });
    };

    // 3. 收合重置
    window.resetPlanCards = () => {
        gsap.killTweensOf(sensors);
        gsap.killTweensOf(cards);
        sensors.forEach((sensor, i) => {
            gsap.set(sensor, { clearProps: "all" });
            gsap.set(cards[i], { clearProps: "all" });
            gsap.set(cards[i].children, { clearProps: "all" });
        });
        if (titleMain) gsap.set(titleMain, { clearProps: "all" });
        if (titleAside) gsap.set(titleAside, { clearProps: "all" });
    };

    // 4. 滑鼠 3D 懸浮傾角與流光反饋（完整手感）
    sensors.forEach((sensor, i) => {
        const card = cards[i];

        sensor.addEventListener('mousemove', (e) => {
            const rect = sensor.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            card.style.setProperty('--mouse-percent-x', `${(x / rect.width) * 100}%`);
            card.style.setProperty('--mouse-percent-y', `${(y / rect.height) * 100}%`);

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            gsap.to(card, {
                rotationX: ((y - centerY) / centerY) * -11,
                rotationY: ((x - centerX) / centerX) * 13,
                z: 28,
                duration: 0.2,
                ease: "power1.out",
                overwrite: "auto"
            });
        });

        sensor.addEventListener('mouseleave', () => {
            gsap.to(card, {
                rotationX: 0,
                rotationY: 0,
                z: 0,
                duration: 0.4,
                ease: "power2.out",
                overwrite: "auto"
            });
        });
    });
});

// ==========================================================================
// 360 度內凹環形星軌（Concave Orbit Rail）卡片拉開間距核心
// ==========================================================================
(() => {
    const cylinder = document.getElementById('orbitCylinder');
    const viewport = document.getElementById('orbitViewport');
    if (!cylinder || !viewport) return;

    const cards = cylinder.querySelectorAll('.orbit-card');
    const total = cards.length;
    const angleStep = 360 / total; // 24 張卡片，每張 15 度

    // 【核心關鍵】：卡片寬度 450px，加上 80px 的空隙 (gap)
    // 圓環半徑必須推到 2030px，圓周拉長後卡片之間自然會產生 80px 的黑縫隙！
    const cardWidth = 450;
    const gap = 80; 
    const radius = Math.round(((cardWidth + gap) / 2) / Math.tan(Math.PI / total)); // 約 2030px

    // 1. 初始化 24 張卡片：卡面朝向內側 (rotateY 180deg) 形成內凹環
    cards.forEach((card, i) => {
        const theta = i * angleStep;
        card.style.transform = `rotateY(${theta}deg) translateZ(${radius}px) rotateY(180deg)`;
    });

    let currentRotation = 0;
    let targetRotation = 0;
    let isDragging = false;
    let startX = 0;
    let startRotation = 0;
    const autoSpeed = 0.035;

    // 2. 逐幀渲染：相機推進至正面特寫焦點，卡片保持大尺寸且兩側拉開
    function renderOrbit() {
        if (!isDragging) {
            targetRotation += autoSpeed;
        }

        currentRotation += (targetRotation - currentRotation) * 0.06;
        
        // 攝影機距離鎖定在離正面卡片 580px 處，保持 450px 大特寫
        cylinder.style.transform = `translateZ(-${radius - 580}px) rotateY(${currentRotation}deg)`;

        requestAnimationFrame(renderOrbit);
    }
    requestAnimationFrame(renderOrbit);

    // 3. 拖曳
    viewport.addEventListener('mousedown', (e) => {
        isDragging = true;
        startX = e.clientX;
        startRotation = targetRotation;
    });

    window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const deltaX = e.clientX - startX;
        targetRotation = startRotation + deltaX * 0.16;
    });

    window.addEventListener('mouseup', () => {
        isDragging = false;
    });

    // 4. 滾輪
    viewport.addEventListener('wheel', (e) => {
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
            e.preventDefault();
            targetRotation -= e.deltaX * 0.12;
        }
    }, { passive: false });
})();