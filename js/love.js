const textureLoader = new THREE.TextureLoader();

let bgIndex = Math.floor(Math.random() * 3) + 1;
const bgId = String(bgIndex).padStart(2, '0');

const textureDay = textureLoader.load(`myimg/love/bg_${bgId}_day.jpg`);
const textureNight = textureLoader.load(`myimg/love/bg_${bgId}_night.jpg`);

const bgCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const bgScene = new THREE.Scene();

const TRAIL_LENGTH = 100;
const mouseTrail = [];
for (let i = 0; i < TRAIL_LENGTH; i++) {
    mouseTrail.push(new THREE.Vector3(-10, -10, 0)); 
}

const bgUniforms = {
    u_day: { value: textureDay },
    u_night: { value: textureNight },
    u_day_next: { value: textureDay }, 
    u_night_next: { value: textureNight },
    u_transition: { value: 0.0 }, 
    u_seed: { value: Math.random() * 10.0 }, // 🌟 隨機種子槽
    u_trail: { value: mouseTrail },
    u_time: { value: 0.0 },
    u_progress: { value: 0.0 }, 
    u_enable_trail: { value: 0.0 }, // 🌟 初始為 0，滑鼠移過去沒反應
    u_resolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) }
};

const bgMaterial = new THREE.ShaderMaterial({
    uniforms: bgUniforms,
    vertexShader: `
        varying vec2 vUv;
        void main() {
            vUv = uv;
            gl_Position = vec4(position, 1.0);
        }
    `,
    fragmentShader: `
        uniform sampler2D u_day;
        uniform sampler2D u_night;
        uniform sampler2D u_day_next;
        uniform sampler2D u_night_next;
        uniform float u_transition;
        uniform float u_seed;
        uniform vec3 u_trail[100]; 
        uniform float u_time;
        uniform float u_progress;
        uniform float u_enable_trail; // 🌟 關鍵宣告：必須在這裡宣告才能抓到 JS 傳進來的值
        uniform vec2 u_resolution;
        varying vec2 vUv;

        void main() {
            vec2 aspect = vec2(u_resolution.x / u_resolution.y, 1.0);
            vec2 uv = vUv;
            
            // 🌟 加入真正的 Background-Size: Cover 邏輯！
            float screenAspect = u_resolution.x / u_resolution.y;
            float imageAspect = 1920.0 / 1080.0; // 假設背景圖是 16:9
            vec2 coverUv = uv - 0.5;
            if (screenAspect < imageAspect) {
                coverUv.x *= screenAspect / imageAspect; // 手機直向：裁切左右
            } else {
                coverUv.y *= imageAspect / screenAspect; // 電腦橫向：裁切上下
            }
            coverUv += 0.5;
            
            // 將下面算式中的 uv 替換成我們裁切好的 coverUv
            vec2 centerUv = (coverUv - 0.5) * aspect + 0.5;
            
            vec2 totalDistortion = vec2(0.0);
            float totalReveal = 0.0;
            
            // 保持原本的水彩紙張紋理
            float paperNoise = sin(centerUv.x * 50.0 + u_time * 0.5) * cos(centerUv.y * 50.0 - u_time * 0.5) * 0.02;
            paperNoise += sin(centerUv.x * 120.0) * cos(centerUv.y * 120.0) * 0.01;

            for(int i = 0; i < 100; i++) {
                vec3 point = u_trail[i];
                float intensity = point.z; 
                
                // 🌟 同時判斷強度與開關 (u_enable_trail)
                if(intensity > 0.005 && u_enable_trail > 0.5) {
                    vec2 mouseUv = (point.xy - 0.5) * aspect + 0.5;
                    float dist = distance(centerUv, mouseUv);
                    float age = 1.0 - intensity; 
                    
                    float organicDist = dist + paperNoise * (age * 2.5);
                    float radius = 0.0100 + pow(age, 2.6) * 0.18; 
                    float feather = 0.002 + pow(age, 1.6) * 0.35; 
                    
                    float softWake = smoothstep(radius + feather, 0.0, organicDist) * intensity;
                    vec2 dir = normalize(centerUv - mouseUv + 0.0001);
                    
                    float focusMultiplier = 1.0 - (u_progress * 0.85); 
                    totalDistortion += dir * softWake * 0.008 * intensity * focusMultiplier;
                    
                    float pigment = smoothstep(radius + feather, radius * 0.3, organicDist) * intensity;
                    totalReveal += pigment * 1.8 * focusMultiplier;
                }
            }

            float globalWave = sin(coverUv.y * 10.0 + coverUv.x * 10.0 - u_time * 4.0) * 0.02 * sin(u_progress * 3.14159);
            vec2 finalUv = coverUv + totalDistortion + globalWave;
            
float drift = (sin(u_time * 0.2) * 0.5 + 0.5) * 0.1; 
            float zoomScale = mix(1.0, 0.85 - drift, u_progress); 
            vec2 zoomedUv = (finalUv - 0.5) * zoomScale + 0.5;
            
// ==========================================
            // 💧 核心綻放：從中心向外擴散的水漣漪 (Center-Out Ripple)
            // ==========================================
            float p = u_transition;
            
            // 1. 【計算擴散半徑】：從 0 擴張到 1.5 (足以蓋住全螢幕角落)
            float waveFront = p * 1.5;
            
            // 2. 【圓形距離計算】：算出每個點距離螢幕中心的距離
            // 加入 sin(u_time) 微弱擾動，讓圓形邊緣帶有一點點活水的生命力，不至於死板
            float dist = distance(coverUv, vec2(0.5)) - waveFront;
            
            // 3. 【純淨物理漣漪】：使用阻尼正弦波，徹底消滅磚塊感
            float ripple = sin(dist * 35.0) * exp(-abs(dist) * 10.0);
            
            // 4. 【水滴折射】：光線沿著半徑方向產生折射扭曲
            // normalize(coverUv - 0.5) 確保扭曲是向外推開的
            vec2 rippleDir = normalize(coverUv - 0.5 + 0.0001); 
            vec2 uvOffset = rippleDir * ripple * 0.07 * sin(p * 3.14159);
            
            // 5. 【平滑遮罩】：內部為新圖 (mask=1)，外部為舊圖 (mask=0)
            float mask = smoothstep(0.05, -0.05, dist);

            // 讀取圖片，並加上漣漪折射
            vec4 oldDay = texture2D(u_day, coverUv + uvOffset);
            vec4 newDay = texture2D(u_day_next, coverUv + uvOffset);
            vec4 oldNight = texture2D(u_night, coverUv + uvOffset);
            vec4 newNight = texture2D(u_night_next, coverUv + uvOffset);

            vec4 dayColor = mix(oldDay, newDay, mask);
            vec4 nightColor = mix(oldNight, newNight, mask);
            
            // 6. 【水面高光】：給擴散的波紋邊緣加上一點點濕潤的閃光
            float highlight = smoothstep(0.01, 0.04, ripple) * 0.06 * sin(p * 3.14159);
            dayColor.rgb += highlight;
            nightColor.rgb += highlight;
            // ==========================================

            // ==========================================
            // 👇 原本的暮光調色邏輯 (繼續沿用，完全不破壞你的質感)
            // ==========================================
            float luma = dot(dayColor.rgb, vec3(0.299, 0.587, 0.114));
            float contrastLuma = smoothstep(0.1, 0.9, luma); 

            // 🌟 芙莉蓮的晨霧紫調色盤 (Frieren's Morning Fog)
            vec3 icePaper = vec3(0.89, 0.85, 0.94); // 亮部：透徹的極淡丁香紫 (取代原本偏灰的白)
            vec3 iceInk = vec3(0.28, 0.22, 0.45);   // 暗部：深邃的魔法藍紫 (取代原本偏濁的暗灰)
            vec3 iceBg = mix(iceInk, icePaper, contrastLuma);
            vec3 baseBg = mix(iceBg, dayColor.rgb, 0.12); // 🌟 稍微多透一點點原圖的彩度 (從 0.08 提升到 0.12)，洗掉死氣沉沉的感覺
            
            float colorRestore = clamp(totalReveal, 0.0, 1.0); 
            vec3 currentDayState = mix(baseBg, dayColor.rgb, colorRestore);

            currentDayState *= 0.95; 
            
            // (原本這邊還有一行 vec4 nightColor =... 已經被我們拔掉了，因為上面算過了！)
            float distToCenter = distance(vUv, vec2(0.5));
            float spotlight = smoothstep(0.8, 0.1, distToCenter);
            vec3 moonlightTint = vec3(0.85, 0.92, 1.0); 
            vec3 nightSpotlight = nightColor.rgb * moonlightTint * (spotlight * 1.8 + 0.15);

            vec3 finalRgb = mix(currentDayState, nightSpotlight, u_progress);
            vec4 finalColor = vec4(finalRgb, 1.0);

            float vignette = smoothstep(1.2, 0.2, distToCenter);
            finalColor.rgb *= mix(1.0, vignette, 0.8); 

            gl_FragColor = finalColor;
        }
    `,
    depthWrite: false
});

const bgMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bgMaterial);
bgScene.add(bgMesh);

let currentAudio = null;
let currentLang = null;
function playVoice(langCode) {
    // 🌟 核心防護：如果點擊的是同一個語言，且已經有音檔物件，就直接把進度歸零重播，絕對不要重新下載！
    if (currentAudio && currentLang === langCode) {
        currentAudio.currentTime = 0;
        currentAudio.play().catch(e => console.log("Voice playback failed"));
        return; 
    }
    
    // 如果是切換「不同」的語言，才暫停舊的，並下載新的
    if (currentAudio) { 
        currentAudio.pause(); 
        currentAudio.currentTime = 0; 
    }
    
    currentLang = langCode; // 更新當前語言紀錄
    currentAudio = new Audio(`myimg/love/voices/voice_${langCode}.mp3`);
    currentAudio.play().catch(e => console.log("Voice playback failed"));
}

// 🪄 新增：強制轉頭看你的專屬動畫 (安全換圖版)
// 🪄 新增：強制轉頭看你的專屬動畫 (安全輪詢版)
function forceCardTurn() {
    if (!selectedPivot) return;
    const cardMesh = selectedPivot.children[0];
    const cardId = cardMesh.userData.imgName.split('-')[2];
    const targetPath = `${BASE_IMAGE_PATH}base-shaky-${cardId}-turn.png`;
    
    // 1. 先暫停原本左右搖擺的動畫
    if (motionInterval) { clearInterval(motionInterval); motionInterval = null; }
    
    // 2. 🌟 終極解法：使用原本就在背景下載的預載圖片 (避免重複觸發下載衝突)
    const targetTex = preloadedTextures[targetPath];
    if (targetTex) {
        const applyTexture = () => {
            cardMesh.material.map = targetTex;
            cardMesh.material.needsUpdate = true;
            // 3. 兩秒後自動恢復原狀
            setTimeout(() => {
                if (selectedPivot && !isHoveringLargeCard) {
                    startCardMotionSystem();
                }
            }, 2000); 
        };

        // 如果圖片已經下載完 (.image 存在)，直接貼上；如果還沒，每 0.1 秒檢查一次
        if (targetTex.image) {
            applyTexture();
        } else {
            const checkInterval = setInterval(() => {
                if (targetTex.image) {
                    clearInterval(checkInterval);
                    applyTexture();
                }
            }, 100);
        }
    }
}

// 重新綁定三顆按鈕：播放語音 + 強制轉頭 + 防偷跑機制
document.getElementById('play-voice-btn').addEventListener('click', function() {
    if (!isRevealAnimationDone) return; // 🌟 守門員：面板還沒完全出來前，點擊無效！
    
    const code = this.getAttribute('data-code'); 
    if(code) { playVoice(code); forceCardTurn(); }
});

document.getElementById('play-zh-tw-btn').addEventListener('click', () => { 
    if (!isRevealAnimationDone) return; // 🌟 守門員
    
    playVoice('zh-TW'); forceCardTurn(); 
});

document.getElementById('play-tw-btn').addEventListener('click', () => { 
    if (!isRevealAnimationDone) return; // 🌟 守門員
    
    playVoice('nan-TW'); forceCardTurn(); 
});


const scene = new THREE.Scene();
scene.background = null; 
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
document.body.appendChild(renderer.domElement);

const sphereGroup = new THREE.Group();
scene.add(sphereGroup);

const particleGeo = new THREE.BufferGeometry();
const pCount = 2100; 
const pPos = new Float32Array(pCount * 3);
const pOpacities = new Float32Array(pCount);
const pPhases = new Float32Array(pCount);
const pSizes = new Float32Array(pCount);

for(let i=0; i<pCount; i++) {
    pPos[i*3] = (Math.random() - 0.5) * 120;
    pPos[i*3+1] = (Math.random() - 0.5) * 120;
    pPos[i*3+2] = (Math.random() - 0.5) * 120;
    pOpacities[i] = Math.random(); 
    pPhases[i] = Math.random() * Math.PI * 2; 
    
    if (Math.random() > 0.9) {
        pSizes[i] = Math.random() * 50.0 + 25.0; 
    } else {
        pSizes[i] = Math.random() * 15.0 + 5.0;  
    }
}

particleGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
particleGeo.setAttribute('aOpacity', new THREE.BufferAttribute(pOpacities, 1));
particleGeo.setAttribute('aPhase', new THREE.BufferAttribute(pPhases, 1));
particleGeo.setAttribute('aSize', new THREE.BufferAttribute(pSizes, 1));

const particleMat = new THREE.ShaderMaterial({
    uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(0xffba70) } 
    },
    vertexShader: `
        attribute float aOpacity;
        attribute float aPhase;
        attribute float aSize;
        varying float vOpacity;
        uniform float uTime;
        void main() {
            vOpacity = aOpacity * (0.4 + 0.6 * sin(uTime * 1.5 + aPhase));
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = aSize * (20.0 / -mvPosition.z);
            gl_Position = projectionMatrix * mvPosition;
        }
    `,
    fragmentShader: `
        uniform vec3 uColor;
        varying float vOpacity;
        void main() {
            float dist = distance(gl_PointCoord, vec2(0.5));
            if(dist > 0.5) discard;
            float alpha = pow(1.0 - (dist * 2.0), 2.0) * vOpacity;
            gl_FragColor = vec4(uColor, alpha);
        }
    `,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
});
const particles = new THREE.Points(particleGeo, particleMat);
scene.add(particles);

const cometCanvas = document.createElement('canvas');
cometCanvas.width = 64; cometCanvas.height = 64;
const ctxC = cometCanvas.getContext('2d');
const gradC = ctxC.createRadialGradient(32, 32, 0, 32, 32, 32);

// 🌟 移植高對比魔法：給它極亮的白心，配上極深的邊緣！
gradC.addColorStop(0, 'rgba(255, 255, 255, 1)');      // 極致白熱核心
gradC.addColorStop(0.1, 'rgba(255, 200, 0, 1)');      // 瞬間接上明亮黃金
gradC.addColorStop(0.3, 'rgba(255, 60, 0, 0.9)');     // 濃郁血橘色糖衣
gradC.addColorStop(1, 'rgba(150, 0, 0, 0)');          // 邊緣消散

ctxC.fillStyle = gradC;
ctxC.fillRect(0, 0, 64, 64);
const cometTex = new THREE.CanvasTexture(cometCanvas);
const cometHeadMat = new THREE.SpriteMaterial({ map: cometTex, blending: THREE.AdditiveBlending, transparent: true, opacity: 0 });
const cometHead = new THREE.Sprite(cometHeadMat);
cometHead.scale.set(8, 8, 1); 

