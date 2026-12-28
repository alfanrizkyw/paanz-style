let isFinalResultLocked = false; 
const audioEffect = new Audio('myimg/picks/ok-111.mp3');

const animConfig = {
    introAnimation: { elastic: 1, speed: 1.5 },
    spinAnimation: { duration: 3.5, extraRounds: 5 },
    phase1_Start: { sensitivity: 300, falloff: 300, moveAmount: 40 },
    phase2_Menu: { sensitivity: 80, falloff: 80, moveAmount: 40 },
    phase3_Pick: { sensitivity: 60, falloff: 60, moveAmount: 0 }
};

let currentVibeResult = null;
let currentSelection = { category: 'luck', subType: 'today' };
let hoveredCardIndex = -1;

// UI 更新：底部改成 "Emoji + 迷你標籤" 樣式
const getDailyVibeTextHTML = (data) => {
    let levelColor = "#888";
    if (data.type === 'super-lucky') levelColor = "#D4AF37";
    if (data.type === 'good-vibes') levelColor = "#E68594";
    if (data.type === 'shaky-chaos') levelColor = "#333";

    return `
    <div style="text-align:center;">
        <strong style="font-size:1.8em; display:block; margin-bottom:5px; letter-spacing: 0.02em; text-transform:uppercase; color:#222;">
            ${data.headline}
        </strong>
        <div class="res-level-stars" style="color: ${levelColor}; font-size: 1.1em; margin-bottom: 20px; letter-spacing: 3px; font-weight: bold;">
            ${data.level}
        </div>
        <div style="margin-bottom: 15px; font-size: 1.1em; line-height: 1.6; color: #333; font-weight: 500;">
    ${data.content}
</div>
        <div style="border-top: 1px solid rgba(0,0,0,0.1); padding-top: 20px; display:flex; justify-content:center; gap:10px; flex-wrap:wrap;">
            <span style="background:rgba(255,255,255,0.6); border:1px solid rgba(0,0,0,0.1); padding:6px 14px; border-radius:50px; font-size: 0.85em; color:#333; display:flex; align-items:center; gap:6px;">
                <span style="font-size:1.2em;">🎱</span>
                <span style="opacity:0.5; font-size:0.9em; font-weight:600; text-transform:uppercase;">No.</span>
                <strong>${data.num}</strong>
            </span>
            <span style="background:rgba(255,255,255,0.6); border:1px solid rgba(0,0,0,0.1); padding:6px 14px; border-radius:50px; font-size: 0.85em; color:#333; display:flex; align-items:center; gap:6px;">
                <span style="font-size:1.2em;">🎨</span>
                <span style="opacity:0.5; font-size:0.9em; font-weight:600; text-transform:uppercase;">Color</span>
                <strong>${data.color}</strong>
            </span>
            <span style="background:rgba(255,255,255,0.6); border:1px solid rgba(0,0,0,0.1); padding:6px 14px; border-radius:50px; font-size: 0.85em; color:#333; display:flex; align-items:center; gap:6px;">
                <span style="font-size:1.2em;">🍀</span>
                <span style="opacity:0.5; font-size:0.9em; font-weight:600; text-transform:uppercase;">Luck</span>
                <strong>${data.item}</strong>
            </span>
        </div>
    </div>
    `;
};

