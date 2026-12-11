/**
 * BIRTHDAY NURSE WEBSITE — script.js
 * Full interactive animation controller
 * v2: Added intro screen, Adinda name, siren audio,
 *     Happy Birthday song, mobile fixes, SVG nurse
 *
 * HOW TO CUSTOMIZE:
 *  - Recipient name: RECIPIENT_NAME below
 *  - Photo: replace assets/foto-ulangtahun.jpg
 *  - Music: replace assets/birthday-music.mp3
 *  - Birthday song: replace assets/happy-birthday-song.mp3
 */

/* =====================================================
   CONFIGURATION
   ===================================================== */
const CONFIG = {
  RECIPIENT_NAME: 'Adinda Ika Safitri',
};

/* =====================================================
   SCENE STATE MANAGER
   ===================================================== */
const SceneManager = {
  current: 0,

  go(to, delay = 0) {
    setTimeout(() => {
      flashTransition(() => {
        const all = document.querySelectorAll('.scene');
        all.forEach(s => s.classList.remove('active'));
        const next = document.getElementById(`scene${to}`);
        if (next) {
          next.classList.add('active');
          this.current = to;
          this.onEnter(to);
        }
      });
    }, delay);
  },

  onEnter(n) {
    switch (n) {
      case 1: initScene1(); break;
      case 2: initScene2(); break;
      case 3: initScene3(); break;
      case 4: initScene4(); break;
    }
  }
};

/* =====================================================
   FLASH TRANSITION
   ===================================================== */
function flashTransition(callback) {
  const overlay = document.getElementById('flashOverlay');
  overlay.classList.add('flash');
  setTimeout(() => {
    callback();
    overlay.classList.remove('flash');
  }, 300);
}

/* =====================================================
   SCENE 1 — AMBULANCE ON THE WAY
   ===================================================== */
function initScene1() {
  const amb = document.getElementById('ambulance');

  // Reset ambulance position and animations
  amb.style.animation = 'none';
  amb.style.left = '-260px';
  amb.style.transform = '';
  void amb.offsetWidth; // force reflow

  // Calculate final stop position (just left of hospital)
  const vw = window.innerWidth;
  const ambWidth = amb.getBoundingClientRect().width || 220;
  const stopX = Math.max(vw - ambWidth - (vw > 768 ? 280 : 180), 20);

  // Inject dynamic keyframe
  let sheet = document.getElementById('dynamicKF');
  if (!sheet) {
    sheet = document.createElement('style');
    sheet.id = 'dynamicKF';
    document.head.appendChild(sheet);
  }
  sheet.textContent = `
    @keyframes ambulanceMoveD {
      0%   { left: -260px; }
      85%  { left: ${stopX + 20}px; }
      100% { left: ${stopX}px; }
    }
  `;

  // Start animation
  amb.style.animation =
    `ambulanceMoveD 6s cubic-bezier(0.25,0.1,0.4,1) forwards,
     ambBounce 0.4s ease-in-out infinite`;

  // Start siren sound (looping, synced with lights)
  startSiren();

  // Auto-advance after animation completes
  setTimeout(() => {
    // Stop siren
    stopSiren();
    document.querySelectorAll('#scene1 .siren-light').forEach(l => {
      l.style.animationPlayState = 'paused';
    });
    SceneManager.go(2, 800);
  }, 6800);
}

/* =====================================================
   SCENE 2 — NURSE RESCUE MISSION
   ===================================================== */