const SPARK_COUNT = 4500; 
const sparkGeo = new THREE.BufferGeometry();
const sparkPos = new Float32Array(SPARK_COUNT * 3);
const sparkLife = new Float32Array(SPARK_COUNT); 
const sparkVels = new Float32Array(SPARK_COUNT * 3); 

sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
sparkGeo.setAttribute('aLife', new THREE.BufferAttribute(sparkLife, 1));

const sparkMat = new THREE.ShaderMaterial({
    uniforms: {
        // 🌟 底色必須用「深紅橘」，這樣邊緣才夠深邃，不會被白天的天空吃掉
        uColorStart: { value: new THREE.Color(0xff2200) }, // 極致紅橘
        uColorEnd: { value: new THREE.Color(0x880000) }    // 深暗紅
    },
    vertexShader: `
        attribute float aLife;
        varying float vLife;
        void main() {
            vLife = aLife;
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            // 🌟 稍微把粒子放大一點點，讓星塵的顆粒感更清晰銳利
            gl_PointSize = (5.0 + aLife * 35.0) * (20.0 / -mvPosition.z); 
            gl_Position = projectionMatrix * mvPosition;
        }
    `,
    fragmentShader: `
        uniform vec3 uColorStart;
        uniform vec3 uColorEnd;
        varying float vLife;
        void main() {
            if (vLife <= 0.0) discard;
            float dist = distance(gl_PointCoord, vec2(0.5));
            if(dist > 0.5) discard;
            
            // 1. 取得外圍的「深橘色糖衣」底色
            vec3 baseColor = mix(uColorEnd, uColorStart, vLife);
            
            // 🌟 2. 【移植 LOGO 的魔法：計算核心區域】
            // 讓粒子正中心 15% 的範圍被標記為核心
            float coreArea = smoothstep(0.15, 0.0, dist);
            
            // 🌟 3. 將耀眼的「高溫黃白光」注入核心！
            // 這樣每顆火花中心會是極亮黃，但外圍邊緣依然是完美的深紅橘色
            vec3 finalColor = mix(baseColor, vec3(1.0, 0.9, 0.4), coreArea * vLife);
            
            // 4. 整體亮度催上去 (放大 1.8 倍對抗白天背景)
            finalColor *= 1.8;
            
            // 5. 100% 保留你最愛的那種「柔和脫線、自然斷裂」的透明度邊緣！
            // 稍微把 0.5 提亮到 0.6，讓整體不會太透明
            float alpha = pow(1.0 - (dist * 2.0), 1.2) * vLife * 0.6;
            
            gl_FragColor = vec4(finalColor, alpha);
        }
    `,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
});

const sparklerSystem = new THREE.Points(sparkGeo, sparkMat);
const cometGroup = new THREE.Group();
cometGroup.add(cometHead);
cometGroup.add(sparklerSystem);
sphereGroup.add(cometGroup);

let sparkIndex = 0;
let cometActive = false;
let isFirstFrameOfComet = false;
let cometParams = { t: 0 };
let cometQuat = new THREE.Quaternion();
let lastCometPos = new THREE.Vector3(); 

function shootComet() {
    if (isRevealing || isClosing || document.getElementById('ui-container').classList.contains('active')) {
        setTimeout(shootComet, 3000);
        return;
    }

    cometActive = true;
    isFirstFrameOfComet = true;
    cometParams.t = 0;
    cometHeadMat.opacity = 1.0; 

    cometQuat.setFromEuler(new THREE.Euler(
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2
    ));

    new TWEEN.Tween(cometParams)
        // 🌟 1. 變慢：從 6000 (6秒) 大幅延長到 12000 (12秒)，讓它優雅地飛
        .to({ t: 1 }, 8000) 
        .easing(TWEEN.Easing.Quadratic.InOut) 
        .onComplete(() => {
            cometActive = false;
            new TWEEN.Tween(cometHeadMat).to({ opacity: 0 }, 500).start();
            
            // 🌟 2. 減短沒出現的時間：原本要等 1~3 秒，現在改成只等 0.5~1 秒就馬上再飛出來！
            setTimeout(shootComet, 500 + Math.random() * 500);
        })
        .start();
}

const totalCards = 75; 
const sphereRadius = 35.2; 
const cardWidth = 8;  
const cardHeight = 8.6;   
const BASE_IMAGE_PATH = 'myimg/love/';
const preloadedTextures = {};

function createRoundedAlphaMap(width, height, radius) {
    const canvas = document.createElement('canvas'); canvas.width = 1024; canvas.height = 1024 * (height / width);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#fff'; 
    const r = radius * (canvas.width / width); const x = 0, y = 0, w = canvas.width, h = canvas.height;
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath(); ctx.fill();
    const texture = new THREE.CanvasTexture(canvas); texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return texture;
}

const roundedAlphaMap = createRoundedAlphaMap(cardWidth, cardHeight, 0.25);
const uniqueImageNames = [];
for (let i = 0; i <= 74; i++) {
    const formattedId = String(i).padStart(2, '0');
    const randomPose = ['left', 'center', 'right'][Math.floor(Math.random() * 3)];
    uniqueImageNames.push(`base-shaky-${formattedId}-${randomPose}.png`);
}
function shuffle(a) { for (let i=a.length-1; i>0; i--) { const j=Math.floor(Math.random()*(i+1)); [a[i], a[j]]=[a[j], a[i]]; } }
shuffle(uniqueImageNames);

for (let i = 0; i < totalCards; i++) {
    const t = i / totalCards;
    const incl = Math.acos(1 - 2 * t);
    const azim = 2 * Math.PI * ((1 + Math.sqrt(5)) / 2) * i;
    const x = sphereRadius * Math.sin(incl) * Math.cos(azim);
    const y = sphereRadius * Math.sin(incl) * Math.sin(azim);
    const z = sphereRadius * Math.cos(incl);

    const pivot = new THREE.Group();
    
    pivot.position.set(x, y, z); 
    pivot.lookAt(0, 0, 0); 
    const targetQuat = pivot.quaternion.clone();

    pivot.userData = { 
        originalLocalPos: new THREE.Vector3(x, y, z), 
        originalLocalQuat: targetQuat 
    };

    pivot.position.set(0, 0, 0); 
    pivot.rotation.set(Math.random() * Math.PI * 2, Math.random() * Math.PI * 2, Math.random() * Math.PI * 2);

    sphereGroup.add(pivot);

    const material = new THREE.MeshBasicMaterial({ 
        map: textureLoader.load(`${BASE_IMAGE_PATH}${uniqueImageNames[i]}`), 
        alphaMap: roundedAlphaMap, alphaTest: 0.1, side: THREE.DoubleSide, transparent: true, opacity: 0.0 
    });
    const card = new THREE.Mesh(new THREE.PlaneGeometry(cardWidth, cardHeight), material);
    pivot.add(card);

    // 🌟 1. 專屬邊框遮罩：解決圓角被拉伸變粗的問題 (半徑從 0.25 加大到 0.3)
    const borderAlphaMap = createRoundedAlphaMap(cardWidth + 0.15, cardHeight + 0.15, 0.29);

    const borderMat = new THREE.MeshBasicMaterial({ 
        color: 0xffffff, 
        alphaMap: borderAlphaMap, // 👈 換成這張專屬遮罩！
        alphaTest: 0.1, 
        transparent: true, 
        opacity: 0, 
        side: THREE.FrontSide,
        blending: THREE.AdditiveBlending 
    });
    
    const borderMesh = new THREE.Mesh(new THREE.PlaneGeometry(cardWidth + 0.15, cardHeight + 0.15), borderMat);
    borderMesh.name = "whiteBorder";
    borderMesh.position.set(-0.03, 0, -0.05); 
    borderMesh.renderOrder = 0;
    card.renderOrder = 1;
    card.add(borderMesh);
    
    card.userData = { originalScale: new THREE.Vector3(1, 1, 1), imgName: uniqueImageNames[i], pivot: pivot }; 


}

