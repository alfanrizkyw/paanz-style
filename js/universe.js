// 1. 定義透明 Shaky 的 ID 陣列
const shakyIds = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14', '15', '21'];

// ✨ 2. 升級版：宇宙色彩字典 (只控制背景、LOGO、小狗，不干擾內文)
const universeColors = [
    { bg: '#674196', logo: '#ffffff', snake: '#ffffff' }, 
    { bg: '#21297e', logo: '#ffffff', snake: '#ffffff' }, 
    { bg: '#f9bdc5', logo: '#1a1a1a', snake: '#1a1a1a' }, 
    { bg: '#5c1767', logo: '#ffffff', snake: '#ffffff' }, 
    { bg: '#f0908d', logo: '#1a1a1a', snake: '#1a1a1a' }, 
    { bg: '#bbe2f1', logo: '#1a1a1a', snake: '#1a1a1a' }, 
    { bg: '#eb5381', logo: '#ffffff', snake: '#ffffff' }, 
    { bg: '#00a6af', logo: '#ffffff', snake: '#ffffff' }, 
    { bg: '#fac559', logo: '#1a1a1a', snake: '#1a1a1a' }, 
    { bg: '#e3e548', logo: '#1a1a1a', snake: '#1a1a1a' }, 
    { bg: '#d3336f', logo: '#ffffff', snake: '#ffffff' }, 
    { bg: '#3fb5d3', logo: '#1a1a1a', snake: '#1a1a1a' }, 
    { bg: '#00b2bc', logo: '#ffffff', snake: '#ffffff' }, 
    { bg: '#044d78', logo: '#ffffff', snake: '#ffffff' }, 
    { bg: '#7058a3', logo: '#ffffff', snake: '#ffffff' }, 
    { bg: '#111111', logo: '#e3e548', snake: '#e3e548' },

    // 🔥 --- 新增 1：Cyberpunk 2077 & 科幻金屬 (高反差、霓虹、Glitch 感) ---
    { bg: '#FCEE0A', logo: '#1a1a1a', snake: '#1a1a1a' }, // 經典 2077 亮黃 + 極黑
    { bg: '#0B0C10', logo: '#00FFFF', snake: '#00FFFF' }, // 深空黑 + 霓虹青 (夜城駭客)
    { bg: '#FF003C', logo: '#ffffff', snake: '#ffffff' }, // 致命雷射紅 + 純白
    { bg: '#2B0FFD', logo: '#FF00E6', snake: '#FF00E6' }, // 迷幻深紫 + 螢光洋紅
    { bg: '#0D2B1D', logo: '#00FF41', snake: '#00FF41' }, // 母體深綠 + 終端機亮綠

    // 👽 --- 新增 2：膽大黨 Dandadan & 日系動漫 (迷幻、普普、超自然高飽和) ---
    { bg: '#FF66A3', logo: '#CCFF00', snake: '#CCFF00' }, // 小桃粉紅 + 外星酸性綠 (強烈撞色)
    { bg: '#1A3399', logo: '#F4F4F4', snake: '#F4F4F4' }, // 厄卡倫深藍 + 幽靈白
    { bg: '#E60000', logo: '#1a1a1a', snake: '#1a1a1a' }, // 妖怪鳥居紅 + 墨黑
    { bg: '#00B3A6', logo: '#FFD700', snake: '#FFD700' }, // 高速婆婆藍綠 + 閃電黃
    { bg: '#4D0099', logo: '#39FF14', snake: '#39FF14' }, // 虛空暗紫 + 輻射亮綠

    // 💎 --- 新增 3：2026 前端流行趨勢 (玻璃擬物 Glassmorphism 絕配) ---
    { bg: '#121212', logo: '#FF5722', snake: '#FF5722' }, // Vantablack 深色模式 + 亮橘 (頂級黑科技感)
    { bg: '#E0E5EC', logo: '#0000FF', snake: '#0000FF' }, // Y2K 千禧金屬銀 + 克萊因藍
    { bg: '#FF6B6B', logo: '#1A237E', snake: '#1A237E' }, // 日落珊瑚橘 + 深海軍藍
    { bg: '#C5D8A4', logo: '#2C3D15', snake: '#2C3D15' }, // 寧靜抹茶綠 + 森林深綠
    { bg: '#D8B4E2', logo: '#212121', snake: '#212121' }, // 迷霧薰衣草 + 炭灰

    // 🛸 --- 新增 4：星際航艦與工業機能風 (Brutalism & Sci-Fi) ---
    { bg: '#A0AAB2', logo: '#1a1a1a', snake: '#1a1a1a' }, // 工業清水模灰 + 警戒黑
    { bg: '#1a1a1a', logo: '#FF2A2A', snake: '#FF2A2A' }, // 隱形戰機黑 + 警報紅
    { bg: '#F4F4F0', logo: '#000000', snake: '#000000' }, // 實驗室純白 + 極致黑 (極簡新潮)
    { bg: '#2AF598', logo: '#900C3F', snake: '#900C3F' }, // 薄荷電子綠 + 緋紅 (詭異但極具吸引力)
    { bg: '#2C3E50', logo: '#E74C3C', snake: '#E74C3C' }  // 深淵鐵灰 + 隕石紅
];

