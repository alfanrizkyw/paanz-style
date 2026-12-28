// js/honors-3d.js
document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('honors-vortex-container');
    if (!container) return;

    // 1. 精密排序獎項與媒體清單
    const honorsCards = [
        // ==================== [ SHAKY (Portal) 專區 ] ====================
        { img: '/myimg/award/wdawards_favourite_SHAKY_S.jpg', title: 'WD Awards Favourite - PAANZ' },
        { img: '/myimg/award/csswinner_SOTD_SHAKY_S.jpg', title: 'CSS Winner SOTD - PAANZ' },
        { img: '/myimg/award/cssda-special-kudos-SHAKY_S.jpg', title: 'CSSDA Special Kudos - PAANZ' },
        { img: '/myimg/award/cssda-inn-SHAKY_S.jpg', title: 'CSSDA Innovation - PAANZ' },
        { img: '/myimg/award/cssda-ui-SHAKY_S.jpg', title: 'CSSDA UI - PAANZ' },
        { img: '/myimg/award/cssda-ux-SHAKY_S.jpg', title: 'CSSDA UX - PAANZ' },

        // ==================== [ Shaky Gotcha 專區 ] ====================
        { img: '/myimg/award/fwa_FOTD_Shaky-Gotcha_S.jpg', title: 'FWA of the Day - Gotcha' },
        { img: '/myimg/award/csswinner_SOTD_Shaky-Gotcha_S.jpg', title: 'CSS Winner SOTD - Gotcha' },
        { img: '/myimg/award/wdawards_WOTD_Shaky-Gotcha_S.jpg', title: 'WD Awards WOTD - Gotcha' },
        { img: '/myimg/award/cssda-special-kudos-Shaky-Gotcha_S.jpg', title: 'CSSDA Special Kudos - Gotcha' },
        { img: '/myimg/award/cssda-inn-Shaky-Gotcha_S.jpg', title: 'CSSDA Innovation - Gotcha' },
        { img: '/myimg/award/cssda-ui-Shaky-Gotcha_S.jpg', title: 'CSSDA UI - Gotcha' },
        { img: '/myimg/award/cssda-ux-Shaky-Gotcha_S.jpg', title: 'CSSDA UX - Gotcha' },

        // ==================== [ Shaky Picks 專區 ] ====================
        { img: '/myimg/award/fwa_FOTD_Shaky-Picks_S.jpg', title: 'FWA of the Day - Picks' },
        { img: '/myimg/award/awwwards-hm-Shaky-Picks_S.jpg', title: 'Awwwards Honors - Picks' },
        { img: '/myimg/award/csswinner_SOTD_Shaky-Picks_S.jpg', title: 'CSS Winner SOTD - Picks' },
        { img: '/myimg/award/wdawards_WOTD_Shaky-Picks_S.jpg', title: 'WD Awards WOTD - Picks' },
        { img: '/myimg/award/cssda-special-kudos-Shaky-Picks_S.jpg', title: 'CSSDA Special Kudos - Picks' },
        { img: '/myimg/award/cssda-inn-Shaky-Picks_S.jpg', title: 'CSSDA Innovation - Picks' },
        { img: '/myimg/award/cssda-ui-Shaky-Picks_S.jpg', title: 'CSSDA UI - Picks' },
        { img: '/myimg/award/cssda-ux-Shaky-Picks_S.jpg', title: 'CSSDA UX - Picks' },

        // ==================== [ Shaky Love 專區 ] ====================
        { img: '/myimg/award/awwwards-hm-Shaky-Love_S.jpg', title: 'Awwwards Honors - Love' },
        { img: '/myimg/award/csswinner_SOTD_Shaky-Love_S.jpg', title: 'CSS Winner SOTD - Love' },
        { img: '/myimg/award/wdawards_favourite_Shaky-Love_S.jpg', title: 'WD Awards Favourite - Love' },
        { img: '/myimg/award/cssda-special-kudos-Shaky-Love_S.jpg', title: 'CSSDA Special Kudos - Love' },
        { img: '/myimg/award/cssda-inn-Shaky-Love_S.jpg', title: 'CSSDA Innovation - Love' },
        { img: '/myimg/award/cssda-ui-Shaky-Love_S.jpg', title: 'CSSDA UI - Love' },
        { img: '/myimg/award/cssda-ux-Shaky-Love_S.jpg', title: 'CSSDA UX - Love' },

        // ==================== [ 精選媒體報導與官方收錄 ] ====================
        { img: '/myimg/award/GSAP_Showcase_Shaky-Gotcha.jpg', title: 'GSAP Official Showcase' },
        { img: '/myimg/award/Three.js Resources_Showcase_Shaky-Gotcha.jpg', title: 'Three.js Resources Feature' },
        { img: '/myimg/award/TheFWA_Wire_Shaky.png', title: 'The FWA Wire Channel' },
        { img: '/myimg/award/Muzli_Nominated_Shaky-Gotcha.jpg', title: 'Muzli Design Feature' },
        { img: '/myimg/award/Peekpaper_Feature Article_Shaky-Picks.jpg', title: 'Peekpaper Feature Article' },
        { img: '/myimg/award/Webcurios_Feature_Shaky.jpg', title: 'Web Curios Review' },
        { img: '/myimg/award/Webdesignclip_Shaky-Picks.jpg', title: 'Webdesignclip Showcase' }
    ];

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;

    // 2. Three.js 場景與透視相機
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 10, 12000);
    camera.position.set(0, 40, 2350);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // 3. 灰階、彩色與柔和景深 Shader
    const cardVertexShader = `
        varying vec2 vUv;
        void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
    `;

    const cardFragmentShader = `
        uniform sampler2D map;
        uniform float uGrayscale;
        uniform float uOpacity;
        varying vec2 vUv;

        void main() {
            if (uOpacity <= 0.01) discard;

            vec4 texColor = texture2D(map, vUv);
            float gray = dot(texColor.rgb, vec3(0.299, 0.587, 0.114));
            vec3 grayColor = vec3(gray) * 0.86;
            vec3 finalColor = mix(texColor.rgb, grayColor, uGrayscale);

            gl_FragColor = vec4(finalColor, uOpacity);
        }
    `;

    // 4. 建立 3D 環狀軌道與卡片
    const orbitRingGroup = new THREE.Group();
    scene.add(orbitRingGroup);

    // 🌟 計算當前螢幕下的最佳縮放比例 (手機端不縮放，保留魄力)
    function getResponsiveScale() {
        const w = window.innerWidth;
        if (w <= 480) return 0.92;
        if (w <= 600) return 0.75;        // 小螢幕手機
        if (w <= 768) return 0.75;        // 🌟 768 平板保持 0.72，視覺完整平衡
        if (w <= 1024) return 0.76;
        if (w <= 1280) return 0.82;
        if (w <= 1440) return 0.88;
        return 1.0;
    }

    // 初始直接套用縮放比例
    // 初始直接套用縮放比例
    const initScale = getResponsiveScale();
    orbitRingGroup.scale.set(initScale, initScale, initScale);

    // 🌟 1. 建立加載管理器，監聽第一區所有貼圖下載狀態
    const loadingManager = new THREE.LoadingManager();
    const textureLoader = new THREE.TextureLoader(loadingManager);

    // 🌟 2. 當所有卡片貼圖都就緒後，將 3D 畫布平滑淡入（消除開局黑塊）
    loadingManager.onLoad = () => {
        const canvasWrap = document.querySelector('.honors-vortex-canvas-wrap');
        if (canvasWrap) {
            gsap.to(canvasWrap, {
                opacity: 1,
                duration: 0.8,
                ease: "power2.out"
            });
        }
    };

    // 🌟 3. 防呆安全機制：避免弱網時超過 2.5 秒卡住未顯示
    setTimeout(() => {
        const canvasWrap = document.querySelector('.honors-vortex-canvas-wrap');
        if (canvasWrap && getComputedStyle(canvasWrap).opacity === "0") {
            gsap.to(canvasWrap, { opacity: 1, duration: 0.5 });
        }
    }, 2500);

    const total = honorsCards.length;
    const cardGeo = new THREE.PlaneGeometry(235, 324); 
    const ringRadius = 1450;

    honorsCards.forEach((item, i) => {
        const texture = textureLoader.load(item.img);

        const mat = new THREE.ShaderMaterial({
            vertexShader: cardVertexShader,
            fragmentShader: cardFragmentShader,
            uniforms: {
                map: { value: texture },
                uGrayscale: { value: 1.0 },
                uOpacity: { value: 1.0 }
            },
            side: THREE.DoubleSide,
            transparent: true,
            depthWrite: true,
            depthTest: true
        });

        const mesh = new THREE.Mesh(cardGeo, mat);

        const angle = (i / total) * Math.PI * 2;
        const x = Math.sin(angle) * ringRadius;
        const z = Math.cos(angle) * ringRadius;
        const y = Math.sin(i * 1.5) * 80;

        mesh.position.set(x, y, z);
        mesh.rotation.y = angle;

        mesh.userData = {
            baseAngle: angle,
            baseX: x,
            baseY: y,
            baseZ: z,
            index: i
        };

        orbitRingGroup.add(mesh);
    });

    // 5. 滑鼠視差變數
    const raycaster = new THREE.Raycaster();
    const mouseNorm = new THREE.Vector2(-999, -999);
    let hoveredMesh = null;

    let mouseX = 0, mouseY = 0;
    let targetCameraX = 0, targetCameraY = 40;
    let targetTiltX = 0, targetTiltZ = 0;
    let currentRotY = 0;
    let isDragging = false;
    let startDragX = 0;
    let dragVelocity = 0;

    window.addEventListener('mousemove', (e) => {
        mouseX = (e.clientX / window.innerWidth) * 2 - 1;
        mouseY = -(e.clientY / window.innerHeight) * 2 + 1;

        const rect = container.getBoundingClientRect();
        mouseNorm.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouseNorm.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

        targetCameraX = mouseX * 650;
        targetCameraY = 40 + mouseY * 480;
        targetTiltX = mouseY * -0.32;
        targetTiltZ = mouseX * 0.14;

        if (isDragging) {
            const deltaX = e.clientX - startDragX;
            dragVelocity = deltaX * 0.003;
            currentRotY += dragVelocity;
            startDragX = e.clientX;
        }
    });

    container.addEventListener('mousedown', (e) => {
        isDragging = true;
        startDragX = e.clientX;
    });

    window.addEventListener('mouseup', () => isDragging = false);

    container.addEventListener('mouseleave', () => {
        mouseNorm.set(-999, -999);
        if (hoveredMesh) {
            gsap.to(hoveredMesh.material.uniforms.uGrayscale, { value: 1.0, duration: 0.45, ease: "power2.out" });
            gsap.to(hoveredMesh.scale, { x: 1.0, y: 1.0, z: 1.0, duration: 0.45, ease: "power2.out" });
            hoveredMesh = null;
        }
    });

    // 觸控手勢
    container.addEventListener('touchstart', (e) => {
        isDragging = true;
        startDragX = e.touches[0].clientX;
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
        if (!isDragging) return;
        const deltaX = e.touches[0].clientX - startDragX;
        dragVelocity = deltaX * 0.003;
        currentRotY += dragVelocity;
        startDragX = e.touches[0].clientX;
    }, { passive: true });

    window.addEventListener('touchend', () => isDragging = false);

    // ==========================================================================
    // 🌟 核心滾動追蹤：直接監聽整個頁面的真實滾動百分比
    // ==========================================================================
    const scrollRack = document.getElementById('honorsScrollRack');
    const vortexTrack = document.getElementById('vortexScrollTrack');
    const bgTitle = document.querySelector('.honors-huge-bg-title');
    const scrollHint = document.querySelector('.vortex-scroll-hint');

    let targetScrollProgress = 0;
    let currentScrollProgress = 0;

    const focalCard = orbitRingGroup.children[0];

    const sectionVortex = document.getElementById('section-vortex');