function playIntro() {
    const fog = document.getElementById('intro-fog');
    
    new TWEEN.Tween({opacity: 1}).to({opacity: 0}, 3500)
        .easing(TWEEN.Easing.Quadratic.InOut)
        .onUpdate(obj => fog.style.opacity = obj.opacity)
        .onComplete(() => fog.style.display = 'none')
        .start();

    sphereGroup.children.forEach((pivot, index) => {
        if (pivot === cometGroup) return;

        setTimeout(() => {
            new TWEEN.Tween(pivot.position)
                .to(pivot.userData.originalLocalPos, 3000)
                .easing(TWEEN.Easing.Cubic.Out).start();
                
            const startQ = pivot.quaternion.clone();
            new TWEEN.Tween({ t: 0 }).to({ t: 1 }, 3000)
                .easing(TWEEN.Easing.Cubic.Out)
                .onUpdate(function(obj) {
                    pivot.quaternion.copy(startQ).slerp(pivot.userData.originalLocalQuat, obj.t);
                }).start();

            new TWEEN.Tween(pivot.children[0].material)
                .to({opacity: 1.0}, 2500).start();
        }, index * 25); 
    });

    setTimeout(shootComet, 2000);
}

// 等待 loveOpening.js 傳來「開場結束」的廣播訊號，才啟動 3D 畫廊！
let isGalleryActive = false; // 🌟 新增保險絲



let isRevealing = false; let isRevealAnimationDone = false; let isClosing = false; let selectedPivot = null; 
const mouse = new THREE.Vector2(); const raycaster = new THREE.Raycaster(); 
let motionInterval = null; let motionStep = 0; const motionSequence = ['left', 'center', 'right', 'center']; 
let isHoveringLargeCard = false; let floatingFactor = { value: 0 }; 
let isDragging = false; let previousMousePosition = { x: 0, y: 0 };
let trailIndex = 0; 

function updateCameraZ() {
    const h = window.innerHeight; const targetH = h - 160; if (targetH <= 0) return;
    const fov = (camera.fov * Math.PI) / 180;
    const visible3D = ((sphereRadius + 3.6) * 2 * h) / targetH;
    
    // 🌟 針對手機版稍微把攝影機拉遠一點點 (1.05 -> 1.3)，讓卡片不會切到太多
    const mobileZoomOut = window.innerWidth <= 1024 ? 1.6 : 1.05;
    camera.position.z = ((visible3D / 2) / Math.tan(fov / 2)) * mobileZoomOut; 
}

// 💻 電腦滑鼠點擊 (同步升級)
window.addEventListener('mousedown', (e) => {
    if (!isGalleryActive) return;

    const isAnimationLocked = (isRevealing && !isRevealAnimationDone) || isClosing;
    if (isAnimationLocked) return;

    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

    if (isRevealing) {
        // 🌟 先檢查是不是點到大卡片！
        raycaster.setFromCamera(mouse, camera);
        if (selectedPivot) {
            const hits = raycaster.intersectObject(selectedPivot.children[0], true);
            if (hits.length > 0) {
                // ✅ 點到大卡片了：發出聲音並轉頭，然後「強制中斷 (return)」不讓它收回！
                const langCode = document.getElementById('play-voice-btn').getAttribute('data-code');
                if (langCode) { playVoice(langCode); forceCardTurn(); }
                return; 
            }
        }

        // 只有點到背景星空 (沒點到卡片)，才觸發關閉
        if (e.target.tagName.toLowerCase() === 'canvas') {
            closeRevealSequence();
        }
        return;
    }

    // --- 原本靜止圓球狀態下的抽卡邏輯 ---
    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObjects(scene.children, true);
    const found = hits.find(hit => hit.object.userData && hit.object.userData.pivot);

    if (found) {
        selectedPivot = found.object.userData.pivot;
        triggerRevealSequence();
    } else {
        isDragging = true;
    }
});

window.addEventListener('mouseup', () => { isDragging = false; });
window.addEventListener('mouseleave', () => { isDragging = false; });

window.addEventListener('mousemove', (e) => {
    bgUniforms.u_trail.value[trailIndex].set(e.clientX / window.innerWidth, 1.0 - (e.clientY / window.innerHeight), 1.0);
    trailIndex = (trailIndex + 1) % TRAIL_LENGTH; 

    mouse.x = (e.clientX / window.innerWidth) * 2 - 1; 
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

    if (isDragging && !isRevealing) {
        const deltaX = e.clientX - previousMousePosition.x;
        const deltaY = e.clientY - previousMousePosition.y;
        sphereGroup.rotation.y += deltaX * 0.005;
        sphereGroup.rotation.x += deltaY * 0.005; 
    }
    previousMousePosition = { x: e.clientX, y: e.clientY };

    if (!isRevealing) {
        raycaster.setFromCamera(mouse, camera);
        const hits = raycaster.intersectObjects(scene.children, true);
        const found = hits.find(hit => hit.object.userData && hit.object.userData.pivot);
        document.body.style.cursor = found ? 'pointer' : (isDragging ? 'grabbing' : 'grab');
    } else if (isRevealAnimationDone && !isClosing && selectedPivot) {
        raycaster.setFromCamera(mouse, camera);
        const hits = raycaster.intersectObject(selectedPivot.children[0], true);
        if (hits.length > 0) {
            document.body.style.cursor = 'pointer';
            if (!isHoveringLargeCard) {
                isHoveringLargeCard = true;
                if (motionInterval) clearInterval(motionInterval); motionInterval = null;
                
                const cardId = selectedPivot.children[0].userData.imgName.split('-')[2];
                const targetPath = `${BASE_IMAGE_PATH}base-shaky-${cardId}-turn.png`;
                const targetTex = preloadedTextures[targetPath];
                
                // 🌟 同樣使用輪詢機制，等待背景下載完成
                if (targetTex) {
                    const applyHoverTex = () => {
                        // 確保載入完成時，滑鼠還停留在卡片上才換圖
                        if (isHoveringLargeCard && selectedPivot) {
                            selectedPivot.children[0].material.map = targetTex;
                            selectedPivot.children[0].material.needsUpdate = true;
                        }
                    };

                    if (targetTex.image) {
                        applyHoverTex();
                    } else {
                        const checkInterval = setInterval(() => {
                            if (targetTex.image) {
                                clearInterval(checkInterval);
                                applyHoverTex();
                            }
                        }, 100);
                    }
                }

                const langCode = document.getElementById('play-voice-btn').getAttribute('data-code');
                if (langCode) playVoice(langCode);
            }
        } else {
            document.body.style.cursor = 'default';
            if (isHoveringLargeCard) { isHoveringLargeCard = false; startCardMotionSystem(); }
        }
    }
});

