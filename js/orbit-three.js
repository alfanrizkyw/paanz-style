document.addEventListener('DOMContentLoaded', () => {
    // 📱 手機端：將最外層的 SHAKY 公仔移動到滾動軌道的最頂部（不再穿透在卡片背後！）
    if (window.innerWidth <= 600 || window.matchMedia('(max-width: 600px)').matches) {
        document.body.classList.add('is-expanded');
        const rack = document.querySelector('.roadmap-scroll-rack');
        const shakyChar = document.querySelector('.shaky-character-wrapper');
        if (rack && shakyChar) {
            rack.prepend(shakyChar); // 移到第一區塊最頂端
        }
        // 徹底刪除電腦版多餘選單與背板
        document.querySelectorAll('.nav-links, #main-top-header, .stage-backdrop, .expand-trigger-btn, .collapse-hint').forEach(el => el.remove());
    }

    const container = document.getElementById('three-orbit-container');
    const captionEl = document.getElementById('orbit-active-caption');
    if (!container) return;
    if (captionEl) captionEl.style.display = 'none';

    // 1. 24 款公仔資料
    const items = [
        { img: '/myimg/displayOnly/toy_01.jpg', title: 'Vinyl Figure' },
        { img: '/myimg/displayOnly/toy_02.jpg', title: 'Vinyl Figure' },
        { img: '/myimg/displayOnly/toy_03.jpg', title: 'Vinyl Figure' },
        { img: '/myimg/displayOnly/toy_04.jpg', title: 'Amusement Park' },
        { img: '/myimg/displayOnly/toy_05.jpg', title: 'Infinity Case' },
        { img: '/myimg/displayOnly/toy_06.jpg', title: 'Claw Machine' },
        { img: '/myimg/displayOnly/toy_07.jpg', title: 'Parts Board' },
        { img: '/myimg/displayOnly/toy_08.jpg', title: 'Crystal Orb' },
        { img: '/myimg/displayOnly/toy_23.jpg', title: 'Ceramic Lamp' },
        { img: '/myimg/displayOnly/toy_11.jpg', title: 'Touch Lamp' },
        { img: '/myimg/displayOnly/toy_10.jpg', title: 'Plushie' },
        { img: '/myimg/displayOnly/toy_10_2.jpg', title: 'Plushie' },
        { img: '/myimg/displayOnly/toy_10_3.jpg', title: 'Plushie' },
        { img: '/myimg/displayOnly/toy_12.jpg', title: 'Ceramic Vase' },
        { img: '/myimg/displayOnly/toy_13.jpg', title: 'Art Toy' },
        { img: '/myimg/displayOnly/toy_14.jpg', title: 'Art Toy' },
        { img: '/myimg/displayOnly/toy_15.jpg', title: 'Art Toy' },
        { img: '/myimg/displayOnly/toy_16.jpg', title: 'Art Toy' },
        { img: '/myimg/displayOnly/toy_17.jpg', title: 'Art Toy' },
        { img: '/myimg/displayOnly/toy_18.jpg', title: 'Lucky Toy' },
        { img: '/myimg/displayOnly/toy_19.jpg', title: 'Lucky Toy' },
        { img: '/myimg/displayOnly/toy_20.jpg', title: 'Itabag Set' },
        { img: '/myimg/displayOnly/toy_21.jpg', title: 'Itabag Set' },
        { img: '/myimg/displayOnly/toy_22.jpg', title: 'Itabag Set' }
    ];

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || 750;

    // 2. Three.js 場景與相機
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(26, width / height, 10, 8000);
    camera.position.set(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // 精準圓角幾何體 (600px x 600px, 圓角 44px)
    function createRoundedRectShape(w, h, r) {
        const shape = new THREE.Shape();
        const x = -w / 2, y = -h / 2;
        shape.moveTo(x + r, y);
        shape.lineTo(x + w - r, y);
        shape.quadraticCurveTo(x + w, y, x + w, y + r);
        shape.lineTo(x + w, y + h - r);
        shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        shape.lineTo(x + r, y + h);
        shape.quadraticCurveTo(x, y + h, x, y + h - r);
        shape.lineTo(x, y + r);
        shape.quadraticCurveTo(x, y, x + r, y);
        return shape;
    }

    const cardWidth = 600;
    const cardHeight = 600;
    const shape = createRoundedRectShape(cardWidth, cardHeight, 44);
    const geometry = new THREE.ShapeGeometry(shape, 40);

    const pos = geometry.attributes.position;
    const uvs = [];
    for (let i = 0; i < pos.count; i++) {
        const u = (pos.getX(i) + cardWidth / 2) / cardWidth;
        const v = (pos.getY(i) + cardHeight / 2) / cardHeight;
        uvs.push(u, v);
    }
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));

    // 【核心微調】：抽掉約 50% 的壓克力微邊框（頂部 0.75，漫射 0.50，線寬 2.4px）
    function createAcrylicRimTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 1024;
        canvas.height = 1024;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, 1024, 1024);

        const w = 1024, h = 1024;
        const r = 75;
        const pad = 4;
        const x = pad, y = pad, cw = w - pad * 2, ch = h - pad * 2;

        function drawPath() {
            ctx.beginPath();
            ctx.moveTo(x + r, y);
            ctx.lineTo(x + cw - r, y);
            ctx.quadraticCurveTo(x + cw, y, x + cw, y + r);
            ctx.lineTo(x + cw, y + ch - r);
            ctx.quadraticCurveTo(x + cw, y + ch, x + cw - r, y + ch);
            ctx.lineTo(x + r, y + ch);
            ctx.quadraticCurveTo(x, y + ch, x, y + ch - r);
            ctx.lineTo(x, y + r);
            ctx.quadraticCurveTo(x, y, x + r, y);
            ctx.closePath();
        }

        // 第 1 層：適度環境微光（強度 0.50）
        ctx.save();
        ctx.shadowColor = 'rgba(255, 255, 255, 0.50)';
        ctx.shadowBlur = 10;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
        ctx.lineWidth = 2.8;
        drawPath();
        ctx.stroke();
        ctx.restore();

        // 第 2 層：迎光折射切線（頂部迎光 0.75，兩側 0.42，底部 0.10 自然收斂）
        const grad = ctx.createLinearGradient(0, 0, 0, 1024);
        grad.addColorStop(0.0, 'rgba(255, 255, 255, 0.75)');
        grad.addColorStop(0.25, 'rgba(255, 255, 255, 0.42)');
        grad.addColorStop(0.7, 'rgba(255, 255, 255, 0.20)');
        grad.addColorStop(1.0, 'rgba(255, 255, 255, 0.08)');

        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.4;
        drawPath();
        ctx.stroke();

        const tex = new THREE.CanvasTexture(canvas);
        tex.generateMipmaps = true;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        return tex;
    }

    const rimTexture = createAcrylicRimTexture();

    // 物理級離屏羽化陰影貼圖
    function createPureDropShadowTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, 512, 512);

        const w = 420, h = 420, r = 32;
        const x = (512 - w) / 2;
        const y = (512 - h) / 2;
        const shift = 2000;

        function drawShape(c, px, py, pw, ph, pr) {
            c.beginPath();
            c.moveTo(px + pr, py);
            c.lineTo(px + pw - pr, py);
            c.quadraticCurveTo(px + pw, py, px + pw, py + pr);
            c.lineTo(px + pw, py + ph - pr);
            c.quadraticCurveTo(px + pw, py + ph, px + pw - pr, py + ph);
            c.lineTo(px + pr, py + ph);
            c.quadraticCurveTo(px, py + ph, px, py + ph - pr);
            c.lineTo(px, py + pr);
            c.quadraticCurveTo(px, py, px + pr, py);
            ctx.closePath();
        }

        // 大半徑柔影
        ctx.save();
        ctx.shadowColor = 'rgba(15, 12, 18, 0.22)';
        ctx.shadowBlur = 46;
        ctx.shadowOffsetX = shift;
        ctx.shadowOffsetY = shift + 24;
        ctx.fillStyle = '#000000';
        drawShape(ctx, x - shift, y - shift, w, h, r);
        ctx.fill();
        ctx.restore();

        // 近身緊緻影
        ctx.save();
        ctx.shadowColor = 'rgba(15, 12, 18, 0.32)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetX = shift;
        ctx.shadowOffsetY = shift + 12;
        ctx.fillStyle = '#000000';
        drawShape(ctx, x - shift, y - shift, w, h, r);
        ctx.fill();
        ctx.restore();

        const tex = new THREE.CanvasTexture(canvas);
        tex.minFilter = THREE.LinearFilter;
        return tex;
    }

    const shadowTexture = createPureDropShadowTexture();
    const shadowGeometry = new THREE.PlaneGeometry(730, 730);

    // 品名文字貼圖
    function createTextTexture(text) {
        const canvas = document.createElement('canvas');
        canvas.width = 1024;
        canvas.height = 200;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, 1024, 200);
        
        ctx.font = '900 86px "Comfortaa", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        ctx.shadowColor = 'rgba(0, 0, 0, 0.38)';
        ctx.shadowOffsetY = 4;
        ctx.shadowBlur = 12;
        ctx.fillStyle = '#ffffff';
        ctx.fillText(text, canvas.width / 2, canvas.height / 2);

        const tex = new THREE.CanvasTexture(canvas);
        tex.minFilter = THREE.LinearFilter;
        return tex;
    }

    const labelGeometry = new THREE.PlaneGeometry(680, 130);

    // 3. 360 度環形軌道母體
    const orbitGroup = new THREE.Group();
    scene.add(orbitGroup);

    const textureLoader = new THREE.TextureLoader();
    const total = items.length;
    const angleStep = (Math.PI * 2) / total;
    const radius = 2800;

    const cardHolders = [];

    items.forEach((item, i) => {
        const cardHolder = new THREE.Group();

        // 1. 純羽化立體浮空影
        const shadowMat = new THREE.MeshBasicMaterial({ 
            map: shadowTexture, 
            transparent: true, 
            opacity: 1.0,
            depthWrite: false,
            depthTest: false
        });
        const shadowMesh = new THREE.Mesh(shadowGeometry, shadowMat);
        shadowMesh.position.set(0, -6, -2);
        shadowMesh.renderOrder = 1;
        cardHolder.add(shadowMesh);

        // 2. 主圖網格
        const imgObj = new Image();
        imgObj.crossOrigin = 'anonymous';
        imgObj.src = item.img;

        const texture = textureLoader.load(item.img);
        texture.generateMipmaps = true;
        texture.minFilter = THREE.LinearMipmapLinearFilter;
        const material = new THREE.MeshBasicMaterial({ 
            map: texture, 
            side: THREE.DoubleSide, 
            transparent: true, 
            opacity: 1.0,
            depthWrite: false
        });
        const imgMesh = new THREE.Mesh(geometry, material);
        imgMesh.position.set(0, 0, 0);
        imgMesh.renderOrder = 2;
        cardHolder.add(imgMesh);

        // 3. 壓克力迎光亮邊框
        const borderMaterial = new THREE.MeshBasicMaterial({
            map: rimTexture,
            transparent: true,
            opacity: 1.0,
            depthWrite: false,
            depthTest: false
        });
        const borderMesh = new THREE.Mesh(geometry, borderMaterial);
        borderMesh.position.set(0, 0, 1);
        borderMesh.renderOrder = 3;
        cardHolder.add(borderMesh);

        // 4. 文字標籤
        const labelTexture = createTextTexture(item.title);
        const labelMaterial = new THREE.MeshBasicMaterial({ 
            map: labelTexture, 
            transparent: true, 
            side: THREE.DoubleSide,
            depthWrite: false,
            depthTest: false
        });
        const labelMesh = new THREE.Mesh(labelGeometry, labelMaterial);
        labelMesh.position.y = -(cardHeight / 2 + 65);
        labelMesh.renderOrder = 4;
        cardHolder.add(labelMesh);

        const theta = i * angleStep;
        cardHolder.position.x = Math.sin(theta) * radius;
        cardHolder.position.z = Math.cos(theta) * radius;
        cardHolder.rotation.y = theta + Math.PI;

        cardHolder.userData = { 
            imgMesh, 
            borderMesh,
            shadowMesh,
            imgObj, 
            title: item.title,
            isBursting: false,
            particleOpacity: 1.0,
            cachedPixels: null
        };

        function extractPixels() {
            if (cardHolder.userData.cachedPixels) return;
            try {
                const sampleSize = 48;
                const off = document.createElement('canvas');
                off.width = sampleSize;
                off.height = sampleSize;
                const oCtx = off.getContext('2d', { willReadFrequently: true });
                oCtx.drawImage(imgObj, 0, 0, sampleSize, sampleSize);
                const imgData = oCtx.getImageData(0, 0, sampleSize, sampleSize).data;

                const pixels = [];
                for (let y = 0; y < sampleSize; y++) {
                    for (let x = 0; x < sampleSize; x++) {
                        const idx = (y * sampleSize + x) * 4;
                        const a = imgData[idx + 3];
                        if (a > 30) {
                            pixels.push({
                                relX: (x - sampleSize / 2) / sampleSize,
                                relY: (y - sampleSize / 2) / sampleSize,
                                r: imgData[idx],
                                g: imgData[idx + 1],
                                b: imgData[idx + 2],
                                alpha: a / 255
                            });
                        }
                    }
                }
                cardHolder.userData.cachedPixels = pixels;
            } catch (err) {}
        }

        if (imgObj.complete && imgObj.naturalWidth > 0) {
            extractPixels();
        } else {
            imgObj.onload = extractPixels;
        }

        orbitGroup.add(cardHolder);
        cardHolders.push(cardHolder);
    });

    // 原本是：orbitGroup.position.z = -(radius - 280);
    // 📱 手機端軌道往前推 900px，公仔立刻等比放大且清晰
    const isMobile = window.innerWidth <= 600;
    orbitGroup.position.z = -(radius - 280) + (isMobile ? 1750 : 0);
    orbitGroup.position.y = isMobile ? 25 : 50;

    // 4. 全屏 2D 油畫粒子畫布
    let pCanvas = container.querySelector('.global-particle-canvas');
    if (!pCanvas) {
        pCanvas = document.createElement('canvas');
        pCanvas.className = 'global-particle-canvas';
        pCanvas.style.position = 'absolute';
        pCanvas.style.top = '0';
        pCanvas.style.left = '0';
        pCanvas.style.width = '100%';
        pCanvas.style.height = '100%';
        pCanvas.style.pointerEvents = 'none';
        pCanvas.style.zIndex = '30';
        container.appendChild(pCanvas);
    }
    const pCtx = pCanvas.getContext('2d');

    function resizeParticleCanvas() {
        pCanvas.width = container.clientWidth;
        pCanvas.height = container.clientHeight;
    }
    resizeParticleCanvas();

    let activeParticles = [];
    let mouseX = -9999, mouseY = -9999;
    let lastMouseX = -9999, lastMouseY = -9999;
    let mouseVx = 0, mouseVy = 0;
    let mouseSpeed = 0;
    let currentActiveHolder = null;

    // 5. 柔和收回卡片安全閥
    function safelyRestoreCard(cardHolder) {
        if (!cardHolder || !cardHolder.userData.isBursting) return;
        gsap.killTweensOf(cardHolder.userData.imgMesh.material);
        gsap.killTweensOf(cardHolder.userData.borderMesh.material);
        gsap.killTweensOf(cardHolder.userData.shadowMesh.material);
        gsap.killTweensOf(cardHolder.userData);

        gsap.to(cardHolder.userData, {
            particleOpacity: 0.0,
            duration: 0.35,
            ease: "power2.out"
        });

        gsap.to(cardHolder.userData.imgMesh.material, {
            opacity: 1.0,
            duration: 0.45,
            ease: "power2.out",
            onComplete: () => {
                cardHolder.userData.isBursting = false;
                activeParticles = activeParticles.filter(p => p.cardHolder !== cardHolder);
            }
        });

        gsap.to(cardHolder.userData.borderMesh.material, {
            opacity: 1.0,
            duration: 0.45,
            ease: "power2.out"
        });

        gsap.to(cardHolder.userData.shadowMesh.material, {
            opacity: 1.0,
            duration: 0.45,
            ease: "power2.out"
        });
    }

    // 6. 爆散激發
    function triggerCardBurst(cardHolder, centerScreenPos, exactScreenSize) {
        // 📱 手機端關閉爆炸效果，保持原本公仔常駐顯示，提升滑動流暢度！
        if (window.innerWidth <= 600 || window.matchMedia('(max-width: 600px)').matches) {
            return;
        }

        // 🔴【核心防護】：cardHolder 不存在、或 userData 沒有 pixels、或為 null 時立即退出！
        if (!cardHolder || !cardHolder.userData) return;
        const pixels = cardHolder.userData.cachedPixels;
        if (!pixels || !Array.isArray(pixels) || pixels.length === 0) {
            return;
        }

        cardHolder.userData.isBursting = true;
        cardHolder.userData.particleOpacity = 1.0;

        gsap.killTweensOf(cardHolder.userData.imgMesh.material);
        gsap.killTweensOf(cardHolder.userData.borderMesh.material);
        gsap.killTweensOf(cardHolder.userData.shadowMesh.material);
        gsap.killTweensOf(cardHolder.userData);

        cardHolder.userData.imgMesh.material.opacity = 0.0;
        cardHolder.userData.borderMesh.material.opacity = 0.0;
        cardHolder.userData.shadowMesh.material.opacity = 0.0;

        activeParticles = activeParticles.filter(p => p.cardHolder !== cardHolder);

        const localMouseX = mouseX - centerScreenPos.x;
        const localMouseY = mouseY - centerScreenPos.y;

        for (let i = 0; i < pixels.length; i++) {
            const p = pixels[i];
            const localX = p.relX * exactScreenSize;
            const localY = p.relY * exactScreenSize;

            const dx = localX - localMouseX;
            const dy = localY - localMouseY;
            const distFromMouse = Math.hypot(dx, dy);

            const burstAngle = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.8;
            const proximity = Math.max(0, 1 - distFromMouse / 320);
            const initialForce = (proximity * 32) + (Math.random() * 14 + 8) + (mouseSpeed * 0.3);

            activeParticles.push({
                cardHolder: cardHolder,
                localOffsetX: localX,
                localOffsetY: localY,
                curOffsetX: localX,
                curOffsetY: localY,
                vx: Math.cos(burstAngle) * initialForce,
                vy: Math.sin(burstAngle) * initialForce,
                r: p.r,
                g: p.g,
                b: p.b,
                alpha: p.alpha,
                size: 2.5 + Math.random() * 0.9,
                friction: 0.89
            });
        }

        // 微粒空中游蕩後淡出
        gsap.to(cardHolder.userData, {
            particleOpacity: 0.0,
            duration: 1.1,
            delay: 0.9,
            ease: "power2.inOut"
        });

        // 底圖、微光邊、浮空影同步顯影
        gsap.to(cardHolder.userData.imgMesh.material, {
            opacity: 1.0,
            duration: 1.2,
            delay: 1.3,
            ease: "power2.out",
            onComplete: () => {
                cardHolder.userData.isBursting = false;
                if (currentActiveHolder !== cardHolder) {
                    activeParticles = activeParticles.filter(p => p.cardHolder !== cardHolder);
                }
            }
        });

        gsap.to(cardHolder.userData.borderMesh.material, {
            opacity: 1.0,
            duration: 1.2,
            delay: 1.3,
            ease: "power2.out"
        });

        gsap.to(cardHolder.userData.shadowMesh.material, {
            opacity: 1.0,
            duration: 1.2,
            delay: 1.3,
            ease: "power2.out"
        });
    }

    // 7. 游標與射線偵測
    const raycaster = new THREE.Raycaster();
    const mouseNorm = new THREE.Vector2(-9999, -9999);

    container.addEventListener('mousemove', (e) => {
        const rect = container.getBoundingClientRect();
        const clientX = e.clientX - rect.left;
        const clientY = e.clientY - rect.top;

        mouseNorm.x = (clientX / rect.width) * 2 - 1;
        mouseNorm.y = -(clientY / rect.height) * 2 + 1;

        mouseVx = clientX - lastMouseX;
        mouseVy = clientY - lastMouseY;
        mouseSpeed = Math.hypot(mouseVx, mouseVy);
        lastMouseX = clientX;
        lastMouseY = clientY;
        mouseX = clientX;
        mouseY = clientY;
    });

    container.addEventListener('mouseleave', () => {
        mouseNorm.x = -9999;
        mouseNorm.y = -9999;
        mouseX = -9999;
        mouseY = -9999;
        if (currentActiveHolder) {
            safelyRestoreCard(currentActiveHolder);
            currentActiveHolder = null;
        }
    });

    // 8. 3D 自轉與拖曳
    let currentRotation = 0;
    let targetRotation = 0;
    let isDragging = false;
    let startX = 0;
    let startRotation = 0;
    const autoSpeed = 0.00035;

    // 長按持續滑動接口
    let buttonSpinSpeed = 0;

    window.startOrbitHold = function(direction) {
        const cruiseSpeed = 0.007; 
        buttonSpinSpeed = (direction === 'next') ? -cruiseSpeed : cruiseSpeed;
    };

    window.stopOrbitHold = function() {
        buttonSpinSpeed = 0;
    };

    // 滑鼠手勢拖曳核心
    container.addEventListener('mousedown', (e) => {
        // 排除點擊在下方左右切換按鈕的情況
        if (e.target.closest('#btnOrbitLeft') || e.target.closest('#btnOrbitRight')) return;
        isDragging = true;
        container.style.cursor = 'grabbing';
        startX = e.clientX;
        startRotation = targetRotation;
    });

    window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const deltaX = e.clientX - startX;
        targetRotation = startRotation + deltaX * 0.0015;
    });

    window.addEventListener('mouseup', () => {
        if (isDragging) {
            isDragging = false;
            container.style.cursor = 'grab';
        }
    });

