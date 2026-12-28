// 1. 手機偵測 (立即執行)
if (/Mobi|Android|iPhone/i.test(navigator.userAgent)) {
    document.documentElement.classList.add('is-mobile');
}

// 2. 遊戲設定 (內建預設值，以防本地 JSON 讀取失敗)
let GameConfig = {
    totalImageSets: 21,
    totalBgms: 11,
    imgBasePath: 'myimg/wiggle/',
    startColors: ['#FF6EC7', '#6EC7FF', '#6EFF8C', '#FFB96E']
};

// 狀態變數
let imageSetDeck = [];
let bgmDeck = [];
let currentImageSetId = 1;
let currentBgmIndex = -1;
let isGameOver = false;
let isGameStarted = false;
let currentBgmAudio = null;
let streakRemaining = 0;
let hitScore = 0;
let activeKey = null;
let particles = [];
let animationId = null;

// DOM 元素參考 (將在 DOMContentLoaded 後綁定)
let keys, keyboardContainer, keyboard, shaky, comboContainer, comboCountEl, comboLabelEl, niceLights;
let root, finishOverlay, startOverlay, startBtn, nextBtn, whatText, confettiCanvas, ctx, shakyWrapper, stageLights, stageLightCenter;

// 3. 初始化載入
document.addEventListener('DOMContentLoaded', async () => {
    // 綁定 DOM 元素
    keys = document.querySelectorAll('.key');
    keyboardContainer = document.getElementById('keyboard-container'); 
    keyboard = document.getElementById('keyboard');
    shaky = document.getElementById('shaky');
    comboContainer = document.getElementById('combo-container');
    comboCountEl = document.getElementById('combo-count');
    comboLabelEl = document.getElementById('combo-label');
    niceLights = document.getElementById('nice-lights');
    root = document.documentElement;
    finishOverlay = document.getElementById('finish-overlay');
    startOverlay = document.getElementById('start-overlay');
    startBtn = document.getElementById('start-btn');
    nextBtn = document.getElementById('next-btn');
    whatText = document.getElementById('what-text');
    confettiCanvas = document.getElementById('confetti-canvas');
    ctx = confettiCanvas.getContext('2d');
    shakyWrapper = document.getElementById('shaky-wrapper');
    stageLights = document.getElementById('stage-lights');
    stageLightCenter = document.getElementById('stage-light-center'); 

    // 嘗試讀取 JSON 設定
    try {
        const response = await fetch('js/wiggle.json');
        if (response.ok) {
            const jsonConfig = await response.json();
            // 合併設定
            GameConfig = { ...GameConfig, ...jsonConfig };
            // console.log("Loaded config from JSON");
        }
    } catch (e) {
        console.warn("使用內建預設設定 (本地執行無法讀取 JSON 為正常現象)");
    }

    // 初始化遊戲環境
    initGameSettings();
    initEvents();
    generateStageDust();
    resizeCanvas();
    
    // 3D 效果
    document.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('resize', resizeCanvas);
});

function initEvents() {
    keys.forEach(key => {
        key.addEventListener('click', () => handleKeyClick(key));
    });

    shaky.addEventListener('click', (e) => {
        e.preventDefault();
        if (isGameOver) return;
    });

    startBtn.addEventListener('click', startGameLevel);

    nextBtn.addEventListener('click', () => {
        if(currentBgmAudio) {
            currentBgmAudio.pause();
            currentBgmAudio.currentTime = 0;
            currentBgmAudio.onended = null;
        }

        isGameOver = false;
        finishOverlay.classList.remove('active');
        nextBtn.style.opacity = '0';
        whatText.classList.remove('active');
        
        pickNextImageSet();
        shaky.src = getImagePath('right');
        comboContainer.style.opacity = '0'; 
        
        niceLights.classList.remove('active'); 
        const sideLasers = document.getElementById('side-lasers');
        if(sideLasers) sideLasers.classList.remove('active');
        
        streakRemaining = 0;
        startGameLevel();
    });
}