// 3. 執行隨機切換引擎
function initializeRandomUniverse() {
    const randomId = shakyIds[Math.floor(Math.random() * shakyIds.length)];
    const randomColor = universeColors[Math.floor(Math.random() * universeColors.length)];

    document.getElementById('f-center').src = `myimg/universe/base-shaky-${randomId}-center.png`;
    document.getElementById('f-left').src = `myimg/universe/base-shaky-${randomId}-left.png`;
    document.getElementById('f-right').src = `myimg/universe/base-shaky-${randomId}-right.png`;
    document.getElementById('f-turn').src = `myimg/universe/base-shaky-${randomId}-turn.png`;

    document.documentElement.style.setProperty('--bg-color', randomColor.bg);
    document.documentElement.style.setProperty('--logo-color', randomColor.logo);
    document.documentElement.style.setProperty('--snake-color', randomColor.snake);
}
initializeRandomUniverse();

// 連結數據定義
const linkData = [
    { title: "Allen | LINKEDIN", tag: "PROFILE", url: "https://www.linkedin.com/in/allen-tseng-ab9b85118", icon: "linkedin" },
    { title: "MyShaky.com | The Origin", tag: "HUB", url: "https://www.myshaky.com/", icon: "myimg/universe/MyShaky.gif" },
    
    { type: "header", title: "🏆 GLOBAL HONORS" },
    { id: "awards-trigger", title: "Paanz Universe | Global Awards Showcase", tag: "AWARDS", url: "#", icon: "🏆" },
    { type: "header", title: "🚀 LATEST EXPERIENCES" },
    { title: "PAANZ | Interactive 3D Portal & 10+ Games", tag: "EXPERIENCES", url: "https://www.myshaky.com/", icon: "myimg/universe/SHAKY.webp" },
    { title: "Paanz Love | Decode Destiny & Cosmic Romance", tag: "EXPERIENCES", url: "https://myshaky.com/love", icon: "myimg/universe/Shakylove.webp" },
    { title: "Paanz Gotcha | Cosmic Strike & Gacha Frenzy", tag: "EXPERIENCES", url: "https://myshaky.com/gotcha", icon: "myimg/universe/Shakygotcha.webp" },
    { title: "Paanz Picks | Luck, Love & Chaos", tag: "EXPERIENCES", url: "https://myshaky.com/picks", icon: "myimg/universe/Shakypicks.webp" },
    { title: "Paanz Wiggle | Dance Your World", tag: "EXPERIENCES", url: "https://myshaky.com/wiggle", icon: "myimg/universe/Shakywiggle.webp" },
    { title: "Paanz Wheel | The Ultimate Randomizer", tag: "EXPERIENCES", url: "https://myshaky.com/wheel", icon: "myimg/universe/Shakywheel.webp" },
    
    { type: "header", title: "📂 STUDIO ARCHIVES" },
    { title: "Allen Design Studio | Interactive Explorations", tag: "PORTFOLIO", url: "https://myshaky.com/studio", icon: "bulb" },
    
    { type: "header", title: "🎁 MERCH & SOCIAL" },
    { title: "PAANZ STYLE Channel | Shorts", tag: "SOCIAL", url: "https://www.youtube.com/channel/UCypYoFgMDUvIe3kzvU7If-w/shorts", icon: "youtube" },
    { title: "✨ The Stunning Lookback | Meet Paanz", tag: "VIDEO", url: "https://www.youtube.com/shorts/TRvjwPGvubQ", icon: "youtube" },
    { title: "Paanz-拼貼樂 | LINE STORE", tag: "MERCH", url: "https://store.line.me/stickershop/author/4824220/zh-Hant", icon: "line" },
    { title: "PAANZ STYLE | Twitter (X)", tag: "SOCIAL", url: "https://twitter.com/metashaky", icon: "x" },
    { title: "Paanz Universe | Muzli Profile", tag: "SOCIAL", url: "https://me.muz.li/shaky", icon: "myimg/universe/muzli_logo.png" },
    { title: "Paanz Universe | Dribbble Portfolio", tag: "SOCIAL", url: "https://dribbble.com/metashaky", icon: "dribbble" },

    { type: "header", title: "📰 FEATURED & PRESS" },
    { title: "Paanz Universe | FWA Winners' Wire", tag: "FEATURED", url: "https://thefwa.net/", icon: "myimg/universe/FWA_logo.png" },
    { title: "Paanz Gotcha | GSAP Site of the Day", tag: "FEATURED", url: "https://gsap.com/showcase/?tags=Site+of+the+Day%2CText+Animation%2CThree.js%2CScroll+Animation%2CWeb+GL#:~:text=Shaky%20Gotcha", icon: "gsap" },
    { title: "PAANZ Universe (3 Works) | Three.js Resources", tag: "FEATURED", url: "https://threejsresources.com/creator-hub/allen-tseng", icon: "https://threejsresources.com/logo.svg" },
    { title: 'Paanz Picks | Graphic Design Junction<small style="display: block; font-size: 12px; opacity: 0.68; font-weight: 400; margin-top: 2px; transition: none;">( Award-Winning Websites 2026 )</small>', tag: "FEATURED", url: "https://graphicdesignjunction.com/2026/07/award-winning-websites-2026/#:~:text=Shaky%20Picks", icon: "bulb" },
    { title: 'Paanz Love | My Codeless Website<small style="display: block; font-size: 12px; opacity: 0.68; font-weight: 400; margin-top: 2px; transition: none;">( Best Animated Websites 2027 )</small>', tag: "FEATURED", url: "https://mycodelesswebsite.com/animated-websites/#:~:text=22.%20Shaky%20Love", icon: "bulb" },
    { title: "Paanz Picks | Webdesignclip", tag: "FEATURED", url: "https://world.webdesignclip.com/shaky-picks/", icon: "bulb" },
    { title: "Paanz Picks | Peekpaper Feature", tag: "FEATURED", url: "https://peekpaper.com/2026/07/05/shaky-picks", icon: "peekpaper" },
    { title: "Paanz Universe (Hub) | Web Curios Review", tag: "EDITORIAL", url: "https://webcurios.co.uk/webcurios-31-07-26/#:~:text=My%20Shaky,AT%20ALL", icon: "bulb" }
];