class SplitText {
    constructor(element, vars) {
        this.element = element;
        this.vars = vars;
        this.words = [];
        this.chars = [];
        this._originalText = element.innerText;
        this.split(vars);
    }
    split(vars) {
        const text = this.element.innerText.trim();
        this.element.innerHTML = '';
        this.element.style.whiteSpace = 'nowrap';
        if (vars.type === 'chars' || vars.type.includes('chars')) {
            const words = text.split(' ');
            words.forEach((wordText, wIndex) => {
                const wordDiv = document.createElement('div');
                wordDiv.style.display = 'inline-block';
                wordDiv.style.whiteSpace = 'nowrap';
                const chars = wordText.split('');
                chars.forEach((charText) => {
                    const charDiv = document.createElement('div');
                    charDiv.innerText = charText;
                    charDiv.style.display = 'inline-block';
                    charDiv.className = 'char';
                    wordDiv.appendChild(charDiv);
                    this.chars.push(charDiv);
                });
                this.element.appendChild(wordDiv);
                if (wIndex < words.length - 1) {
                    const space = document.createElement('span');
                    space.innerHTML = '&nbsp;';
                    this.element.appendChild(space);
                }
            });
        } else {
            const words = text.split(' ');
            words.forEach((word, i) => {
                const wordDiv = document.createElement('div');
                wordDiv.className = vars.wordsClass || 'word';
                wordDiv.style.display = 'inline-block';
                wordDiv.innerText = word;
                this.element.appendChild(wordDiv);
                this.words.push(wordDiv);
                if (i < words.length - 1) {
                    const space = document.createElement('span');
                    space.innerHTML = '&nbsp;';
                    this.element.appendChild(space);
                }
            });
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {

    const appContainer = document.getElementById('app-container');
    const gallery = document.getElementById('gallery');
    const introOverlay = document.getElementById('intro-overlay');
    const mainTitle = document.getElementById('main-title');
    const startBtn = document.getElementById('start-btn');
    
    const menuArea = document.getElementById('menu-area');
    const optionsContainer = document.getElementById('options-container');
    const optionBtns = document.querySelectorAll('.options-container .option-btn');
    
    const splitContainer = document.getElementById('split-container');
    const activeCategoryLabel = document.getElementById('active-category-label');
    const subOptionsList = document.querySelector('.sub-options-list');

    const instructionText = document.getElementById('instruction-text');
    
    const resultLayout = document.getElementById('result-layout');
    const resCardTarget = document.getElementById('res-card-target');
    const resHeader = document.querySelector('.res-header');
    const resMainTitle = document.querySelector('.res-main-title');
    
    const resNavRow = document.querySelector('.res-nav-row');
    const resTextContainer = document.querySelector('.res-text-container');
    
    const prevCatBtn = document.getElementById('prev-cat-btn');
    const nextCatBtn = document.getElementById('next-cat-btn');

    if(resMainTitle) {
        resMainTitle.addEventListener('click', () => {
            gsap.to(appContainer, {
                opacity: 0,
                duration: 0.8,
                ease: "power2.inOut",
                onComplete: () => {
                    window.location.reload();
                }
            });
        });
    }

    const generateShakyImages = () => {
        const totalCardsNeeded = 25; 
        const maxIndex = 70;
        const specialStart = 30;
        const specialEnd = 39;

        let specialPool = [];
        let normalPool = [];

        for (let i = 0; i <= maxIndex; i++) {
            if (i >= specialStart && i <= specialEnd) {
                specialPool.push(i);
            } else {
                normalPool.push(i);
            }
        }

        const shuffleArray = (array) => {
            for (let i = array.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [array[i], array[j]] = [array[j], array[i]];
            }
            return array;
        };

        specialPool = shuffleArray(specialPool);
        normalPool = shuffleArray(normalPool);

        let selectedIndices = [];
        selectedIndices.push(specialPool[0]);

        const remainingSlots = totalCardsNeeded - selectedIndices.length;
        for (let i = 0; i < remainingSlots; i++) {
            selectedIndices.push(normalPool[i]);
        }

        selectedIndices = shuffleArray(selectedIndices);

        return selectedIndices.map(index => {
            const numStr = index.toString().padStart(2, '0');
            const baseName = `base-shaky-${numStr}`;
            
            return {
                title: `Paanz ${numStr}`,
                img: `myimg/picks/${baseName}-right.png`,        
                imgHover: `myimg/picks/${baseName}-motion.gif`,  
                imgActive: `myimg/picks/${baseName}-turn.png`    
            };
        });
    };

    const preloadGifs = (imgList) => {
        imgList.forEach(item => {
            const img = new Image();
            img.src = item.imgHover; 
            const img2 = new Image();
            img2.src = item.imgActive; 
        });
    };

    let images = generateShakyImages();

    images.forEach((item, i) => {
        const card = document.createElement('div');
        card.className = 'card';
        card.style.cursor = 'default';
        card.innerHTML = `<div class="card-inner"><img src="${item.img}" alt="${item.title}" loading="lazy" /></div>`;
        gallery.appendChild(card);
    });

    const cards = gsap.utils.toArray('.card');
    
    const refreshCardImages = () => {
        const newImagesData = generateShakyImages();
        images = newImagesData;
        preloadGifs(images);
        cards.forEach((card, i) => {
            const img = card.querySelector('img');
            img.src = images[i].img;
        });
    };

    let activeIndex = -1;
    
    const state = {
        isAnimating: false,
        isExpanded: false, 
        isIntroDone: false,
        isStarted: false,
        isRevealed: false,
        menuActive: false, 
        isInteractionEnabled: true, 
        galleryRotationOffset: 0,
        shakyClicked: false 
    };

const calculateRadius = () => {
        // 手機版 (不動)
        if (window.innerWidth <= 430) return window.innerWidth * 0.40; 
        
        // 🎯 平板專屬 (431 ~ 1023)：把半徑鎖死在 210，讓圓環往內縮，解除擁擠感！
        if (window.innerWidth >= 431 && window.innerWidth < 1024) {
            return 210; 
        }

        // 電腦版 (不動)
        if (window.innerWidth >= 1024 && window.innerWidth <= 1600) {
            return 260; 
        }
        if (window.innerWidth > 1600) {
            return 320; 
        }
        
        return 275; 
    };

    const params = {
        radius: calculateRadius(), 
        lerpFactor: 0.1,
        isMobile: window.innerWidth < 1000
    };

    window.addEventListener('resize', () => {
        params.radius = calculateRadius();
        params.isMobile = window.innerWidth < 1000;
        cards.forEach((card, i) => {
            const count = cards.length;
            const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
            const x = params.radius * Math.cos(angle);
            const y = params.radius * Math.sin(angle);
            
            if (!state.isExpanded && !state.isAnimating) {
                 gsap.set(card, { x: x, y: y });
            }
        });
    });

    const mouse = {
        targetX: 0, targetY: 0, targetZ: 0,
        currentX: 0, currentY: 0, currentZ: 0
    };

    const cardStates = cards.map(() => ({
        currentRotation: 180, targetRotation: 0,
        currentScale: 1, targetScale: 1,
        currentX: 0, targetX: 0,
        currentY: 0, targetY: 0
    }));

    const initCards = () => {
        const count = cards.length;
        cards.forEach((card, i) => {
            const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
            card.dataset.angle = angle;

            card.style.cursor = 'default';
            
            const x = params.radius * Math.cos(angle);
            const y = params.radius * Math.sin(angle);
            
            gsap.set(card, {
                x: x, y: y,
                rotationY: 0, rotation: (angle * 180 / Math.PI) + 90,
                transformOrigin: "center center", transformPerspective: 800,
                scale: 0, opacity: 0
            });
        });
    };
    initCards();

    gsap.ticker.add(() => {
        if (state.isExpanded || state.isAnimating) return;

        if (state.isInteractionEnabled) {
            mouse.currentX += (mouse.targetX - mouse.currentX) * params.lerpFactor;
            mouse.currentY += (mouse.targetY - mouse.currentY) * params.lerpFactor;
            mouse.currentZ += (mouse.targetZ - mouse.currentZ) * params.lerpFactor;
        } else {
            mouse.currentZ = 0; mouse.targetZ = 0;
        }

        gsap.set(gallery, {
            rotateX: mouse.currentX,
            rotateY: mouse.currentY,
            rotation: mouse.currentZ + state.galleryRotationOffset,
            transformOrigin: "center center"
        });

        cards.forEach((card, i) => {
            const s = cardStates[i];
            const angle = parseFloat(card.dataset.angle);

            s.currentRotation += (s.targetRotation - s.currentRotation) * params.lerpFactor;
            s.currentScale += (s.targetScale - s.currentScale) * params.lerpFactor;
            s.currentX += (s.targetX - s.currentX) * params.lerpFactor;
            s.currentY += (s.targetY - s.currentY) * params.lerpFactor;

            const baseX = params.radius * Math.cos(angle);
            const baseY = params.radius * Math.sin(angle);

            gsap.set(card, {
                x: baseX + s.currentX,
                y: baseY + s.currentY,
                rotationY: s.currentRotation,
                scale: s.currentScale,
                rotation: (angle * 180 / Math.PI) + 90,
                transformPerspective: 1000
            });
        });
    });

    const runIntro = () => {
        state.isAnimating = true;
        state.isExpanded = true;
        state.isRevealed = false; 

        if (window.innerWidth >= 1024) {
            gsap.set('.gallery-container', { scale: 1, top: 0 });
        } else {
            gsap.set(gallery, { rotateX: 0, rotateY: 0, rotation: 0, scale: 1 });
        }

        gsap.set(gallery, { rotateX: 0, rotateY: 0, rotation: 0, scale: 1 });
        mouse.currentX = 0; mouse.currentY = 0; mouse.currentZ = 0;
        mouse.targetX = 0; mouse.targetY = 0; mouse.targetZ = 0;

        const tl = gsap.timeline({
            onComplete: () => {
                cardStates.forEach(s => {
                    s.currentRotation = 0; 
                    s.targetRotation = 0;
                    s.currentScale = 1;
                    s.targetScale = 1;
                });

                state.isAnimating = false;
                state.isExpanded = false;
                state.isIntroDone = true;
            }
        });

        cards.forEach((card) => {
            const randX = (Math.random() - 0.5) * window.innerWidth * 1.5;
            const randY = (Math.random() - 0.5) * window.innerHeight * 1.5;
            gsap.set(card, { x: randX, y: randY, opacity: 0, scale: 1, rotation: 0 });
        });

        const isSmallScreen = window.innerWidth < 768;
        const isDesktop = window.innerWidth >= 1024; 
        const gridCols = 5;
        const gap = isSmallScreen ? 20 : 30; 
        const cardWidth = isSmallScreen ? 30 : (isDesktop ? 54 : 45); 
        const cardHeight = isSmallScreen ? 40 : (isDesktop ? 70 : 60);
        const cellWidth = cardWidth + gap;
        const cellHeight = cardHeight + gap;

        tl.to(cards, {
            opacity: 1, duration: 1.6, stagger: 0.04, ease: "power2.out"
        }).to(cards, {
            x: (i) => { const col = i % gridCols; return (col - 2) * cellWidth; },
            y: (i) => { const row = Math.floor(i / gridCols); return (row - 2) * cellHeight; },
            rotation: 0, rotationY: 0, scale: 1,
            duration: 2.4, stagger: 0.04, ease: "expo.inOut"
        }, "<0.4").to(cards, {
            x: (i) => { const angle = parseFloat(cards[i].dataset.angle); return params.radius * Math.cos(angle); },
            y: (i) => { const angle = parseFloat(cards[i].dataset.angle); return params.radius * Math.sin(angle); },
            rotation: (i) => { const angle = parseFloat(cards[i].dataset.angle); return (angle * 180 / Math.PI) + 90; },
            rotationY: 0, scale: 1,
            duration: animConfig.introAnimation.speed, 
            stagger: 0.05, 
            ease: `elastic.out(${animConfig.introAnimation.elastic}, 0.5)`
        }, "+=0.6");

        const splitTitle = new SplitText(mainTitle, { type: "chars" });
        gsap.set(mainTitle, { opacity: 1 });
        
        // 加上 rotationZ: 0.01 與 force3D: true，強制開啟 GPU 運算防止抖動
        gsap.set(splitTitle.chars, { 
            opacity: 0, 
            y: 20, 
            filter: "blur(10px)",
            rotationZ: 0.01, 
            force3D: true 
        });
        
        // 🚀 時間改回原本的 "-=1.0"，讓它在卡片就位後才優雅浮現
        tl.to(splitTitle.chars, {
            opacity: 1, 
            y: 0, 
            filter: "blur(0px)",
            rotationZ: 0, 
            force3D: true,
            duration: 1, 
            stagger: 0.05, 
            ease: "power2.out"
        }, "-=1.0");

        // 🚀 按鈕時間也改回原本的 "-=0.5"
        tl.to(startBtn, {
            opacity: 1, y: 0, duration: 0.8, ease: "back.out(1.7)"
        }, "-=0.5");
    };

    startBtn.addEventListener('click', () => {
        preloadGifs(images);
        startBtn.classList.add('active');

        setTimeout(() => {
            const tl = gsap.timeline();
            tl.to([mainTitle, startBtn], {
                opacity: 0, 
                boxShadow: "0 0 0 rgba(0,0,0,0)",
                textShadow: "none",
                backdropFilter: "blur(0px)",
                duration: 0.8, 
                ease: "power2.inOut",
                onComplete: () => {
                    startBtn.style.display = 'none';
                    startBtn.classList.remove('active'); 
                    
                    menuArea.style.display = 'flex';
                    optionsContainer.style.display = 'flex';
                    optionsContainer.style.opacity = 0;
                    splitContainer.style.display = 'none';
                    splitContainer.style.opacity = 0;
                    state.menuActive = true; 
                    gsap.set(mainTitle, { y: 0 });
                    if (window.innerWidth <= 430) {
                        mainTitle.style.fontSize = '8vw'; 
                    } else if (window.innerWidth <= 768) {
                        mainTitle.style.fontSize = '6vw'; 
                    } else {
                        mainTitle.style.fontSize = '3vw'; 
                    }
                    gsap.set(optionsContainer, { opacity: 0, y: 20 });
                    gsap.set(optionBtns, { opacity: 0, y: 10 });
                }
            })
            .to(mainTitle, { opacity: 1, y: 0, duration: 3.0, ease: "power2.out", delay: 0.8 })
            .to(optionsContainer, { opacity: 1, y: 0, duration: 1.5, ease: "power2.out" }, "-=2.4")
            .to(optionBtns, { opacity: 1, y: 0, duration: 1.0, stagger: 0.2, ease: "back.out(1.2)" }, "-=2.0");
        }, 150); 
    });

    optionBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            optionBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            const type = e.target.dataset.type;
            
            currentSelection.category = type; 
            currentSelection.subType = contentData[type].options[0].id;
            setTimeout(() => {
                if (type === 'luck' || type === 'love' || type === 'career') { 
                    updateSubMenu(type);
                    gsap.to(optionsContainer, {
                        opacity: 0, y: -10, duration: 0.4, ease: "power2.in",
                        onComplete: () => {
                            optionsContainer.style.display = 'none'; 
                            splitContainer.style.display = 'flex'; 
                            activeCategoryLabel.textContent = contentData[type].label;
                            gsap.fromTo(splitContainer, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" });
                            gsap.fromTo(activeCategoryLabel, { x: -20, opacity: 0 }, { x: 0, opacity: 1, duration: 0.8, ease: "power2.out", delay: 0.1 });
                            
                            const newSubBtns = document.querySelectorAll('.sub-options-list .option-btn');
                            gsap.fromTo(newSubBtns, { opacity: 0, x: 20 }, { opacity: 1, x: 0, duration: 1.2, stagger: 0.2, ease: "power2.out", overwrite: "auto", transition: "none", clearProps: "transition"});
                        }
                    });
                }
            }, 250);
        });
    });