function initScene2() {
  const nurse     = document.getElementById('nurseChar');
  const nurseSvg  = nurse ? nurse.querySelector('.nurse-svg-s2') : null;
  const stretcher = document.getElementById('stretcher');
  const msgEl     = document.getElementById('scene2Msg');
  const medSymbols = document.getElementById('medSymbols');
  const nurseHearts = document.getElementById('nurseHearts');

  // Reset positions
  nurse.style.transition     = 'none';
  stretcher.style.transition = 'none';
  nurse.style.left    = '-130px';
  stretcher.style.left = '-200px';
  medSymbols.style.opacity  = '0';
  nurseHearts.style.opacity = '0';
  if (nurseSvg) {
    nurseSvg.classList.remove('examining', 'stopped');
  }

  const vw = window.innerWidth;
  const centerX    = Math.round(vw * 0.38);
  const nurseExamX = Math.round(vw * 0.44);

  // Step 1: Nurse walks in
  setTimeout(() => {
    nurse.style.transition = 'left 1.5s ease-out';
    nurse.style.left = `${centerX}px`;
    updateMsg('🚑 Nurse is arriving!', msgEl);
  }, 500);

  // Step 2: Stretcher rolls in
  setTimeout(() => {
    stretcher.style.transition = 'left 1.8s ease-out';
    stretcher.style.left = `${Math.round(vw * 0.28)}px`;
    updateMsg('🛏️ Pushing the patient out...', msgEl);
  }, 1800);

  // Step 3: Nurse walks closer, starts examining
  setTimeout(() => {
    nurse.style.transition = 'left 1s ease-out';
    nurse.style.left = `${nurseExamX}px`;
    updateMsg('🩺 Checking on the patient...', msgEl);
    setTimeout(() => {
      if (nurseSvg) nurseSvg.classList.add('examining', 'stopped');
    }, 1100);
  }, 4000);

  // Step 4: Medical symbols
  setTimeout(() => {
    medSymbols.style.opacity = '1';
    medSymbols.style.left    = `${Math.round(vw * 0.4)}px`;
    updateMsg('💊 Nurse is treating the patient...', msgEl);
  }, 5500);

  // Step 5: Mission accomplished — nurse walks again, hearts appear
  setTimeout(() => {
    if (nurseSvg) nurseSvg.classList.remove('examining', 'stopped');
    nurseHearts.style.transition = 'opacity 0.5s ease';
    nurseHearts.style.opacity    = '1';
    updateMsg('✅ Patient successfully treated! Mission accomplished! 🎉', msgEl);
  }, 7500);

  // Step 6: Next scene
  setTimeout(() => {
    SceneManager.go(3, 1500);
  }, 10500);
}

function updateMsg(text, el) {
  el.style.animation = 'none';
  void el.offsetWidth;
  el.textContent = text;
  el.closest('.text-bubble').style.animation = 'none';
  void el.closest('.text-bubble').offsetWidth;
  el.closest('.text-bubble').style.animation = 'bubblePop 0.4s cubic-bezier(0.34,1.56,0.64,1)';
}

/* =====================================================
   SCENE 3 — THE MYSTERIOUS BUTTON
   ===================================================== */
function initScene3() {
  const waitText  = document.getElementById('s3WaitText');
  const specText  = document.getElementById('s3SpecialText');
  const btnWrap   = document.getElementById('bigBtnWrap');
  const surpriseBtn = document.getElementById('surpriseBtn');

  // Reset
  waitText.classList.remove('show');
  specText.classList.remove('show');
  btnWrap.classList.remove('show');

  // Staggered reveal
  setTimeout(() => waitText.classList.add('show'), 600);
  setTimeout(() => specText.classList.add('show'), 1400);
  setTimeout(() => btnWrap.classList.add('show'), 2200);

  // Button click → Scene 4
  surpriseBtn.onclick = () => {
    surpriseBtn.style.transform = 'scale(0.9)';
    playSound('popSound');
    setTimeout(() => {
      SceneManager.go(4, 0);
    }, 350);
  };
}

/* =====================================================
   SCENE 4 — THE BIG BIRTHDAY SURPRISE
   ===================================================== */
