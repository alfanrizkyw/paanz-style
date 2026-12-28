// 🌟 核心防護：強制關閉瀏覽器自作聰明的延遲還原
if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
}

/* ==========================================================================
   About 專屬：精選 Shaky 專屬舞台與精準循序輪播機制 (about-scroll.js)
   ========================================================================== */

// 🌟 1. 精選清單 (共 43 款)
const TARGET_SHAKY_IDS = [
    "2604", "3541", "2950", "24", "2252", "2953", "2783", "3488", "4415", "4054",
    "2051", "4780", "4110", "408", "306", "33", "366", "3663", "4040", "5013",
    "2504", "926", "445", "1886", "1330", "3660", "3682", "1664", "764", "1030",
    "3739", "43", "1839", "4758", "932", "2046", "2085", "3873", "208", "1853",
    "2545", "2041", "2078",
];

// 🌟 2. 核心精準配色字典
const SHAKY_COLOR_MAP = {
    "2604": "#d3336f",
    "3541": "#016257",
    "2950": "#d3381c",
    "24":   "#00688b",
    "2252": "#e95388",
    "2953": "#0f2350",
    "2783": "#014127",
    "3488": "#044182",
    "4415": "#036122",
    "4054": "#ea5550",
    "2051": "#164a84",
    "4780": "#e95388",
    "4110": "#ed6d3d",
    "408":  "#28285a",
    "306":  "#f5811e",
    "33":   "#bc64a4",
    "366":  "#00afcc",
    "3663": "#2cb232",
    "4040": "#d3381c",
    "5013": "#003221",
    "2504": "#f37f44",
    "926":  "#044182",
    "445":  "#b33e5c",
    "1886": "#003d26",
    "1330": "#f79101",
    "3660": "#e95388",
    "3682": "#00a3af",
    "1664": "#7f1184",
    "764":  "#3f4e93",
    "1030": "#ec5415",
    "3739": "#581074",
    "43":   "#d5345e",
    "1839": "#69821b",
    "4758": "#044182",
    "932":  "#7f1184",
    "2046": "#ec5415",
    "2085": "#003221",
    "3873": "#044d78",
    "208":  "#af363b",
    "1853": "#241b36",
    "2545": "#eb6101",
    "2041": "#008db7",
    "2078": "#006b35"
};

function getExactGifColor(imgElementOrSrc, callback) {
    let id = "";
    const src = typeof imgElementOrSrc === "string" ? imgElementOrSrc : (imgElementOrSrc?.src || "");
    const match = src.match(/(\d+)\.gif/);
    if (match && match[1]) {
        id = match[1];
    }
    const color = SHAKY_COLOR_MAP[id] || "#121212";
    if (typeof callback === "function") callback(color);
    return color;
}
window.getExactGifColor = getExactGifColor;

function updateBackgroundColorSmoothly(targetColor) {
    if (!targetColor) return;
    window.currentShakyColor = targetColor;
    document.body.style.setProperty('background', targetColor, 'important');
    document.body.style.setProperty('background-color', targetColor, 'important');
}

function getTargetScale() {
    const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
    const progress = Math.min(Math.max(scrollY / 450, 0), 1);
    return 1 - (1 - 0.636) * progress;
}

// 🌟 3. 循序輪播器
class AboutShakyPlaylist {
    constructor(ids) {
        this.ids = ids;
        this.currentIndex = Math.floor(Math.random() * this.ids.length);
    }
    getCurrent() {
        return this.ids[this.currentIndex];
    }
    getNext() {
        this.currentIndex = (this.currentIndex + 1) % this.ids.length;
        return this.ids[this.currentIndex];
    }
}
window.aboutPlaylistInstance = new AboutShakyPlaylist(TARGET_SHAKY_IDS);

function applyReflectAndScale(charEl, progress) {
    if (!charEl) return;
    
    // 1. 同步縮放
    const currentScale = 1 - (1 - 0.636) * progress;
    gsap.set(charEl, { scale: currentScale, transformOrigin: "center center" });

    // 🌟 2. 淡出終點設為 0.65（配合 800px 距離，約滾動 520px，剛好是滾輪滾動 3~4 下的深度）
    const FADE_END = 0.75; 

    // 超過門檻（文字即將撞擊前），徹底乾淨移除倒影
    if (progress >= FADE_END) {
        charEl.style.removeProperty('-webkit-box-reflect');
        return;
    }

    // 響應式配置
    const winW = window.innerWidth;
    let offset = "0px";
    let transPercent = "76%";
    let baseAlpha = 0.20;

    if (winW <= 480) {
        offset = "-140px";
        transPercent = "68%";
        baseAlpha = 0.25;
    } else if (winW <= 768) {
        offset = "-35px";
        transPercent = "76%";
        baseAlpha = 0.25;
    }

    // 🌟 3. 平滑緩動淡出：使用二次方遞減，前兩下滾動時保留較多質感，第 3~4 下滑順淡出至 0
    const linearRatio = Math.max(0, 1 - (progress / FADE_END));
    const smoothRatio = Math.pow(linearRatio, 1.5); // 柔和衰減曲線
    const currentAlpha = baseAlpha * smoothRatio;

    if (currentAlpha <= 0.008) {
        charEl.style.removeProperty('-webkit-box-reflect');
    } else {
        const reflectCSS = `below ${offset} linear-gradient(transparent ${transPercent}, rgba(255, 255, 255, ${currentAlpha.toFixed(4)}) 95%, transparent 98%)`;
        charEl.style.setProperty('-webkit-box-reflect', reflectCSS);
    }
}

