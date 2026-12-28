document.addEventListener("DOMContentLoaded", function() {
    // 載入共通的選單 HTML
    fetch('menu_game.html')
        .then(response => response.text())
        .then(data => {
            // 將選單塞入目前頁面的 header 中
            document.querySelector('header').innerHTML = data;

            // 取得剛載入的 DOM 元素
            var menu = document.getElementById('menu');
            var menuIcon = document.getElementById('menu-icon');
            var menuContainer = document.querySelector('.menu-container');

            // 1. 漢堡選單的開關邏輯
            if (menuIcon) {
                menuIcon.addEventListener('click', function() {
                    if (menu.style.display === 'block') {
                        menu.style.display = 'none';
                        menuIcon.classList.remove('change');
                    } else {
                        menu.style.display = 'block';
                        menuIcon.classList.add('change');
                    }
                });
            }

            // 2. 點擊空白處自動收起選單
            document.addEventListener('click', function(event) {
                const isClickInsideModal = event.target.closest('#sys-legal-modal') || event.target.closest('.awards-modal-overlay');
                
                if (menuContainer && !menuContainer.contains(event.target) && !isClickInsideModal && menu.style.display === 'block') {
                    menu.style.display = 'none';
                    menuIcon.classList.remove('change');
                }
            });

            // 3. 點擊 LEGAL (通用 ID: legal-btn) 自動收起漢堡選單
            const legalBtn = document.getElementById('legal-btn');
            if (legalBtn) {
                legalBtn.addEventListener('click', function() {
                    if (menu && menu.style.display === 'block') {
                        menu.style.display = 'none';
                        if (menuIcon) menuIcon.classList.remove('change');
                    }
                });
            }

            // ==========================================
            // ✨ 4. Awards 獎項點擊控制 (直達全站統一總榜單)
            // ==========================================
            const awardBtn = document.getElementById('openAwardsMenu');
            if (awardBtn) {
                awardBtn.style.cursor = 'pointer';
                awardBtn.addEventListener('click', function(e) {
                    e.preventDefault();
                    
                    if (typeof openAwardsModal === 'function') {
                        openAwardsModal({ page: 1 });
                    } else {
                        console.warn('award-modal.js 尚未載入完成');
                    }
                    
                    // 自動收起漢堡選單
                    if (menu && menu.style.display === 'block') {
                        menu.style.display = 'none';
                        if (menuIcon) menuIcon.classList.remove('change');
                    }
                });
            }

        })
        .catch(error => console.error('Error loading menu:', error));
});

// ==========================================================================
// 🌟 蹺蹺板同步：NAV 隱藏時漢堡淡入，NAV 出現時漢堡淡出
// ==========================================================================
(function setupNavHamburgerSync() {
    let lastScroll = 0;

    function handleScrollState(currentScroll) {
        if (window.innerWidth < 769) return;

        const menuContainer = document.querySelector('.menu-container');
        if (!menuContainer) return;

        // 1. 在頂端 (<= 30px) 或「往上滾動」時 ➔ NAV 出現，漢堡移除 active
        if (currentScroll <= 30 || currentScroll < lastScroll) {
            menuContainer.classList.remove('nav-is-active');
        } 
        // 2. 離開頂端 (> 60px) 且「往下滾動」時 ➔ NAV 隱藏，漢堡加上 active 保持顯示
        else if (currentScroll > 60 && currentScroll > lastScroll) {
            menuContainer.classList.add('nav-is-active');
        }

        lastScroll = currentScroll <= 0 ? 0 : currentScroll;
    }

    // 一般頁面滾動
    window.addEventListener('scroll', () => {
        const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
        handleScrollState(scrollY);
    }, { passive: true });

    // Roadmap 內部軌道滾動
    document.addEventListener('DOMContentLoaded', () => {
        const rack = document.getElementById('roadmapScrollRack');
        if (rack) {
            rack.addEventListener('scroll', () => {
                handleScrollState(rack.scrollTop);
            }, { passive: true });
        }
    });
})();