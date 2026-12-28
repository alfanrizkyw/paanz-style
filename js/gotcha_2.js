import * as THREE from 'three';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';

// 🔥 iOS 專用：短音效影分身播放器
function playUISound(audioObj) {
    if (!audioObj) return;
    try {
        // 瞬間複製一個獨立的音軌節點
        const clone = audioObj.cloneNode(true);
        clone.volume = audioObj.volume; // 保持原本設定的音量
        
        // 播完就把它從記憶體清掉，避免 iOS 記憶體爆炸
        clone.addEventListener('ended', () => {
            clone.remove(); 
        });
        
        // 強制播放，如果被 iOS 擋掉就默默吸收錯誤，不影響遊戲運行
        clone.play().catch(e => { /* iOS silent block */ });
    } catch (e) {
        console.warn("Audio play failed:", e);
    }
}

// 🔥 終極雙平台音效防呆解鎖 (解決 Android 重新整理失聲問題)
let isAudioUnlocked = false;
function unlockAudioForIOS() {
    if (isAudioUnlocked) return;
    isAudioUnlocked = true;
    
    const soundsToUnlock = [
        typeof winSound !== 'undefined' ? winSound : null,
        typeof loseSound !== 'undefined' ? loseSound : null
    ];

    soundsToUnlock.forEach(snd => {
        if (snd) {
            // 先確保音量是 0，再用 play().then() 靜音解鎖
            snd.volume = 0; 
            const playPromise = snd.play();
            if (playPromise !== undefined) {
                playPromise.then(() => {
                    snd.pause(); 
                    snd.currentTime = 0;
                    snd.volume = 1; // 解鎖後恢復正常音量
                }).catch(e => { /* 忽略自動播放阻擋 */ });
            }
        }
    });
}
// 監聽第一次觸摸或點擊 (包含按下 ENTER)
document.addEventListener('touchstart', unlockAudioForIOS, { once: true });
document.addEventListener('click', unlockAudioForIOS, { once: true });

// 🔥 DJ 廣播音樂系統變數
const bgmAudio = new Audio('myimg/gotcha/bgm_arcade_01.mp3');
const gachaGetSound = new Audio('myimg/gotcha/koiroylers-get-coin-351945.mp3');
bgmAudio.loop = true; // 確保音樂無限循環
bgmAudio.preservesPitch = false; // 🔥 關鍵！讓加速時音調變高，營造狂暴緊張感！
let currentBgmChannel = 'arcade'; // 預設經典街機頻道
const djConsoleEl = document.getElementById('dj-console');

// 播放音樂的核心邏輯
function playBgm() {
    if (currentBgmChannel === 'mute') {
        bgmAudio.pause();
        return;
    }
    
    let trackName = '';
    if (currentBgmChannel === 'arcade') {
        trackName = 'bgm_arcade_01.mp3';
    } else if (currentBgmChannel === 'rock') {
        let r = Math.floor(Math.random() * 11) + 1; // 產生 1~11 的亂數
        trackName = `bgm_rock_${String(r).padStart(2, '0')}.mp3`;
    } else if (currentBgmChannel === 'shaky') {
        let r = Math.floor(Math.random() * 10) + 1; // 產生 1~10 的亂數
        trackName = `bgm_shaky_${String(r).padStart(2, '0')}.mp3`;
    }

    // 依你要求的目錄結構，統一讀取 images 資料夾
    bgmAudio.src = `myimg/gotcha/${trackName}`;
    bgmAudio.currentTime = 0;
    // 檢查是不是已經進入最後 30 秒的狂暴時間
    bgmAudio.playbackRate = (timeLeft <= 30) ? 1.15 : 1.0;
    bgmAudio.play().catch(e => {});
}

// 綁定 DJ 按鈕的點擊事件
document.querySelectorAll('.dj-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.dj-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentBgmChannel = btn.getAttribute('data-channel');
        
        // 🔥 把 if (gameActive) 拿掉！讓玩家在轉蛋或圖鑑畫面也能立刻切換音樂！
        playBgm();
    });
});

// ================= 1. 遊戲核心狀態與音效 =================
let timeLeft = 60, currentClicks = 0, currentCombo = 0, gameActive = false;
let comfortZoneQuota = 2; // 舒適圈九宮格額度
let hasStarted = false, isDropping = false, dropVelocity = 0; 
let dropShockwave = null;
let dropShockwave2 = null;

// 🔥 就是這裡！把 const 改成 let，並保留你的 50/100 隨機！
let targetClicks = Math.random() > 0.5 ? 50 : 100;
let currentTargetCard = null, targetTimer = null, targetCardHP = 1, cameraShakeIntensity = 0;
let isVictoryDance = false, isVictorySpin = false, madClickCount = 0, madClickTimer = null, lastWrongCard = null;

// 🔥 修正：取消強制洗白，改為第一次玩才給預設 10 抽與 300 碎片，之後會正確記憶！
let gachaTokens = parseInt(localStorage.getItem('shaky_tokens'));
if (isNaN(gachaTokens)) { gachaTokens = 0; localStorage.setItem('shaky_tokens', 0); } // 這裡的 10 就是預設轉蛋數

let soulShards = parseInt(localStorage.getItem('shaky_shards'));
if (isNaN(soulShards)) { soulShards = 0; localStorage.setItem('shaky_shards', 0); }

// 圖鑑收集系統 (讀取 localStorage)
let unlockedShakys = JSON.parse(localStorage.getItem('shaky_collection') || '[]');
function unlockShaky(id) {
    if (!unlockedShakys.includes(id)) {
        unlockedShakys.push(id);
        localStorage.setItem('shaky_collection', JSON.stringify(unlockedShakys));
        updateGalleryStats();
    }
}
function updateGalleryStats() {
    const elProg = document.getElementById('collection-progress');
    if (elProg) elProg.innerText = unlockedShakys.length;
}

// 全新分類邏輯：精準對應編號區間
function getRarity(idStr) {
    let n = parseInt(idStr, 10);
    // 萬聖節 SHAKY (30-39)
    if (n >= 30 && n <= 39) return 'LEGENDARY';
    // 稀有 SHAKY (46-70)
    if (n >= 46 && n <= 70) return 'RARE';
    // 基本 SHAKY (00-29, 40-45)
    return 'COMMON'; 
}

let inGachaMode = false, isJackpotDance = false, gachaState = 'IDLE';
let gachaSpinSpeed = 0, gachaScaleBump = 0, currentPrizeHex = 0x00ffff, pendingPrizeHex = 0x00ffff; 
let windupTimer = 0, revealTimer = 0, jackpotMomentum = 0, jackpotTimeout = null; 

// 圖鑑分頁與狀態控制
let inGalleryMode = false;
let currentFilter = 'ALL';
let currentPage = 0; 
const itemsPerPage = 15; 
let isPartyMode = false;
let isShuffleMode = false; // 控制洗牌模式
let shuffledGallery = [];  // 用來存放打亂後的陣列
let partyTimers = []; // 用來存放群魔亂舞的計時器

// 🔥 新增：滑動換頁與拖曳狀態變數
let touchStartX = 0;
let touchEndX = 0;
let currentDragX = 0; // 新增：記錄滑鼠/手指滑動中的即時位置
let isDraggingGallery = false;
let galleryTotalPages = 1;
let gallerySlideDirection = 'none'; // 新增：記憶換頁動畫的飛入方向

const hitSound = new Audio('myimg/gotcha/correct-156911.mp3'), winSound = new Audio('myimg/gotcha/updatepelgo-success-221935.mp3');
const loseSound = new Audio('myimg/gotcha/u_8g40a9z0la-fail-234710.mp3'), madClickAudio = new Audio('myimg/gotcha/ok-111.mp3');
const errorSound = new Audio('myimg/gotcha/49053354-electronic-ping-305767.mp3');
// 加入你找到的重磅墜落音效 (檔名請換成你實際的檔名)
const slamSound = new Audio('myimg/gotcha/submority-whoosh-hit-thundra-cinematic-trailer-sound-effects-125411.mp3');

const el = id => document.getElementById(id);
const timeLeftEl = el('time-left'), healthFillEl = el('health-fill'), resultScreen = el('result-screen');
const resultTitle = el('result-title'), resultMessage = el('result-message'), restartBtn = el('restart-btn'), gameUiEl = el('game-ui');
const healthTextEl = document.querySelector('.health-text');
let score50El = null, score100El = null;

// 任務外框永遠保持藍綠螢光，沒選到的保持灰色
if (healthTextEl) {
  healthTextEl.innerHTML = ''; healthTextEl.style.cssText = 'display:flex;justify-content:space-between;width:100%;margin-top:15px;';
  score50El = document.createElement('div'); score100El = document.createElement('div');
  const bS = 'font-size:24px;font-weight:900;font-family:"Arial Black",sans-serif;padding:8px 20px;border-radius:8px;background:rgba(0,0,0,0.7); transition: all 0.3s;';
  score50El.style.cssText = bS; score100El.style.cssText = bS;
  
  if (targetClicks === 50) {
      score50El.style.color = '#00ffaa'; score50El.style.border = '2px solid #00ffaa'; score50El.style.boxShadow = '0 0 15px rgba(0,255,170,0.8), inset 0 0 10px rgba(0,255,170,0.3)';
      score100El.style.color = '#666'; score100El.style.border = '2px solid #555'; score100El.style.boxShadow = 'none';
  } else {
      score100El.style.color = '#00aaff'; score100El.style.border = '2px solid #00aaff'; score100El.style.boxShadow = '0 0 20px rgba(0,170,255,0.9), inset 0 0 15px rgba(0,170,255,0.4)';
      score50El.style.color = '#666'; score50El.style.border = '2px solid #555'; score50El.style.boxShadow = 'none';
  }
  
  score50El.innerText = '0 / 50'; score100El.innerText = '0 / 100';
  healthTextEl.appendChild(score50El); healthTextEl.appendChild(score100El);
}

function refreshHealthBar() {
  let p = Math.max(0, Math.min(100, (currentClicks / targetClicks) * 100));
  if (healthFillEl) {
    healthFillEl.style.width = p + '%';
    if (score50El && score100El) { 
        // 1. 更新文字數字
        score50El.innerText = `${targetClicks === 50 ? currentClicks : 0} / 50`; 
        score100El.innerText = `${targetClicks === 100 ? currentClicks : 0} / 100`; 

        // 🔥 2. 動態更新 UI 顏色：誰被選到，誰就發光！沒選到的乖乖變灰！
        if (targetClicks === 50) {
            score50El.style.color = '#00ffaa'; 
            score50El.style.border = '2px solid #00ffaa'; 
            score50El.style.boxShadow = '0 0 15px rgba(0,255,170,0.8), inset 0 0 10px rgba(0,255,170,0.3)';
            score100El.style.color = '#666'; 
            score100El.style.border = '2px solid #555'; 
            score100El.style.boxShadow = 'none';
        } else {
            score100El.style.color = '#00aaff'; 
            score100El.style.border = '2px solid #00aaff'; 
            score100El.style.boxShadow = '0 0 20px rgba(0,170,255,0.9), inset 0 0 15px rgba(0,170,255,0.4)';
            score50El.style.color = '#666'; 
            score50El.style.border = '2px solid #555'; 
            score50El.style.boxShadow = 'none';
        }
    }
    healthFillEl.style.background = p < 33 ? 'linear-gradient(90deg,#ff0055,#ff0000)' : p < 66 ? 'linear-gradient(90deg,#ffaa00,#ffff00)' : 'linear-gradient(90deg,#0055ff,#00aaff)';
    healthFillEl.style.boxShadow = p < 33 ? '0 0 15px #ff0055' : p < 66 ? '0 0 15px #ffff00' : '0 0 15px #00aaff';
  }
}

// 🔥 這兩行保留在外面，讓遊戲一開始就會先執行一次顏色更新！
if (healthFillEl) refreshHealthBar();
if (timeLeftEl) timeLeftEl.innerText = timeLeft;

// 確保 UI 隨時更新抓取最新元素
function updateGachaUI() { 
    const mainTokenCountEl = document.getElementById('main-token-count');
    const rollTokenCountEl = document.getElementById('roll-token-count');
    const shardCountEl = document.getElementById('shard-count');
    const btnRollGachaEl = document.getElementById('btn-roll-gacha');

    if (mainTokenCountEl) mainTokenCountEl.innerText = gachaTokens; 
    if (rollTokenCountEl) rollTokenCountEl.innerText = gachaTokens; 
    
    if (shardCountEl) { 
        shardCountEl.innerText = soulShards; 
        const shardBtn = shardCountEl.closest('.shard-btn-container') || shardCountEl.closest('.btn-roll') || shardCountEl.parentElement; 
        if (shardBtn) { 
            shardBtn.style.transition = 'all 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)'; 
            if (soulShards >= 10 && gachaState === 'IDLE') { 
                shardBtn.style.cursor = 'pointer'; 
                shardBtn.style.filter = 'grayscale(0%) brightness(1)'; 
                shardBtn.style.opacity = '1'; 
                shardBtn.style.boxShadow = '0 0 30px #aa00ff'; 
                shardBtn.onmouseover = () => { shardBtn.style.transform = 'scale(1.05) translateY(-2px)'; shardBtn.style.filter = 'brightness(1.15)'; shardBtn.style.boxShadow = '0 5px 40px #aa00ff, inset 0 0 15px rgba(170,0,255,0.5)'; }; 
                shardBtn.onmouseout = () => { shardBtn.style.transform = 'scale(1)'; shardBtn.style.filter = 'brightness(1)'; shardBtn.style.boxShadow = '0 0 30px #aa00ff'; }; 
                shardBtn.onmousedown = () => { shardBtn.style.transform = 'scale(0.95)'; shardBtn.style.boxShadow = '0 0 15px #aa00ff'; }; 
                shardBtn.onmouseup = () => { shardBtn.style.transform = 'scale(1.05) translateY(-2px)'; }; 
                shardBtn.onclick = () => { if (soulShards >= 10 && gachaState === 'IDLE' && inGachaMode) openShopModal(); }; 
            } else { 
                shardBtn.style.cursor = 'not-allowed'; 
                shardBtn.style.filter = 'grayscale(100%)'; 
                shardBtn.style.opacity = '0.5'; 
                shardBtn.style.boxShadow = 'none'; 
                shardBtn.style.transform = 'scale(1)'; 
                shardBtn.onmouseover = null; shardBtn.onmouseout = null; shardBtn.onmousedown = null; shardBtn.onmouseup = null; 
                shardBtn.onclick = null; 
            } 
        } 
    }
    
    if (btnRollGachaEl) btnRollGachaEl.disabled = gachaTokens <= 0 || gachaState !== 'IDLE'; 
}

function showResult(isWin) {
  bgmAudio.pause();
  if(djConsoleEl) djConsoleEl.classList.add('hidden');
  if (!resultScreen) return; clearTimeout(targetTimer);

  if (isWin) {
    winSound.currentTime = 0; winSound.play().catch(e => { });
    resultTitle.innerText = "MISSION CLEARED"; resultTitle.className = "text-win"; 
    
    let rewardText = "";
    if (targetClicks === 50) { 
        gachaTokens += 1; 
        rewardText = `<br><span style="color:#ffcc00; text-shadow: 0 0 10px #ffaa00; font-size: 24px; line-height: 2;">🎁 GACHA TOKEN +1！</span>`; 
    } else { 
        gachaTokens += 2; 
        rewardText = `<br><span style="color:#ffcc00; text-shadow: 0 0 10px #ffaa00; font-size: 24px; line-height: 2;">🎁 GACHA TOKEN +2！</span>`; 
    }
    
    resultMessage.innerHTML = `UNSTOPPABLE! ${targetClicks} CLICKS REACHED!${rewardText}`;
    localStorage.setItem('shaky_tokens', gachaTokens); 
    updateGachaUI(); 
    
    // 🔥 標記：玩家有贏得獎勵，等一下回遊戲要彈跳！
    window.pendingTokenBounce = true;

    isVictoryDance = true; setTimeout(() => isVictorySpin = true, 1000);
} else {
    loseSound.currentTime = 0; loseSound.play().catch(e => { });
    resultTitle.innerText = "MISSION FAILED"; resultTitle.className = "text-lose"; resultMessage.innerHTML = "GAME OVER! YOU WERE SO CLOSE!";
    
    // 🔥 輸了就取消標記，不彈跳
    window.pendingTokenBounce = false; 
    
    // 🔥 輸了立刻掉下來 (150毫秒)！
    setTimeout(() => { resultScreen.classList.remove('hidden'); resultScreen.classList.add('show'); }, 150);
    return; // 🔥 這裡加個 return，讓輸了的邏輯在這裡結束
  }
  
  // 🔥 贏了才跑這個 3000，讓玩家欣賞 3D 動畫
  setTimeout(() => { resultScreen.classList.remove('hidden'); resultScreen.classList.add('show'); }, 3000);
}

// 🔥 將原本的計時器改為可重複控制的函數
let timer = null;
function startOrResumeTimer() {
    if (timer) clearInterval(timer);
    timer = setInterval(() => { 
        if (!hasStarted || !gameActive || inGachaMode || inGalleryMode) return; 
        timeLeft--; 
        if (timeLeftEl) timeLeftEl.innerText = timeLeft; 

        // 🔥 終極巧思：剩下 30 秒時，音樂強制加速 15% 進入狂暴狀態！
        if (timeLeft === 30 && currentBgmChannel !== 'mute') {
            bgmAudio.playbackRate = 1.15;
            // 這裡可以選擇讓時間數字閃爍一下紅光警告！
            timeLeftEl.style.color = '#ff0055';
            timeLeftEl.style.textShadow = '0 0 20px #ff0055';
            setTimeout(() => { 
                timeLeftEl.style.color = '#0ff'; 
                timeLeftEl.style.textShadow = '0 0 15px rgba(0, 255, 255, 0.9)'; 
            }, 1000);
        }

        if (timeLeft <= 0) { 
            clearInterval(timer); 
            gameActive = false; 
            showResult(false); 
        } 
    }, 1000);
}
startOrResumeTimer(); // 遊戲初始啟動計時器

// 🔥 無縫重啟：再挑戰一次直接進入 READY GO! 不用重新載入網頁
if (restartBtn) {
    restartBtn.addEventListener('click', () => {
        // 1. 隱藏結算畫面
        if (resultScreen) {
            resultScreen.classList.remove('show');
            setTimeout(() => { 
                resultScreen.classList.add('hidden'); 
                
                // 🔥 回到遊戲的瞬間，檢查是不是剛剛有贏得獎勵，有的話就彈！
                if (window.pendingTokenBounce && typeof window.triggerGachaBtnFeedback === 'function') {
                    window.triggerGachaBtnFeedback();
                    window.pendingTokenBounce = false; // 彈完就歸零
                }
            }, 500);
        }
        
        // 2. 重置所有分數與狀態
        timeLeft = 60;
        targetClicks = Math.random() > 0.5 ? 50 : 100;
        if (typeof sharedTargetMat !== 'undefined') {
            sharedTargetMat.color.setHex(targetClicks === 100 ? 0x00aaff : 0x00ffaa);
        }
        bgmAudio.playbackRate = 1.0; 
        currentClicks = 0;
        currentCombo = 0; 
        gameActive = false;
        isVictoryDance = false;
        isVictorySpin = false;
        comfortZoneQuota = 2; 
        
        ships.forEach(s => s.speed = 0.4 + Math.random() * 0.4);
        ufos.forEach(u => u.speed = 0.01 + Math.random() * 0.02);
        asteroids.forEach(a => a.speed = 0.5 + Math.random() * 2.5);
        
        if (currentTargetCard) {
            currentTargetCard.userData.tFrame.visible = false;
            currentTargetCard = null;
        }
        clearTimeout(targetTimer);
        if (timeLeftEl) timeLeftEl.innerText = timeLeft;
        refreshHealthBar();
        
        startOrResumeTimer();
        startReadyGoSequence();
    });
}

