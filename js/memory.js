document.addEventListener('DOMContentLoaded', () => {
    const cardsArray = [
        { src: 'myimg/memory/image1.png', name: 'image1' },
        { src: 'myimg/memory/image2.png', name: 'image2' },
        { src: 'myimg/memory/image3.png', name: 'image3' },
        { src: 'myimg/memory/image4.png', name: 'image4' },
        { src: 'myimg/memory/image5.png', name: 'image5' },
        { src: 'myimg/memory/image6.png', name: 'image6' },
        { src: 'myimg/memory/image7.png', name: 'image7' },
        { src: 'myimg/memory/image8.png', name: 'image8' },
        { src: 'myimg/memory/image9.png', name: 'image9' },
        { src: 'myimg/memory/image10.png', name: 'image10' },
        { src: 'myimg/memory/image11.png', name: 'image11' },
        { src: 'myimg/memory/image12.png', name: 'image12' },
        { src: 'myimg/memory/image13.png', name: 'image13' },
        { src: 'myimg/memory/image14.png', name: 'image14' },
        { src: 'myimg/memory/image15.png', name: 'image15' },
        { src: 'myimg/memory/image16.png', name: 'image16' },
    ];

    const gameBoard = document.getElementById('game-board');
    const startButton = document.getElementById('start-button');
    const scoreDisplay = document.getElementById('score');
    const timerDisplay = document.getElementById('timer');
    const messageDisplay = document.getElementById('message');
    const initialHTML = gameBoard.innerHTML; // 保存初始HTML內容
    let firstCard = null;
    let secondCard = null;
    let lockBoard = false;
    let score = 0;
    let timeLeft = 30;
    let timer;
    let gameStarted = false;
    let matchedPairs = 0; // 追蹤匹配的對數

    function shuffle(array) {
        array.sort(() => 0.5 - Math.random());
    }

    function createCard(card) {
        const cardElement = document.createElement('div');
        cardElement.classList.add('card');
        cardElement.dataset.name = card.name;

        const frontFace = document.createElement('img');
        frontFace.src = card.src;

        cardElement.appendChild(frontFace);
        cardElement.addEventListener('click', flipCard);

        return cardElement;
    }

    function flipCard() {
        if (lockBoard || this.classList.contains('flipped')) return;
        if (this === firstCard) return;
    
        this.classList.add('flipped');
    
        if (!firstCard) {
            firstCard = this;
            return;
        }
    
        secondCard = this;
        checkForMatch();
    }

    function checkForMatch() {
        let isMatch = firstCard.dataset.name === secondCard.dataset.name;
        showMessage(isMatch ? 'O' : 'X');
        playSound(isMatch ? 'O' : 'X');
        isMatch ? disableCards() : unflipCards();
    }
    
    function showMessage(message) {
        messageDisplay.textContent = message;
        setTimeout(() => {
            messageDisplay.textContent = '';
        }, 1000);
    }
    
    function playSound(result) {
        let audio = new Audio(result === 'O' ? 'myimg/memory/bell.mp3' : 'myimg/memory/din-ding.mp3');
        audio.play();
    }
    

    function disableCards() {
        firstCard.removeEventListener('click', flipCard);
        secondCard.removeEventListener('click', flipCard);

        firstCard.classList.add('matched');
        secondCard.classList.add('matched');

        score += 10;
        scoreDisplay.textContent = `score: ${score}`;
        matchedPairs++;

        resetBoard();

        // If all pairs are matched and time is not up, end the game
        if (matchedPairs === 8 && timeLeft > 0) { // 16張牌即8對
            clearInterval(timer);
            displayResult(true);
        }
    }

    function unflipCards() {
        lockBoard = true;
        setTimeout(() => {
            firstCard.classList.remove('flipped');
            secondCard.classList.remove('flipped');
            resetBoard();
        }, 1000);
    }

    function resetBoard() {
        [firstCard, secondCard, lockBoard] = [null, null, false];
    }

    function countdown(callback) {
        const countdownOverlay = document.createElement('div');
        countdownOverlay.classList.add('countdown-overlay');
        const countdownDisplay = document.createElement('div');
        countdownDisplay.classList.add('countdown');
        countdownOverlay.appendChild(countdownDisplay);
        document.body.appendChild(countdownOverlay);

        let countdown = 3;
        countdownDisplay.textContent = countdown;

        const countdownTimer = setInterval(() => {
            countdown--;
            if (countdown > 0) {
                countdownDisplay.textContent = countdown;
            } else {
                clearInterval(countdownTimer);
                countdownDisplay.textContent = 'start';
                setTimeout(() => {
                    countdownOverlay.style.display = 'none';
                    callback();
                }, 1000);
            }
        }, 1000);
    }

    function displayResult(allMatched) {
        const countdownOverlay = document.querySelector('.countdown-overlay');
        countdownOverlay.style.display = 'flex';
        const countdownDisplay = document.querySelector('.countdown');
    
        let feedbackText = '';
        if (score >= 0 && score <= 10) {
            feedbackText = 'Nice try';
        } else if (score >= 20 && score <= 30) {
            feedbackText = 'A-OK';
        } else if (score >= 40 && score <= 50) {
            feedbackText = 'Cool';
        } else if (score >= 60 && score <= 70) {
            feedbackText = 'Bravo';
        } else if (score >= 80) {
            feedbackText = 'Amazing';
        }
    
        countdownDisplay.textContent = feedbackText;

        // 如果所有配對的卡片都匹配完成，觸發紙花特效
        if (allMatched) {
            confetti({
                particleCount: 200,
                spread: 100,
                origin: { y: 0.8 }
            });
        }
    
        // Add event listener to reset game on click anywhere
        countdownOverlay.addEventListener('click', () => {
            // Reset the game
            resetGame();
    
            // Reload the page
            location.reload();
        });
    }
    

    function startGame() {
        if (gameStarted) return;
        gameStarted = true;

        gameBoard.innerHTML = '';
        const selectedCards = [];
        while (selectedCards.length < 16) {
            const randomIndex = Math.floor(Math.random() * (cardsArray.length / 2));
            const card = cardsArray[randomIndex];
            if (!selectedCards.includes(card)) {
                selectedCards.push(card, card);
            }
        }
        shuffle(selectedCards);
        selectedCards.forEach(card => {
            const cardElement = createCard(card);
            gameBoard.appendChild(cardElement
            );
            cardElement.classList.add('flipped');
        });

        // 隱藏開始遊戲按鈕
        startButton.style.display = 'none';

        countdown(() => {
            const allCards = document.querySelectorAll('.card');
            allCards.forEach(card => card.classList.remove('flipped'));

            score = 0;
            scoreDisplay.textContent = 'score: 0';
            timeLeft = 30;
            timerDisplay.textContent = `Time left: ${timeLeft}`;
            clearInterval(timer);
            timer = setInterval(() => {
                timeLeft--;
                timerDisplay.textContent = `Time left: ${timeLeft}`;
                if (timeLeft === 0) {
                    clearInterval(timer);
                    displayResult(matchedPairs === 8);
                    gameStarted = false;  // 重置遊戲狀態
                }
            }, 1000);
        });
    }

    function resetGame() {
        gameBoard.innerHTML = initialHTML; // 恢復到初始HTML內容

        // 重置變數
        [firstCard, secondCard, lockBoard] = [null, null, false];
        score = 0;
        matchedPairs = 0; // 重置匹配對數
        scoreDisplay.textContent = 'score: 0';
        timeLeft = 30;
        timerDisplay.textContent = `時間: ${timeLeft}`;

        // 停止計時器
        clearInterval(timer);

        // 顯示開始遊戲按鈕
        startButton.style.display = 'block';
        startButton.disabled = false;
        startButton.textContent = 'start'; // 將按鈕文字設置為初始值

        // 重置遊戲狀態
        gameStarted = false;

        // 檢查並刪除結果的文字
        const countdownDisplay = document.querySelector('.countdown');
        countdownDisplay.textContent = '';
    }

    // 當重新整理頁面時，將按鈕文字設置為初始值
    startButton.textContent = 'start';

    startButton.addEventListener('click', () => {
        if (gameStarted) {
            resetGame();
        } else {
            startGame();
        }
    });
});

// 新增的 JavaScript 代碼
window.addEventListener('DOMContentLoaded', function() {
    // 隨機生成圖片路徑
    var randomImagePath = 'myimg/memory/' + getRandomImage() + '.png';

    // 設置背景圖片
    document.getElementById('image-container').style.backgroundImage = 'url("' + randomImagePath + '")';
     
    // 開始按鈕的點擊事件
    document.getElementById('start-button').addEventListener('click', function() {
        // 隱藏開始按鈕
        this.style.display = 'none';
        // 隱藏背景圖片
        document.getElementById('image-container').style.display = 'none';
    });
});

// 這個函數將返回一個隨機圖片的名稱
function getRandomImage() {
    var min = 1;
    var max = 25; // 假設你有10張圖片，你可以更改這個數字為你實際的圖片數量
    var randomIndex = Math.floor(Math.random() * (max - min + 1)) + min;
    return 'image' + randomIndex;
}


// 隨機生成顏色的函數
function getRandomColor() {
    const letters = '0123456789ABCDEF';
    let color = '#';
    for (let i = 0; i < 6; i++) {
        color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
}

// 設置背景顏色
document.body.style.backgroundColor = getRandomColor();