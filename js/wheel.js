const canvas = document.getElementById("wheel");
const ctx = canvas.getContext("2d");
const result = document.getElementById("result");
const arrow = document.getElementById("arrow"); // 箭頭圖片
const hamburgerIcon = document.querySelector(".hamburger-icon");
const menuLinks = document.querySelector(".menu-links");

const size = canvas.width;
const radius = size / 2;

const ORIGINAL_OPTIONS = [
  "心動不如馬上行動",
  "忍住！要斷捨離",
  "這不是奢侈，是必需品",
  "這只是短暫的快樂",
  "早買早享受",
  "再買就剁手手",
  "買到賺到！哪次不買",
  "過段時間這只是垃圾",
  "過了這個村就沒那個店",
  "你真的需要它嗎？"
];

let options = ORIGINAL_OPTIONS.slice();
let colors = ["#FED325", "#fd7575ff", "#2CB4FF", "#9CD749", "#ff75ffff"];
let numOptions = options.length;
let arc = (2 * Math.PI) / numOptions;
let startAngle = 0;
let spinning = false;

// ---------- 畫圓盤 ----------
function drawWheel() {
  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.translate(radius, radius);
  ctx.rotate(startAngle);

  for (let i = 0; i < numOptions; i++) {
    const start = i * arc;
    const end = (i + 1) * arc;

    // 扇形
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, radius, start, end);
    ctx.closePath();
    ctx.fillStyle = colors[i % colors.length];
    ctx.fill();

    // 文字
    ctx.save();
    ctx.rotate(start + arc / 2);
    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(48, 48, 112, 1)";
    ctx.font = Math.max(16, Math.floor(radius / 12)) + "px sans-serif";
    ctx.fillText(options[i], radius - 20, 10);
    ctx.restore();
  }

  // 中心裝飾
  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, 2 * Math.PI);
  ctx.fillStyle = "#fff";
  ctx.shadowColor = "rgba(0,0,0,0.25)";
  ctx.shadowBlur = 8;
  ctx.fill();

  ctx.restore();
}

// ---------- 顯示結果 ----------
function showResult() {
  const twoPI = 2 * Math.PI;
  const normalized = ((Math.PI / 2 - (startAngle % twoPI)) + twoPI) % twoPI;
  const index = Math.floor(normalized / arc) % numOptions;
  result.textContent = options[index];
  result.classList.add("flash");
  result.addEventListener("animationend", () => {
    result.classList.remove("flash");
  }, { once: true });

  // 🎉 彩帶慶祝特效 (爆炸 + 左右噴泉 + 彩帶雨)
  celebrateConfetti();
}

// ---------- 高質感彩帶特效 ----------
function celebrateConfetti() {
  // 🎇 中間爆炸
  /* confetti({
    particleCount: 120,
    spread: 70,
    origin: { y: 1 },
    colors: ['#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF']
  }); */
  confetti({
    particleCount: 520,
    spread: 70,
    origin: { y: 1 },      // 從底部噴出
    startVelocity: 80,     // 初始往上衝的速度
    gravity: 1,            // 重力，1 = 正常重力，0.5 = 掉得更慢
    ticks: 200,            // 顆粒存活時間 (數值越大，顆粒存在越久才消失)
    colors: ['#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF']
  });

  // 🎊 左右兩側噴泉
  confetti({
    particleCount: 80,
    angle: 60,
    spread: 55,
    origin: { x: 0, y: 0.8 },
    colors: ['#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF']
  });
  confetti({
    particleCount: 80,
    angle: 120,
    spread: 55,
    origin: { x: 1, y: 0.8 },
    colors: ['#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF']
  });

  // 🎐 彩帶雨 (掉落 2 秒)
/*   const duration = 2000;
  const end = Date.now() + duration;

  (function frame() {
    confetti({
      particleCount: 5,
      startVelocity: 40,
      spread: 360,
      ticks: 60,
      origin: { x: Math.random(), y: 0 }
    });

    if (Date.now() < end) {
      requestAnimationFrame(frame);
    }
  })();
 */}

