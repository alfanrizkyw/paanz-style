document.addEventListener('DOMContentLoaded', () => {
    // 註冊 GSAP 外掛
    if (typeof gsap !== 'undefined') {
        if (typeof Observer !== 'undefined') gsap.registerPlugin(Observer);
        if (typeof ScrollTrigger !== 'undefined') gsap.registerPlugin(ScrollTrigger);
    }

    const roadmapScrollRack = document.getElementById('roadmapScrollRack');
    document.body.classList.add('is-expanded');

    // 🌟 核心：45° 正中等長撲克牌堆疊 ➔ 發牌散開交接
    if (window.innerWidth > 600) {
        initTrueDeckDeal();
    }

    // 延遲刷新 ScrollTrigger
    setTimeout(() => {
        if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
    }, 200);


    /*// 啟動第一區卡片進場（如有外部掛載）
    if (window.triggerPlanEntrance) {
        window.triggerPlanEntrance();
    }*/

    // 核心：等待 DOM 渲染完畢後，強制刷新 ScrollTrigger（喚醒 2-3 區所有過場特效）
    setTimeout(() => {
        if (typeof ScrollTrigger !== 'undefined') {
            ScrollTrigger.refresh();
        }
    }, 150);

    // 🌟 讓第一區與第三區都具備精準的滑鼠手電筒追蹤
    window.addEventListener('mousemove', (e) => {
        // 1. 第一區更新
        const planSection = document.getElementById('section-plan');
        const planGrid = document.getElementById('spotlightGrid');
        if (planSection && planGrid) {
            const rect = planSection.getBoundingClientRect();
            planGrid.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
            planGrid.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
        }

        // 2. 第三區更新（滑鼠滑到第三區點點時立即亮起！）
        const executorSection = document.getElementById('section-executor');
        const execGrid = document.getElementById('executorGrid');
        if (executorSection && execGrid) {
            const rect = executorSection.getBoundingClientRect();
            execGrid.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
            execGrid.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
        }
    }, { passive: true });

    // 🌟 3. 滾動監聽：第三區強制常駐漢堡，其餘維持原本滾動邏輯
    let lastScrollTop = 0;

    const handleScroll = () => {
        const currentScroll = roadmapScrollRack ? roadmapScrollRack.scrollTop : window.scrollY;
        const executorSection = document.getElementById('section-executor');
        const menuContainer = document.querySelector('.menu-container');

        // 🎯 核心防護：只要進入第三區（扣除緩衝 100px 視角），強制保持漢堡顯示，完全不隱藏
        if (executorSection && currentScroll >= (executorSection.offsetTop - 100)) {
            document.body.classList.add('nav-hidden');
            if (menuContainer) {
                menuContainer.classList.add('nav-is-active');
            }
            lastScrollTop = currentScroll <= 0 ? 0 : currentScroll;
            return; // 👈 直接中斷，不讓下方的向上收回邏輯執行
        }

        // --- 以下完全維持原本的 1、2 區判定 ---
        // 向下滾動超過 60px ➔ 隱藏頂部選單與漢堡
        if (currentScroll > 60 && currentScroll > lastScrollTop) {
            document.body.classList.add('nav-hidden');
        } 
        // 向上滾動 ➔ 顯示頂部選單與漢堡
        else if (currentScroll < lastScrollTop || currentScroll <= 20) {
            document.body.classList.remove('nav-hidden');
        }

        lastScrollTop = currentScroll <= 0 ? 0 : currentScroll;
    };

    if (roadmapScrollRack) {
        roadmapScrollRack.addEventListener('scroll', handleScroll, { passive: true });
    }
    window.addEventListener('scroll', handleScroll, { passive: true });
});

/* ==========================================================================
   區塊三：Executor 創作者動態名片 - 頭像 Hover 專屬音效
   ========================================================================== */
(() => {
    const avatarWrap = document.querySelector('.executor-avatar-wrap');
    if (!avatarWrap) return;

    // 1. 初始化音效實例
    const hoverAudio = new Audio('/myimg/ok-111.mp3');
    hoverAudio.preload = 'auto';
    hoverAudio.volume = 0.25;

    let isAudioReady = false;

    const setupAudioContext = () => {
            if (isAudioReady) return;

            // 靜默預加載，完全不碰 AudioContext，杜絕瀏覽器警告
            hoverAudio.load();
            isAudioReady = true;

            ['pointerdown', 'mousedown', 'touchstart'].forEach(evt => {
                window.removeEventListener(evt, setupAudioContext, true);
            });
        };

    // 監聽全域的任何點擊或拖曳行為（例如 Display Only 的 3D 旋轉拖動）
    ['pointerdown', 'mousedown', 'touchstart'].forEach(evt => {
        window.addEventListener(evt, setupAudioContext, { capture: true, passive: true });
    });

    // 3. 只有「滑鼠真正移入頭像卡匣」時才播放聲音
    avatarWrap.addEventListener('mouseenter', () => {
        hoverAudio.currentTime = 0;
        hoverAudio.play().catch(() => {
            // 若使用者剛進站尚未進行任何點擊操作，靜默略過
        });
    });
})();