// 觸控螢幕拖曳支援（相容手機垂直滑動）
    let startY = 0;
    let isHorizontalGesture = null;

    container.addEventListener('touchstart', (e) => {
        if (e.target.closest('#btnOrbitLeft') || e.target.closest('#btnOrbitRight')) return;
        isDragging = true;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        startRotation = targetRotation;
        isHorizontalGesture = null;
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
        if (!isDragging) return;
        
        const deltaX = e.touches[0].clientX - startX;
        const deltaY = e.touches[0].clientY - startY;

        // 手指移動超過 8px 時，判斷是想「旋轉公仔」還是「滑動網頁」
        if (isHorizontalGesture === null) {
            if (Math.abs(deltaX) > 8 || Math.abs(deltaY) > 8) {
                isHorizontalGesture = Math.abs(deltaX) > Math.abs(deltaY);
            }
        }

        // 如果是上下滑動，直接停止 3D 拖曳，交還給瀏覽器順暢捲動！
        if (isHorizontalGesture === false) {
            isDragging = false;
            return;
        }

        if (isHorizontalGesture === true) {
            targetRotation = startRotation + deltaX * 0.0015;
        }
    }, { passive: true });

    window.addEventListener('touchend', () => {
        isDragging = false;
        isHorizontalGesture = null;
    });

    // 9. 核心渲染迴圈
    const tempVec = new THREE.Vector3();
    const cornerVec = new THREE.Vector3();

    function animate() {
        requestAnimationFrame(animate);

        // 1. 長按按鈕推動
        if (buttonSpinSpeed !== 0) {
            targetRotation += buttonSpinSpeed;
        } 
        // 2. 閒置慢速自轉（僅在既沒拖曳、也沒按按鈕時啟動）
        else if (!isDragging) {
            targetRotation += autoSpeed;
        }

        // 3. 鏡頭角度平滑插值跟隨
        currentRotation += (targetRotation - currentRotation) * 0.05;
        orbitGroup.rotation.y = currentRotation;

        mouseVx *= 0.88;
        mouseVy *= 0.88;
        mouseSpeed *= 0.88;

// 📱 電腦版才執行游標射線偵測與爆炸激發；手機版直接跳過，大幅提升滑動流暢度！
        if (window.innerWidth > 600) {
            raycaster.setFromCamera(mouseNorm, camera);
            const meshes = cardHolders.map(h => h.userData.imgMesh);
            const intersects = raycaster.intersectObjects(meshes);

            if (intersects.length > 0) {
                const hitHolder = intersects[0].object.parent;

                if (!hitHolder || !hitHolder.userData || !hitHolder.userData.cachedPixels) return;

                if (currentActiveHolder !== hitHolder) {
                    if (currentActiveHolder) {
                        safelyRestoreCard(currentActiveHolder);
                    }

                    currentActiveHolder = hitHolder;

                    hitHolder.getWorldPosition(tempVec);
                    tempVec.project(camera);
                    const scrX = (tempVec.x * 0.5 + 0.5) * container.clientWidth;
                    const scrY = (-(tempVec.y * 0.5) + 0.5) * container.clientHeight;

                    cornerVec.set(cardWidth / 2, 0, 0);
                    hitHolder.localToWorld(cornerVec);
                    cornerVec.project(camera);
                    const cornerX = (cornerVec.x * 0.5 + 0.5) * container.clientWidth;
                    const exactScreenSize = Math.abs(cornerX - scrX) * 2;

                    triggerCardBurst(hitHolder, { x: scrX, y: scrY }, exactScreenSize);
                }
            } else {
                if (currentActiveHolder) {
                    safelyRestoreCard(currentActiveHolder);
                    currentActiveHolder = null;
                }
            }
        }

        pCtx.clearRect(0, 0, pCanvas.width, pCanvas.height);

        for (let i = 0; i < activeParticles.length; i++) {
            const p = activeParticles[i];

            p.vx *= p.friction;
            p.vy *= p.friction;
            p.curOffsetX += p.vx;
            p.curOffsetY += p.vy;

            const diffX = p.curOffsetX - p.localOffsetX;
            const diffY = p.curOffsetY - p.localOffsetY;
            const shift = Math.hypot(diffX, diffY);
            const MAX_BURST_SHIFT = 218;

            if (shift > MAX_BURST_SHIFT) {
                p.curOffsetX = p.localOffsetX + (diffX / shift) * MAX_BURST_SHIFT;
                p.curOffsetY = p.localOffsetY + (diffY / shift) * MAX_BURST_SHIFT;
                p.vx *= 0.4;
                p.vy *= 0.4;
            }

            const pullSpeed = 0.014;
            p.curOffsetX += (p.localOffsetX - p.curOffsetX) * pullSpeed;
            p.curOffsetY += (p.localOffsetY - p.curOffsetY) * pullSpeed;
        }

        for (let i = 0; i < activeParticles.length; i++) {
            const p = activeParticles[i];
            const fadeFactor = p.cardHolder.userData.particleOpacity !== undefined ? p.cardHolder.userData.particleOpacity : 1.0;
            const finalAlpha = p.alpha * fadeFactor;

            if (finalAlpha > 0.01) {
                p.cardHolder.getWorldPosition(tempVec);
                tempVec.project(camera);
                const curScrX = (tempVec.x * 0.5 + 0.5) * container.clientWidth;
                const curScrY = (-(tempVec.y * 0.5) + 0.5) * container.clientHeight;

                pCtx.fillStyle = `rgba(${p.r},${p.g},${p.b},${finalAlpha})`;
                pCtx.beginPath();
                pCtx.arc(curScrX + p.curOffsetX, curScrY + p.curOffsetY, p.size, 0, Math.PI * 2);
                pCtx.fill();
            }
        }

        // 全域守護
        cardHolders.forEach(holder => {
            if (holder !== currentActiveHolder && !holder.userData.isBursting) {
                if (holder.userData.imgMesh.material.opacity < 1.0) holder.userData.imgMesh.material.opacity = 1.0;
                if (holder.userData.borderMesh.material.opacity < 1.0) holder.userData.borderMesh.material.opacity = 1.0;
                if (holder.userData.shadowMesh.material.opacity < 1.0) holder.userData.shadowMesh.material.opacity = 1.0;
            }
        });

        renderer.render(scene, camera);
    }
    animate();

   window.addEventListener('resize', () => {
        width = container.clientWidth || window.innerWidth;
        height = container.clientHeight || 750;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);

        const mobile = window.innerWidth <= 600;
        orbitGroup.position.z = -(radius - 280) + (mobile ? 1750 : 0);
        orbitGroup.position.y = mobile ? 25 : 50;

        resizeParticleCanvas();
    });