// 🔥 暴力美學：階梯式膨脹的連擊跳動數字 (突破天際版)
function showFloatingText(cX, cY, txt = '+1', col = '#00ffaa', big = false, combo = 0) {
    const d = document.createElement('div');
    let finalTxt = '';
    let fontSize = big ? '60px' : '40px';
    let rot = 0;
    let scaleAnim = 1.1; 

    if (combo >= 100) {
        // 🔥 100連擊以上 (神級)：青藍色閃電爆擊，字體極限巨大化！
        finalTxt = `<span style="color: #ffffff; font-size: 0.4em; text-shadow: -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 2px 2px 0 #000;">${txt}</span>&nbsp;<span style="font-size: 2.0em; color: #00ffff; text-shadow: -5px -5px 0 #000, 5px -5px 0 #000, -5px 5px 0 #000, 5px 5px 0 #000, 0 5px 0 #000, 0 -5px 0 #000, 5px 0 0 #000, -5px 0 0 #000, 0 0 30px #00ffff, 0 0 50px #ffffff;">${combo}!</span>`;
        fontSize = '90px';
        rot = (Math.random() - 0.5) * 60; // 狂暴歪斜
        scaleAnim = 3.0; // 瞬間放大 3 倍
    } else if (combo >= 50) {
        // 🔥 50~99連擊 (魔王級)：霓虹紫/粉紅色，極具侵略性的粗黑邊
        finalTxt = `<span style="color: #ffffff; font-size: 0.45em; text-shadow: -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 2px 2px 0 #000;">${txt}</span>&nbsp;<span style="font-size: 1.7em; color: #ff00ff; text-shadow: -5px -5px 0 #000, 5px -5px 0 #000, -5px 5px 0 #000, 5px 5px 0 #000, 0 5px 0 #000, 0 -5px 0 #000, 5px 0 0 #000, -5px 0 0 #000, 0 0 25px #ff00ff;">${combo}!</span>`;
        fontSize = '80px';
        rot = (Math.random() - 0.5) * 50; 
        scaleAnim = 2.5;
    } else if (combo >= 30) {
        // 🔥 30~49連擊：火紅巨型數字
        finalTxt = `<span style="color: #ffffff; font-size: 0.5em; text-shadow: -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 2px 2px 0 #000;">${txt}</span>&nbsp;<span style="font-size: 1.5em; color: #ff3300; text-shadow: -4px -4px 0 #000, 4px -4px 0 #000, -4px 4px 0 #000, 4px 4px 0 #000, 0 4px 0 #000, 0 -4px 0 #000, 4px 0 0 #000, -4px 0 0 #000, 0 0 20px #ff0000;">${combo}!</span>`;
        fontSize = '70px';
        rot = (Math.random() - 0.5) * 40; 
        scaleAnim = 2.0;
    } else if (combo >= 20) {
        // 🔥 20~29連擊：橘金放大數字
        finalTxt = `<span style="color: #ffffff; font-size: 0.6em; text-shadow: -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 2px 2px 0 #000;">${txt}</span>&nbsp;<span style="font-size: 1.3em; color: #ff8800; text-shadow: -3px -3px 0 #000, 3px -3px 0 #000, -3px 3px 0 #000, 3px 3px 0 #000, 0 3px 0 #000, 0 -3px 0 #000, 3px 0 0 #000, -3px 0 0 #000, 0 0 15px #ffaa00;">${combo}!</span>`;
        fontSize = '55px';
        rot = (Math.random() - 0.5) * 25; 
        scaleAnim = 1.6;
    } else if (combo >= 10) {
        // 🔥 10~19連擊：金色數字
        finalTxt = `<span style="color: #ffffff; font-size: 0.7em; text-shadow: -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 2px 2px 0 #000;">${txt}</span>&nbsp;<span style="font-size: 1.1em; color: #ffcc00; text-shadow: -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 2px 2px 0 #000, 0 0 10px #ffff00;">${combo}!</span>`;
        fontSize = '45px';
        rot = (Math.random() - 0.5) * 15; 
        scaleAnim = 1.3;
    } else {
        // 0~9 連擊：原本的樣式
        finalTxt = `<span style="color: ${col}; text-shadow: -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 2px 2px 0 #000, 0 0 10px #fff, 0 0 20px ${col};">${txt}</span>`;
    }

    d.innerHTML = finalTxt;
    d.style.cssText = `position:fixed;font-size:${fontSize};font-weight:900;font-family:"Arial Black",sans-serif;pointer-events:none;z-index:999999;left:${cX + 50 + (Math.random() - 0.5) * 20}px;top:${cY - 50}px;transform:translate(-50%,-50%) rotate(${rot}deg);`;
    document.body.appendChild(d); 
    const fD = -100 - Math.random() * 30;
    
    const anim = d.animate([
        { opacity: 0, transform: `translate(-50%,0) scale(0.5) rotate(${rot}deg)` }, 
        { opacity: 1, transform: `translate(-50%,-10px) scale(${scaleAnim}) rotate(${rot}deg)`, offset: 0.2 }, 
        { opacity: 0.9, transform: `translate(-50%,${fD * 0.7}px) scale(1.0) rotate(${rot}deg)`, offset: 0.8 }, 
        { opacity: 0, transform: `translate(-50%,${fD}px) scale(0.8) rotate(${rot}deg)` }
    ], { duration: combo >= 10 ? 700 : 1000, easing: 'ease-out', fill: 'forwards' }); 
    anim.onfinish = () => d.remove();
}

// 🔥 巨型衝擊波光暈 (突破天際版)
function showHaloEffect(cX, cY, col = '#00ffff', combo = 0) {
    const h = document.createElement('div');
    let size = 100, thickness = 5, animDur = 400;
    
    if (combo >= 100) { size = 500; thickness = 30; col = '#00ffff'; animDur = 150; } // 100連擊：青藍核爆
    else if (combo >= 50) { size = 400; thickness = 25; col = '#ff00ff'; animDur = 180; } // 50連擊：霓虹紫衝擊波
    else if (combo >= 30) { size = 300; thickness = 20; col = '#ff3300'; animDur = 200; }
    else if (combo >= 20) { size = 220; thickness = 12; col = '#ff8800'; animDur = 250; }
    else if (combo >= 10) { size = 150; thickness = 8; col = '#ffcc00'; animDur = 300; }

    h.style.cssText = `position:fixed;width:${size}px;height:${size}px;border:${thickness}px solid ${col};border-radius:50%;box-shadow:0 0 20px ${col},inset 0 0 20px ${col};pointer-events:none;z-index:999998;left:${cX}px;top:${cY}px;transform:translate(-50%,-50%);`;
    document.body.appendChild(h); 
    
    const anim = h.animate([{ opacity: 1, transform: 'translate(-50%,-50%) scale(0.1)' }, { opacity: 0, transform: 'translate(-50%,-50%) scale(1.5)' }], { duration: animDur, easing: 'ease-out', fill: 'forwards' }); 
    anim.onfinish = () => h.remove();
}

// ================= 2. 3D 場景與宇宙背景 =================
const params = { rows: 12, cols: 14, radius: 65, cardW: 25, cardH: 30, stairFactor: 4.0 };
const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0x000000, 0.0004);
const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 1, 5000); 
scene.add(camera);
camera.position.set(0, 0, 120);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false }); renderer.setSize(window.innerWidth, window.innerHeight); renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); document.body.appendChild(renderer.domElement);
const pmremGenerator = new THREE.PMREMGenerator(renderer); pmremGenerator.compileEquirectangularShader();
const loader = new THREE.TextureLoader();
let escortUfos = [], asteroids = [], shootingAsteroids = [], ships = [], ufos = [], stars, cards = [], mouseX = 0, mouseY = 0, clickableCards = [];

scene.add(new THREE.AmbientLight(0xffffff, 0.4)); const sun = new THREE.DirectionalLight(0xffffff, 2.0); sun.position.set(200, 600, 400); scene.add(sun);
const rim = new THREE.PointLight(0xffffff, 5, 2000); rim.position.set(-400, 200, 300); scene.add(rim);

function createStarTex() { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const ctx = c.getContext('2d'); ctx.beginPath(); ctx.arc(32, 32, 30, 0, Math.PI * 2); ctx.fillStyle = 'white'; ctx.fill(); return new THREE.CanvasTexture(c); }

function initCosmos() {
  // 👇👇👇 從這裡開始替換，把原本產生 stars 的區塊換成這段 👇👇👇
  stars = new THREE.Group(); // 改成群組，用來裝不同尺寸的星星
  
  // 🔥 精心調配的三層星空：小(多)、中(適中)、大(少)
  const starLayers = [
      { count: 12000, size: 2.0 }, // 滿天細碎的遙遠小星星
      { count: 2500,  size: 4.5 }, // 稍微明顯的中等星星
      { count: 500,   size: 10.0 } // 🔥 你要的「幾顆比較大」的星星！數量少，點綴起來超有質感！
  ];

  starLayers.forEach(layer => {
      const sG = new THREE.BufferGeometry(), sP = []; 
      for (let i = 0; i < layer.count; i++) {
          sP.push(
              THREE.MathUtils.randFloatSpread(4000), 
              THREE.MathUtils.randFloatSpread(4000), 
              -400 - Math.random() * 3600 // 一樣保持在安全距離，確保不會貼在鏡頭上變超大白球
          );
      }
      sG.setAttribute('position', new THREE.Float32BufferAttribute(sP, 3)); 
      
      const pts = new THREE.Points(sG, new THREE.PointsMaterial({ 
          map: createStarTex(), 
          transparent: true, 
          size: layer.size, // 套用每一層專屬的大小
          depthWrite: false 
      })); 
      stars.add(pts);
  });
  scene.add(stars);
  
  for (let i = 0; i < 40; i++) { 
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(Math.random() * 15 + 5, 0), new THREE.MeshStandardMaterial({ color: 0x999999, flatShading: true, roughness: 0.8 })); 
      m.position.set(THREE.MathUtils.randFloatSpread(2000), THREE.MathUtils.randFloatSpread(2000), -800 - Math.random() * 1000); 
      asteroids.push({ 
          mesh: m, 
          rotSpeed: (Math.random() - 0.5) * 0.02,
          speed: 0.5 + Math.random() * 2.5 
      }); 
      scene.add(m); 
  }

  for (let i = 0; i < 6; i++) {
    const g = new THREE.Group(); const t = i % 3; let mG, wG, gC;
    if (t === 0) { gC = 0xC20015; mG = new THREE.ConeGeometry(20, 180, 8); wG = new THREE.ConeGeometry(40, 80, 4); } else if (t === 1) { gC = 0x00ccff; mG = new THREE.CylinderGeometry(25, 35, 160, 12); wG = new THREE.CylinderGeometry(10, 10, 120, 8); } else { gC = 0xaa00ff; mG = new THREE.CylinderGeometry(4, 8, 200, 8); wG = new THREE.BoxGeometry(60, 4, 15); }
    const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(gC).multiplyScalar(0.5), metalness: 0.8, roughness: 0.45, flatShading: true, emissive: 0x000000, envMapIntensity: 1.0 });
    const mB = new THREE.Mesh(mG, mat); mB.rotation.x = Math.PI / 2; g.add(mB); const mL = new THREE.LineSegments(new THREE.EdgesGeometry(mG), new THREE.LineBasicMaterial({ color: gC, transparent: true, opacity: 0.6 })); mL.rotation.x = Math.PI / 2; mL.scale.set(1.01, 1.01, 1.01); g.add(mL);
    if (t === 0) { const lw = new THREE.Mesh(wG, mat); lw.scale.set(1, 0.2, 1.5); lw.rotation.set(Math.PI / 2, 0, -0.5); lw.position.set(-30, 0, -30); g.add(lw); const rw = lw.clone(); rw.rotation.set(Math.PI / 2, 0, 0.5); rw.position.set(30, 0, -30); g.add(rw); } else if (t === 1) { const le = new THREE.Mesh(wG, mat); le.rotation.x = Math.PI / 2; le.position.set(-45, 0, -20); g.add(le); const re = le.clone(); re.position.set(45, 0, -20); g.add(re); } else { const w = new THREE.Mesh(wG, mat); w.position.set(0, 0, -50); g.add(w); const w2 = w.clone(); w2.rotation.z = Math.PI / 2; g.add(w2); }
    const e = new THREE.Mesh(new THREE.SphereGeometry(t === 1 ? 15 : 10, 16, 16), new THREE.MeshBasicMaterial({ color: gC })); e.position.z = t === 0 ? -90 : t === 1 ? -80 : -100; if (t === 1) { const e1 = e.clone(); e1.position.set(-45, 0, -60); g.add(e1); const e2 = e.clone(); e2.position.set(45, 0, -60); g.add(e2); } else { g.add(e); }
    const eL = new THREE.PointLight(gC, 15, 250); eL.position.z = -120; g.add(eL); let sX = THREE.MathUtils.randFloatSpread(2000); if (Math.abs(sX) < 180) sX = sX > 0 ? sX + 180 : sX - 180; g.position.set(sX, THREE.MathUtils.randFloatSpread(1000), -500 - Math.random() * 1500); ships.push({ group: g, engineLight: eL, speed: (0.4 + Math.random() * 0.4) * (t === 2 ? 1.5 : 1.0), pulseOffset: Math.random() * 10 }); scene.add(g);
  }
  // 🔥 製作探照燈的漸層光束貼圖 (讓光束邊緣柔和、往下漸漸消失)
  function createBeamTex() {
      const c = document.createElement('canvas'); c.width = 64; c.height = 256; const ctx = c.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, 'rgba(255,255,255,0.8)'); // 頂部最亮
      g.addColorStop(1, 'rgba(255,255,255,0)');   // 底部透明消失
      ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 256); return new THREE.CanvasTexture(c);
  }
  const beamTex = createBeamTex();

  const uC = [0xff0044, 0x00ff88, 0x00aaff];
  for (let i = 0; i < 6; i++) { 
      const g = new THREE.Group(); const cV = uC[i % 3]; 
      const uM = new THREE.MeshStandardMaterial({ color: new THREE.Color(cV).multiplyScalar(0.4), metalness: 0.9, roughness: 0.4, envMapIntensity: 1.5 }); 
      const d = new THREE.Mesh(new THREE.CylinderGeometry(45, 20, 10, 8), uM); g.add(d); 
      const dL = new THREE.LineSegments(new THREE.EdgesGeometry(d.geometry), new THREE.LineBasicMaterial({ color: cV, transparent: true, opacity: 0.5 })); dL.scale.set(1.02, 1.02, 1.02); g.add(dL); 
      const dm = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.9, roughness: 0.1, emissive: 0x111111 })); dm.position.y = 5; g.add(dm); 
      
      // 🔥 新增：VIP 專屬星際探照燈
      const beamGeo = new THREE.ConeGeometry(80, 1500, 32, 1, true); // 底部寬 80，長度 1500 的超巨大光錐
      beamGeo.translate(0, -750, 0); // 將旋轉中心移到光錐頂端 (飛碟底部)
      const beamMat = new THREE.MeshBasicMaterial({ map: beamTex, color: cV, transparent: true, opacity: 0.15, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
      const beamMesh = new THREE.Mesh(beamGeo, beamMat);
      
      const beamPivot = new THREE.Group(); // 創建一個關節來控制掃射角度
      beamPivot.position.y = -5; // 裝在飛碟下方
      beamPivot.add(beamMesh);
      g.add(beamPivot);

      // 🔥 完美場景調度：層次分明的燈光與背景巡邏
      if (i === 0 || i === 1) {
          // 💡 1 & 2號：左右護法，距離拉遠一點 (Z: -400)。這樣既能幫 LOGO 打光，玩家又能清楚看到飛碟本體！
          let dirX = (i === 0) ? -1 : 1;
          g.position.set(dirX * (200 + Math.random() * 100), 200 + Math.random() * 100, -400 - Math.random() * 100);
      } else if (i === 2 || i === 3) {
          // 🌌 3 & 4號：中層宇宙巡邏，在 LOGO 後方遊蕩，增加畫面的熱鬧度
          let dirX = (i === 2) ? -1 : 1;
          g.position.set(dirX * (350 + Math.random() * 200), 100 + Math.random() * 200, -800 - Math.random() * 200);
      } else {
          // 🌌 5 & 6號：深空背景點綴，讓宇宙看起來非常遼闊
          g.position.set(THREE.MathUtils.randFloatSpread(1500), Math.random() * 300, -1200 - Math.random() * 400);
      } 
      ufos.push({ 
          group: g, discLine: dL, color: cV, angle: Math.random() * Math.PI * 2, speed: 0.01 + Math.random() * 0.02, pulseOffset: Math.random() * 10,
          beamPivot: beamPivot, sweepSpeed: 0.5 + Math.random() * 1.5, sweepOffset: Math.random() * Math.PI * 2 // 每個飛碟的掃射速度與節奏不同
      }); 
      scene.add(g); 
  }
  scene.environment = pmremGenerator.fromScene(scene).texture;
}
initCosmos();

const textGroup = new THREE.Group(); // 🔥 初始首頁狀態：將 3D 文字往上提，創造磅礡的英雄視角
textGroup.position.y = 10; 
scene.add(textGroup); 

// 👇 更新：優雅緩慢運鏡變數 (確保這段完全蓋掉舊的)
let targetLogoRotX = 0;
let targetLogoRotY = 0;
let currentLogoRotX = 0;
let currentLogoRotY = 0; 
let logoRotVelY = 0;     
let logoEntryTime = 0; 
// 👆

scene.add(textGroup); // (順便幫你把原本重複寫兩次的 scene.add 刪掉一個)

new FontLoader().load('../vendor/three/helvetiker_bold.typeface.json', font => { 
    const mat = new THREE.MeshStandardMaterial({ color: 0x00ffff, metalness: 0.8, emissive: 0x002222 });
    const lineMat = new THREE.LineBasicMaterial({ color: 0x00ffff, opacity: 0.5, transparent: true });
    
    const tG1 = new TextGeometry('PAANZ', { font: font, size: 12, height: 4, curveSegments: 12 }); tG1.center(); 
    const mesh1 = new THREE.Mesh(tG1, mat); mesh1.position.y = 8; 
    const line1 = new THREE.LineSegments(new THREE.EdgesGeometry(tG1), lineMat); line1.position.y = 8;
    textGroup.add(mesh1); textGroup.add(line1);
    
    const tG2 = new TextGeometry('GOTCHA', { font: font, size: 10, height: 4, curveSegments: 12 }); tG2.center(); 
    const mesh2 = new THREE.Mesh(tG2, mat); mesh2.position.y = -8; 
    const line2 = new THREE.LineSegments(new THREE.EdgesGeometry(tG2), lineMat); line2.position.y = -8;
    textGroup.add(mesh2); textGroup.add(line2);

    // ✅ 確保是加在 scene
    scene.add(textGroup); 
    
    // 首頁初始座標：場景中心稍微偏上
    textGroup.position.set(0, 10, 0);

    // 🔥 關鍵修復 1：等字體真的載入並產生後，才給予甩尾動能！確保玩家絕對看得到！
    currentLogoRotY = 0;      
    targetLogoRotY = 0;         // 目標是正面 (0)
    logoRotVelY = 0;            
    logoEntryTime = Date.now(); // 務必紀錄時間，否則 3 秒定格會失效
});

function bend(geo, r) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i); const a = x / r; p.setX(i, Math.sin(a) * r); p.setZ(i, r - Math.cos(a) * r); } p.needsUpdate = true; }
const rowGap = params.cardH + 8, totalH = params.rows * rowGap; const gridIds = [];

// ================= 3. 遊戲卡牌生成 =================
function createHollowFrameTexture() { 
    const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d'); 
    x.clearRect(0, 0, 256, 256); 
    
    // 🔥 1. 新增：整張卡片罩上一層半透明的極亮白光，直接與背景圖案區隔開來！
    x.fillStyle = 'rgba(255, 255, 255, 0.25)';
    x.fillRect(10, 10, 236, 236);
    
    // 🔥 2. 邊線加粗 (從 12 變 20)
    x.lineWidth = 20; 
    x.strokeStyle = '#ffffff'; 
    x.strokeRect(10, 10, 236, 236); 
    
    // 🔥 3. 角落的瞄準器也加粗 (從 16 變 24)
    x.lineWidth = 24; 
    x.beginPath(); x.moveTo(60, 10); x.lineTo(10, 10); x.lineTo(10, 60); x.moveTo(196, 10); x.lineTo(246, 10); x.lineTo(246, 60); x.moveTo(60, 246); x.lineTo(10, 246); x.lineTo(10, 196); x.moveTo(196, 246); x.lineTo(246, 246); x.lineTo(246, 196); x.stroke(); 
    return new THREE.CanvasTexture(c); 
}
const tIGeo = new THREE.PlaneGeometry(params.cardW + 6, params.cardH + 6, 32, 1); bend(tIGeo, params.radius - 2);

const targetColorHex = targetClicks === 100 ? 0x00aaff : 0x00ffaa;
const sharedTargetMat = new THREE.MeshBasicMaterial({ map: createHollowFrameTexture(), color: targetColorHex, transparent: true, opacity: 0.9, side: THREE.DoubleSide });

const mainGameGroup = new THREE.Group(); 
mainGameGroup.position.y = 3000; // 🔥 藏在超級高的天上
mainGameGroup.visible = false;   // 🔥 初始隱藏
scene.add(mainGameGroup);