/* ==========================================================================
   區塊二 & 三：左右長按持續滑動 3D 展台 + 全域音訊解鎖 + Executor 頭像 Hover 音效
   ========================================================================== */
(() => {
    // 1. 初始化 Executor 音效實例
    const hoverAudio = new Audio('/myimg/ok-111.mp3');
    hoverAudio.preload = 'auto';
    hoverAudio.volume = 0.8;

    // 2. 靜默解鎖：使用者點擊頁面任一處（含按鈕或拖曳）即打通音訊權限
    let isAudioReady = false;
    const unlockAudioContext = () => {
        if (isAudioReady) return;

        hoverAudio.load();
        isAudioReady = true;

        ['pointerdown', 'mousedown', 'touchstart'].forEach(evt => {
            window.removeEventListener(evt, unlockAudioContext, true);
        });
    };

    // 3. 綁定左右長按持續滾動控制
    const bindControls = () => {
        const btnLeft = document.getElementById('btnOrbitLeft');
        const btnRight = document.getElementById('btnOrbitRight');

        const setupHoldButton = (btn, direction) => {
            if (!btn) return;

            const startSpin = (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (typeof window.startOrbitHold === 'function') {
                    window.startOrbitHold(direction);
                }
            };

            const stopSpin = () => {
                if (typeof window.stopOrbitHold === 'function') {
                    window.stopOrbitHold();
                }
            };

            // 滑鼠手勢：按下啟動、鬆開或滑出按鈕即停
            btn.addEventListener('mousedown', startSpin);
            window.addEventListener('mouseup', stopSpin);
            btn.addEventListener('mouseleave', stopSpin);

            // 行動裝置觸控手勢支援
            btn.addEventListener('touchstart', startSpin, { passive: false });
            window.addEventListener('touchend', stopSpin);
            window.addEventListener('touchcancel', stopSpin);
        };

        setupHoldButton(btnLeft, 'prev');  // 左鍵往前轉
        setupHoldButton(btnRight, 'next'); // 右鍵往後轉

        // 4. Executor 頭像 Hover 專屬音效
        const avatarWrap = document.querySelector('.executor-avatar-wrap');
        if (avatarWrap) {
            avatarWrap.addEventListener('mouseenter', () => {
                hoverAudio.currentTime = 0;
                hoverAudio.play().catch(() => {});
            });
        }
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bindControls);
    } else {
        bindControls();
    }
})();

/* ==========================================================================
   區塊三：COLLABORATION 按鈕（自動複製 Email + 直開 Gmail 網頁版帶預設範本）
   ========================================================================== */