/* --------------------------------------------------------
   邏輯函式
   -------------------------------------------------------- */

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

function getNextFromDeck(deck, start, count) {
    if (deck.length === 0) {
        for (let i = 0; i < count; i++) {
             deck.push(start + i);
        }
        shuffleArray(deck);
        
        if (currentBgmIndex !== -1 && deck[deck.length - 1] === currentBgmIndex && count > 1) {
             [deck[deck.length - 1], deck[0]] = [deck[0], deck[deck.length - 1]];
        }
    }
    return deck.pop();
}

function pad(num) {
    return num.toString().padStart(2, '0');
}

function getImagePath(type) {
    const idStr = pad(currentImageSetId);
    return `${GameConfig.imgBasePath}base-shaky-${idStr}-${type}.png`;
}

function preloadImagesForCurrentSet() {
    const types = ['left', 'right', 'center', 'turn'];
    types.forEach(type => {
        const img = new Image();
        img.src = getImagePath(type);
    });
}

function pickNextImageSet() {
    currentImageSetId = getNextFromDeck(imageSetDeck, 1, GameConfig.totalImageSets);
    preloadImagesForCurrentSet();
    return currentImageSetId;
}

function pickNextBgmIndex() {
    currentBgmIndex = getNextFromDeck(bgmDeck, 0, GameConfig.totalBgms);
    return currentBgmIndex;
}

function generateStageDust() {
  const dustCount = 60; 
  for (let i = 0; i < dustCount; i++) {
    const dust = document.createElement('div');
    dust.classList.add('dust');
    
    const left = Math.random() * 100;
    const top = Math.random() * 100;
    const size = Math.random() * 5 + 2; 
    const delay = Math.random() * 10;
    const duration = Math.random() * 10 + 5; 
    const drift = (Math.random() - 0.5) * 60; 
    const maxOpacity = Math.random() * 0.5 + 0.3; 

    dust.style.left = `${left}%`;
    dust.style.top = `${top}%`;
    dust.style.width = `${size}px`;
    dust.style.height = `${size}px`;
    dust.style.animationDelay = `${delay}s`;
    dust.style.animationDuration = `${duration}s`;
    dust.style.setProperty('--drift', `${drift}px`);
    dust.style.setProperty('--max-opacity', maxOpacity);

    stageLights.appendChild(dust);
  }
}

function handleMouseMove(e) {
  const x = (e.clientX / window.innerWidth - 0.5) * 2; 
  const y = (e.clientY / window.innerHeight - 0.5) * 2;
  const bgX = 50 + x * 5; 
  const bgY = 30 + y * 5;
  document.body.style.setProperty('--bg-x', `${bgX}%`);
  document.body.style.setProperty('--bg-y', `${bgY}%`);
  const transform = `perspective(1000px) rotateY(${x * 3}deg) rotateX(${-y * 3}deg) translateX(${x * -15}px)`;
  stageLights.style.transform = transform;
  stageLightCenter.style.transform = transform;
}

class Particle {
  constructor(x, y, type = 'confetti', direction = 0) {
    this.x = x;
    this.y = y;
    this.type = type;
    
    if (this.type === 'confetti') {
        this.size = Math.random() * 8 + 4;
        this.color = `hsl(${Math.random() * 360}, 80%, 60%)`;
        this.vx = (Math.random() - 0.5) * 12;
        this.vy = -(Math.random() * 12 + 8); 
        this.gravity = 0.04; 
        this.rotation = Math.random() * 360;
        this.rotationSpeed = (Math.random() - 0.5) * 5;
        this.drag = 0.99; 
    }
    
    this.opacity = 1;
    this.swayOffset = Math.random() * Math.PI * 2;
  }
  