for (let r = 0; r < params.rows; r++) {
  gridIds[r] = []; for (let c = 0; c < params.cols; c++) {
    const g = new THREE.Group(); const iG = new THREE.PlaneGeometry(params.cardW, params.cardH, 32, 1); bend(iG, params.radius);
    let cN, iD, a = 0; do { cN = Math.floor(Math.random() * 71); iD = false; a++; for (let dr = -2; dr <= 0; dr++) { for (let dc = -2; dc <= 2; dc++) { if (dr === 0 && dc >= 0) continue; let cR = r + dr; if (cR < 0) continue; let cC = (c + dc + params.cols) % params.cols; if (gridIds[cR] !== undefined && gridIds[cR][cC] === cN) { iD = true; break; } } if (iD) break; } if (a > 100) iD = false; } while (iD); gridIds[r][c] = cN;
    const cId = cN.toString().padStart(2, '0'); const iLI = Math.random() > 0.5; const sS = iLI ? 'left' : 'right'; const tex = loader.load(`myimg/gotcha/base-shaky-${cId}-${sS}.png`); tex.colorSpace = THREE.SRGBColorSpace;
    const imgMat = new THREE.MeshBasicMaterial({ map: tex, color: 0xB1B1B1, transparent: true, opacity: 1.0, alphaTest: 0.5, side: THREE.DoubleSide }); const cM = new THREE.Mesh(iG, imgMat); g.add(cM); clickableCards.push(cM);
    const tF = new THREE.Mesh(tIGeo, sharedTargetMat); tF.position.z = -2; tF.visible = false; g.add(tF); let fO = null, sL = null;
    if (Math.random() > 0.2) { const w = params.cardW + 2, h = params.cardH + 2; const pts = []; for (let i = 0; i <= 32; i++)pts.push(new THREE.Vector3(-w / 2 + (w * i / 32), -h / 2, 0)); pts.push(new THREE.Vector3(w / 2, h / 2, 0)); for (let i = 0; i <= 32; i++)pts.push(new THREE.Vector3(w / 2 - (w * i / 32), h / 2, 0)); pts.push(new THREE.Vector3(-w / 2, -h / 2, 0)); const fG = new THREE.BufferGeometry().setFromPoints(pts); bend(fG, params.radius - 5); fO = new THREE.Line(fG, new THREE.LineBasicMaterial({ color: 0x00ffff, transparent: true, opacity: 0.7 })); fO.position.z = -5; g.add(fO); }
    if (Math.random() > 0.5) { const sG = new THREE.PlaneGeometry(params.cardW, 1, 32, 1); bend(sG, params.radius - 0.2); sL = new THREE.Mesh(sG, new THREE.MeshBasicMaterial({ color: 0x00ffff, transparent: true, opacity: 0.3, side: THREE.DoubleSide })); g.add(sL); }
    cM.userData = { id: cId, isLeft: iLI, baseMat: imgMat, tFrame: tF, wrongShakeTimer: 0 }; 
    g.userData = { baseAngle: (c / params.cols) * Math.PI * 2, baseY: (r - (params.rows / 2)) * rowGap, offset: Math.random() * Math.PI * 2 }; 
    mainGameGroup.add(g); 
    cards.push({ group: g, imgMat: imgMat, frameObj: fO, scanLine: sL });
  }
}

// ================= 4. 轉蛋系統與保底商店特效 =================
const gachaGroup = new THREE.Group(); 
const gachaBackdrop = new THREE.Mesh(new THREE.PlaneGeometry(1000, 1000), new THREE.MeshBasicMaterial({color:0x000000, transparent:true, opacity:0.85, depthTest:false}));
gachaBackdrop.renderOrder = 998; gachaBackdrop.position.z = -10; gachaGroup.add(gachaBackdrop);

const gW = 18, gH = 20; 
const gachaGeo = new THREE.PlaneGeometry(gW, gH);
const defaultGachaTex = loader.load('myimg/gotcha/shaky-white-center.png'); defaultGachaTex.colorSpace = THREE.SRGBColorSpace;
const gachaMat = new THREE.MeshBasicMaterial({map:defaultGachaTex, transparent:true, side:THREE.DoubleSide, depthTest:false});
const gachaCardMesh = new THREE.Mesh(gachaGeo, gachaMat); gachaCardMesh.renderOrder = 999; gachaGroup.add(gachaCardMesh);

const frameGeo = new THREE.PlaneGeometry(gW + 1.5, gH + 1.5); 
const frameLine = new THREE.Mesh(frameGeo, new THREE.MeshBasicMaterial({color:0x00ffff, transparent:true, opacity:1}));
frameLine.position.z = -0.05; frameLine.renderOrder = 998; 
gachaCardMesh.add(frameLine);

function createGlareTex() {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 1024, 0); 
    // 🔥 舒適的滿版光影漸層，徹底解決邊緣破圖斷掉的問題
    g.addColorStop(0, 'rgba(255,255,255,0)'); 
    g.addColorStop(0.2, 'rgba(255,255,255,0.1)'); 
    g.addColorStop(0.5, 'rgba(255,255,255,0.6)'); // 柔和的反光中心
    g.addColorStop(0.8, 'rgba(255,255,255,0.1)'); 
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 1024, 128); 
    return new THREE.CanvasTexture(c);
}
const glareTex = createGlareTex(); glareTex.wrapS = THREE.RepeatWrapping; 
const glareMat = new THREE.MeshBasicMaterial({ map: glareTex, color: 0xffffff, transparent: true, opacity: 0, depthTest: false, blending: THREE.AdditiveBlending });
const glareMesh = new THREE.Mesh(new THREE.PlaneGeometry(gW + 1.5, gH + 1.5), glareMat);
glareMesh.position.z = 0.05; glareMesh.renderOrder = 1001; gachaCardMesh.add(glareMesh);

function createLaserTex() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 256, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.15, 'rgba(255,255,255,0.7)'); g.addColorStop(0.5, 'rgba(255,255,255,1)'); g.addColorStop(0.85, 'rgba(255,255,255,0.7)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 256, 64); return new THREE.CanvasTexture(c);
}

const effectGroup = new THREE.Group(); effectGroup.position.z = 0.1; gachaCardMesh.add(effectGroup);

// 🔥 變小、變細的「內側」完美繞圈流光
function createTraceTex() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 32; const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 256, 0); 
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 256, 32); return new THREE.CanvasTexture(c);
}
const traceGlowMat = new THREE.MeshBasicMaterial({ map: createTraceTex(), color: 0xffffff, transparent: true, opacity: 0, depthTest: false, blending: THREE.AdditiveBlending });
const traceGlow = new THREE.Mesh(new THREE.PlaneGeometry(10, 0.6), traceGlowMat); 
traceGlow.position.z = 0.1;
gachaCardMesh.add(traceGlow);

const scanGroup = new THREE.Group(); 

// 🔥 共用的雷射材質 (使用 NormalBlending 保證顏色絕對精準，不會變白變藍)
const scanLineMat = new THREE.MeshBasicMaterial({ color: 0x00ffff, transparent: true, opacity: 0, depthTest: false, blending: THREE.NormalBlending });

// 🔥 1. 實體主掃描線 (取代原本會變色的發光底圖，這條是中間最清楚的線)
const scanCenterLine = new THREE.Mesh(new THREE.PlaneGeometry(gW - 2, 0.4), scanLineMat);
scanGroup.add(scanCenterLine);

// 🔥 2. 故障感雷射群 (圍繞在主線旁邊跳動的雜訊)
const laserStrips = [];
for(let i=0; i<15; i++) {
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.2), scanLineMat);
    scanGroup.add(strip); laserStrips.push(strip);
}

scanGroup.renderOrder = 1000; effectGroup.add(scanGroup); gachaGroup.visible = false; scene.add(gachaGroup);

// 🔥 保底兌換商店 UI
const shopModal = document.createElement('div');
shopModal.id = 'soul-shop-modal'; // ✅ 新增這行：給大外框 ID
shopModal.style.cssText = 'position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.85); z-index:2000; display:none; flex-direction:column; align-items:center; justify-content:center; backdrop-filter:blur(10px); opacity: 0; transition: opacity 0.3s ease;';

const shopTitle = document.createElement('h2');
shopTitle.id = 'soul-shop-title'; // ✅ 新增這行：給標題 ID
shopTitle.innerText = 'EXCHANGE YOUR SOUL SHARDS';
shopTitle.style.cssText = 'color:#fff; font-size:36px; font-weight:900; font-family:"Arial Black", sans-serif; margin-bottom:40px; text-shadow: 0 0 20px rgba(255,255,255,0.8);';
shopModal.appendChild(shopTitle);

const shopBtnContainer = document.createElement('div');
shopBtnContainer.id = 'soul-shop-buttons'; // ✅ 新增這行：給 3 顆按鈕的外套 ID
shopBtnContainer.style.cssText = 'display:flex; gap:30px; align-items:center;';
shopModal.appendChild(shopBtnContainer);

function createShopBtn(cost, text, colorHex) {
    const btn = document.createElement('button');
    btn.className = 'soul-shop-btn'; // ✅ 新增這行：給每一顆按鈕 Class
    btn.style.cssText = `padding: 25px 40px; font-size: 22px; font-weight: 900; color: #fff; background: rgba(0,0,0,0.6); border: 3px solid ${colorHex}; border-radius: 16px; cursor: pointer; font-family: "Arial Black", sans-serif; transition: all 0.3s ease; display: flex; flex-direction: column; align-items: center; gap: 15px; width: 320px; box-sizing: border-box;`;
    btn.innerHTML = `<span style="font-size:26px; text-shadow: 0 0 10px ${colorHex};">${text}</span><span style="font-size:18px; color:#ddd; background:rgba(255,255,255,0.1); padding:5px 15px; border-radius:20px;">💎 ${cost} SOUL SHARDS</span>`;
    return btn;
}

const btnShop10 = createShopBtn(10, 'COMMON<br>PAANZ', '#00ff00');
const btnShop50 = createShopBtn(100, 'RARE<br>PAANZ', '#00ffff');
const btnShop100 = createShopBtn(250, 'LEGENDARY<br>PAANZ', '#ff00aa');

const btnCloseShop = document.createElement('button');
btnCloseShop.id = 'btn-close-shop'; // ✅ 新增這行：給返回按鈕 ID
btnCloseShop.innerText = 'BACK';
btnCloseShop.style.cssText = 'margin-top: 50px; padding: 12px 50px; font-size: 20px; color: #fff; font-weight: bold; background: transparent; border: 2px solid #666; border-radius: 30px; cursor: pointer; font-family: "Arial Black", sans-serif; transition: 0.2s;';
btnCloseShop.onmouseover = () => { btnCloseShop.style.background = 'rgba(255,255,255,0.1)'; btnCloseShop.style.borderColor = '#fff'; };
btnCloseShop.onmouseout = () => { btnCloseShop.style.background = 'transparent'; btnCloseShop.style.borderColor = '#666'; };

shopBtnContainer.appendChild(btnShop10); 
shopBtnContainer.appendChild(btnShop50); 
shopBtnContainer.appendChild(btnShop100); 
shopModal.appendChild(btnCloseShop); 
document.body.appendChild(shopModal);

function updateShopBtnState(btn, cost, colorHex) {
    if (soulShards >= cost) {
        btn.style.borderColor = colorHex; btn.style.color = '#fff'; btn.style.boxShadow = `0 0 20px ${colorHex} inset, 0 0 20px rgba(${colorHex === '#00ff00' ? '0,255,0' : colorHex === '#00ffff' ? '0,255,255' : '255,0,170'}, 0.5)`; btn.style.opacity = '1'; btn.style.pointerEvents = 'auto'; btn.style.transform = 'scale(1)';
        btn.onmouseover = () => { btn.style.transform = 'scale(1.05) translateY(-5px)'; btn.style.boxShadow = `0 0 30px ${colorHex} inset, 0 0 40px ${colorHex}`; };
        btn.onmouseout = () => { btn.style.transform = 'scale(1)'; btn.style.boxShadow = `0 0 20px ${colorHex} inset, 0 0 20px rgba(${colorHex === '#00ff00' ? '0,255,0' : colorHex === '#00ffff' ? '0,255,255' : '255,0,170'}, 0.5)`; };
    } else {
        btn.style.borderColor = '#444'; btn.style.color = '#666'; btn.style.boxShadow = 'none'; btn.style.opacity = '0.5'; btn.style.pointerEvents = 'none'; btn.style.transform = 'scale(0.95)';
    }
}

function openShopModal() {
    shopModal.style.display = 'flex'; setTimeout(() => shopModal.style.opacity = '1', 10);
    updateShopBtnState(btnShop10, 10, '#00ff00'); updateShopBtnState(btnShop50, 100, '#00ffff'); updateShopBtnState(btnShop100, 250, '#ff00aa');
}
btnCloseShop.onclick = () => { shopModal.style.opacity = '0'; setTimeout(() => shopModal.style.display = 'none', 300); };

// 🔥 Gacha 與 UI 綁定區
const btnOkGacha = document.createElement('button');
btnOkGacha.id = 'btn-ok-gacha'; // ✅ 新增這行：發身分證給它！
btnOkGacha.innerText = 'OK';
btnOkGacha.style.cssText = 'position:absolute; bottom:12%; left:50%; transform:translateX(-50%); background:linear-gradient(180deg, #ffcc00, #ff8800); color:#fff; font-size:24px; font-weight:900; border:2px solid #fff; border-radius:8px; padding:6px 60px; cursor:pointer; box-shadow:0 0 20px #ffaa00; text-shadow: 1px 1px 3px rgba(0,0,0,0.5); z-index:1001; display:none; font-family:"Arial Black", sans-serif; transition: transform 0.2s, filter 0.2s;';
if (el('gacha-screen')) el('gacha-screen').appendChild(btnOkGacha);

const btnEnterGacha = document.getElementById('btn-enter-gacha');
const btnLeaveGacha = document.getElementById('btn-leave-gacha');
const btnRollGacha = document.getElementById('btn-roll-gacha');
const gachaScreen = document.getElementById('gacha-screen');
const prizeTextEl = document.getElementById('gacha-result-text');

btnOkGacha.addEventListener('mouseover', () => { btnOkGacha.style.transform = 'translateX(-50%) scale(1.05)'; btnOkGacha.style.filter = 'brightness(1.2)'; }); 
btnOkGacha.addEventListener('mouseout', () => { btnOkGacha.style.transform = 'translateX(-50%) scale(1)'; btnOkGacha.style.filter = 'brightness(1)'; });
btnOkGacha.addEventListener('click', () => { 
    btnOkGacha.style.display = 'none'; 
    if(prizeTextEl) prizeTextEl.classList.add('hidden'); 

    // 🔥 關閉視窗時：隱藏 3D 碎片，並恢復 2D 卡片的透明度！
    if (typeof soulShard !== 'undefined') soulShard.visible = false; 
    gachaMat.opacity = 1.0;    
    gachaMat.map = defaultGachaTex; 
    gachaMat.needsUpdate = true; 
    
    // 🔥 恢復雷射與外框 (為下一次正常抽卡做準備)
    frameLine.visible = true;
    traceGlow.visible = true;
    scanGroup.visible = true;
    glareMesh.visible = true;

    currentPrizeHex = 0x00ffff; 
    gachaState = 'IDLE'; 
    isJackpotDance = false; 
    if (jackpotTimeout) { clearTimeout(jackpotTimeout); jackpotTimeout = null; } 
    updateGachaUI(); 
    if (document.querySelector('.gacha-footer')) document.querySelector('.gacha-footer').style.display = 'flex'; 
});

function executeRoll(forceLegendary = false) {
  if (!forceLegendary) { if (gachaTokens <= 0 || gachaState !== 'IDLE') return; gachaTokens--; localStorage.setItem('shaky_tokens', gachaTokens); } else { if (gachaState !== 'IDLE') return; }
  gachaState = 'WINDUP'; windupTimer = 0; gachaSpinSpeed = 1.0; if(prizeTextEl) prizeTextEl.classList.add('hidden'); isJackpotDance = false; gachaCardMesh.scale.set(1, 1, 1); currentPrizeHex = 0x00ffff; updateGachaUI(); 
  const r = forceLegendary ? 0.005 : Math.random(); let pT, pTxt, pUrl, pC, isShardReward = false, rollId = null;
  
  // 0.5% 萬聖節 (0.005)
  if (r < 0.005) { 
      pT = 'LEGENDARY'; pTxt = '✨ LEGENDARY HALLOWEEN PAANZ! ✨'; pC = '#ff00aa'; pendingPrizeHex = 0xff00aa; 
      rollId = String(Math.floor(Math.random() * 10) + 30).padStart(2, '0'); // 30-39
  } 
  // 4.5% 稀有 (累加至 0.05)
  else if (r < 0.05) { 
      pT = 'RARE'; pTxt = '⭐ RARE PAANZ OBTAINED!'; pC = '#00ffff'; pendingPrizeHex = 0x00ffff; 
      rollId = String(Math.floor(Math.random() * 25) + 46).padStart(2, '0'); // 46-70
  } 
  // 20% 基本 (累加至 0.25)
  else if (r < 0.25) { 
      pT = 'COMMON'; pTxt = '⭐ COMMON PAANZ UNLOCKED'; pC = '#00ff00'; pendingPrizeHex = 0x00ff00; 
      let cRand = Math.floor(Math.random() * 36);
      if (cRand < 30) rollId = String(cRand).padStart(2, '0');
      else rollId = String(cRand - 30 + 40).padStart(2, '0');
  } 
  // 剩下 75% 都是靈魂碎片
  else { 
      isShardReward = true; pT = 'SHARD'; pTxt = 'SOUL SHARD ACQUIRED'; pC = '#cc00ff'; pendingPrizeHex = 0xcc00ff; 
  }
  
  pUrl = rollId ? `myimg/gotcha/base-shaky-${rollId}-right.png` : `myimg/gotcha/shaky-white-center.png`; 
  triggerGachaAnimation(pUrl, pTxt, pC, pT, isShardReward, rollId);
}

function executeGuaranteedRoll(cost, rarityType) {
    if (soulShards < cost || gachaState !== 'IDLE') return;
    soulShards -= cost; localStorage.setItem('shaky_shards', soulShards); gachaState = 'WINDUP'; updateGachaUI(); shopModal.style.opacity = '0'; setTimeout(() => shopModal.style.display = 'none', 300);
    windupTimer = 0; gachaSpinSpeed = 1.0; if(prizeTextEl) prizeTextEl.classList.add('hidden'); isJackpotDance = false; gachaCardMesh.scale.set(1, 1, 1); currentPrizeHex = 0x00ffff; let pT, pTxt, pC, rollId = null;
    
    if (rarityType === 'COMMON') { 
        pT = 'COMMON'; pTxt = '⭐ COMMON PAANZ UNLOCKED!'; pC = '#00ff00'; pendingPrizeHex = 0x00ff00; 
        let cRand = Math.floor(Math.random() * 36);
        if (cRand < 30) rollId = String(cRand).padStart(2, '0');
        else rollId = String(cRand - 30 + 40).padStart(2, '0');
    } 
    else if (rarityType === 'RARE') { 
        pT = 'RARE'; pTxt = '⭐ RARE PAANZ OBTAINED!'; pC = '#00ffff'; pendingPrizeHex = 0x00ffff; 
        rollId = String(Math.floor(Math.random() * 25) + 46).padStart(2, '0');
    } 
    else if (rarityType === 'LEGENDARY') { 
        pT = 'LEGENDARY'; pTxt = '✨ LEGENDARY PAANZ UNLOCKED! ✨'; pC = '#ff00aa'; pendingPrizeHex = 0xff00aa; 
        rollId = String(Math.floor(Math.random() * 10) + 30).padStart(2, '0');
    }
    
    triggerGachaAnimation(`myimg/gotcha/base-shaky-${rollId}-right.png`, pTxt, pC, pT, false, rollId);
}

btnShop10.onclick = () => executeGuaranteedRoll(10, 'COMMON'); btnShop50.onclick = () => executeGuaranteedRoll(100, 'RARE'); btnShop100.onclick = () => executeGuaranteedRoll(250, 'LEGENDARY');