// SVG 圖示定義
const icons = {
    "🏆": "🏆",
    linkedin: `<svg viewBox="0 0 24 24"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>`,
    bulb: `<svg viewBox="0 0 24 24"><path d="M12 2c-3.86 0-7 3.14-7 7 0 2.41 1.23 4.53 3.09 5.81l-.09.3c-.22.68-.25 1.21-.11 1.64.21.65.73 1.18 1.61 1.25H10v2c0 .55.45 1 1 1h2c.55 0 1-.45 1-1v-2h.5c.88-.07 1.4-.6 1.61-1.25.14-.43.11-.96-.11-1.64l-.09-.3C17.77 13.53 19 11.41 19 9c0-3.86-3.14-7-7-7zm2.85 11.33l.07.22c.16.5.15.79.1.95-.06.19-.24.39-.62.43H9.6c-.38-.04-.56-.24-.62-.43-.05-.16-.06-.45.1-.95l.07-.22C7.63 12.3 7 10.73 7 9c0-2.76 2.24-5 5-5s5 2.24 5 5c0 1.73-.63 3.3-1.85 4.33z"/></svg>`,
    youtube: `<svg viewBox="0 0 24 24"><path d="M10 15l5.19-3L10 9v6m11.56-7.83c.13.47.22 1.1.28 1.9.07.8.1 1.49.1 2.09L22 12c0 2.19-.16 3.8-.44 4.83-.25.9-.83 1.48-1.73 1.73-.47.13-1.33.22-2.58.28-1.25.07-2.39.1-3.41.1L12 19c-4.19 0-6.8-.16-7.83-.44-.9-.25-1.48-.83-1.73-1.73-.13-.47-.22-1.1-.28-1.9-.07-.8-.1-1.49-.1-2.09L2 12c0-2.19.16-3.8.44-4.83.25-.9.83-1.48 1.73-1.73.47-.13 1.33-.22 2.58-.28 1.25-.07 2.39-.1 3.41-.1L12 5c4.19 0 6.8.16 7.83.44.9.25 1.48.83 1.73 1.73z"/></svg>`,
    line: `<svg viewBox="0 0 24 24"><path d="M24 10.3c0-4.5-5.4-8.2-12-8.2S0 5.8 0 10.3c0 4 4.3 7.4 10.1 8.1.4.1.9.3 1.1.7l.1 1c.1.7.3 1.2.3 1.2.3.4.6.3.8-.1l.1-.3s.8-3.1 1.1-4.1c0 0 .1-.2.4-.2 5.5-.3 10-3.6 10-7.3zm-15.5 3.1c-.2 0-.3-.1-.3-.3v-4.1c0-.2.1-.3.3-.3s.3.1.3.3v4.1c0 .2-.1.3-.3.3zm2.7 0c-.2 0-.3-.1-.3-.3v-4.1c0-.2.1-.3.3-.3h1.9c.2 0 .3.1.3.3s-.1.3-.3.3h-1.6v1.4h1.4c.2 0 .3.1.3.3s-.1.3-.3.3h-1.4v1.5h1.6c.2 0 .3.1.3.3s-.1.3-.3.3h-1.9zm5.3-.3v-4.1c0-.2.1-.3.3-.3s.3.1.3.3v3.3l1.5-3.3c.1-.1.2-.2.4-.2h.1c.2 0 .3.1.3.3 0 .1 0 .2-.1.3l-1.3 2.8 1.4 1.1c.1.1.2.2.2.3s-.1.3-.3.3h-.1c-.1 0-.2-.1-.3-.2l-1.2-1-1 .9c-.1 0-.2.1-.3.1zm-8.2 0c-.2 0-.3-.1-.3-.3v-4.1c0-.2.1-.3.3-.3s.3.1.3.3v3.8h1.6c.2 0 .3.1.3.3s-.1.3-.3.3H8.3z"/></svg>`,
    x: `<svg viewBox="0 0 24 24"><path d="M18.9 3h2.3l-5 5.7L22 18.2h-4.6l-3.6-4.7-4.1 4.7H7.4l5.3-6.1L7.1 3h4.7l3.3 4.4L18.9 3zm-.8 13.9h1.3L9.1 4.3H7.7l10.4 12.6z"/></svg>`,
    muzli: `<svg viewBox="0 0 24 24"><path d="M19.78 4.22h-3.66L12.5 10.5 8.88 4.22H5.22v15.56h3.66V10.5l3.62 6.28 3.62-6.28v9.28h3.66V4.22z"/></svg>`,
    dribbble: `<svg viewBox="0 0 496 512" xmlns="http://www.w3.org/2000/svg"><path d="M248 8C111.03 8 0 119.03 0 256s111.03 248 248 248 248-111.03 248-248S384.97 8 248 8zm42.74 39.81c37.14 11.2 68.3 35.19 89.28 67.24-21.36 12.33-47.51 21.05-76.32 25.13-11.83-26.68-25.56-52.02-40.48-75.14 9.17-6.26 18.25-11.75 27.52-17.23zM128.02 91.56c17.18-11.53 36.19-20.19 56.55-25.26 15.65 24.16 30.13 50.41 42.44 78.36-47.57 14.15-99.77 16.71-144.3 12.6 12.01-26.6 28.51-50.62 45.31-65.7zM40.7 256c0-21.84 5.37-42.34 14.8-60.59 41.52 3.01 92.51.13 139.73-14.77 11.19 28.18 20.89 57.51 28.87 87.52-51.27 15.64-106.63 21.06-160.8 17.51C49.9 275.52 40.7 265.97 40.7 256zm61.08 171.74c-22.38-19.16-39.7-44.59-49.49-73.49 53.07 1.83 107.56-4.63 158.41-21.57 16.34 46.88 28.56 95.83 36.31 144.66-50.15-2.02-95.66-21.06-130.41-54.89l-14.82 5.29zm171.79 43.18c-8.62-49.5-21.55-99.27-38.64-146.99 26.69-8.48 51.68-19.98 74.31-34.1 19.38 52.88 28.2 110.15 22.42 165.76-18.43 8.35-38.5 13.56-58.09 15.33zm88.75-32.96c6.23-54.17-2.31-109.84-21.68-161.42 22.95-13.88 44.29-30.82 63.38-50.41 12.02 24.97 18.8 53.08 18.8 82.5 0 46.22-18.73 88.08-49.03 119.82l-11.47 9.51z"/></svg>`,
    peekpaper: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#1a1a1a"/><text x="12" y="16.5" font-size="14" font-weight="900" font-family="system-ui, sans-serif" fill="#ffffff" text-anchor="middle">P</text></svg>`,
    gsap: `<svg viewBox="0 0 24 24"><circle cx="7" cy="7" r="4.5" fill="#00ef63"/><circle cx="17" cy="7" r="4.5" fill="#88ff00"/><circle cx="7" cy="17" r="4.5" fill="#00ef63"/><circle cx="17" cy="17" r="4.5" fill="#88ff00"/></svg>`
};

