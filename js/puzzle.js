// 使用已經存在的模組 (由 puzzle.js 建立)，確保能與 puzzle.js 的 Factory 共存
var app = angular.module('SlideTilePuzzle');

// 注入 PuzzleMethods (來自 puzzle.js) 以便使用其中的邏輯
app.controller('PuzzleController', ['$scope', '$interval', 'PuzzleMethods', function($scope, $interval, PuzzleMethods) {
    var timerPromise;
    var seconds = 0;

    // 狀態初始化
    $scope.movements = 0;
    $scope.time = "00:00";
    
    // 2. 遊戲還沒開始時，區塊邊就要是白色
    // 這裡設為 false，HTML 就不會加上 'puzzle-solved' class，CSS 的白色邊框就會顯示
    $scope.solved = false; 

    // 使用 puzzle.js 提供的 getData 方法產生初始資料
    $scope.data = PuzzleMethods.getData(3);

    // 【修改點】畫面一開始9宮格的圖都要出現
    // PuzzleMethods.getData 預設會將最後一塊設為 active=true (隱藏)，
    // 我們在此將其強制改為 false，讓它一開始是顯示的。
    if ($scope.data) {
        $scope.data.forEach(function(row) {
            row.forEach(function(item) {
                item.active = false;
            });
        });
    }

    // 【新增】參考 puzzle.js 的邏輯：隨機更換圖片與背景顏色
    function changeGameContent() {
        // 1. 隨機背景顏色 (從 puzzle.js 移植)
        var letters = '0123456789ABCDEF';
        var color = '#';
        for (var i = 0; i < 6; i++) {
            color += letters[Math.floor(Math.random() * 16)];
        }
        document.body.style.backgroundColor = color;

        // 2. 隨機更換拼圖圖片 (從 puzzle.js 移植)
        var imageCount = 24; // 假設有24張圖片
        var randomIndex = Math.floor(Math.random() * imageCount);
        var imageUrl = 'url("myimg/puzzle/' + randomIndex + '.gif")';
        
        // 抓取所有拼圖塊並更新背景
        var pieces = document.querySelectorAll('.piece');
        pieces.forEach(function(p) {
            p.style.backgroundImage = imageUrl;
        });
    }

    $scope.startPuzzle = function() {
        $scope.movements = 0;
        $scope.solved = false;
        seconds = 0;
        $scope.time = "00:00";
        
        // 【修改點】1.遊戲開始前跟開始遊戲時要同一張圖
        // 這裡移除了 changeGameContent()，確保按下 Start 時不會突然換圖
        // (換圖邏輯移至初始化與獲勝後)

        // 1. 按下 Start 按紐時 #message 區塊就不要出現
        var msgBlock = document.getElementById('message');
        if (msgBlock) {
            msgBlock.style.display = 'none';
        }
        
        // 確保 Amazing 訊息隱藏
        var amazingMsg = document.getElementById('amazing-message');
        if (amazingMsg) {
            amazingMsg.style.display = 'none';
        }

        // 【修改點】遊戲開始，必須隱藏第9塊 (index=8) 作為移動空間
        // 需遍歷找到 index 8 的方塊設為 active=true
        $scope.data.forEach(function(row) {
            row.forEach(function(item) {
                if (item.index === 8) { // 第9塊的 index 為 8
                    item.active = true;
                }
            });
        });

        // 使用 puzzle.js 的洗牌邏輯
        PuzzleMethods.shufflePuzzle($scope.data);
        
        // 開始計時
        if (timerPromise) $interval.cancel(timerPromise);
        timerPromise = $interval(updateTime, 1000);
    };

    $scope.movePiece = function(item) {
        // 如果已解決，不允許移動
        if ($scope.solved) return;

        // 使用 puzzle.js 的移動判斷
        if (PuzzleMethods.isMovable(item, $scope.data)) {
            PuzzleMethods.swapBoxes($scope.data, item);
            $scope.movements++;

            // 使用 puzzle.js 的勝利判斷
            if (PuzzleMethods.checkPuzzle($scope.data)) {
                handleWin();
            }
        }
    };

    function handleWin() {
        $scope.solved = true; // 這會觸發 CSS 移除邊框，並讓隱藏的塊顯示(opacity:1)
        $interval.cancel(timerPromise);
        
        // 撒紙花
        showConfetti();
        
        // 顯示 Amazing
        var amazingMsg = document.getElementById('amazing-message');
        if (amazingMsg) {
            amazingMsg.style.display = 'block';
        }

        // 【修改點】2. 遊戲完成後要重製另一張圖
        // 設定延遲 3 秒，讓玩家欣賞完完整的拼圖與 Amazing 訊息後，
        // 再切換到下一張圖並顯示 Start 按鈕
        setTimeout(function() {
            if (amazingMsg) {
                amazingMsg.style.display = 'none';
            }

            // 遊戲結束，準備下一局：更換新圖片與背景
            changeGameContent();

            // 顯示 Start 按鈕
            var msgBlock = document.getElementById('message');
            if (msgBlock) {
                msgBlock.style.display = 'block'; 
            }
        }, 8000);
    }

    function updateTime() {
        seconds++;
        var min = Math.floor(seconds / 60);
        var sec = seconds % 60;
        $scope.time = (min < 10 ? "0" + min : min) + ":" + (sec < 10 ? "0" + sec : sec);
    }

    // 複製 puzzle.js 的紙花效果
    function showConfetti() {
        if (typeof confetti === 'undefined') return;
        const confettiDuration = 5 * 1000; 
        const end = Date.now() + confettiDuration;
        (function frame() {
            confetti({
                particleCount: 3,
                angle: 60,
                spread: 55,
                origin: { x: 0 }
            });
            confetti({
                particleCount: 3,
                angle: 120,
                spread: 55,
                origin: { x: 1 }
            });
            if (Date.now() < end) {
                requestAnimationFrame(frame);
            }
        }());
    }

    // 【修改點】初始化時先執行一次換圖，確保一開始有隨機圖片
    changeGameContent();

}]);