function triggerGachaAnimation(pUrl, pTxt, pC, pT, isShardReward, rollId) {
    setTimeout(() => {
        loader.load(pUrl, (lT) => {
            lT.colorSpace = THREE.SRGBColorSpace;
            let sd = setInterval(() => {
                gachaSpinSpeed *= 0.85;
                if (gachaSpinSpeed < 0.02) {
                    clearInterval(sd);
                    gachaState = 'REVEALED';
                    revealTimer = 0;
                    playUISound(gachaGetSound);
                    
                    gachaSpinSpeed = 0;
                    gachaCardMesh.rotation.y = 0;
                    gachaMat.map = lT;
                    gachaMat.needsUpdate = true;
                    gachaScaleBump = 1.0;
                    currentPrizeHex = pendingPrizeHex;

                    if (isShardReward) {
                        soulShards++;
                        localStorage.setItem('shaky_shards', soulShards);
                        if (typeof soulShard !== 'undefined') soulShard.visible = true; 
                        gachaMat.opacity = 0; 
                        
                        // 🔥 抽到碎片時：強制隱藏卡片外框、雷射掃描、反光！
                        frameLine.visible = false;
                        traceGlow.visible = false;
                        scanGroup.visible = false;
                        glareMesh.visible = false;
                    } else if (rollId) {
                        if (typeof soulShard !== 'undefined') soulShard.visible = false;
                        gachaMat.opacity = 1.0;
                        
                        // 🔥 抽到角色時：確保外框與雷射正常顯示
                        frameLine.visible = true;
                        traceGlow.visible = true;
                        scanGroup.visible = true;
                        glareMesh.visible = true;
                        
                        unlockShaky(rollId);
                    }

                    updateGachaUI();
                    
                    if(gachaScreen) gachaScreen.classList.add('flash');
                    setTimeout(() => { if(gachaScreen) gachaScreen.classList.remove('flash'); }, 500);
                    
                    if(prizeTextEl) {
                        prizeTextEl.innerText = pTxt;
                        prizeTextEl.style.color = pC;
                        prizeTextEl.style.textShadow = `0 0 20px ${pC}`;
                        prizeTextEl.classList.remove('hidden');
                    }
                    
                    if (pT === 'LEGENDARY') {
                        isJackpotDance = true;
                        jackpotTimeout = setTimeout(() => { isJackpotDance = false; }, 5000);
                    }
                    
                    btnOkGacha.style.display = 'block';
                    if (document.querySelector('.gacha-footer')) document.querySelector('.gacha-footer').style.display = 'none';
                }
            }, 40);
        });
    }, 3200);
}

updateGachaUI(); // 確保初始載入時同步數字

const shardCountEl = document.getElementById('shard-count');
if (shardCountEl && shardCountEl.parentElement) { shardCountEl.parentElement.addEventListener('click', () => { if (soulShards >= 10 && gachaState === 'IDLE' && inGachaMode) openShopModal(); }); }


// 建立靈魂碎片的 3D 模型
// 1. 建立幾何體 (維持 20 面體)
const shardGeometry = new THREE.IcosahedronGeometry(3.5, 0);
shardGeometry.scale(0.8, 1.8, 0.8);

// 2. 建立材質 (🔥 完美融合：保留高對比金屬感，但把內部能量光芒提亮！)
const shardMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x7700cc,          // 稍微提亮基底，變成高飽和的皇家紫
    emissive: 0x2d004d,       // 找回上一版的亮：增強內部的自發光顏色
    emissiveIntensity: 1.2,   // 🔥 亮度拉高到 1.2！讓整顆水晶看起來蘊含強大能量
    roughness: 0.0,           // 保持絕對光滑的鏡面感
    metalness: 0.7,           // 🔥 保持 0.7 高金屬感：這是讓暗部沉得下去、反光又極度銳利的關鍵！
    transparent: true,
    opacity: 0.85,            // 扎實的半透明感
    clearcoat: 1.0,           // 表面最亮的鑽石高光
    clearcoatRoughness: 0.0,
    side: THREE.DoubleSide
});

// 3. 組合群組
const soulShard = new THREE.Group();

const shardMesh = new THREE.Mesh(shardGeometry, shardMaterial);
shardMesh.renderOrder = 1005; // 確保在最上層
soulShard.add(shardMesh); // 這是 soulShard.children[0]

// 🔥 燈光一樣維持 300 超強亮度，負責打出刺眼的白色切面反光
const topLight = new THREE.PointLight(0xffffff, 300, 30); 
topLight.position.set(3, 4, 3); 
soulShard.add(topLight);

const bottomLight = new THREE.PointLight(0xff00ff, 300, 30); 
bottomLight.position.set(-3, -4, 3);
soulShard.add(bottomLight);

soulShard.position.set(0, 0, 2.0); 
soulShard.userData.initialY = soulShard.position.y;
soulShard.visible = false;
gachaCardMesh.add(soulShard);

// ================= 圖鑑系統 UI 邏輯 =================
const btnGallery = document.getElementById('btn-gallery');
const galleryUi = document.getElementById('gallery-ui');
const btnLeaveGallery = document.getElementById('btn-leave-gallery');
const filterBtns = document.querySelectorAll('.filter-btn');
const btnParty = document.getElementById('btn-party-mode');

// ================= 轉蛋與圖鑑 UI 點擊事件 (含隱藏漢堡選單) =================
const headerMenu = document.querySelector('header'); // 抓取漢堡選單的老大

if (btnEnterGacha) btnEnterGacha.addEventListener('click', () => { 
    inGachaMode = true; 
    if(gachaScreen) gachaScreen.classList.remove('hidden'); 
    gachaGroup.visible = true; 
    if (gameUiEl) gameUiEl.classList.add('hidden'); 
    btnEnterGacha.classList.add('hidden'); 
    if(btnGallery) btnGallery.classList.add('hidden'); 
    if(headerMenu) headerMenu.classList.add('hidden'); // 🔥 進入轉蛋：藏漢堡
    
    gachaMat.map = defaultGachaTex; gachaMat.needsUpdate = true; 
    gachaCardMesh.rotation.y = 0; gachaCardMesh.scale.set(1, 1, 1); 
    if(prizeTextEl) prizeTextEl.classList.add('hidden'); 
    isJackpotDance = false; gachaState = 'IDLE'; 
    btnOkGacha.style.display = 'none'; 
    if (document.querySelector('.gacha-footer')) document.querySelector('.gacha-footer').style.display = 'flex'; 
    currentPrizeHex = 0x00ffff; updateGachaUI(); 
});

if (btnLeaveGacha) btnLeaveGacha.addEventListener('click', () => { 
    if (gachaState === 'SPINNING' || gachaState === 'WINDUP') return; 
    inGachaMode = false; 
    if(gachaScreen) gachaScreen.classList.add('hidden'); 
    gachaGroup.visible = false; isJackpotDance = false; 
    if (gameUiEl) gameUiEl.classList.remove('hidden'); 
    if(btnEnterGacha) btnEnterGacha.classList.remove('hidden'); 
    if(btnGallery) btnGallery.classList.remove('hidden'); 
    if(headerMenu) headerMenu.classList.remove('hidden'); // 🔥 離開轉蛋：還漢堡
    
    btnOkGacha.style.display = 'none'; 
    if(prizeTextEl) prizeTextEl.classList.add('hidden'); 
    gachaMat.map = defaultGachaTex; gachaMat.needsUpdate = true; 
    gachaState = 'IDLE'; 
    if (document.querySelector('.gacha-footer')) document.querySelector('.gacha-footer').style.display = 'flex'; 
    updateGachaUI(); 
});

if (btnRollGacha) btnRollGacha.addEventListener('click', () => executeRoll(false));

// --- 往下找到 btnGallery 的點擊事件 (大約 656 行) ---
if (btnGallery) {
    btnGallery.style.backgroundColor = 'rgba(0, 20, 40, 0.9)';
    btnGallery.style.border = '2px solid #00aaff';
    btnGallery.style.color = '#ffffff';
    btnGallery.style.boxShadow = '0 0 15px rgba(0, 170, 255, 0.5)';
    
    btnGallery.addEventListener('click', () => {
        inGalleryMode = true; gameActive = false;
        if(galleryUi) galleryUi.classList.remove('hidden'); if(gameUiEl) gameUiEl.classList.add('hidden');
        btnGallery.classList.add('hidden'); if(btnEnterGacha) btnEnterGacha.classList.add('hidden');
        if(headerMenu) headerMenu.classList.add('hidden'); // 🔥 進入圖鑑：藏漢堡
        
        mainGameGroup.visible = false; 
        htmlGalleryOverlay.style.display = 'flex'; 
        updateGalleryLayout();         
        updateGalleryStats();
    });
}
if (btnLeaveGallery) {
    btnLeaveGallery.addEventListener('click', () => {
        inGalleryMode = false; gameActive = true;
        if(galleryUi) galleryUi.classList.add('hidden'); if(gameUiEl) gameUiEl.classList.remove('hidden');
        if(btnGallery) btnGallery.classList.remove('hidden'); if(btnEnterGacha) btnEnterGacha.classList.remove('hidden');
        if(headerMenu) headerMenu.classList.remove('hidden'); // 🔥 離開圖鑑：還漢堡
        
        mainGameGroup.visible = true;  
        htmlGalleryOverlay.style.display = 'none';  
        
        isPartyMode = false; isShuffleMode = false;
        const btnPartyBtn = document.getElementById('btn-party-mode');
        const btnShuffleBtn = document.getElementById('btn-shuffle-party');
        if (btnPartyBtn) btnPartyBtn.classList.remove('active');
        if (btnShuffleBtn) btnShuffleBtn.classList.remove('active');
        stopPartyModeImages();
    });
}

// ================= 完美的 HTML/CSS 2D 分頁網格圖鑑系統 =================
const allGalleryData = [];
for (let i = 0; i <= 70; i++) { allGalleryData.push({ id: i.toString().padStart(2, '0') }); }

// 🔥 移除了跳動動畫與彩虹變色，只保留基礎樣式與圖層保護
const style = document.createElement('style');
style.innerHTML = `
    .gallery-item { overflow: hidden; } 
    .gallery-filters, #btn-leave-gallery, #btn-party-mode, .gallery-stats { z-index: 1000 !important; }
    .gallery-stats { 
        bottom: 150px !important; 
        font-size: 16px !important; 
        padding: 8px 20px !important; 
        border-width: 2px !important; 
        box-shadow: 0 0 10px rgba(255,0,170,0.6) !important; 
    }
    /* 🔥 圖鑑滑動專屬動畫 (平滑飛入) */
    @keyframes slideInFromRight { from { transform: translateX(80px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
    @keyframes slideInFromLeft { from { transform: translateX(-80px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
`;
document.head.appendChild(style);

const htmlGalleryOverlay = document.createElement('div');
htmlGalleryOverlay.id = 'shaky-html-gallery';
htmlGalleryOverlay.style.cssText = `
    position: absolute; top: 0; left: 0; width: 100%; height: 100%;
    z-index: 900; display: none; align-items: flex-start; justify-content: center;
    padding-top: 150px; user-select: none; 
    cursor: grab; /* 🔥 預設為「張開的手」，提示玩家可以抓取 */
`;
document.body.appendChild(htmlGalleryOverlay);

// ==========================================
// 🔥 升級：具備「物理拖曳跟隨」與「放開回彈」的滑動換頁系統
// ==========================================
function handleGallerySwipe() {
    const swipeThreshold = 80; // 拖曳超過 80px 才算確認換頁
    const deltaX = touchStartX - touchEndX;
    const track = document.getElementById('gallery-grid-track');

    if (track) {
        // 放開時恢復動畫過渡效果，讓它有「彈過去」的感覺
        track.style.transition = 'transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275), opacity 0.3s';
    }

    if (deltaX > swipeThreshold && currentPage < galleryTotalPages - 1) {
        // 往左拉夠遠 -> 飛向左邊消失 -> 進入下一頁
        if (track) { track.style.transform = `translateX(-100px)`; track.style.opacity = '0'; }
        setTimeout(() => {
            currentPage++;
            gallerySlideDirection = 'next';
            updateGalleryLayout();
        }, 150);
    } else if (deltaX < -swipeThreshold && currentPage > 0) {
        // 往右拉夠遠 -> 飛向右邊消失 -> 進入上一頁
        if (track) { track.style.transform = `translateX(100px)`; track.style.opacity = '0'; }
        setTimeout(() => {
            currentPage--;
            gallerySlideDirection = 'prev';
            updateGalleryLayout();
        }, 150);
    } else {
        // 滑動距離不夠 -> 原地回彈！
        if (track) track.style.transform = `translateX(0px)`;
    }
}

// 📱 手機/平板觸控事件
htmlGalleryOverlay.addEventListener('touchstart', (e) => {
    if (e.target.tagName.toLowerCase() === 'button' || e.target.closest('button')) return;
    isDraggingGallery = true;
    touchStartX = e.changedTouches[0].clientX;
    const track = document.getElementById('gallery-grid-track');
    if (track) {
        track.style.transition = 'none'; 
        track.style.animation = 'none'; // 🔥 關鍵修復：解除飛入動畫的鎖定，讓卡片完美跟隨手指！
    }
}, { passive: true });

htmlGalleryOverlay.addEventListener('touchmove', (e) => {
    if (!isDraggingGallery) return;
    currentDragX = e.changedTouches[0].clientX;
    const deltaX = currentDragX - touchStartX;
    const track = document.getElementById('gallery-grid-track');
    
    let moveX = deltaX;
    
    // 🔥 判斷是否為「撞牆邊界」(第一頁往右、最後一頁往左)
    let isBoundary = (currentPage === 0 && deltaX > 0) || (currentPage === galleryTotalPages - 1 && deltaX < 0);

    if (isBoundary) {
        // 1. 邊界狀態：從頭到尾都有強大阻力
        moveX = deltaX * 0.25;
    } else {
        // 2. 正常換頁狀態：超過 80px 的部分，開始產生橡皮筋阻力！
        if (deltaX > 80) {
            moveX = 80 + (deltaX - 80) * 0.25;
        } else if (deltaX < -80) {
            moveX = -80 + (deltaX + 80) * 0.25;
        }
    }

    // 3. 極限防護牆 (有了橡皮筋阻力，其實很難拉到 140，但留著做絕對防線)
    const maxDrag = 140;
    if (moveX > maxDrag) moveX = maxDrag;
    if (moveX < -maxDrag) moveX = -maxDrag;

    if (track) track.style.transform = `translateX(${moveX}px)`;
}, { passive: true });

htmlGalleryOverlay.addEventListener('touchend', (e) => {
    if (!isDraggingGallery) return;
    isDraggingGallery = false;
    touchEndX = e.changedTouches[0].clientX;
    handleGallerySwipe();
}, { passive: true });

// 🖱️ 電腦版滑鼠拖曳事件
htmlGalleryOverlay.addEventListener('mousedown', (e) => {
    if (e.target.tagName.toLowerCase() === 'button' || e.target.closest('button')) return;
    isDraggingGallery = true;
    touchStartX = e.clientX;
    htmlGalleryOverlay.style.cursor = 'grabbing'; // 🔥 滑鼠按下時，變成「握緊的拳頭」！
    
    const track = document.getElementById('gallery-grid-track');
    if (track) {
        track.style.transition = 'none'; 
        track.style.animation = 'none'; // 🔥 關鍵修復：解除飛入動畫的鎖定，讓卡片完美跟隨滑鼠！
    }
});

htmlGalleryOverlay.addEventListener('mousemove', (e) => {
    if (!isDraggingGallery) return;
    currentDragX = e.clientX;
    const deltaX = currentDragX - touchStartX;
    const track = document.getElementById('gallery-grid-track');
    
    let moveX = deltaX;
    
    // 🔥 判斷是否為「撞牆邊界」(第一頁往右、最後一頁往左)
    let isBoundary = (currentPage === 0 && deltaX > 0) || (currentPage === galleryTotalPages - 1 && deltaX < 0);

    if (isBoundary) {
        // 1. 邊界狀態：從頭到尾都有強大阻力
        moveX = deltaX * 0.25;
    } else {
        // 2. 正常換頁狀態：超過 80px 的部分，開始產生橡皮筋阻力！
        if (deltaX > 80) {
            moveX = 80 + (deltaX - 80) * 0.25;
        } else if (deltaX < -80) {
            moveX = -80 + (deltaX + 80) * 0.25;
        }
    }

    // 3. 極限防護牆
    const maxDrag = 140;
    if (moveX > maxDrag) moveX = maxDrag;
    if (moveX < -maxDrag) moveX = -maxDrag;

    if (track) track.style.transform = `translateX(${moveX}px)`;
});

htmlGalleryOverlay.addEventListener('mouseup', (e) => {
    if (!isDraggingGallery) return;
    isDraggingGallery = false;
    htmlGalleryOverlay.style.cursor = 'grab'; // 🔥 滑鼠放開時，恢復「張開的手」
    touchEndX = e.clientX;
    handleGallerySwipe();
});

htmlGalleryOverlay.addEventListener('mouseleave', () => {
    htmlGalleryOverlay.style.cursor = 'grab'; // 🔥 移出圖鑑範圍時，恢復預設游標
    if (isDraggingGallery) {
        isDraggingGallery = false;
        touchEndX = currentDragX; 
        handleGallerySwipe();
    }
});

// 🔥 完美群魔亂舞：每張卡片獨立隨機停留 1~10 秒！
function clearPartyTimers() {
    partyTimers.forEach(clearTimeout);
    partyTimers = [];
}

function startPartyModeImages() {
    clearPartyTimers();
    document.querySelectorAll('.gallery-item').forEach(item => {
        const id = item.getAttribute('data-id');
        const img = item.querySelector('.shaky-img');
        if (!img || !id) return;
        
        function partyCycle() {
            // 🔥 修復關鍵：只要兩種派對模式有「任何一個」開啟，就允許跳舞！
            if (!isPartyMode && !isShuffleMode) return; 
            
            // 步驟 1: 變成 motion.gif (群魔亂舞)
            img.src = `myimg/gotcha/base-shaky-${id}-motion.gif`;
            
            const motionDelay = 1000 + Math.random() * 9000; 
            
            const t1 = setTimeout(() => {
                // 🔥 修復關鍵：這裡也要雙重檢查
                if (!isPartyMode && !isShuffleMode) return;
                
                // 步驟 2: 時間到，變成 turn.png 轉頭
                img.src = `myimg/gotcha/base-shaky-${id}-turn.png`;
                
                const turnDelay = 500 + Math.random() * 1000; 
                const t2 = setTimeout(partyCycle, turnDelay);
                partyTimers.push(t2);
            }, motionDelay);
            
            partyTimers.push(t1);
        }
        
        const initialDelay = Math.random() * 1000;
        const timer = setTimeout(partyCycle, initialDelay);
        partyTimers.push(timer);
    });
}

function stopPartyModeImages() {
    clearPartyTimers();
    document.querySelectorAll('.gallery-item').forEach(item => {
        const id = item.getAttribute('data-id');
        const img = item.querySelector('.shaky-img');
        if(img && id) img.src = `myimg/gotcha/base-shaky-${id}-right.png`; 
    });
}