(() => {
    const collabBtn = document.querySelector('.action-start-btn');
    if (!collabBtn) return;

    collabBtn.addEventListener('click', (e) => {
        e.preventDefault();

        const email = 'metashaky@gmail.com';
        const subject = encodeURIComponent('【Paanz Universe】Project Collaboration');
        const body = encodeURIComponent(
`Hi Paanz,

I am interested in collaborating with you:
- Project Type: 
- Timeline: 
- Budget Range: 

Brief Description: 
`
        );

        // 1. 自動複製到剪貼簿，並給予文字回饋
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(email).then(() => {
                const span = collabBtn.querySelector('span');
                if (span) {
                    const originalText = span.textContent;
                    span.textContent = 'COPIED TO CLIPBOARD!';
                    setTimeout(() => {
                        span.textContent = originalText;
                    }, 2500);
                }
            }).catch(() => {});
        }

        // 2. 開新分頁直接開啟 Gmail 寫信介面（自動帶入收件人、主旨與內文）
        const gmailWebUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${email}&su=${subject}&body=${body}`;
        window.open(gmailWebUrl, '_blank');
    });
})();

function initTrueDeckDeal() {
    const planBlock = document.getElementById('section-plan');
    if (!planBlock) return;

    // 1. 初始化狀態
    document.body.classList.add('is-deck-dealing');

    // 2. 生成撲克牌
    let deckStage = document.querySelector('.poker-deck-stage');
    if (!deckStage) {
        deckStage = document.createElement('div');
        deckStage.className = 'poker-deck-stage';
        deckStage.innerHTML = `
            <div class="poker-deck-card card-5"></div>
            <div class="poker-deck-card card-4"></div>
            <div class="poker-deck-card card-3"></div>
            <div class="poker-deck-card card-2"></div>
            <div class="poker-deck-card card-1">
                <div class="deck-cover-header">
                    <div class="deck-cover-title">Plan</div>
                    <div class="deck-cover-step">01 Origin</div>
                </div>
                <div class="deck-cover-aside">EXPLORATION PHASES // 01—05</div>
            </div>
        `;
        planBlock.appendChild(deckStage);
    } else {
        deckStage.style.display = 'block';
    }

    // 3. 滾動提示字
    let scrollHint = document.querySelector('.deck-scroll-hint');
    if (!scrollHint) {
        scrollHint = document.createElement('div');
        scrollHint.className = 'deck-scroll-hint';
        scrollHint.innerHTML = `
            <span>SCROLL TO DISCOVER</span>
            <i class="fa-solid fa-chevron-down"></i>
        `;
        document.body.appendChild(scrollHint);
    }
    scrollHint.classList.remove('is-hidden');

    const titleBlock = planBlock.querySelector('.block-title');
    const getDeckCards = () => Array.from(deckStage.querySelectorAll('.poker-deck-card'));
    let deckCards = getDeckCards();
    const targetWrappers = Array.from(planBlock.querySelectorAll('.card-sensor-wrapper'));

    let isExpanded = false;
    let isAnimating = false;

const expandDeck = () => {
        if (isExpanded || isAnimating) return;
        isExpanded = true;
        isAnimating = true;

        deckCards = getDeckCards();
        scrollHint.classList.add('is-hidden');

        if (roadmapScrollRack) {
            roadmapScrollRack.style.overflowY = 'hidden';
            roadmapScrollRack.scrollTop = 0;
        }

        const deckRect = deckStage.getBoundingClientRect();
        const stageCenterX = deckRect.left + deckRect.width / 2;
        const stageCenterY = deckRect.top + deckRect.height / 2;

        const tl = gsap.timeline({
            onComplete: () => {
                deckStage.style.display = 'none';
                if (roadmapScrollRack) {
                    roadmapScrollRack.style.overflowY = 'auto';
                    roadmapScrollRack.scrollTop = 0;
                }
                isAnimating = false;
                if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
            }
        });

        // 🌟 1. 標題晚一點淡出：延後至 0.35s 啟動
        if (titleBlock) {
            tl.to(titleBlock, { opacity: 0, duration: 0.3, ease: "power2.out" }, 0.35);
        }

        // 🌟 2. 封面文字晚一點淡出：延後至 0.35s（卡片已經開始平順散開時才漸隱）
        const coverElements = deckStage.querySelectorAll('.deck-cover-header, .deck-cover-aside');
        if (coverElements.length) {
            tl.to(coverElements, {
                opacity: 0,
                filter: "blur(6px)",
                duration: 0.3,
                ease: "power2.out"
            }, 0.35);
        }

        // 🌟 3. 卡牌散開：鎖定當前高度，整體落點往上拉提，消除深層下沉感
        // 🌟 3. 精準分排校準：讓每一排的落點與真實網格 100% 貼合，消除下沉與高低落差
        deckCards.forEach((card, idx) => {
            const targetEl = targetWrappers[idx];
            let destX = 0;
            let destY = 0;

            if (targetEl) {
                const tr = targetEl.getBoundingClientRect();
                destX = (tr.left + tr.width / 2) - stageCenterX;
                const rawY = (tr.top + tr.height / 2) - stageCenterY;

                // 🌟 分排精準補正：消滅第二排與第三排的下墜
                if (idx < 2) {
                    // 第一排（01, 02）：維持自然落點
                    destY = rawY;
                } else if (idx < 4) {
                    // 第二排（03, 04）：向上微提 20px，拉回水平線
                    destY = rawY - 20;
                } else {
                    // 第三排（05 滿版）：把原本的 +45 徹底拿掉，直接對齊真實中心點
                    destY = rawY;
                }
            } else {
                const fallbacks = [
                    { x: -450, y: -240 },
                    { x: 450,  y: -240 },
                    { x: -450, y: -30 },
                    { x: 450,  y: -30 },
                    { x: 0,    y: 200 }
                ];
                destX = fallbacks[idx].x;
                destY = fallbacks[idx].y;
            }

            // 鎖定呼吸動畫當前 Matrix
            const currentComputedTransform = window.getComputedStyle(card).transform;
            card.style.animation = 'none';
            if (currentComputedTransform && currentComputedTransform !== 'none') {
                card.style.transform = currentComputedTransform;
            }

            const sX = (idx === 4) ? 2.80 : 1.45;
            const sY = (idx === 4) ? 1.25 : 0.85;

            // 🌟 旋轉展開至目標位置
            tl.to(card, {
                x: destX,
                y: destY,
                rotationX: 0,
                rotationY: 720,
                rotationZ: 0,
                scaleX: sX,
                scaleY: sY,
                opacity: 0,
                duration: 0.85,
                ease: "power2.out"
            }, idx * 0.04);
        });

        // 4. 真實卡片交接淡入
        tl.call(() => {
            document.body.classList.remove('is-deck-dealing');
        }, null, 0.58);

        if (targetWrappers.length) {
            tl.fromTo(targetWrappers,
                { opacity: 0 },
                { opacity: 1, duration: 0.45, stagger: 0.04, ease: "power2.out" },
                0.6
            );
        }

        // 5. 標題重新歸位淡入
        if (titleBlock) {
            tl.fromTo(titleBlock,
                { opacity: 0 },
                { opacity: 1, duration: 0.45, ease: "power2.out" },
                0.72
            );
        }
    };

    // 🌟 吸回撲克牌動態（同步拉長至 0.9s）
    const collapseDeck = () => {
        if (!isExpanded || isAnimating) return;
        isExpanded = false;
        isAnimating = true;

        deckCards = getDeckCards();
        deckCards.forEach(c => gsap.killTweensOf(c));

        document.body.classList.add('is-deck-dealing');
        deckStage.style.display = 'block';

        if (roadmapScrollRack) {
            roadmapScrollRack.scrollTop = 0;
            roadmapScrollRack.style.overflowY = 'hidden';
        }

        if (titleBlock) gsap.to(titleBlock, { opacity: 0, duration: 0.4 });
        if (targetWrappers.length) gsap.to(targetWrappers, { opacity: 0, duration: 0.4 });

        gsap.to(deckCards, {
            x: 0,
            y: 0,
            rotationX: 0,
            rotationY: 0,
            rotationZ: 0,
            scaleX: 1,
            scaleY: 1,
            opacity: 1,
            duration: 0.9,
            stagger: 0.04,
            ease: "power3.inOut",
            onComplete: () => {
                deckStage.innerHTML = `
                    <div class="poker-deck-card card-5"></div>
                    <div class="poker-deck-card card-4"></div>
                    <div class="poker-deck-card card-3"></div>
                    <div class="poker-deck-card card-2"></div>
                    <div class="poker-deck-card card-1">
                        <div class="deck-cover-header">
                            <div class="deck-cover-title">Plan</div>
                            <div class="deck-cover-step">01 Origin</div>
                        </div>
                        <div class="deck-cover-aside">EXPLORATION PHASES // 01—05</div>
                    </div>
                `;

                deckCards = getDeckCards();
                scrollHint.classList.remove('is-hidden');
                isAnimating = false;

                if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
            }
        });
    };

    // 滾輪監聽
    window.addEventListener('wheel', (e) => {
        if (isAnimating) {
            e.preventDefault();
            return;
        }

        const currentScroll = roadmapScrollRack ? roadmapScrollRack.scrollTop : (window.scrollY || window.pageYOffset);

        if (!isExpanded && e.deltaY > 10) {
            e.preventDefault();
            expandDeck();
            return;
        }

        if (isExpanded && currentScroll <= 5 && e.deltaY < -10) {
            e.preventDefault();
            collapseDeck();
            return;
        }
    }, { passive: false });

    // 觸控監聽
    let touchStartY = 0;
    window.addEventListener('touchstart', (e) => {
        touchStartY = e.touches[0].clientY;
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
        if (isAnimating) {
            if (e.cancelable) e.preventDefault();
            return;
        }

        const currentY = e.touches[0].clientY;
        const diff = touchStartY - currentY;
        const currentScroll = roadmapScrollRack ? roadmapScrollRack.scrollTop : (window.scrollY || window.pageYOffset);

        if (!isExpanded && diff > 15) {
            if (e.cancelable) e.preventDefault();
            expandDeck();
        } else if (isExpanded && currentScroll <= 5 && diff < -15) {
            if (e.cancelable) e.preventDefault();
            collapseDeck();
        }
    }, { passive: false });
}