    function updateSubMenu(category) {
        const data = contentData[category];
        subOptionsList.innerHTML = ''; 

        data.options.forEach((option) => {
            const btn = document.createElement('button');
            btn.className = `option-btn ${data.className}`;
            btn.textContent = option.text;
            btn.dataset.subtype = option.id;
            
            btn.addEventListener('click', (e) => {
                const subtype = e.target.dataset.subtype;
                currentSelection.subType = subtype;
                document.querySelectorAll('.sub-options-list .option-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active'); 
                setTimeout(() => { handleSelection(); }, 300);
            });

            subOptionsList.appendChild(btn);
        });
    }

    const handleSelection = () => {
        state.isStarted = true;
        state.menuActive = false; 
        startFortuneSpin(); 
    };

    const startFortuneSpin = () => {
        preloadGifs(images);
        state.isAnimating = true;
        state.isRevealed = false;
        state.isInteractionEnabled = false; 
        
        gsap.killTweensOf(instructionText);
        gsap.set(instructionText, { opacity: 0 });
        
        gsap.to('.gallery-container', { 
            scale: 1, 
            top: 0, 
            duration: 0.5, 
            ease: "power2.out" 
        });
        gsap.to(gallery, { rotateX: 0, rotateY: 0, duration: 0.5, ease: "power2.out" });

        mouse.currentX = 0; mouse.currentY = 0; mouse.currentZ = 0;
        mouse.targetX = 0; mouse.targetY = 0; mouse.targetZ = 0;

        cardStates.forEach(s => { 
            s.targetX = 0; s.targetY = 0; 
            s.targetRotation = 180; s.currentRotation = 180;
            s.targetScale = 1; s.currentScale = 1; 
        });

        cards.forEach((card, i) => {
           const angle = parseFloat(card.dataset.angle);
           gsap.to(card, { x: params.radius * Math.cos(angle), y: params.radius * Math.sin(angle), rotationY: 180, scale: 1, duration: 0.5, ease: "power2.out" });
        });

        setTimeout(() => {
            refreshCardImages();
        }, 600);

        const currentRot = gsap.getProperty(gallery, "rotation");
        const targetRot = Math.round(currentRot / 360) * 360 + (360 * animConfig.spinAnimation.extraRounds); 

        const finalScale = 1;

        gsap.to('.gallery-container', {
            scale: finalScale,
            duration: animConfig.spinAnimation.duration, 
            ease: "power2.inOut"
        });

        gsap.to(gallery, {
            rotation: targetRot, 
            duration: animConfig.spinAnimation.duration, 
            ease: "power3.out", 
            onComplete: () => {
                state.galleryRotationOffset = targetRot;
                state.isInteractionEnabled = true; 
                flipCardsOneByOne(); 
            }
        });
    };

const flipCardsOneByOne = () => {
        gsap.killTweensOf(instructionText);
        gsap.set(instructionText, { opacity: 0 });

        // 🌟 更新為 A 組合的文字
        if (currentSelection.subType) {
            instructionText.textContent = "PICK YOUR CARD!";
        } else {
            instructionText.textContent = "CHOOSE A TOPIC!"; 
        }

        instructionText.style.top = ''; 
        instructionText.style.bottom = ''; 

        // 🎯 廢除百分比！改用「中心點往下推」的絕對定位法
        let pushDown = 0;
        if (resultLayout.style.visibility === 'visible') {
            // 第二階段（開獎洗牌）：鎖定圓環中心
            pushDown = window.innerWidth >= 1024 ? 78 : 0;
            
            if (window.innerWidth >= 1700 && window.innerHeight < 920) pushDown = 65;
            if (window.innerWidth >= 760 && window.innerWidth <= 820) pushDown = 70;

            // 🎯 新增：從大圖洗牌回來時，小手機的文字跟隨圓環往下推 45px
            if (window.innerWidth <= 415) pushDown = 45;

} else {
            // 第一階段（選單）：永遠從正中心往下推固定距離
            if (window.innerWidth <= 430) {
                // 🎯 針對 390px 附近 (如 iPhone 12 Pro)，微調往下推的距離
                // 將原本的固定乘法邏輯，針對 390px 寬度做特別處理
                if (window.innerWidth >= 385 && window.innerWidth <= 395) {
                    pushDown = 95; // 數值越大，字越往下，你可以嘗試 130 或 135
                } else {
                    // 其他寬度 (如 375, 430) 維持原本的邏輯
                    pushDown = window.innerWidth * 0.24;
                }
            } else if (window.innerWidth < 1024) {
                pushDown = 110;
            } else {
                pushDown = 160; 
            }
        }

        gsap.set(instructionText, { 
            top: "50%", 
            bottom: "auto", 
            yPercent: -50,   
            xPercent: -50,   
            y: pushDown,     
            x: 0,
            overwrite: true 
        });

        const tl = gsap.timeline({
            onComplete: () => {
                state.isAnimating = false;
                state.isRevealed = true; 
                
                cardStates.forEach(s => {
                    s.currentRotation = 0;
                    s.targetRotation = 0;
                });
                cards.forEach(card => card.style.cursor = 'pointer');
                gsap.to(instructionText, { opacity: 1, duration: 0.8, delay: 0.1 });
            }
        });

        tl.to(cards, {
            rotationY: 0, duration: 0.8, stagger: 0.04, ease: "power2.out",
            onStart: () => { cardStates.forEach(s => s.targetRotation = 0); }
        });
    };

