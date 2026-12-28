// 🌟 核心防護：強制關閉瀏覽器自作聰明的延遲還原
if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
}

/* ==========================================================================
   About 專屬：精確事件接軌 + 絕對同步換色 + 0誤觸 (about-scroll-v3.js)
   ========================================================================== */

// 1. 精選 16 組真透明小人 ID（對應 myimg/about/base-shaky-[id]-*.png）
const TRANSPARENT_SHAKY_IDS = [
    "21", "01", "02", "03", "04", "05", "06", "07", "08", "09", "10",
    "11", "12", "13", "15", "22"
];

// 2. 嚴格穿插色系的色票庫 (相鄰絕不重複)
const DIVERSE_THEME_COLORS = [
    "#ec52be", "#0f2350", "#f35f20", "#014127", "#7e0f2b", "#006d77",
    "#581074", "#9d2215", "#6545d8", "#69821b", "#a32454", "#004b23",
    "#7f1184", "#005f73", "#e95388", "#008db7", "#674196", "#990000",
    "#164a84", "#76239c", "#016257", "#ea5550", "#300c52", "#01998f"
];

// 3. 循序輪播核心
class SequentialStepEngine {
    constructor(ids, colors) {
        this.ids = ids;
        this.colors = colors;
        this.idIndex = Math.floor(Math.random() * this.ids.length);
        this.colorIndex = Math.floor(Math.random() * this.colors.length);
    }
    getCurrent() {
        return {
            id: this.ids[this.idIndex],
            color: this.colors[this.colorIndex]
        };
    }
    getNext() {
        this.idIndex = (this.idIndex + 1) % this.ids.length;
        this.colorIndex = (this.colorIndex + 1) % this.colors.length;
        return {
            id: this.ids[this.idIndex],
            color: this.colors[this.colorIndex]
        };
    }
    getPrev() {
        this.idIndex = (this.idIndex - 1 + this.ids.length) % this.ids.length;
        this.colorIndex = (this.colorIndex - 1 + this.colors.length) % this.colors.length;
        return {
            id: this.ids[this.idIndex],
            color: this.colors[this.colorIndex]
        };
    }
}
window.shakyEngine = new SequentialStepEngine(TRANSPARENT_SHAKY_IDS, DIVERSE_THEME_COLORS);

function updateBackgroundColorSmoothly(targetColor, instant) {
    if (!targetColor) return;
    window.currentShakyColor = targetColor;
    const els = [document.documentElement, document.body];
    els.forEach((el) => {
        el.style.removeProperty('background');
        el.style.setProperty('background-image', 'none', 'important');
        el.style.setProperty('transition', instant ? 'none' : 'background-color 0.7s ease', 'important');
        el.style.setProperty('background-color', targetColor, 'important');
    });
}

// 取得首發隨機設定
const startPoint = window.shakyEngine.getCurrent();
let currentActiveId = startPoint.id;
let upcomingColor = startPoint.color;
let upcomingId = startPoint.id;

window.msbgc = DIVERSE_THEME_COLORS;
updateBackgroundColorSmoothly(upcomingColor, true);
window.updateBackgroundColorSmoothly = updateBackgroundColorSmoothly;

// 🌟 代理給 shaky-interactive.js 抓取 (避免產生 404 報錯)
function prepareUpcoming(next) {
    upcomingId = next.id;
    upcomingColor = next.color;
    ['center', 'left', 'right', 'turn'].forEach(f => {
        const im = new Image();
        im.src = `myimg/about/base-shaky-${upcomingId}-${f}.png`;
    });
    return `../myimg/about/base-shaky-${upcomingId}-center.png?flag=PNG_${upcomingId}&ext=`;
}
window.aboutPlaylistInstance = {
    getCurrent: () => currentActiveId,
    getPrev: () => prepareUpcoming(window.shakyEngine.getPrev()),
    getNext: () => prepareUpcoming(window.shakyEngine.getNext())
};

window.getExactGifColor = function(imgOrSrc, callback) {
    if (typeof callback === "function") callback(upcomingColor);
    return upcomingColor;
};

