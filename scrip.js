/* =====================================================================
   CONFESSION LOVE WEBSITE — script.js
   Vanilla JS. Diorganisir per-scene agar mudah dimodifikasi.
   ===================================================================== */

(() => {
  'use strict';

  /* ===================================================================
     0. KONFIGURASI — UBAH DI SINI SESUAI KEBUTUHANMU
     =================================================================== */
  const CONFIG = {
    // Tanggal pertama kali bertemu (YYYY, MM(0-11), DD)
    FIRST_MET_DATE: new Date(2023, 5, 14),

    // Teks efek mengetik di Scene 2 (satu string per baris)
    TYPING_LINES: [
      'Hai...',
      'Aku punya sesuatu untukmu.',
      'Ayo main sebentar.'
    ],

    // Target tangkapan hati di mini game
    HEARTS_TARGET: 15,
    GAME_DURATION_MS: 30000,

    // Caption galeri foto (ganti sesuai cerita kalian, gambar tinggal ganti file)
    GALLERY_ITEMS: [
      { caption: 'saat pertama kali ngobrol', icon: '💬' },
      { caption: 'waktu kita ketawa bareng', icon: '😄' },
      { caption: 'jalan-jalan random itu', icon: '🌇' },
      { caption: 'momen paling nyaman', icon: '🌙' },
      { caption: 'yang selalu aku inget', icon: '✨' },
      { caption: 'kamu, di hari biasa', icon: '🤍' }
    ],

    // File musik — ganti isi file MP3-nya saja, nama harus sama
    MUSIC_INTRO: 'assets/music-intro.mp3',
    MUSIC_HAPPY: 'assets/music-happy.mp3'
  };

  /* ===================================================================
     1. SCENE MANAGER
     =================================================================== */
  const SCENE_ORDER = [
    'scene-loading', 'scene-sky', 'scene-typing', 'scene-game',
    'scene-letter', 'scene-gallery', 'scene-countdown', 'scene-timeline',
    'scene-confession', 'scene-celebration'
  ];

  const sceneEls = {};
  SCENE_ORDER.forEach(id => { sceneEls[id] = document.getElementById(id); });

  let currentSceneId = 'scene-loading';

  function goToScene(id) {
    if (!sceneEls[id] || id === currentSceneId) return;
    sceneEls[currentSceneId] && sceneEls[currentSceneId].classList.remove('is-active');
    sceneEls[id].classList.add('is-active');
    currentSceneId = id;
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });

    // Panggil hook inisialisasi khusus scene (lazy, sekali jalan per kunjungan)
    const hook = SCENE_INIT_HOOKS[id];
    if (hook && !hook._done) { hook(); hook._done = true; }
    if (SCENE_ENTER_HOOKS[id]) SCENE_ENTER_HOOKS[id]();
  }

  // Diekspos supaya jaring pengaman inline di <head> (yang jalan independen
  // dari script.js) bisa memicu transisi scene yang "asli" — lengkap dengan
  // init hooks-nya (bintang, dsb) — bukan cuma tukar class secara manual.
  window.__confessionGoToScene = goToScene;

  const SCENE_INIT_HOOKS = {};
  const SCENE_ENTER_HOOKS = {};

  /* ===================================================================
     2. CURSOR GLOW
     =================================================================== */
  const cursorGlow = document.getElementById('cursorGlow');
  if (cursorGlow) {
    window.addEventListener('pointermove', (e) => {
      cursorGlow.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
    }, { passive: true });

    document.addEventListener('pointerover', (e) => {
      if (e.target.closest('button, a, .envelope, .polaroid')) {
        cursorGlow.classList.add('is-hover');
      }
    });
    document.addEventListener('pointerout', (e) => {
      if (e.target.closest('button, a, .envelope, .polaroid')) {
        cursorGlow.classList.remove('is-hover');
      }
    });
  }

  /* ===================================================================
     3. LOADING SCREEN
     =================================================================== */
  (function initLoading() {
    const fill = document.getElementById('loadingBarFill');
    let progress = 0;
    let done = false;

    function finishLoading() {
      if (done) return;
      done = true;
      clearInterval(timer);
      clearTimeout(safetyTimer);
      if (fill) fill.style.width = '100%';
      setTimeout(() => goToScene('scene-sky'), 400);
    }

    const timer = setInterval(() => {
      progress += Math.random() * 18 + 6;
      if (progress >= 100) {
        progress = 100;
        finishLoading();
      }
      if (fill) fill.style.width = progress + '%';
    }, 260);

    // Jaring pengaman: apa pun yang terjadi (lambat, aset gagal, dll),
    // paksa lanjut dari loading screen paling lama 5 detik.
    const safetyTimer = setTimeout(finishLoading, 5000);
  })();

  /* ===================================================================
     4. SCENE 1 — SKY (stars, meteors, clouds)
     =================================================================== */
  SCENE_INIT_HOOKS['scene-sky'] = function initSky() {
    const canvas = document.getElementById('skyCanvas');
    const ctx = canvas.getContext('2d');
    let w, h, stars = [], meteors = [];

    function resize() {
      w = canvas.width = canvas.offsetWidth;
      h = canvas.height = canvas.offsetHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    const STAR_COUNT = Math.min(140, Math.floor((window.innerWidth * window.innerHeight) / 9000));
    for (let i = 0; i < STAR_COUNT; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h * 0.85,
        r: Math.random() * 1.4 + 0.3,
        twinkleSpeed: Math.random() * 0.02 + 0.005,
        twinklePhase: Math.random() * Math.PI * 2
      });
    }

    function maybeSpawnMeteor() {
      if (Math.random() < 0.006 && meteors.length < 2) {
        const startX = Math.random() * w * 0.6 + w * 0.2;
        meteors.push({ x: startX, y: -10, vx: 4.5, vy: 3, life: 1 });
      }
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      const t = Date.now() * 0.001;

      stars.forEach(s => {
        const twinkle = 0.5 + 0.5 * Math.sin(t * (s.twinkleSpeed * 60) + s.twinklePhase);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${0.35 + twinkle * 0.65})`;
        ctx.shadowBlur = 6;
        ctx.shadowColor = 'rgba(255,255,255,0.8)';
        ctx.fill();
      });
      ctx.shadowBlur = 0;

      maybeSpawnMeteor();
      meteors.forEach(m => {
        ctx.beginPath();
        const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 12, m.y - m.vy * 12);
        grad.addColorStop(0, 'rgba(255,255,255,0.9)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.vx * 12, m.y - m.vy * 12);
        ctx.stroke();
        m.x += m.vx; m.y += m.vy;
      });
      meteors = meteors.filter(m => m.x < w + 50 && m.y < h + 50);

      requestAnimationFrame(draw);
    }
    draw();

    // Clouds
    const cloudsWrap = document.getElementById('clouds');
    for (let i = 0; i < 4; i++) {
      const cloud = document.createElement('div');
      cloud.className = 'cloud';
      const width = 140 + Math.random() * 160;
      cloud.style.cssText = `
        width:${width}px; height:${width * 0.4}px;
        top:${10 + Math.random() * 50}%;
        animation-duration:${50 + Math.random() * 40}s;
        animation-delay:${-Math.random() * 40}s;
      `;
      cloudsWrap.appendChild(cloud);
    }
  };

  document.getElementById('btnStart').addEventListener('click', () => {
    startAudio();
    goToScene('scene-typing');
  });

  /* ===================================================================
     5. SCENE 2 — TYPING EFFECT
     =================================================================== */
  SCENE_ENTER_HOOKS['scene-typing'] = function runTyping() {
    spawnParticles('particlesTyping', 26);
    const textEl = document.getElementById('typingText');
    const cursorEl = document.getElementById('typingCursor');
    textEl.textContent = '';
    let lineIndex = 0, charIndex = 0, cancelled = false;

    function typeNextChar() {
      if (cancelled) return;
      const line = CONFIG.TYPING_LINES[lineIndex];
      if (charIndex < line.length) {
        textEl.textContent += line.charAt(charIndex);
        charIndex++;
        setTimeout(typeNextChar, 45 + Math.random() * 35);
      } else {
        lineIndex++;
        if (lineIndex < CONFIG.TYPING_LINES.length) {
          setTimeout(() => {
            textEl.textContent = '';
            charIndex = 0;
            typeNextChar();
          }, 900);
        } else {
          setTimeout(() => { if (!cancelled) goToScene('scene-game'); }, 1400);
        }
      }
    }
    typeNextChar();

    document.getElementById('btnSkipTyping').onclick = () => {
      cancelled = true;
      goToScene('scene-game');
    };
  };

  /* ===================================================================
     6. SCENE 3 — MINI GAME: TANGKAP HATI
     =================================================================== */
  SCENE_ENTER_HOOKS['scene-game'] = function setupGame() {
    document.getElementById('gameIntro').classList.remove('is-hidden');
    document.getElementById('gameComplete').classList.remove('is-visible');
    document.getElementById('gameField').classList.remove('is-active');
    document.getElementById('scoreCount').textContent = '0';
    document.getElementById('gameProgressFill').style.width = '0%';
  };

  const HEART_EMOJIS = ['💗', '💖', '💕', '❤️', '💘'];
  let gameScore = 0;
  let gameSpawnTimer = null;
  let gameActive = false;

  document.getElementById('btnGameStart').addEventListener('click', () => {
    document.getElementById('gameIntro').classList.add('is-hidden');
    document.getElementById('gameField').classList.add('is-active');
    startHeartGame();
  });

  function startHeartGame() {
    gameScore = 0;
    gameActive = true;
    const field = document.getElementById('gameField');
    field.innerHTML = '';
    updateGameHUD();

    function spawnHeart() {
      if (!gameActive || gameScore >= CONFIG.HEARTS_TARGET) return;
      const heart = document.createElement('button');
      heart.className = 'game-heart';
      heart.type = 'button';
      heart.setAttribute('aria-label', 'Tangkap hati');
      heart.textContent = HEART_EMOJIS[Math.floor(Math.random() * HEART_EMOJIS.length)];

      const margin = 8;
      const x = margin + Math.random() * (100 - margin * 2);
      const y = margin + Math.random() * (100 - margin * 2);
      heart.style.left = x + '%';
      heart.style.top = y + '%';

      let caught = false;
      const catchHeart = () => {
        if (caught) return;
        caught = true;
        heart.classList.add('is-caught');
        gameScore++;
        updateGameHUD();
        playSfx('catch');
        setTimeout(() => heart.remove(), 400);
        if (gameScore >= CONFIG.HEARTS_TARGET) finishGame();
      };
      heart.addEventListener('pointerdown', catchHeart);

      field.appendChild(heart);

      // Hati hilang otomatis jika tidak ditangkap dalam beberapa detik
      setTimeout(() => { if (!caught) heart.remove(); }, 2600);
    }

    gameSpawnTimer = setInterval(spawnHeart, 550);
    spawnHeart();
  }

  function updateGameHUD() {
    document.getElementById('scoreCount').textContent = gameScore;
    const pct = Math.min(100, (gameScore / CONFIG.HEARTS_TARGET) * 100);
    document.getElementById('gameProgressFill').style.width = pct + '%';
  }

  function finishGame() {
    gameActive = false;
    clearInterval(gameSpawnTimer);
    setTimeout(() => {
      document.getElementById('gameField').classList.remove('is-active');
      document.getElementById('gameComplete').classList.add('is-visible');
      confettiBurst(0.25);
    }, 500);
  }

  document.getElementById('btnGameNext').addEventListener('click', () => goToScene('scene-letter'));

  /* ===================================================================
     7. SCENE 4 — LETTER (envelope)
     =================================================================== */
  SCENE_INIT_HOOKS['scene-letter'] = function initLetter() {
    const envelope = document.getElementById('envelope');
    envelope.addEventListener('click', () => {
      if (envelope.classList.contains('is-open')) return;
      envelope.classList.add('is-open');
      playSfx('open');
      document.getElementById('letterHint').style.display = 'none';
      setTimeout(() => {
        document.getElementById('btnLetterNext').style.display = 'inline-flex';
      }, 1000);
    });
  };

  document.getElementById('btnLetterNext').addEventListener('click', () => goToScene('scene-gallery'));

  /* ===================================================================
     8. SCENE 5 — GALLERY (polaroid)
     =================================================================== */
  SCENE_INIT_HOOKS['scene-gallery'] = function initGallery() {
    const grid = document.getElementById('polaroidGrid');
    CONFIG.GALLERY_ITEMS.forEach((item, i) => {
      const card = document.createElement('div');
      card.className = 'polaroid';
      card.style.setProperty('--rot', `${(i % 2 === 0 ? -1 : 1) * (3 + (i % 3) * 2)}deg`);
      card.innerHTML = `
        <div class="polaroid-photo">
          <!-- Ganti dengan: <img src="assets/gallery/foto-${i + 1}.jpg" alt=""> -->
          <span>${item.icon}</span>
        </div>
        <span class="polaroid-caption">${item.caption}</span>
      `;
      grid.appendChild(card);
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry, idx) => {
        if (entry.isIntersecting) {
          setTimeout(() => entry.target.classList.add('is-visible'), idx * 90);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });
    grid.querySelectorAll('.polaroid').forEach(el => observer.observe(el));
  };

  document.getElementById('btnGalleryNext').addEventListener('click', () => goToScene('scene-countdown'));

  /* ===================================================================
     9. SCENE 6 — COUNTDOWN
     =================================================================== */
  SCENE_ENTER_HOOKS['scene-countdown'] = function runCountdown() {
    spawnParticles('particlesCountdown', 20);
    const days = Math.max(0, Math.floor((Date.now() - CONFIG.FIRST_MET_DATE.getTime()) / 86400000));
    const numEl = document.getElementById('countdownNumber');
    const dateEl = document.getElementById('countdownDate');

    dateEl.textContent = 'sejak ' + CONFIG.FIRST_MET_DATE.toLocaleDateString('id-ID', {
      day: 'numeric', month: 'long', year: 'numeric'
    });

    let current = 0;
    const duration = 1600;
    const start = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      current = Math.floor(eased * days);
      numEl.textContent = current.toLocaleString('id-ID');
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  };

  document.getElementById('btnCountdownNext').addEventListener('click', () => goToScene('scene-timeline'));

  /* ===================================================================
     10. SCENE 7 — TIMELINE
     =================================================================== */
  SCENE_ENTER_HOOKS['scene-timeline'] = function runTimeline() {
    const nodes = document.querySelectorAll('.timeline-node');
    const line = document.getElementById('timelineLine');
    nodes.forEach(n => n.classList.remove('is-visible'));
    line.classList.remove('is-drawn');

    void line.offsetWidth; // reflow supaya animasi bisa diulang
    setTimeout(() => line.classList.add('is-drawn'), 100);
    nodes.forEach((node, i) => {
      setTimeout(() => node.classList.add('is-visible'), 300 + i * 350);
    });
  };

  document.getElementById('btnTimelineNext').addEventListener('click', () => goToScene('scene-confession'));

  /* ===================================================================
     11. SCENE 8 — CONFESSION (klimaks)
     =================================================================== */
  SCENE_INIT_HOOKS['scene-confession'] = function initConfessionSky() {
    const canvas = document.getElementById('confessionCanvas');
    const ctx = canvas.getContext('2d');
    let w, h, stars = [];
    function resize() { w = canvas.width = canvas.offsetWidth; h = canvas.height = canvas.offsetHeight; }
    resize();
    window.addEventListener('resize', resize);
    const COUNT = Math.min(160, Math.floor((window.innerWidth * window.innerHeight) / 8000));
    for (let i = 0; i < COUNT; i++) {
      stars.push({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.5 + 0.3, phase: Math.random() * Math.PI * 2 });
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      const t = Date.now() * 0.001;
      stars.forEach(s => {
        const tw = 0.5 + 0.5 * Math.sin(t + s.phase);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${0.3 + tw * 0.7})`;
        ctx.shadowBlur = 6; ctx.shadowColor = 'rgba(255,255,255,.8)';
        ctx.fill();
      });
      requestAnimationFrame(draw);
    }
    draw();

    // Kelopak sakura jatuh
    const sakuraLayer = document.getElementById('sakuraLayer');
    for (let i = 0; i < 22; i++) {
      const petal = document.createElement('span');
      petal.className = 'sakura';
      petal.textContent = '🌸';
      petal.style.left = Math.random() * 100 + '%';
      petal.style.animationDuration = (8 + Math.random() * 10) + 's';
      petal.style.animationDelay = (-Math.random() * 15) + 's';
      petal.style.fontSize = (0.8 + Math.random() * 0.9) + 'rem';
      sakuraLayer.appendChild(petal);
    }
  };

  SCENE_ENTER_HOOKS['scene-confession'] = function runConfession() {
    const lines = document.querySelectorAll('#confessionLines [data-line]');
    const question = document.getElementById('confessionQuestion');
    lines.forEach(l => l.classList.remove('is-visible'));
    question.classList.remove('is-visible');

    lines.forEach((line, i) => {
      setTimeout(() => line.classList.add('is-visible'), 600 + i * 1300);
    });
    const totalDelay = 600 + lines.length * 1300 + 400;
    setTimeout(() => question.classList.add('is-visible'), totalDelay);
    setTimeout(initEvasiveNoButton, totalDelay + 200);
  };

  // Tombol "Tidak" yang kabur dari kursor / sentuhan
  const NO_EMOJIS = ['🤍', '😳', '🙈', '😅', '🥺', '👀'];
  let evasiveInitialized = false;

  function initEvasiveNoButton() {
    const btnNo = document.getElementById('btnNo');
    const container = document.getElementById('confessionButtons');
    if (evasiveInitialized) return;
    evasiveInitialized = true;

    let scale = 1;

    function relocate() {
      const cRect = container.getBoundingClientRect();
      const sceneRect = document.getElementById('scene-confession').getBoundingClientRect();
      const btnW = btnNo.offsetWidth || 120;
      const btnH = btnNo.offsetHeight || 50;

      const maxX = sceneRect.width - btnW - 24;
      const maxY = sceneRect.height - btnH - 24;
      const newX = Math.max(24, Math.random() * maxX);
      const newY = Math.max(24, Math.random() * maxY);

      scale = Math.max(0.55, scale - 0.05);
      const rotate = (Math.random() - 0.5) * 60;

      btnNo.style.position = 'fixed';
      btnNo.style.left = newX + 'px';
      btnNo.style.top = newY + 'px';
      btnNo.style.transform = `rotate(${rotate}deg) scale(${scale})`;
      btnNo.style.zIndex = '50';

      if (Math.random() < 0.5) {
        btnNo.textContent = NO_EMOJIS[Math.floor(Math.random() * NO_EMOJIS.length)];
      } else {
        btnNo.textContent = '🤍 Tidak';
      }
    }

    function proximityCheck(clientX, clientY) {
      const rect = btnNo.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dist = Math.hypot(clientX - cx, clientY - cy);
      if (dist < 110) relocate();
    }

    document.addEventListener('pointermove', (e) => {
      if (currentSceneId !== 'scene-confession') return;
      proximityCheck(e.clientX, e.clientY);
    }, { passive: true });

    btnNo.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      relocate();
    });
    btnNo.addEventListener('touchstart', (e) => {
      e.preventDefault();
      relocate();
    }, { passive: false });
  }

  document.getElementById('btnYes').addEventListener('click', () => {
    playHappyMusic();
    confettiBurst(1);
    setTimeout(() => confettiFireworks(), 300);
    goToScene('scene-celebration');
  });

  /* ===================================================================
     12. SCENE 9 — CELEBRATION
     =================================================================== */
  SCENE_ENTER_HOOKS['scene-celebration'] = function runCelebration() {
    document.getElementById('celebrationDate').textContent =
      new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    startInfiniteHearts();
    confettiBurst(0.6);
  };

  let heartsRafId = null;
  const PIXEL_HEART_COLORS = ['#ff8fc7', '#c7b6ff', '#ffd166', '#ffe1f0', '#a78bfa'];

  function makePixelHeart({ prefilled = false } = {}) {
    const layer = document.getElementById('floatingHeartsLayer');
    const h = document.createElement('span');
    h.className = 'pixel-heart-fall';
    h.setAttribute('aria-hidden', 'true');

    const scale = 1.1 + Math.random() * 2.6;
    const duration = 5 + Math.random() * 7;
    const drift = 10 + Math.random() * 40;
    const opacity = 0.55 + Math.random() * 0.4;

    h.style.left = Math.random() * 100 + '%';
    h.style.setProperty('--phc', PIXEL_HEART_COLORS[Math.floor(Math.random() * PIXEL_HEART_COLORS.length)]);
    h.style.setProperty('--phs', scale.toFixed(2));
    h.style.setProperty('--phdx', drift.toFixed(0) + 'px');
    h.style.setProperty('--pho', opacity.toFixed(2));
    h.style.animationDuration = duration + 's';
    // Prefilled hearts start mid-animation so the scene feels lively immediately
    h.style.animationDelay = prefilled ? (-Math.random() * duration) + 's' : '0s';

    layer.appendChild(h);
    setTimeout(() => h.remove(), (duration + 1) * 1000);
  }

  function startInfiniteHearts() {
    const layer = document.getElementById('floatingHeartsLayer');
    if (heartsRafId) return; // sudah berjalan
    layer.innerHTML = '';

    // Isi awal supaya langsung terasa ramai begitu scene muncul
    for (let i = 0; i < 26; i++) makePixelHeart({ prefilled: true });

    function spawnLoop() {
      if (currentSceneId !== 'scene-celebration') {
        heartsRafId = null;
        return;
      }
      makePixelHeart();
      // Kadang lepas 2 sekaligus biar makin ramai
      if (Math.random() < 0.4) makePixelHeart();
      heartsRafId = setTimeout(spawnLoop, 180 + Math.random() * 160);
    }
    heartsRafId = setTimeout(spawnLoop, 200);
  }

  document.getElementById('btnReplay').addEventListener('click', () => {
    location.reload();
  });

  /* ===================================================================
     13. HELPERS — PARTICLES
     =================================================================== */
  function spawnParticles(containerId, count) {
    const el = document.getElementById(containerId);
    if (!el || el.dataset.spawned) return;
    el.dataset.spawned = 'true';
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'particle';
      p.style.left = Math.random() * 100 + '%';
      p.style.animationDuration = (8 + Math.random() * 10) + 's';
      p.style.animationDelay = (-Math.random() * 14) + 's';
      p.style.width = p.style.height = (2 + Math.random() * 3) + 'px';
      p.style.color = Math.random() > 0.5 ? '#ff8fc7' : '#a78bfa';
      el.appendChild(p);
    }
  }

  /* ===================================================================
     14. HELPERS — CONFETTI / FIREWORKS
     =================================================================== */
  function confettiBurst(strength = 1) {
    if (typeof confetti !== 'function') return;
    confetti({
      particleCount: Math.floor(120 * strength),
      spread: 90,
      startVelocity: 45,
      origin: { y: 0.6 },
      colors: ['#ff8fc7', '#a78bfa', '#ffd166', '#ffffff']
    });
  }

  function confettiFireworks() {
    if (typeof confetti !== 'function') return;
    const duration = 3500;
    const end = Date.now() + duration;
    (function frame() {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 60,
        origin: { x: 0 },
        colors: ['#ff8fc7', '#a78bfa', '#ffd166']
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 60,
        origin: { x: 1 },
        colors: ['#ff8fc7', '#a78bfa', '#ffd166']
      });
      if (Date.now() < end) requestAnimationFrame(frame);
    })();

    // Firework "letusan" acak di tengah atas
    const fireworkTimer = setInterval(() => {
      confetti({
        particleCount: 60,
        startVelocity: 30,
        spread: 360,
        origin: { x: Math.random(), y: Math.random() * 0.4 },
        colors: ['#ff8fc7', '#a78bfa', '#ffd166', '#ffffff']
      });
    }, 500);
    setTimeout(() => clearInterval(fireworkTimer), duration);
  }

  /* ===================================================================
     15. HELPERS — SIMPLE SOUND EFFECTS (WebAudio, tanpa file eksternal)
     =================================================================== */
  let audioCtx = null;
  function getAudioCtx() {
    if (!audioCtx) {
      try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); }
      catch (e) { return null; }
    }
    return audioCtx;
  }

  function playSfx(type) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;
    if (type === 'catch') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(990, now + 0.12);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.start(now); osc.stop(now + 0.2);
    } else if (type === 'open') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.4);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.start(now); osc.stop(now + 0.5);
    }
  }

  /* ===================================================================
     16. AUDIO PLAYER (musik latar, bisa diganti file MP3-nya)
     =================================================================== */
  const bgMusic = document.getElementById('bgMusic');
  const audioPlayer = document.getElementById('audioPlayer');
  const btnPlayPause = document.getElementById('btnPlayPause');
  const btnMute = document.getElementById('btnMute');
  const volumeSlider = document.getElementById('volumeSlider');
  const audioWave = document.getElementById('audioWave');
  const iconPlay = document.getElementById('iconPlay');
  const iconPause = document.getElementById('iconPause');
  const iconVolume = document.getElementById('iconVolume');
  const iconMuted = document.getElementById('iconMuted');

  bgMusic.volume = 0.5;

  function startAudio() {
    audioPlayer.classList.add('is-visible');
    bgMusic.play().then(() => setPlayingUI(true)).catch(() => setPlayingUI(false));
  }

  function playHappyMusic() {
    const wasPlaying = !bgMusic.paused;
    bgMusic.pause();
    bgMusic.querySelector('source').src = CONFIG.MUSIC_HAPPY;
    bgMusic.load();
    if (wasPlaying) {
      bgMusic.play().then(() => setPlayingUI(true)).catch(() => setPlayingUI(false));
    }
  }

  function setPlayingUI(isPlaying) {
    iconPlay.style.display = isPlaying ? 'none' : 'block';
    iconPause.style.display = isPlaying ? 'block' : 'none';
    audioWave.classList.toggle('is-playing', isPlaying);
  }

  btnPlayPause.addEventListener('click', () => {
    if (bgMusic.paused) {
      bgMusic.play().then(() => setPlayingUI(true)).catch(() => {});
    } else {
      bgMusic.pause();
      setPlayingUI(false);
    }
  });

  btnMute.addEventListener('click', () => {
    bgMusic.muted = !bgMusic.muted;
    iconVolume.style.display = bgMusic.muted ? 'none' : 'block';
    iconMuted.style.display = bgMusic.muted ? 'block' : 'none';
  });

  volumeSlider.addEventListener('input', (e) => {
    bgMusic.volume = parseFloat(e.target.value);
    if (bgMusic.volume === 0) {
      bgMusic.muted = true;
      iconVolume.style.display = 'none';
      iconMuted.style.display = 'block';
    } else if (bgMusic.muted) {
      bgMusic.muted = false;
      iconVolume.style.display = 'block';
      iconMuted.style.display = 'none';
    }
  });

  // Jika file musik belum diganti / gagal dimuat, jangan biarkan error mengganggu UX
  bgMusic.addEventListener('error', () => {
    console.warn('Musik tidak ditemukan. Letakkan file MP3-mu di folder /assets/ sesuai nama di CONFIG.');
    setPlayingUI(false);
  });

})();