const linksWrapper = document.getElementById('links-wrapper');
linkData.forEach(item => {
    if (item.type === 'header') {
        const headerDiv = document.createElement('div');
        headerDiv.className = 'section-header list-anim-item'; 
        headerDiv.innerHTML = `<span>${item.title}</span>`;
        linksWrapper.appendChild(headerDiv);
    } else {
        const a = document.createElement('a');
        a.className = 'slate-item list-anim-item'; 
        a.setAttribute('data-tag', item.tag);
        a.href = item.url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        
        let iconHTML = '';
        if (item.icon && (item.icon.includes('/') || item.icon.includes('.'))) {
            iconHTML = `<img src="${item.icon}" alt="icon">`;
        } else if (item.icon) {
            iconHTML = icons[item.icon] || '';
        }

        a.innerHTML = `
            <div class="slate-left-group">
                <div class="slate-icon">${iconHTML}</div>
                <span class="slate-title">${item.title}</span>
            </div>
            <span class="slate-tag">${item.tag}</span>
        `;

        if (item.id === 'awards-trigger') {
            a.addEventListener('click', (e) => {
                e.preventDefault();
                openAwardsModal({ page: 1 }); // 打開你寫好的雙層大獎面板
            });
        }

        linksWrapper.appendChild(a);
    }
});