function calculateScrollProgress() {
    // 🌟 只有真正的智慧型手機 (<= 600) 才走 100vh 抽屜式
    const isSmallMobile = window.innerWidth <= 600;
    const isTablet = window.innerWidth > 600 && window.innerWidth <= 1024;

    const scroll1 = (scrollRack && !isSmallMobile) ? scrollRack.scrollTop : 0;
    const scroll2 = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
    const currentY = Math.max(scroll1, scroll2);

    // 🌟 軌道行程三層分立：手機 100vh、平板 170vh、桌機 320vh
    let totalDistance;
    if (isSmallMobile) {
        totalDistance = window.innerHeight;
    } else if (isTablet) {
        totalDistance = window.innerHeight * 0.7; // 170vh - 100vh = 0.7vh 行程
    } else {
        totalDistance = Math.max(1, (vortexTrack ? vortexTrack.offsetHeight : window.innerHeight * 3.2) - window.innerHeight);
    }

    let p = 0;
    if (totalDistance > 0) {
        p = Math.max(0, Math.min(1, currentY / totalDistance));
    }

    targetScrollProgress = p;

    if (scrollHint) scrollHint.style.opacity = Math.max(0, 1 - p * 5.0);
    if (bgTitle) bgTitle.style.opacity = '1';

    // 🌟 手機端由 CSS sticky 滾動接管；平板與桌機使用平滑 translate3d 推移
    if (sectionVortex && !isSmallMobile) {
        if (currentY > totalDistance) {
            const overScroll = currentY - totalDistance;
            sectionVortex.style.transform = `translate3d(0, ${-overScroll}px, 0)`;
            sectionVortex.classList.add('is-passed');
        } else {
            sectionVortex.style.transform = `translate3d(0, 0, 0)`;
            sectionVortex.classList.remove('is-passed');
        }
    }
}

    if (scrollRack) {
        scrollRack.addEventListener('scroll', calculateScrollProgress, { passive: true });
    }
    window.addEventListener('scroll', calculateScrollProgress, { passive: true });
    calculateScrollProgress();

    // 6. 動態渲染迴圈
    const tempWorldPos = new THREE.Vector3();

    function animate() {
        requestAnimationFrame(animate);

        // 🌟 核心：平滑插值進度（產生頂級阻尼手感，絕不生硬）
        currentScrollProgress += (targetScrollProgress - currentScrollProgress) * 0.08;
        const p = currentScrollProgress;

        // 全域灰階過渡 (0 ~ 0.3 區間完全褪為彩色)
        const globalGrayscale = Math.max(0, 1 - (p / 0.3));

        // 閒置自轉 + 🌟 隨著向下滾動，整個漩渦加速旋轉 4 圈
        if (!isDragging) {
            dragVelocity *= 0.94;
            currentRotY += 0.0012 + dragVelocity;
        }

        orbitRingGroup.rotation.y = currentRotY + p * Math.PI * 3.8;

        orbitRingGroup.rotation.x += (targetTiltX - orbitRingGroup.rotation.x) * 0.05;
        orbitRingGroup.rotation.z += (targetTiltZ - orbitRingGroup.rotation.z) * 0.05;

        // 🌟 響應式相機距離補償：寬度越窄，相機微幅退後 (避免卡片貼臉)
        const currentScale = getResponsiveScale();
        const baseCamZ = 2350 / Math.pow(currentScale, 0.4); 
        const closeCamZ = 1100 / Math.pow(currentScale, 0.3);

        // 🌟 依照螢幕決定推鏡深度：手機不猛烈貼臉，桌機維持深邃推入
        const isMobileScreen = window.innerWidth <= 768;
        const targetCamZ = isMobileScreen 
            ? THREE.MathUtils.lerp(baseCamZ, baseCamZ * 0.8, p) 
            : THREE.MathUtils.lerp(baseCamZ, closeCamZ, p);
        const targetCamH = THREE.MathUtils.lerp(40, 220 * currentScale, p);
        
        camera.position.z += (targetCamZ - camera.position.z) * 0.08;
        camera.position.x += (targetCameraX - camera.position.x) * 0.05;
        camera.position.y += ((targetCameraY + targetCamH) - camera.position.y) * 0.05;
        camera.lookAt(0, 80, 0); // 焦點稍微上移，保持黃金視野居中

// 🌟 第一區背景巨幕大字：隨滾動平滑放大 + 晶亮水母深海藍亮 (非死白)
        if (bgTitle) {
            const titleScale = 1.0 + p * 0.25;
            bgTitle.style.transform = `translate(-50%, -50%) scale(${titleScale.toFixed(3)})`;
            
            // 頂部 (p <= 0.05): 完全純淨原生 CSS 狀態
            // 往下滾動展開 (p > 0.05): 精準激發飽和電光藍亮，字骨乾淨不泛白、不霧化
            if (p > 0.05) {
                const expandProgress = Math.min(1.0, (p - 0.05) / 0.65);
                
                // 1. 藍光飽和度大幅激發至 2.8 倍，鎖定水母幽藍
                const satVal = (1.0 + expandProgress * 1.8).toFixed(2);
                
                // 2. 亮度適中提升 (1.45 倍)，保持深邃藍底色調，絕不漂白
                const bVal = (1.0 + expandProgress * 0.45).toFixed(2);

                // 3. 極致收斂的 8px 緊身電光藍邊 (緊貼字骨，只聚光不擴散成霧)
                const blueGlow = (expandProgress * 8).toFixed(1);
                const glowAlpha = (expandProgress * 0.85).toFixed(2);

                bgTitle.style.filter = `saturate(${satVal}) brightness(${bVal}) drop-shadow(0 0 ${blueGlow}px rgba(0, 160, 255, ${glowAlpha}))`;
                bgTitle.style.opacity = '1';
            } else {
                bgTitle.style.filter = 'none';
                bgTitle.style.opacity = '1';
            }
        }

        const totalCards = orbitRingGroup.children.length;

        orbitRingGroup.children.forEach((mesh, idx) => {
            mesh.getWorldPosition(tempWorldPos);

            // 🌟 1. 全彩過渡：只有純手機 (<= 600px) 才免滾動預設常駐全彩；
            // 768px 平板與 1024px 桌機完全一致，從黑白 (1.0) 平滑過渡到彩色 (globalGrayscale)！
            const isSmallMobile = window.innerWidth <= 600;
            if (isSmallMobile) {
                mesh.material.uniforms.uGrayscale.value = 0.0;
            } else {
                if (mesh !== hoveredMesh || p > 0.08) {
                    mesh.material.uniforms.uGrayscale.value = globalGrayscale;
                }
            }

            // 🌟 整體螺旋基準往上拉抬 120px，避免前排卡片沉到底部
            const spiralY = 120 + (idx - totalCards / 2) * 95 + Math.sin(idx * 0.8) * 300;
            mesh.position.y = THREE.MathUtils.lerp(mesh.userData.baseY, spiralY, p);

            // 形成上寬下窄的漏斗龍捲風
            const funnelRadius = ringRadius * (0.65 + (idx / totalCards) * 0.75);
            const currentRadius = THREE.MathUtils.lerp(ringRadius, funnelRadius, p);
            mesh.position.x = Math.sin(mesh.userData.baseAngle) * currentRadius;
            mesh.position.z = Math.cos(mesh.userData.baseAngle) * currentRadius;

            // 🌟 3. 焦點卡片放大 (手機溫和放大，桌機魄力放大)
         if (mesh === focalCard && p > 0.45) {
             const scaleProg = (p - 0.45) / 0.45;
             const maxScale = (window.innerWidth <= 768) ? 1.5 : 4.2;
             const s = 1.0 + scaleProg * (maxScale - 1.0);
             mesh.scale.set(s, s, s);
             mesh.material.depthTest = false;
         }

         // 4. Hover 實體厚度
         if (mesh === hoveredMesh && p < 0.1) {
             mesh.material.uniforms.uOpacity.value = 1.0;
             mesh.visible = true;
             return;
         }

         // 🌟 5. 尾聲淡出：完全依照 1024px 桌機的自然物理標準！
         // 卡片依 Z 軸景深自然明暗，直到最後 85% ~ 100% 才整體優雅淡出
         let fadeAlpha = 1.0;
         if (p > 0.85) {
             fadeAlpha = Math.max(0, 1 - (p - 0.85) / 0.15);
         }

         const fade = THREE.MathUtils.smoothstep(tempWorldPos.z, -800, 160);
         mesh.material.uniforms.uOpacity.value = fade * fadeAlpha;
         mesh.visible = (mesh.material.uniforms.uOpacity.value > 0.005);
        });

        // 🌟 6. 初始狀態絲滑 GSAP Hover
        if (p < 0.1) {
            raycaster.setFromCamera(mouseNorm, camera);
            const intersects = raycaster.intersectObjects(orbitRingGroup.children);

            let validHit = null;
            if (intersects.length > 0) {
                const hit = intersects[0].object;
                hit.getWorldPosition(tempWorldPos);
                if (tempWorldPos.z > 80) validHit = hit;
            }

            if (validHit) {
                if (hoveredMesh !== validHit) {
                    if (hoveredMesh) {
                        gsap.to(hoveredMesh.material.uniforms.uGrayscale, { value: 1.0, duration: 0.4, ease: "power2.out" });
                        gsap.to(hoveredMesh.scale, { x: 1.0, y: 1.0, z: 1.0, duration: 0.4, ease: "power2.out" });
                    }
                    hoveredMesh = validHit;
                    gsap.to(validHit.material.uniforms.uGrayscale, { value: 0.0, duration: 0.35, ease: "power2.out" });
                    gsap.to(validHit.scale, { x: 1.08, y: 1.08, z: 1.08, duration: 0.35, ease: "power2.out" });
                    container.style.cursor = 'grab';
                }
            } else {
                if (hoveredMesh) {
                    gsap.to(hoveredMesh.material.uniforms.uGrayscale, { value: 1.0, duration: 0.4, ease: "power2.out" });
                    gsap.to(hoveredMesh.scale, { x: 1.0, y: 1.0, z: 1.0, duration: 0.4, ease: "power2.out" });
                    hoveredMesh = null;
                    container.style.cursor = 'grab';
                }
            }
        }

        

        renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
        width = container.clientWidth || window.innerWidth;
        height = container.clientHeight || window.innerHeight;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
        
        // 🌟 視窗調整時，立即更新 Group 縮放比例
        const s = getResponsiveScale();
        orbitRingGroup.scale.set(s, s, s);
    });
});

