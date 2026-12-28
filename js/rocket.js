const rocketImage = document.getElementById('rocketImage');
const personImage = document.getElementById('personImage');
const videoElement = document.createElement('video');
const failureMessage = document.createElement('div');

let clickCount = 0;
let lastClickTime = Date.now();
const totalClicks = 50;
const initialBottomPercentage = 0; // 初始位置是 0%
const personImages = [
    'myimg/rocket/human1.png',
    'myimg/rocket/human2.png',
    'myimg/rocket/human3.png',
    'myimg/rocket/human4.png',
    'myimg/rocket/human5.png',
    'myimg/rocket/human6.png',
    'myimg/rocket/human7.png',
    'myimg/rocket/human8.png'
];
const rocketImages = [
    'myimg/rocket/rocket1.png',
    'myimg/rocket/rocket2.png',
    'myimg/rocket/rocket3.png'
];
let currentPersonImageIndex = 0;
let currentRocketImageIndex = 0;
let isVideoPlaying = false; // 標記視頻是否正在播放
let isGameOver = false; // 標記遊戲是否結束

// 創建並設置視頻元素
videoElement.style.position = 'fixed';
videoElement.style.top = 0;
videoElement.style.left = 0;
videoElement.style.width = '100vw';
videoElement.style.height = '100vh';
videoElement.style.objectFit = 'cover'; // 確保影片滿版顯示
videoElement.style.display = 'none';
videoElement.autoplay = true;
videoElement.muted = true;
videoElement.loop = false; // 不循環播放

// 創建並設置失敗信息元素
failureMessage.id = 'failureMessage';
failureMessage.innerHTML = `
    <h1>Lose</h1>
    <button id="restartButton">Restart</button>
`;

// 將視頻元素和失敗信息添加到body
document.body.appendChild(videoElement);
document.body.appendChild(failureMessage);

const restartButton = document.getElementById('restartButton');
restartButton.addEventListener('click', () => {
    location.reload(); // 重新整理頁面，恢復到初始值
});

videoElement.addEventListener('ended', () => {
    location.reload(); // 重新整理頁面，恢復到初始值
});

personImage.addEventListener('click', () => {
    if (isVideoPlaying || isGameOver) return; // 如果視頻正在播放或遊戲結束，則忽略點擊

    clickCount++;
    lastClickTime = Date.now(); // 更新最後點擊時間

    // 更新火箭的位置
    if (clickCount >= 0 && clickCount <= totalClicks) {
        const newBottom = (clickCount / totalClicks) * (350 - initialBottomPercentage) + initialBottomPercentage;
        rocketImage.style.bottom = `${newBottom}%`;

        // 如果火箭到達最上面，顯示視頻
        if (clickCount === totalClicks) {
            if (window.innerWidth < 768) {
                videoElement.src = 'myimg/rocket/bg.mp4';
            } else {
                videoElement.src = 'myimg/rocket/bg.mp4';
            }
            videoElement.style.display = 'block';
            videoElement.play();
            isVideoPlaying = true;
        }
    }

    // 更新火箭圖片
    currentRocketImageIndex = (currentRocketImageIndex + 1) % rocketImages.length;
    rocketImage.src = rocketImages[currentRocketImageIndex];

    // 更新人形圖片
    currentPersonImageIndex = (currentPersonImageIndex + 1) % personImages.length;
    personImage.src = personImages[currentPersonImageIndex];
    console.log('Current image:', personImage.src);  // 添加日誌
});

function checkFall() {
    const now = Date.now();
    if (now - lastClickTime > 1000 && !isGameOver && !isVideoPlaying) { // 如果超過1秒沒有點擊且遊戲未結束和視頻未播放
        // 火箭掉落
        let currentBottom = parseFloat(rocketImage.style.bottom);
        if (currentBottom > initialBottomPercentage) { // 防止火箭掉落到初始位置以下
            rocketImage.style.bottom = `${currentBottom - 1}%`;
            // 更新 clickCount 以反映火箭掉落的位置
            clickCount = Math.floor((currentBottom - 1 - initialBottomPercentage) * totalClicks / (350 - initialBottomPercentage));
        } else if (currentBottom <= initialBottomPercentage) {
            // 火箭掉落到起始點，顯示失敗信息
            failureMessage.style.display = 'block';
            isGameOver = true; // 標記遊戲結束
        }
    }
}

function resetGame() {
    // 重置遊戲變數
    clickCount = 0;
    lastClickTime = Date.now();
    currentPersonImageIndex = 0;
    currentRocketImageIndex = 0;
    isVideoPlaying = false;
    isGameOver = false; // 重置遊戲結束標記

    // 重置火箭和人物圖片
    rocketImage.style.bottom = `${initialBottomPercentage}%`;
    rocketImage.src = rocketImages[0];
    personImage.src = personImages[0];

    // 隱藏視頻和失敗信息
    videoElement.style.display = 'none';
    failureMessage.style.display = 'none';
}

// 定時檢查火箭是否應該掉落
setInterval(checkFall, 100);