// 📱 手機觸控開始
window.addEventListener('touchstart', (e) => {
    if (!isGalleryActive) return;
    
    // 🛡️ 動畫防護罩：正在飛的時候不准亂動
    const isAnimationLocked = (isRevealing && !isRevealAnimationDone) || isClosing;
    if (isAnimationLocked) return;

    const touch = e.touches[0];
    mouse.x = (touch.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(touch.clientY / window.innerHeight) * 2 + 1;

    if (!isRevealing) {
        raycaster.setFromCamera(mouse, camera);
        const hits = raycaster.intersectObjects(scene.children, true);
        const found = hits.find(hit => hit.object.userData && hit.object.userData.pivot);
        
        if (found) {
            // 🌟 點到小圓球卡片：阻止幽靈點擊，啟動抽卡
            if (e.target.tagName.toLowerCase() === 'canvas') e.preventDefault();
            selectedPivot = found.object.userData.pivot;
            triggerRevealSequence();
        } else {
            isDragging = true;
            previousMousePosition = { x: touch.clientX, y: touch.clientY };
        }
    } else {
        raycaster.setFromCamera(mouse, camera);
        if (selectedPivot) {
            const hits = raycaster.intersectObject(selectedPivot.children[0], true);
            if (hits.length > 0) {
                // ✅ 點到 3D 大圖：阻止幽靈點擊，發出聲音！(絕對不收回)
                if (e.target.tagName.toLowerCase() === 'canvas') e.preventDefault();
                
                const langCode = document.getElementById('play-voice-btn').getAttribute('data-code');
                if (langCode) { playVoice(langCode); forceCardTurn(); }
            } else {
                // ✅ 點到旁邊黑底星空：阻止幽靈點擊，乖乖收回卡片
                if (e.target.tagName.toLowerCase() === 'canvas') {
                    e.preventDefault();
                    closeRevealSequence();
                }
            }
        }
    }
}, { passive: false });

// 📱 手機觸控移動 (取代 mousemove)
window.addEventListener('touchmove', (e) => {
    if (!isGalleryActive) return;
    const touch = e.touches[0];

    // 🌟 背景水彩波紋同步支援手指滑動
    bgUniforms.u_trail.value[trailIndex].set(touch.clientX / window.innerWidth, 1.0 - (touch.clientY / window.innerHeight), 1.0);
    trailIndex = (trailIndex + 1) % TRAIL_LENGTH;

    if (isDragging && !isRevealing) {
        const deltaX = touch.clientX - previousMousePosition.x;
        const deltaY = touch.clientY - previousMousePosition.y;
        
        // 旋轉圓球
        sphereGroup.rotation.y += deltaX * 0.005;
        sphereGroup.rotation.x += deltaY * 0.005;
        
        previousMousePosition = { x: touch.clientX, y: touch.clientY };
    }
}, { passive: false });

// 📱 手機觸控結束 (取代 mouseup)
window.addEventListener('touchend', () => {
    isDragging = false;
});

const uiContainer = document.getElementById('ui-container');
const mainPlayBtn = document.getElementById('play-voice-btn'); 

function triggerRevealSequence() {
    // 🌟 面板出現時：如果是手機/平板版 (1024以下)，版權字優雅淡出
    const cp = document.getElementById('copyright');
    if (cp) cp.style.opacity = (window.innerWidth <= 1024) ? '0' : '1';

    const ft = document.querySelector('footer');
    if (ft) {
        ft.style.opacity = (window.innerWidth <= 1024) ? '0' : '1';
        // 🌟 核心修復：不僅變透明，還要讓它無法被點擊，並把 Z-index 降到最底層！
        ft.style.pointerEvents = (window.innerWidth <= 1024) ? 'none' : 'auto';
        ft.style.zIndex = (window.innerWidth <= 1024) ? '-1' : '9999';
    }

    // 🌟 物理級解法 1：只有當玩家真的點擊卡片時，才把隱形斗篷拿掉！
    document.getElementById('ui-container').style.display = '';

    isRevealing = true; isClosing = false; isRevealAnimationDone = false; isHoveringLargeCard = false;
    floatingFactor.value = 0; 
    
    // 🌟 每次抽新卡，強制關閉數據抽屜，把按鈕文字改回 Decode Destiny
    const infoPanelState = document.getElementById('info-panel');
    if (infoPanelState) infoPanelState.classList.remove('show-details');
    const decodeTextState = document.getElementById('decode-text');
    if (decodeTextState) decodeTextState.innerText = '✧ Decode Destiny';

    new TWEEN.Tween(bgUniforms.u_progress).to({ value: 1.0 }, 2000).easing(TWEEN.Easing.Cubic.InOut).start();

    // 🌟 記憶體救星：使用者點了這張卡，我們才去下載它的其他姿勢圖片！
    const cardId = selectedPivot.children[0].userData.imgName.split('-')[2];
    ['left', 'center', 'right', 'turn'].forEach(pose => {
        const path = `${BASE_IMAGE_PATH}base-shaky-${cardId}-${pose}.png`;
        if(!preloadedTextures[path]) preloadedTextures[path] = textureLoader.load(path);
    });

// ==========================================
    // 動態載入資料庫的內容 (🌟加入 SSR 判斷邏輯 & 主題切換)
    // ==========================================
    
    // 🧹 1. 每次抽卡前，先把面板洗乾淨 (移除所有特殊主題的 Class)
    const infoPanel = document.getElementById('info-panel');
    infoPanel.classList.remove('theme-goodvibes', 'theme-lucky', 'theme-ssr', 'theme-chaos');


    // 3. 判斷這張卡是不是 SSR 隱藏版？
    if (ssrFrierenData[cardId]) {
        // 👑 抽中 SSR 卡！(讀取專屬固定資料)
        const ssr = ssrFrierenData[cardId];
        
        // ✨ 為面板穿上 SSR 專屬的蒼月草藍光戰袍
        infoPanel.classList.add('theme-ssr');
        
        // 💎 強制竄改右上角的標題為 ETERNAL MEMORY
        const titleElement = document.querySelector('.panel-title');
        if (titleElement) titleElement.innerText = "ETERNAL MEMORY";

        document.getElementById('love-declaration').innerHTML = `<div><span style="color: rgba(184, 138, 49, 0.5); font-size: 1.2em; margin-right: 2px; font-family: serif;">"</span>${ssr.text}<span style="color: rgba(184, 138, 49, 0.5); font-size: 1.2em; margin-left: 2px; font-family: serif;">"</span></div>`;
        document.getElementById('love-author').innerText = ssr.author;
        document.getElementById('love-flower').innerText = ssr.flower;
        document.getElementById('love-number').innerText = ssr.number;
        document.getElementById('love-item').innerText = ssr.item;
        document.getElementById('love-color').innerText = ssr.color;
        
    } else {
        // 🎲 抽中普通卡！(當個梭哈賭徒，全隨機)
        const randomPoem = shakyData.poems[Math.floor(Math.random() * shakyData.poems.length)];
        
        // ✨ 根據抽到的文字風格，動態決定面板要穿什麼衣服！
        if (randomPoem.style === "Good Vibes") {
            infoPanel.classList.add('theme-goodvibes');
        } else if (randomPoem.style === "Super Lucky") {
            infoPanel.classList.add('theme-lucky');
        } else if (randomPoem.style === "Paanz Chaos") {
            infoPanel.classList.add('theme-chaos');
        }

        // 恢復預設的標題 LOVE PASSPORT
        const titleElement = document.querySelector('.panel-title');
        if (titleElement) titleElement.innerText = "LOVE PASSPORT";

        document.getElementById('love-declaration').innerHTML = `<div><span style="color: rgba(184, 138, 49, 0.5); font-size: 1.2em; margin-right: 2px; font-family: serif;">"</span>${randomPoem.text}<span style="color: rgba(184, 138, 49, 0.5); font-size: 1.2em; margin-left: 2px; font-family: serif;">"</span></div>`;
        document.getElementById('love-author').innerText = randomPoem.author;

        document.getElementById('love-flower').innerText = shakyData.flowers[Math.floor(Math.random() * shakyData.flowers.length)];
        document.getElementById('love-number').innerText = shakyData.numbers[Math.floor(Math.random() * shakyData.numbers.length)];
        document.getElementById('love-item').innerText = shakyData.items[Math.floor(Math.random() * shakyData.items.length)];
        document.getElementById('love-color').innerText = shakyData.colors[Math.floor(Math.random() * shakyData.colors.length)];
    }

// 4. 系統隨機生成的「相遇座標」與「契合頻率」
    document.getElementById('love-gps').innerText = `${(Math.random() * 90).toFixed(1)}°N, ${(Math.random() * 180).toFixed(1)}°E`;
    document.getElementById('love-hz').innerText = `${Math.floor(Math.random() * 400) + 100} Hz`;

    // 🌟 動態字級平衡：自動檢查剛剛填入的字數是否超過 135 個字母 (約 4 行)
    const poetryEl = document.getElementById('love-declaration');
    // 使用 innerText 可以精準只算純文字，不包含 HTML 標籤
    if (poetryEl.innerText.length > 100) {
        poetryEl.classList.add('text-compact'); // 字太多，啟動縮小模式
    } else {
        poetryEl.classList.remove('text-compact'); // 字數正常，維持完美大小
    }

    // 5. 語言跟語音也是隨機配對
    const randomLang = shakyData.languages[Math.floor(Math.random() * shakyData.languages.length)];
    mainPlayBtn.innerHTML = `<span class="play-icon">►</span> <span class="flag-icon">${randomLang.flag}</span> ${randomLang.text} <span style="opacity: 0.7; font-size: 0.9em; margin-left: 4px;">(${randomLang.name})</span>`;
    mainPlayBtn.setAttribute('data-code', randomLang.code);
    // ==========================================

    const nightTint = {r: 0.5, g: 0.6, b: 0.9}; 
    const activeTint = {r: 0.94, g: 0.96, b: 1.0}; 

    sphereGroup.children.forEach(pivot => { 
        if (pivot !== selectedPivot && pivot !== cometGroup) {
            new TWEEN.Tween(pivot.children[0].material).to({ opacity: 0.9 }, 1000).start(); 
            new TWEEN.Tween(pivot.children[0].material.color).to(nightTint, 2000).easing(TWEEN.Easing.Cubic.InOut).start();
        }
    });
// 🌟 讓飛出來的大卡牌變成 85% 半透明 (數字可微調，0.85 是毛玻璃黃金比例)
    new TWEEN.Tween(selectedPivot.children[0].material).to({ opacity: 0.97 }, 2000).easing(TWEEN.Easing.Cubic.InOut).start();

    selectedPivot.scale.set(1, 1, 1);

    new TWEEN.Tween(sphereGroup.scale).to({ x: 1.8, y: 1.8, z: 1.8 }, 2000).easing(TWEEN.Easing.Cubic.InOut).start();
    new TWEEN.Tween(sphereGroup.rotation).to({ y: sphereGroup.rotation.y + Math.PI * 4 }, 2000).easing(TWEEN.Easing.Cubic.InOut).start();
// 🌟 1. 取得真實視窗尺寸
    const ww = window.innerWidth;
    const isMobileUI = ww <= 1024;

    // 🌟 2. 圓球退開的位置
    const sphereTargetX = isMobileUI ? 0 : 38;
    const sphereTargetY = isMobileUI ? -25 : 0; 

    // 🌟 3. 純手工絕對斷點控制台
    let cardTargetX = 0;
    let cardTargetY = 0;
    let cardScale = 1;

    // 🌟 取得目前視窗的高度，用來判斷是否為全螢幕
    const wh = window.innerHeight;

    if (ww >= 1920 && wh >= 1000) {
        // ★ 1920 【全螢幕狀態】 (高度大於1000)：卡片不要那麼巨大
        cardTargetX = -20; 
        cardTargetY = 0;
        cardScale = 2.7;   // 👈 把這裡調小 (例如 2.8 或 2.6)，直到視覺剛好
    }
    else if (ww >= 1920) {
        // ★ 1920 【一般視窗化】 (原本的設定，完全不動它)
        cardTargetX = -20; 
        cardTargetY = 0;
        cardScale = 3.4;   
    } 
    else if (ww >= 1600) {
        // ★ 1600 大螢幕：圖形放大
        cardTargetX = -24; 
        cardTargetY = 0;
        cardScale = 3.8;   // 🌟 放大
    }
    else if (ww >= 1440) {
        // ★ 1440 一般筆電：CSS 右邊距縮小了，圖稍微縮小，用力往左推
        cardTargetX = -24; 
        cardTargetY = 0;
        cardScale = 3.5;   
    }
    else if (ww >= 1200) {
        // ★ 1440 一般筆電：CSS 右邊距縮小了，圖稍微縮小，用力往左推
        cardTargetX = -23; 
        cardTargetY = 0;
        cardScale = 2.8;   
    }
    else if (ww > 1024) {
        // ★ 1440 小筆電
        cardTargetX = -22; 
        cardTargetY = 0;
        cardScale = 3.4;   // 🌟 恢復原本滿意的比例
    } 
    else if (ww >= 768) {
        // ★ 1024 和 768 平板：面板在下，圖置中往上飛
        cardTargetX = 0;   
        cardTargetY = 26;  
        cardScale = 3.4;   
    } 
    else {
        // ★ 手機區間 (ww < 768)
        cardTargetX = 0;
        
        if (window.innerHeight >= 850) {
            // 430, 412 等長型手機 (如 iPhone Pro Max)
            cardTargetY = 32;  
            cardScale = 3.4;   
        } else {
            // 360, 390 等短型手機 (如 三星 S8+)
            // 🌟 根據你的要求：圖再上去 15px (Y從22提升到34)，並且圖形再稍微放大
            cardTargetY = 34.5;  
            cardScale = 3.5;   
        }
    }

    new TWEEN.Tween(sphereGroup.scale).to({ x: 1.8, y: 1.8, z: 1.8 }, 2000).easing(TWEEN.Easing.Cubic.InOut).start();
    new TWEEN.Tween(sphereGroup.rotation).to({ y: sphereGroup.rotation.y + Math.PI * 4 }, 2000).easing(TWEEN.Easing.Cubic.InOut).start();
    
    // 套用智慧圓球座標
    new TWEEN.Tween(sphereGroup.position).to({ x: sphereTargetX, y: sphereTargetY, z: -15 }, 2000).easing(TWEEN.Easing.Cubic.InOut).start(); 

    scene.attach(selectedPivot); 
    // 套用智慧卡片座標
    new TWEEN.Tween(selectedPivot.position).to({ x: cardTargetX, y: cardTargetY, z: 45 }, 2000).easing(TWEEN.Easing.Cubic.InOut).start();
    
    const startQ = selectedPivot.quaternion.clone();
    const targetQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0));
    new TWEEN.Tween({ t: 0 }).to({ t: 1 }, 2000).easing(TWEEN.Easing.Cubic.InOut)
        .onUpdate(function(obj) { selectedPivot.quaternion.copy(startQ).slerp(targetQ, obj.t); }).start();

    const targetRotY = (Math.round(selectedPivot.children[0].rotation.y / (Math.PI * 2)) * (Math.PI * 2)) + (Math.PI * 4); 
    new TWEEN.Tween(selectedPivot.children[0].rotation).to({ x: 0, y: targetRotY, z: 0 }, 2000).easing(TWEEN.Easing.Quadratic.InOut).start();

    const borderMesh = selectedPivot.children[0].getObjectByName("whiteBorder");
    if (borderMesh) new TWEEN.Tween(borderMesh.material).to({ opacity: 0.12 }, 1500).easing(TWEEN.Easing.Cubic.InOut).start();

    // 套用智慧卡片放大尺寸 (cardScale)
    new TWEEN.Tween(selectedPivot.children[0].scale).to({ x: cardScale, y: cardScale, z: cardScale }, 2000).easing(TWEEN.Easing.Cubic.InOut).onComplete(() => {
        uiContainer.classList.add('active'); isRevealAnimationDone = true; startCardMotionSystem();
        new TWEEN.Tween(floatingFactor).to({ value: 1 }, 1000).start();
    }).start();
}