// ==========================================================================
// AWARDS 第二區：A/B 輪替放大覆蓋
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
    const archiveItems = document.querySelectorAll('.archive-item');
    const archiveCard = document.getElementById('archiveCard');
    const layerA = document.getElementById('layerA');
    const layerB = document.getElementById('layerB');
    const rightCol = document.querySelector('.archive-right-col');

    if (!archiveCard || !layerA || !layerB || !rightCol || archiveItems.length === 0) return;

    let targetCardY = 0;
    let currentCardY = 0;
    let targetTiltX = 0;
    let targetTiltY = 0;
    let currentTiltX = 0;
    let currentTiltY = 0;
    let isHovering = false;
    let currentSrc = '';

    let activeLayer = layerA;
    let baseLayer = layerB;

    function switchImage(src) {
        if (!src || src === currentSrc) return;
        currentSrc = src;

        const imgLoader = new Image();
        imgLoader.src = src;
        imgLoader.onload = () => {
            // 🌟 圖片確定載入並解碼完成後才點亮卡片容器，防止顯示空框
            archiveCard.classList.add('is-active');
            rightCol.classList.add('has-hover');

            gsap.set(baseLayer, { zIndex: 1, opacity: 1, scale: 1 });
            activeLayer.src = src;
            gsap.set(activeLayer, { zIndex: 2 });

            gsap.fromTo(activeLayer, 
                { scale: 0.1, opacity: 0 }, 
                { scale: 1.0, opacity: 1, duration: 0.38, ease: "power2.out", overwrite: "auto" }
            );

            const temp = activeLayer;
            activeLayer = baseLayer;
            baseLayer = temp;
        };
    }

    archiveItems.forEach(item => {
        item.addEventListener('mouseenter', () => {
            const imgSrc = item.getAttribute('data-img');
            if (!imgSrc) return;

            const itemRect = item.getBoundingClientRect();
            const colRect = rightCol.getBoundingClientRect();
            targetCardY = (itemRect.top - colRect.top) + (itemRect.height / 2) - (archiveCard.offsetHeight / 2);

            const maxY = rightCol.offsetHeight - archiveCard.offsetHeight;
            targetCardY = Math.max(0, Math.min(targetCardY, maxY));

            switchImage(imgSrc);
            isHovering = true;
        });
    });

    const listWrap = document.querySelector('.archive-list-wrap');
    if (listWrap) {
        listWrap.addEventListener('mouseleave', () => {
            archiveCard.classList.remove('is-active');
            rightCol.classList.remove('has-hover');
            isHovering = false;
            currentSrc = '';
        });
    }

    window.addEventListener('mousemove', (e) => {
        if (!isHovering) return;
        targetTiltY = ((e.clientX / window.innerWidth) * 2 - 1) * 14;
        targetTiltX = -((e.clientY / window.innerHeight) * 2 - 1) * 14;
    });

    function animateArchiveCard() {
        if (isHovering || archiveCard.classList.contains('is-active')) {
            currentCardY += (targetCardY - currentCardY) * 0.12;
            currentTiltX += (targetTiltX - currentTiltX) * 0.1;
            currentTiltY += (targetTiltY - currentTiltY) * 0.1;
            archiveCard.style.transform = `translate3d(0, ${currentCardY.toFixed(1)}px, 0) rotateX(${currentTiltX.toFixed(2)}deg) rotateY(${currentTiltY.toFixed(2)}deg)`;
        }
        requestAnimationFrame(animateArchiveCard);
    }
    animateArchiveCard();
});