// 🌟 4. 進場接管：以「當前即時滾動高度」初始化，徹底解決重新整理閃現陰影
(function applyFirstShakyForced() {
    const firstId = window.aboutPlaylistInstance.getCurrent();
    const realImgSrc = 'img/' + firstId + '.gif';
    const firstColor = SHAKY_COLOR_MAP[firstId] || "#121212";

    const setInitial = () => {
        if (typeof preload !== 'undefined' && preload) {
            preload.onload = null;
            preload.src = "";
        }

        const charEl = document.getElementById("shakyChar");
        const imgEl = document.getElementById("shakyimg");

        // 即時取得重整當下的滾動位置
        const currentScrollY = window.scrollY || document.documentElement.scrollTop || 0;
        const currentProgress = Math.min(Math.max(currentScrollY / 450, 0), 1);

        if (charEl) {
            applyReflectAndScale(charEl, currentProgress);
        }

        if (imgEl) {
            imgEl.src = realImgSrc;
            imgEl.classList.add("loaded");
            updateBackgroundColorSmoothly(firstColor);

            gsap.set(imgEl, { opacity: 0 });
            gsap.to(imgEl, { opacity: 1, duration: 0.2, ease: "power2.out" });
        }
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', setInitial);
    } else {
        setInitial();
    }
})();

