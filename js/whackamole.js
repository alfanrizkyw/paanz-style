document.addEventListener('DOMContentLoaded', function() {
    const holes = document.querySelectorAll('.hole');
    const scoreBoard = document.createElement('h2');
    const timerDisplay = document.getElementById('timer');
    const startButton = document.getElementById('startButton');
    const stopText = document.createElement('h1');
    let confetti; // 定义 confetti 变量用于控制纸花效果
    let confettiTimeout; // 定义 confettiTimeout 变量用于清除纸花效果的定时器

    let lastHole;
    let timeUp = false;
    let score = 0;
    let timeLeft = 30; // 游戏时间
    let gameInProgress = false; // 游戏进行中标志

    scoreBoard.textContent = 'score: 0';
    // document.body.insertBefore(scoreBoard, timerDisplay);
    document.getElementById("myboard").appendChild(scoreBoard);


    stopText.textContent = 'game over';
    stopText.classList.add('stop-text');
    stopText.style.visibility = 'hidden'; // 初始设置为不可见
    document.body.appendChild(stopText);

    function randomTime(min, max) {
        const time = Math.round(Math.random() * (max - min) + min);
        return Math.round(time * 1.5); // 将时间延长为现在的1.5倍
    }

    function randomHole(holes) {
        const idx = Math.floor(Math.random() * holes.length);
        const hole = holes[idx];
        if (hole === lastHole) {
            return randomHole(holes);
        }
        lastHole = hole;
        return hole;
    }

    function peep() {
        if (!timeUp && gameInProgress) { // 只有当游戏进行中才会出现地鼠
            const time = randomTime(200, 1000);
            const hole = randomHole(holes);
            const mole = document.createElement('img');
            hiternum = getRandomInt(71); // 每次地鼠出现时生成新的乱数
            mole.src = 'myimg/whackamole/' + hiternum + '.gif'; // 修改为乱数.gif
            mole.classList.add('mole');
            mole.dataset.hit = false; // 重置点击状态
            hole.appendChild(mole);
            setTimeout(() => {
                hole.removeChild(mole);
                if (!timeUp && gameInProgress) peep();
            }, time);
        }
    }

    function startGame() {
        if (gameInProgress) return; // 防止重复点击开始按钮
        gameInProgress = true;
        scoreBoard.textContent = 'score: 0';
        timerDisplay.textContent = `Time left: ${timeLeft}`;
        timeUp = false;
        score = 0;
        timeLeft = 30; // 重置倒计时

        stopText.style.visibility = 'hidden';

        clearConfetti(); // 清除纸花效果

        peep(); // 开始出现地鼠
        const countdown = setInterval(() => {
            timeLeft--;
            timerDisplay.textContent = `Time left: ${timeLeft}`;
            // 在游戏结束时调用的逻辑
if (timeLeft === 0) {
    clearInterval(countdown);
    timeUp = true;
    gameInProgress = false; // 游戏结束

    let feedbackText = '';
    if (score >= 0 && score <= 50) {
        feedbackText = 'Nice try';
    } else if (score >= 60 && score <= 150) {
        feedbackText = 'A-OK';
    } else if (score >= 160 && score <= 190) {
        feedbackText = 'Cool';
    } else if (score >= 200 && score <= 240) {
        feedbackText = 'Bravo';
    } else if (score >= 250) {
        feedbackText = 'Amazing';
        startConfetti();
    }

    
    // 创建或获取带圆角的蓝色背景和文本元素和黑背景
    let overlay = document.getElementById('countdown-overlay');
    let background = document.getElementById('endgame-background');
    let textElement = document.getElementById('endgame-text');
    if (!background) {
        background = document.createElement('div');
        background.id = 'endgame-background';
        background.style.width = '300px';
        background.style.height = '200px';
        background.style.backgroundColor = 'rgba(0, 241, 255, 0.7)'; // 半透明蓝色
        background.style.borderRadius = '10px';
        background.style.position = 'absolute';
        background.style.top = '50%';
        background.style.left = '50%';
        background.style.transform = 'translate(-50%, -50%)';
        background.style.zIndex = '10';
        background.style.display = 'none'; // 初始隐藏
        document.body.appendChild(background);
    }

    if (!textElement) {
        textElement = document.createElement('div');
        textElement.id = 'endgame-text';
        textElement.style.color = 'white';
        textElement.style.fontSize = '50px';
        textElement.style.position = 'absolute';
        textElement.style.top = '50%';
        textElement.style.left = '50%';
        textElement.style.transform = 'translate(-50%, -50%)';
        textElement.style.zIndex = '11';
        textElement.style.display = 'none'; // 初始隐藏
        document.body.appendChild(textElement);
    }

    // 背景黑透明
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'countdown-overlay';
        
        // 設定 CSS 樣式
        overlay.style.position = 'absolute';
        overlay.style.top = '0';
        overlay.style.left = '0';
        overlay.style.right = '0';
        overlay.style.bottom = '0';
        // 這裡 display 設為 flex 是為了讓內部的元素居中（如果將 blue box 放入 overlay 內部）
        // 但根據您的原始代碼結構，我們只是用它來當全螢幕背景，所以主要作用是遮擋
        overlay.style.display = 'none'; 
        overlay.style.alignItems = 'center';
        overlay.style.justifyContent = 'center';
        overlay.style.backgroundColor = 'rgba(0, 0, 0, 0.5)'; // 黑色半透明
        overlay.style.zIndex = '1'; // 層級 1
        
        document.body.appendChild(overlay);
    }

    // 设置文本内容并显示背景和文本
    overlay.style.display = 'flex'; // 顯示遮罩
    textElement.textContent = feedbackText;
    background.style.display = 'block';
    textElement.style.display = 'block';
    
    // --- 新增：點擊任意處重置 ---
    // 因為 background 和 text 在 overlay 之上，所以這三個都要綁定點擊事件
    // 這樣不管點到黑底、藍框還是文字，都會觸發 resetGame
    overlay.onclick = resetGame;
    background.onclick = resetGame;
    textElement.onclick = resetGame;

    // 重置功能：隱藏所有相關元素
    function resetGame() {
        const overlay = document.getElementById('countdown-overlay');
        const bg = document.getElementById('endgame-background');
        const txt = document.getElementById('endgame-text');

        if(overlay) overlay.style.display = 'none';
        if(bg) bg.style.display = 'none';
        if(txt) txt.style.display = 'none';
    }


    // 清除所有地鼠
    holes.forEach(hole => {
        if (hole.firstChild) {
            hole.removeChild(hole.firstChild);
        }
    });
}
}, 1000);


// 在游戏重新开始时隐藏背景和文本
function startGame() {
    // 其他游戏开始的初始化代码
    let background = document.getElementById('endgame-background');
    let textElement = document.getElementById('endgame-text');
    
    if (background) {
        background.style.display = 'none';
    }
    if (textElement) {
        textElement.style.display = 'none';
    }
    // 继续其他的游戏开始逻辑
}

// 绑定start按钮的点击事件
document.getElementById('startButton').addEventListener('click', startGame);

    }

    function getRandomInt(max) {
        return Math.floor(Math.random() * max);
    }

    function bonk(e) {
        if (!e.isTrusted) return; // 防止作弊
        const mole = e.target;
    
        // 檢查這張圖片是否已經被點擊過
        if (mole.dataset.hit === "true") return;
    
        // 標記這張圖片已經被點擊過
        mole.dataset.hit = "true";
    
        // 更新分數
        score += 10; // 每按到一次地鼠得分10分
        scoreBoard.textContent = `score: ${score}`; // 更新分數顯示
    
        // 更換被點擊的地鼠圖片為相同的亂數後的-ok.png
        mole.src = 'myimg/whackamole/' + hiternum + '-ok.png';
    
        // 放大被點擊的地鼠圖片至160%
        mole.style.transform = 'scale(1.6)';
    
        // 播放音效
        const audio = new Audio('myimg/whackamole/ok-111.mp3');
        audio.play();
    }
    

    holes.forEach(hole => hole.addEventListener('click', function(e) {
        if (e.target.classList.contains('mole')) {
            bonk.call(e.target, e);
        }
    }));

    // 当开始按钮被点击时开始游戏
    startButton.addEventListener('click', startGame);

    // 清除纸花效果
    function clearConfetti() {
        if (confetti) {
            confetti.clear();
            confetti = null;
        }
        if (confettiTimeout) {
            clearTimeout(confettiTimeout);
            confettiTimeout = null;
        }
    }
});

// 撒纸花效果
function startConfetti() {
    const confettiSettings = { target: 'confetti-canvas' };
    confetti = new ConfettiGenerator(confettiSettings);
    confetti.render();
    
    // 设置定时器在5秒后停止纸花效果
    confettiTimeout = setTimeout(() => {
        if (confetti) {
            confetti.clear();
            confetti = null;
        }
    }, 5000);
}

// 在DOM加载后，为得分和时间文字设置随机背景图片
document.addEventListener("DOMContentLoaded", function() {
    const images = ["image1.png", "image2.png", "image3.png"]; // 这里放置你的随机图片名称
    const scoreElement = document.getElementById("score");
    const timerElement = document.getElementById("timer");

    function getRandomImage() {
        const randomIndex = Math.floor(Math.random() * images.length);
        return "myimg/whackamole/" + images[randomIndex];
    }

    scoreElement.style.backgroundImage = `url(${getRandomImage()})`;
    timerElement.style.backgroundImage = `url(${getRandomImage()})`;
});