// ==========================================================================
// NAV 滾動收合
// ==========================================================================
(function initNavAutoHide() {
    let lastScrollTop = 0;
    const threshold = 10;

    function getNavElements() {
        return {
            header: document.getElementById('mainTopHeader') || document.querySelector('.site-top-header'),
            menuBtns: document.querySelectorAll('.menu-btn, .hamburger, .menu-toggle, .menu-icon, #menu-btn, #menuToggle, #hamburgerBtn, header .menu-btn')
        };
    }

    function handleScroll(e) {
        const target = e.target;
        const currentTop = (target && target.scrollTop !== undefined && target !== document)
            ? target.scrollTop 
            : (window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0);

        const { header, menuBtns } = getNavElements();

        if (currentTop <= 50) {
            if (header) header.classList.remove('nav-is-hidden');
            menuBtns.forEach(btn => btn.classList.remove('nav-is-hidden'));
            lastScrollTop = currentTop;
            return;
        }

        if (Math.abs(currentTop - lastScrollTop) > threshold) {
            if (currentTop > lastScrollTop) {
                if (header) header.classList.add('nav-is-hidden');
                menuBtns.forEach(btn => btn.classList.add('nav-is-hidden'));
            } else {
                if (header) header.classList.remove('nav-is-hidden');
                menuBtns.forEach(btn => btn.classList.remove('nav-is-hidden'));
            }
            lastScrollTop = currentTop;
        }
    }

    window.addEventListener('scroll', handleScroll, { passive: true, capture: true });
    
    document.addEventListener('DOMContentLoaded', () => {
        const rack = document.getElementById('honorsScrollRack');
        if (rack) rack.addEventListener('scroll', handleScroll, { passive: true });
    });
})();