// =========================================================================
    // 7. 滾輪視差、Smart Header 與 2->3「Sticky 頂部死鎖 + 2秒電影級塌縮」
    // =========================================================================
    const scrollRack = document.querySelector('.roadmap-scroll-rack');
    const section1 = document.querySelector('.roadmap-scroll-rack > .roadmap-block:not(#section-display)'); 
    const section2 = document.getElementById('section-display');
    const section3 = document.getElementById('section-executor');
    const executorPanel = section3 ? section3.querySelector('.executor-stage-panel') : null;
    const navLinks = document.querySelector('.nav-links');
    const siteHeader = document.querySelector('header');
    const hamburgerBtn = document.querySelector('.menu-btn') || 
                         document.querySelector('.hamburger') || 
                         document.querySelector('.menu-toggle') || 
                         document.querySelector('[class*="menu"]') ||
                         document.querySelector('fa-bars')?.parentElement;

    const titleWrap = section2 ? section2.querySelector('.display-title-wrap') : null;
    const arrowsWrap = section2 ? section2.querySelector('.orbit-nav-arrows') : null;
    const hugeBgTitle = section2 ? section2.querySelector('.display-huge-bg-title') : null;

    let isWarping = false;
    let hasWarpCompleted = false;

    // 核心：2 秒連鎖電影級塌縮（背景提前塌縮）
    function runCinematicWarpSequence() {
        // 📱 手機端絕對禁止執行電影級塌縮動畫，避免第二區 3D 圖縮小消失！
        if (window.innerWidth <= 600 || window.matchMedia('(max-width: 600px)').matches) return;

        if (isWarping || hasWarpCompleted) return;
        isWarping = true;

        const tl = gsap.timeline({
            onComplete: () => {
                hasWarpCompleted = true;
                isWarping = false;
            }
        });

        // 1. 3D 展台極速旋轉拉深吸入（0.85s）
        tl.to(orbitGroup.scale, { x: 0.02, y: 0.02, z: 0.02, duration: 0.85, ease: "power2.in" }, 0)
          .to(orbitGroup.position, { z: -(2800 - 280) - 4200, duration: 0.85, ease: "power2.in" }, 0)
          .to(orbitGroup.rotation, { y: currentRotation + Math.PI * 1.25, duration: 0.85, ease: "power2.in" }, 0)
          .to(container, { opacity: 0, duration: 0.55, ease: "power1.out" }, 0.25);

        // 2. 上下標題與按鈕原位縮小淡出（0.65s）
        if (titleWrap) tl.to(titleWrap, { scale: 0.02, opacity: 0, duration: 0.65, ease: "power2.inOut" }, 0.3);
        if (hugeBgTitle) tl.to(hugeBgTitle, { scale: 0.02, opacity: 0, duration: 0.65, ease: "power2.inOut" }, 0.3);
        if (arrowsWrap) tl.to(arrowsWrap, { scale: 0.02, opacity: 0, duration: 0.65, ease: "power2.inOut" }, 0.3);

        // 3. 背景於 0.45s 提前塌縮，與文字完全咬合
        if (section2) {
            tl.to(section2, {
                scale: 0.01,
                opacity: 0,
                borderRadius: "320px",
                duration: 0.7,
                ease: "power2.inOut"
            }, 0.45);
        }

        // 4. 精準滾動對齊：校正垂直視窗中心差值
        tl.add(() => {
            if (section3 && executorPanel) {
                // 取得面板在當前視窗中的位置
                const rect = executorPanel.getBoundingClientRect();
                const currentCenter = rect.top + rect.height / 2;
                const windowCenter = window.innerHeight / 2;
                // 計算需要補足的垂直像素差距
                const deltaY = currentCenter - windowCenter;
                
                // 進行精準補償滾動，100% 垂直絕對置中！
                gsap.to(scrollRack, {
                    scrollTop: scrollRack.scrollTop + deltaY,
                    duration: 0.75,
                    ease: "power2.out"
                });
            }
        }, 0.85);

        // 5. 第三區名片進場（順滑下壓彈起 + 2.2 秒從容慢速流光 ➔ 最終純白）
        if (executorPanel) {
            const wrapEl = executorPanel.querySelector('.executor-name-wrap');
            const lightBeam = executorPanel.querySelector('#svg-light-beam');
            const whiteWipe = executorPanel.querySelector('#svg-white-wipe');
            const descEl = executorPanel.querySelector('.executor-desc');

            // 初始狀態：白色完全藏在最外面（-650px），光束藏在（-240px）
            if (wrapEl) {
                gsap.killTweensOf(wrapEl);
                gsap.set(wrapEl, { scaleX: 1, scaleY: 1, y: 0 });
            }
            if (lightBeam) {
                gsap.killTweensOf(lightBeam);
                gsap.set(lightBeam, { attr: { transform: "translate(-240, 0)" } });
            }
            if (whiteWipe) {
                gsap.killTweensOf(whiteWipe);
                gsap.set(whiteWipe, { attr: { x: -650 } });
            }
            if (descEl) {
                descEl.classList.remove('is-lit');
            }

            tl.fromTo(executorPanel, 
                { scale: 0.1, opacity: 0 },
                { 
                    scale: 1, 
                    opacity: 1, 
                    duration: 0.9, 
                    ease: "back.out(1.2)",
                    onComplete: () => {
                        gsap.set(executorPanel, { clearProps: "transform" });

                        // 🔴 改為全域搜尋 footer，確保 100% 抓得到元素
                        const footerEl = (section3 ? section3.querySelector('footer, .executor-footer') : null) || document.querySelector('footer, .site-footer');
                        if (footerEl) {
                            gsap.fromTo(footerEl,
                                { opacity: 0, y: 10 },
                                { opacity: 0.65, y: 0, duration: 0.7, delay: 0.25, ease: "power2.out" }
                            );
                        }

                        // （下方原有的 wrapEl 回彈與流光動畫保持不變）
                        if (wrapEl) {
                            gsap.timeline()
                                .to(wrapEl, { scaleY: 0.82, scaleX: 1.04, duration: 0.25, ease: "power2.in" })
                                .to(wrapEl, { scaleY: 1.08, scaleX: 0.97, duration: 0.4, ease: "power2.out" })
                                .to(wrapEl, { scaleY: 1, scaleX: 1, duration: 0.7, ease: "elastic.out(1.1, 0.45)" });
                        }

                        const beamTl = gsap.timeline({ delay: 0.3 });
                        beamTl.to(lightBeam, { attr: { transform: "translate(620, 0)" }, duration: 2.2, ease: "power2.inOut" }, 0);
                        beamTl.to(whiteWipe, { attr: { x: 0 }, duration: 2.2, ease: "power2.inOut" }, 0);

                        if (descEl) {
                            setTimeout(() => { descEl.classList.add('is-lit'); }, 1100);
                        }
                    }
                }, 
                1.05
            );
        }
    }

    // 回滾復位
    // 往上滾回第二區還原（精確回到第二區頂端，絕不剩半截）
    function restoreToSection2() {
        if (!hasWarpCompleted || isWarping) return;
        isWarping = true;

        if (executorPanel) {
            const wrapEl = executorPanel.querySelector('.executor-name-wrap');
            const lightBeam = executorPanel.querySelector('#svg-light-beam');
            const whiteWipe = executorPanel.querySelector('#svg-white-wipe');
            const descEl = executorPanel.querySelector('.executor-desc');

            if (wrapEl) {
                gsap.killTweensOf(wrapEl);
                gsap.set(wrapEl, { scaleX: 1, scaleY: 1, y: 0 });
            }
            if (lightBeam) {
                gsap.killTweensOf(lightBeam);
                gsap.set(lightBeam, { attr: { transform: "translate(-240, 0)" } });
            }
            if (whiteWipe) {
                gsap.killTweensOf(whiteWipe);
                gsap.set(whiteWipe, { attr: { x: -650 } });
            }
            if (descEl) descEl.classList.remove('is-lit');
            gsap.to(executorPanel, { scale: 0.1, opacity: 0, duration: 0.45, ease: "power2.in" });
        }

        // 使用精確的 offsetTop，絕不殘留偏差
        scrollRack.scrollTo({ top: section2.offsetTop, behavior: 'smooth' });

        const tl = gsap.timeline({
            onComplete: () => {
                hasWarpCompleted = false;
                isWarping = false;
            }
        });

        if (section2) tl.to(section2, { scale: 1, opacity: 1, borderRadius: "44px 44px 0 0", duration: 0.7, ease: "power3.out" }, 0.1);
        if (titleWrap) tl.to(titleWrap, { scale: 1, opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }, 0.25);
        if (hugeBgTitle) tl.to(hugeBgTitle, { scale: 1, opacity: 0.95, y: 0, duration: 0.6, ease: "power2.out" }, 0.25);
        if (arrowsWrap) tl.to(arrowsWrap, { scale: 1, opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }, 0.25);

        tl.to(orbitGroup.scale, { x: 1, y: 1, z: 1, duration: 0.75, ease: "back.out(1.2)" }, 0.35)
          .to(orbitGroup.position, { z: -(2800 - 280), y: 50, duration: 0.75, ease: "power3.out" }, 0.35)
          .to(container, { opacity: 1, duration: 0.55 }, 0.35);
    }

    if (scrollRack && section1 && section2) {
        let ticking = false;
        let lastScrollTop = 0;

        function updateParallax() {
    // 📱 手機端：完全關閉視差與縮放動畫，不改寫任何區塊的 transform 與 opacity
    if (window.innerWidth <= 600 || window.matchMedia('(max-width: 600px)').matches) {
        if (section2) {
            section2.style.transform = 'none';
            section2.style.opacity = '1';
        }
        return;
    }
    // ...底下原本的程式碼保持不變


            if (document.body.classList.contains('is-expanded')) {
                const scrollTop = scrollRack.scrollTop;
                const windowH = window.innerHeight;
                
                // Smart Header
                const isHidden = isWarping || hasWarpCompleted || (scrollTop > lastScrollTop && scrollTop > 50);
                const transformVal = isHidden ? 'translateX(-50%) translateY(-150%)' : 'translateX(-50%) translateY(0)';
                const hamburgerTransform = isHidden ? 'translateY(-150%)' : 'translateY(0)';
                const opacityVal = isHidden ? '0' : '1';
                const pointerVal = isHidden ? 'none' : 'auto';

                if (navLinks) { navLinks.style.transform = transformVal; navLinks.style.opacity = opacityVal; navLinks.style.pointerEvents = pointerVal; }
                if (hamburgerBtn) { hamburgerBtn.style.transform = hamburgerTransform; hamburgerBtn.style.opacity = opacityVal; hamburgerBtn.style.pointerEvents = pointerVal; }
                if (siteHeader) { siteHeader.style.transform = hamburgerTransform; siteHeader.style.opacity = opacityVal; siteHeader.style.pointerEvents = pointerVal; }
                lastScrollTop = scrollTop;

                // 區塊一退場視差
                const yPos = scrollTop * 0.8;
                section1.style.transform = `translateY(${yPos}px)`;
                section1.style.opacity = Math.max(0, 1 - (scrollTop / 800));

                // 【關鍵修復】：第 1 轉第 2 區時，大小標與 3D 展台從外側俯衝進場到定位
                if (!hasWarpCompleted && !isWarping) {
                    const rect2 = section2.getBoundingClientRect();
                    // enterProgress: 0 (還在第一區) -> 1 (第二區剛好頂住螢幕頂端)
                    const enterProgress = Math.min(Math.max((windowH - rect2.top) / (windowH * 0.9), 0), 1);
                    
                    if (enterProgress < 1) {
                        // 標題從上方外側 -220px 俯衝而下並漸顯
                        const titleY = (1 - enterProgress) * -100;
                        if (titleWrap) {
                            titleWrap.style.transform = `translateY(${titleY.toFixed(2)}px)`;
                            titleWrap.style.opacity = Math.min(enterProgress * 1.5, 1);
                        }

                        // 3D 展台同步從下方 +80px 微幅升起就位
                        const orbitY = (1 - enterProgress) * 80;
                        container.style.transform = `translateX(-50%) translateY(${orbitY.toFixed(2)}px)`;
                        container.style.opacity = Math.min(enterProgress * 1.3, 1);
                    } else {
                        // 完全碰頂定位後歸零鎖死，不再飄移
                        if (titleWrap) {
                            titleWrap.style.transform = 'translateY(0px)';
                            titleWrap.style.opacity = '1';
                        }
                        container.style.transform = 'translateX(-50%) translateY(0px)';
                        container.style.opacity = '1';
                    }
                }
            }
            ticking = false;
        }

        scrollRack.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(updateParallax);
                ticking = true;
            }
        });

        // 核心滾輪定格與觸發