  update() {
    this.vy += this.gravity;
    this.vy *= this.drag;
    this.vx *= this.drag;
    
    if (this.type === 'confetti') {
        this.x += this.vx + Math.sin(Date.now() * 0.005 + this.swayOffset) * 1.5;
        this.y += this.vy;
        this.rotation += this.rotationSpeed;
        if (this.y > confettiCanvas.height - 10) {
            this.opacity -= 0.02;
        }
    }
  }
  
  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.rotation * Math.PI) / 180);
    ctx.globalAlpha = this.opacity;
    
    if (this.type === 'confetti') {
        ctx.fillStyle = this.color;
        ctx.fillRect(-this.size / 2, -this.size / 4, this.size, this.size / 2);
    }
    
    ctx.restore();
  }
}

function resizeCanvas() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}

function spawnConfetti() {
  const rect = shaky.getBoundingClientRect();
  const originX = rect.left + rect.width / 2;
  const originY = rect.bottom + 50; 
  for (let i = 0; i < 150; i++) {
    particles.push(new Particle(originX, originY, 'confetti'));
  }
  if (!animationId) animateParticles();
}

function animateParticles() {
  ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  particles = particles.filter(p => p.opacity > 0);
  particles.forEach(p => {
    p.update();
    p.draw();
  });
  if (particles.length > 0) {
    animationId = requestAnimationFrame(animateParticles);
  } else {
    animationId = null;
  }
}

function initStartOverlay() {
  const colors = GameConfig.startColors;
  const randomColor = colors[Math.floor(Math.random() * colors.length)];
  startOverlay.style.background = `linear-gradient(135deg, rgba(255, 255, 255, 1.0) 0%, ${randomColor} 40%, ${randomColor} 70%, rgba(255, 255, 255, 1.0) 100%)`;
}

function highlightNextNote() {
  if (isGameOver || !isGameStarted) return;
  
  if (streakRemaining > 0) {
    streakRemaining--;
    return;
  }

  if(activeKey) activeKey.classList.remove('active');
  
  let newKeyIndex;
  let currentKeyIndex = activeKey ? parseInt(activeKey.dataset.id) : -1;
  
  do {
    newKeyIndex = Math.floor(Math.random() * keys.length);
  } while (keys.length > 1 && newKeyIndex === currentKeyIndex);
  
  activeKey = keys[newKeyIndex];
  
  const r = Math.random();
  if (r < 0.35) {
     streakRemaining = 0; 
  } else {
     const count = Math.floor(Math.random() * 4) + 3; 
     streakRemaining = count - 1; 
  }
  
  const keyColor = activeKey.style.getPropertyValue('--active-color');
  root.style.setProperty('--glow', keyColor);
  activeKey.classList.add('active');
}

function nextShakyImage(){
  if (isGameOver) return;
  const currentSrc = shaky.src;
  
  if (currentSrc.includes('-right.png')) {
      shaky.src = getImagePath('left');
  } else {
      shaky.src = getImagePath('right');
  }
}

function playSound(soundId){
  const audio = document.getElementById(soundId);
  if(audio){
    audio.currentTime = 0;
    if (soundId === 'note_correct') {
        audio.volume = 0.4;
    } else {
        audio.volume = 1.0;
    }
    audio.play().catch(e => console.log("Audio play deferred"));
  }
}

function onLevelComplete() {
    isGameOver = true;
    keyboardContainer.classList.add('disabled');
    document.body.classList.remove('concert-mode');
    document.body.classList.remove('screen-shake'); 

    if(activeKey) activeKey.classList.remove('active');
    activeKey = null;
    
    setTimeout(() => {
        playVictoryDance(() => {
            shaky.src = getImagePath('turn');
            whatText.classList.add('active'); 
            playSound('note_finish'); 
            finishOverlay.classList.add('active');
            
            setTimeout(() => {
                niceLights.classList.remove('active');
                const sideLasers = document.getElementById('side-lasers'); 
                if(sideLasers) sideLasers.classList.remove('active');

                if (hitScore <= 50) { 
                    playSound('note_level1_end');
                } 
                else if (hitScore <= 70) {
                    playSound('note_level2_end');
                    if(sideLasers) sideLasers.classList.add('active'); 
                } 
                else {
                    playSound('note_level3_end');
                    niceLights.classList.add('active'); 
                    setTimeout(() => {
                        spawnConfetti();
                    }, 2500);
                }
            }, 1000);
            
            setTimeout(() => {
                nextBtn.style.opacity = '1';
            }, 2500);
        });
    }, 500); 
}