// ==========================================================================
// 🌟 第二區：精準三段式進場 (隨滾動依序登場 + 往回滾重置)
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
    const archiveSec = document.querySelector('.section-awards-archive') || document.getElementById('awardsArchiveSection');
    const scrollRack = document.getElementById('honorsScrollRack');

    const header = document.querySelector('.archive-header');
    const listWrap = document.querySelector('.archive-list-wrap');
    const editorial = document.querySelector('.archive-bg-editorial');

    if (!archiveSec) return;

    function handleThreeSteps() {
        const rect = archiveSec.getBoundingClientRect();
        const winH = window.innerHeight;

        // 計算第二區進入螢幕的深度 (0.0: 剛碰底 -> 1.0: 頂部完全貼頂)
        const visibleDepth = (winH - rect.top) / winH;

        // 手機版 (<= 768px) 提早觸發登場門檻，桌機維持原有設定
        const isMobileScreen = window.innerWidth <= 768;
        const step1 = isMobileScreen ? 0.08 : 0.20;
        const step2 = isMobileScreen ? 0.16 : 0.35;
        const step3 = isMobileScreen ? 0.25 : 0.48;

        // 🌟 階段 1：標題浮現
        if (visibleDepth >= step1) {
            if (header) header.classList.add('step-show');
        } else {
            if (header) header.classList.remove('step-show');
        }

        // 🌟 階段 2：獲獎清單整體滑升
        if (visibleDepth >= step2) {
            if (listWrap) listWrap.classList.add('step-show');
        } else {
            if (listWrap) listWrap.classList.remove('step-show');
        }

        // 🌟 階段 3：右側大字滑入
        if (visibleDepth >= step3) {
            if (editorial) editorial.classList.add('step-show');
        } else {
            if (editorial) editorial.classList.remove('step-show');
        }

        // 右側文字視差：在第三階段登場後，繼續隨滾動錯位滑動
        if (visibleDepth >= step3) {
            const editorialLines = document.querySelectorAll('.archive-bg-editorial .editorial-line');
            const progress = (winH - rect.top) / (winH + rect.height) - 0.5;
            editorialLines.forEach(line => {
                const speed = parseFloat(line.getAttribute('data-speed')) || 1.0;
                line.style.transform = `translate3d(${(progress * speed * 95).toFixed(1)}px, 0, 0)`;
            });
        }
    }

    if (scrollRack) {
        scrollRack.addEventListener('scroll', handleThreeSteps, { passive: true });
    }
    window.addEventListener('scroll', handleThreeSteps, { passive: true });
    handleThreeSteps();
});