// =====================================================================
        // 【優雅 2 步制】：第 1 次平滑入位停駐 ➔ 第 2 次再次滾動才觸發塌縮
        // =====================================================================
        let hasArrivedSection2 = false; // 是否已平穩停在第二區
        let arriveTimer = null;

        scrollRack.addEventListener('wheel', (e) => {
            if (!document.body.classList.contains('is-expanded')) return;

            const rect2 = section2.getBoundingClientRect();
            // 判定是否已經在第二區的核心可視區（誤差 15px 內）
            const isAtSection2 = Math.abs(rect2.top) <= 15;

// ================= 往下滾 (Down) =================
            if (e.deltaY > 0) {
                if (isWarping) {
                    e.preventDefault();
                    return;
                }

                // 🔴 加上這 4 行：名片進場後，滾輪再往下滾直接攔截，絕不滑出黑洞！
                if (hasWarpCompleted) {
                    e.preventDefault();
                    return;
                }

                if (!hasWarpCompleted) {
                    // 第 1 步：還沒完全入位停住時
                    if (!hasArrivedSection2) {
                        if (isAtSection2) {
                            hasArrivedSection2 = true;
                        }
                        return;
                    }

                    // 第 2 步：已經停在第二區，使用者「再次」往下滾動
                    e.preventDefault();
                    runCinematicWarpSequence();
                }
            } 
            // ================= 往上滾 (Up) =================
            else if (e.deltaY < 0) {
                if (isWarping) {
                    e.preventDefault();
                    return;
                }

                if (hasWarpCompleted) {
                    const rect3 = section3 ? section3.getBoundingClientRect() : null;
                    if (rect3 && rect3.top >= -50) {
                        e.preventDefault();
                        restoreToSection2();
                        hasArrivedSection2 = true;
                    }
                } else if (hasArrivedSection2) {
                    // 如果停在第二區想往上滑回第一區，解除停駐標記，順暢滑回
                    if (rect2.top >= -5) {
                        hasArrivedSection2 = false;
                    }
                }
            }
        }, { passive: false });
    }
});