function initScene4() {
  // Set recipient name
  const nameEl = document.getElementById('recipientName');
  if (nameEl) nameEl.textContent = CONFIG.RECIPIENT_NAME;

  // 1. BOOM effect
  const boom = document.getElementById('boomOverlay');
  setTimeout(() => {
    boom.classList.add('active');
    playSound('popSound');
  }, 300);

  // 2. Confetti rain
  setTimeout(() => {
    launchConfetti();
  }, 600);

  // 3. Fireworks
  setTimeout(() => {
    startFireworks();
  }, 1000);

  // 4. Play Happy Birthday song exactly when title appears (~1.4s after content fades in)
  //    birthday-content fades in at 1.4s delay, song starts 200ms after that
  setTimeout(() => {
    playHappyBirthday();
  }, 1600);

  // 5. Background music starts after the birthday song finishes (fallback: 30s)
  //    Try to detect duration; if song unavailable, start bgMusic immediately
  const hbSong = document.getElementById('happyBirthdaySong');
  let hbDuration = 30000;
  if (hbSong) {
    hbSong.addEventListener('loadedmetadata', () => {
      hbDuration = (hbSong.duration || 30) * 1000;
    }, { once: true });
    hbSong.addEventListener('ended', () => {
      tryPlayMusic();
    }, { once: true });
  }
  // Fallback: if song not available, play bgMusic after short delay
  setTimeout(() => {
    if (!musicPlaying && (!hbSong || hbSong.paused || hbSong.ended)) {
      tryPlayMusic();
    }
  }, 3000);

  // Candle interactions
  const wishBtn    = document.getElementById('wishBtn');
  const relightBtn = document.getElementById('relightBtn');
  const wishMsg    = document.getElementById('wishMsg');

  wishBtn.onclick = () => {
    blowOutCandles();
    wishBtn.style.display = 'none';
    relightBtn.style.display = 'inline-block';
    wishMsg.classList.add('show');
    playSound('popSound');
  };

  relightBtn.onclick = () => {
    lightCandles();
    relightBtn.style.display = 'none';
    wishBtn.style.display = 'inline-block';
    wishMsg.classList.remove('show');
  };
}

/* =====================================================
   CANDLE ANIMATION
   ===================================================== */
function blowOutCandles() {
  for (let i = 1; i <= 3; i++) {
    const fw = document.getElementById(`flame${i}`);
    if (fw) {
      fw.style.transition = 'opacity 0.6s ease, transform 0.4s ease';
      fw.style.opacity = '0';
      fw.style.transform = 'scale(0.1)';
    }
  }
}

function lightCandles() {
  for (let i = 1; i <= 3; i++) {
    const fw = document.getElementById(`flame${i}`);
    if (fw) {
      fw.style.transition = 'opacity 0.5s ease, transform 0.4s ease';
      fw.style.opacity = '1';
      fw.style.transform = 'scale(1)';
    }
  }
}

/* =====================================================
   CONFETTI SYSTEM
   ===================================================== */
const CONFETTI_COLORS = [
  '#ff8fab','#ffb3c6','#c8b6e2','#a8d8f0',
  '#ffe680','#ff6b6b','#b5e8c8','#fff','#d0b4f5','#ffb347'
];
const CONFETTI_SHAPES = ['square', 'circle', 'ribbon'];