        const resetToPickState = () => {
        isFinalResultLocked = false; 
        gsap.set('.gallery-container', { pointerEvents: "auto" });

        cards.forEach(card => {
            card.classList.remove('card-selected');
            card.classList.remove('is-active');
            card.classList.remove('is-revealed');
            card.classList.remove('is-exploding');
            card.classList.remove('is-pressed');
            
            // 🌟 清除記憶：確保下一次玩的時候從頭開始
            card.classList.remove('has-hovered'); 

            const inner = card.querySelector('.card-inner');
            if (inner) inner.classList.remove('style-super-lucky', 'style-good-vibes', 'style-gentle-reminder', 'style-shaky-chaos');
            
            const badge = card.querySelector('.card-badge');
            if (badge) badge.remove();
        });
        currentVibeResult = null;

        if (state.isAnimating) return;
        state.isAnimating = true;
        state.isInteractionEnabled = false;
        state.shakyClicked = false; 

        gsap.killTweensOf(instructionText);
        gsap.set(instructionText, { opacity: 0 });
        
        gsap.killTweensOf(resTextContainer);
        gsap.set(resTextContainer, { opacity: 0 });

        forceResetCardsToBack(); 

        mouse.currentX = 0; mouse.currentY = 0; mouse.currentZ = 0;
        mouse.targetX = 0; mouse.targetY = 0; mouse.targetZ = 0;

        const currentRot = gsap.getProperty(gallery, "rotation");
        let targetRot = Math.round(currentRot / 360) * 360 + 1080;

        const tl = gsap.timeline({
            onComplete: () => {
                state.isExpanded = false; 
                state.galleryRotationOffset = targetRot;
                cardStates.forEach(s => {
                    s.currentRotation = 180;
                    s.targetRotation = 180;
                });
                state.isInteractionEnabled = true;
                flipCardsOneByOne();
            }
        });
        
        setTimeout(() => {
            refreshCardImages();
        }, 600);

        tl.addLabel("syncAll");
        const targetScale = window.innerWidth >= 1024 ? 0.85 : 1; 
        
// 🎯 神級修正：PC 維持往下推 78px 避開選單，手機版歸零 (0)，讓圓環回到正中央！
        let targetTop = window.innerWidth >= 1024 ? 78 : 0; 
        
        if (window.innerWidth >= 1700 && window.innerHeight < 920) targetTop = 65;
        if (window.innerWidth >= 760 && window.innerWidth <= 820) targetTop = 55;

        // 🎯 新增：針對 iPhone SE, S23 Ultra 等小手機，退回洗牌時往下推 45px
        if (window.innerWidth <= 415) {
            targetTop = 45;
        }

        tl.to('.gallery-container', { 
            top: targetTop,           
            scale: targetScale, 
            x: 0, y: 0, 
            duration: 2.0, 
            ease: "power2.inOut" 
        }, "syncAll");

        tl.to(gallery, { rotation: targetRot, x: 0, y: 0, scale: 1, rotateX: 0, rotateY: 0, duration: 2.0, ease: "power2.inOut" }, "syncAll");
        tl.to(cards, {
            x: (i) => params.radius * Math.cos(parseFloat(cards[i].dataset.angle)),
            y: (i) => params.radius * Math.sin(parseFloat(cards[i].dataset.angle)),
            rotationY: 180, rotationX: 0, scale: 1, stagger: 0, duration: 2.0, ease: "power2.inOut"
        }, "syncAll");
    };