function startCardMotionSystem() {
    if (!selectedPivot || isHoveringLargeCard) return;
    const cardMesh = selectedPivot.children[0];
    const cardId = cardMesh.userData.imgName.split('-')[2];
    
    if(motionInterval) clearInterval(motionInterval);
    
    motionInterval = setInterval(() => {
        motionStep = (motionStep + 1) % motionSequence.length;
        const pose = motionSequence[motionStep];
        
        // 🌟 1. 先把要換的目標圖片抓出來
        const targetTex = preloadedTextures[`${BASE_IMAGE_PATH}base-shaky-${cardId}-${pose}.png`];
        
        // 🌟 2. 核心煞車：確定這張圖真的下載好了 (.image 存在)，才貼上去！
        // 如果還沒下載好，就什麼都不做，等下一個 0.1 秒再說
        if (targetTex && targetTex.image) {
            cardMesh.material.map = targetTex;
            cardMesh.material.needsUpdate = true; // 確保 Three.js 知道材質更新了
        }
    }, 100); 
}

function closeRevealSequence() {
    // 🛡️ 強化防護：必須等卡片「完全就定位」，才允許觸發關閉程序！
    if (!isRevealing || isClosing || !isRevealAnimationDone) return; 

    // 🌟 面板關閉時：版權字優雅淡入回歸
    const cp = document.getElementById('copyright');
    if (cp) cp.style.opacity = '1';

    const ft = document.querySelector('footer');
    if (ft) {
        ft.style.opacity = '1';
        // 🌟 核心修復：面板收合時，恢復 Footer 的點擊能力與原始層級
        ft.style.pointerEvents = 'auto';
        ft.style.zIndex = '9999';
    }
    
    isClosing = true; 
    uiContainer.classList.remove('active'); 
    new TWEEN.Tween(floatingFactor).to({ value: 0 }, 300).start(); 

    new TWEEN.Tween(bgUniforms.u_progress).to({ value: 0.0 }, 1500).easing(TWEEN.Easing.Cubic.InOut).start();

    if (motionInterval) clearInterval(motionInterval); motionInterval = null; 
    
    if (selectedPivot) { 
        const borderMesh = selectedPivot.children[0].getObjectByName("whiteBorder");
        if (borderMesh) new TWEEN.Tween(borderMesh.material).to({ opacity: 0.0 }, 500).start();

        selectedPivot.children[0].material.map = textureLoader.load(`${BASE_IMAGE_PATH}${selectedPivot.children[0].userData.imgName}`); 
        new TWEEN.Tween(selectedPivot.children[0].position).to({ y: 0 }, 500).start();
    }

    sphereGroup.attach(selectedPivot); 
    
    new TWEEN.Tween(selectedPivot.scale).to({ x: 1, y: 1, z: 1 }, 1500).easing(TWEEN.Easing.Cubic.InOut).start();

    new TWEEN.Tween(sphereGroup.scale).to({ x: 1, y: 1, z: 1 }, 1500).easing(TWEEN.Easing.Cubic.InOut).start();
    new TWEEN.Tween(sphereGroup.position).to({ x: 0, y: 0, z: 0 }, 1500).easing(TWEEN.Easing.Cubic.InOut).start();
    new TWEEN.Tween(sphereGroup.rotation).to({ y: sphereGroup.rotation.y - Math.PI * 4 }, 1500).easing(TWEEN.Easing.Cubic.InOut).start();
    
    const normalTint = {r: 1.0, g: 1.0, b: 1.0}; 
    
    sphereGroup.children.forEach(pivot => { 
        if (pivot !== selectedPivot && pivot !== cometGroup) {
            new TWEEN.Tween(pivot.children[0].material).to({ opacity: 1.0 }, 1500).start(); 
            new TWEEN.Tween(pivot.children[0].material.color).to(normalTint, 1500).easing(TWEEN.Easing.Cubic.InOut).start();
        }
    });

    new TWEEN.Tween(selectedPivot.position).to(selectedPivot.userData.originalLocalPos, 1500).easing(TWEEN.Easing.Cubic.InOut).start();
    const startReturnQ = selectedPivot.quaternion.clone();
    new TWEEN.Tween({ t: 0 }).to({ t: 1 }, 1500).easing(TWEEN.Easing.Cubic.InOut)
        .onUpdate(function(obj) { selectedPivot.quaternion.copy(startReturnQ).slerp(selectedPivot.userData.originalLocalQuat, obj.t); }).start();

    new TWEEN.Tween(selectedPivot.children[0].rotation).to({ x: 0, y: selectedPivot.children[0].rotation.y - (Math.PI * 4), z: 0 }, 1500).easing(TWEEN.Easing.Quadratic.InOut).start();
    new TWEEN.Tween(selectedPivot.children[0].scale).to({ x: 1, y: 1, z: 1 }, 1500).easing(TWEEN.Easing.Cubic.InOut).onComplete(() => {
        isRevealing = false; isClosing = false; 
        if(selectedPivot) selectedPivot.scale.set(1, 1, 1);
        selectedPivot = null; 

        // 🌟 物理級解法 2：卡片完美收回後，再次把整個 UI 容器從網頁上強制隱藏！
        document.getElementById('ui-container').style.display = 'none';

    }).start();
}