// =========================================================================
// 01-05 卡匣：全域無縫 3D 微傾斜（自適應長寬比 + 邊界漸變防抖）
// =========================================================================
const cards = document.querySelectorAll('.step-card, .pbox-card');

cards.forEach(card => {
    let currentX = 0, currentY = 0;
    let targetX = 0, targetY = 0;
    let isHovered = false;
    let animId = null;
    let leaveTimer = null;

    function updateCardTilt() {
        if (!isHovered && Math.abs(currentX) < 0.02 && Math.abs(currentY) < 0.02) {
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
            cancelAnimationFrame(animId);
            animId = null;
            return;
        }

        // 柔和阻尼插值
        currentX += (targetX - currentX) * 0.12;
        currentY += (targetY - currentY) * 0.12;

        card.style.transform = `perspective(1000px) rotateX(${currentX.toFixed(2)}deg) rotateY(${currentY.toFixed(2)}deg)`;
        animId = requestAnimationFrame(updateCardTilt);
    }

    card.addEventListener('mouseenter', () => {
        if (leaveTimer) {
            clearTimeout(leaveTimer);
            leaveTimer = null;
        }
        isHovered = true;
        if (!animId) animId = requestAnimationFrame(updateCardTilt);
    });

    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        // 長卡片（pbox-card）的寬度過長，給予較小的 Y 軸旋轉限制，避免邊緣位移過大
        const isLongBox = card.classList.contains('pbox-card');
        const maxTiltY = isLongBox ? 4.5 : 8.5; // 長卡片左右傾角減半
        const maxTiltX = isLongBox ? 7.0 : 8.5;

        // 計算邊界內縮 24px 作為線性衰減緩衝區
        const padX = 28;
        const padY = 20;

        let edgeFactorX = 1;
        let edgeFactorY = 1;

        if (x < padX) edgeFactorX = x / padX;
        else if (x > rect.width - padX) edgeFactorX = (rect.width - x) / padX;

        if (y < padY) edgeFactorY = y / padY;
        else if (y > rect.height - padY) edgeFactorY = (rect.height - y) / padY;

        // 邊界平滑因子 (越靠近邊界越平整趨近 0)
        const edgeFactor = Math.max(0, Math.min(1, Math.min(edgeFactorX, edgeFactorY)));

        const normX = (x - centerX) / centerX;
        const normY = (y - centerY) / centerY;

        targetX = normY * -maxTiltX * edgeFactor;
        targetY = normX * maxTiltY * edgeFactor;

        if (!animId) animId = requestAnimationFrame(updateCardTilt);
    });

    card.addEventListener('mouseleave', () => {
        // 140ms 防抖遲滯期，避免滑鼠在邊緣游移時反覆切換
        leaveTimer = setTimeout(() => {
            isHovered = false;
            targetX = 0;
            targetY = 0;
        }, 140);
    });
});