// ---------- 滑鼠 hover 切換箭頭（768px 以下預設顯示 arrow1） ----------
function getIdleArrowImg() {
  return window.innerWidth <= 768
    ? "myimg/wheel/arrow1.png"
    : "myimg/wheel/arrow2.png";
}

// 網頁載入時依寬度套用待機圖
arrow.src = getIdleArrowImg();

// 視窗縮放時同步更新待機圖（未旋轉且尚未開獎前）
window.addEventListener("resize", () => {
  if (!spinning && !arrow.src.includes("arrow4.png")) {
    arrow.src = getIdleArrowImg();
  }
});

arrow.addEventListener("mouseenter", () => {
  if (!spinning) arrow.src = "myimg/wheel/arrow1.png";
});

arrow.addEventListener("mouseleave", () => {
  if (!spinning) arrow.src = getIdleArrowImg();
});

// ---------- 點擊箭頭旋轉圓盤 ----------
arrow.addEventListener("click", () => {
  if (spinning) return;
  spinning = true;
  arrow.src = "myimg/wheel/arrow2-2.gif"; // 點擊時動畫箭頭

  const spinRotation = Math.random() * Math.PI * 6 + Math.PI * 10;
  const duration = 4500; // 總旋轉時間
  const initial = startAngle;
  const target = initial + spinRotation;
  let startTime = null;
  let resultShown = false; // 剩最後0.5秒只觸發一次

  function animate(ts) {
    if (!startTime) startTime = ts;
    const elapsed = ts - startTime;
    const t = Math.min(elapsed / duration, 1);
    const easeOut = 1 - Math.pow(1 - t, 3);
    startAngle = initial + (target - initial) * easeOut;
    drawWheel();

    // 剩最後0.5秒(500)顯示文字和換箭頭
    if (!resultShown && elapsed >= duration - 0) {
      resultShown = true;
      showResult();                 // 顯示結果文字
      arrow.src = "myimg/wheel/arrow4.png"; // 換箭頭圖片
    }

    if (t < 1) {
      requestAnimationFrame(animate);
    } else {
      spinning = false;
      startAngle = startAngle % (2 * Math.PI);
    }
  }

  requestAnimationFrame(animate);
});


// ---------- 漢堡選單 ----------
hamburgerIcon.addEventListener("click", () => {
  const active = hamburgerIcon.classList.toggle("active");
  menuLinks.classList.toggle("show");
  hamburgerIcon.textContent = active ? "✕" : "⋮⋮⋮";
});