function updateGalleryLayout() {
    let unlockedShakys = JSON.parse(localStorage.getItem('shaky_collection') || '[]');

    // 🔥 新增：檢查各分類的解鎖數量，自動鎖定或解鎖按鈕
    let counts = { 'COMMON': 0, 'RARE': 0, 'LEGENDARY': 0 };
    unlockedShakys.forEach(id => {
        let r = getRarity(id);
        if (counts[r] !== undefined) counts[r]++;
    });

    document.querySelectorAll('.filter-btn').forEach(btn => {
        const fType = btn.getAttribute('data-filter');
        if (fType === 'ALL') return; // 「全部 SHAKY」按鈕永遠保持開啟
        
        // 🔥 如果現在是「群魔亂舞洗牌模式」，強制鎖定其他分類按鈕！
        if (isShuffleMode) {
            btn.style.opacity = '0.3';
            btn.style.pointerEvents = 'none';
            return;
        }

        if (counts[fType] === 0) {
            // 如果該分類解鎖數量為 0：反灰、變暗、禁止點擊與 Hover
            btn.style.opacity = '0.3';
            btn.style.pointerEvents = 'none'; 
            
            // 預防機制：如果玩家剛好停在這個分類卻被鎖定了，強制退回「全部」分類
            if (currentFilter === fType) {
                currentFilter = 'ALL';
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                document.querySelector('.filter-btn[data-filter="ALL"]').classList.add('active');
            }
        } else {
            // 如果該分類有解鎖：恢復正常明亮度與點擊功能
            btn.style.opacity = '1';
            btn.style.pointerEvents = 'auto'; 
        }
    });

    // 接下來是原本的過濾與渲染邏輯
    let filtered = [];
    let pages = [];

    if (isShuffleMode) {
        // 🔥 派對洗牌模式：直接使用我們打亂好的陣列，無腦照順序塞滿畫面！
        filtered = shuffledGallery.map(id => ({ id: id }));
        for (let i = 0; i < filtered.length; i += itemsPerPage) {
            pages.push(filtered.slice(i, i + itemsPerPage));
        }
    } else {
        // 接下來是原本的過濾與渲染邏輯 (正常模式)
        filtered = allGalleryData.filter(card => {
            if (currentFilter === 'ALL') return true;
            return getRarity(card.id) === currentFilter && unlockedShakys.includes(card.id);
        });
        
        filtered.sort((a, b) => {
            function getRWeight(id) {
                let r = getRarity(id);
                if (r === 'COMMON') return 1; if (r === 'RARE') return 2; if (r === 'LEGENDARY') return 3; return 4;
            }
            const wA = getRWeight(a.id); 
            const wB = getRWeight(b.id);
            if (wA !== wB) return wA - wB; 
            
            return parseInt(a.id) - parseInt(b.id); 
        });

        if (currentFilter === 'ALL') {
            let common = filtered.filter(c => getRarity(c.id) === 'COMMON');
            let rare = filtered.filter(c => getRarity(c.id) === 'RARE');
            let leg = filtered.filter(c => getRarity(c.id) === 'LEGENDARY');

            function chunkToPages(arr) {
                if (arr.length === 0) return;
                for (let i = 0; i < arr.length; i += itemsPerPage) {
                    pages.push(arr.slice(i, i + itemsPerPage));
                }
            }
            chunkToPages(common);
            chunkToPages(rare);
            chunkToPages(leg);
        } else {
            for (let i = 0; i < filtered.length; i += itemsPerPage) {
                pages.push(filtered.slice(i, i + itemsPerPage));
            }
        }
    }

    const totalPages = Math.max(1, pages.length);
    galleryTotalPages = totalPages; // 🔥 把總頁數存起來，給滑動換頁功能使用
    if (currentPage >= totalPages) currentPage = Math.max(0, totalPages - 1);
    const pageData = pages.length > 0 ? pages[currentPage] : [];

    // 🔥 如果是洗牌模式就顯示專屬標題，否則就照舊
    let currentCategoryName = isShuffleMode ? '🎶 PARTY SHUFFLE MODE 🎶' : 'PAANZ';
    if (!isShuffleMode && pageData.length > 0) {
        let r = getRarity(pageData[0].id);
        if (r === 'COMMON') currentCategoryName = 'COMMON PAANZ';
        if (r === 'RARE') currentCategoryName = 'RARE PAANZ';
        if (r === 'LEGENDARY') currentCategoryName = 'LEGENDARY PAANZ';
    }

    // 🔥 讀取剛剛拖曳或點擊時記錄的飛入方向
    let trackAnimation = '';
    if (gallerySlideDirection === 'next') trackAnimation = 'animation: slideInFromRight 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;';
    if (gallerySlideDirection === 'prev') trackAnimation = 'animation: slideInFromLeft 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;';
    gallerySlideDirection = 'none'; // 播完立刻重置

    let html = `
        <div style="width: 100%; max-width: 1000px; display: flex; align-items: center; justify-content: center; gap: 20px; pointer-events: auto;">
            
            <button id="gallery-prev-btn" style="background: transparent; border: none; color: #00ffff; font-size: 60px; cursor: pointer; visibility: ${currentPage > 0 ? 'visible' : 'hidden'}; text-shadow: 0 0 15px #00ffff; transition: transform 0.2s;">◀</button>
            
            <div style="width: 850px; display: flex; flex-direction: column;">
                
                <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 10px;">
                    <h1 style="margin: 0; text-align: left; color: #00ffff; font-size: 26px; font-family: 'Arial Black', sans-serif; text-shadow: 0 0 10px #00ffff;">PAANZ COLLECTION (PAGE ${currentPage + 1}/${Math.max(1, totalPages)})</h1>
                    <h2 style="margin: 0; color: #ffcc00; font-size: 20px; font-family: 'Arial Black', sans-serif; text-shadow: 0 0 10px #ffcc00;">${currentCategoryName}</h2>
                </div>
                
                <div id="gallery-grid-track" style="display: grid; grid-template-columns: repeat(5, 1fr); grid-template-rows: repeat(3, 1fr); gap: 12px; ${trackAnimation}">
    `;

    for (let i = 0; i < itemsPerPage; i++) {
        if (i < pageData.length) {
            const card = pageData[i];
            // 🔥 如果是洗牌模式，強制當作已解鎖 (不再顯示問號黑影)
            const isUnlocked = isShuffleMode ? true : unlockedShakys.includes(card.id);
            if (isUnlocked) {
                html += `
                    <div class="gallery-item" data-id="${card.id}" style="background: rgba(255,255,255,0.05); border-radius: 12px; padding: 10px; display: flex; align-items: center; justify-content: center; box-shadow: inset 0 0 15px rgba(0, 255, 255, 0.2); border: 1px solid rgba(0, 255, 255, 0.3); transition: transform 0.2s, box-shadow 0.2s; cursor: pointer; aspect-ratio: 1/1;">
                        <img src="myimg/gotcha/base-shaky-${card.id}-right.png" class="shaky-img" style="width: 100%; height: 100%; object-fit: contain; pointer-events: none;">
                    </div>
                `;
            } else {
                html += `
                    <div style="background: #1a1a1a; border-radius: 12px; border: 3px dashed #444; display: flex; align-items: center; justify-content: center; aspect-ratio: 1/1;">
                        <span style="font-size: 60px; color: #444; font-family: 'Arial Black', sans-serif; font-weight: 900;">?</span>
                    </div>
                `;
            }
        } else {
            html += `<div style="aspect-ratio: 1/1;"></div>`;
        }
    }

    html += `
                </div>
            </div>

            <button id="gallery-next-btn" style="background: transparent; border: none; color: #00ffff; font-size: 60px; cursor: pointer; visibility: ${currentPage < totalPages - 1 ? 'visible' : 'hidden'}; text-shadow: 0 0 15px #00ffff; transition: transform 0.2s;">▶</button>
        </div>
    `;
    
    htmlGalleryOverlay.innerHTML = html;

    const prevBtn = document.getElementById('gallery-prev-btn');
    if (prevBtn) {
        prevBtn.addEventListener('click', () => { 
            if (currentPage > 0) { 
                currentPage--; 
                gallerySlideDirection = 'prev'; // 🔥 標記往左飛入
                updateGalleryLayout(); 
            } 
        });
        prevBtn.addEventListener('mouseover', () => prevBtn.style.transform = 'scale(1.2)');
        prevBtn.addEventListener('mouseout', () => prevBtn.style.transform = 'scale(1)');
    }
    const nextBtn = document.getElementById('gallery-next-btn');
    if (nextBtn) {
        nextBtn.addEventListener('click', () => { 
            if (currentPage < totalPages - 1) { 
                currentPage++; 
                gallerySlideDirection = 'next'; // 🔥 標記往右飛入
                updateGalleryLayout(); 
            } 
        });
        nextBtn.addEventListener('mouseover', () => nextBtn.style.transform = 'scale(1.2)');
        nextBtn.addEventListener('mouseout', () => nextBtn.style.transform = 'scale(1)');
    }

    // ==========================================
// 👇 替換 updateGalleryLayout() 裡面的卡片互動邏輯 👇
    document.querySelectorAll('.gallery-item').forEach(item => {
        const id = item.getAttribute('data-id');
        const img = item.querySelector('.shaky-img');
        if(!img) return;

        // 🔥 偵測系統：判斷玩家是不是使用觸控螢幕 (手機/平板)
        const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);

        if (isTouchDevice) {
            // 📱 手機專屬：方案 B 單指循環切換 (Tap Cycle)
            let tapState = 0; // 0:靜止, 1:搖動, 2:轉頭
            
            item.addEventListener('click', () => {
                if (isPartyMode || isShuffleMode) return; 
                
                tapState = (tapState + 1) % 3; // 狀態會在 0 -> 1 -> 2 -> 0 之間無限循環
                
                if (tapState === 1) {
                    // 點第 1 下：變成搖動 GIF，加上發光外框
                    img.src = `myimg/gotcha/base-shaky-${id}-motion.gif`;
                    item.style.transform = 'scale(1)'; 
                    item.style.boxShadow = '0 0 25px rgba(0, 255, 255, 0.8), inset 0 0 15px rgba(0, 255, 255, 0.5)';
                } else if (tapState === 2) {
                    // 點第 2 下：變成轉頭，卡片微微放大
                    img.src = `myimg/gotcha/base-shaky-${id}-turn.png`;
                    item.style.transform = 'scale(1.08)'; 
                } else {
                    // 點第 3 下：恢復成最原本靜止的樣子
                    img.src = `myimg/gotcha/base-shaky-${id}-right.png`;
                    item.style.transform = 'scale(1)';
                    item.style.boxShadow = 'inset 0 0 15px rgba(0, 255, 255, 0.2)';
                }
            });

        } else {
            // 💻 PC 專屬：完全維持你原本寫好的 Hover 與 Mousedown 邏輯！
            item.addEventListener('mouseenter', () => {
                if (isPartyMode || isShuffleMode) return; 
                img.src = `myimg/gotcha/base-shaky-${id}-motion.gif`;
                item.style.transform = 'scale(1)'; 
                item.style.boxShadow = '0 0 25px rgba(0, 255, 255, 0.8), inset 0 0 15px rgba(0, 255, 255, 0.5)';
            });
            item.addEventListener('mouseleave', () => {
                if (isPartyMode || isShuffleMode) return; 
                img.src = `myimg/gotcha/base-shaky-${id}-right.png`;
                item.style.transform = 'scale(1)';
                item.style.boxShadow = 'inset 0 0 15px rgba(0, 255, 255, 0.2)';
            });
            item.addEventListener('mousedown', () => {
                if (isPartyMode || isShuffleMode) return; 
                img.src = `myimg/gotcha/base-shaky-${id}-turn.png`;
                item.style.transform = 'scale(1.08)'; 
            });
            item.addEventListener('mouseup', () => {
                if (isPartyMode || isShuffleMode) return; 
                img.src = `myimg/gotcha/base-shaky-${id}-motion.gif`;
                item.style.transform = 'scale(1)'; 
            });
        }
    });
// 👆 替換到這行結束 👆
// ==========================================

    // 🔥 不管是綠色原地跳舞，還是粉紫洗牌跳舞，只要有其中一個開啟，就觸發跳舞動畫！
    if (isPartyMode || isShuffleMode) {
        startPartyModeImages();
    } else {
        stopPartyModeImages(); // 如果兩者都關閉，就停止跳舞
    }
}

if (btnGallery) {
    btnGallery.style.backgroundColor = 'rgba(0, 20, 40, 0.9)';
    btnGallery.style.border = '2px solid #00aaff';
    btnGallery.style.color = '#ffffff';
    btnGallery.style.boxShadow = '0 0 15px rgba(0, 170, 255, 0.5)';
    
    btnGallery.addEventListener('click', () => {
        inGalleryMode = true; gameActive = false;
        if(galleryUi) galleryUi.classList.remove('hidden'); if(gameUiEl) gameUiEl.classList.add('hidden');
        btnGallery.classList.add('hidden'); if(btnEnterGacha) btnEnterGacha.classList.add('hidden');
        
        mainGameGroup.visible = false; 
        
        htmlGalleryOverlay.style.display = 'flex'; 
        
        updateGalleryLayout();         
        updateGalleryStats();
    });
}
if (btnLeaveGallery) {
    btnLeaveGallery.addEventListener('click', () => {
        inGalleryMode = false; gameActive = true;
        if(galleryUi) galleryUi.classList.add('hidden'); if(gameUiEl) gameUiEl.classList.remove('hidden');
        if(btnGallery) btnGallery.classList.remove('hidden'); if(btnEnterGacha) btnEnterGacha.classList.remove('hidden');
        mainGameGroup.visible = true;  
        htmlGalleryOverlay.style.display = 'none';  
        
        // 🔥 退出圖鑑時，把兩種派對模式全部關閉、按鈕光暈熄滅！
        isPartyMode = false;
        isShuffleMode = false;
        const btnPartyBtn = document.getElementById('btn-party-mode');
        const btnShuffleBtn = document.getElementById('btn-shuffle-party');
        if (btnPartyBtn) btnPartyBtn.classList.remove('active');
        if (btnShuffleBtn) btnShuffleBtn.classList.remove('active');
        stopPartyModeImages();
    });
}
if (filterBtns) {
    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            filterBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentFilter = e.target.getAttribute('data-filter');
            currentPage = 0; 
            updateGalleryLayout();     
        });
    });
}
// ==========================================
// 🟢 1. 原地跳舞按鈕 (綠色單音符)
// ==========================================
if (btnParty) {
    btnParty.addEventListener('click', () => {
        isPartyMode = !isPartyMode; // 切換跳舞狀態
        isShuffleMode = false;      // 🔥 關鍵：只要按這顆，就強制關閉洗牌！
        
        btnParty.classList.toggle('active', isPartyMode);
        
        // 把另一顆按鈕的發光效果關掉
        const btnShuffleObj = document.getElementById('btn-shuffle-party');
        if (btnShuffleObj) btnShuffleObj.classList.remove('active');
        
        currentPage = 0; // 回到圖鑑第一頁
        updateGalleryLayout(); // 重新整理畫面
    });
}

// ==========================================
// 🟣 2. 隨機洗牌按鈕 (粉紫交錯箭頭)
// ==========================================
const btnShuffle = document.getElementById('btn-shuffle-party');
if (btnShuffle) {
    btnShuffle.addEventListener('click', () => {
        isShuffleMode = !isShuffleMode; // 切換洗牌狀態
        isPartyMode = false;            // 🔥 關鍵：只要按這顆，就強制關閉原地跳舞！
        
        btnShuffle.classList.toggle('active', isShuffleMode);
        
        // 把另一顆按鈕的發光效果關掉
        if (btnParty) btnParty.classList.remove('active');
        
        if (isShuffleMode) {
            // 🔥 強制切換回「全部 SHAKY」分類
            currentFilter = 'ALL';
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            const allBtn = document.querySelector('.filter-btn[data-filter="ALL"]');
            if (allBtn) allBtn.classList.add('active');

            // 如果開啟洗牌，就去抓取已解鎖的 SHAKY 並重新打亂陣列
            let unlocked = JSON.parse(localStorage.getItem('shaky_collection') || '[]');
            shuffledGallery = [...unlocked].sort(() => Math.random() - 0.5);
        }
        
        currentPage = 0; // 回到圖鑑第一頁
        updateGalleryLayout(); // 重新整理畫面
    });
}

// ================= 5. 目標系統與滑鼠/觸控互動 =================
let scroll = 0, targetScroll = 0;

// 🔥 新增：3D 圓柱滑動專用變數
let isPointerDown = false;
let pointerStartX = 0;
let pointerStartY = 0;
let lastPointerX = 0;
let lastPointerY = 0; // 🔥 新增這行
let pointerVelocity = 0;
let isSwipingCylinder = false;

// 電腦版：滾輪依然可以上下滾動
window.addEventListener('wheel', e => { 
    if (!inGachaMode && !inGalleryMode) { targetScroll += e.deltaY * 0.005; } 
}); 

// ============================================================
// 👇 替換 pickNewTarget 裡面的發牌邏輯 👇
function pickNewTarget() {
    if (!hasStarted || !gameActive || inGachaMode || inGalleryMode) { 
        targetTimer = setTimeout(pickNewTarget, 1000); 
        return; 
    }
    
    scene.updateMatrixWorld(true); 
    if (currentTargetCard) currentTargetCard.userData.tFrame.visible = false; 
    
    let currentPos = new THREE.Vector3(0, 0, 0);
    if (currentTargetCard) currentTargetCard.getWorldPosition(currentPos);
    
    let hellCards = [];    // 地獄牌：絕對在背面，或是極高/極低
    let comfortCards = []; // 舒適牌：正前方九宮格 (免滑動)
    let normalCards = [];  // 普通牌：側邊
  
    clickableCards.forEach(c => { 
        if (c === currentTargetCard) return; 
        const wP = new THREE.Vector3(); 
        c.getWorldPosition(wP); 
      
        if (wP.y < -130 || wP.y > 130) return; 
      
        // 距離防呆：太近的絕對不選
        let dist = wP.distanceTo(currentPos);
        if (dist < 45) return; 
        
        // 分類判定
        let isBack = wP.z < -20; // 圓柱背面
        let isExtremeY = wP.y > 80 || wP.y < -80; // 大怒神極高/極低
        let isFrontCenter = wP.z > 40 && wP.y > -60 && wP.y < 60; // 正前方九宮格

        if (isBack || isExtremeY) {
            hellCards.push(c);
        } else if (isFrontCenter) {
            comfortCards.push(c);
        } else {
            normalCards.push(c);
        }
    });
  
    let vP = []; 
    const r = Math.random(); 

    if (comfortZoneQuota <= 0) {
        // 🔥 額度用完，地獄模式啟動！100% 強制生成在背面或極端角落
        if (hellCards.length > 0) vP = hellCards;
        else vP = normalCards; // 極端防呆
    } else {
        // 還有額度時：40% 機率出現在舒適圈，60% 在地獄或普通
        if (r < 0.40 && comfortCards.length > 0) {
            vP = comfortCards;
        } else if (hellCards.length > 0) {
            vP = hellCards;
        } else if (normalCards.length > 0) {
            vP = normalCards;
        }
    }
  
    if (vP.length === 0) vP = clickableCards.filter(c => c !== currentTargetCard); 
    if (vP.length === 0) vP = clickableCards; 
  
    currentTargetCard = vP[Math.floor(Math.random() * vP.length)]; 
    
    // 🔥 結算舒適圈額度
    const chosenWP = new THREE.Vector3();
    currentTargetCard.getWorldPosition(chosenWP);
    if (chosenWP.z > 40 && chosenWP.y > -60 && chosenWP.y < 60) {
        comfortZoneQuota--; // 如果這張牌剛好在九宮格，扣除一次額度
    }

    // 🔥 血量下修：隨機 4 ~ 6 下 (Math.random() * 3 會產生 0, 1, 2，加上 4 就是 4, 5, 6)
    targetCardHP = Math.floor(Math.random() * 3) + 4; 
    currentTargetCard.userData.tFrame.visible = true; 
  
    // 🔥 逃跑時間極限縮短：只給 3 ~ 4 秒
    clearTimeout(targetTimer); 
    targetTimer = setTimeout(pickNewTarget, 3000 + Math.random() * 1000);
}
// 👆 到這裡結束 👆
// ============================================================

setTimeout(pickNewTarget, 800);

const raycaster = new THREE.Raycaster(); const mouseClick = new THREE.Vector2(); let hoveredCard = null;

// 🔴 階段 1：按下的瞬間 (可能是要滑動，也可能是要狂點)
window.addEventListener('pointerdown', e => {
  const dailyScreen = document.getElementById('daily-login-screen');
  if (!gameActive || inGachaMode || inGalleryMode || (dailyScreen && !dailyScreen.classList.contains('hidden'))) return; 
  
  isPointerDown = true;
  isSwipingCylinder = false; // 預設不是滑動
  pointerStartX = e.clientX;
  pointerStartY = e.clientY;
  lastPointerX = e.clientX;
  lastPointerY = e.clientY; // 🔥 新增這行
  pointerVelocity = 0;
});

// 🟡 階段 2：移動過程 (處理視角微調、滑動旋轉、Hover狀態)
window.addEventListener('pointermove', e => {
// 🔥 1. 攔截期：如果是「正在墜落」或「READY GO 期間」，全面鎖死滑鼠不准動！
  if (isDropping || (hasStarted && !gameActive)) {
      document.body.style.cursor = 'default'; // ✨ 強制洗白：掉落跟準備期間是正常箭頭
      return; 
  }

  // 🔥 2. 首頁期與遊戲期：前 3.5 秒不准動，之後允許 3D 視差
  const elapsed = Date.now() - logoEntryTime;
  if (!hasStarted && elapsed < 3500) {
      mouseX = 0;
      mouseY = 0;
  } else {
      // GO 之後，或者首頁 3.5 秒後，恢復滑鼠控制
      mouseX = (e.clientX - window.innerWidth / 2) * 0.08; 
      mouseY = (e.clientY - window.innerHeight / 2) * 0.08;
  }

// 👇 擷取完滑鼠位置後，判斷要不要阻擋後續的「遊戲卡片滑動」操作
  const dailyScreen = document.getElementById('daily-login-screen');
  if (!gameActive || inGachaMode || inGalleryMode || (dailyScreen && !dailyScreen.classList.contains('hidden'))) {
      // ✨ 終極防線：只要離開打擊狀態且不是在圖鑑裡，就把殘留的抓取手勢洗回正常箭頭！
      if (!inGalleryMode) document.body.style.cursor = 'default'; 
      return; 
  } 

  // 2. 處理 3D 圓柱拖曳旋轉
  if (isPointerDown) {
      const deltaX = e.clientX - lastPointerX;
      const deltaY = e.clientY - lastPointerY; // 🔥 抓取上下滑動的距離
      
      lastPointerX = e.clientX;
      lastPointerY = e.clientY; // 🔥 記錄最新的 Y
      pointerVelocity = deltaX; 

      if (Math.abs(e.clientX - pointerStartX) > 10 || Math.abs(e.clientY - pointerStartY) > 10) {
          isSwipingCylinder = true;
      }

      if (isSwipingCylinder) {
          // 🔥 終極手感融合：把左右(deltaX)和上下(deltaY)的力道結合在一起！
          // 現在玩家不僅可以左右滑，往上或往下滑也能像 PC 滾輪一樣轉動圓柱！
          targetScroll += (deltaX + deltaY * 1.5) * 0.06; 
      }
  }

// 3. 處理卡片 Hover 與游標狀態 (完美物理手感版)
  if (isSwipingCylinder) {
      // 🔥 狀態 A：正在大動作滑動圓柱 ➔ 絕對鎖死「握緊拳頭」
      document.body.style.cursor = 'grabbing'; 
      if (hoveredCard) { hoveredCard.scale.set(1, 1, 1); hoveredCard.material.opacity = 1.0; hoveredCard = null; }
  } else {
      // 狀態 B：未滑動，執行精準射線檢測
      mouseClick.x = (e.clientX / window.innerWidth) * 2 - 1; 
      mouseClick.y = -(e.clientY / window.innerHeight) * 2 + 1; 
      raycaster.setFromCamera(mouseClick, camera); 
      
      const visibleClickableCards = clickableCards.filter(c => {
          const worldPos = new THREE.Vector3();
          c.getWorldPosition(worldPos);
          return worldPos.z > 0; 
      });
      
      const i = raycaster.intersectObjects(visibleClickableCards);
      
      if (i.length > 0) { 
          const hM = i[0].object; 
          if (hM === currentTargetCard) { 
              // 🎯 指向目標大圖 ➔ 維持手指 (不管有沒有按住)
              document.body.style.cursor = 'pointer'; 
              if (hoveredCard !== hM) { 
                  if (hoveredCard) { hoveredCard.scale.set(1, 1, 1); hoveredCard.material.opacity = 1.0; } 
                  hoveredCard = hM; hoveredCard.scale.set(1.08, 1.08, 1.08); hoveredCard.material.opacity = 1.0; 
              } 
          } else { 
              // 🤚 指向普通卡片 ➔ 按下瞬間握拳，否則張開手
              document.body.style.cursor = isPointerDown ? 'grabbing' : 'grab'; 
          } 
      } else { 
          // 🌌 指向太空背景 ➔ 按下瞬間握拳，否則張開手
          document.body.style.cursor = isPointerDown ? 'grabbing' : 'grab'; 
          if (hoveredCard) { hoveredCard.scale.set(1, 1, 1); hoveredCard.material.opacity = 1.0; hoveredCard = null; } 
      }
  }
});