    function forceResetCardsToBack() {
        cards.forEach((card, i) => {
            gsap.set(card, { zIndex: 200, transformStyle: "preserve-3d" });
            card.style.pointerEvents = 'auto';
            card.style.cursor = 'pointer';
            card.style.cursor = 'default';
            cardStates[i].currentRotation = 180;
            cardStates[i].targetRotation = 180;
            cardStates[i].currentScale = 1;
            cardStates[i].targetScale = 1;
            card.onmouseenter = null;
            card.onmouseleave = null;
            
            card.onclick = (e) => {
                e.stopPropagation();
                if (isFinalResultLocked) return;
                if (!state.isStarted) return;
                if (state.isAnimating) return;
                if (state.isExpanded) return; 
                executeCardTransition(i);
            };
            
            const img = card.querySelector('img');
            img.src = images[i].img; 
        });
    }

    function updateResultPageUI(updateText = true) {
    const catData = contentData[currentSelection.category];
    const subOptionData = currentSelection.subType ? catData.options.find(opt => opt.id === currentSelection.subType) : null;
    
    const resCategoryLabel = document.getElementById('res-category-label');
    if (resCategoryLabel) resCategoryLabel.textContent = catData.label;

    const resBtnGroup = document.querySelector('.res-btn-group');
    if (resBtnGroup) {
        resBtnGroup.innerHTML = ''; 
        catData.options.forEach(opt => {
            const btn = document.createElement('button');
            btn.className = `option-btn ${catData.className}`;
            btn.style.fontSize = '11px';
            btn.textContent = opt.text;
            
            if (currentSelection.subType && opt.id === currentSelection.subType) { 
                btn.classList.add('active'); 
            }
            
            btn.onclick = () => {
                if (state.isAnimating) return;
                if (currentSelection.subType !== opt.id) {
                    Array.from(resBtnGroup.children).forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    currentSelection.subType = opt.id;
                    resetToPickState();
                }
            };
            resBtnGroup.appendChild(btn);
        });
    }

const resText = document.querySelector('.res-text');
    if (updateText && resText) { 
        if (subOptionData) {
            resText.innerHTML = currentVibeResult ? getDailyVibeTextHTML(currentVibeResult) : subOptionData.result;
        } else {
            // 🌟 徹底移除提示字，當沒有選擇子分類時，這裡保持絕對的乾淨
            resText.innerHTML = '';
        }
    }
}