// ==========================================================================
// 第 3 區：FEATURED & PRESS 專屬 A/B 卡片放大覆蓋與 Hover
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
    const pressItems = document.querySelectorAll('.press-item');
    const pressCard = document.getElementById('pressCard');
    const layerA = document.getElementById('pressLayerA');
    const layerB = document.getElementById('pressLayerB');
    const leftCol = document.querySelector('.press-left-col');

    if (!pressCard || !layerA || !layerB || !leftCol || pressItems.length === 0) return;

    let targetCardY = 0;
    let currentCardY = 0;
    let targetTiltX = 0;
    let targetTiltY = 0;
    let currentTiltX = 0;
    let currentTiltY = 0;
    let isHovering = false;
    let currentSrc = '';

    let activeLayer = layerA;
    let baseLayer = layerB;

    function switchImage(src) {
        if (!src || src === currentSrc) return;
        currentSrc = src;

        const imgLoader = new Image();
        imgLoader.src = src;
        imgLoader.onload = () => {
            // 🌟 圖片確定載入並解碼完成後才點亮卡片容器
            pressCard.classList.add('is-active');
            leftCol.classList.add('has-hover');

            gsap.set(baseLayer, { zIndex: 1, opacity: 1, scale: 1 });
            activeLayer.src = src;
            gsap.set(activeLayer, { zIndex: 2 });

            gsap.fromTo(activeLayer, 
                { scale: 0.1, opacity: 0 }, 
                { scale: 1.0, opacity: 1, duration: 0.38, ease: "power2.out", overwrite: "auto" }
            );

            const temp = activeLayer;
            activeLayer = baseLayer;
            baseLayer = temp;
        };
    }

    pressItems.forEach(item => {
        item.addEventListener('mouseenter', () => {
            const imgSrc = item.getAttribute('data-img');
            if (!imgSrc) return;

            const itemRect = item.getBoundingClientRect();
            const colRect = leftCol.getBoundingClientRect();
            targetCardY = (itemRect.top - colRect.top) + (itemRect.height / 2) - (pressCard.offsetHeight / 2);

            const maxY = leftCol.offsetHeight - pressCard.offsetHeight;
            targetCardY = Math.max(0, Math.min(targetCardY, maxY));

            switchImage(imgSrc);
            isHovering = true;
        });
    });

    const listWrap = document.querySelector('.press-list-wrap');
    if (listWrap) {
        listWrap.addEventListener('mouseleave', () => {
            pressCard.classList.remove('is-active');
            leftCol.classList.remove('has-hover');
            isHovering = false;
            currentSrc = '';
        });
    }

    window.addEventListener('mousemove', (e) => {
        if (!isHovering) return;
        targetTiltY = ((e.clientX / window.innerWidth) * 2 - 1) * 14;
        targetTiltX = -((e.clientY / window.innerHeight) * 2 - 1) * 14;
    });

    function animatePressCard() {
        if (isHovering || pressCard.classList.contains('is-active')) {
            currentCardY += (targetCardY - currentCardY) * 0.12;
            currentTiltX += (targetTiltX - currentTiltX) * 0.1;
            currentTiltY += (targetTiltY - currentTiltY) * 0.1;
            pressCard.style.transform = `translate3d(0, ${currentCardY.toFixed(1)}px, 0) rotateX(${currentTiltX.toFixed(2)}deg) rotateY(${currentTiltY.toFixed(2)}deg)`;
        }
        requestAnimationFrame(animatePressCard);
    }
    animatePressCard();
});