function launchConfetti() {
  const container = document.getElementById('confettiContainer');
  container.innerHTML = '';

  const count = 120;
  for (let i = 0; i < count; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';

    const color = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
    const size  = Math.random() * 10 + 6;
    const left  = Math.random() * 100;
    const delay = Math.random() * 3;
    const dur   = Math.random() * 3 + 3;
    const shape = CONFETTI_SHAPES[Math.floor(Math.random() * 3)];

    piece.style.cssText = `
      left: ${left}%;
      width: ${shape === 'ribbon' ? size / 3 : size}px;
      height: ${shape === 'ribbon' ? size * 2.5 : size}px;
      background: ${color};
      border-radius: ${shape === 'circle' ? '50%' : shape === 'ribbon' ? '2px' : '2px'};
      animation-duration: ${dur}s;
      animation-delay: ${delay}s;
    `;
    container.appendChild(piece);
  }

  // Continuous waves
  let wave = 0;
  const interval = setInterval(() => {
    wave++;
    if (wave > 6) { clearInterval(interval); return; }
    for (let i = 0; i < 30; i++) {
      const p = document.createElement('div');
      p.className = 'confetti-piece';
      const color = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
      const size = Math.random() * 10 + 6;
      p.style.cssText = `
        left: ${Math.random() * 100}%;
        width: ${size}px;
        height: ${size}px;
        background: ${color};
        border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
        animation-duration: ${Math.random() * 2 + 3}s;
        animation-delay: 0s;
      `;
      container.appendChild(p);
      setTimeout(() => p.remove(), 6000);
    }
  }, 2000);
}

/* =====================================================
   FIREWORKS SYSTEM (Canvas)
   ===================================================== */
let fireworksRAF = null;