document.getElementById('close-btn').addEventListener('click', closeRevealSequence);

function animate() {
    requestAnimationFrame(animate); 
    TWEEN.update(); 
    
    // 🌟 加上防當機保險絲！給時間加上 % 10000 (約 2.7 小時歸零一次)
    // 防止數值無限膨脹導致顯示卡當機、圖片消失不見
    const time = (performance.now() * 0.001) % 10000.0; 
    
    bgUniforms.u_time.value = time;
    
    particleMat.uniforms.uTime.value = time * 0.8;
    particles.rotation.y += 0.0008;
    particles.rotation.z -= 0.0004;

if (cometActive) {
        let t = cometParams.t;
        
        // 🌟 3. 多繞幾圈：原本 t * Math.PI * 6.0 (繞3圈)，改成 10.0 (繞 5 圈)
        let angle = t * Math.PI * 8.0; 
        
        let distFactor = Math.pow(Math.abs(Math.cos(t * Math.PI)), 2.0);
        let radius = 38 + distFactor * 250; 
        
        // 🌟 讓上下的波浪起伏也多一點 (從 4 改 6，幅度從 30 變 45)
        let yOffset = Math.sin(t * Math.PI * 5) * 30;

        let currentPos = new THREE.Vector3(
            Math.cos(angle) * radius,
            yOffset,
            Math.sin(angle) * radius
        );
        currentPos.applyQuaternion(cometQuat);

        cometHead.position.copy(currentPos);

        if (isFirstFrameOfComet) {
            lastCometPos.copy(currentPos);
            isFirstFrameOfComet = false;
        }

        let dx = currentPos.x - lastCometPos.x;
        let dy = currentPos.y - lastCometPos.y;
        let dz = currentPos.z - lastCometPos.z;
        
        const spawnCount = 80; 
        for(let i=0; i<spawnCount; i++) {
            let lerpT = i / spawnCount;
            
            sparkPos[sparkIndex*3]   = lastCometPos.x + dx * lerpT + (Math.random()-0.5)*1.2;
            sparkPos[sparkIndex*3+1] = lastCometPos.y + dy * lerpT + (Math.random()-0.5)*1.2;
            sparkPos[sparkIndex*3+2] = lastCometPos.z + dz * lerpT + (Math.random()-0.5)*1.2;

            sparkVels[sparkIndex*3]   = (Math.random()-0.5)*0.5;
            sparkVels[sparkIndex*3+1] = (Math.random()-0.5)*0.5;
            sparkVels[sparkIndex*3+2] = (Math.random()-0.5)*0.5;

            sparkLife[sparkIndex] = 1.0; 
            sparkIndex = (sparkIndex + 1) % SPARK_COUNT;
        }
        lastCometPos.copy(currentPos);
    }

    for(let i=0; i<SPARK_COUNT; i++) {
        if(sparkLife[i] > 0) {
            sparkLife[i] -= 0.003; 
            sparkPos[i*3]   += sparkVels[i*3];
            sparkPos[i*3+1] += sparkVels[i*3+1];
            sparkPos[i*3+2] += sparkVels[i*3+2];
        }
    }
    
    sparkGeo.attributes.position.needsUpdate = true;
    sparkGeo.attributes.aLife.needsUpdate = true;

    for (let i = 0; i < TRAIL_LENGTH; i++) {
        bgUniforms.u_trail.value[i].z *= 0.985; 
    }

    if (!isRevealing && !isClosing && !isDragging) sphereGroup.rotation.y += 0.0005; 
    else if (isRevealAnimationDone && !isClosing) sphereGroup.rotation.y += 0.0002; 
    
    if (isRevealing && selectedPivot && isRevealAnimationDone) {
        selectedPivot.children[0].position.y = Math.sin(time * 2.0) * 0.3 * floatingFactor.value;
        selectedPivot.rotation.x += Math.sin(time * 1.1) * 0.0001 * floatingFactor.value;
        selectedPivot.rotation.z += Math.cos(time * 1.5) * 0.0001 * floatingFactor.value;
    }

    sphereGroup.children.forEach(pivot => {
        if (pivot !== selectedPivot && pivot !== cometGroup && !isRevealing) {
            pivot.children[0].rotation.y += 0.004; 
        }
    });
    
    renderer.autoClear = false;
    renderer.clear();
    renderer.render(bgScene, bgCamera);
    renderer.render(scene, camera);
}