const entryOverlay = document.getElementById('entry-overlay');
const magneticZone = document.getElementById('magnetic-zone');
const magneticContent = document.getElementById('magnetic-content');
const snakeTextPath = document.getElementById('snake-text-path');
const wrapper = document.getElementById('shaky-wrapper');
const rotator = document.getElementById('shaky-rotator');

const sfx = new Audio('myimg/universe/ok-111.mp3');
sfx.preload = 'auto';

let isInteractiveReady = false;
let lastMouseX = 0, lastMouseY = 0, currentDragX = 0, currentDragY = 0;

const snakeCrawl = gsap.fromTo(snakeTextPath, 
    { attr: { startOffset: "50%" } },
    { attr: { startOffset: "0%" }, duration: 14, ease: "none", repeat: -1 }
);

let tailWag; 
let isTouchDevice = false;
let shockTimeout; 
let idleWagInterval;

// ✨ 新增：抓取手指元素與計時器
const tapHandIcon = document.querySelector('.tap-hand-icon');
let tapHandTimer;

// ✨ 新增：超嚴格的裝置偵測，確保一載入就知道是不是手機
const isMobileDevice = window.innerWidth <= 500 || ('ontouchstart' in window) || navigator.maxTouchPoints > 0;

window.addEventListener('touchstart', () => { isTouchDevice = true; }, { once: true });

// (中間省略：A. 陀螺儀程式碼...)

// =========================================
// ✨ B. 閒置動畫生命力 (加入嚴格隔離防線)
// =========================================
function startIdleLife() {
    // ⛔️ 隔離鐵律：如果不是手機，絕對不執行呼吸動畫！
    if (!isMobileDevice) return; 

    idleWagInterval = setInterval(() => {
        if (!isInteractiveReady && !isDeployed) {
            gsap.fromTo('.tail-bone', 
                { attr: { dy: (i) => [2, 6, 12][i], rotate: (i) => [5, 10, 15][i] } },
                { attr: { dy: (i) => [-2, -6, -12][i], rotate: (i) => [-5, -10, -15][i] },
                  duration: 0.2, ease: "sine.inOut", stagger: { each: 0.05, yoyo: true, repeat: 5 },
                  onComplete: () => gsap.to('.tail-bone', { attr: { dy: 0, rotate: 0 }, duration: 0.3 }) 
                }
            );
            gsap.to(magneticContent, { scale: 1.03, duration: 1, yoyo: true, repeat: 1, ease: "sine.inOut" });
        }
    }, 5000);
}

// =========================================
// ✨ 磁吸與點擊進場邏輯
// =========================================
startIdleLife(); // 初始化生命力

magneticZone.addEventListener('mouseenter', () => {
    snakeCrawl.pause();
    if (idleWagInterval) clearInterval(idleWagInterval); // 暫停閒置動畫
    
    tailWag = gsap.fromTo('.tail-bone', 
        { attr: { dy: (i) => [2, 8, 16][i], rotate: (i) => [5, 15, 25][i] } },
        { attr: { dy: (i) => [-2, -8, -16][i], rotate: (i) => [-5, -15, -25][i] },
          duration: 0.15, ease: "sine.inOut", stagger: { each: 0.05, yoyo: true, repeat: -1 } }
    );
});

magneticZone.addEventListener('mouseleave', () => {
    if (tailWag) tailWag.kill(); 
    gsap.to('.tail-bone', { attr: { dy: 0, rotate: 0 }, duration: 0.2, overwrite: true }); 
    gsap.to(magneticContent, { x: 0, y: 0, scale: 1, duration: 1.5, ease: "elastic.out(1.2, 0.2)" });
    gsap.to("#snake-container", { x: 0, y: 0, scale: 1, duration: 1.5, ease: "elastic.out(1, 0.3)" });
    snakeCrawl.play();
    currentDragX = 0; currentDragY = 0;
    startIdleLife(); // 恢復閒置動畫
});

magneticZone.addEventListener('mousemove', (e) => {
    const rect = magneticZone.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    currentDragX = x * 0.2; currentDragY = y * 0.2;
    gsap.to(magneticContent, { x: currentDragX, y: currentDragY, duration: 0.3, ease: "power2.out", overwrite: "auto" });
});