    const categoryOrder = ['luck', 'love', 'career'];

function switchCategory(direction) {
        if (state.isAnimating) return;
        
        let currentIndex = categoryOrder.indexOf(currentSelection.category);
        let newIndex = currentIndex + direction;
        if (newIndex < 0) { newIndex = categoryOrder.length - 1; } 
        else if (newIndex >= categoryOrder.length) { newIndex = 0; }
        
        const newCategory = categoryOrder[newIndex];
        currentSelection.category = newCategory;
        
        currentSelection.subType = null; 
        state.shakyClicked = false;      

        gsap.set(".res-text-container", { 
            display: "flex", 
            opacity: 1, 
            y: 0,
            marginTop: "20px" 
        }); 

        updateResultPageUI(true); 
        
        // 🌟 神級修正：區分狀態，讓連按箭頭變得極度順暢！
        if (state.isExpanded) {
            // 情況一：正在看大圖。必須強制把牌收回圓環並洗牌
            resetToPickState();
        } else {
            // 情況二：只是在看圓環。不需要洗牌！只要瞬間淡入淡出文字即可
            const instructionText = document.getElementById('instruction-text');
            if (instructionText) {
                gsap.to(instructionText, { 
                    opacity: 0, 
                    duration: 0.15, 
                    onComplete: () => {
                        instructionText.textContent = "CHOOSE A TOPIC!";
                        gsap.to(instructionText, { opacity: 1, duration: 0.15 });
                    }
                });
            }
        }

        const resBtnGroup = document.querySelector('.res-btn-group');
        if(resBtnGroup) {
            gsap.fromTo(resBtnGroup.children, { opacity: 0, y: 5 }, { opacity: 1, y: 0, duration: 0.3, stagger: 0.05, ease: "power1.out" });
        }
    }

    prevCatBtn.addEventListener('click', (e) => { e.stopPropagation(); switchCategory(-1); });
    nextCatBtn.addEventListener('click', (e) => { e.stopPropagation(); switchCategory(1); });

    function revealResultUI() {
        resultLayout.style.visibility = 'visible';
        gsap.to(resultLayout, { opacity: 1, duration: 0.8 });
        gsap.set(resTextContainer, { opacity: 0, marginTop: "100px" });
        const elements = [resHeader, resNavRow];
        gsap.fromTo(elements, { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.2, ease: "power2.out" });
    }

    function revealFortuneText() {
        // 在卡片被點開後，才真正填入結果文字
        updateResultPageUI(true); 
        gsap.to(resTextContainer, { opacity: 1, y: 0, duration: 2.4, ease: "power2.out" });
        if (currentVibeResult) {
            const activeCard = document.querySelector('.card.card-selected');
            if (activeCard) {
                const badge = activeCard.querySelector('.card-badge');
                if (badge) {
                    gsap.to(badge, { 
                        opacity: 1, scale: 1, duration: 1, ease: "back.out(2)", delay: 0.5 
                    });
                }
            }
        }
    }