// 🟢 階段 3：放開的瞬間 (結算物理慣性 或 執行攻擊)
window.addEventListener('pointerup', e => {
  isPointerDown = false;
  const dailyScreen = document.getElementById('daily-login-screen');
  if (!gameActive || inGachaMode || inGalleryMode || (dailyScreen && !dailyScreen.classList.contains('hidden'))) return; 

  if (isSwipingCylinder) {
      // 情況 A：玩家剛剛在「滑動轉盤」 -> 給予物理慣性讓圓柱繼續溜一段
      let inertia = Math.max(-60, Math.min(60, pointerVelocity * 2.0));
      targetScroll += inertia * 0.06;
      
      // 🎯 關鍵修復：滑動結束後，立刻解除滑動鎖定，讓 Hover 偵測瞬間復活！
      isSwipingCylinder = false; 
      document.body.style.cursor = 'grab'; // 🔥 補上這行：放開瞬間，立刻恢復成張開的手！
  } else {
      // 情況 B：玩家只是「原地點擊」沒有滑動 -> 執行攻擊卡片！
      mouseClick.x = (e.clientX / window.innerWidth) * 2 - 1; 
      mouseClick.y = -(e.clientY / window.innerHeight) * 2 + 1; 
      raycaster.setFromCamera(mouseClick, camera); 
      const i = raycaster.intersectObjects(clickableCards);

      if (i.length > 0) {
          const hM = i[0].object; 
          if (hM === currentTargetCard) {
              // ✅ 擊中目標！
              const d = hM.userData; playUISound(hitSound); 
              
              currentCombo++; 
              
              if (currentCombo >= 100) cameraShakeIntensity = Math.max(cameraShakeIntensity, 35); 
              else if (currentCombo >= 50) cameraShakeIntensity = Math.max(cameraShakeIntensity, 25); 
              else if (currentCombo >= 30) cameraShakeIntensity = Math.max(cameraShakeIntensity, 15);
              else if (currentCombo >= 20) cameraShakeIntensity = Math.max(cameraShakeIntensity, 10);
              else if (currentCombo >= 10) cameraShakeIntensity = Math.max(cameraShakeIntensity, 5);
              
              showHaloEffect(e.clientX, e.clientY, '#00ffff', currentCombo); 
              showFloatingText(e.clientX, e.clientY, '+1', '#00ffaa', false, currentCombo); 
              
              targetCardHP--; currentClicks++; refreshHealthBar();
              
              if (currentClicks >= targetClicks) { clearInterval(timer); gameActive = false; setTimeout(() => showResult(true), 150); }
              
              d.isLeft = !d.isLeft; 
              loader.load(`myimg/gotcha/base-shaky-${d.id}-${d.isLeft ? 'left' : 'right'}.png`, (lT) => { lT.colorSpace = THREE.SRGBColorSpace; d.baseMat.map = lT; d.baseMat.needsUpdate = true; });
              
              // 找到這段判斷式：
              if (targetCardHP <= 0) { 
                  clearTimeout(targetTimer); 
                  currentTargetCard.userData.tFrame.visible = false; 
                  currentTargetCard = null; 
                  setTimeout(pickNewTarget, 200); 
              } else { 
                  clearTimeout(targetTimer); 
                  // 🔥 這裡改成 3000！只要停頓 3 秒沒打死，牌就直接跑掉！
                  targetTimer = setTimeout(pickNewTarget, 3000); 
              }
              
          } else if (currentTargetCard !== null) {
              // ❌ 點錯卡片！
              currentCombo = 0; 
              const wD = hM.userData; wD.wrongShakeTimer = 0.4; 
              if (lastWrongCard === hM) { madClickCount++; } else { madClickCount = 1; lastWrongCard = hM; }
              
              clearTimeout(madClickTimer); madClickTimer = setTimeout(() => { madClickCount = 0; lastWrongCard = null; }, 1500);
              
              // 找到點錯牌 (currentTargetCard !== null) 裡面的這段，直接替換：
              if (madClickCount >= 5) {
                  currentClicks = Math.max(0, currentClicks - 10); // 🔥 亂點重罰扣 10 分
                  showFloatingText(e.clientX, e.clientY, '-10', '#ff0000', true); 
                  playUISound(madClickAudio);
                  
                  loader.load(`myimg/gotcha/base-shaky-${wD.id}-turn.png`, (lT) => { 
                      lT.colorSpace = THREE.SRGBColorSpace; 
                      lT.repeat.x = -1; lT.offset.x = 1;  
                      wD.baseMat.map = lT; wD.baseMat.needsUpdate = true; 
                  }); 
                  
                  setTimeout(() => { 
                      loader.load(`myimg/gotcha/base-shaky-${wD.id}-${wD.isLeft ? 'left' : 'right'}.png`, (rT) => { 
                          rT.colorSpace = THREE.SRGBColorSpace; rT.repeat.x = 1; rT.offset.x = 0; 
                          wD.baseMat.map = rT; wD.baseMat.needsUpdate = true; 
                      }); 
                  }, 1000); 
                  
                  madClickCount = 0; lastWrongCard = null;
              } else { 
                  currentClicks = Math.max(0, currentClicks - 2); // 🔥 單次點錯扣 2 分
                  showFloatingText(e.clientX, e.clientY, '-2', '#ff3333'); 
                  playUISound(errorSound); 
              }
              refreshHealthBar();
          }
      }
  }
});

// 中斷處理 (例如滑動到一半突然跳出視窗)
window.addEventListener('pointercancel', e => {
  isPointerDown = false;
  isSwipingCylinder = false;
});

// ================= 6. 動畫渲染迴圈 =================
function animate(time) {
  requestAnimationFrame(animate); const t = time * 0.001;
// 🔥 重磅墜落物理運算 (毀滅級強化版)
    if (!hasStarted) {
        // 🔥 首頁階段：視角看向下方 (-8)，讓畫面整體的視覺重心往上抬升
        camera.lookAt(0, -8, 0);
    } else {
        // 遊戲開始後：視角恢復正中心，確保點擊卡片時座標精準
        camera.lookAt(0, 0, 0);
    }
  if (isDropping) {
      dropVelocity -= 20; 
      mainGameGroup.position.y += dropVelocity;
      mainGameGroup.scale.set(1.15, 0.7, 1.15); // 改成微微拉長就好 

     
      if (mainGameGroup.position.y <= 0) {
          mainGameGroup.position.y = 0;
          isDropping = false;
          hasStarted = true;

          setTimeout(() => {
        if(typeof window.spawnShakySparks === 'function') window.spawnShakySparks();
    }, 100);

          mainGameGroup.scale.set(1.05, 0.85, 1.05); // 改成微微壓扁，呈現金屬的剛性震動 
          
          // 🔥 震度稍微調降，因為我們等一下會讓它「震很久」，太強會頭暈
          cameraShakeIntensity = 120; 
          
          // 🔥 螢幕閃白效果：改為透明度 0.8，並且用 1.5 秒「緩慢淡出」，保留後方美麗的光影！
          const flash = document.createElement('div');
          flash.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:white;z-index:999999;opacity:0.8;transition:opacity 1.5s ease-out;pointer-events:none;';
          document.body.appendChild(flash);
          setTimeout(() => { flash.style.opacity = '0'; }, 100);
          setTimeout(() => { flash.remove(); }, 1600);

          setTimeout(() => { flash.remove(); }, 500);

// 👇👇👇 請完整複製這段，取代你原本 900 毫秒炸開的區塊 👇👇👇
          setTimeout(() => {
              // 1. 原本的爆炸震退 (完全保留)
              asteroids.forEach(a => {
                  let dirX = a.mesh.position.x > 0 ? 1 : -1; 
                  a.mesh.userData.velocity = new THREE.Vector3(dirX * (Math.random() * 12 + 8), Math.random() * 12 + 10, Math.random() * 8 + 5);
              });
              ufos.forEach(u => {
                  let dirX = u.group.position.x > 0 ? 1 : -1;
                  u.group.userData.velocity = new THREE.Vector3(dirX * (Math.random() * 12 + 8), Math.random() * 12 + 10, Math.random() * 8 + 5);
              });

              // 🔥 2. 獨立「羽毛物理系統」：解決所有被擋住、往左飛、太快的問題！
              setTimeout(() => {
                  const featherUfos = [];
                  [-1, 1].forEach(side => {
                      for(let i = 0; i < 10; i++) { // 左右各 5 台，共 10 台
                          const clone = ufos[i % ufos.length].group.clone();
                          
                          // 【解決擋住】拉到圓柱「前方」(Z=40~60)，絕對不會被擋住！
                          const zDepth = 300 + Math.random() * 10; 
                          
                          // 因為在圓柱前方離相機很近，必須縮積極小才有遠方錯覺
                          clone.scale.set(0.004, 0.004, 0.004); 
                          
                          // 【解決進場】精準在螢幕左右兩側上方，一下就看得到
                          const startX = side * (25 + Math.random() * 15); 
                          const startY = 45 + Math.random() * 10; 
                          
                          clone.position.set(startX, startY, zDepth);
                          clone.visible = false; // 初始隱藏
                          scene.add(clone);
                          
                          featherUfos.push({
                              mesh: clone,
                              delay: Math.random() * 4000, // 0~4秒隨機錯開掉落，不再是一整群！
                              yPos: startY,
                              xPhase: Math.random() * Math.PI * 2, // 隨機搖晃起點，不會再全部往左！
                              fallSpeed: 0.01 + Math.random() * 0.01, // 🔥 真正的落葉超慢速！
                              swayWidth: 0.02 + Math.random() * 0.02
                          });
                      }
                  });

                  // 🔥 啟動專屬物理引擎，完全不受原本飛碟颶風的干擾
                  const startTime = Date.now();
                  const featherTimer = setInterval(() => {
                      const now = Date.now();
                      let allDead = true;

                      featherUfos.forEach(f => {
                          if (now - startTime > f.delay) {
                              f.mesh.visible = true;
                              f.yPos -= f.fallSpeed;
                              f.xPhase += 0.02; 
                              
                              f.mesh.position.y = f.yPos;
                              // 左右如落葉般平緩搖晃
                              f.mesh.position.x += Math.sin(f.xPhase) * f.swayWidth;
                              // 加上微弱的自轉與傾斜，增加精緻感
                              f.mesh.rotation.y += 0.005;
                              f.mesh.rotation.z = Math.sin(f.xPhase) * 0.1;

                              if (f.yPos > -60) allDead = false; // 還沒掉出畫面底部
                          } else {
                              allDead = false; // 還在等出場
                          }
                      });

                      if (allDead) clearInterval(featherTimer); // 掉完自動關閉節省效能
                  }, 16); // 60FPS 完美順暢

              }, 2000); // 爆炸完 1.5 秒後開始飄落

          }, 900);
          
          slamSound.currentTime = 0; 
          slamSound.play().catch(e=>{});            
          createDropShockwave();

          // 🔥 電影級停頓：大圓柱落地後，留 4.5 秒給玩家看發光飛碟慢慢飄落！
          setTimeout(() => {
              if(gameUiEl) { gameUiEl.classList.remove('hidden'); gameUiEl.classList.add('ui-drop-in'); }
              if(btnEnterGacha) btnEnterGacha.classList.remove('hidden');
              if(btnGallery) btnGallery.classList.remove('hidden');

              // 👇 新增這兩行：時間到！讓漢堡選單跟著轉蛋按鈕一起出現 👇
              const headerEl = document.querySelector('header');
                if (headerEl) {
                    headerEl.classList.remove('hidden');
                    const menuContainer = document.querySelector('.menu-container');
                    if (menuContainer) {
                        menuContainer.classList.add('nav-is-active');
                    }
                }
              
              checkDailyLogin(); 
          }, 4500); 
      }
  } else {
      // 🔥 金屬剛性回彈：放慢回彈速度，展現沉重張力
      mainGameGroup.scale.x += (1.0 - mainGameGroup.scale.x) * 0.08;
      mainGameGroup.scale.y += (1.0 - mainGameGroup.scale.y) * 0.08;
      mainGameGroup.scale.z += (1.0 - mainGameGroup.scale.z) * 0.08;
  }

  // 🔥 雙重衝擊波擴散動畫 (放慢擴散與消失速度，讓衝擊波在畫面上停留超過 1 秒)
  if (typeof dropShockwave !== 'undefined' && dropShockwave) {
      dropShockwave.scale.x += 1.5;
      dropShockwave.scale.y += 1.5;
      dropShockwave.material.opacity -= 0.012; // 消失變慢
      if (dropShockwave.material.opacity <= 0) { scene.remove(dropShockwave); dropShockwave = null; }
  }
  if (typeof dropShockwave2 !== 'undefined' && dropShockwave2) {
      dropShockwave2.scale.x += 0.8;
      dropShockwave2.scale.y += 0.8;
      dropShockwave2.material.opacity -= 0.01; // 消失變慢
      if (dropShockwave2.material.opacity <= 0) { scene.remove(dropShockwave2); dropShockwave2 = null; }
  }

  if (inGalleryMode) {
      sun.color.setHex(0xffffff); rim.color.setHex(0xffffff);
  } else if (isJackpotDance) {
      sun.color.setHex(0xffffff); rim.color.setHex(0x00ffff);
  } else {
      sun.color.setHex(0xffffff); rim.color.setHex(0xffffff);
  }

  let sX = 0, sY = 0; 
  if (cameraShakeIntensity > 0) { 
      sX = (Math.random() - 0.5) * cameraShakeIntensity; 
      sY = (Math.random() - 0.5) * cameraShakeIntensity; 
      cameraShakeIntensity *= 0.96; 
      if (cameraShakeIntensity < 0.1) cameraShakeIntensity = 0; 
  } 

// 🔥 新增：智慧型電梯攝影機
  if (typeof camera.userData.baseY === 'undefined') camera.userData.baseY = 0;
  let desiredY = 0;
  
  if (hasStarted && !isDropping && currentTargetCard && currentTargetCard.parent && !inGachaMode && !inGalleryMode) {
      desiredY = currentTargetCard.parent.position.y;
      // 🔥 這裡！把原本的 +/- 80 改成 +/- 120，讓攝影機能爬得更高、降得更低！
      desiredY = Math.max(-120, Math.min(120, desiredY)); 
  }
  
  camera.userData.baseY += (desiredY - camera.userData.baseY) * 0.05;

  if (!inGalleryMode) {
      camera.position.x += (mouseX - camera.position.x) * 0.03 + sX; 
      // 攝影機不僅跟著滑鼠，還會跟著電梯 (baseY) 升降
      camera.position.y += (camera.userData.baseY - mouseY - camera.position.y) * 0.08 + sY; 
      
      // 🔥 關鍵修正：攝影機的視線 (lookAt) 也要跟著電梯升降！這樣畫面就會是完美的水平透視，絕不歪斜！
      camera.lookAt(0, camera.userData.baseY, 0); 
      
      camera.position.x -= sX; 
      camera.position.y -= sY;
  } else {
      camera.position.x += (0 - camera.position.x) * 0.05 + sX;
      camera.position.y += (0 - camera.position.y) * 0.05 + sY;
      camera.lookAt(0, 0, 0);
      camera.position.x -= sX;
      camera.position.y -= sY;
  }

  if (inGachaMode) {
    const o = new THREE.Vector3(0, 0, -45); o.applyQuaternion(camera.quaternion); gachaGroup.position.copy(camera.position).add(o); gachaGroup.lookAt(camera.position);
    
    // 🔥 設定主線和雜訊的共用顏色 (綠/紫/青色絕對精準同步)
    scanLineMat.color.setHex(currentPrizeHex);

    // 🔥 終極神級配置：賽博龐克 (Cyberpunk) 完美電子故障感

    // 1. 打破死板的主線：讓中間的主掃描線也有「長短收縮」與「粗細閃爍」的雜訊感！
    scanCenterLine.scale.x = 0.8 + Math.random() * 0.2; // 寬度在 80%~100% 之間瘋狂跳動，邊緣不再平整
    scanCenterLine.scale.y = 1.5 + Math.random() * 1.0; // 微微閃爍粗細

    // 2. 黃金比例的數位碎片
    laserStrips.forEach(strip => { 
        // 長度：有極短的「點」，也有中長度的「斷線」
        strip.scale.x = 0.2 + Math.random() * 1.5; 
        
        // 左右：完美限制在卡片框內，並且稍微往中間靠攏
        strip.position.x = (Math.random() - 0.5) * (gW - 0); 
        
        // 上下 (關鍵！)：90% 的碎片緊貼主線，10% 突然跳開，製造極致的壞軌感！
        let ySpread = Math.random() > 0.9 ? 2 : 0.8; 
        strip.position.y = (Math.random() - 0.5) * ySpread; 
        
        // 粗細：保持細緻，才會有高科技的精密感
        strip.scale.y = 1.5 + Math.random() * 0.8; 
    });

    // 平滑上下掃描主體 
    let scanY = Math.sin(t * 1.5) * (gH / 2 - 0); 
    scanGroup.position.y = scanY;

    let pulseAlpha = 0.3 + Math.abs(Math.sin(t * 3)) * 0.6; 
    let scanAlpha = 0.2 + Math.random() * 0.9; // 恢復正常的雷射閃爍亮度

    if (gachaState === 'WINDUP') {
        windupTimer += 0.016;
        if (windupTimer < 1.2) { gachaCardMesh.rotation.y += (0.6 - gachaCardMesh.rotation.y) * 0.05; } else if (windupTimer < 2.4) { gachaCardMesh.rotation.y += (-0.8 - gachaCardMesh.rotation.y) * 0.05; } else { gachaState = 'SPINNING'; }
        
        frameLine.material.opacity = pulseAlpha;
        frameLine.material.color.setHex(currentPrizeHex);
        
        scanLineMat.opacity = scanAlpha; // 啟動掃描線
        traceGlowMat.opacity = 0; 
        glareMat.opacity = 0; 
        
    } else if (gachaState === 'SPINNING') {
        gachaCardMesh.rotation.y -= gachaSpinSpeed; 
        
        frameLine.material.opacity = pulseAlpha;
        frameLine.material.color.setHex(currentPrizeHex);
        
        scanLineMat.opacity = scanAlpha; 
        traceGlowMat.opacity = 0;
        glareMat.opacity = 0;
        
} else if (gachaState === 'REVEALED') {
        // 🎯 1. 總時間：原本是 26.0，請改成 12.0 (5秒掃 + 7秒轉)
        revealTimer += 0.016; let cycle = revealTimer % 12.0; 
        
        frameLine.material.color.setHex(currentPrizeHex);
        traceGlowMat.color.setHex(currentPrizeHex);
        
        scanLineMat.opacity = scanAlpha * 0.8; 

        // 🎯 2. 掃描時間：原本是 20.0，請改成 5.0
        if (cycle < 5.0) { 
            gachaCardMesh.rotation.y += (0 - gachaCardMesh.rotation.y) * 0.1; 
            frameLine.material.opacity = 0.8; 
            glareMat.opacity = 0; 
            
            // 完美繞圈流光
            traceGlowMat.opacity = 1.0;
            let hw = (gW - 0.5) / 2; 
            let hh = (gH - 0.5) / 2; 
            let perimeter = 4 * hw + 4 * hh; 
            let p = (t * 35) % perimeter; 
            
            if (p < 2 * hw) { 
                traceGlow.position.set(-hw + p, hh, 0.1); 
                traceGlow.rotation.z = 0; 
            } else if (p < 2 * hw + 2 * hh) { 
                traceGlow.position.set(hw, hh - (p - 2 * hw), 0.1); 
                traceGlow.rotation.z = Math.PI / 2; 
            } else if (p < 4 * hw + 2 * hh) { 
                traceGlow.position.set(hw - (p - (2 * hw + 2 * hh)), -hh, 0.1); 
                traceGlow.rotation.z = 0; 
            } else { 
                traceGlow.position.set(-hw, -hh + (p - (4 * hw + 2 * hh)), 0.1); 
                traceGlow.rotation.z = Math.PI / 2; 
            }
            
        } else { 
            // ✨ 3. 翻轉起點改成 5.0，並把除數改成 7.0 (代表翻轉過程長達 7 秒)
            let flipProgress = (cycle - 5.0) / 7.0; 
            gachaCardMesh.rotation.y = Math.sin(flipProgress * Math.PI * 2) * 0.8; 
            
            frameLine.material.opacity = pulseAlpha;
            traceGlowMat.opacity = 0; 
            
            scanLineMat.opacity = 0.3; // 翻轉時雷射變淡
            
            let flash = Math.abs(gachaCardMesh.rotation.y);
            glareMat.opacity = flash * 0.7; 
            glareTex.offset.x = gachaCardMesh.rotation.y * 0.5; 
        }
    } else { 
        gachaCardMesh.rotation.y += (0 - gachaCardMesh.rotation.y) * 0.1; 
        
        frameLine.material.opacity = pulseAlpha;
        frameLine.material.color.setHex(0x00ffff);
        
        scanLineMat.opacity = 0; 
        traceGlowMat.opacity = 0;
        glareMat.opacity = 0;
    }

    if (gachaState === 'REVEALED' && gachaScaleBump > 0) { gachaScaleBump -= 0.04; const s = 1 + Math.sin(gachaScaleBump * Math.PI) * 0.2; gachaCardMesh.scale.set(s, s, s); } else if (gachaState === 'REVEALED' || gachaState === 'IDLE' || gachaState === 'WINDUP') { gachaCardMesh.scale.set(1, 1, 1); }

    if(isJackpotDance){ jackpotMomentum = -0.8; targetScroll += jackpotMomentum; gachaBackdrop.material.opacity = 0.5; } else { gachaBackdrop.material.opacity = 0.85; if(Math.abs(jackpotMomentum) > 0.001) { jackpotMomentum *= 0.992; targetScroll += jackpotMomentum; } else { jackpotMomentum = 0; } }
  }

// 🔥 背景發光飛碟：統一獨立的慢動作時間軸
  if (typeof escortUfos !== 'undefined') {
      escortUfos.forEach(ufo => {
          if (ufo.delayTimer > 0) {
              ufo.delayTimer -= 0.016; 
          } else {
              // 每幀緩緩下降，真正確保掉落時間長達 2~4 秒
              ufo.group.position.y -= ufo.fallSpeed;
              ufo.group.position.x += Math.sin(t * 1.0 + ufo.group.position.y * ufo.swaySpeed) * 1.5;
              ufo.group.rotation.z += 0.005; 
              ufo.group.rotation.x += 0.002; 
          }
      });
  }
  asteroids.forEach(a => { 
      a.mesh.rotation.x += a.rotSpeed;
      a.mesh.rotation.y += a.rotSpeed * 1.5;
      
      // 🔥 接收衝擊波震退物理 (慢動作漂浮拋物線)！
      if (a.mesh.userData.velocity) {
          a.mesh.position.add(a.mesh.userData.velocity);
          a.mesh.userData.velocity.x *= 0.97; 
          a.mesh.userData.velocity.z *= 0.97; 
          a.mesh.userData.velocity.y -= 0.25; 
          
          // 🔥 掉出螢幕後，強制重生回宇宙深處！宇宙永遠不會空掉！
          if (a.mesh.position.y < -1500) {
              a.mesh.userData.velocity = null;
              // 重生在深空，等著慢慢往前飛回畫面中
              a.mesh.position.set(THREE.MathUtils.randFloatSpread(2000), Math.random() * 1000 - 200, -2500 - Math.random() * 1000);
          }
      }

      let moveSpeed = a.speed || 1.5;
      if (isVictoryDance) moveSpeed += 50; 
      a.mesh.position.z += moveSpeed;
      
      if (a.mesh.position.z > 500) { 
          a.mesh.position.z = -2500; 
          a.mesh.position.x = THREE.MathUtils.randFloatSpread(2000); 
          a.mesh.position.y = THREE.MathUtils.randFloatSpread(2000); 
      }
  });

  if (isVictoryDance) { ships.forEach(s => s.speed = 40); shootingAsteroids.forEach(i => i.speed = 80); ufos.forEach(u => u.speed = 0.3); }
  if (isVictorySpin) targetScroll -= 0.3; scroll += (targetScroll - scroll) * 0.05; stars.rotation.y += (isVictoryDance || isJackpotDance || inGalleryMode) ? 0.005 : 0.0001;
  
  ships.forEach(s => { s.group.position.z += s.speed; if (s.group.position.z > 500) { s.group.position.z = -2000; let nX = THREE.MathUtils.randFloatSpread(2000); if (Math.abs(nX) < 180) nX = nX > 0 ? nX + 180 : nX - 180; s.group.position.x = nX; s.group.position.y = THREE.MathUtils.randFloatSpread(1000); } const pulse = 0.5 + Math.sin(t * 3 + s.pulseOffset) * 0.5; s.engineLight.intensity = 5 + pulse * 15; });
  
  ufos.forEach(u => { 
      // 🔥 接收衝擊波震退物理 (慢動作漂浮拋物線)！
      if (u.group.userData.velocity) {
          u.group.position.add(u.group.userData.velocity);
          u.group.userData.velocity.x *= 0.97; 
          u.group.userData.velocity.z *= 0.97; 
          u.group.userData.velocity.y -= 0.25; 
          
          // 🔥 掉出螢幕後，強制重生回宇宙！(以全新的軌道重新開始盤旋)
          if (u.group.position.y < -1500) {
              u.group.userData.velocity = null;
              // 重生在視野深處，並給予一個隨機的合理高度與左右位置
              u.group.position.set(THREE.MathUtils.randFloatSpread(1800), Math.random() * 600 + 100, -1000 - Math.random() * 800);
          }
      }

      u.angle += u.speed; 
      u.group.position.x += Math.sin(u.angle) * 2; 
      u.group.position.y += Math.cos(u.angle) * 1; 
      u.group.rotation.y += 0.02; 
      u.group.rotation.z = Math.sin(t + u.pulseOffset) * 0.1; 
      const pulse = 0.4 + Math.sin(t * 2 + u.pulseOffset) * 0.6; 
      u.discLine.material.opacity = pulse; 

      u.beamPivot.rotation.x = Math.sin(t * u.sweepSpeed + u.sweepOffset) * 0.6; 
      u.beamPivot.rotation.z = Math.cos(t * (u.sweepSpeed * 0.8) + u.sweepOffset) * 0.6; 
      
      u.beamPivot.children[0].material.opacity = 0.05 + pulse * 0.15; 
  });

// ==========================================
  // 👇 從這裡開始往下整段替換 👇
  // ==========================================
  const spring = 0.012;  
  const friction = 0.9;  

  // 🔥 LOGO 狀態切換：首頁定格轉向 vs 遊戲 HUD 自轉
  const elapsedSinceEntry = Date.now() - logoEntryTime;

if (hasStarted) {
      // 🎮 【遊戲中模式】：終極無敵置中法 (解決所有晃動)
      if (textGroup.parent !== camera) {
          camera.add(textGroup); // 直接掛載到相機底下，變成相機鏡片的一部份
          updateCameraZ(); // 🔥 關鍵救援：掛載到相機的瞬間，重新計算一次大小，消除巨無霸 BUG！
      }
      // 🔥 智慧型距離：電腦版維持原來的 -100，手機版推遠到 -200！
      let logoZ = window.innerWidth >= 1200 ? -100 : -200;
      textGroup.position.set(0, 0, logoZ);
      
      // 🔥 局部旋轉：絕對乾淨、不會搖晃！方向為 -t (向左轉)
      textGroup.rotation.set(0, -t * 0.4, 0); 
      
  } else {
      // 🎬 【首頁劇場模式】：緩慢優雅、3.5秒定格
      if (textGroup.parent !== scene) {
          scene.add(textGroup); // 首頁時放回場景中，享受 3D 大氣空間感
      }
      textGroup.position.set(0, 10, 0); 
      
      if (elapsedSinceEntry > 3500) { 
          // 🔄 首頁自轉修正：你確認的 -= (向左轉)
          targetLogoRotY -= 0.003; 
      } else {
          targetLogoRotY = 0;
      }
      
      logoRotVelY += (targetLogoRotY - currentLogoRotY) * spring;
      logoRotVelY *= friction;
      currentLogoRotY += logoRotVelY;
      
      // 鎖死 X 和 Z，只套用 Y 軸物理旋轉，杜絕首頁滑鼠干擾
      textGroup.rotation.set(0, currentLogoRotY, 0);
  }

  // 檢查目標卡片共享材質是否需要閃爍
  if (sharedTargetMat) {
      sharedTargetMat.opacity = 0.6 + Math.sin(t * 18) * 0.4; 
  }
  // ==========================================
  // 👆 替換到這裡結束 👆
  // ==========================================

  if (!inGalleryMode) {
      scroll += (targetScroll - scroll) * 0.05; 
      cards.forEach(item => {
          const { group, imgMat, frameObj, scanLine } = item; 
          const { baseAngle, baseY, offset } = group.userData; 
          const angle = baseAngle + scroll * 0.1; 
          let y = baseY + (baseAngle * params.stairFactor) - scroll * 5.0; 
          y = ((y + totalH * 0.5) % totalH + totalH) % totalH - totalH * 0.5; 
          let finalX = Math.sin(angle) * params.radius; 
          let finalY = y + Math.sin(t + offset) * 0.5; 
          let finalZ = Math.cos(angle) * params.radius; 
          
          const cardMesh = item.group.children[0]; 
          if (cardMesh.userData.wrongShakeTimer > 0) { 
              cardMesh.userData.wrongShakeTimer -= 0.016; 
              finalX += (Math.random() - 0.5) * 4.0; 
              finalY += (Math.random() - 0.5) * 4.0; 
          } 
          group.position.set(finalX, finalY, finalZ); 
          group.lookAt(0, group.position.y, 0); 
          const zPos = group.position.z / params.radius; 
          
          // 🔥 這裡就是剛剛的極致對比設定（完整正確版）
          if (cardMesh.userData.wrongShakeTimer > 0) { 
              imgMat.color.setHex(0xff3333); // 點錯變紅
          } else if (cardMesh === currentTargetCard) {
              imgMat.color.setHex(0xffffff); // 目標卡片永遠保持 100% 最亮
          } else if (hoveredCard && hoveredCard === cardMesh) { 
              imgMat.color.setHex(0xaaaaaa); // 游標摸到時稍微亮一點點
          } else { 
              // 其他所有卡片強制極度壓暗！
              const factor = 0.1 + ((zPos + 1.0) / 2.0) * 0.25; 
              imgMat.color.setRGB(factor, factor, factor); 
          } 
          
          if (frameObj) frameObj.material.opacity = 1.0 * (0.3 + (zPos + 1.0) * 0.7) * 0.8; 
          if (scanLine) { 
              scanLine.position.y = Math.sin(t * 1.5 + offset) * (params.cardH / 2); 
              scanLine.material.opacity = 1.0 * (0.3 + (zPos + 1.0) * 0.7) * 0.5; 
          }
      });
  }

  // 👇👇👇 這裡貼上靈魂碎片的動畫 👇👇👇
  if (typeof soulShard !== 'undefined' && soulShard.visible) {
      // 🔥 針對 Group 內部的「鑽石本體 (children[0])」進行旋轉
      // 這樣打光燈才會停在原地，鑽石 20 個切面旋轉時，才會產生閃爍的高級反光！
      const diamond = soulShard.children[0];
      diamond.rotation.y += 0.0025; // 保持超慢速自轉
      diamond.rotation.x = Math.sin(t * 1.5) * 0.1; // 微幅擺動
      diamond.rotation.z = Math.cos(t * 1.2) * 0.1;  
      
      // 整個 Group 保持上下失重浮動
      if (soulShard.userData.initialY !== undefined) {
           soulShard.position.y = soulShard.userData.initialY + Math.sin(t * 2.5) * 0.8; 
      }
  }
  // 👆👆👆 貼上結束 👆👆👆
  renderer.render(scene, camera); // 這行是你原本就有的，請保持在最後一行！
}

