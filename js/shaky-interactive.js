/**
 * Shaky 軌道推推 + 撞壁衝啥彩蛋 (文字往內收70px・高解析135/50・覆蓋消散版)
 */
(function () {
    const initShakyArcade = () => {
        const charWrap = document.getElementById('shakyChar');
        const charImg = document.getElementById('shakyimg');
        if (!charWrap || !charImg) return;

        charImg.style.pointerEvents = 'none';
        charWrap.style.pointerEvents = 'none';

        // 清理舊元素
        const oldBubbles = document.querySelectorAll('.shaky-bubble-text');
        oldBubbles.forEach(el => el.remove());
        const oldRipples = document.querySelectorAll('.shaky-ripple-layer');
        oldRipples.forEach(el => el.remove());

        // 1. 建立指定大小的高解析彩蛋文字 (135px / 50px)
        let bubbleText = document.createElement('div');
        bubbleText.className = 'shaky-bubble-text';
        bubbleText.innerHTML = '衝啥…<span class="shaky-bubble-sub">// WHAAAAT!?</span>';
        Object.assign(bubbleText.style, {
            position: 'fixed',
            zIndex: '999999',
            pointerEvents: 'none',
            opacity: '0',
            fontSize: '135px',
            fontWeight: '900',
            lineHeight: '1.05',
            webkitFontSmoothing: 'antialiased',
            mozOsxFontSmoothing: 'grayscale',
            textRendering: 'optimizeLegibility',
            willChange: 'transform, opacity',
            backfaceVisibility: 'hidden',       // 👈 加這行
            WebkitBackfaceVisibility: 'hidden', // 👈 加這行
            transformStyle: 'preserve-3d'       // 👈 加這行
        });

        // 下方副標題 50px
        const sub = bubbleText.querySelector('.shaky-bubble-sub');
        if (sub) {
            Object.assign(sub.style, {
                display: 'block',
                fontSize: '50px',
                fontWeight: '700',
                letterSpacing: '2px',
                marginTop: '8px'
            });
        }

        document.body.appendChild(bubbleText);

// 🌟 核心防護：滾動超過 20px 只隱藏「衝啥」大字，絕不誤傷下方白色故事文字
        window.addEventListener('scroll', () => {
            const scrollY = window.scrollY || document.documentElement.scrollTop;
            const bubbleTargets = document.querySelectorAll('.shaky-bubble-text');
            
            if (scrollY > 20) {
                bubbleTargets.forEach(el => {
                    el.style.setProperty('opacity', '0', 'important');
                    el.style.setProperty('pointer-events', 'none', 'important');
                    el.style.setProperty('visibility', 'hidden', 'important');
                });
            } else {
                bubbleTargets.forEach(el => {
                    el.style.removeProperty('opacity');
                    el.style.removeProperty('pointer-events');
                    el.style.removeProperty('visibility');
                });
            }
        }, { passive: true });

        // 2. 建立實體水波紋專用容器 (死鎖在最底層背景)
        const rippleWrap = document.createElement('div');
        rippleWrap.className = 'shaky-ripple-layer';
        Object.assign(rippleWrap.style, {
            position: 'fixed',
            inset: '0',
            width: '100vw',
            height: '100vh',
            overflow: 'hidden',
            pointerEvents: 'none',
            zIndex: '0' // 👈 鎖死 0，在所有卡片、小人與舞台的後面！
        });
        document.body.prepend(rippleWrap);

        // 深色底板定位
        function getStagePanelRect() {
            const stage = document.getElementById('stageBackdrop') || 
                          document.getElementById('stageContent') || 
                          document.querySelector('.stage-content');
            if (stage) {
                return stage.getBoundingClientRect();
            }
            const center = window.innerWidth / 2;
            return {
                left: center - 400,
                right: center + 400,
                top: window.innerHeight * 0.55
            };
        }

        // 文字淡出狀態與識別碼鎖定
        let isBubbleFadingOut = false;
        let activeCycleId = 0;

        function startBubbleFadeOut(currentCycleId) {
            if (isBubbleFadingOut || currentCycleId !== activeCycleId) return;
            isBubbleFadingOut = true;

            gsap.to(bubbleText, {
                opacity: 0,
                duration: 0.35,
                ease: "power2.inOut"
            });
        }

        // 3. 從角色正中央 (450px 外圍) 啟動實體圓形向外擴散
        function triggerCenterExpandRipple(newColor) {
            if (!newColor) return;
            window.currentShakyColor = newColor;
            let cx = window.innerWidth / 2, cy = window.innerHeight / 2;
            if (charImg) { const r = charImg.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; }
            const maxD = Math.hypot(Math.max(cx, window.innerWidth - cx), Math.max(cy, window.innerHeight - cy));
            const size = 900;
            const circle = document.createElement('div');
            circle.className = 'shaky-ripple-circle';
            Object.assign(circle.style, {
                position: 'absolute', left: (cx - size / 2) + 'px', top: (cy - size / 2) + 'px',
                width: size + 'px', height: size + 'px', borderRadius: '50%',
                backgroundColor: newColor, transform: 'scale(0)', pointerEvents: 'none', willChange: 'transform'
            });
            rippleWrap.appendChild(circle);
            gsap.to(circle, {
                scale: (maxD / (size / 2)) * 1.05, duration: 0.85, ease: 'power2.out', force3D: true,
                onComplete: () => {
                    if (typeof window.updateBackgroundColorSmoothly === 'function') window.updateBackgroundColorSmoothly(newColor, true);
                    else [document.documentElement, document.body].forEach((el) => {
                        el.style.setProperty('background-image', 'none', 'important');
                        el.style.setProperty('background-color', newColor, 'important');
                    });
                    circle.remove();
                }
            });
        }

        function reRollShaky(dir) {
            // 🌟 1. 首頁 About 專屬清單
            if (window.aboutPlaylistInstance) {
                const nextId = (dir === -1 && window.aboutPlaylistInstance.getPrev) ? window.aboutPlaylistInstance.getPrev() : window.aboutPlaylistInstance.getNext();
                nextSrc = 'img/' + nextId + '.gif';

                const preloader = new Image();
                preloader.src = nextSrc;
                if (window.getExactGifColor) {
                    window.getExactGifColor(preloader, (c) => {
                        if (c) nextColor = c;
                    });
                }
                return;
            }

            // 🌟 2. GAMES 頁面專屬清單
            if (window.gamesPlaylistInstance) {
                const nextPick = window.gamesPlaylistInstance.getNext();
                nextSrc = 'img/' + nextPick.id + '.gif';
                nextColor = nextPick.color;

                const preloader = new Image();
                preloader.src = nextSrc;
                return;
            }

            // 🌟 3. 其他沒設定代理的頁面，維持原樣的大亂數
            const bgList = (typeof msbgc !== 'undefined') ? msbgc : (window.msbgc || ['#7b8d42', '#3f4e93', '#ea4a6e', '#006e54']);
            const idMatrix = (typeof myshakyimgid !== 'undefined') ? myshakyimgid : (window.myshakyimgid || null);

            const chosenIndex = Math.floor(Math.random() * bgList.length);
            nextColor = bgList[chosenIndex];

            if (idMatrix && idMatrix[chosenIndex]) {
                const imgList = idMatrix[chosenIndex];
                const targetId = imgList[Math.floor(Math.random() * imgList.length)];
                nextSrc = 'img/' + targetId + '.gif';

                const preloader = new Image();
                preloader.src = nextSrc;
            } else {
                nextSrc = null;
            }
        }

        // 🌟 GAMES 專屬 26 句台詞庫 (指定文案・完整 26 句穿插版)
        const arcadePhrases = [
            // 1. 單排 (街機)
            { en: "PAANZ IS READY!", zh: "PAANZ準備好了！" },
            // 2. 單排 (街機)
            { en: "READY... GO!", zh: "預備……開始！" },
            // 3. 雙排 (街機)
            { en: "CATCH ME<br>IF U CAN", zh: "手速跟上了嗎！" },
            // 4. 雙排 (傲嬌)
            { en: "DON'T TOUCH<br>MY BUTT", zh: "不准偷摸屁股！" },
            // 5. 單排 (街機)
            { en: "JUST HIT IT", zh: "按下去就對了！" },
            // 6. 雙排 (傲嬌)
            { en: "WARNING :<br>TOO CUTE", zh: "警告：可愛過載！" },
            // 7. 雙排 (街機)
            { en: "CHALLENGE<br>ACCEPTED", zh: "放馬過來啊！" },
            // 8. 單排 (街機)
            { en: "ONE MORE TIME", zh: "再來一局啦！" },
            // 9. 單排 (街機)
            { en: "KEEP ON VIBING", zh: "繼續搖擺你的屁股！" },
            // 10. 單排 (街機)
            { en: "PAANZ THERAPY", zh: "PAANZ 治療你！" },
            // 11. 雙排 (街機)
            { en: "BRAIN OFF,<br>FUN ON", zh: "腦袋直接放空！" },
            // 12. 雙排 (傲嬌)
            { en: "WHAT ARE<br>U DOING", zh: "現在是衝啥啦？" },
            // 13. 單排 (街機)
            { en: "JUST PLAY IT", zh: "玩就對了啦！" },
            // 14. 雙排 (街機)
            { en: "ARCADE<br>MODE ON", zh: "街機模式開打！" },
            // 15. 雙排 (傲嬌)
            { en: "STOP<br>SQUEEZING ME", zh: "別再捏我了啦！" },
            // 16. 單排 (街機)
            { en: "TEST YOUR LUCK", zh: "玩遊戲看手氣？" },
            // 17. 雙排 (傲嬌) 🌟 補回第 26 句
            { en: "SHAKE YOUR<br>BOOTY", zh: "扭動你的屁股！" },
            // 18. 雙排 (街機)
            { en: "MAXIMUM<br>SHAKING", zh: "給我搖起來！" },
            // 19. 單排 (傲嬌)
            { en: "NO CRY BABIES", zh: "輸了不准給我哭！" },
            // 20. 雙排 (街機)
            { en: "CHOOSE YOUR<br>DESTINY", zh: "命運交給你！" },
            // 21. 雙排 (街機)
            { en: "ADDICTIVE<br>VIBES", zh: "停不下來了吧！" },
            // 22. 單排 (傲嬌)
            { en: "LEAVE ME ALONE", zh: "不要一直吵我！" },
            // 23. 雙排 (傲嬌)
            { en: "WATCH YOUR<br>FINGERS", zh: "手指放尊重點！" },
            // 24. 雙排 (傲嬌)
            { en: "GO PLAY<br>GAMES", zh: "趕快去玩遊戲！" },
            // 25. 雙排 (傲嬌)
            { en: "FOCUS ON<br>THE GAME", zh: "認真點好不好！" },
            // 26. 雙排 (傲嬌)
            { en: "PAANZ SHAKING,<br>HAVE IT NOW!", zh: "搖啊搖現在立刻玩！" }
        ];

        // 🌟 循序輪播計數器 (撞一次跳下一句，整輪 26 句輪播到底，保證不重複)
        let arcadeIndex = 0;

        // 🌟 3 組高對比街機色：緊實立體投影
// 🌟 經典實心立體階梯陰影
        const solidShadow = `
            2px 2px 0 #000,
            4px 4px 0 #000,
            6px 6px 0 rgba(0, 0, 0, 0.45)
        `;

        const arcadeColorThemes = [
            { color: '#00F0FF', shadow: solidShadow }, // 賽博電光藍
            { color: '#39FF14', shadow: solidShadow }, // 毒舌酸橙綠
            { color: '#FFA500', shadow: solidShadow }  // 耀眼金橘
        ];

// 文字彈出 (首頁粉圓體對稱版・遊戲頁 100% 維持不變)
        function showBubble(isLeft) {
            const isAboutPage = document.body.classList.contains('about-body') || 
                                document.getElementById('about-hero-section') !== null;
            
            const currentScroll = window.scrollY || document.documentElement.scrollTop;
            if (isAboutPage && currentScroll > 20) return;

            activeCycleId++;
            isBubbleFadingOut = false;
            gsap.killTweensOf(bubbleText);

            let isSingleLine = false;

            if (isAboutPage) {
                // 🌟 115px 飽滿可愛版
                bubbleText.innerHTML = `
                    <div class="shaky-bubble-main">衝啥…</div>
                    <div class="shaky-bubble-sub">// WHAAAAT!?</div>
                `;

                const mainEl = bubbleText.querySelector('.shaky-bubble-main');
                if (mainEl) {
                    Object.assign(mainEl.style, {
                        color: '#FFE600',
                        textShadow: '5px 5px 0 #D8004F, 10px 10px 0 rgba(0, 0, 0, 0.45)',
                        fontSize: '115px',                 // 👈 115px 飽滿可愛
                        fontWeight: 'normal',
                        lineHeight: '1.0',
                        letterSpacing: '8px',              // 👈 呼吸字距，避免大字筆劃夾角黏住
                        fontFamily: "'jf-openhunround', sans-serif",
                        // 🌟 核心關鍵：同色描邊！想多粗就調多少 px，圓潤又均勻
                        webkitTextStroke: '2px #FFE600',
                        textStroke: '2px #FFE600',

                        // 🌟 就是加這三行！把字垂直壓扁：
                        display: 'inline-block',              // 👈 必須是 block 或 inline-block，transform 才會生效
                        transform: 'scaleY(0.95)',            // 👈 壓扁數值：0.88 代表壓扁到原本高度的 88%
                        transformOrigin: 'bottom left'        // 👈 以左下角為基準壓扁，這樣下方副標位置才不會跑掉
                    });
                }
                

                Object.assign(bubbleText.style, {
                    width: 'max-content',
                    maxWidth: 'none',
                    height: 'auto',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    whiteSpace: 'nowrap',
                    textAlign: 'left'
                });
            } else {
                // 🌟 遊戲頁：維持你的最新設定，完全不動
                const phrase = arcadePhrases[arcadeIndex];
                arcadeIndex = (arcadeIndex + 1) % arcadePhrases.length;

                // 判斷是否為單行
                isSingleLine = !phrase.en.includes('<br>');

                const theme = arcadeColorThemes[arcadeIndex % arcadeColorThemes.length];

                bubbleText.innerHTML = `
                    <div class="shaky-bubble-main">${phrase.en}</div>
                    <div class="shaky-bubble-sub">// ${phrase.zh}</div>
                `;

                // 主文字樣式
                const mainEl = bubbleText.querySelector('.shaky-bubble-main');
                if (mainEl) {
                    Object.assign(mainEl.style, {
                        color: theme.color,
                        textShadow: theme.shadow,
                        fontSize: '54px',
                        fontWeight: '900',
                        lineHeight: '1.05',
                        letterSpacing: '1px',
                        fontFamily: "'jf-openhunround', 'jf-open-hunround', 'jf open 粉圓', 'Zen Maru Gothic', 'M PLUS Rounded 1c', sans-serif"
                    });
                }

                // 容器樣式
                Object.assign(bubbleText.style, {
                    width: 'max-content',
                    maxWidth: '520px',
                    height: 'auto',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: isLeft ? 'flex-end' : 'flex-start',
                    whiteSpace: 'normal',
                    textAlign: isLeft ? 'right' : 'left'
                });
            }

// 🌟 副標樣式：首頁純白刻印斜字（自動撐滿與上方等長）
            const sub = bubbleText.querySelector('.shaky-bubble-sub');
            if (sub) {
                if (isAboutPage) {
                    Object.assign(sub.style, {
                        display: 'block',
                        // 🌟 寬度直接設為 100%，緊緊貼合上方「衝啥…」的總寬度
                        width: '100%',
                        fontSize: '41px',
                        fontWeight: 'bold',
                        fontStyle: 'normal',
                        letterSpacing: '5px',              // 👈 稍微舒展，完美填滿等長空間
                        marginTop: '20px',
                        color: '#FFFFFF',
                        backgroundColor: 'transparent',
                        padding: '0',
                        borderRadius: '0',
                        border: 'none',
                        boxShadow: 'none',
                        backdropFilter: 'none',
                        textShadow: '3px 3px 0 #000, 3px 3px 0 rgba(0,0,0,0.5)',
                        fontFamily: "'Comfortaa', 'jf-openhunround', sans-serif"
                    });
                } else {
                    // 遊戲頁維持潮流黑底膠囊
                    Object.assign(sub.style, {
                        display: 'inline-block',
                        width: 'auto',
                        fontSize: '16px',
                        fontWeight: '800',
                        fontStyle: 'normal',
                        letterSpacing: '1px',
                        marginTop: '8px',
                        color: '#FFFFFF',
                        backgroundColor: 'rgba(0, 0, 0, 0.65)',
                        padding: '5px 14px 6px',
                        borderRadius: '16px',
                        border: '1px solid rgba(255, 255, 255, 0.25)',
                        boxShadow: '0 4px 8px rgba(0, 0, 0, 0.3)',
                        backdropFilter: 'blur(3px)',
                        textShadow: 'none',
                        fontFamily: "'jf-openhunround', sans-serif"
                    });
                }
            }

            // 🌟 核心座標位置（微調黃金水平線）
            const center = window.innerWidth / 2;
            const yOffset = isAboutPage ? 170 : (isSingleLine ? 295 : 300);
            const targetY = (window.innerHeight * 0.55) - yOffset;
            const sideGap = isAboutPage ? 260 : 220;

            // 🌟 關鍵修正：精確取得文字寬度（避免動畫中 xPercent 動態抽搐）
            const bWidth = bubbleText.offsetWidth || 480; 
            const targetX = isLeft ? (center - sideGap - bWidth) : (center + sideGap);
            const startX = isLeft ? (targetX - 25) : (targetX + 25);
            const tilt = isLeft ? -4 : 4;

            // 🌟 錨點固定在元素中心，縮放最平滑穩定
            gsap.set(bubbleText, { 
                opacity: 0, 
                scale: 0.85, 
                x: startX, 
                y: targetY,
                xPercent: 0,
                yPercent: 0,
                rotate: tilt,
                transformOrigin: "center center",
                force3D: true
            });

            gsap.to(bubbleText, {
                opacity: 1,
                x: targetX,
                y: targetY,
                scale: 1.0,
                duration: 0.28,
                ease: "power2.out",
                force3D: true
            });
        }

        // 參數與狀態
        // 參數與狀態
        const GENTLE_MAX = 160;
        const WALL_TARGET = 340;
        let posX = 0;
        let isSmashing = false;
        let mustLeaveFirst = false;

        let lastMouseX = null;
        let lastMouseTime = null;
        let returnTween = null;
        let buttTween = null;
        let lastBounce = 0;
        let buttDrag = null;
        let posY = 0;

        function setButtPose(p) { window.buttPose = p || null; }

        // pantat: squash-stretch memantul (dua lobe ikut membesar), variasi arah & kekuatan tiap sentuhan
        function buttBounce(dirX, clientX) {
            const t = performance.now();
            if (t - lastBounce < 90 || isSmashing) return;
            lastBounce = t;
            const s = 1.0 + Math.random() * 0.65;
            const dir = Math.abs(dirX) > 0.4 ? Math.sign(dirX) : (Math.random() < 0.5 ? -1 : 1);
            if (buttTween) buttTween.kill();
            if (returnTween) returnTween.kill();
            if (buttDrag) { buttTween = null; return; }
            const rect = charImg.getBoundingClientRect();
            const ox = clientX != null ? Math.max(15, Math.min(85, ((clientX - rect.left) / Math.max(1, rect.width)) * 100)) : 50;
            const origin = ox.toFixed(1) + "% 84%";
            setButtPose(dir > 0 ? 'right' : 'left');
            buttTween = gsap.timeline({ onComplete: () => { buttTween = null; if (!buttDrag) setButtPose(null); } })
                .to(charImg, { scaleX: 1 + 0.28 * s, scaleY: 1 - 0.21 * s, rotate: dir * 4.6 * s, x: dir * 18 * s, y: -5 * s, transformOrigin: origin, duration: 0.15, ease: "power2.out" })
                .to(charImg, { scaleX: 1 - 0.11 * s, scaleY: 1 + 0.14 * s, rotate: dir * -2.6 * s, x: dir * 9 * s, y: 0, duration: 0.18, ease: "power1.inOut" })
                .to(charImg, { scaleX: 1 + 0.05 * s, scaleY: 1 - 0.04 * s, rotate: dir * 1.0 * s, x: dir * 3 * s, duration: 0.16, ease: "power1.inOut" })
                .to(charImg, { scaleX: 1, scaleY: 1, rotate: 0, x: 0, y: 0, transformOrigin: "50% 50%", duration: 0.85, ease: "elastic.out(1, 0.45)", onUpdate: () => { posX = gsap.getProperty(charImg, "x"); posY = gsap.getProperty(charImg, "y"); }, onComplete: () => { posX = 0; posY = 0; if (!buttDrag) setButtPose(null); } });
        }

        // geser badan (bukan pantat) lalu lepas: memantul kenyal kembali ke tengah tanpa ganti pose
        function bodyRecoil(dirX) {
            if (returnTween) returnTween.kill();
            if (buttTween) buttTween.kill();
            const s = 0.8 + Math.random() * 0.4;
            const dir = Math.abs(dirX) > 0.4 ? Math.sign(dirX) : 1;
            buttTween = gsap.timeline({ onComplete: () => { buttTween = null; } })
                .to(charImg, { scaleX: 1 - 0.08 * s, scaleY: 1 + 0.10 * s, rotate: dir * 2.0 * s, y: 0, duration: 0.18, ease: "power2.out" })
                .to(charImg, { x: 0, y: 0, scaleX: 1, scaleY: 1, rotate: 0, transformOrigin: "50% 50%", duration: 0.85, ease: "elastic.out(1, 0.5)", onUpdate: () => { posX = gsap.getProperty(charImg, "x"); posY = gsap.getProperty(charImg, "y"); }, onComplete: () => { posX = 0; posY = 0; } });
        }

        // pantat di-slide kencang / dilempar: terbang ke dinding, memantul, lalu menoleh & ganti karakter
        function smashShaky(deltaX) {
            if (isSmashing) return;
            if (returnTween) returnTween.kill();
            if (buttTween) buttTween.kill();
            isSmashing = true;
            mustLeaveFirst = true;
            setButtPose(deltaX < 0 ? 'left' : 'right');
            reRollShaky();
            const isLeft = deltaX < 0;
            const targetWall = isLeft ? -WALL_TARGET : WALL_TARGET;
            gsap.to(charImg, {
                x: targetWall,
                y: 0,
                rotate: isLeft ? -12 : 12,
                scaleX: 1, scaleY: 1, transformOrigin: "50% 50%",
                duration: 0.26,
                ease: "power2.out",
                onComplete: () => {
                    showBubble(isLeft);
                    gsap.to(charImg, {
                        x: 0,
                        y: 0,
                        rotate: 0,
                        duration: 0.85,
                        ease: "elastic.out(1, 0.45)",
                        onComplete: () => {
                            posX = 0; posY = 0;
                            if (nextSrc) charImg.src = nextSrc;
                            if (nextColor) triggerCenterExpandRipple(nextColor);
                            setTimeout(() => {
                                isSmashing = false;
                                setButtPose(null);
                                const r = charImg.getBoundingClientRect();
                                const stillIn = (lastMouseX >= r.left && lastMouseX <= r.right);
                                if (!stillIn) mustLeaveFirst = false;
                            }, 100);
                        }
                    });
                }
            });
        }

        // seluruh badan bisa digeser; area pantat memicu pantulan ekstra
        function buttHit(e) {
            const rect = charImg.getBoundingClientRect();
            if (!rect.width || !rect.height) return false;
            const relY = (e.clientY - rect.top) / rect.height;
            const relX = (e.clientX - rect.left) / rect.width;
            if (!(relX >= -0.02 && relX <= 1.02 && relY >= -0.02 && relY <= 1.02)) return false;
            return { onButt: relY >= 0.55 && relY <= 0.88 };
        }
        window.addEventListener('pointerdown', (e) => {
            if (e.pointerType === 'mouse' && e.button !== 0) return;
            if (!charImg || window.__paanz3dActive || isSmashing || document.body.classList.contains('is-expanded')) return;
            const hit = buttHit(e);
            if (!hit) return;
            if (buttDrag) { // drag lama yang tidak sempat dilepas: bersihkan supaya tidak macet
                buttDrag = null; posX = 0; posY = 0;
                if (returnTween) { returnTween.kill(); returnTween = null; }
                if (buttTween) { buttTween.kill(); buttTween = null; }
                gsap.killTweensOf(charImg);
                gsap.set(charImg, { x: 0, y: 0, rotate: 0, scaleX: 1, scaleY: 1, transformOrigin: '50% 50%' });
            }
            if (returnTween) { returnTween.kill(); returnTween = null; }
            if (buttTween) { buttTween.kill(); buttTween = null; }
            gsap.set(charImg, { x: 0, y: 0, rotate: 0, scaleX: 1, scaleY: 1, transformOrigin: '50% 50%' });
            const baseX = gsap.getProperty(charImg, "x") || 0;
            const baseY = gsap.getProperty(charImg, "y") || 0;
            buttDrag = { id: e.pointerId, startX: e.clientX, startY: e.clientY, baseX, baseY, lastX: e.clientX, lastT: performance.now(), vx: 0, moved: false, active: false, lastClientX: e.clientX, onButt: hit.onButt };
        }, { passive: true });
        window.addEventListener('pointermove', (e) => {
            if (!buttDrag || e.pointerId !== buttDrag.id) return;
            if (e.pointerType === 'mouse' && e.buttons === 0) { endButtDrag(e); return; }
            if (window.__paanz3dActive || isSmashing) return;
            const now = performance.now();
            const dx = e.clientX - buttDrag.startX;
            const dy = e.clientY - buttDrag.startY;
            const dt = Math.max(1, now - buttDrag.lastT);
            buttDrag.vx = (e.clientX - buttDrag.lastX) / dt;
            buttDrag.lastX = e.clientX; buttDrag.lastT = now; buttDrag.lastClientX = e.clientX;
            if (!buttDrag.moved && Math.hypot(dx, dy) > 4) {
                buttDrag.moved = true; buttDrag.active = true;
                if (returnTween) returnTween.kill();
                if (buttTween) buttTween.kill();
                try { charImg.setPointerCapture && charImg.setPointerCapture(e.pointerId); } catch (_) {}
            }
            if (!buttDrag.moved) return;
            if (e.cancelable) e.preventDefault();
            posX = Math.max(-120, Math.min(120, buttDrag.baseX + dx * 0.42));
            posY = Math.max(-30, Math.min(30, buttDrag.baseY + dy * 0.26));
            const sq = Math.abs(posX) / 150;
            const bs = buttDrag.onButt ? 1 : 0.55;
            gsap.to(charImg, { x: posX, y: posY, rotate: posX * 0.04, scaleX: 1 + 0.16 * sq * bs, scaleY: 1 - 0.12 * sq * bs, transformOrigin: buttDrag.onButt ? "50% 82%" : "50% 50%", duration: 0.07, ease: "power2.out", overwrite: "auto" });
            if (buttDrag.onButt) setButtPose(Math.abs(posX) > 5 ? (posX > 0 ? 'right' : 'left') : null);
        }, { passive: false });
        function endButtDrag(e) {
            if (!buttDrag || e.pointerId !== buttDrag.id) return;
            const d = buttDrag; buttDrag = null;
            if (!d.moved || isSmashing) { posX = 0; posY = 0; gsap.to(charImg, { x: 0, y: 0, rotate: 0, scaleX: 1, scaleY: 1, duration: 0.3, ease: "power2.out", overwrite: "auto" }); return; }
            const dx = posX, vx = d.vx;
            if (d.onButt) {
                const dir = Math.abs(dx) > 2 ? Math.sign(dx) : (vx >= 0 ? 1 : -1);
                buttBounce(dir * 2, d.lastClientX);
            } else {
                bodyRecoil(Math.abs(dx) > 2 ? Math.sign(dx) : (vx >= 0 ? 1 : -1));
            }
        }
        window.addEventListener('pointerup', endButtDrag, { passive: true });
        window.addEventListener('pointercancel', endButtDrag, { passive: true });
        window.addEventListener('blur', () => { if (buttDrag) endButtDrag({ pointerId: buttDrag.id }); });

        // ---- tombol panah + animasi tangan tampar pantat ----
        let slapHand = null;
        function getSlapHand() {
            if (slapHand) return slapHand;
            slapHand = document.createElement('div');
            slapHand.id = 'paanzSlapHand';
            const im = document.createElement('img');
            im.src = 'myimg/hand-slap.png';
            im.alt = '';
            im.draggable = false;
            slapHand.appendChild(im);
            document.body.appendChild(slapHand);
            return slapHand;
        }
        function spawnSlapBurst(x, y, sgn) {
            const b = document.createElement('div');
            b.className = 'paanz-slap-burst';
            b.innerHTML = '<svg viewBox="0 0 120 120" aria-hidden="true">' +
                '<g fill="#FFE600" stroke="#2b1a3a" stroke-width="4">' +
                '<rect x="54" y="4" width="12" height="26"/>' +
                '<rect x="54" y="90" width="12" height="26"/>' +
                '<rect x="4" y="54" width="26" height="12"/>' +
                '<rect x="90" y="54" width="26" height="12"/>' +
                '<rect x="20" y="16" width="11" height="24" transform="rotate(-45 25 28)"/>' +
                '<rect x="89" y="16" width="11" height="24" transform="rotate(45 95 28)"/>' +
                '<rect x="20" y="80" width="11" height="24" transform="rotate(45 25 92)"/>' +
                '<rect x="89" y="80" width="11" height="24" transform="rotate(-45 95 92)"/>' +
                '</g><circle cx="60" cy="60" r="15" fill="#ff5c9e" stroke="#2b1a3a" stroke-width="5"/>' +
                '<circle cx="60" cy="60" r="5" fill="#ffffff"/></svg>';
            b.style.left = (x - 60) + 'px';
            b.style.top = (y - 60) + 'px';
            document.body.appendChild(b);
            gsap.fromTo(b, { scale: 0.3, opacity: 1, rotation: -sgn * 25 }, { scale: 1.45, opacity: 0, rotation: sgn * 12, duration: 0.5, ease: 'power2.out', onComplete: () => b.remove() });
        }
        function playHandSlap(dir, bx, by, onHit, opts) {
            opts = opts || {};
            const sgn = dir >= 0 ? 1 : -1;
            const hand = getSlapHand();
            hand.classList.toggle('from-left', sgn < 0);
            hand.style.display = 'block';
            gsap.killTweensOf(hand);
            const startX = bx + sgn * 310 - 54, startY = by - 78;
            const windX = bx + sgn * 150 - 54, windY = by - 86;
            const hitX = bx + sgn * 16 - 54, hitY = by - 54;
            gsap.set(hand, { x: startX, y: startY, rotation: -sgn * 25, scale: 0.88, opacity: 0 });
            const tl = gsap.timeline({ onComplete: () => { hand.style.display = 'none'; } });
            tl.to(hand, { opacity: 1, duration: 0.12, ease: 'power1.out' }, 0)
              .to(hand, { x: windX, y: windY, rotation: -sgn * 50, scale: 1.0, duration: 0.22, ease: 'power2.out' }, 0)
              .to(hand, { x: hitX, y: hitY, rotation: -sgn * 82, scale: opts.scale || 1.06, duration: 0.22, ease: 'power3.in' }, 0.22)
              .add(() => {
                  spawnSlapBurst(bx + sgn * 8, by, sgn);
                  if (onHit) onHit();
              }, 0.44)
              .to(hand, { x: hitX - sgn * 12, y: hitY + 4, rotation: -sgn * 86, scale: opts.scale || 1.04, duration: 0.34, ease: 'none' }, 0.44)
              .to(hand, { x: startX + sgn * 24, y: startY - 16, rotation: -sgn * 40, opacity: 0, duration: 0.36, ease: 'power2.in' }, 0.8);
            return tl;
        }
        window.__paanzSlapFx = function(dir) {
            let item = document.querySelector('.carousel-item.active');
            if (!item) item = document.querySelector('#shakyChar');
            let bx = window.innerWidth / 2, by = window.innerHeight * 0.62;
            if (item) { const r = item.getBoundingClientRect(); if (r.width > 2 && r.height > 2) { bx = r.left + r.width / 2; by = r.top + r.height / 2; } }
            playHandSlap(dir, bx, by, null, { scale: 0.96 });
        };
        function doSlap(dir) {
            if (!charImg || isSmashing || buttDrag || window.isShakyTurning || window.__paanz3dActive) return;
            if (returnTween) returnTween.kill();
            if (buttTween) buttTween.kill();
            isSmashing = true;
            const sgn = dir >= 0 ? 1 : -1;
            const r = charImg.getBoundingClientRect();
            const bx = r.left + r.width * 0.52, by = r.top + r.height * 0.68;
            playHandSlap(dir, bx, by, () => {
                window.isShakyTurning = true;
                charImg.src = `myimg/about/base-shaky-${window.aboutPlaylistInstance ? window.aboutPlaylistInstance.getCurrent() : ''}-turn.png`;
                showBubble(sgn < 0);
                gsap.delayedCall(2.6, () => startBubbleFadeOut(activeCycleId));
                const shock = gsap.timeline({ defaults: { overwrite: 'auto' } });
                shock.to(charImg, { scaleX: 1.12, scaleY: 0.88, rotate: -sgn * 6, transformOrigin: '50% 86%', duration: 0.08, ease: 'power2.out' })
                     .to(charImg, { scaleX: 0.94, scaleY: 1.08, rotate: sgn * 5, duration: 0.1, ease: 'power1.inOut' })
                     .to(charImg, { scaleX: 1.04, scaleY: 0.96, rotate: -sgn * 3, duration: 0.1, ease: 'power1.inOut' })
                     .to(charImg, { scaleX: 1, scaleY: 1, rotate: 0, duration: 0.36, ease: 'elastic.out(1, 0.5)' });
                gsap.delayedCall(0.66, () => {
                    if (!charImg) { isSmashing = false; return; }
                    reRollShaky(dir);
                    if (nextColor) triggerCenterExpandRipple(nextColor);
                    charImg.src = nextSrc;
                    gsap.set(charImg, { x: 0, y: 0, rotate: 0, scaleX: 1, scaleY: 1, transformOrigin: '50% 50%' });
                    isSmashing = false;
                });
            });
        }
        const btnPrev = document.getElementById('paanzPrev');
        const btnNext = document.getElementById('paanzNext');
        if (btnPrev) btnPrev.addEventListener('click', (e) => { e.preventDefault(); doSlap(-1); });
        if (btnNext) btnNext.addEventListener('click', (e) => { e.preventDefault(); doSlap(1); });
        window.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') doSlap(-1);
            else if (e.key === 'ArrowRight') doSlap(1);
        });
        window.__paanzArcade = { smash: smashShaky, reroll: reRollShaky, slap: doSlap };
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initShakyArcade);
    } else {
        initShakyArcade();
    }
})();