// ==========================================================================
// 🌟 第 3 區：三段式滾動登場 (標題先起 ➔ 清單整體升起 ➔ 左側大字橫向滑入)
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
    const pressSec = document.getElementById('pressSection');
    const scrollRack = document.getElementById('honorsScrollRack');

    const header = document.querySelector('.press-header');
    const listWrap = document.querySelector('.press-list-wrap');
    const editorial = document.querySelector('.press-bg-editorial');

    if (!pressSec) return;

    function handlePressSteps() {
        const rect = pressSec.getBoundingClientRect();
        const winH = window.innerHeight;
        const visibleDepth = (winH - rect.top) / winH;

        // 階段 1：進入 1/5 時，標題升起
        if (visibleDepth >= 0.20) {
            if (header) header.classList.add('step-show');
        } else {
            if (header) header.classList.remove('step-show');
        }

        // 階段 2：進入 1/3 時，清單整體升起
        if (visibleDepth >= 0.35) {
            if (listWrap) listWrap.classList.add('step-show');
        } else {
            if (listWrap) listWrap.classList.remove('step-show');
        }

        // 階段 3：進入將近一半時，左側大字橫向展開
        if (visibleDepth >= 0.48) {
            if (editorial) editorial.classList.add('step-show');
        } else {
            if (editorial) editorial.classList.remove('step-show');
        }

        // 左側文字視差平移
        if (visibleDepth >= 0.48) {
            const lines = document.querySelectorAll('.press-bg-editorial .press-editorial-line');
            const progress = (winH - rect.top) / (winH + rect.height) - 0.5;
            lines.forEach(line => {
                const speed = parseFloat(line.getAttribute('data-speed')) || 1.0;
                line.style.transform = `translate3d(${(progress * speed * 95).toFixed(1)}px, 0, 0)`;
            });
        }
    }

    if (scrollRack) {
        scrollRack.addEventListener('scroll', handlePressSteps, { passive: true });
    }
    window.addEventListener('scroll', handlePressSteps, { passive: true });
    handlePressSteps();
});

