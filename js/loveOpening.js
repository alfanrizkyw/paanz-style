// ==========================================
// 🎬 loveOpening.js - 6.8秒完美轉場 (基於v77時間軸) + Canvas實心小愛心取樣 (基於v85畫布演算法)
// ==========================================

const initOpening = () => {
    const canvas = document.getElementById('love-opening-canvas');
    if (!canvas) return;

    // ✅ 確保整個畫面都是預設箭頭
    canvas.style.pointerEvents = "auto"; 
    document.body.style.cursor = "default";
    canvas.style.cursor = "default";

    if (window.gsap) gsap.set("#shaky-love-title", { xPercent: -50, yPercent: -50, scale: 0, opacity: 0 });

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 4000);
    camera.position.z = window.innerWidth <= 768 ? 150 : 100;

    const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);

    const galaxyGroup = new THREE.Group();
    scene.add(galaxyGroup);

    // 🌟 升級版取樣函數：支援加粗與高密度發光
    function getTextPoints(text, fontSize, isBold = false) {
        const tempCanvas = document.createElement('canvas');
        const ctx = tempCanvas.getContext('2d', { willReadFrequently: true });
        tempCanvas.width = 1200; tempCanvas.height = 600;
        
        const fontWeight = isBold ? '900' : 'bold'; // 900是極粗體，300是細體
        ctx.font = `${fontWeight} ${fontSize}px "Helvetica Neue", Arial, sans-serif`; 
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff';
        ctx.fillText(text, tempCanvas.width / 2, tempCanvas.height / 2);
        
        const imgData = ctx.getImageData(0, 0, tempCanvas.width, tempCanvas.height).data;
        const points = [];
        
        // 🌟 粗體字取樣間距縮小(step=3)，點點變多，視覺上就會更亮更扎實！
        const step = isBold ? 3 : 4; 
        for (let y = 0; y < tempCanvas.height; y += step) {
            for (let x = 0; x < tempCanvas.width; x += step) {
                if (imgData[(y * tempCanvas.width + x) * 4] > 128) {
                    points.push(new THREE.Vector3((x - tempCanvas.width / 2) * 0.15, -(y - tempCanvas.height / 2) * 0.15, 0));
                }
            }
        }
        return points;
    }
    
   
    // 🌟 匯入 v85 的實心愛心畫布取樣法
    function getSolidHeartPoints() {
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = 200; tempCanvas.height = 200;
        const ctx = tempCanvas.getContext('2d', { willReadFrequently: true });
        ctx.translate(100, 100);
        ctx.scale(1, -1); 
        ctx.beginPath();
        for (let t = 0; t <= Math.PI * 2; t += 0.05) {
            let x = 16 * Math.pow(Math.sin(t), 3);
            let y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
            if (y > 0) { y *= 1.15; x *= 1.05; }
            x *= 4.5; y *= 4.5;
            if (t === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fillStyle = '#fff';
        ctx.fill();
        
        const imgData = ctx.getImageData(0, 0, tempCanvas.width, tempCanvas.height).data;
        const points = [];
        for (let y = 0; y < tempCanvas.height; y += 1) {
            for (let x = 0; x < tempCanvas.width; x += 1) {
                if (imgData[(y * tempCanvas.width + x) * 4] > 128) {
                    let hx = (x - 100) / 4.5;
                    let hy = (100 - y) / 4.5; 
                    points.push(new THREE.Vector2(hx, hy));
                }
            }
        }
        return points;
    }
    const solidHeartPool = getSolidHeartPoints();

    // 🌟 產生文字粒子陣列 (LOGO 啟用粗體模式)
    const textPoints = getTextPoints('我 愛 你', 160); 
    const shakyLovePoints = getTextPoints('PAANZ LOVE', 180, false); // 👈 啟用 true，變粗變亮！

    const baseLangData = ["I Love You", "मैं तुमसे प्यार करता हूँ", "愛してる", "Je t'aime", "Te amo", "사랑해", "ฉันรักเธอ", "Ich liebe dich", "Ti amo", "Я тебя люблю", "Seni seviyorum", "Jag älskar dig", "Ik hou van jou", "Kocham cię", "Σ' αγαπώ", "Te iubesc", "Wo ai ni"];
    let langData = [];
    for (let i = 0; i < 20; i++) { langData = langData.concat(baseLangData); }

    const focusCoords = []; 
    const groupCenters = []; 

function getMultilingualGalaxyPoints() {
        const tempCanvas = document.createElement('canvas');
        const ctx = tempCanvas.getContext('2d', { willReadFrequently: true });
        tempCanvas.width = 1200; tempCanvas.height = 300; 
        
        // 🌟 效能救星：先算出 17 種語言的基礎點位，存進快取陣列 (只跑 17 次)
        const cachedBasePoints = [];
        baseLangData.forEach((text) => {
            ctx.clearRect(0, 0, tempCanvas.width, tempCanvas.height);
            ctx.font = `bold 140px "Arial Rounded MT Bold", sans-serif`;
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff';
            ctx.fillText(text, tempCanvas.width / 2, tempCanvas.height / 2);
            const imgData = ctx.getImageData(0, 0, tempCanvas.width, tempCanvas.height).data;
            const currentPoints = [];
            
            for (let y = 0; y < tempCanvas.height; y += 3) {
                for (let x = 0; x < tempCanvas.width; x += 3) {
                    if (imgData[(y * tempCanvas.width + x) * 4] > 128) {
                        currentPoints.push({
                            x: (x - tempCanvas.width / 2) * 0.15,
                            y: -(y - tempCanvas.height / 2) * 0.15
                        });
                    }
                }
            }
            cachedBasePoints.push(currentPoints);
        });

        // 🌟 迴圈 340 次時，不再重新畫圖，直接拿算好的點來加上 3D 空間偏移
        let allLangGroups = [];
        langData.forEach((text, index) => {
            const currentPoints = [];
            const theta = index * 2.39996;
            const radius = 180 + Math.pow(index, 1.1) * 7; 
            const mobileStretch = window.innerWidth <= 768 ? 2.5 : 1.0; 
            let hx = Math.cos(theta) * radius;
            let hy = (Math.sin(theta) * radius * 0.4 + (Math.random() * 80 - 40)) * mobileStretch;
            const hz = 100 + (index % 10) * 50; 
            const wordScale = 1.0 + (index % 5) * 0.15; 
            
            groupCenters.push(new THREE.Vector3(hx, hy, hz));
            if (index < 5) focusCoords.push(new THREE.Vector3(hx, hy, hz)); 
            
            const basePoints = cachedBasePoints[index % baseLangData.length];
            for(let pt of basePoints) {
                currentPoints.push(new THREE.Vector3(pt.x * wordScale + hx, pt.y * wordScale + hy, hz));
            }
            allLangGroups.push(currentPoints);
        });
        return allLangGroups;
    }
    const outerLangGroups = getMultilingualGalaxyPoints();

const createGlowTexture = () => {
        const c = document.createElement('canvas'); c.width = 34; c.height = 34;
        const ctx = c.getContext('2d');
        const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        
        // 🌟 完美移植 love.js 的仙女棒漸層配方
        grad.addColorStop(0, 'rgba(255, 255, 255, 0.9)');    // 極小的白熱核心
        grad.addColorStop(0.05, 'rgba(255, 180, 0, 1)');     // 瞬間接上高飽和金黃
        grad.addColorStop(0.4, 'rgba(255, 80, 0, 0.8)');     // 溫暖的深橘色
        grad.addColorStop(1, 'rgba(200, 20, 0, 0)');         // 邊緣羽化消散
        
        ctx.fillStyle = grad; ctx.fillRect(0, 0, 64, 64);
        return new THREE.CanvasTexture(c);
    };

    // === 👇 從這裡開始替換 👇 ===
    // 1. 偵測硬體與螢幕
    const isMobile = window.innerWidth <= 768;
    const isLowEnd = (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4);

    // 2. 預設最高畫質（你的原本設定）
    let centerCount = 25000; 
    let outerCount = 350000;  

    // 3. 如果是手機或舊設備，粒子數量自動砍半
    if (isMobile || isLowEnd) {
        centerCount = 12000;
        outerCount = 150000; 
    }

    const particleCount = centerCount + outerCount; 

    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const target1 = new Float32Array(particleCount * 3); 
    const target2 = new Float32Array(particleCount * 3); 
    const target3 = new Float32Array(particleCount * 3); 
    const explodeDirs = new Float32Array(particleCount * 3);    
    // 🌟 新增：小愛心陣列 
    const smallHeartPosArr = new Float32Array(particleCount * 3); 
    const scales = new Float32Array(particleCount);
    const randomPhase = new Float32Array(particleCount); 
    const splitDelays = new Float32Array(particleCount); 
    const isOuterArr = new Float32Array(particleCount); 
    const isHiddenArr = new Float32Array(particleCount); 

    for (let i = 0; i < particleCount; i++) {
        const isOuter = i >= centerCount;
        isOuterArr[i] = isOuter ? 1.0 : 0.0;
        let isHidden = isOuter ? (((Math.floor(((i - centerCount) / outerCount) * langData.length)) >= 65) ? 1.0 : 0.0) : 0.0;
        isHiddenArr[i] = isHidden;
        scales[i] = 0.5 + Math.random() * 1.5; 
        
        const t = (Math.random() - 0.5) * Math.PI * 2;
        positions[i * 3] = 16 * Math.pow(Math.sin(t), 3) * 2.5 * Math.cbrt(Math.random());
        positions[i * 3 + 1] = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 2.5 * Math.cbrt(Math.random()) + 5; 
        positions[i * 3 + 2] = (Math.random() - 0.5) * 8 * 2.5 * Math.cbrt(Math.random());

        const tp1 = textPoints[i % textPoints.length] || {x:0, y:0, z:0};
        
        // 🌟 1. 我愛你：手機放大 2.5倍，PC 維持 1.5倍
        const textScale = isMobile ? 2.0 : 1.3; 
        target1[i * 3] = (tp1.x * textScale) + (Math.random() - 0.5) * 0.5; 
        target1[i * 3 + 1] = (tp1.y * textScale) + (Math.random() - 0.5) * 0.5; 
        target1[i * 3 + 2] = (Math.random() - 0.5) * 6.0; 

        if (!isOuter) {
            target2[i*3] = target1[i*3]; target2[i*3+1] = target1[i*3+1]; target2[i*3+2] = 0.0;
            splitDelays[i] = 0.0; 
            const tp3 = shakyLovePoints[i % shakyLovePoints.length] || {x:0, y:0};
            
            // 🌟 2. LOGO：手機放大 3.0倍，PC 維持 2.2倍
            const logoScale = isMobile ? 2.0 : 1.65; 
            target3[i*3] = tp3.x * logoScale + (Math.random() - 0.5) * 3.5; 
            target3[i*3+1] = tp3.y * logoScale + (Math.random() - 0.5) * 3.5;
            target3[i*3+2] = (Math.random() - 0.5) * 5.0; 
        } else {
            const langIdx = Math.floor(((i - centerCount) / outerCount) * langData.length);
            const group = outerLangGroups[langIdx];
            const pt = (group && group.length > 0) ? group[Math.floor(Math.random() * group.length)] : new THREE.Vector3(0,0,0);
            target2[i*3] = pt.x + (Math.random() - 0.5) * 0.6; target2[i*3+1] = pt.y + (Math.random() - 0.5) * 0.6; target2[i*3+2] = pt.z + (Math.random() - 0.5) * 0.6;
            splitDelays[i] = (langIdx / langData.length) * 0.6;
            
            let t_heart, hz, s_heart = 18.0; 
            if (langIdx < 120) { t_heart = (langIdx / 120.0) * Math.PI * 2; hz = (langIdx % 2 === 0) ? 1.0 : -1.0; 
            } else if (langIdx < 220) { t_heart = ((langIdx - 120) / 100.0) * Math.PI * 2 + 0.1; hz = (Math.random() - 0.5) * 15.0; 
            } else { t_heart = ((langIdx - 220) / 105.0) * Math.PI * 2 + 0.2; hz = -20.0 - Math.random() * 40.0; }
            // 1. 維持原本最天然的愛心公式 (把 1.15 的拉伸拿掉或設為 1.02)
// 1. 維持原本最天然的愛心公式
            let hx = 16 * Math.pow(Math.sin(t_heart), 3) * s_heart;
            let hy = (13 * Math.cos(t_heart) - 5 * Math.cos(2 * t_heart) - 2 * Math.cos(3 * t_heart) - Math.cos(4 * t_heart)) * s_heart;

            // 2. 判斷這組字是不是剛好排在正上方的深 V 處
// 2. 判斷這組字的位置 (t_heart 接近 0 或 2PI 是正上方 V 處，接近 PI/2 或 3PI/2 是兩側肩膀)
            let distToTop = Math.min(t_heart, Math.PI * 2 - t_heart);
            
            // 3. 🌟 新增：判斷是否在「肩膀」區域 (愛心左右最寬的地方)
            // 當 t_heart 在 0.8 到 1.5 之間，或者是 4.8 到 5.5 之間，就是肩膀
            let isShoulder = (t_heart > 0.5 && t_heart < 1.8) || (t_heart > 4.5 && t_heart < 5.8);

            // 4. 原本的字體擴大比例
            let baseSpread = (langIdx < 120 ? 0.55 : (langIdx < 220 ? 0.8 : 1.5));

            // 5. 處理深 V 收尖與縮小
            let progress = Math.max(0, Math.min(1, distToTop / 0.8));
            let smoothProgress = progress * progress * (3.0 - 2.0 * progress);
            
            // 🌟 這裡做了微調：讓非 V 區域的字體稍微大一點點 (1.15倍)，把空隙補滿
            let shrinkFactor = (0.05 + 0.95 * smoothProgress) * 1.15; 
            let finalSpread = baseSpread * shrinkFactor;

            // 6. 🌟 解決肩膀禿頭：只在原位抽出部分粒子往上飄，絕對不動原本的邊界
            let shoulderOffX = 0;
            let shoulderOffY = 0;
            if (isShoulder) {
                // 👇 參數 1：碎粒的數量 (0.4 代表抽出 40% 的粒子變成碎粒)
                if (Math.random() < 0.6) { 
                    // 👇 參數 2：向上飄散的高度 (25.0 代表最多往上飄 25 單位)
                    shoulderOffY = Math.random() * 45.0; 
                    
                    // 👇 參數 3：左右微調的自然感 (16.0 代表在正負 8 之間隨機抖動)
                    shoulderOffX = (Math.random() - 0.5) * 16.0; 
                }
            }

            // 7. 深 V 剝落碎星 (維持原本的)
            let dropX = 0;
            let dropY = 0;
            if (progress < 1.0 && Math.random() < 0.4) {
                let maxDrop = 35.0 * (1.0 - progress);
                dropY = -Math.random() * maxDrop; 
                dropX = (Math.random() - 0.5) * maxDrop * 0.4;
            }

            const center = groupCenters[langIdx] || new THREE.Vector3(0,0,0);
            // 🌟 加入新的 shoulderOffX / Y 偏移量
            target3[i*3] = hx + (pt.x - center.x) * finalSpread + dropX + shoulderOffX; 
            target3[i*3+1] = hy + (pt.y - center.y) * finalSpread + dropY + shoulderOffY;
            target3[i*3+2] = hz + (pt.z - center.z) * finalSpread;
        }
        
        // 🌟 核心寫入：為每一顆粒子安排實心小愛心座標
        const shp = solidHeartPool[Math.floor(Math.random() * solidHeartPool.length)];
        const dist = Math.sqrt(shp.x * shp.x + shp.y * shp.y);
        const maxDist = 18.0; 
        
        const zThickness = Math.max(0, 1.0 - (dist / maxDist)) * 10.0; 
        const sz = (Math.random() - 0.5) * zThickness * 2.0; 
        
        smallHeartPosArr[i*3] = shp.x * 18.0;
        smallHeartPosArr[i*3+1] = shp.y * 18.0;
        smallHeartPosArr[i*3+2] = sz * 18.0;

        const phi = Math.acos(-1 + (2 * i) / particleCount); 
        const theta_exp = Math.sqrt(particleCount * Math.PI) * phi;
        explodeDirs[i*3] = Math.cos(theta_exp) * Math.sin(phi) * 100; 
        explodeDirs[i*3+1] = Math.sin(theta_exp) * Math.sin(phi) * 100; 
        explodeDirs[i*3+2] = Math.cos(phi) * 100;
        randomPhase[i] = Math.random() * Math.PI * 2; 
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aTargetPos1', new THREE.BufferAttribute(target1, 3));
    geometry.setAttribute('aTargetPos2', new THREE.BufferAttribute(target2, 3));
    geometry.setAttribute('aTargetPos3', new THREE.BufferAttribute(target3, 3)); 
    geometry.setAttribute('aSmallHeartPos', new THREE.BufferAttribute(smallHeartPosArr, 3)); // 🌟 傳入 shader
    geometry.setAttribute('aExplodeDir', new THREE.BufferAttribute(explodeDirs, 3));
    geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geometry.setAttribute('aRandomPhase', new THREE.BufferAttribute(randomPhase, 1));
    geometry.setAttribute('aSplitDelay', new THREE.BufferAttribute(splitDelays, 1));
    geometry.setAttribute('aIsOuter', new THREE.BufferAttribute(isOuterArr, 1)); 
    geometry.setAttribute('aIsHidden', new THREE.BufferAttribute(isHiddenArr, 1)); 

const material = new THREE.ShaderMaterial({
        uniforms: {
            uTime: { value: 0 }, 
            uTexture: { value: createGlowTexture() },
            uMorphProgress1: { value: 0.0 }, 
            uMorphProgress2: { value: 0.0 }, 
            uMorphProgress3: { value: 0.0 }, 
            uLogoScale: { value: 1.0 },      
            uAbsorbProgress: { value: 0.0 },
            uSplinter: { value: 0.0 },   
            uBigBang: { value: 0.0 },
            uMobileSizeMultiplier: { value: isMobile ? 4.0 : 1.15 }         
        },
        vertexShader: `
            attribute float aScale; attribute float aRandomPhase; attribute float aSplitDelay; attribute float aIsOuter; attribute float aIsHidden;
            attribute vec3 aTargetPos1; attribute vec3 aTargetPos2; attribute vec3 aTargetPos3; attribute vec3 aSmallHeartPos; attribute vec3 aExplodeDir;
            
            varying float vScale; varying float vGlowIntensity;
            varying float vIsOuter; 
            varying float vRandomPhase; // 🌟 1. 傳遞隨機種子
            
            uniform float uTime; uniform float uMorphProgress1; uniform float uMorphProgress2; uniform float uMorphProgress3; 
            uniform float uLogoScale; uniform float uAbsorbProgress; uniform float uSplinter; uniform float uBigBang;
            uniform float uMobileSizeMultiplier;
            
            void main() {
                vScale = aScale;
                vIsOuter = aIsOuter; 
                vRandomPhase = aRandomPhase; // 🌟 2. 記錄隨機相位
                
                float pulse = mix(sin(uTime * 1.5) * 0.03 + 1.0, 1.0, uMorphProgress1);
                vGlowIntensity = sin(uTime * 5.0 + aRandomPhase) * 0.5 + 0.5;
                
                float explosion1 = sin(uMorphProgress1 * 3.14159) * 1.2; 
                vec3 pos1 = mix(position * pulse, aTargetPos1, uMorphProgress1);
                
                float localProgress = smoothstep(aSplitDelay, aSplitDelay + 0.4, uMorphProgress2);
                float explosion2 = sin(localProgress * 3.14159) * 1.5 * aIsOuter; 
                
                vec3 pos2 = mix(pos1, aTargetPos2, localProgress);
                pos2 += aExplodeDir * (explosion1 + explosion2);
                
                vec3 finalPos = mix(pos2, aTargetPos3, uMorphProgress3);

                float isInner = 1.0 - aIsOuter;
                vec3 originalPos = finalPos * mix(1.0, uLogoScale, isInner);

                // ...（中間的隨機座標運算邏輯保持不變）...
                float rand1 = fract(sin(aRandomPhase * 12.9898) * 43758.5453);
                float rand2 = fract(sin(aRandomPhase * 78.233) * 43758.5453);
                float rand3 = fract(sin(aRandomPhase * 37.719) * 43758.5453);
                float rand4 = fract(sin(aRandomPhase * 91.337) * 43758.5453);
                float rand5 = fract(sin(aRandomPhase * 53.123) * 43758.5453);

                vec3 smallSolidHeartPos = aSmallHeartPos; 
                float keepChance = 0.0; 
                if (rand1 < 0.35) { smallSolidHeartPos.xy *= 0.35; smallSolidHeartPos.z *= 0.9; keepChance = mix(1.0, 0.08, aIsOuter); }
                else {
                    float angle = atan(smallSolidHeartPos.y + 108.0, smallSolidHeartPos.x); 
                    float clump = sin(angle * 6.0 + rand4 * 15.0) * 0.5 + 0.5; 
                    float spread = mix(1.2, 2.8, rand2 * clump); 
                    smallSolidHeartPos.xy *= 0.35 * spread;
                    smallSolidHeartPos.z *= 0.8; smallSolidHeartPos.z -= rand3 * 200.0; smallSolidHeartPos.z += (rand5 - 0.5) * 15.0; 
                    keepChance = mix(0.12, 0.02, aIsOuter); 
                }
                smallSolidHeartPos.x += (rand2 - 0.5) * 2.0; smallSolidHeartPos.y += (rand3 - 0.5) * 2.0; smallSolidHeartPos.y += 12.0; 

                float shouldHide = step(keepChance, rand5); 
                float absorbSizeShrink = mix(1.0, 1.0 - shouldHide, smoothstep(0.0, 0.6, uAbsorbProgress));
                float reviveProgress = smoothstep(0.0, 0.2, uBigBang);
                absorbSizeShrink = mix(absorbSizeShrink, 1.0, reviveProgress);
                float startDelay = fract(aRandomPhase * 77.77) * 0.6; 
                float pAbsorb = smoothstep(startDelay, startDelay + 0.4, uAbsorbProgress);
                float flyEase = pAbsorb * pAbsorb * (3.0 - 2.0 * pAbsorb);
                float arc = sin(pAbsorb * 3.14159); 
                vec3 flyDeviation = vec3((rand2 - 0.5) * 200.0 * arc, (rand3 - 0.5) * 200.0 * arc, (rand4 - 0.5) * 300.0 * arc);
                finalPos = mix(originalPos, smallSolidHeartPos, flyEase) + flyDeviation;
                float splinterDelay = fract(aRandomPhase * 88.88) * 0.6; 
                float pSplinter = smoothstep(splinterDelay, splinterDelay + 0.4, uSplinter);
                vec3 splinterDir = vec3((fract(aRandomPhase * 11.11) - 0.5) * 1200.0, (fract(aRandomPhase * 22.22) - 0.5) * 1200.0, 1000.0 + fract(aRandomPhase * 33.33) * 1500.0);
                finalPos = mix(finalPos, finalPos + splinterDir, pSplinter * pSplinter);
                vec3 blastDir = vec3((fract(aRandomPhase * 44.44) - 0.5) * 5000.0, (fract(aRandomPhase * 55.55) - 0.5) * 5000.0, 2500.0 + fract(aRandomPhase * 77.77) * 4500.0);
                float bangEase = uBigBang * uBigBang * uBigBang; 
                finalPos = mix(finalPos, finalPos + blastDir, bangEase);
                
                vec4 mvPosition = modelViewMatrix * vec4(finalPos, 1.0);
                float outerSize = mix(0.0, 3.8, localProgress); 
                float baseSize = mix(2.5, outerSize, aIsOuter);
                baseSize = mix(baseSize, baseSize * 1.3, uMorphProgress3); 
                float perspective = mix(150.0, 250.0, aIsOuter);
                float visibility = mix(1.0, smoothstep(0.1, 0.8, uMorphProgress3), aIsHidden);
                baseSize *= absorbSizeShrink;
                float bangStretch = mix(1.0, 4.5, max(uSplinter, uBigBang)); 
                
                float bottomDepth = smoothstep(-220.0, -320.0, aTargetPos3.y) * aIsOuter;
                float allowedWidth = mix(450.0, 0.0, bottomDepth);
                float trimMask = smoothstep(allowedWidth + 10.0, allowedWidth, abs(aTargetPos3.x));
                float dust = mix(1.0, 0.05 + rand1 * 0.7, bottomDepth);
                float extremeTip = smoothstep(-290.0, -320.0, aTargetPos3.y) * aIsOuter;
                float antiClump = mix(1.0, 0.0 + rand1 * 0.4, extremeTip);
                float finalSharpen = mix(1.0, trimMask * dust * antiClump, bottomDepth * (uMobileSizeMultiplier > 2.0 ? 1.0 : 0.0));
                
                gl_PointSize = baseSize * aScale * (0.8 + vGlowIntensity * 0.4) * (perspective / -mvPosition.z) * visibility * bangStretch * uMobileSizeMultiplier * finalSharpen;
                gl_Position = projectionMatrix * mvPosition;
            }
        `,
fragmentShader: `
            uniform sampler2D uTexture; uniform float uBigBang; uniform float uMorphProgress3;
            varying float vGlowIntensity; varying float vIsOuter; varying float vRandomPhase;

            void main() {
                vec4 texColor = texture2D(uTexture, gl_PointCoord);
                vec3 finalColor = texColor.rgb;
                
                // 1. 鎖定內圈 LOGO
                float isInner = 1.0 - vIsOuter;
                
                // 🌟 2. 【終極魔法：保護深橘色邊緣】
                // 計算這顆粒子的「核心區域」(中心為 1.0，往外 0.3 的距離遞減為 0)
                // 超過 0.3 的距離（也就是外圍的深橘色），絕對不准變色！
                float dist = distance(gl_PointCoord, vec2(0.5));
                float coreArea = smoothstep(0.4, 0.0, dist); 
                
                // 3. 隨機挑選約 50% 的粒子來提亮核心 (增加層次錯落感)
                float isYellowEligible = step(0.1, fract(vRandomPhase * 437.585));
                
                // 4. 啟動時機 (只有變成 LOGO 時才觸發)
                float yellowTrigger = isInner * isYellowEligible * smoothstep(0.5, 0.9, uMorphProgress3);
                
                // 🌟 5. 精準注色：只把提亮的黃金光 (增加綠光) 乘上 coreArea 注入核心！
                // 這樣粒子中心會變黃金，但周圍依然是完美的深橘色層次！
                finalColor.g = min(1.0, finalColor.g + 0.9 * yellowTrigger * coreArea);

                gl_FragColor = vec4(finalColor * (0.8 + vGlowIntensity * 0.6 + (uBigBang * 8.0)), texColor.a);
            }
        `,
        blending: THREE.AdditiveBlending, depthWrite: false, transparent: true
    });

    const particleSystem = new THREE.Points(geometry, material);
    galaxyGroup.add(particleSystem); 

    // 🌟 1. 終極動態運鏡計算：依據螢幕寬度，定義四個關鍵階段的攝影機距離
    const screenW = window.innerWidth;
    const isPhone = screenW <= 480;
    const isTablet = screenW <= 768 && screenW > 480;

    // 開場 (第一個我愛你與愛心)
    const startZ = isPhone ? 350 : (isTablet ? 200 : 120); 
    // 中段 (文字牆大後退)
    const midZ = isPhone ? 1600 : (isTablet ? 1200 : 900); 
    // 特寫 (各國文字焦點偏移量)
    const focusOffsetZ = isPhone ? 400 : (isTablet ? 250 : 180); 
    // 結尾 (最終爆炸大愛心)
    const finalCameraZ = isPhone ? 1200 : (isTablet ? 800 : (screenW <= 1440 ? 600 : 450));

// 🌟 2. 注入動態變數到時間軸 (直接播放，不再等待信號！)
    const masterTimeline = gsap.timeline();

    masterTimeline.to(particleSystem.scale, { x: 1.05, y: 1.05, z: 1.05, duration: 0.3, ease: "power1.out" }, "+=0.5")
                  .to(particleSystem.scale, { x: 1.0, y: 1.0, z: 1.0, duration: 0.2, ease: "power1.in" });
                  
    // 修改處：z 替換為 startZ
    masterTimeline.to(material.uniforms.uMorphProgress1, { value: 1.0, duration: 2.2, ease: "power2.inOut", onStart: () => gsap.to(camera.position, { z: startZ, duration: 2.2, ease: "power2.out" }) });
    
    // 修改處：z 替換為 midZ
    masterTimeline.to(camera.position, { z: midZ, duration: 6.5, ease: "power2.inOut" }, "+=0.2"); 
    masterTimeline.to(material.uniforms.uMorphProgress2, { value: 1.0, duration: 5.5, ease: "power1.inOut"}, "<"); 
    
    // 修改處：z 替換為 pt.z + focusOffsetZ
    focusCoords.forEach((pt) => { masterTimeline.to(camera.position, { x: pt.x * 0.8, y: pt.y * 0.8, z: pt.z + focusOffsetZ, duration: 0.85, ease: "power2.inOut" }, "+=0.2"); });
    
    // 修改處：z 替換為 finalCameraZ
    masterTimeline.to(camera.position, { x: 0, y: 0, z: finalCameraZ, duration: 2.0, ease: "power3.inOut" }, "+=0.5");
    
    masterTimeline.to(galaxyGroup.rotation, { y: Math.PI * 4, duration: 8.0, ease: "power2.inOut" }, "<"); 
    masterTimeline.to(material.uniforms.uMorphProgress3, { value: 1.0, duration: 5.0, ease: "power3.inOut" }, "-=6.0"); 

masterTimeline.to("#shaky-love-title", { 
        scale: 1.0, 
        opacity: 0, /* 🌟 救命關鍵：把它變回 0！讓它當個透明的隱形按鈕就好 */
        duration: 0.1, 
        onStart: () => { 
            const titleEl = document.getElementById("shaky-love-title");
            if(titleEl) {
                titleEl.style.pointerEvents = "auto"; // 隱形但可以點擊
                titleEl.style.display = "block"; // 確保它存在
            }
        }
    }, "-=2.5");

    const titleEl = document.getElementById("shaky-love-title");
    let isClicked = false; 

    if (titleEl) {
        titleEl.style.zIndex = "10001";
        titleEl.style.cursor = "pointer"; 

        titleEl.addEventListener("mouseenter", () => {
            if(!isClicked) gsap.to(material.uniforms.uLogoScale, { value: 1.1, duration: 0.3, ease: "sine.out" }); 
        });
        titleEl.addEventListener("mouseleave", () => {
            if(!isClicked) gsap.to(material.uniforms.uLogoScale, { value: 1.0, duration: 0.3, ease: "sine.out" });
        });

        titleEl.addEventListener("click", () => {
            isClicked = true; 
            
            gsap.killTweensOf(titleEl);
            titleEl.style.pointerEvents = "none";
            document.body.style.cursor = "default"; 
            gsap.to(titleEl, { opacity: 0, duration: 0.1, onComplete: () => { titleEl.style.display = 'none'; } });

            const absorbTL = gsap.timeline();
            
            // 🎬 1. 粒子吸入 (耗時 4.5秒)
            absorbTL.to(material.uniforms.uAbsorbProgress, { value: 1.0, duration: 4.5, ease: "power1.inOut" }, 0);

            // 🎬 2. 分裂前奏 (耗時 1.5秒) - 4.5秒開始
            absorbTL.to(material.uniforms.uSplinter, { value: 1.0, duration: 1.5, ease: "power2.in" }, 4.5);

            // 🎬 3. 大爆炸 (耗時 1.0秒) - 6.0秒開始！此時三十萬顆粒子滿血復活衝向鏡頭
            absorbTL.to(material.uniforms.uBigBang, { value: 1.0, duration: 1.0, ease: "expo.in" }, 6.0);

            // 🌟 【關鍵解法 C：延後閃光彈】
            // 讓粒子完整飛行 0.5 秒後，幾乎要撞上眼睛時 (6.5秒)，閃光彈才急速亮起掩護
// 🌟 【關鍵修改：白光再提早 0.5 秒！】
            // 從原本的 6.4 改成 5.9 秒開始亮起。
            // 在大爆炸 (6.0秒) 噴發的前一刻，白光就已經開始覆蓋！
            absorbTL.to("#flash-bomb", { 
                opacity: 1, 
                duration: 0.5, // 花 0.5 秒衝到最亮 (約 6.4 秒時達到全白)
                ease: "power2.in" 
            }, 5.6); 

            // 🎬 4. 畫面維持純白，在 6.8 秒安全切換遊戲
// 🎬 4. 畫面維持純白，在 6.8 秒安全切換遊戲
            absorbTL.to(canvas, { 
                opacity: 0, 
                duration: 0.1, 
                ease: "none",
                onComplete: () => { 
                    canvas.style.display = 'none'; 
                    canvas.style.pointerEvents = "none"; 
                    
                    // 🌟 核心救星：停止背景運算，徹底釋放手機 GPU 記憶體！
                    if (typeof openingReqId !== 'undefined') {
                        cancelAnimationFrame(openingReqId); // 拔掉動畫電源
                    }
                    if (renderer) renderer.dispose();       // 清除渲染器快取
                    if (geometry) geometry.dispose();       // 清除粒子幾何體
                    if (material) material.dispose();       // 清除材質球

                    window.dispatchEvent(new Event('startGallery')); 
                } 
            }, 6.3); 

            // 🎬 5. 白光褪去，完美銜接新遊戲
            // 7.0 秒開始優雅褪去
            absorbTL.to("#flash-bomb", { 
                opacity: 0, 
                duration: 1.2, 
                ease: "power2.out" 
            }, 6.5); 
        });
    }

    // 🌟 3. 數學算完、時間軸設定好後，讓畫布像日出般亮起，並隱藏 Loading！
    const loader = document.getElementById('global-loader');
    const openingCanvas = document.getElementById('love-opening-canvas'); // 抓取你的動畫畫布

    if (loader) {
        loader.style.opacity = '0';
        setTimeout(() => { loader.style.display = 'none'; }, 800);
    }

    // 🌅 觸發畫布的漸現效果
    if (openingCanvas) {
        // 我們稍微等個 100 毫秒，等 Loading 開始變透明時，畫布同時優雅亮起
        setTimeout(() => {
            openingCanvas.classList.add('canvas-sunrise');
        }, 100);
    }

    let openingReqId; // 🌟 新增：用來記住動畫 ID 的變數
    
    const animate = () => {
        openingReqId = requestAnimationFrame(animate); // 🌟 修改：把 ID 存起來
        // 給時間加上 % 10000 (約 2.7 小時歸零一次)，防止數值無限膨脹導致顯示卡當機
        material.uniforms.uTime.value = (performance.now() * 0.001) % 10000.0;
        if (material.uniforms.uMorphProgress3.value === 0 && galaxyGroup.rotation.y === 0) {
            particleSystem.rotation.y = Math.sin(material.uniforms.uTime.value * 0.15) * 0.3 * Math.max(0.0, 1.0 - material.uniforms.uMorphProgress1.value * 2.0);
            particleSystem.rotation.x = Math.cos(material.uniforms.uTime.value * 0.15) * 0.1 * Math.max(0.0, 1.0 - material.uniforms.uMorphProgress1.value * 2.0);
        }
        renderer.render(scene, camera);
    };
    animate();
    window.addEventListener('resize', () => { camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight); });
};
// 🌟 終極載入優化：加上安全機制，避免 iOS 系統字體 API 卡死
    window.addEventListener('DOMContentLoaded', () => {
        let hasStarted = false;
        const startOpening = () => {
            if (hasStarted) return;
            hasStarted = true;
            setTimeout(initOpening, 50);
        };

        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(startOpening);
        } else {
            setTimeout(startOpening, 300);
        }
        
        // 🌟 保險絲：如果經過 1.5 秒字體 API 還是沒反應 (手機常見現象)，強制啟動！
        setTimeout(startOpening, 1500); 
    });


window.addEventListener('startGallery', () => {
    playIntro();
    setTimeout(() => { 
        isGalleryActive = true; 
        // 🌟 核心動作：動畫結束後將值設為 1.0，恢復滑鼠顯色功能
        bgUniforms.u_enable_trail.value = 1.0; 
    }, 3500); 
});