// =========================================================================
    // 第三區面板 Hover：清晰慢速流光（0.95 秒，色彩與純白層次分明）
    // =========================================================================
    document.addEventListener('mouseover', (e) => {
        const panel = e.target.closest('.executor-stage-panel');
        if (!panel) return;

        if (e.relatedTarget && panel.contains(e.relatedTarget)) return;

        const lightBeam = panel.querySelector('#svg-light-beam');
        const whiteWipe = panel.querySelector('#svg-white-wipe');
        if (!lightBeam || !whiteWipe) return;

        gsap.killTweensOf(lightBeam);
        gsap.killTweensOf(whiteWipe);

        // 瞬間歸位到左側起點外
        gsap.set(lightBeam, { attr: { transform: "translate(-240, 0)" } });
        gsap.set(whiteWipe, { attr: { x: -650 } });

        const hoverTl = gsap.timeline();

        // 光刃由左至右平穩掃過（0.95 秒）
        hoverTl.to(lightBeam, {
            attr: { transform: "translate(620, 0)" },
            duration: 2, // 👈 放慢到 0.95s，看得清楚青粉色
            ease: "power2.out"
        }, 0);

        // 純白層緊隨其後洗亮文字
        hoverTl.to(whiteWipe, {
            attr: { x: 0 },
            duration: 2, // 👈 同步推進
            ease: "power2.out"
        }, 0);
    });