magneticZone.addEventListener('click', () => {
    sfx.volume = 0; sfx.play().then(() => { sfx.pause(); sfx.currentTime = 0; sfx.volume = 1; }).catch(e => {});
    snakeCrawl.pause(); if (tailWag) tailWag.kill();
    if (idleWagInterval) clearInterval(idleWagInterval);
    
    gsap.to(magneticContent, { scale: 1.8, opacity: 0, duration: 0.4, ease: "back.in(2)" });
    gsap.to("#snake-container", { scale: 1.8, opacity: 0, duration: 0.4, ease: "back.in(2)" });
    
    setTimeout(() => {
        entryOverlay.style.display = 'none';
        setTimeout(() => { 
            isInteractiveReady = true; 
            resetTapHandDelay(); // ✨ 加在這裡：進場就緒後開始算 5 秒
        }, 1200); 
    }, 500);
});

// =========================================
// ✨ Shaky 本體動畫與點擊邏輯
// =========================================
const fC = document.getElementById('f-center'), fL = document.getElementById('f-left'), fR = document.getElementById('f-right'), fT = document.getElementById('f-turn');
gsap.set([fL, fR, fT], { visibility: "hidden" });
const danceTl = gsap.timeline({ repeat: -1 });
danceTl.set(fR, { visibility: "visible" }, 0).set([fC, fL, fT], { visibility: "hidden" }, 0)
       .set(fC, { visibility: "visible" }, 0.1).set([fR, fL, fT], { visibility: "hidden" }, 0.1)
       .set(fL, { visibility: "visible" }, 0.2).set([fC, fR, fT], { visibility: "hidden" }, 0.2)
       .set(fC, { visibility: "visible" }, 0.3).set([fL, fR, fT], { visibility: "hidden" }, 0.3)
       .set({}, {}, 0.4); 

let isShocked = false, isDeployed = false;

function triggerShock() {
    if (!isInteractiveReady || isShocked) return;
    isShocked = true; danceTl.pause();
    gsap.set([fC, fL, fR], { visibility: "hidden" }); gsap.set(fT, { visibility: "visible" });
    sfx.currentTime = 0; sfx.play().catch(e => {});
    
    if (!isDeployed) {
        gsap.to(document.getElementById('shaky-dialog'), { opacity: 1, scale: 1, rotation: -12, duration: 0.4, ease: "back.out(2)" });
        
        // ✨ 修正：確保這段包在 if(!isDeployed) 裡面，只有大圖轉頭才出現手指
        if (isMobileDevice && tapHandIcon) {
            clearTimeout(tapHandTimer);
            tapHandIcon.style.opacity = '1';
        }
    }
}

function restoreDance() {
    isShocked = false; 
    gsap.to(document.getElementById('shaky-dialog'), { opacity: 0, scale: 0.5, rotation: -12, duration: 0.2 });
    gsap.set(fT, { visibility: "hidden" }); danceTl.play();
    
    // ✨ 新增：大圖自己轉回去跳舞時，手指立刻隱藏，並重新倒數 5 秒！
    resetTapHandDelay();
}

function deploy() {
    if (isDeployed) return; isDeployed = true;
    
    // ✨ 新增：一旦變小圖，手指立刻永久消失，絕不干擾畫面！
    if (tapHandIcon) {
        clearTimeout(tapHandTimer);
        tapHandIcon.style.display = 'none';
    }
    
    const deployTl = gsap.timeline();
    deployTl.to(document.getElementById('shaky-dialog'), { opacity: 0, duration: 0.1 }, 0);
    danceTl.pause(); gsap.set([fC, fL, fR], { visibility: "hidden" }); gsap.set(fT, { visibility: "visible" });
    
    deployTl.to(wrapper, { duration: 0.5, top: "60%", scaleX: 1.3, scaleY: 0.6, ease: "power2.out" }, 0);
    deployTl.to(rotator, { duration: 0.5, rotationX: -20, ease: "power2.out" }, 0);
    
// ✨ 新增：手機版縮小到 90% (也就是 0.45)，PC 版維持 0.5
    const finalScale = isMobileDevice ? 0.45 : 0.5;
    // ✨ 新增：手機版位置往上提 (85px)，PC 版維持 105px
    const finalTop = isMobileDevice ? "85px" : "105px";
    
    deployTl.to(wrapper, { duration: 1.2, top: finalTop, scaleX: finalScale, scaleY: finalScale, ease: "elastic.out(1, 0.3)" }, 0.5); 
    deployTl.to(rotator, { duration: 0.8, rotationX: 0, ease: "elastic.out(1, 0.4)" }, 0.5);
    
deployTl.add(() => {
        gsap.to(document.getElementById('top-control-bar'), { opacity: 1, duration: 0.8 });
        
        // 🌟 修正版：直接對準 'footer' 標籤，並同時解鎖 pointerEvents 讓按鈕可以點擊！
        gsap.to('footer', { opacity: 1, pointerEvents: 'auto', duration: 0.8 });
        
        const scrollContainer = document.getElementById('scroll-container');
        scrollContainer.style.display = "flex";
        
        gsap.fromTo(".list-anim-item", 
            { opacity: 0, y: 40 }, 
            { opacity: 1, y: 0, duration: 0.6, stagger: 0.05, ease: "back.out(1.5)" }
        );
        restoreDance(); 
    }, 0.7); 
}

