// 【自動生成器】DOM 建構函數
function initAwardsModalDOM() {
    if (!document.getElementById('news-lightbox') && document.body) {
        const lightboxHTML = `
            <div id="news-lightbox" class="lightbox hidden">
               <div class="overlay" onclick="closeNews()"></div>
               <div class="news-content">
                  
                  <span class="fa-btn close" onclick="closeNews()" 
                        style="position: absolute; top: -10px; right: 0; opacity: 0.3; transition: opacity 0.3s; cursor: pointer; z-index: 100;" 
                        onmouseover="this.style.opacity=1" 
                        onmouseout="this.style.opacity=0.3">
                     <i class="fa-solid fa-xmark"></i>
                  </span>
                  
                  <span id="back-to-awards" onclick="openAwardsModal({ page: 1 })" 
                        style="position: absolute; top: 15px; left: 20px; color: #dfc28c; cursor: pointer; transition: 0.3s; display: none; align-items: center; gap: 8px; font-weight: bold; font-family: sans-serif; z-index: 100;"
                        onmouseover="this.style.opacity=0.7" onmouseout="this.style.opacity=1">
                     <i class="fa-solid fa-caret-left" style="font-size: 24px;"></i>
                     <span style="font-size: 15px; padding-top: 2px;">Back to Awards</span>
                  </span>
                  
                  <div id="news-body"></div>
               </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', lightboxHTML);

        // ✨ 注入右下角媒體輪播專屬的高級 CSS 動畫 (由下而上淡入淡出)
        const style = document.createElement('style');
        style.innerHTML = `
            .awards-footer-bar {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-top: 25px;
                padding-top: 15px;
                border-top: 1px solid rgba(255, 255, 255, 0.1);
                font-family: system-ui, -apple-system, sans-serif;
                font-size: clamp(0.8rem, 3vw, 0.95rem);
            }
            .awards-home-link {
                color: #aaa;
                text-decoration: none;
                font-weight: 700;
                transition: all 0.3s ease;
                display: flex;
                align-items: center;
                gap: 5px;
                white-space: nowrap;
                flex-shrink: 0;
            }
            .awards-home-link:hover {
                color: #fff;
                transform: translateX(-3px);
            }
            
            .press-ticker-wrapper {
                display: flex;
                align-items: center;
                justify-content: flex-end;
                gap: 8px;
                cursor: pointer;
                color: #dfc28c;
                font-weight: 700;
                transition: opacity 0.3s;
                white-space: nowrap;
            }
            .press-ticker-wrapper:hover {
                opacity: 0.8;
            }
            .press-ticker-wrapper:hover .press-text-item {
                animation-play-state: paused;
            }
            
            .press-icon {
                font-size: 1.15rem;
                line-height: 1;
                flex-shrink: 0;
            }

            .press-ticker-box {
                height: 22px;
                overflow: hidden !important; 
                position: relative;
                width: 190px; 
            }

            .awards-scroll-area {
                max-height: 50vh;
                overflow-y: auto;
                padding-right: 15px;
                margin-right: -10px;
            }

            .awards-scroll-area::-webkit-scrollbar {
                width: 4px; 
            }
            .awards-scroll-area::-webkit-scrollbar-track {
                background: transparent; 
            }
            .awards-scroll-area::-webkit-scrollbar-thumb {
                background: rgba(223, 194, 140, 0.05); 
                border-radius: 10px; 
            }
            .awards-scroll-area::-webkit-scrollbar-thumb:hover {
                background: rgba(223, 194, 140, 0.4); 
            }

            @media screen and (max-width: 480px) {
                .awards-home-link {
                    font-size: 0.8rem;
                    gap: 4px;
                }
                .press-ticker-wrapper {
                    font-size: 0.8rem;
                    gap: 5px;
                }
                .press-ticker-box {
                    width: 135px !important;
                }
            }
            
            @media screen and (max-width: 350px) {
                .press-ticker-box {
                    width: 90px !important;
                }
                .awards-home-link {
                    font-size: 0.75rem;
                }
                .awards-footer-bar {
                    margin-left: -5px;
                    margin-right: -5px;
                }
            }

            .press-text-item {
                position: absolute;
                top: 0;
                right: 0;
                width: 100%;
                text-align: right;
                white-space: nowrap;
                opacity: 0;
                transform: translateY(100%);
                line-height: 25px; 
                animation: pressSlideUp 18s infinite ease-in-out; 
            }
            
            .press-text-item:nth-child(1) { animation-delay: 0s; }
            .press-text-item:nth-child(2) { animation-delay: 3s; }
            .press-text-item:nth-child(3) { animation-delay: 6s; }
            .press-text-item:nth-child(4) { animation-delay: 9s; }
            .press-text-item:nth-child(5) { animation-delay: 12s; }
            .press-text-item:nth-child(6) { animation-delay: 15s; }

            @keyframes pressSlideUp {
                0% { opacity: 0; transform: translateY(100%); }
                2.5% { opacity: 1; transform: translateY(0%); }
                14% { opacity: 1; transform: translateY(0%); }
                16.66% { opacity: 0; transform: translateY(-100%); }
                100% { opacity: 0; transform: translateY(-100%); }
            }
        `;
        document.head.appendChild(style);

        const lightbox = document.getElementById('news-lightbox');
        if (lightbox) {
            ['mousedown', 'mouseup', 'mousemove', 'click', 'pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchend', 'touchmove', 'wheel'].forEach(eventType => {
                lightbox.addEventListener(eventType, (e) => {
                    e.stopPropagation(); 
                });
            });
        }
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAwardsModalDOM);
} else {
    initAwardsModalDOM();
}

// award.js 雙層架構資料庫 (包含最新 SHAKY 獎項與 9 筆媒體列表)
const awardsData = {
    projects: [
        {
            icon: '🪐',
            title: 'PAANZ',
            awards: [
                { id: 'csswinner_shaky', date: '2026/11/19', name: 'CSS Winner Site of the Day (SOTD)', icon: '🏆', color: '#ff5a5a' },
                { id: 'wdawards_shaky', date: '2026/11/21', name: 'WD Awards WD Favourite', icon: '🏅', color: '#00ff88' },
                { id: 'cssda_shaky', date: '2026/11/13', name: 'CSSDA Special Kudos & 3 Awards (UI/UX/INN)', icon: '🏅', color: '#00f0ff' },
                { id: 'awwwards_shaky', date: '2026/11/18', name: 'Awwwards Nominee ↗', icon: '🏅', color: '#ffb703' }
            ]
        },
        {
            icon: '🎮',
            title: 'Paanz Love',
            awards: [
                { id: 'csswinner_love', date: '2026/09/14', name: 'CSS Winner Site of the Day (SOTD)', icon: '🏆', color: '#ff5a5a' },
                { id: 'cssda_love', date: '2026/09/05', name: 'CSSDA Special Kudos & 3 Awards (UI/UX/INN)', icon: '🏅', color: '#00f0ff' },
                { id: 'awwwards_love', date: '2026/08/22', name: 'Awwwards Honorable Mention (HM)', icon: '🏅', color: '#ffb703' },
                { id: 'wdawards_love', date: '2026/09/24', name: 'WD Awards WD Favourite', icon: '🏅', color: '#00ff88' }
            ]
        },
        {
            icon: '🎮',
            title: 'Paanz Picks',
            awards: [
                { id: 'fwa_picks', date: '2026/07/19', name: 'FWA of the Day (FOTD)', icon: '🏆', color: '#ff8fdd' },
                { id: 'csswinner_picks', date: '2026/08/22', name: 'CSS Winner Site of the Day (SOTD)', icon: '🏆', color: '#ff5a5a' },
                { id: 'wdawards_picks', date: '2026/09/09', name: 'WD Awards WD of the Day (WOTD)', icon: '🏆', color: '#00ff88' },
                { id: 'cssda_picks', date: '2026/07/24', name: 'CSSDA Special Kudos & 3 Awards (UI/UX/INN)', icon: '🏅', color: '#00f0ff' },
                { id: 'awwwards_picks', date: '2026/07/22', name: 'Awwwards Honorable Mention (HM)', icon: '🎖️', color: '#ffb703' }
            ]
        },
        {
            icon: '🎮',
            title: 'Paanz Gotcha',
            awards: [
                { id: 'fwa', date: '2026/05/31', name: 'FWA of the Day (FOTD)', icon: '🏆', color: '#ff8fdd' },
                { id: 'csswinner', date: '2026/07/17', name: 'CSS Winner Site of the Day (SOTD)', icon: '🏆', color: '#ff5a5a' },
                { id: 'wdawards', date: '2026/07/31', name: 'WD Awards WD of the Day (WOTD)', icon: '🏆', color: '#00ff88' },
                { id: 'astonishing', date: '2026/05/31', name: 'Astonishing Awards Project of the Day (POTD)', icon: '🏆', color: '#b388ff' },
                { id: 'cssda', date: '2026/05/31', name: 'CSSDA Special Kudos & 3 Awards (UI/UX/INN)', icon: '🏅', color: '#00f0ff' },
                { id: 'awwwards', date: '2026/05/28', name: 'Awwwards Nominee ↗', icon: '🏅', color: '#ffb703' }
            ]
        }
    ],
    pressList: [
        { 
            title: 'PAANZ — Three.js Resources Showcase', 
            link: 'https://threejsresources.com/tool/shaky', 
            date: '2026/10',
            previewImg: '/myimg/award/Three.js Resources_Showcase_SHAKY.jpg'
        },
        { 
            title: 'Paanz Love — Three.js Resources Showcase', 
            link: 'https://threejsresources.com/showcase/shaky-love', 
            date: '2026/09',
            previewImg: '/myimg/award/Three.js Resources_Showcase_Shaky-Love.jpg'
        },
        { 
            title: "Paanz Love — My Codeless Website (Best 2026)", 
            link: 'https://mycodelesswebsite.com/animated-websites/#:~:text=22.%20Shaky%20Love', 
            date: '2026/09',
            previewImg: '/myimg/award/mycodelesswebsite_Shaky-Love.jpg'
        },
        { 
            title: "Paanz Universe — FWA Wire", 
            link: 'https://thefwa.net/', 
            date: '2026/08',
            previewImg: '/myimg/award/TheFWA_Wire_Shaky.png'
        },
        { 
            title: 'Paanz Gotcha — Muzli Picks Nominee', 
            link: 'https://me.muz.li/shaky/shaky-gotcha-cosmic-strike-gacha-frenzy-meta-shaky-2', 
            date: '2026/08',
            previewImg: '/myimg/award/Muzli_Nominated_Shaky-Gotcha.jpg'
        },
        { 
            title: 'Paanz Picks — Webdesignclip Showcase', 
            link: 'https://world.webdesignclip.com/shaky-picks/', 
            date: '2026/07',
            previewImg: '/myimg/award/Webdesignclip_Shaky-Picks.jpg' 
        },
        { 
            title: 'Paanz Picks — Graphic Design Junction (Best 2026)', 
            link: 'https://graphicdesignjunction.com/2026/07/award-winning-websites-2026/#:~:text=Shaky%20Picks', 
            date: '2026/07',
            previewImg: '/myimg/award/graphicdesignjunction_Shaky-Picks.jpg' 
        },
        { 
            title: 'Paanz Picks — Peekpaper Feature Article', 
            link: 'https://peekpaper.com/2026/07/05/shaky-picks', 
            date: '2026/07',
            previewImg: '/myimg/award/Peekpaper_Feature Article_Shaky-Picks.jpg' 
        },
        { 
            title: 'Paanz Gotcha — GSAP Site of the Day', 
            link: 'https://gsap.com/showcase/?tags=Site+of+the+Day%2CText+Animation%2CThree.js%2CScroll+Animation%2CWeb+GL#:~:text=Shaky%20Gotcha', 
            date: '2026/07',
            previewImg: '/myimg/award/GSAP_Showcase_Shaky-Gotcha.jpg' 
        },
        { 
            title: 'Paanz Gotcha — Three.js Resources Showcase', 
            link: 'https://threejsresources.com/tool/shaky-gotcha?ref=badge', 
            date: '2026/07',
            previewImg: '/myimg/award/Three.js Resources_Showcase_Shaky-Gotcha.jpg' 
        },
        { 
            title: 'Paanz Universe (Hub) — Web Curios Feature Review', 
            link: 'https://webcurios.co.uk/webcurios-31-07-26/#:~:text=My%20Shaky,AT%20ALL', 
            date: '2026/07',
            previewImg: '/myimg/award/Webcurios_Feature_Shaky.jpg' 
        }
    ],
    details: {
        // ==================== [ SHAKY 專屬得獎內頁 ] ====================
        'csswinner_shaky': {
            title: '🏆 CSS Winner Site of the Day',
            subtitle: '— PAANZ —',
            text: 'Proud to announce that PAANZ has been awarded Site of the Day by CSS Winner! A major milestone for the entire Paanz Universe portal.',
            images: [
                '/myimg/award/csswinner_SOTD_SHAKY_S.jpg',
                '/myimg/award/winner_SHAKY.jpg'
            ],
            link: 'https://www.csswinner.com/details/shaky/19544',
            linkText: 'View CSS Winner Official Page ↗'
        },
        'wdawards_shaky': {
            title: '🏅 WD Awards WD Favourite',
            subtitle: '— PAANZ —',
            text: 'Thrilled to share that PAANZ has been selected as WD Favourite by WD Awards! Another wonderful recognition for our playful 3D portal.',
            images: [
                '/myimg/award/wdawards_favourite_SHAKY_S.jpg',
                '/myimg/award/winner_SHAKY.jpg'
            ],
            link: 'https://wdawards.com/web/shaky',
            linkText: 'View WD Awards Official Page ↗'
        },
        'cssda_shaky': {
            title: '🏅 CSSDA 4 Awards Winner',
            subtitle: '— PAANZ —',
            text: 'Thrilled to announce that PAANZ has won 4 CSS Design Awards, including Best UI, Best UX, Best Innovation, and Special Kudos!',
            images: [
                '/myimg/award/cssda-special-kudos-SHAKY_S.jpg',
                '/myimg/award/cssda-ui-SHAKY_S.jpg',
                '/myimg/award/cssda-ux-SHAKY_S.jpg',
                '/myimg/award/cssda-inn-SHAKY_S.jpg'
            ],
            link: 'https://cssdesignawards.com/sites/shaky/50637',
            linkText: 'View CSSDA Official Page ↗'
        },

        // ==================== [ 原有專案得獎內頁 ] ====================
        'wdawards': {
            title: '🏆 WD Awards WD of the Day (WOTD)',
            subtitle: '— Paanz Gotcha —',
            text: 'Thrilled to share that Paanz Gotcha has been named WD of the Day by WD Awards! Another fantastic milestone for the Paanz Universe.',
            images: [
                '/myimg/award/wdawards_WOTD_Shaky-Gotcha_S.jpg',
                '/myimg/award/winner_Shaky-Gotcha.jpg'
            ],
            link: 'https://wdawards.com/web/shaky-gotcha',
            linkText: 'View WD Awards Official Page ↗'
        },
        'fwa_picks': {
            title: '🏆 FWA Of The Day (FOTD) Winner',
            subtitle: '— Paanz Picks —',
            text: 'Ecstatic to announce that Paanz Picks is the FWA Of The Day! A huge win and a proud moment for the Paanz Universe.',
            images: [
                '/myimg/award/fwa_FOTD_Shaky-Picks_S.jpg',
                '/myimg/award/fwa_FOTD_Shaky-Picks_Ribbon.jpg'
            ],
            link: 'https://legacy.thefwa.com/cases/shaky-picks',
            linkText: 'View FWA Official Page ↗'
        },
        'fwa': {
            title: '🏆 FWA Of The Day (FOTD) Winner',
            subtitle: '— Paanz Gotcha —',
            text: 'Ecstatic to announce that Paanz Gotcha is the FWA Of The Day! A huge win and a proud moment for the Paanz Universe.',
            images: [
                '/myimg/award/fwa_FOTD_Shaky-Gotcha_S.jpg',
                '/myimg/award/fwa_FOTD_Shaky-gotcha_Ribbon.jpg'
            ],
            link: 'https://legacy.thefwa.com/cases/shaky-gotcha',
            linkText: 'View FWA Official Page ↗'
        },
        'cssda': {
            title: '🏅 CSSDA 4 Awards Winner',
            subtitle: '— Paanz Gotcha —',
            text: 'Thrilled to announce that Paanz Gotcha has won 4 CSS Design Awards, including Best UI, Best UX, Best Innovation, and Special Kudos!',
            images: [
                '/myimg/award/cssda-special-kudos-Shaky-Gotcha_S.jpg',
                '/myimg/award/cssda-ui-Shaky-Gotcha_S.jpg',
                '/myimg/award/cssda-ux-Shaky-Gotcha_S.jpg',
                '/myimg/award/cssda-inn-Shaky-Gotcha_S.jpg'
            ],
            link: 'https://www.cssdesignawards.com/sites/shaky-gotcha/49467',
            linkText: 'View CSSDA Official Page ↗'
        },
        'awwwards_picks': {
            title: '🏅 Awwwards Honorable Mention (HM)',
            subtitle: '— Paanz Picks —',
            text: 'Honored to receive an Honorable Mention (HM) from Awwwards for Paanz Picks! Another proud milestone for the Paanz Universe.',
            images: [
                '/myimg/award/awwwards-hm-Shaky-Picks_S.jpg',
                '/myimg/award/winner_Shaky-Picks.jpg'
            ],
            link: 'https://www.awwwards.com/sites/shaky-picks',
            linkText: 'View Awwwards Official Page ↗'
        },
        'csswinner': {
            title: '🏆 CSS Winner Site of the Day',
            subtitle: '— Paanz Gotcha —',
            text: 'Proud to announce that Paanz Gotcha has been awarded Site of the Day by CSS Winner! Another great milestone for the Paanz Universe.',
            images: [
                '/myimg/award/csswinner_SOTD_Shaky-Gotcha_S.jpg',
                '/myimg/award/winner_Shaky-Gotcha.jpg'
            ],
            link: 'https://www.csswinner.com/details/shaky-gotcha/19309',
            linkText: 'View CSS Winner Official Page ↗'
        },
        'cssda_picks': {
            title: '🏅 CSSDA 4 Awards Winner',
            subtitle: '— Paanz Picks —',
            text: 'Thrilled to announce that Paanz Picks has won 4 CSS Design Awards, including Best UI, Best UX, Best Innovation, and Special Kudos!',
            images: [
                '/myimg/award/cssda-special-kudos-Shaky-Picks_S.jpg',
                '/myimg/award/cssda-ui-Shaky-Picks_S.jpg',
                '/myimg/award/cssda-ux-Shaky-Picks_S.jpg',
                '/myimg/award/cssda-inn-Shaky-Picks_S.jpg'
            ],
            link: 'https://www.cssdesignawards.com/sites/shaky-picks/49821',
            linkText: 'View CSSDA Official Page ↗'
        },
        'csswinner_picks': {
            title: '🏆 CSS Winner Site of the Day',
            subtitle: '— Paanz Picks —',
            text: 'Proud to announce that Paanz Picks has been awarded Site of the Day by CSS Winner! Another great milestone for the Paanz Universe.',
            images: [
                '/myimg/award/csswinner_SOTD_Shaky-Picks_S.jpg',
                '/myimg/award/winner_Shaky-Picks.jpg'
            ],
            link: 'https://www.csswinner.com/details/shaky-picks/19378',
            linkText: 'View CSS Winner Official Page ↗'
        },
        'wdawards_picks': {
            title: '🏆 WD Awards WD of the Day (WOTD)',
            subtitle: '— Paanz Picks —',
            text: 'Thrilled to share that Paanz Picks has been named WD of the Day by WD Awards! Another fantastic milestone for the Paanz Universe.',
            images: [
                '/myimg/award/wdawards_WOTD_Shaky-Picks_S.jpg',
                '/myimg/award/winner_Shaky-Picks.jpg'
            ],
            link: 'https://wdawards.com/web/shaky-picks',
            linkText: 'View WD Awards Official Page ↗'
        },
        'cssda_love': {
            title: '🏅 CSSDA 4 Awards Winner',
            subtitle: '— Paanz Love —',
            text: 'Thrilled to announce that Paanz Love has won 4 CSS Design Awards, including Best UI, Best UX, Best Innovation, and Special Kudos!',
            images: [
                '/myimg/award/cssda-special-kudos-Shaky-Love_S.jpg',
                '/myimg/award/cssda-ui-Shaky-Love_S.jpg',
                '/myimg/award/cssda-ux-Shaky-Love_S.jpg',
                '/myimg/award/cssda-inn-Shaky-Love_S.jpg'
            ],
            link: 'https://www.cssdesignawards.com/sites/shaky-love/50077',
            linkText: 'View CSSDA Official Page ↗'
        },
        'csswinner_love': {
            title: '🏆 CSS Winner Site of the Day',
            subtitle: '— Paanz Love —',
            text: 'Proud to announce that Paanz Love has been awarded Site of the Day by CSS Winner! Another great milestone for the Paanz Universe.',
            images: [
                '/myimg/award/csswinner_SOTD_Shaky-Love_S.jpg',
                '/myimg/award/winner_Shaky Love.jpg'
            ],
            link: 'https://www.csswinner.com/details/shaky-love/19417',
            linkText: 'View CSS Winner Official Page ↗'
        },
        'wdawards_love': {
            title: '🏅 WD Awards WD Favourite',
            subtitle: '— Paanz Love —',
            text: 'Thrilled to share that our interactive 3D web experience, Paanz Love, has been selected as WD Favourite by WD Awards! Another fantastic milestone for the Paanz Universe website.',
            images: [
                '/myimg/award/wdawards_favourite_Shaky-Love_S.jpg',
                '/myimg/award/winner_Shaky Love.jpg'
            ],
            link: 'https://wdawards.com/web/shaky-love',
            linkText: 'View WD Awards Official Page ↗'
        },
        'awwwards_love': {
            title: '🏅 Awwwards Honorable Mention (HM)',
            subtitle: '— Paanz Love —',
            text: 'Honored to receive an Honorable Mention (HM) from Awwwards for Paanz Love! A wonderful recognition for creative exploration.',
            images: [
                '/myimg/award/awwwards-hm-Shaky-Love_S.jpg',
                '/myimg/award/winner_Shaky Love.jpg'
            ],
            link: 'https://www.awwwards.com/sites/shaky-love',
            linkText: 'View Awwwards Official Page ↗'
        }
    }
};

// 核心切換函數：三層 Lightbox 渲染
function openAwardsModal({ page = 1, type = null }) {
    initAwardsModalDOM();

    const modal = document.getElementById('news-lightbox');
    const body = document.getElementById('news-body');
    const backBtn = document.getElementById('back-to-awards'); 
    
    if (!modal || !body) return;

    body.innerHTML = '';

    if (page === 1) {
        if (backBtn) backBtn.style.display = 'none'; 
        
        let htmlContent = `
            <div style="text-align: center; margin-bottom: 25px;">
                <h2 style="margin: 0; font-size: clamp(1.2rem, 5vw, 2rem); color: #dfc28c; text-shadow: 0 0 10px rgba(223, 194, 140, 0.3); letter-spacing: 2px;">
                    PAANZ UNIVERSE AWARDS
                </h2>
            </div>
            
            <div class="awards-scroll-area" style="max-width: 700px; margin: 0 auto; text-align: left; padding: 0 10px;">
        `;

        awardsData.projects.forEach(project => {
            htmlContent += `
                <div style="margin-bottom: 30px;">
                    <h3 style="margin: 0 0 16px 0; font-size: clamp(0.95rem, 4vw, 1.3rem); color: #f0f0f0; font-weight: normal; letter-spacing: 1.5px; display: flex; align-items: flex-start; gap: 10px;">
                        <span style="font-size: clamp(1.1rem, 4.5vw, 1.4rem); line-height: 1.3; flex-shrink: 0;">${project.icon}</span>
                        <span style="line-height: 1.4;">${project.title}</span>
                    </h3>
                    <div style="padding-left: clamp(12px, 5vw, 42px); display: flex; flex-direction: column; gap: 14px;">
            `;
            project.awards.forEach(award => {
                let clickHandler = '';
                let cursorStyle = 'cursor: pointer;';
                let hoverEffects = `onmouseover="this.style.opacity=0.7" onmouseout="this.style.opacity=1"`;

                if (award.id === 'astonishing') {
                    clickHandler = '';
                    cursorStyle = 'cursor: default;';
                    hoverEffects = '';
                } else if (award.id === 'awwwards_shaky') {
                    clickHandler = `onclick="window.open('https://www.awwwards.com/sites/shaky', '_blank', 'noopener,noreferrer')"`;
                } else if (award.id === 'awwwards') {
                    clickHandler = `onclick="window.open('https://www.awwwards.com/sites/shaky-gotcha', '_blank', 'noopener,noreferrer')"`;
                } else {
                    clickHandler = `onclick="openAwardsModal({ page: 2, type: '${award.id}' })"`;
                }

                htmlContent += `
                        <div ${clickHandler} 
                            style="color: ${award.color}; font-size: clamp(0.85rem, 3.5vw, 1.2rem); ${cursorStyle} transition: 0.3s; display: flex; align-items: flex-start; gap: 8px; font-weight: bold; line-height: 1.5;" 
                            ${hoverEffects}>
                            <span style="font-size: clamp(1rem, 4vw, 1.2rem); flex-shrink: 0; margin-top: 1px;">${award.icon}</span>
                            <span>
                                ${award.name} 
                                <span style="font-size: 0.85em; opacity: 0.55; font-weight: normal; margin-left: 6px; letter-spacing: 1px;">| ${award.date}</span>
                            </span>
                        </div>
                `;
            });
            htmlContent += `</div></div>`;
        });

        htmlContent += `
            </div> 

            <div class="awards-footer-bar">
                <a href="https://myshaky.com/" target="_blank" rel="noopener noreferrer" class="awards-home-link">
                    🪐 Explore Shaky
                </a>

                <div class="press-ticker-wrapper" onclick="openAwardsModal({ page: 3 })">
                    <div class="press-ticker-box">
                        <div class="press-text-item">FWA Wire</div>
                        <div class="press-text-item">Webdesignclip</div>
                        <div class="press-text-item">Peekpaper Feature</div>
                        <div class="press-text-item">GSAP Showcase</div>
                        <div class="press-text-item">Three.js Resources</div>
                        <div class="press-text-item">Web Curios</div>
                    </div>
                    <span class="press-icon">📰</span>
                </div>
            </div>
        `;

        body.innerHTML = htmlContent;

    } else if (page === 2 && type) {
        const data = awardsData.details[type];
        if (!data) return;
        if (backBtn) backBtn.style.display = 'flex'; 
        let imagesHtml = data.images.map(src => `<img src="${src}">`).join('');
        
        let titleColor = '#00f0ff'; 
        let shadowColor = 'rgba(0,240,255,0.4)';
        
        if (type.includes('fwa')) {
            titleColor = '#ff8fdd';
            shadowColor = 'rgba(255,143,221,0.4)';
        } else if (type.includes('csswinner')) {
            titleColor = '#ff5a5a'; 
            shadowColor = 'rgba(255,90,90,0.4)';
        } else if (type.includes('wdawards')) {
            titleColor = '#00ff88';
            shadowColor = 'rgba(0,255,136,0.4)';
        } else if (type.includes('cssda')) {
            titleColor = '#00f0ff';
            shadowColor = 'rgba(0,240,255,0.4)';
        } else if (type.includes('awwwards')) {
            titleColor = '#ffb703';
            shadowColor = 'rgba(255,183,3,0.4)';
        }

        const subtitleHtml = data.subtitle ? `<h3 style="margin: 8px 0 0 0; font-size: clamp(1rem, 3vw, 1.25rem); color: #fff; font-weight: normal; letter-spacing: 2px;">${data.subtitle}</h3>` : '';

        body.innerHTML = `
            <div style="max-width: 850px; margin: 0 auto; text-align: center;">
                <h2 style="margin-top: 0; font-size: clamp(1.4rem, 4vw, 2rem); letter-spacing: 1.5px; line-height: 1.3; color: ${titleColor}; text-shadow: 0 0 15px ${shadowColor};">${data.title}</h2>
                
                ${subtitleHtml}
                
                <p style="font-size: clamp(0.95rem, 2vw, 1.15rem); line-height: 1.6; margin-top: 25px; color: #ddd; letter-spacing: 0.5px;">${data.text}</p>
            </div>
            <div class="news-gallery">
                ${imagesHtml}
            </div>
            <div class="news-link-wrapper">
                <a href="${data.link}" target="_blank" rel="noopener noreferrer" class="news-official-link">${data.linkText}</a>
            </div>
        `;

    } else if (page === 3) {
        if (backBtn) backBtn.style.display = 'flex';
        
        let pressHtml = `
            <div style="text-align: center; margin-bottom: 25px;">
                <h2 style="margin: 0; font-size: clamp(1.2rem, 5vw, 1.8rem); color: #dfc28c; letter-spacing: 2px;">
                    📰 FEATURED & PRESS
                </h2>
            </div>
            
            <div class="awards-scroll-area" style="max-width: 650px; margin: 0 auto; display: flex; flex-direction: column; gap: 14px; padding: 0 10px;">
        `;

        awardsData.pressList.forEach((item) => {
            pressHtml += `
                <a href="${item.link}" target="_blank" rel="noopener noreferrer" 
                   class="press-item-card"
                   data-img="${item.previewImg}"
                   style="display: flex; justify-content: space-between; align-items: center; background: rgba(255,255,255,0.05); padding: 12px 14px; border-radius: 10px; color: #fff; text-decoration: none; border: 1px solid rgba(255,255,255,0.1); transition: all 0.3s; position: relative; z-index: 2;">
                    <span style="font-size: clamp(0.78rem, 2.8vw, 1rem); font-weight: bold; letter-spacing: 0px; line-height: 1.35;">${item.title}</span>
                    <span style="color: #dfc28c; font-size: clamp(0.75rem, 2.4vw, 0.85rem); flex-shrink: 0; padding-left: 8px; white-space: nowrap;">${item.date} ↗</span>
                </a>
            `;
        });

        pressHtml += `</div>`;
        body.innerHTML = pressHtml;

        // ✨ 綁定「獨立殘影生成器」：進入時立即定位並升起，離開時重力墜落
        setTimeout(() => {
            const cards = document.querySelectorAll('.press-item-card');
            const windowCenterX = window.innerWidth / 2;

            function calcPreviewPos(e, card, boxHeight) {
                const mouseX = e.clientX;
                const cardRect = card.getBoundingClientRect();
                const boxWidth = 150;
                const posX = (mouseX < windowCenterX) ? (mouseX + 25) : (mouseX - boxWidth - 25);
                let posY = cardRect.top - boxHeight - 15;
                if (posY < 10) posY = 10;
                return { posX, posY };
            }

            cards.forEach(card => {
                let currentPreview = null;

                card.addEventListener('mouseenter', (e) => {
                    const imgSrc = card.getAttribute('data-img');
                    if (!imgSrc) return;

                    currentPreview = document.createElement('div');
                    currentPreview.className = 'press-float-preview-instance';

                    const { posX, posY } = calcPreviewPos(e, card, 105);

                    currentPreview.style.cssText = `
                        position: fixed; left: ${posX}px; top: ${posY}px;
                        pointer-events: none; opacity: 0; 
                        transform: translateY(60px); z-index: 2147483647; 
                        border-radius: 6px; overflow: hidden; 
                        box-shadow: 0 10px 30px rgba(0,0,0,0.9); 
                        border: 1px solid rgba(255,255,255,0.2); 
                        width: 150px; height: auto; background: #111;
                    `;
                    
                    const img = document.createElement('img');
                    img.src = imgSrc;
                    img.style.cssText = 'width: 100%; height: auto; display: block;';
                    currentPreview.appendChild(img);
                    
                    document.body.appendChild(currentPreview);
                    void currentPreview.offsetWidth;
                    
                    currentPreview.style.transition = 'opacity 0.4s cubic-bezier(0.2, 0.8, 0.2, 1), transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1)';
                    currentPreview.style.opacity = '1';
                    currentPreview.style.transform = 'translateY(0)';
                    
                    card.style.background = 'rgba(255,255,255,0.12)';
                    card.style.borderColor = '#dfc28c';
                });

                card.addEventListener('mousemove', (e) => {
                    if (!currentPreview) return;
                    const boxHeight = currentPreview.offsetHeight || 105;
                    const { posX, posY } = calcPreviewPos(e, card, boxHeight);
                    currentPreview.style.left = posX + 'px';
                    currentPreview.style.top = posY + 'px';
                });

                card.addEventListener('mouseleave', () => {
                    card.style.background = 'rgba(255,255,255,0.05)';
                    card.style.borderColor = 'rgba(255,255,255,0.1)';

                    if (currentPreview) {
                        const previewToAnimate = currentPreview;
                        currentPreview = null;

                        previewToAnimate.style.transition = 'opacity 0.5s ease-in, transform 0.5s ease-in';
                        previewToAnimate.style.opacity = '0';
                        previewToAnimate.style.transform = 'translateY(200px)'; 

                        setTimeout(() => {
                            if (previewToAnimate.parentNode) {
                                previewToAnimate.parentNode.removeChild(previewToAnimate);
                            }
                        }, 500);
                    }
                });
            });
        }, 50);
    }

    modal.classList.remove('hidden');

    const uiContainer = document.getElementById('ui-container');
    if (uiContainer) uiContainer.classList.add('no-pointer-events');
    const footer = document.querySelector('footer');
    if (footer) footer.classList.add('no-pointer-events');
    const canvas = document.getElementById('love-opening-canvas') || document.querySelector('canvas');
    if (canvas) canvas.classList.add('no-pointer-events');
}

function closeNews() {
    const modal = document.getElementById('news-lightbox');
    const body = document.getElementById('news-body');
    const backBtn = document.getElementById('back-to-awards');

    if (modal) modal.classList.add('hidden');
    if (body) body.innerHTML = ''; 
    if (backBtn) backBtn.style.display = 'none'; 

    const uiContainer = document.getElementById('ui-container');
    if (uiContainer) uiContainer.classList.remove('no-pointer-events');
    const footer = document.querySelector('footer');
    if (footer) footer.classList.remove('no-pointer-events');
    const canvas = document.getElementById('love-opening-canvas') || document.querySelector('canvas');
    if (canvas) canvas.classList.remove('no-pointer-events');
}