// =========================================================================
// 8. 左右按鈕強制全尺寸雙向監聽 (放開立即恢復原樣，不殘留 Hover 狀態)
// =========================================================================
(function initOrbitButtons() {
    const btnL = document.getElementById('btnOrbitLeft');
    const btnR = document.getElementById('btnOrbitRight');

    function attachListeners(btn, dir) {
        if (!btn) return;

        // 1. 滑鼠事件 (PC)
        btn.addEventListener('mouseenter', () => btn.classList.add('is-hovered'));
        btn.addEventListener('mouseleave', () => {
            btn.classList.remove('is-hovered', 'is-active');
            if (window.stopOrbitHold) window.stopOrbitHold();
        });
        btn.addEventListener('mousedown', (e) => {
            e.stopPropagation();
            btn.classList.add('is-active');
            if (window.startOrbitHold) window.startOrbitHold(dir);
        });
        btn.addEventListener('mouseup', (e) => {
            e.stopPropagation();
            btn.classList.remove('is-active');
            if (window.stopOrbitHold) window.stopOrbitHold();
        });

        // 2. 觸控手勢事件 (平板 / 手機 / 觸控筆電 / 回應式模擬器)
        btn.addEventListener('touchstart', (e) => {
            e.stopPropagation();
            btn.classList.add('is-active');
            if (window.startOrbitHold) window.startOrbitHold(dir);
        }, { passive: false });

        btn.addEventListener('touchend', (e) => {
            e.stopPropagation();
            // 核心：放開時清空所有狀態，並強制失焦 (blur)，絕不殘留 Hover/Focus！
            btn.classList.remove('is-hovered', 'is-active');
            btn.blur();
            if (window.stopOrbitHold) window.stopOrbitHold();
        }, { passive: false });

        btn.addEventListener('touchcancel', () => {
            btn.classList.remove('is-hovered', 'is-active');
            btn.blur();
            if (window.stopOrbitHold) window.stopOrbitHold();
        });
    }

    attachListeners(btnL, 'prev');
    attachListeners(btnR, 'next');
})();    

// 📱 手機端：點擊下方黑盒子直接觸發官方展開按鈕
document.addEventListener('click', (e) => {
    if (window.innerWidth <= 600 && !document.body.classList.contains('is-expanded')) {
        const box = e.target.closest('.roadmap-scroll-rack, .stage-backdrop');
        if (box) {
            const btn = document.querySelector('.expand-trigger-btn');
            if (btn) btn.click();
        }
    }
});