// ============================================================
// 🔥 終極優化：材質預編譯 (Shader Pre-compilation)
// 強迫 GPU 在遊戲開始前，先偷偷把最耗效能的 3D 碎片材質編譯好，
// 徹底消除第一次抽到碎片時的 1~2 秒死亡卡頓！
// ============================================================
gachaGroup.visible = true; 
soulShard.visible = true; 
renderer.compile(scene, camera); // ⚡ 命令 GPU 瞬間預熱編譯
soulShard.visible = false; 
gachaGroup.visible = false;

// 啟動動畫迴圈 (你原本的代碼)
animate(0);
// 🔥 智慧型動態鏡頭：確保各種解析度都能完整看到圓柱
function updateCameraZ() {
    const w = window.innerWidth;
    if (w >= 1200) { 
        camera.position.z = 120; 
        textGroup.scale.set(1, 1, 1); // 電腦版一律維持 1 倍
    } else {
        camera.position.z = 120 + ((1440 - w) * 0.08); 
        
        if (!hasStarted) {
            // 🎬 首頁模式：LOGO 在場景深處，相機往後退了，所以需要放大 1.8 倍補償
            textGroup.scale.set(1.8, 1.8, 1.8); 
        } else {
            // 🎮 遊戲模式：LOGO 已經貼在相機鏡頭前 (-100) 了！
            // 🔥 把它縮小到 0.8，就能完美浮在背景，不會跑到太前面擋住卡片！
            textGroup.scale.set(1.8, 1.8, 1.8); 
        }
    }
}
// 初始執行一次
updateCameraZ(); 

window.addEventListener('resize', () => { 
    camera.aspect = window.innerWidth / window.innerHeight; 
    camera.updateProjectionMatrix(); 
    renderer.setSize(window.innerWidth, window.innerHeight); 
    
    // 每次縮放視窗時自動計算新的鏡頭距離
    if (!inGalleryMode && !inGachaMode) {
        updateCameraZ();
    }
});

// ================= 6.5 READY... GO! 緩衝系統 =================
function startReadyGoSequence() {
    const rgOverlay = document.createElement('div');
    rgOverlay.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;display:flex;align-items:center;justify-content:center;z-index:99999;pointer-events:none;';
    
    const rgText = document.createElement('div');
    // 大字體、粗邊框、螢光發光感！
    rgText.style.cssText = 'font-size: 120px; font-weight: 900; font-family: "Arial Black", sans-serif; color: #ffcc00; text-shadow: 0 0 30px #ffaa00, 4px 4px 0 #000; transform: scale(0); opacity: 0; transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275), opacity 0.4s;';
    
    rgOverlay.appendChild(rgText);
    document.body.appendChild(rgOverlay);

    // 1. 彈出 READY...
    setTimeout(() => { rgText.innerText = 'READY'; rgText.style.transform = 'scale(1)'; rgText.style.opacity = '1'; }, 100);
    // 2. READY 放大消失
    setTimeout(() => { rgText.style.transform = 'scale(1.2)'; rgText.style.opacity = '0'; }, 1200);
    // 3. 彈出 GO! (變色)
    setTimeout(() => { 
        rgText.innerText = 'GO!'; 
        rgText.style.color = '#00ffaa'; 
        rgText.style.textShadow = '0 0 30px #00ffaa, 4px 4px 0 #000'; 
        rgText.style.transform = 'scale(1.2)'; 
        rgText.style.opacity = '1'; 
    }, 1500);
    // 4. GO 放大消失
    setTimeout(() => { rgText.style.transform = 'scale(2)'; rgText.style.opacity = '0'; }, 2200);
    // 5. 動畫結束，正式開始遊戲！
    setTimeout(() => { 
        document.body.removeChild(rgOverlay);
        gameActive = true; 
        clearTimeout(targetTimer);
        pickNewTarget(); 
        // 🔥 遊戲正式開始，DJ 控制台出現並播放音樂！
        const djConsoleEl = document.getElementById('dj-console');
        if(djConsoleEl) djConsoleEl.classList.remove('hidden');
        playBgm(); 
    }, 2500);
}

