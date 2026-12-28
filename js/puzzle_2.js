var app = angular.module("SlideTilePuzzle", []);
app.factory("PuzzleMethods", function PuzzleMethodsFactory() {
    return {
        getData: function (size) {
            var sum = 0,
                array = [];
            for (var row = 0; row < size; row++) {
                for (var col = 0; col < size; col++) {
                    array[row] = array[row] || [];
                    array[row][col] = {
                        index: sum,
                        row: row,
                        col: col
                    };
                    sum++;
                }
            }
            array[size - 1][size - 1].active = true;
            return array;
        },
        getValidSolution: function (size) {
            var total = Math.pow(size, 2),
                puzzle = [],
                white = total - 1,
                backup = 0;
            for (var i = 0; i < total; i++) {
                puzzle[i] = i;
            }
            puzzle.sort(function () {
                return 1 - Math.round(Math.random()) * 2;
            });
            puzzle.splice(puzzle.indexOf(white), 1);
            puzzle.push(white);
            if (!this.isValidPuzzle(puzzle, size)) {
                backup = puzzle[0];
                puzzle[0] = puzzle[1];
                puzzle[1] = backup;
            }
            return puzzle;
        },
        isValidPuzzle: function (array, size) {
            var total = array.length,
                white = total - 1,
                inv = 0;
            for (var i = 0; i < total; i++) {
                if (array[i] !== white) {
                    for (var j = i + 1; j < total; j++) {
                        if (array[j] !== white && array[j] < array[i]) {
                            inv++;
                        }
                    }
                }
            }
            return Boolean(inv % 2 === 0);
        },
        shufflePuzzle: function (array) {
            var size = array.length,
                puzzle = this.getValidSolution(size),
                index = 0;
            for (var row = 0; row < size; row++) {
                for (var col = 0; col < size; col++) {
                    index = puzzle.indexOf(array[row][col].index);
                    array[row][col].row = Math.floor(index / size);
                    array[row][col].col = index - array[row][col].row * size;
                }
            }
        },
        isMovable: function (item, array) {
            var box = array[array.length - 1][array.length - 1];
            if (item.row !== box.row && item.col !== box.col) {
                return false;
            } else if (
                item.row === box.row && Math.abs(item.col - box.col) === 1 ||
                item.col === box.col && Math.abs(item.row - box.row) === 1) {
                return true;
            }
            return false;
        },
        swapBoxes: function (array, item) {
            var box = array[array.length - 1][array.length - 1],
                boxRow = box.row,
                boxCol = box.col;
            box.row = item.row;
            box.col = item.col;
            item.row = boxRow;
            item.col = boxCol;
        },
        checkPuzzle: function (array) {
            var size = array.length,
                solution = true;
            for (var row = 0; row < size; row++) {
                for (var col = 0; col < size; col++) {
                    if (array[row][col].row !== row || array[row][col].col !== col) {
                        solution = false;
                        break;
                    }
                }
                if (!solution) {
                    break;
                }
            }
            return solution;
        }
    };
});

app.controller("PuzzleController", ["$scope", "PuzzleMethods", function ($scope, PuzzleMethods) {
    var size = 3,
        start = null,
        tick;

    $scope.data = PuzzleMethods.getData(size);
    $scope.movements = 0;
    $scope.time = "0:00:00";
    $scope.solved = true;

    $scope.movePiece = function (item) {
        if (PuzzleMethods.isMovable(item, $scope.data)) {
            $scope.movements++;
            PuzzleMethods.swapBoxes($scope.data, item);
    
            if (PuzzleMethods.checkPuzzle($scope.data)) {
                $scope.solved = true;
                clearInterval(tick);
    
                // 撒紙花效果
                showConfetti();
    
                // 顯示 "Amazing" 消息
                var amazingMessage = document.querySelector('#amazing-message');
                if (amazingMessage) {
                    amazingMessage.style.display = 'block';
                }
    
                // 隱藏 message 消息
                var puzzleSolvedMessage = document.querySelector('#message');
                if (puzzleSolvedMessage) {
                    puzzleSolvedMessage.style.display = 'none';
                }
    
                // 8秒後重新整理
                setTimeout(function () {
                    location.reload();
                }, 8000);
            }
        }
    };
    

    $scope.startPuzzle = function () {
        $scope.solved = false;
        $scope.resetPuzzle();
        document.getElementById("reset-button").style.display = "inline-block";
    };

    $scope.resetPuzzle = function () {
        PuzzleMethods.shufflePuzzle($scope.data);
        $scope.movements = 0;
        $scope.time = "0:00:00";
        $scope.solved = false;
        start = new Date();
        tick = setInterval(updateTime, 1000);
    };

    function updateTime() {
        var difTime = (new Date() - start) / 1000;
        var seconds = Math.round(difTime % 60).toString();
        var minutes = Math.floor(difTime / 60).toString();
        var hours = Math.floor(difTime / 3600).toString();
        $scope.time = hours + ":" + ("00" + minutes).slice(-2) + ":" + ("00" + seconds).slice(-2);
        $scope.$apply();
    }

    // 撒紙花效果
    function showConfetti() {
        const confettiDuration = 10 * 1000; // 10 seconds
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
}]);

document.addEventListener("DOMContentLoaded", function () {
    function getRandomColor() {
        const letters = '0123456789ABCDEF';
        let color = '#';
        for (let i = 0; i < 6; i++) {
            color += letters[Math.floor(Math.random() * 16)];
        }
        return color;
    }

    document.body.style.backgroundColor = getRandomColor();
});

const pieceElement = document.querySelector('.piece');
// 定義可用的圖片數量
const imageCount = 24; // 假設有24張圖片

// 隨機生成一個數字作為圖片的索引
const randomIndex = Math.floor(Math.random() * imageCount);

// 設置背景圖片
pieceElement.style.backgroundImage = `url('myimg/puzzle/${randomIndex}.gif')`;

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
