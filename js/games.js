document.addEventListener('DOMContentLoaded', () => {
    const container = document.querySelector('.carousel-container');
    const items = document.querySelectorAll('.carousel-item');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    
    if (!container || items.length === 0) return;

    items.forEach(item => item.setAttribute('target', '_blank'));

    let selectedIndex = 0; 
    const totalItems = items.length;
    let autoPlayTimer; // ✨ 新增：宣告自動輪播計時器變數

    // ✨ 新增：啟動自動輪播的函數
    function startAutoPlay() {
        stopAutoPlay(); // 先清除舊的計時器，避免重複觸發導致加速
        autoPlayTimer = setInterval(() => {
            selectedIndex++; // selectedIndex++ 代表由右邊往左邊滑動
            updateCarousel();
        }, 2000); // ✨ 2000 毫秒 = 2秒換一張
    }

    // ✨ 新增：停止自動輪播的函數
    function stopAutoPlay() {
        clearInterval(autoPlayTimer);
    }

    // 核心排版：無限輪播 + 圖片透明度暗化 (保留最高畫質)
    function updateCarousel() {
        items.forEach((item, index) => {
            let normalizedCurrent = ((selectedIndex % totalItems) + totalItems) % totalItems;
            let offset = index - normalizedCurrent;

            if (offset > Math.floor(totalItems / 2)) offset -= totalItems;
            else if (offset < -Math.floor(totalItems / 2)) offset += totalItems;

            let zIndex = 100 - Math.abs(offset);
            let transform = '';
            // 利用內部圖片的透明度透出黑色背景
            let imgOpacity = 1; 

            if (offset === 0) {
                // 正中央 C位
                transform = `translateX(0px) translateZ(150px) rotateY(0deg)`;
                item.classList.add('active');
                imgOpacity = 1; 
            } else {
                const direction = Math.sign(offset);
                const absOffset = Math.abs(offset);

                // 越遠的圖片越透明，透出黑底就會變暗
                imgOpacity = Math.max(0.3, 1 - absOffset * 0.25);

                let xPos = offset * 35 + (direction * 100);
                let zPos = -absOffset * 50; 
                let yRot = direction * -60; 

                transform = `translateX(${xPos}px) translateZ(${zPos}px) rotateY(${yRot}deg)`;
                item.classList.remove('active');

                if (window.innerWidth < 767) {
                    xPos = offset * 25 + (direction * 65);
                    transform = `translateX(${xPos}px) translateZ(${zPos}px) rotateY(${yRot}deg)`;
                }
            }

            item.style.zIndex = zIndex;
            item.style.transform = transform;
            item.style.opacity = 1; 

            const img = item.querySelector('img');
            if (img) img.style.opacity = imgOpacity; 
        });
    }

    // --- 滑鼠與觸控拖曳邏輯 ---
    let isDragging = false;
    let startX = 0;
    let dragDelta = 0;

    function dragStart(e) {
        if (e.type === 'mousedown') e.preventDefault(); 
        isDragging = true;
        dragDelta = 0;
        startX = e.type.includes('mouse') ? e.pageX : e.touches[0].pageX;
        container.style.cursor = 'grabbing';
        
        stopAutoPlay(); // ✨ 使用者開始拖曳時，暫停自動輪播
    }

    function dragMove(e) {
        if (!isDragging) return;
        const currentX = e.type.includes('mouse') ? e.pageX : e.touches[0].pageX;
        dragDelta = currentX - startX;
    }

    function dragEnd() {
        if (!isDragging) return;
        isDragging = false;
        container.style.cursor = 'grab';

        if (dragDelta < -40) selectedIndex++; 
        else if (dragDelta > 40) selectedIndex--; 
        
        updateCarousel();
        startAutoPlay(); // ✨ 拖曳結束後，恢復自動輪播
    }

    container.addEventListener('mousedown', dragStart);
    window.addEventListener('mousemove', dragMove);
    window.addEventListener('mouseup', dragEnd);
    window.addEventListener('mouseleave', dragEnd); 

    container.addEventListener('touchstart', dragStart, { passive: false });
    window.addEventListener('touchmove', dragMove, { passive: true });
    window.addEventListener('touchend', dragEnd);

    // ✨ 新增互動防護：滑鼠停留在輪播區域時暫停，離開時恢復，方便使用者瀏覽跟點擊
    container.addEventListener('mouseenter', stopAutoPlay);
    container.addEventListener('mouseleave', () => {
        if (!isDragging) startAutoPlay();
    });

    // --- 卡片點擊互動 ---
    items.forEach(item => {
        item.addEventListener('click', (e) => {
            if (Math.abs(dragDelta) > 10) {
                e.preventDefault();
            } else if (!item.classList.contains('active')) {
                e.preventDefault();
                let normalizedCurrent = ((selectedIndex % totalItems) + totalItems) % totalItems;
                let targetIndex = Array.from(items).indexOf(item);
                let offset = targetIndex - normalizedCurrent;
                
                if (offset > Math.floor(totalItems / 2)) offset -= totalItems;
                else if (offset < -Math.floor(totalItems / 2)) offset += totalItems;

                selectedIndex += offset;
                updateCarousel();
                startAutoPlay(); // ✨ 點擊旁邊卡片後，重新開始倒數 2 秒
            }
        });
        const img = item.querySelector('img');
        if (img) img.ondragstart = () => false;
    });

    nextBtn.addEventListener('click', () => {
        selectedIndex++;
        updateCarousel();
        startAutoPlay(); // ✨ 點擊按鈕後重置計時器
    });

    prevBtn.addEventListener('click', () => {
        selectedIndex--;
        updateCarousel();
        startAutoPlay(); // ✨ 點擊按鈕後重置計時器
    });

    updateCarousel();
    startAutoPlay(); // ✨ 網頁載入完成後，立刻啟動自動輪播
    window.addEventListener('resize', updateCarousel);
});