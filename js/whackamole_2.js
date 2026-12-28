// 当鼠标按下时，切换鼠标指针图像为
document.addEventListener('mousedown', function() {
    document.getElementById('mouseCursor').style.backgroundImage = "url('myimg/whackamole/p2-3.png')";
  });

  // 当鼠标释放时，切换鼠标指针图像为
  document.addEventListener('mouseup', function() {
    document.getElementById('mouseCursor').style.backgroundImage = "url('myimg/whackamole/p2-1.png')";
  });

  // 随着鼠标移动，更新鼠标指针图像的位置
  document.addEventListener('mousemove', function(e) {
    var mouseX = e.clientX - 16; // 鼠标指针图像的宽度的一半
    var mouseY = e.clientY - 16; // 鼠标指针图像的高度的一半
    document.getElementById('mouseCursor').style.left = mouseX + 'px';
    document.getElementById('mouseCursor').style.top = mouseY + 'px';
  });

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