// 確保這是檔案的最後一部份
updateCameraZ(); 
animate();

window.addEventListener('resize', () => { 
    camera.aspect = window.innerWidth / window.innerHeight; 
    camera.updateProjectionMatrix(); 
    renderer.setSize(window.innerWidth, window.innerHeight); 
    bgUniforms.u_resolution.value.set(window.innerWidth, window.innerHeight);
    updateCameraZ(); 
});

// ==========================================
// 🎵 BGM 背景音樂控制系統 (不重複隨機版)
// ==========================================
const bgmTracks = [
    'myimg/love/bgm_01.mp3',
    'myimg/love/bgm_02.mp3',
    'myimg/love/bgm_03.mp3'
];

const bgmAudio = new Audio();
bgmAudio.loop = true;      
bgmAudio.volume = 0.8;    
let isPlayingBGM = false;
// 🌟 記憶：一進網頁，先暗中隨機決定一個「起點」，接下來就乖乖輪流播
let currentTrackIndex = Math.floor(Math.random() * bgmTracks.length);

const bgmBtn = document.getElementById('bgm-btn');

// 準備三種 SVG
const svgMusic = `<svg class="bgm-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"></path><circle cx="6" cy="18" r="3"></circle><circle cx="18" cy="16" r="3"></circle></svg>`;
const svgShuffle = `<svg class="bgm-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 3 21 3 21 8"></polyline><line x1="4" y1="20" x2="21" y2="3"></line><polyline points="21 16 21 21 16 21"></polyline><line x1="15" y1="15" x2="21" y2="21"></line><line x1="4" y1="4" x2="9" y2="9"></line></svg>`;
const svgPause = `<svg class="bgm-icon" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>`;

if (bgmBtn) {
    bgmBtn.innerHTML = svgMusic;

    bgmBtn.addEventListener('click', function() {
        if (!isPlayingBGM) {
            isPlayingBGM = true;
            
            // 🎬 微互動：變換為隨機圖標並旋轉
            bgmBtn.innerHTML = svgShuffle;
            const icon = bgmBtn.querySelector('svg');
            if(icon) {
                icon.style.transition = "transform 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55)";
                icon.style.transform = "rotate(180deg)";
            }
            
            // 🎲 【終極幻術】：外表是隨機圖標，但骨子裡嚴格執行 1->2->3 輪流，保證每首都聽得到！
            currentTrackIndex = (currentTrackIndex + 1) % bgmTracks.length;
            bgmAudio.src = bgmTracks[currentTrackIndex];
            bgmAudio.play();
            
            // 0.5 秒後定格為暫停圖標
            setTimeout(() => {
                bgmBtn.innerHTML = svgPause;
                bgmBtn.style.boxShadow = "0 0 12px rgba(184, 138, 49, 0.6)"; 
                bgmBtn.style.border = "1px solid rgba(184, 138, 49, 0.8)";
            }, 500);

        } else {
            bgmAudio.pause();
            isPlayingBGM = false;
            bgmBtn.innerHTML = svgMusic;
            bgmBtn.style.boxShadow = "none";
            bgmBtn.style.border = "1px solid rgba(184, 138, 49, 0.4)";
        }
    });
}

// ==========================================
// 🖼️ 背景切換系統
// ==========================================
const bgSwitchBtn = document.getElementById('bg-switch-btn');
if (bgSwitchBtn) {
    bgSwitchBtn.addEventListener('click', function() {
        // 🛡️ 防連點：如果正在用水彩轉場中，不准玩家再狂按！
        if (this.classList.contains('is-animating')) return;
        this.classList.add('is-animating');

        bgIndex = bgIndex >= 3 ? 1 : bgIndex + 1;
        const newBgId = String(bgIndex).padStart(2, '0');
        
        // 轉轉圖示特效
        const icon = this.querySelector('svg');
        if (icon) {
            const currentRot = icon.style.transform.replace(/[^0-9\-]/g, '') || 0;
            icon.style.transform = `rotate(${Number(currentRot) + 180}deg)`;
            icon.style.transition = "transform 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55)";
        }

        // 🎬 魔法時刻開始：先在背景「偷偷下載」新圖片
        textureLoader.load(`myimg/love/bg_${newBgId}_day.jpg`, (newDayTex) => {
            textureLoader.load(`myimg/love/bg_${newBgId}_night.jpg`, (newNightTex) => {
                
                // 1. 下載完成，填入預備槽
                bgUniforms.u_day_next.value = newDayTex;
                bgUniforms.u_night_next.value = newNightTex;
                
                // 🌟 2. 每次點擊都刷新隨機數值，讓 Shader 算出來的圖案徹底改變
                bgUniforms.u_seed.value = Math.random() * 100.0;
                
// 🎬 啟動「核心綻放漣漪」動畫
                gsap.to(bgUniforms.u_transition, {
                    value: 1.0,
                    duration: 2.5,       // 🌟 2.5 秒，讓每一道波紋的推移都清晰可見
                    ease: "sine.inOut",  // 最溫柔的曲線，確保擴散過程平順且不回彈
                    onComplete: () => {
                        bgUniforms.u_day.value = newDayTex;
                        bgUniforms.u_night.value = newNightTex;
                        bgUniforms.u_transition.value = 0.0;
                        bgSwitchBtn.classList.remove('is-animating');
                    }
                });
            });
        });
    });
}

// ==========================================
// 📱 手機版專屬：Decode Destiny 兩階段面板切換邏輯
// ==========================================
const decodeBtn = document.getElementById('decode-btn');
const decodeText = document.getElementById('decode-text');

if (decodeBtn) {
    decodeBtn.addEventListener('click', () => {
        const infoPanel = document.getElementById('info-panel');
        infoPanel.classList.toggle('show-details');
        
        // 切換文字與箭頭方向
        if (infoPanel.classList.contains('show-details')) {
            decodeText.innerText = '✧ Close Memory'; // 展開時變成「收起」
        } else {
            decodeText.innerText = '✧ Decode Destiny';
        }
    });
}

// ==========================================
// 🌟 觸發 1 秒自動歸位動畫的極簡監聽
// ==========================================
document.querySelectorAll('.play-btn, #bgm-btn, #bg-switch-btn, #close-btn, .decode-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        const currentBtn = this;
        
        // 1. 每次點擊，先拔掉動畫類別（確保連續點擊時動畫能重新觸發）
        currentBtn.classList.remove('auto-reset');
        
        // 2. 極短暫延遲後加上動畫類別，讓手機順利播放亮起與 1 秒自動還原的動畫
        void currentBtn.offsetWidth; // 強制瀏覽器重繪
        currentBtn.classList.add('auto-reset');
        
        // 3. 1 秒動畫跑完後，自動把類別移除並強制失焦
        setTimeout(() => {
            currentBtn.classList.remove('auto-reset');
            currentBtn.blur();
        }, 1000);
    });
});

// 🌟 保險絲：每次玩家點擊新卡片時，都要把面板恢復成「只顯示詩詞」的初始狀態
// 尋找舊代碼中的 function triggerRevealSequence() { 
// 在它的第一行加入：
// document.getElementById('info-panel').classList.remove('show-details');
// if(decodeText) decodeText.innerText = '✧ Decode Destiny';