    const executeCardTransition = (index) => {
        if (!currentSelection.subType) {
            gsap.to(resNavRow, { x: 10, repeat: 3, yoyo: true, duration: 0.1 }); 
            return; 
        }

        if (isFinalResultLocked || state.isAnimating) return;
        
        // 【關鍵修正】在動畫開始前，清空文字並隱藏容器，確保放大過程中不會看到答案
        const resText = document.querySelector('.res-text');
        if (resText) resText.innerHTML = '';
        gsap.set(resTextContainer, { display: "flex", opacity: 0 });

        isFinalResultLocked = true;
        gsap.set('.gallery-container', { pointerEvents: "none" });
        gsap.set('#intro-overlay', { pointerEvents: "none" });
        gsap.killTweensOf('.gallery-container');
        gsap.killTweensOf(instructionText);
        gsap.set(instructionText, { opacity: 0 });

        const activeCard = cards[index];
        activeCard.classList.add('is-active');

        currentVibeResult = null;
        const { category, subType } = currentSelection;

        if (category === 'luck') {
            if (subType === 'today') currentVibeResult = dailyVibePool[Math.floor(Math.random() * dailyVibePool.length)];
            else if (subType === 'year') currentVibeResult = yesOrNoPool[Math.floor(Math.random() * yesOrNoPool.length)];
            else if (subType === 'future') currentVibeResult = universeSaysPool[Math.floor(Math.random() * universeSaysPool.length)];
        } else if (category === 'love') {
            if (subType === 'crush') currentVibeResult = loveRadarPool[Math.floor(Math.random() * loveRadarPool.length)];
            else if (subType === 'partner') currentVibeResult = loveMovePool[Math.floor(Math.random() * loveMovePool.length)];
            else if (subType === 'self') currentVibeResult = loveSelfPool[Math.floor(Math.random() * loveSelfPool.length)];
        } else if (category === 'career') {
            if (subType === 'job') currentVibeResult = careerMoneyPool[Math.floor(Math.random() * careerMoneyPool.length)];
            else if (subType === 'wealth') currentVibeResult = careerBossPool[Math.floor(Math.random() * careerBossPool.length)];
            else if (subType === 'goal') currentVibeResult = careerGoalPool[Math.floor(Math.random() * careerGoalPool.length)];
        }

        if (currentVibeResult) {
            const badge = document.createElement('div');
            badge.className = 'card-badge';
            badge.textContent = currentVibeResult.icon;
            activeCard.appendChild(badge);
        }

        // 僅更新標籤和按鈕，不更新結果文字 (傳入 false)
        updateResultPageUI(false); 

        state.isAnimating = true;
        state.isExpanded = true;
        activeIndex = index;
        document.body.style.cursor = 'default';

        cards.forEach((card, i) => {
            if (i === index) {
                card.style.pointerEvents = 'auto'; 
                card.style.cursor = 'pointer';
            } else {
                card.style.pointerEvents = 'none'; 
            }
        });

        gsap.to([mainTitle, splitContainer, optionsContainer], {
            opacity: 0, y: -50, duration: 0.5, ease: "power2.in",
            onComplete: () => {
                gsap.set([mainTitle, splitContainer, optionsContainer, "#intro-overlay"], { display: "none" });
            }
        });
        
        gsap.set(activeCard, { zIndex: 500 });
        const cardData = images[index];
        const cardImg = activeCard.querySelector('img');
        const angle = parseFloat(activeCard.dataset.angle); 
        const cardDeg = angle * (180 / Math.PI); 
        let targetRotation = -90 - cardDeg;
        let spinCount = 3; 
        const currentRot = gsap.getProperty(gallery, "rotation");
        while (targetRotation <= currentRot) { targetRotation += 360; }
        targetRotation += (360 * spinCount);
        // 這裡只針對 1024~1700 之間的螢幕縮小「放大後的圓」
        // 1920 螢幕寬度通常會大於 1700，所以會維持原本的 4.5 倍
        // 這裡只針對 1024~1700 之間的螢幕縮小「放大後的圓」
        let scaleFactor = 4.5; 
        if (window.innerWidth >= 1024 && window.innerWidth < 1700) {
            scaleFactor = 3.6; 
        } else if (window.innerWidth >= 431 && window.innerWidth < 1024) {
            // 🎯 平板專屬：將大圖倍率降到 2.8，避免 824px 矮螢幕撞到上方按鈕
            scaleFactor = 2.8; 
        }
        
        let targetCardY = window.innerHeight * 0.15; // 原本的基礎預設值
        
        // (這裡保留你原本 1920 滿版的設定)
        if (window.innerWidth >= 1700 && window.innerHeight >= 920) {
            targetCardY = window.innerHeight * 0.10; 
        }
        
        // 👇 新增這段：專對 1920 (大螢幕) 但「沒有滿版」(高度小於 920) 時，把大圖往上提
        if (window.innerWidth >= 1700 && window.innerHeight < 920) {
            targetCardY = window.innerHeight * 0.135; // 數值越小越上面，如果覺得還不夠上，可以改成 0 甚至負數 (例如 -20)
        }

        if (window.innerWidth >= 431 && window.innerWidth < 1024) {
             // 🎯 把 60 加大到 100，讓短螢幕 (824px) 的大圖能確實降下來避開按鈕
             targetCardY = window.innerHeight < 900 ? 100 : 0; 
        }
        
        // 🌟 新增：1110px 極限滿版專屬
        // 只有跨過 1110px，才把大圖往上提 (數字越小，圖越上面)
        if (window.innerWidth >= 1700 && window.innerHeight >= 920) {
            targetCardY = window.innerHeight * 0.10; 
        }

// 👇 🎯 終極精準狙擊：結合未來 iPhone 防禦與 Android 工具列補償機制
        const w = window.innerWidth;
        const h = window.innerHeight;

        // 1. 🍎 針對 iPhone Max/Plus 系列 (包含未來的 16/17 Pro Max)
        // 💡 將寬度上限放寬到 445，完美捕捉 iPhone 16 Pro Max 的 440px
        if (w >= 425 && w <= 445 && h >= 850) {
            targetCardY = 40; 
        }
        
        // 2. 🍎 針對 iPhone Pro/數字基礎版 (包含未來的 16/17 Pro)
        // 💡 將寬度上限放寬到 415，完美捕捉 iPhone 16 Pro 的 402px
        else if (w >= 385 && w <= 415 && h >= 800) {
            targetCardY = 60; 
        }

        // 🎯 新增：微米級攔截 iPhone SE (375x667)，將過低的大圖往上提！
        else if (w >= 370 && w <= 380 && h <= 700) {
            targetCardY = 80; // 👈 數值越小，大圖越往上。如果覺得還不夠高，可以改成 40 或 30
        }
        
        // 3. 🤖 S23 / S8+ 等 Android 陣營
        else if (w >= 350 && w <= 450) {
            let baseOffset = (w * 0.5) - 85; 
            
            if (h < 850) {
                baseOffset -= -5; 
            }
            
            targetCardY = baseOffset; 

            // 👇 🌟 S23 專屬：把主分類 (LUCK) 往下推
            gsap.set('.res-nav-row', { marginTop: 10, overwrite: "auto" }); 
            
            // 🚨 破盾攻擊：用原生 JS 帶上 important 強制覆蓋 CSS，把子分類推下去！
            const btnGroup = document.querySelector('.res-btn-group');
            if (btnGroup) {
                // 如果覺得 25px 不夠開，這裡可以改成 30px 甚至 40px
                btnGroup.style.setProperty('margin-top', '15px', 'important');
            }
        }

        const moveY = (params.radius * scaleFactor) + targetCardY;

        const tl = gsap.timeline({
            onComplete: () => {
                state.isAnimating = false;
                gsap.set(activeCard, { transformStyle: "flat", zIndex: 9999 });
                
                if (currentVibeResult) {
                    activeCard.classList.add('card-selected');
                }

                revealResultUI();
                
                if (window.innerWidth <= 768) {
                    cardImg.src = cardData.img;
                    setTimeout(() => {
                        if (!state.shakyClicked) {
                            cardImg.src = cardData.imgHover; 
                        }
                    }, 1000);

                } else {
                activeCard.onmouseenter = () => { 
                    if (!state.shakyClicked) { cardImg.src = cardData.imgHover; } 
                };
                activeCard.onmouseleave = () => { 
                    if (!state.shakyClicked) { 
                        cardImg.src = cardData.img; 
                        
                        // 🌟 賦予記憶：標記這張卡片已經被摸過了
                        activeCard.classList.add('has-hovered'); 
                    } 
                };
            }
                
activeCard.onclick = (e) => {
                    e.stopPropagation();
                    if (!currentSelection.subType || state.shakyClicked) return;
                    state.shakyClicked = true;
                    
                    // 👇 🌟 把它加回來！點擊瞬間換成「轉頭的圖」
                    cardImg.src = cardData.imgActive;      
                    
                    // (不要加 activeCard.classList.add('is-pressed'); 這樣就不會縮小)
                    
                    audioEffect.currentTime = 0;
                    audioEffect.play().catch(e => console.log("Audio Error", e));
                    
                    // 🚀 2. 觸發光暈爆發
                    activeCard.classList.add('is-exploding');
                    
                    // 🚀 3. 短暫延遲後翻牌 (只給光暈一個起手式)
                    setTimeout(() => {
                        if (currentVibeResult) {
                            const inner = activeCard.querySelector('.card-inner');
                            inner.classList.add(`style-${currentVibeResult.type}`);
                        }
                        activeCard.classList.add('is-revealed');
                        activeCard.style.pointerEvents = 'none';
                        
                        audioEffect.onended = () => { revealFortuneText(); audioEffect.onended = null; };
                        
                        activeCard.onmouseenter = null;
                        activeCard.onmouseleave = null;
                    }, 150); 
                };
            }
        });

        tl.to(cards, {
            rotationX: 0, rotationY: 0, scale: 1,
            x: (i) => params.radius * Math.cos(parseFloat(cards[i].dataset.angle)),
            y: (i) => params.radius * Math.sin(parseFloat(cards[i].dataset.angle)),
            duration: 0.5, ease: "power2.out"
        }, "start");
        tl.to(gallery, { rotateX: 0, rotateY: 0, duration: 0.5, ease: "power2.out" }, "start");
        tl.to(gallery, { rotation: targetRotation, scale: scaleFactor, x: 0, y: moveY, rotateX: 0, rotateY: 0, duration: 2.5, ease: "power2.inOut" }, ">");
        tl.to('.gallery-container', { top: window.innerWidth <= 440 ? -175 : -200, scale: 1.1, duration: 2.5, ease: "power2.inOut" }, "<");
    };