// Tampak depan (turn.png) saat scroll turun, tetap beranimasi halus
window.__paanzFrontTween = null;
function setPaanzFrontMode(on) {
    if (on === !!window.__paanzFrontMode) return;
    window.__paanzFrontMode = on;
    const img = document.querySelector('#shakyimg');
    if (!img || typeof gsap === 'undefined') return;
    if (window.__paanzFrontTween) { window.__paanzFrontTween.kill(); window.__paanzFrontTween = null; }
    if (on) {
        gsap.set(img, { rotationY: 0, x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1, transformOrigin: "50% 90%" });
        window.__paanzFrontTween = gsap.to(img, { y: 9, rotation: 2.4, scaleY: 1.02, duration: 0.85, ease: "sine.inOut", yoyo: true, repeat: -1 });
    } else {
        gsap.set(img, { rotationY: 0, x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1, transformOrigin: "50% 50%" });
    }
}

// 4. 水面鏡面微光倒影與縮放
function applyReflectAndScale(charEl, progress) {
    if (!charEl) return;
    
    const currentScale = 1 - (1 - 0.636) * progress;
    gsap.set(charEl, { scale: currentScale, transformOrigin: "center center" });

    const FADE_END = 0.75;
    const img = charEl.querySelector('#shakyimg');
    window.__paanzScrollProgress = progress;
    setPaanzFrontMode(progress > 0.015);
    charEl.style.removeProperty('-webkit-box-reflect');
    let mirror = charEl.querySelector('#shakyimgRefl');
    if (img && !mirror) {
        mirror = document.createElement('img');
        mirror.id = 'shakyimgRefl';
        mirror.alt = '';
        mirror.setAttribute('aria-hidden', 'true');
        mirror.style.cssText = 'position:absolute;pointer-events:none;user-select:none;z-index:20;transform-origin:0 0;opacity:0;';
        charEl.appendChild(mirror);
    }
    if (!img || !mirror) return;

    // cermin satu kotak dengan karakter; transform dicerminkan tiap frame oleh __syncShakyRefl
    const H = img.offsetHeight || 550;
    mirror.style.left = img.offsetLeft + 'px';
    mirror.style.top = img.offsetTop + 'px';
    mirror.style.width = H + 'px';
    mirror.style.height = H + 'px';
    const src = img.currentSrc || img.src;
    if (mirror.getAttribute('src') !== src) mirror.src = src;

    const baseAlpha = 0.20;
    const linearRatio = Math.max(0, 1 - (progress / FADE_END));
    const smoothRatio = Math.pow(linearRatio, 1.5);
    const currentAlpha = baseAlpha * smoothRatio;
    if (progress >= FADE_END || currentAlpha <= 0.008) {
        mirror.style.opacity = '0';
        mirror.style.visibility = 'hidden';
    } else {
        mirror.style.visibility = 'visible';
        mirror.style.opacity = currentAlpha.toFixed(4);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);
    }

    const charWrap = document.getElementById('shakyChar');
    const charImg = document.getElementById('shakyimg');
    const darkRealm = document.getElementById('findmyshaky');
    const trailContainer = document.getElementById('mouseTrailContainer');

    function preloadFrames(id) {
        ['center', 'left', 'right', 'turn'].forEach(f => {
            const im = new Image();
            im.src = `myimg/about/base-shaky-${id}-${f}.png`;
        });
    }
    preloadFrames(currentActiveId);

    // 🌟 首發進場動畫：由小放大 + 由下往上 Q 彈浮現
    if (charImg) {
        charImg.src = `myimg/about/base-shaky-${currentActiveId}-center.png`;

        gsap.fromTo(charImg, 
            { opacity: 0, scale: 0.75, y: 45 }, 
            { 
                opacity: 1, 
                scale: 1, 
                y: 0, 
                duration: 0.65, 
                ease: "back.out(1.8)",
                clearProps: "y"
            }
        );
    }

    // 🌟 3 幀平滑擺臀定時器 (120ms)
    let step = 0;
    const frameNames = ['center', 'right', 'center', 'left'];

    let lastFrameT = performance.now();
    window.__syncShakyRefl = function () {
        const m = charImg && charImg.parentElement && charImg.parentElement.querySelector('#shakyimgRefl');
        if (!m || !charImg) return;
        const sAttr = charImg.getAttribute('src');
        if (sAttr && m.getAttribute('src') !== sAttr) m.src = sAttr;
        const H = charImg.offsetHeight || 550;
        if (m.style.height !== H + 'px' || m.style.left !== charImg.offsetLeft + 'px' || m.style.top !== charImg.offsetTop + 'px') {
            m.style.left = charImg.offsetLeft + 'px';
            m.style.top = charImg.offsetTop + 'px';
            m.style.width = H + 'px';
            m.style.height = H + 'px';
        }
        const cs = getComputedStyle(charImg);
        const ot = (cs.transformOrigin || '0 0').split(' ').map(parseFloat);
        const ox = isNaN(ot[0]) ? 0 : ot[0], oy = isNaN(ot[1]) ? 0 : ot[1];
        const M = cs.transform && cs.transform !== 'none' ? new DOMMatrix(cs.transform) : new DOMMatrix();
        const A = new DOMMatrix().translateSelf(ox, oy).multiplySelf(M).translateSelf(-ox, -oy);
        const fy = H * 0.93333;
        const Rm = new DOMMatrix().translateSelf(0, 2 * fy).scaleSelf(1, -1, 1);
        const Bm = Rm.multiplySelf(A);
        m.style.transform = 'matrix(' + Bm.a + ',' + Bm.b + ',' + Bm.c + ',' + Bm.d + ',' + Bm.e + ',' + Bm.f + ')';
    };
    function frameTick(now) {
        if (charImg) {
            window.__syncShakyRefl();
            const dt = now - lastFrameT;
            if (dt >= 200) {
                lastFrameT = now - (dt % 200);
                if (!window.isShakyTurning) {
                    if ((window.__paanzScrollProgress || 0) > 0.015) {
                        const want = `myimg/about/base-shaky-${currentActiveId}-turn.png`;
                        if (!charImg.src.endsWith(want)) charImg.src = want;
                    } else if (window.buttPose) {
                        const want = `myimg/about/base-shaky-${currentActiveId}-${window.buttPose}.png`;
                        if (!charImg.src.endsWith(want)) charImg.src = want;
                    } else {
                        step = (step + 1) % frameNames.length;
                        charImg.src = `myimg/about/base-shaky-${currentActiveId}-${frameNames[step]}.png`;
                    }
                }
            }
        }
        requestAnimationFrame(frameTick);
    }
    requestAnimationFrame(frameTick);

    // ==========================================================================
    // 🌟 核心互動：甩動出手的第 0 毫秒立即轉頭！回正停 250ms 換裝 (對齊碰圖時間OK版)
    // ==========================================================================
    let turnWaitTimer = null;
    let turnRaf = 0;

    // hover tidak lagi memicu turn (dulu bikin geter saat kursor dekat karakter)

    // 監聽換裝與反彈：回正中停滿 250ms 後換下一套背面
    const observer = new MutationObserver(() => {
        if (!charImg) return;

        // 攔截舊 GIF
        if (charImg.src.includes('.gif') && !charImg.src.includes('PNG_')) {
            charImg.src = `myimg/about/base-shaky-${currentActiveId}-center.png`;
            return;
        }

        if (charImg.src.includes('PNG_')) {
            const match = charImg.src.match(/PNG_(\w+)/);
            if (match && match[1]) {
                const nextId = match[1];
                preloadFrames(nextId);

                // 確保撞壁回彈過程維持轉頭圖
                window.isShakyTurning = true;
                charImg.src = `myimg/about/base-shaky-${currentActiveId}-turn.png`;

                if (turnWaitTimer) clearTimeout(turnWaitTimer);

                if (turnRaf) cancelAnimationFrame(turnRaf);
                let holdStart = 0;
                const HOLD_MS = 520;
                const tickCenter = () => {
                    const xNow = gsap.getProperty(charImg, "x");
                    const nowT = performance.now();
                    if (Math.abs(xNow) < 8) {
                        if (!holdStart) holdStart = nowT;
                        if (nowT - holdStart >= HOLD_MS) {
                            currentActiveId = nextId;
                            charImg.src = `myimg/about/base-shaky-${currentActiveId}-center.png`;
                            step = 0;
                            window.isShakyTurning = false;
                            turnRaf = 0;
                            if (typeof gsap !== 'undefined') {
                                gsap.fromTo(charImg, { scaleY: 0.93, scaleX: 1.05 }, { scaleY: 1, scaleX: 1, duration: 0.55, ease: 'elastic.out(1, 0.5)', overwrite: false, transformOrigin: '50% 88%' });
                            }
                            return;
                        }
                    } else holdStart = 0;
                    turnRaf = requestAnimationFrame(tickCenter);
                };
                turnRaf = requestAnimationFrame(tickCenter);
            }
        }
    });

    if (charImg) {
        observer.observe(charImg, { attributes: true, attributeFilter: ['src'] });
    }

    // 🌟 水波紋圓圈層級鎖死為 2，確保由內向外擴散覆蓋看得到
    setInterval(() => {
        const rippleWrap = document.querySelector('.shaky-ripple-layer');
        if (rippleWrap && rippleWrap.style.zIndex !== '2') {
            rippleWrap.style.zIndex = '2';
        }
    }, 200);

    // 初始倒影
    const initialProgress = Math.min(Math.max((window.scrollY || document.documentElement.scrollTop || 0) / 450, 0), 1);
    if (charWrap) applyReflectAndScale(charWrap, initialProgress);

    // 導覽列滾動隱藏
    let lastScrollTop = 0;
    window.addEventListener('scroll', () => {
        const currentScroll = window.scrollY || document.documentElement.scrollTop;
        if (currentScroll > 50 && currentScroll > lastScrollTop) {
            document.body.classList.add('nav-hidden');
        } else if (currentScroll < lastScrollTop || currentScroll <= 20) {
            document.body.classList.remove('nav-hidden');
        }
        if (currentScroll > 40) document.body.classList.add('paanz-btns-hidden');
        else document.body.classList.remove('paanz-btns-hidden');
        lastScrollTop = currentScroll <= 0 ? 0 : currentScroll;
    }, { passive: true });

    // ==========================================================================
    // 文字避障拆分與流體推開 (左右階梯對齊)
    // ==========================================================================
    function splitParagraphsIntoLines() {
        const paras = document.querySelectorAll('.chapter-para');
        paras.forEach(p => {
            if (p.dataset.split) return;
            p.dataset.split = "true";

            if (p.closest('.block-left') && p.innerText.includes('Whaaaat')) {
                p.innerHTML = `
                    <span class="flow-line">The birth of the Paanz universe stems</span>
                    <span class="flow-line">from an awkward yet universally</span>
                    <span class="flow-line">relatable moment:</span>
                    <span class="flow-line">spotting a familiar silhouette,</span>
                    <span class="flow-line">calling out,</span>
                    <span class="flow-line">only for a complete stranger to turn</span>
                    <span class="flow-line">around and drop a hilariously abrupt:</span>
                    <span class="flow-line"><em>"Whaaaat!?"</em></span>
                `;
                return;
            }

            if (p.closest('.block-right') && p.innerText.includes('366')) {
                p.innerHTML = `
                    <span class="flow-line">Born in the era of digital identity,</span>
                    <span class="flow-line">PAANZ STYLE celebrates uniqueness.</span>
                    <span class="flow-line">We've integrated <strong>"366 Color Energetics"</strong></span>
                    <span class="flow-line">based on the Japanese Five Phases,</span>
                    <span class="flow-line">ensuring every Paanz carries its own</span>
                    <span class="flow-line">distinct vibration and frequency.</span>
                `;
                return;
            }

            const rawText = p.innerText.trim();
            const clauses = rawText.match(/[^,:.!?]+[,:.!?]*["']*/g) || [rawText];
            p.innerHTML = clauses.map(c => `<span class="flow-line">${c.trim()}</span>`).join('');
        });

        document.querySelectorAll('.narrative-block:not(.static-block) .wing-list li, .narrative-block:not(.static-block) .chapter-label').forEach(item => {
            item.classList.add('flow-line');
        });
    }
    splitParagraphsIntoLines();

    const allLines = document.querySelectorAll('.flow-line');
    const updateLinePositions = () => {
        if (!charWrap || allLines.length === 0) return;
        const winW = window.innerWidth;
        const isMobilePhone = winW <= 480;
        
        // 🌟 縮小隱形感應圈：維持貼身弧線，腳底擴大保護
        const RY_TOP = isMobilePhone ? 90 : 190;        
        const RY_BOTTOM = isMobilePhone ? 150 : 255;    
        const maxPush = isMobilePhone ? 75 : 160;       

        const charRect = charWrap.getBoundingClientRect();
        const charCenterY = charRect.top + charRect.height / 2;

        allLines.forEach(line => {
            const lineRect = line.getBoundingClientRect();
            const lineCenterY = lineRect.top + lineRect.height / 2;
            const dy = lineCenterY - charCenterY;
            const currentRY = (dy < 0) ? RY_TOP : RY_BOTTOM;
            const absDy = Math.abs(dy);
            const isLeftBlock = line.closest('.block-left') !== null || line.closest('.block-featured') !== null;

            if (absDy < currentRY) {
                const depth = 1 - (absDy / currentRY);
                const smoothFactor = Math.sin((depth * Math.PI) / 2);
                const pushX = isLeftBlock ? -smoothFactor * maxPush : smoothFactor * maxPush;
                line.style.transform = `translate3d(${pushX}px, 0, 0)`;
                line.style.opacity = `${1 - smoothFactor * 0.18}`;
            } else {
                line.style.transform = 'translate3d(0, 0, 0)';
                line.style.opacity = '1';
            }
        });
    };

    window.addEventListener('scroll', updateLinePositions, { passive: true });
    updateLinePositions();

    if (typeof ScrollTrigger !== 'undefined' && charWrap) {
        ScrollTrigger.create({
            trigger: document.body,
            start: "top top",
            end: "+=800",
            scrub: true,
            onUpdate: (self) => {
                applyReflectAndScale(charWrap, self.progress);
                updateLinePositions();
            }
        });
    }

    // 避開文字腳底升起
    const bottomBlock = document.querySelector('.narrative-block.block-center');
    if (charWrap && bottomBlock) {
        const syncCharacterLift = () => {
            const defaultFootY = (window.innerHeight / 2 - 30) + (350 / 2);
            const textRect = bottomBlock.getBoundingClientRect();
            if (textRect.top < defaultFootY + 25) {
                charWrap.style.marginTop = `-${(defaultFootY + 25) - textRect.top}px`;
            } else {
                charWrap.style.marginTop = '0px';
            }
        };
        window.addEventListener('scroll', syncCharacterLift, { passive: true });
        syncCharacterLift();
    }

    // 第二區：拖尾卡片
    if (darkRealm && trailContainer) {
        const TRAIL_HERO_IDS = [
            "3541", "2950", "2252", "3488", "4415", "4054", "2051", "4780", "4110", "33",
            "366", "3663", "4040", "2504", "926", "1330", "3660", "3682", "1664", "3873",
            "1030", "3739", "43", "1839", "4758", "2046", "764", "2545", "2041", "2078"
        ];

        let lastSpawnTime = 0;
        let lastX = 0, lastY = 0;
        let lastHeroId = "";

        function getRandomHeroImg() {
            let nextId;
            do {
                const randIndex = Math.floor(Math.random() * TRAIL_HERO_IDS.length);
                nextId = TRAIL_HERO_IDS[randIndex];
            } while (nextId === lastHeroId && TRAIL_HERO_IDS.length > 1);

            lastHeroId = nextId;
            return `img/${nextId}.gif`;
        }

        darkRealm.addEventListener('mousemove', (e) => {
            const now = performance.now();
            const rect = darkRealm.getBoundingClientRect();
            const relX = e.clientX - rect.left;
            const relY = e.clientY - rect.top;
            const dist = Math.hypot(relX - lastX, relY - lastY);

            if (now - lastSpawnTime > 45 && dist > 28) {
                lastSpawnTime = now;
                lastX = relX;
                lastY = relY;
                spawnTrailCard(relX, relY);
            }
        });

        function spawnTrailCard(x, y) {
            const card = document.createElement('div');
            card.className = 'trail-shaky-card';
            const randomSrc = getRandomHeroImg();
            card.innerHTML = `<img src="${randomSrc}" alt="Paanz Trail">`;
            trailContainer.appendChild(card);

            const randomRot = (Math.random() - 0.5) * 26;
            const driftY = 25 + Math.random() * 20;

            gsap.fromTo(card, 
                { left: x, top: y, scale: 0.45, opacity: 0, rotation: randomRot * 0.5 },
                {
                    scale: 1, 
                    opacity: 0.95, 
                    duration: 0.22, 
                    ease: "back.out(1.4)",
                    onComplete: () => {
                        gsap.to(card, {
                            y: `+=${driftY}`, 
                            opacity: 0, 
                            scale: 0.8,
                            duration: 0.6, 
                            ease: "power2.in", 
                            delay: 0.1,
                            onComplete: () => card.remove()
                        });
                    }
                }
            );
        }
    }

    // 第二區：生日表單揭曉
    window.forshaky = function() {
        const bdDateInput = document.getElementById("bddate");
        const bdMonthInput = document.getElementById("bdmonth");
        const sendBtn = document.getElementById("sendBtn");
        const showSection = document.getElementById('showshaky');
        const pinkStage = document.querySelector('.shaky-pink-stage');
        const errorMsg = document.getElementById('error-msg');

        if (!bdDateInput || !bdMonthInput || !showSection) return;

        const date = parseInt(bdDateInput.value.trim(), 10);
        const month = parseInt(bdMonthInput.value.trim(), 10);
        if (isNaN(date) || isNaN(month)) return;

        if (typeof datearr === 'undefined') return;

        const dateKey = date + "-" + month;
        const dateindex = datearr.indexOf(dateKey);

        if (dateindex === -1) {
            if (errorMsg) {
                errorMsg.style.opacity = '1';
                setTimeout(() => { errorMsg.style.opacity = '0'; }, 2500);
            }
            return;
        } else {
            if (errorMsg) errorMsg.style.opacity = '0';
        }

        if (typeof gsap !== 'undefined' && sendBtn) {
            gsap.timeline()
                .to(sendBtn, { scale: 0.92, duration: 0.08, ease: "power2.in" })
                .to(sendBtn, { scale: 1, duration: 0.2, ease: "back.out(2)" });
        }

        const existingCards = showSection.querySelectorAll(".recshaky");
        for (let i = 0; i < existingCards.length; i++) {
            const recImg = document.getElementById("recshaky" + i);
            const recDesc = document.getElementById("recshakyd" + i);

            if (recImg && typeof myshakyimgid2 !== 'undefined' && myshakyimgid2[dateindex] && myshakyimgid2[dateindex][i]) {
                recImg.src = "img/" + myshakyimgid2[dateindex][i] + ".gif";
                if (recDesc) {
                    recDesc.innerText = "Paanz #" + myshakyimgid2[dateindex][i];
                }
            }
        }

        if (pinkStage) pinkStage.classList.add('is-revealed');
        showSection.style.display = 'grid';
        showSection.classList.add('is-active');

        setTimeout(() => {
            const darkSection = document.getElementById('findmyshaky');
            const isMobile = window.innerWidth <= 768;
            let targetY = (isMobile && darkSection)
                ? darkSection.getBoundingClientRect().top + (window.scrollY || document.documentElement.scrollTop) + darkSection.offsetHeight
                : document.documentElement.scrollHeight - window.innerHeight;

            const startY = window.scrollY || document.documentElement.scrollTop;
            const scrollObj = { y: startY };

            gsap.to(scrollObj, {
                y: targetY,
                duration: 1.0,
                ease: "power2.inOut",
                onUpdate: () => window.scrollTo(0, scrollObj.y)
            });
        }, 60);

        const cards = showSection.querySelectorAll('.recshaky');
        if (typeof gsap !== 'undefined' && cards.length > 0) {
            gsap.fromTo(cards, 
                { opacity: 0.4, y: 15, scale: 0.92 },
                {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    duration: 0.35,
                    stagger: 0.03,
                    ease: "back.out(1.5)",
                    delay: 0.05
                }
            );
        }
    };

    // 方向鍵與 Enter 鍵完整支援
    const bdDateInput = document.getElementById("bddate");
    const bdMonthInput = document.getElementById("bdmonth");
    const sendBtn = document.getElementById("sendBtn");

    if (bdDateInput && bdMonthInput) {
        function checkInputsToEnableBtn() {
            const d = parseInt(bdDateInput.value, 10);
            const m = parseInt(bdMonthInput.value, 10);
            if (sendBtn) {
                if (!isNaN(d) && !isNaN(m) && d >= 1 && d <= 31 && m >= 1 && m <= 12) {
                    sendBtn.removeAttribute('disabled');
                    sendBtn.style.cursor = 'pointer';
                } else {
                    sendBtn.setAttribute('disabled', 'true');
                    sendBtn.style.cursor = 'not-allowed';
                }
            }
        }

        function stepNumber(inputEl, delta, max) {
            let val = parseInt(inputEl.value, 10);
            if (isNaN(val)) {
                val = delta > 0 ? 1 : max;
            } else {
                val += delta;
                if (val > max) val = 1;
                if (val < 1) val = max;
            }
            inputEl.value = String(val).padStart(2, '0');
            checkInputsToEnableBtn();
        }

        const handleEnterKey = (e) => {
            if (e.key === "Enter") {
                e.preventDefault();
                if (typeof window.forshaky === 'function') {
                    window.forshaky();
                }
            }
        };
        bdDateInput.addEventListener("keydown", handleEnterKey);
        bdMonthInput.addEventListener("keydown", handleEnterKey);

        bdDateInput.addEventListener("input", () => {
            checkInputsToEnableBtn();
            if (bdDateInput.value.length >= 2) {
                bdMonthInput.focus();
                bdMonthInput.select();
            }
        });

        bdDateInput.addEventListener("keydown", (e) => {
            if (e.key === "ArrowUp") {
                e.preventDefault();
                stepNumber(bdDateInput, 1, 31);
            } else if (e.key === "ArrowDown") {
                e.preventDefault();
                stepNumber(bdDateInput, -1, 31);
            } else if (e.key === "ArrowRight" && bdDateInput.selectionStart === bdDateInput.value.length) {
                e.preventDefault();
                bdMonthInput.focus();
                bdMonthInput.setSelectionRange(0, 0);
            }
        });

        bdMonthInput.addEventListener("input", checkInputsToEnableBtn);

        bdMonthInput.addEventListener("keydown", (e) => {
            if (e.key === "ArrowUp") {
                e.preventDefault();
                stepNumber(bdMonthInput, 1, 12);
            } else if (e.key === "ArrowDown") {
                e.preventDefault();
                stepNumber(bdMonthInput, -1, 12);
            } else if (e.key === "ArrowLeft" && bdMonthInput.selectionStart === 0) {
                e.preventDefault();
                bdDateInput.focus();
                bdDateInput.setSelectionRange(bdDateInput.value.length, bdDateInput.value.length);
            } else if (e.key === "Backspace" && bdMonthInput.value.length === 0) {
                bdDateInput.focus();
                bdDateInput.setSelectionRange(bdDateInput.value.length, bdDateInput.value.length);
            }
        });

        const dateSection = document.getElementById('findmyshaky');
        if (dateSection) {
            dateSection.addEventListener('click', (e) => {
                const target = e.target;
                if (target === bdDateInput || target === bdMonthInput) return;
                const text = target.innerText ? target.innerText.trim() : '';
                if (text.includes("DD")) {
                    bdDateInput.focus();
                } else if (text.includes("MM") || text === "/") {
                    bdMonthInput.focus();
                }
            });
        }

        checkInputsToEnableBtn();
    }
});