function startFireworks() {
  const canvas = document.getElementById('fireworksCanvas');
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const particles = [];
  const rockets   = [];
  const FW_COLORS = [
    '#ff8fab','#ffb3c6','#ffe680','#b5e8c8',
    '#a8d8f0','#c8b6e2','#ff6b6b','#fff','#d0b4f5','#ffb347'
  ];

  class Particle {
    constructor(x, y, color) {
      this.x  = x; this.y = y;
      this.vx = (Math.random() - 0.5) * 8;
      this.vy = (Math.random() - 0.5) * 8 - 2;
      this.alpha = 1;
      this.color = color;
      this.size  = Math.random() * 3 + 1.5;
      this.decay = Math.random() * 0.015 + 0.012;
      this.gravity = 0.1;
      this.trail = [];
    }
    update() {
      this.trail.push({ x: this.x, y: this.y });
      if (this.trail.length > 5) this.trail.shift();
      this.vx *= 0.97;
      this.vy += this.gravity;
      this.x  += this.vx;
      this.y  += this.vy;
      this.alpha -= this.decay;
    }
    draw() {
      ctx.save();
      this.trail.forEach((p, i) => {
        const a = (i / this.trail.length) * this.alpha * 0.4;
        ctx.globalAlpha = a;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, this.size * 0.5, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = this.alpha;
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  class Rocket {
    constructor() {
      this.x = Math.random() * canvas.width * 0.8 + canvas.width * 0.1;
      this.y = canvas.height;
      this.vy = -(Math.random() * 6 + 8);
      this.targetY = Math.random() * canvas.height * 0.45 + canvas.height * 0.05;
      this.color = FW_COLORS[Math.floor(Math.random() * FW_COLORS.length)];
      this.exploded = false;
      this.trail = [];
    }
    update() {
      this.trail.push({ x: this.x, y: this.y });
      if (this.trail.length > 8) this.trail.shift();
      this.y += this.vy;
      if (this.y <= this.targetY) this.explode();
    }
    explode() {
      this.exploded = true;
      const count = Math.floor(Math.random() * 40 + 50);
      for (let i = 0; i < count; i++) {
        particles.push(new Particle(this.x, this.y, this.color));
      }
      // Ring of sparkles
      for (let i = 0; i < 12; i++) {
        const p = new Particle(this.x, this.y, '#fff');
        const angle = (i / 12) * Math.PI * 2;
        const speed = Math.random() * 3 + 2;
        p.vx = Math.cos(angle) * speed;
        p.vy = Math.sin(angle) * speed;
        particles.push(p);
      }
    }
    draw() {
      ctx.save();
      this.trail.forEach((p, i) => {
        const a = (i / this.trail.length) * 0.6;
        ctx.globalAlpha = a;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      ctx.fillStyle = this.color;
      ctx.shadowBlur = 10;
      ctx.shadowColor = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Launch rockets at intervals
  let launchCount = 0;
  const launchInterval = setInterval(() => {
    launchCount++;
    rockets.push(new Rocket());
    if (launchCount >= 25) clearInterval(launchInterval);
  }, 600);

  function loop() {
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Rockets
    for (let i = rockets.length - 1; i >= 0; i--) {
      if (!rockets[i].exploded) {
        rockets[i].update();
        rockets[i].draw();
      } else {
        rockets.splice(i, 1);
      }
    }

    // Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      particles[i].update();
      particles[i].draw();
      if (particles[i].alpha <= 0) particles.splice(i, 1);
    }

    fireworksRAF = requestAnimationFrame(loop);
  }
  loop();

  // Stop after 20s
  setTimeout(() => {
    if (fireworksRAF) cancelAnimationFrame(fireworksRAF);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, 20000);
}

/* =====================================================
   AUDIO SYSTEM
   ===================================================== */
let musicPlaying = false;
const musicBtn  = document.getElementById('musicBtn');
const musicIcon = document.getElementById('musicIcon');
const bgMusic   = document.getElementById('bgMusic');
const sirenEl   = document.getElementById('sirenSound');
let sirenPlaying = false;

/* ---- Music toggle button ---- */
musicBtn.addEventListener('click', () => {
  if (musicPlaying) {
    bgMusic.pause();
    musicPlaying = false;
    musicIcon.classList.remove('playing');
    musicBtn.classList.add('muted');
  } else {
    tryPlayMusic();
  }
});

function tryPlayMusic() {
  if (!musicPlaying) {
    bgMusic.volume = masterVolume;
    bgMusic.play().then(() => {
      musicPlaying = true;
      musicIcon.classList.add('playing');
      musicBtn.classList.remove('muted');
    }).catch(() => {});
  }
}

/* ---- Siren control (Scene 1) ---- */
function startSiren() {
  if (!sirenEl || sirenPlaying) return;
  sirenEl.volume = Math.min(masterVolume * 1.1, 1.0);
  sirenEl.currentTime = 0;
  sirenEl.play().then(() => {
    sirenPlaying = true;
  }).catch(() => {});
}

function stopSiren() {
  if (!sirenEl) return;
  sirenEl.pause();
  sirenEl.currentTime = 0;
  sirenPlaying = false;
}

/* ---- Happy Birthday song ---- */
function playHappyBirthday() {
  const hb = document.getElementById('happyBirthdaySong');
  if (!hb) return;
  hb.volume = masterVolume;
  hb.currentTime = 0;
  hb.play().catch(() => {
    // File not available — fallback to bgMusic immediately
    tryPlayMusic();
  });
}

function stopHappyBirthday() {
  const hb = document.getElementById('happyBirthdaySong');
  if (hb) { hb.pause(); hb.currentTime = 0; }
}

/* ---- Generic sound effect ---- */
function playSound(id) {
  try {
    const el = document.getElementById(id);
    if (el) {
      el.currentTime = 0;
      el.volume = Math.min(masterVolume * 0.8, 1.0);
      el.play().catch(() => {});
    }
  } catch (e) {}
}

/* ---- Master volume ---- */
let masterVolume = 0.75;

function setMasterVolume(v) {
  masterVolume = Math.max(0, Math.min(1, v));
  if (bgMusic) bgMusic.volume = masterVolume;
  const hb = document.getElementById('happyBirthdaySong');
  if (hb) hb.volume = masterVolume;
  if (sirenEl) sirenEl.volume = Math.min(masterVolume * 1.1, 1.0);
  // Reflect muted state on button
  if (masterVolume === 0) {
    musicBtn.classList.add('muted');
  } else {
    musicBtn.classList.remove('muted');
  }
}

/* Build volume slider (floating, bottom-right) */
function buildVolumeCtrl() {
  const ctrl = document.createElement('div');
  ctrl.className = 'volume-ctrl';
  ctrl.id = 'volumeCtrl';
  ctrl.innerHTML = `
    <div class="vol-slider-wrap" id="volSliderWrap">
      <span class="vol-label">VOL</span>
      <input type="range" class="vol-range" id="volRange"
             min="0" max="100" value="75" orient="vertical" />
    </div>
  `;
  document.body.appendChild(ctrl);

  const range = document.getElementById('volRange');
  range.addEventListener('input', () => {
    setMasterVolume(range.value / 100);
  });
  // Keep in sync with music btn
  musicBtn.addEventListener('click', () => {
    // After toggle, reflect mute state in slider
    setTimeout(() => {
      if (!musicPlaying && masterVolume > 0) {
        range.value = 0;
        setMasterVolume(0);
      } else if (masterVolume === 0) {
        range.value = 75;
        setMasterVolume(0.75);
      }
    }, 50);
  });
}

/* =====================================================
   SKIP BUTTONS
   ===================================================== */
document.getElementById('skipBtn1').addEventListener('click', () => {
  stopSiren();
  SceneManager.go(2, 0);
});
document.getElementById('skipBtn2').addEventListener('click', () => {
  SceneManager.go(3, 0);
});

/* =====================================================
   REPLAY BUTTON
   ===================================================== */
document.getElementById('replayBtn').addEventListener('click', () => {
  // Stop fireworks
  if (fireworksRAF) {
    cancelAnimationFrame(fireworksRAF);
    fireworksRAF = null;
  }
  // Clear canvas
  const canvas = document.getElementById('fireworksCanvas');
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Clear confetti
  document.getElementById('confettiContainer').innerHTML = '';

  // Reset candle state
  document.getElementById('wishBtn').style.display = 'inline-block';
  document.getElementById('relightBtn').style.display = 'none';
  document.getElementById('wishMsg').classList.remove('show');
  lightCandles();

  // Reset boom overlay
  document.getElementById('boomOverlay').classList.remove('active');

  // Stop all audio
  stopSiren();
  stopHappyBirthday();
  bgMusic.pause();
  bgMusic.currentTime = 0;
  musicPlaying = false;
  musicIcon.classList.remove('playing');
  musicBtn.classList.add('muted');

  SceneManager.go(1, 0);
});

/* =====================================================
   RESIZE HANDLER
   ===================================================== */
window.addEventListener('resize', () => {
  const canvas = document.getElementById('fireworksCanvas');
  if (canvas) {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
});

/* =====================================================
   BOOT — Start the show!
   ===================================================== */
document.addEventListener('DOMContentLoaded', () => {
  // Apply recipient name everywhere it appears
  document.querySelectorAll('#recipientName').forEach(el => {
    el.textContent = CONFIG.RECIPIENT_NAME;
  });

  // Build volume control
  buildVolumeCtrl();

  // ---- INTRO SCREEN HANDLER ----
  const introScreen = document.getElementById('introScreen');
  const startBtn    = document.getElementById('startBtn');

  if (startBtn && introScreen) {
    startBtn.addEventListener('click', () => {
      // User interaction — unlock audio context
      audioUnlocked = true;

      // Animate intro out
      introScreen.classList.add('hide');
      setTimeout(() => {
        introScreen.style.display = 'none';
        // Show music button
        document.getElementById('musicBtn').style.display = 'flex';
      }, 650);

      // Start Scene 1
      setTimeout(() => {
        // Scene 1 is already .active in HTML
        initScene1();
      }, 400);
    });
  } else {
    // Fallback: no intro, start directly
    document.getElementById('musicBtn').style.display = 'flex';
    initScene1();
  }

  // Also handle first-interaction music start (for browsers that need it)
  document.addEventListener('click', () => {
    if (audioUnlocked && !musicPlaying && SceneManager.current > 3) {
      tryPlayMusic();
    }
  });
});

// Track if audio is unlocked by user gesture
let audioUnlocked = false;