    window.addEventListener('mousemove', (e) => {
        if (state.isExpanded || state.isAnimating || params.isMobile) return;
        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;
        const nX = (e.clientX - centerX) / centerX;
        const nY = (e.clientY - centerY) / centerY;
        mouse.targetY = nX * 15; mouse.targetX = -nY * 15; mouse.targetZ = (nX + nY) * 5;

        let currentConfig = animConfig.phase3_Pick; 
        if (!state.isStarted && !state.menuActive) { currentConfig = animConfig.phase1_Start; } 
        else if (!state.isStarted && state.menuActive) { currentConfig = animConfig.phase2_Menu; } 
        else if (state.isRevealed) { currentConfig = animConfig.phase3_Pick; }

        hoveredCardIndex = -1;
        let closestDist = Infinity; 
        let isAnyCardHovered = false;

        cards.forEach((card, i) => {
            const rect = card.getBoundingClientRect();
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            const dist = Math.sqrt(Math.pow(e.clientX - cx, 2) + Math.pow(e.clientY - cy, 2));
            const baseRotation = (state.isRevealed || !state.isStarted) ? 0 : 180;

            if (dist < currentConfig.sensitivity) {
                if (state.isRevealed) {
                    isAnyCardHovered = true;
                    if (dist < closestDist) { closestDist = dist; hoveredCardIndex = i; }
                }
                const intensity = Math.max(0, 1 - dist / currentConfig.falloff);
                const angle = parseFloat(card.dataset.angle);
                const move = currentConfig.moveAmount * intensity;
                
                if (state.isRevealed || !state.isStarted) {
                    cardStates[i].targetRotation = 180 * intensity; 
                } else {
                    cardStates[i].targetRotation = 180 * (1 - intensity);
                }
                
                cardStates[i].targetScale = 1 + 0.3 * intensity;
                cardStates[i].targetX = move * Math.cos(angle);
                cardStates[i].targetY = move * Math.sin(angle);
            } else {
                cardStates[i].targetRotation = baseRotation; 
                cardStates[i].targetScale = 1;
                cardStates[i].targetX = 0; cardStates[i].targetY = 0;
            }
        });
        if (state.isRevealed) { document.body.style.cursor = isAnyCardHovered ? 'pointer' : 'default'; }
    });

    window.addEventListener('click', (e) => {
        if (isFinalResultLocked) return;
        if (e.target.closest('button') || e.target.closest('.option-btn') || e.target.closest('.nav-arrow') || e.target.closest('.res-main-title')) { return; }
        if (state.isRevealed && !state.isAnimating && !state.isExpanded && hoveredCardIndex !== -1) { executeCardTransition(hoveredCardIndex); }
    });

    cards.forEach((card, i) => {
        card.onclick = (e) => {
            e.stopPropagation();
            if (isFinalResultLocked) return;
            if (!state.isStarted) return;
            if (state.isAnimating) return;
            if (state.isExpanded) return; 
            executeCardTransition(i);
        };
    });

// 🌟 移除強制等待機制，給瀏覽器 0.15 秒建構 DOM 後，直接噴發進場動畫！
    setTimeout(() => {
        runIntro();
    }, 150);

});