// 點擊選單項目
menuLinks.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    const text = e.target.textContent.trim();

    // 一律收起選單
    menuLinks.classList.remove("show");
    hamburgerIcon.classList.remove("active");
    hamburgerIcon.textContent = "⋮⋮⋮";

    if (text === "要 / 不要") {
      options = Array.from({ length: 10 }, (_, i) => (i % 2 === 0 ? "要" : "不要"));
      colors = ["#FED325", "#2CB4FF"];
      result.textContent = "要 / 不要，按 GO 開始";
    } else if (text === "買 / 不買") {
      options = ORIGINAL_OPTIONS.slice();
      colors = ["#FED325", "#fd7575ff", "#2CB4FF", "#9CD749", "#ff75ffff"];
      result.textContent = "買 / 不買，按 GO 開始";
    } else if (text === "1-12") {
      options = Array.from({ length: 12 }, (_, i) => (i + 1).toString());
      colors = ["#FED325", "#fd7575ff", "#2CB4FF", "#9CD749", "#ff75ffff"];
      result.textContent = "選1-12，按 GO 開始";
    } else if (text === "水果") {
      options = [
        "芒果","蓮霧","香蕉","鳳梨","葡萄","西瓜","梨子","釋迦",
        "荔枝","芭樂","番茄","藍莓","草莓","火龍果","龍眼","柑橘","柿子","蘋果"
      ];
      colors = ["#FED325", "#fd7575ff", "#2CB4FF", "#9CD749", "#ff75ffff"];
      result.textContent = "選水果，按 GO 開始";
    } else if (text === "菜菜") {
      options = [
        "青江菜","小白菜","空心菜","菠菜","莧菜","地瓜葉","山蘇","龍鬚菜","辣椒",
        "大白菜","高麗菜","胡蘿蔔","白蘿蔔","花椰菜","玉米","茄子","洋蔥","甜椒","苦瓜"
      ];
      colors = ["#f0ead2", "#dde5b6", "#adc178", "#f8ad9d", "#f9c74f"];
      result.textContent = "選菜菜，按 GO 開始";  
    } else if (text === "肉肉") {
      options = [
        "豬肉","牛肉","羊肉","雞肉","鴨肉","鵝肉","鮭魚","鯛魚","鱸魚",
        "蝦子","花枝","蛤蜊","龍蝦","蟹肉","魷魚","鯖魚","鰻魚","文蛤","虱目魚","雞蛋"
      ];
      colors = ["#9CD749", "#FED325", "#fd7575ff", "#2CB4FF", "#ff75ffff"];
      result.textContent = "選肉肉，按 GO 開始";  
    } else if (text === "甜甜") {
      options = [
        "豆花","愛玉","仙草","刨冰","紅豆湯","綠豆湯","花生仁湯","杏仁茶","銀耳蓮子湯",
        "地瓜芋圓湯","珍珠奶茶","紅豆紫米湯","綠豆薏仁湯","黑糖粉粿甜湯","三色布丁"
      ];
      colors = ["#cdb4db", "#ffc8dd", "#ffafcc", "#bde0fe", "#a2d2ff"];
      result.textContent = "吃甜甜，按 GO 開始";  
    } else if (text === "音樂") {
      options = [
        "爵士樂","古典音樂","搖滾樂","流行音樂","嘻哈／饒舌","藍調","雷鬼音樂","電子音樂","鄉村音樂","重金屬",
        "靈魂樂","民歌","朋克","舞曲","迪斯可","斯卡","電音舞曲"
      ];
      colors = ["#70d6ff", "#ff70a6", "#ff9770", "#ffd670", "#e9ff70"];
      result.textContent = "選音樂，按 GO 開始";  
    } else if (text === "電影") {
      options = [
        "劇情","喜劇","動作","愛情","科幻","恐怖","懸疑","冒險","犯罪","動畫",
        "戰爭","紀錄","超級英雄","災難","青春","家庭","音樂歌舞"
      ];
      colors = ["#9b5de5", "#f15bb5", "#fee440", "#00bbf9", "#00f5d4"];
      result.textContent = "選電影，按 GO 開始";  
    } else if (text === "城市") {
      options = [
        "台北","東京","首爾","北京","曼谷","新加坡","吉隆坡","河內","雅加達","馬尼拉",
        "紐德里","杜拜","伊斯坦堡","倫敦","巴黎","羅馬","馬德里","柏林","布拉格","維也納",
        "阿姆斯特丹","布魯塞爾","哥本哈根","斯德哥爾摩","奧斯陸","赫爾辛基","華沙","布達佩斯","雅典","莫斯科",
        "紐約","洛杉磯","舊金山","溫哥華","多倫多","雪梨","墨爾本","奧克蘭","開羅","里約熱內盧"
      ];
      colors = ["#FED325", "#fd7575ff", "#2CB4FF", "#9CD749", "#ff75ffff"];
      result.textContent = "選城市，按 GO 開始";
    } else if (text === "動物") {
      options = [
        "狗","貓","兔子","馬","牛","羊","豬","雞","鴨","鵝",
        "老鼠","松鼠","刺蝟","浣熊","狐狸","狼","熊","大象","長頸鹿","斑馬",
        "獅子","老虎","豹","袋鼠","無尾熊","猴子","黑猩猩","大猩猩","企鵝","海獅",
        "海豚","鯨魚","鯊魚","烏龜","青蛙","蛇","蜥蜴","鱷魚","孔雀","鸚鵡",
        "麻雀","烏鴉","老鷹","鴿子","毛毛蟲","螢火蟲","蜜蜂","蝴蝶","螃蟹","龍蝦"
      ];
      colors = ["#FED325", "#fd7575ff", "#2CB4FF", "#9CD749", "#ff75ffff"];
      result.textContent = "選動物，按 GO 開始";
    } else if (text === "表情") {
      options = [
        "笑","微笑","大笑","傻笑","壞笑","眨眼","愛心眼","飛吻","害羞笑","可愛笑",
        "汗顏","緊張笑","尷尬","無語","翻白眼","驚訝","震驚","嚇到","大哭","淚眼",
        "委屈","難過","憂鬱","失望","生氣","爆氣","怒吼","冷汗","暈眩","頭暈",
        "睡覺","打哈欠","累爆","放空","思考","疑惑","得意","調皮","吐舌","鬼臉",
        "興奮","開心","期待","害怕","驚嚇","無奈","尷尬笑","幸福笑","滿足","放鬆"
      ];
      colors = ["#FED325", "#fd7575ff", "#2CB4FF", "#9CD749", "#ff75ffff"];
      result.textContent = "選表情，按 GO 開始";
    } else if (text === "吃吃喝喝") {
      options = [
        "中餐","日式料理","韓式料理","泰式料理","越南料理",
        "印度料理","義大利麵","法式料理","美式餐廳","漢堡",
        "牛排","燒烤","火鍋","壽司","生魚片",
        "拉麵","海鮮","甜點","咖啡廳","早午餐",
        "吃到飽","素食","川菜","粵菜","披薩"
      ];
      colors = ["#FFB347", "#FF6961", "#FFD93D", "#6BCB77", "#FF9F68"];
      result.textContent = "選吃吃喝喝，按 GO 開始";
    } else if (text === "一人活動") {
      options = [
      "散步","繪畫","冥想","看書","寫日記",
      "攝影","逛書店","聽音樂","看電影","運動",
      "跑步","瑜伽","逛美術館","旅行規劃","寫作",
      "園藝","手作","拼圖","打電動","泡茶",
      "烘焙","逛市集","練樂器","看展覽","學語言"
    ];
      colors = ["#70d6ff", "#ff70a6", "#ff9770", "#ffd670", "#e9ff70"];
      result.textContent = "選一人活動，按 GO 開始";
    } else if (text === "呼朋引伴") {
      options = [
      "聚餐吃吃喝喝","KTV唱歌","看電影","打桌遊","打漆彈",
      "逛街","打籃球","踢足球","爬山","露營",
      "烤肉","喝下午茶","野餐","打牌","打保齡球",
      "溜冰","逛夜市","逛市集","參加派對","去海邊",
      "去遊樂園","玩密室逃脫","一起旅行","運動健身","逛博物館"
    ];
      colors = ["#70d6ff", "#ff70a6", "#ff9770", "#ffd670", "#e9ff70"];
      result.textContent = "選朋友活動，按 GO 開始";
    } else if (text === "比手畫腳") {
      options = [
      "交通工具","顏色","地點","工具","遊戲",
      "數字","歌曲","植物","節日","明星",
      "名言","動作","動物","建築","流行舞步",
      "職業","童話","超級英雄","歷史事件","食物",
      "飲料","物品","情緒","神話生物","卡通角色",
      "活動","運動","樂器","天氣","科技產品"
    ];
      colors = ["#FED325", "#fd7575ff", "#2CB4FF", "#9CD749", "#ff75ffff"];
      result.textContent = "選題目，按 GO 開始";

    } else {
      // 預設：把選單文字當作單一類別，重複填滿 10 格
      options = Array.from({ length: 10 }, () => text);
      colors = ["#2CB4FF", "#FED325"];
      result.textContent = `${text}，按 GO 開始`;
    }

    // 更新圓盤參數並重畫
    numOptions = options.length;
    arc = (2 * Math.PI) / numOptions;
    drawWheel();
  });
});


// ---------- 初始繪製 ----------
drawWheel();