// =========================================
// ✨ PC Hover 與 手機兩段式點擊 (完美分流)
// =========================================

wrapper.addEventListener('mouseenter', () => { 
    if (!isInteractiveReady || isTouchDevice) return; // 手機直接無視 Hover

    if (!isDeployed) {
        // 💻 PC 大圖：出現點擊小手、觸發轉頭與文字
        wrapper.style.cursor = 'pointer'; 
        triggerShock(); 
    } else {
        // 💻 PC 小圖：直接轉頭看你，播放音效 (沒有驚嚇文字)
        danceTl.pause();
        gsap.set([fC, fL, fR], { visibility: "hidden" }); gsap.set(fT, { visibility: "visible" });
        sfx.currentTime = 0;
        sfx.play().catch(e => {});
    }
});

wrapper.addEventListener('mouseleave', () => { 
    if (!isInteractiveReady || isTouchDevice) return;

    if (!isDeployed) {
        // 💻 PC 大圖離開：恢復游標，繼續跳舞
        wrapper.style.cursor = 'default'; 
        restoreDance(); 
    } else {
        // 💻 PC 小圖離開：默默轉回去繼續跳舞
        gsap.set(fT, { visibility: "hidden" });
        danceTl.play();
    }
});

wrapper.addEventListener('click', (e) => {
    e.stopPropagation(); 
    if (!isInteractiveReady) return;

    if (!isDeployed) {
        if (isTouchDevice) {
            // 📱 手機大圖：兩段式點擊
            if (!isShocked) {
                triggerShock();
                clearTimeout(shockTimeout);
                shockTimeout = setTimeout(() => {
                    if (!isDeployed) restoreDance(); 
                }, 5000);
            } else {
                clearTimeout(shockTimeout);
                deploy();
            }
        } else {
            // 💻 PC 大圖：因為已經 Hover 轉頭了，點擊直接展開面板
            deploy();
        }
    } else {
        // 📱 手機小圖：保留點擊轉頭的彩蛋 (PC 版已經交給上面的 Hover 處理了)
        if (isTouchDevice) {
            playSmallShakyClick();
        }
    }
});

// 點擊空白處重置轉頭
document.addEventListener('click', (e) => {
    if (isInteractiveReady && !isDeployed && isShocked && isTouchDevice) {
        if (!wrapper.contains(e.target)) {
            clearTimeout(shockTimeout);
            restoreDance();
        }
    }
});

function playSmallShakyClick() {
    danceTl.pause();
    gsap.set([fC, fL, fR], { visibility: "hidden" }); gsap.set(fT, { visibility: "visible" });
    sfx.currentTime = 0; 
    sfx.play().catch(e => {}); 
    
    setTimeout(() => {
        if (isDeployed) {
            gsap.set(fT, { visibility: "hidden" }); 
            danceTl.play();
        }
    }, 1000);
}

// =========================================
// ✨ 面板切換邏輯 (修正捲軸頓挫感)
// =========================================
let isBioOpen = false;
let isTransitioning = false; 
const infoBtn = document.getElementById('info-btn');
const animator = document.getElementById('info-btn-animator');
const bioContainer = document.getElementById('bio-container');
const scrollContainer = document.getElementById('scroll-container');
const scrollMask = document.getElementById('scroll-content-mask'); // ✨ 先把滾動區域抓出來

function toggleBio() {
    if (isTransitioning) return;
    isTransitioning = true;
    isBioOpen = !isBioOpen;
    
    if (isBioOpen) {
        infoBtn.innerHTML = '✕'; 
        infoBtn.style.fontSize = '12px';
        
        gsap.to(linksWrapper, { 
            opacity: 0, y: 15, duration: 0.2, 
            onComplete: () => {
                linksWrapper.style.display = 'none';
                bioContainer.style.display = 'block';
                
                // ✨ 關鍵修正：在畫面暗掉、切換內容的瞬間，"瞬間"置頂 (把 smooth 拿掉)
                scrollMask.scrollTop = 0; 
                
                gsap.fromTo(bioContainer, 
                    { opacity: 0, y: 15 }, 
                    { opacity: 1, y: 0, duration: 0.4, ease: "power2.out", onComplete: () => isTransitioning = false }
                );
            }
        });
    } else {
        infoBtn.innerHTML = 'i'; 
        infoBtn.style.fontSize = '14px';
        
        gsap.to(bioContainer, { 
            opacity: 0, y: 15, duration: 0.2, 
            onComplete: () => {
                bioContainer.style.display = 'none';
                linksWrapper.style.display = 'flex';
                
                // ✨ 關鍵修正：一樣在這裡瞬間置頂
                scrollMask.scrollTop = 0;
                
                gsap.set(linksWrapper, { opacity: 1, y: 0 });
                
                gsap.fromTo(".list-anim-item", 
                    { opacity: 0, y: 20 }, 
                    { opacity: 1, y: 0, duration: 0.4, stagger: 0.03, ease: "power2.out", onComplete: () => isTransitioning = false }
                );
            }
        });
    }
}