function startGameLevel() {
    isGameStarted = true;
    startOverlay.classList.add('hidden');
    keyboardContainer.classList.remove('disabled');
    document.body.classList.add('concert-mode');
    
    streakRemaining = 0;
    activeKey = null;
    hitScore = 0;
    comboCountEl.textContent = "00";
    comboLabelEl.style.opacity = "0"; 
    comboLabelEl.style.display = ''; 
    comboContainer.style.opacity = '1'; 
    comboContainer.className = 'initial-state'; 
    
    niceLights.classList.remove('active');

    pickNextBgmIndex();
    const bgmId = `bgm_${currentBgmIndex}`;
    
    currentBgmAudio = document.getElementById(bgmId);
    if(currentBgmAudio) {
        currentBgmAudio.currentTime = 0;
        currentBgmAudio.volume = 0.6;
        currentBgmAudio.play().catch(e => console.log("BGM autoplay prevented"));
        currentBgmAudio.onended = () => {
            if(!isGameOver) {
                onLevelComplete();
            }
        };
    } else {
        console.error("Audio not found: " + bgmId);
        onLevelComplete();
    }
    
    highlightNextNote();
}

function playVictoryDance(onComplete) {
    const l = getImagePath('left');
    const r = getImagePath('right');
    const c = getImagePath('center');
    const moves = [r, c, l, c, r, c, l, c, r, c, l, c];
    let moveIndex = 0;
    const interval = 120;

    function nextMove() {
        if (moveIndex >= moves.length) {
            if (onComplete) onComplete();
            return;
        }
        shaky.src = moves[moveIndex];
        moveIndex++;
        setTimeout(nextMove, interval);
    }
    nextMove();
}

function createRipple(keyElement) {
  const rect = keyElement.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const color = keyElement.style.getPropertyValue('--active-color');

  const ripple = document.createElement('div');
  ripple.classList.add('screen-ripple');
  ripple.style.left = `${centerX}px`;
  ripple.style.top = `${centerY}px`;
  ripple.style.color = color;

  document.body.appendChild(ripple);
  ripple.addEventListener('animationend', () => ripple.remove());
}

function updateScoreDisplay() {
  const countStr = hitScore.toString().padStart(2, '0');
  comboCountEl.textContent = countStr;
  
  comboContainer.classList.remove('initial-state');
  comboLabelEl.style.opacity = 1;

  comboContainer.className = ''; 
  document.body.classList.remove('screen-shake');

  if (hitScore > 70) {
    comboLabelEl.textContent = 'AMAZING!';
    comboContainer.classList.add('rank-amazing');
    document.body.classList.add('screen-shake');
    setTimeout(() => document.body.classList.remove('screen-shake'), 100);
  } else if (hitScore > 50) { 
    comboLabelEl.textContent = 'NICE!';
    comboContainer.classList.add('rank-nice');
  } else {
    comboLabelEl.textContent = 'GO!';
    comboContainer.classList.add('rank-go');
  }
}

function handleKeyClick(key) {
    if (isGameOver || !isGameStarted) return;
    
    if(key === activeKey){
      key.classList.add('hit'); 
      setTimeout(() => key.classList.remove('hit'), 200);
      
      createRipple(key); 
      playSound('note_correct'); 
      
      hitScore++;
      updateScoreDisplay();
      
      highlightNextNote();
      nextShakyImage();
    } else {
      keyboard.classList.add('shake');
      setTimeout(() => keyboard.classList.remove('shake'), 350);
    }
}

function initGameSettings() {
    pickNextImageSet();
    shaky.src = getImagePath('right');
    initStartOverlay();
}