// ==========================================================================
// 🌟 跑馬燈牆：物理慣性引擎 (慢速防抖 + 往下加速 + 往上倒退逆流)
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
    const wall = document.getElementById('marqueeWall');
    if (!wall) return;

    const rows = wall.querySelectorAll('.marquee-row');
    const scrollRack = document.getElementById('honorsScrollRack');

    // 儲存每排的獨立座標與寬度
    const rowStates = [];
    rows.forEach(row => {
        const track = row.querySelector('.marquee-track');
        const firstGroup = row.querySelector('.marquee-text-group');
        const groupWidth = firstGroup ? firstGroup.offsetWidth : 1000;
        const dir = parseFloat(row.getAttribute('data-direction')) || -1; // -1 向左, 1 向右

        rowStates.push({
            track: track,
            groupWidth: groupWidth,
            dir: dir,
            x: dir === 1 ? -groupWidth : 0
        });
    });

    let scrollVelocity = 0;
    let lastScrollY = (scrollRack ? scrollRack.scrollTop : 0) || window.pageYOffset || 0;

    // 監聽滾動量與方向
    function onScrollVelocity() {
        const currentY = (scrollRack ? scrollRack.scrollTop : 0) || window.pageYOffset || document.documentElement.scrollTop || 0;
        const delta = currentY - lastScrollY;
        lastScrollY = currentY;

        // 🌟 當往下滾時 delta > 0 (正向推擠加速)；往上滾時 delta < 0 (產生負向力道使文字倒退！)
        scrollVelocity += delta * 0.05;
    }

    if (scrollRack) {
        scrollRack.addEventListener('scroll', onScrollVelocity, { passive: true });
    }
    window.addEventListener('scroll', onScrollVelocity, { passive: true });

    // 慢速基準 (調慢到非常優雅的 0.65px/frame)
    const baseSpeed = 0.22; 

    function updateMarquee() {
        // 速度阻尼衰減：沒滾動時滑順回歸 0
        scrollVelocity *= 0.90;

        rowStates.forEach(item => {
            // 當前瞬間速度 = (基礎方向 * 基礎慢速) + 滾輪動能
            const moveDelta = (item.dir * baseSpeed) + (item.dir * scrollVelocity);
            item.x += moveDelta;

            // 完美的數學幾何無縫取模，絕對不再卡跳一下
            if (item.dir === -1) {
                // 向左運動
                if (item.x <= -item.groupWidth) {
                    item.x += item.groupWidth;
                } else if (item.x > 0) {
                    item.x -= item.groupWidth;
                }
            } else {
                // 向右運動
                if (item.x >= 0) {
                    item.x -= item.groupWidth;
                } else if (item.x < -item.groupWidth) {
                    item.x += item.groupWidth;
                }
            }

            item.track.style.transform = `translate3d(${item.x.toFixed(2)}px, 0, 0)`;
        });

        requestAnimationFrame(updateMarquee);
    }
    updateMarquee();
});

/* ==========================================================================
   第四區大事記：碰撞換字 + 每次切換霓虹色彩
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  const box = document.getElementById('bounceTitleBox');
  const word = document.getElementById('bounceWord');
  
  if (!box || !word) return;

  // 1. 核心輪替單字
  const wordsList = [
    'CHRONICLES',
    'GENESIS',
    'MILESTONES',
    'EVOLUTION',
    'EXPERIMENTS',
    'ARCHIVE',
    'PAANZVERSE'
  ];

  // 2. 🌟 碰撞變色調色盤（高對比亮麗霓虹色）
  const colorPalette = [
    '#ff007f', // 螢光粉紅
    '#00f0ff', // 電光青藍
    '#00ff66', // 電氣鮮綠
    '#ffaa00', // 陽光金橘
    '#b026ff', // 霓虹紫
    '#ffff00', // 亮檸檬黃
    '#ffffff'  // 純淨白
  ];
  
  let currentIndex = 0;
  let currentColorIndex = 0;
  let isBouncing = false;

  // 碰撞換字與換色函式
  function triggerBounce(direction = 1) {
    if (isBouncing) return;
    isBouncing = true;

    // 1. 往側邊撞擊位移 + 微傾斜
    const moveX = direction * 55;
    const rotateDeg = direction * 5;
    box.style.transform = `translateX(${moveX}px) rotate(${rotateDeg}deg) scale(1.05)`;

    // 2. 撞擊最深處：隱藏並更換文字與顏色
    setTimeout(() => {
      word.classList.add('word-flipping');

      // 在 triggerBounce 函式內部：
        setTimeout(() => {
        // 切換文字
        currentIndex = (currentIndex + 1) % wordsList.length;
        word.textContent = wordsList[currentIndex];

        // 🌟 切換顏色
        currentColorIndex = (currentColorIndex + 1) % colorPalette.length;
        const nextColor = colorPalette[currentColorIndex];
        word.style.setProperty('color', nextColor, 'important');

        // 🌟 讓右上與左下的星星同步變色
        const sparkles = box.querySelectorAll('.title-sparkle');
        sparkles.forEach(s => s.style.setProperty('color', nextColor, 'important'));

        word.classList.remove('word-flipping');
        box.style.transform = 'translateX(0px) rotate(0deg) scale(1)';
        }, 140);
    }, 120);

    // 冷卻防抖
    setTimeout(() => {
      isBouncing = false;
    }, 600);
  }

  // 滑鼠滑過時觸發（判斷左進或右進）
  box.addEventListener('mouseenter', (e) => {
    const rect = box.getBoundingClientRect();
    const enterFromLeft = (e.clientX - rect.left) < rect.width / 2;
    triggerBounce(enterFromLeft ? 1 : -1);
  });

  // 點擊也能觸發
  box.addEventListener('click', () => {
    triggerBounce(Math.random() > 0.5 ? 1 : -1);
  });
});

// ==========================================================================
// 🌟 解決第二、三區 Hover 空框：靜默預載入所有獎項與報導預覽圖
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
    // 收集第二區與第三區所有項目的圖片路徑
    const allPreviewItems = document.querySelectorAll('.archive-item[data-img], .press-item[data-img]');
    const preloadList = [];

    allPreviewItems.forEach(item => {
        const src = item.getAttribute('data-img');
        if (src && !preloadList.includes(src)) {
            preloadList.push(src);
        }
    });

    // 等第一區 3D 初始化與首屏渲染完成後（延遲 600ms），在背景無感預載
    setTimeout(() => {
        preloadList.forEach(src => {
            const img = new Image();
            img.src = src; // 觸發瀏覽器默默抓取並快取
        });
    }, 600);
});