// ================= 7. 每日簽到系統 =================
function checkDailyLogin() {
    const todayStr = new Date().toDateString();
    let lastLoginDate = localStorage.getItem('shaky_last_login');
    let loginStreak = parseInt(localStorage.getItem('shaky_login_streak')) || 0;
    const isNewPlayer = !lastLoginDate; 

    if (lastLoginDate === todayStr) {
        setTimeout(() => startReadyGoSequence(), 1000);
        return;
    }

    // 🔥 佛心累積制：只要今天有登入（且跟上次不同天），進度就無條件 +1
    loginStreak++; 
    if (loginStreak > 7) loginStreak = 1; // 滿 7 天領完大獎後，隔天重新從第 1 天開始算

    let totalReward = (loginStreak === 7) ? 6 : 1;

    const dailyScreen = document.getElementById('daily-login-screen');
    const dailyBox = document.querySelector('.daily-box');
    const dailyTitle = document.querySelector('.daily-title');
    const dailyMsg = document.getElementById('daily-message');
    const btnClaim = document.getElementById('btn-claim-daily');
    const streakWrapper = document.querySelector('.streak-wrapper');
    const streakDays = dailyScreen.querySelectorAll('.streak-day');

    if (!dailyScreen) return;

    streakWrapper.style.display = 'flex';
    dailyBox.style.background = ""; 
    dailyBox.style.border = "";
    dailyBox.style.boxShadow = "";
    dailyBox.style.width = ""; 
    dailyTitle.innerHTML = "DAILY REWARDS";
    btnClaim.innerText = "OK";
    btnClaim.style.background = "";
    btnClaim.style.color = "";
    btnClaim.style.border = "";
    btnClaim.style.boxShadow = "";
    btnClaim.style.textShadow = "";

    dailyScreen.classList.remove('hidden');
    
    streakDays.forEach((el, index) => {
        if (index >= 7) return; 
        let dayNum = index + 1;
        if (dayNum < loginStreak) {
            el.className = 'streak-day claimed';
            el.innerHTML = '✔';
        } else if (dayNum === loginStreak) {
            el.className = 'streak-day today';
            el.innerHTML = `DAY<br>${dayNum}`;
        } else {
            el.className = 'streak-day locked';
            el.innerHTML = `DAY<br>${dayNum}`;
        }
    });

    if (loginStreak === 7) {
        // 🔥 把 STREAK 改掉，強調 7 天達標！
        dailyMsg.innerHTML = `7 DAYS LOGGED IN!<br><span style="color:#aa00ff; font-size:26px; text-shadow: 0 0 10px #aa00ff;">MEGA BONUS! GACHA TOKEN 1 + 5!</span>`;
    } else {
        dailyMsg.innerHTML = `DAILY REWARD CLAIMED!<br><span style="color:#00ffff; font-size:26px; text-shadow: 0 0 10px #00ffff;">GACHA TOKEN +1</span>`;
    }

    setTimeout(() => {
        dailyScreen.classList.add('show');
        if (typeof winSound !== 'undefined') {
            winSound.currentTime = 0; 
            winSound.play().catch(e => {}); 
        }
    }, 50);

    let dailyStep = 0; 

    btnClaim.onclick = function() {
        if (typeof gachaGetSound !== 'undefined') {
            playUISound(gachaGetSound);
        }

        if (dailyStep === 0) {
            gachaTokens += totalReward;
            updateGachaUI();
            
            if (isNewPlayer) {
                dailyStep = 1; 
                streakWrapper.style.display = 'none'; 
                
                dailyBox.style.width = "500px"; 
                dailyBox.style.background = "linear-gradient(180deg, rgb(4, 215, 144) 0%, rgb(2, 175, 112) 50%, rgb(0, 59, 37) 100%)";
                dailyBox.style.border = "2px solid rgb(255, 255, 255)"; 
                dailyBox.style.boxShadow = "0 0 40px rgba(0, 255, 170, 0.6)";

                dailyTitle.innerHTML = `<span style="color:#ffcc00; text-shadow:0 0 15px #ffaa00, 2px 2px 0px #004422; font-size:30px;">🎁 NEW PLAYER GIFT 1/2</span>`;
                
                dailyMsg.innerHTML = `
                    <div style="margin-top:15px; margin-bottom:15px; position:relative;">
                        <img src="myimg/gotcha/shaky-white-center_2.png" style="width:90px; filter: drop-shadow(0 0 20px #fff) brightness(1.2);">
                    </div>
                    <span style="font-size:32px; color:#8fff00; text-shadow:0 0 15px #009d5f, 2px 2px 0 #004422; font-family:'Arial Black', sans-serif; font-weight:900; letter-spacing: 1px;">10 GACHA TOKENS</span>
                `;
                
                btnClaim.innerText = "CLAIM";
                btnClaim.style.background = "linear-gradient(90deg, #008855, #00ffaa, #008855)";
                btnClaim.style.color = "#ffffff"; 
                btnClaim.style.border = "3px solid #ffffff";
                btnClaim.style.boxShadow = "0 0 20px rgba(0, 255, 170, 0.7)";
                btnClaim.style.textShadow = "1px 1px 3px rgba(0, 0, 0, 0.6)"; 
                
                gachaTokens += 10;
                updateGachaUI();
                // ❌ 移除了這裡的背景彈跳

            } else {
                finishDailyLogin();
            }
        } 
        else if (dailyStep === 1) {
            dailyStep = 2; 
            
            dailyBox.style.width = "500px"; 
            dailyBox.style.background = "linear-gradient(180deg, #aa00ff, #5500aa)";
            dailyBox.style.border = "2px solid rgb(255, 255, 255)"; 
            dailyBox.style.boxShadow = "0 0 40px rgba(170, 0, 255, 0.6)";

            dailyTitle.innerHTML = `<span style="color:#ffcc00; text-shadow:0 0 15px #ffaa00, 2px 2px 0px #330066; font-size:30px;">🎁 NEW PLAYER GIFT 2/2</span>`;
            
            dailyMsg.innerHTML = `
                <div style="margin-top:10px; margin-bottom:15px; position:relative;">
                    <div style="font-size:75px; filter: drop-shadow(0 0 25px #fff) brightness(1.2); line-height:1;">💎</div>
                </div>
                <span style="font-size:32px; color:#ed4eff; text-shadow:0 0 15px #a542ff, 2px 2px 0 #330066; font-family:'Arial Black', sans-serif; font-weight:900; letter-spacing: 1px;">1000 SOUL SHARDS</span>
            `;
            
            btnClaim.innerText = "START MISSION";
            btnClaim.style.background = "linear-gradient(90deg, rgb(85, 0, 170), rgb(170, 0, 255), rgb(85, 0, 170))";
            btnClaim.style.color = "rgb(255, 255, 255)";
            btnClaim.style.border = "3px solid rgb(255, 255, 255)";
            btnClaim.style.boxShadow = "0 0 20px rgba(170, 0, 255, 0.7)";
            btnClaim.style.textShadow = "1px 1px 3px rgba(0, 0, 0, 0.6)";

            soulShards += 1000;
            updateGachaUI();
            // ❌ 移除了這裡的背景彈跳
        } 
        else if (dailyStep === 2) {
            finishDailyLogin();
        }
    };

    function finishDailyLogin() {
        localStorage.setItem('shaky_tokens', gachaTokens);
        localStorage.setItem('shaky_shards', soulShards);
        localStorage.setItem('shaky_last_login', todayStr);
        localStorage.setItem('shaky_login_streak', loginStreak);
        updateGachaUI();
        
        dailyScreen.classList.remove('show');
        setTimeout(() => {
            dailyScreen.classList.add('hidden');
            startReadyGoSequence();
            if(typeof startGachaButtonNudge === 'function') startGachaButtonNudge(); 
            // 🔥 面板完全隱藏、畫面乾淨後，才觸發按鈕彈跳！
            if(typeof window.triggerGachaBtnFeedback === 'function') window.triggerGachaBtnFeedback();
        }, 500);
    }
}

// ================= 8. 開場動畫系統 (重磅墜落) =================
function createDropShockwave() {
    // 1. 原本的橫向地裂波 (加大尺寸與亮度)
    const geo1 = new THREE.RingGeometry(10, 80, 64);
    const mat1 = new THREE.MeshBasicMaterial({ color: 0x00ffff, transparent: true, opacity: 1.0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
    dropShockwave = new THREE.Mesh(geo1, mat1);
    dropShockwave.rotation.x = -Math.PI / 2;
    dropShockwave.position.y = 0;
    scene.add(dropShockwave);

    // 2. 🔥 新增：垂直爆發的立體能量光環
    const geo2 = new THREE.TorusGeometry(30, 4, 16, 100);
    const mat2 = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 1.0, blending: THREE.AdditiveBlending });
    dropShockwave2 = new THREE.Mesh(geo2, mat2);
    dropShockwave2.rotation.x = -Math.PI / 2;
    scene.add(dropShockwave2);
}

// 初始隱藏 UI
if (gameUiEl) gameUiEl.classList.add('hidden');
if (btnEnterGacha) btnEnterGacha.classList.add('hidden');
if (btnGallery) btnGallery.classList.add('hidden');

// 👇 新增這兩行：把裝著漢堡選單的 header 也一起隱藏 👇
const headerEl = document.querySelector('header');
if (headerEl) headerEl.classList.add('hidden');

const startScreen = document.getElementById('start-screen');
const btnStartGame = document.getElementById('btn-start-game');

// ✅ 最終修正：LOGO 在圓柱墜落一半時「極速吸附」歸位，消除破功感
// ✅ 終極修正：暴力清除 START 畫面，LOGO 死守原地直到最後一刻被砸下
if (btnStartGame) {
    // 使用 clone 暴力洗掉所有舊的、打架的點擊事件
    const cleanBtn = btnStartGame.cloneNode(true);
    btnStartGame.parentNode.replaceChild(cleanBtn, btnStartGame);

    cleanBtn.addEventListener('click', () => {
        // 1. 物理性徹底消滅 START 畫面，絕對不會留著
        if (startScreen) {
            startScreen.style.setProperty('display', 'none', 'important');
            startScreen.style.opacity = '0';
            startScreen.classList.add('hidden');
        }

        // 2. 圓柱啟動墜落
        mainGameGroup.visible = true;
        isDropping = true;
        dropVelocity = -20;

        // 3. 飛碟特效啟動
        escortUfos = [];
        [-1, 1].forEach(side => {
            for(let i = 0; i < 12; i++) {
                const clone = ufos[i % ufos.length].group.clone();
                const s = 0.1 + Math.random() * 0.1;
                clone.scale.set(s, s, s); 
                clone.position.set(side * (100 + Math.random() * 400), 500 + Math.random() * 150, -200 - Math.random() * 400);
                scene.add(clone);
                escortUfos.push({ group: clone, delayTimer: 1.0 + Math.random() * 1.5, fallSpeed: 0.5 + Math.random() * 2.5, swaySpeed: 1 + Math.random() * 0.5 });
            }
        });
    });
}



// 手機全螢幕
// ============================================================
// ✅ 9. 行動裝置全螢幕與旋轉恢復系統 (START 點擊與消失修正)
// ============================================================

const handleSync = () => {
    const rotateOverlay = document.getElementById('rotate-device-screen');
    const startScreen = document.getElementById('start-screen');
    const gate = document.getElementById('shaky-decoder-gate');
    
    const isLandscape = window.innerWidth > window.innerHeight;
    const isFullscreen = !!(document.fullscreenElement || document.webkitFullscreenElement);
    const isPC = window.innerWidth > 1200;

    // 🔥 關鍵解法：
    // 可以玩的條件：是電腦版，或是 (處於橫向 AND (成功全螢幕 OR 玩家已經點過按鈕強制放行))
    const canPlay = isPC || (isLandscape && (isFullscreen || window.forceGameStart));

    if (canPlay) {
        if (rotateOverlay) rotateOverlay.classList.add('force-hide-overlay');
        
        // 確保大門完全消失後，才讓 START 畫面活化
        const gateIsGone = !gate || gate.style.display === 'none';
        if (startScreen && !hasStarted && gateIsGone) {
            startScreen.classList.add('active-ui');
        }
    } else {
        if (rotateOverlay) {
            rotateOverlay.classList.remove('force-hide-overlay');
            rotateOverlay.style.display = 'flex';
        }
        if (startScreen) {
            startScreen.classList.remove('active-ui');
        }
    }

    if (camera && renderer) {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }
};

const startExperience = (e) => {
    // 🔥 新增這行：記錄玩家已經主動點擊過按鈕！
    // 這樣就算那支有三顆虛擬按鍵的手機擋住全螢幕 API，系統依然會放行遊戲！
    window.forceGameStart = true; 
    
    const doc = document.documentElement;
    if (doc.requestFullscreen) doc.requestFullscreen().catch(() => {});
    else if (doc.webkitRequestFullscreen) doc.webkitRequestFullscreen();
    setTimeout(handleSync, 300);
};

// ============================================================
// ✅ 10. 全域事件監聽與初始化
// ============================================================

window.addEventListener('resize', handleSync);
window.addEventListener('orientationchange', () => setTimeout(handleSync, 500));
document.addEventListener('fullscreenchange', handleSync);
document.addEventListener('webkitfullscreenchange', handleSync);

window.addEventListener('load', () => {
    const btnFS = document.getElementById('btn-fullscreen-trigger');
    const gate = document.getElementById('shaky-decoder-gate');
    const btnStartGame = document.getElementById('btn-start-game'); // 取得遊戲開始按鈕
    const startScreen = document.getElementById('start-screen');

if (btnFS) {
        btnFS.addEventListener('click', () => {
            // 🔥 溫和版音軌破冰：只解除「會延遲播放」的輸贏音效，絕對不要碰 BGM！
            const soundsToPrime = [
                typeof winSound !== 'undefined' ? winSound : null,
                typeof loseSound !== 'undefined' ? loseSound : null
            ];

            soundsToPrime.forEach(snd => {
                if (snd && typeof snd.play === 'function') {
                    snd.muted = true; 
                    const playPromise = snd.play();
                    if (playPromise !== undefined) {
                        playPromise.then(() => {
                            snd.pause();
                            snd.currentTime = 0;
                            snd.muted = false; 
                        }).catch(e => { /* 忽略警告 */ });
                    }
                }
            });

            // 🔥 破冰完成，執行原本的遊戲啟動邏輯 (BGM 會在這裡面自然響起)
            startExperience();
        });
    }

    // 👇👇👇 直接在這裡插入這段判斷式 👇👇👇
    // 🔥 偵測是否為 iOS Safari，是的話就解開隱藏的優化系統提示
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
    if (isIOS && isSafari) {
        const iosHint = document.getElementById('ios-optimization-hint');
        if (iosHint) iosHint.style.display = 'block';
    }
    // 👆👆👆 插入結束 👆👆👆


    handleSync();

    setTimeout(() => {
        if (gate) {
            gate.style.opacity = '0';
            setTimeout(() => { 
                gate.style.display = 'none'; 
                handleSync(); 
            }, 1000);
        }
    }, 800);
});

// ============================================================
// ✅ 11. 睡眠/切換 App 偵測：無縫全螢幕救援系統
// ============================================================
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // 🔥 螢幕關閉、休眠或切換 App 時：沒收強制放行的 VIP 通行證！
        // 這樣喚醒時，系統就會發現「沒有全螢幕」也「沒有通行證」，而啟動防護機制。
        window.forceGameStart = false; 
    } else {
        // 🔥 螢幕喚醒、切回網頁時：給瀏覽器 300 毫秒反應時間，然後重新檢查狀態。
        // 此時系統會把「黑色提示畫面」重新降下來蓋住畫面，並顯示 Fullscreen 按鈕。
        setTimeout(handleSync, 300);
    }
});

/* ============================================================
   🌊 終極能量震波系統 (5秒延長 + 柔和漸層 + 延遲同步版)
   ============================================================ */
if (typeof window.impactSparks === 'undefined') window.impactSparks = [];
if (typeof window.shakyShockwaves === 'undefined') window.shakyShockwaves = [];

// 1. 建立「高級震波漸層」貼圖 (中間透明、外圈發光的細緻漣漪)
function createFancyWaveTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 512;
    const ctx = canvas.getContext('2d');
    
    // 建立放射漸層：中心透明 -> 核心亮藍 -> 邊緣消散
    const grad = ctx.createRadialGradient(256, 256, 80, 256, 256, 250);
    grad.addColorStop(0, 'rgba(0, 255, 255, 0)');       // 最內圈透明
    grad.addColorStop(0.3, 'rgba(0, 255, 255, 0.4)');   // 內緣微光
    grad.addColorStop(0.5, 'rgba(0, 255, 255, 1.0)');   // 能量圈中心 (最亮)
    grad.addColorStop(0.8, 'rgba(0, 255, 255, 0.3)');   // 外緣衰減
    grad.addColorStop(1, 'rgba(0, 255, 255, 0)');       // 最外圈消失

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}
const finalWaveTex = createFancyWaveTexture();

// 2. 核心觸發函數
window.spawnShakySparks = function() {
    const fixedZ = -500; // 你確定的可視深度
    const baseY = -50;  // 視覺重心高度

    // 🔥 A. 緩慢擴散主震波 (5秒持久版)
    const waveGeo = new THREE.PlaneGeometry(130, 130);
    const waveMat = new THREE.MeshBasicMaterial({ 
        map: finalWaveTex, color: 0x00ffff, transparent: true, opacity: 1.0, 
        blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthTest: false 
    });
    const wave1 = new THREE.Mesh(waveGeo, waveMat);
    wave1.position.set(0, baseY, fixedZ);
    wave1.renderOrder = 10000;
    scene.add(wave1);
    
    // speed: 擴散速度調慢, fade: 0.0033 (約 5 秒消失)
    window.shakyShockwaves.push({ mesh: wave1, speed: 4.0, fade: 0.0033 });

    // 🔥 B. 數位碎石 (增加噴發力道，讓它們飛更久)
    for (let i = 0; i < 45; i++) {
        const s = new THREE.Mesh(
            new THREE.PlaneGeometry(3, 22),
            new THREE.MeshBasicMaterial({ color: 0x00ffff, transparent: true, blending: THREE.AdditiveBlending, depthTest: false })
        );
        s.position.set(0, baseY, fixedZ);
        const angle = Math.random() * Math.PI * 2;
        const speed = 20 + Math.random() * 30;
        s.userData = { 
            vx: Math.cos(angle) * speed, 
            vy: Math.sin(angle) * speed, 
            life: 1.0 
        };
        s.renderOrder = 9999;
        scene.add(s);
        window.impactSparks.push(s);
    }
};

// 3. 動畫更新迴圈
function runImpactUpdate() {
    requestAnimationFrame(runImpactUpdate);
    
    // 更新震波 (漸層向外盪開)
    if (window.shakyShockwaves) {
        for (let i = window.shakyShockwaves.length - 1; i >= 0; i--) {
            let sw = window.shakyShockwaves[i];
            sw.mesh.scale.x += sw.speed * 0.1;
            sw.mesh.scale.y += sw.speed * 0.1;
            sw.mesh.material.opacity -= sw.fade;
            if (sw.mesh.material.opacity <= 0) {
                scene.remove(sw.mesh);
                window.shakyShockwaves.splice(i, 1);
            }
        }
    }
    
    // 更新碎石 (緩慢飄落)
    if (window.impactSparks) {
        for (let i = window.impactSparks.length - 1; i >= 0; i--) {
            let s = window.impactSparks[i];
            s.position.x += s.userData.vx; s.position.y += s.userData.vy;
            s.userData.vy -= 1.0; // 微弱重力
            s.userData.life -= 0.012; // 延長碎片壽命
            if(s.material) s.material.opacity = s.userData.life;
            s.scale.setScalar(s.userData.life);
            if (s.userData.life <= 0) {
                scene.remove(s);
                window.impactSparks.splice(i, 1);
            }
        }
    }
}
runImpactUpdate();

// 🔥 輔助功能：左上角按鈕放大回饋 (極速放大 + 柔軟餘波 Q 彈版 + 手機比例修正)
window.triggerGachaBtnFeedback = function() {
    const btnEnter = document.getElementById('btn-enter-gacha');
    const tokenCountEl = document.getElementById('main-token-count');
    
    if (btnEnter) {
        btnEnter.classList.remove('hidden'); 
        
        // 👇👇👇 就是這裡！把原本的 'left center' 改成 'top left' 👇👇👇
        btnEnter.style.transformOrigin = 'top left'; 
        
        btnEnter.style.transition = 'none';
        if (tokenCountEl) tokenCountEl.style.transition = 'none';

        // 🔥 終極解法：偵測現在是不是手機橫向模式 (高度 <= 500px)
        // 如果是，就把動畫的基準大小設為 0.7，否則維持 1.0
        const isMobile = window.innerHeight <= 500;
        const baseS = isMobile ? 0.7 : 1.0;

        // 🔥 所有的 scale 都乘上 baseS，這樣動畫結束時就會完美銜接 CSS 的大小！
        // 找到你原本這段轉蛋按鈕的動畫
        btnEnter.animate([
            { transform: `scale(${baseS})`, boxShadow: '0 0 0px transparent', offset: 0 },
            { transform: `scale(${baseS * 1.15})`, boxShadow: '0 0 25px #00ffaa, inset 0 0 10px rgba(0,255,170,0.5)', offset: 0.2 },
            { transform: `scale(${baseS * 0.96})`, boxShadow: '0 0 8px #00ffaa, inset 0 0 4px rgba(0,255,170,0.2)', offset: 0.5 },
            { transform: `scale(${baseS * 1.04})`, boxShadow: '0 0 15px #00ffaa', offset: 0.75 },
            { transform: `scale(${baseS})`, boxShadow: '0 0 0px transparent', offset: 1 }
        ], {
            duration: 800, 
            easing: 'ease-in-out'
        }).onfinish = () => {
            // 👇 新增這三行！動畫一播完，立刻清除 JS 的強制設定，讓 CSS Hover 恢復正常！
            btnEnter.style.transformOrigin = '';
            btnEnter.style.transition = '';
        };

        // 🔥 數字也跟著軟Ｑ發光 (數字本身不受 0.7 影響，維持 1.0)
        if (tokenCountEl) {
            tokenCountEl.animate([
                { transform: 'scale(1)', color: '#ffffff', textShadow: 'none', offset: 0 },
                { transform: 'scale(1.15)', color: '#00ffaa', textShadow: '0 0 15px #00ffaa', offset: 0.2 },
                { transform: 'scale(0.96)', color: '#00ffaa', textShadow: '0 0 5px #00ffaa', offset: 0.5 },
                { transform: 'scale(1.04)', color: '#00ffaa', textShadow: '0 0 8px #00ffaa', offset: 0.75 },
                { transform: 'scale(1)', color: '#ffffff', textShadow: 'none', offset: 1 }
            ], {
                duration: 800,
                easing: 'ease-in-out'
            });
        }
    }
};

// 🔥 輔助功能：左上角按鈕數字溫和閃爍 (取代原本的瘋狂抖動)
let gachaNudgeTimer = null;

function startGachaButtonNudge() {
    if (gachaNudgeTimer) return;
    
    const tokenCountEl = document.getElementById('main-token-count');
    if (!tokenCountEl) return;

    let isYellow = false;
    // 每 0.6 秒切換一次顏色，節奏舒服不刺眼
    gachaNudgeTimer = setInterval(() => {
        // 如果玩家已經進入轉蛋畫面，就不要繼續閃
        if (inGachaMode) return;
        
        if (isYellow) {
            tokenCountEl.style.color = ''; // 恢復 CSS 預設的白色
            tokenCountEl.style.textShadow = '';
        } else {
            tokenCountEl.style.color = '#ffcc00'; // 變成閃亮的黃金/橘黃色
            tokenCountEl.style.textShadow = '0 0 10px #ffcc00';
        }
        isYellow = !isYellow;
    }, 600); 
}

// 🔥 玩家點擊 GACHA 按鈕後，永久停止數字閃爍
const btnEnter = document.getElementById('btn-enter-gacha');
if (btnEnter) {
    btnEnter.addEventListener('click', () => {
        if (gachaNudgeTimer) {
            clearInterval(gachaNudgeTimer);
            gachaNudgeTimer = null;
        }
        // 確保清除計時器後，數字顏色完美恢復為原本的白色
        const tokenCountEl = document.getElementById('main-token-count');
        if (tokenCountEl) {
            tokenCountEl.style.color = '';
            tokenCountEl.style.textShadow = '';
        }
    });
}