document.addEventListener('DOMContentLoaded', () => {
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);
    }

    const shakyChar = document.getElementById('shakyChar');
    const shakyImg = document.getElementById('shakyimg');
    const trailContainer = document.getElementById('mouseTrailContainer');
    const darkRealm = document.getElementById('findmyshaky');

    // 漢堡選單與 NAV
    let lastScrollTop = 0;
    const handleScrollNav = () => {
        const currentScroll = window.scrollY || document.documentElement.scrollTop;
        if (currentScroll > 50 && currentScroll > lastScrollTop) {
            document.body.classList.add('nav-hidden');
        } else if (currentScroll < lastScrollTop || currentScroll <= 20) {
            document.body.classList.remove('nav-hidden');
        }
        lastScrollTop = currentScroll <= 0 ? 0 : currentScroll;
    };
    window.addEventListener('scroll', handleScrollNav, { passive: true });
    handleScrollNav();

    // 文字智能拆分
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
                    <span class="flow-line">around and drop a hilariously abrupt,</span>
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

    // 文字避障推力
    const allLines = document.querySelectorAll('.flow-line');
    const updateLinePositions = () => {
        if (!shakyChar || allLines.length === 0) return;

        const winW = window.innerWidth;
        const isMobilePhone = winW <= 480;

        // 🌟 1. 上方感應高度：維持 235（你覺得可以，不動它）
        const RY_TOP = isMobilePhone ? 100 : 235;        

        // 🌟 2. 下方感應高度：調大至 240（下面多一點點，徹底解決圖 6 腳踩文字問題）
        const RY_BOTTOM = isMobilePhone ? 150 : 235;     

        // 🌟 3. 左右最大推力：從 205 收小到 185（旁邊小一點點，版面更緊湊）
        const maxPush = isMobilePhone ? 85 : 190;

        const charRect = shakyChar.getBoundingClientRect();
        const charCenterX = charRect.left + charRect.width / 2;
        
        // 🌟 4. 感應核心高度：維持置中 0 即可
        const charCenterY = charRect.top + charRect.height / 2 + 0;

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
    window.addEventListener('resize', () => {
        const curProgress = Math.min(Math.max((window.scrollY || document.documentElement.scrollTop || 0) / 800, 0), 1);
        applyReflectAndScale(shakyChar, curProgress);
        updateLinePositions();
    }, { passive: true });
    updateLinePositions();

    // 滾動縮放與倒影淡出監聽
    if (shakyChar) {
        const initialProgress = Math.min(Math.max((window.scrollY || document.documentElement.scrollTop || 0) / 800, 0), 1);
        applyReflectAndScale(shakyChar, initialProgress);
    }

    if (typeof ScrollTrigger !== 'undefined' && shakyChar) {
        const st = ScrollTrigger.create({
            trigger: document.body,
            start: "top top",
            end: "+=800",
            scrub: true,
            onUpdate: (self) => {
                applyReflectAndScale(shakyChar, self.progress);
                updateLinePositions();
            }
        });

        const syncNow = () => {
            ScrollTrigger.refresh();
            if (st) st.update();
            const p = Math.min(Math.max((window.scrollY || document.documentElement.scrollTop || 0) / 450, 0), 1);
            applyReflectAndScale(shakyChar, p);
        };

        syncNow();
        requestAnimationFrame(syncNow);
        window.addEventListener('load', () => setTimeout(syncNow, 100));
    }

    // 碰圖/點圖的 Q 彈換圖 + 0 毫秒零時差換色
    let isSwapping = false;
    const triggerShakyBounceSwap = () => {
        if (isSwapping || !shakyImg) return;
        isSwapping = true;

        const nextId = window.aboutPlaylistInstance.getNext();
        const nextSrc = 'img/' + nextId + '.gif';
        const nextColor = SHAKY_COLOR_MAP[nextId] || "#121212";

        gsap.timeline({
            onComplete: () => {
                isSwapping = false;
            }
        })
        .to(shakyImg, {
            scale: 0.88,
            duration: 0.1,
            ease: "power2.in",
            onComplete: () => {
                shakyImg.src = nextSrc;
                updateBackgroundColorSmoothly(nextColor);
            }
        })
        .to(shakyImg, {
            scale: 1,
            duration: 0.28,
            ease: "back.out(2)"
        });
    };

    // 移除點擊換圖監聽，避免滾動操作時誤觸
    // if (shakyImg) {
    //     shakyImg.addEventListener('click', triggerPaanzBounceSwap);
    // }

    // 人物跟隨腳底升起
    const bottomBlock = document.querySelector('.narrative-block.block-center');
    if (shakyChar && bottomBlock) {
        const GAP = 25;
        const syncCharacterLift = () => {
            const defaultFootY = (window.innerHeight / 2 - 30) + (350 / 2);
            const textRect = bottomBlock.getBoundingClientRect();
            const textTopY = textRect.top;

            if (textTopY < defaultFootY + GAP) {
                const pushUpDistance = (defaultFootY + GAP) - textTopY;
                shakyChar.style.marginTop = `-${pushUpDistance}px`;
            } else {
                shakyChar.style.marginTop = '0px';
            }
        };

        window.addEventListener('scroll', syncCharacterLift, { passive: true });
        window.addEventListener('resize', syncCharacterLift, { passive: true });
        syncCharacterLift();
    }

    // 游標拖尾卡片
    if (darkRealm && trailContainer) {
        const TRAIL_HERO_IDS = [
            "3541", "2950", "2252", "3488", "4415", "4054", "2051", "4780", "4110", "33",
            "366", "3663", "4040", "2504", "926", "1330", "3660", "3682", "1664", "3873",
            "1030", "3739", "43", "1839", "4758", "2046", "764", "2545", "2041", "2078",
            "53", "195", "1208", "439", "451", "456", "489", "717", "751", "807",
            "813", "862", "375", "1736", "2057", "2065", "5513", "5780", "5776", "5919"
        ];

        TRAIL_HERO_IDS.forEach(id => {
            const preImg = new Image();
            preImg.src = `img/${id}.gif`;
        });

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

    // 生日表單揭曉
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
                const realImgPath = "img/" + myshakyimgid2[dateindex][i] + ".gif";
                recImg.src = realImgPath;

                if (recDesc) {
                    recDesc.innerText = "Meta Paanz #" + myshakyimgid2[dateindex][i];
                }
            }
        }

        if (pinkStage) {
            pinkStage.classList.add('is-revealed');
        }
        showSection.style.display = 'grid';
        showSection.classList.add('is-active');

        setTimeout(() => {
            const darkSection = document.getElementById('findmyshaky');
            const isMobile = window.innerWidth <= 768;

            let targetY;
            if (isMobile && darkSection) {
                const darkTop = darkSection.getBoundingClientRect().top + (window.scrollY || document.documentElement.scrollTop);
                targetY = darkTop + darkSection.offsetHeight;
            } else {
                targetY = document.documentElement.scrollHeight - window.innerHeight;
            }

            const startY = window.scrollY || document.documentElement.scrollTop;
            const scrollObj = { y: startY };

            gsap.to(scrollObj, {
                y: targetY,
                duration: 1.0,
                ease: "power2.inOut",
                onUpdate: () => {
                    window.scrollTo(0, scrollObj.y);
                }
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
});

// 生日表單鍵盤操作
window.addEventListener('DOMContentLoaded', () => {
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

        bdMonthInput.addEventListener("input", () => {
            checkInputsToEnableBtn();
        });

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