animator.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleBio();
});

document.addEventListener('click', (e) => {
    if (isBioOpen && !isTransitioning) {
        if (!animator.contains(e.target) && !bioContainer.contains(e.target)) {
            toggleBio();
        }
    }
});

// 防線三：鎖定滑鼠右鍵
document.addEventListener('contextmenu', event => event.preventDefault());

// ✨ 手機專屬：5秒不理牠才出現手指的邏輯
function resetTapHandDelay() {
    if (!tapHandIcon || !isMobileDevice) return;
    
    tapHandIcon.style.opacity = '0'; // 先立刻隱藏手指
    clearTimeout(tapHandTimer);      // 清除舊的計時器
    
    if (!isDeployed) {
        tapHandTimer = setTimeout(() => {
            // 如果 5 秒後還在大圖跳舞狀態，就顯示手指
            if (!isDeployed && !isShocked) {
                tapHandIcon.style.opacity = '1'; 
            }
        }, 5000);
    }
}

// =========================================
// ✨ PC 高級體驗：滑鼠抓取拖曳滾動 (Drag to Scroll)
// =========================================
let isDraggingPanel = false;
let startY;
let scrollTop;
let dragDistance = 0; // 用來計算拖曳了多遠

scrollMask.addEventListener('mousedown', (e) => {
    // 只有 PC (非觸控裝置) 啟用滑鼠拖曳
    if (isTouchDevice) return; 
    
    isDraggingPanel = true;
    dragDistance = 0; // 重置拖曳距離
    scrollMask.classList.add('is-dragging'); // 游標變成握緊拳頭
    startY = e.pageY - scrollMask.offsetTop;
    scrollTop = scrollMask.scrollTop;
});

window.addEventListener('mousemove', (e) => {
    if (!isDraggingPanel) return;
    e.preventDefault(); // 防止拖曳時不小心反白到文字
    
    const y = e.pageY - scrollMask.offsetTop;
    const walk = (y - startY) * 1.5; // 1.5 是拖曳靈敏度，可依喜好調整
    scrollMask.scrollTop = scrollTop - walk;
    
    // 累加拖曳距離 (絕對值)
    dragDistance += Math.abs(walk); 
});

window.addEventListener('mouseup', () => {
    isDraggingPanel = false;
    scrollMask.classList.remove('is-dragging'); // 游標恢復張開手
});

// ✨ 完美防誤觸機制：如果使用者是在「拖曳」，就阻斷按鈕的點擊事件
document.querySelectorAll('.slate-item').forEach(link => {
    link.addEventListener('click', (e) => {
        // 如果拖曳距離大於 10px，代表他在滑動畫面，不是要點擊！
        if (dragDistance > 10) {
            e.preventDefault(); 
        }
    });
    // 防止 PC 預設的連結拖曳殘影破壞體驗
    link.addEventListener('dragstart', (e) => e.preventDefault());
});

// =========================================
// ✨ 隱藏大絕招：點擊頂部標題，宇宙重新洗牌 (錯開節奏、騰空換裝版)
// =========================================
const shakySlogan = document.getElementById('shaky-slogan');
let isTransforming = false; 

shakySlogan.addEventListener('click', () => {
    if (!isInteractiveReady || isTransforming) return; 
    isTransforming = true; 
    
    // ✨ 1. 變身開始！幫 Shaky 套上「無敵狀態」，跳躍期間無視所有滑鼠干擾
    wrapper.style.pointerEvents = 'none';

    gsap.fromTo(shakySlogan, 
        { scale: 0.8 }, 
        { scale: 1, duration: 0.3, ease: "back.out(2)" }
    );

    if (isDeployed) {
        const jumpTl = gsap.timeline({ 
            onComplete: () => { 
                isTransforming = false; 
                // ✨ 2. 變身結束、安全落地！解除無敵狀態，恢復正常點擊
                wrapper.style.pointerEvents = 'auto'; 
            } 
        });

        // ✨ 新增：計算跳躍高度。PC 往上跳 45px，手機只要跳 20px 就好 (避免撞破頭)
        const jumpHeight = isMobileDevice ? -30 : -45;
        
        jumpTl.to(wrapper, { y: jumpHeight, duration: 0.25, ease: "power2.out" })
              .add(() => { initializeRandomUniverse(); })
              .to(wrapper, { y: 0, duration: 0.8, ease: "bounce.out" });
              
    } else {
        initializeRandomUniverse();
        isTransforming = false;
        wrapper.style.pointerEvents = 'auto'; // 防呆恢復
    }
});