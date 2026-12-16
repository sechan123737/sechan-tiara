/**
 * Sechan & Tiara — 3rd Anniversary Interactive Experience
 * Features:
 * - Live real-time time-together counter since 17 Dec 2023 + 3rd Anniversary milestone state
 * - Smooth scroll reveals & active nav state
 * - Scrapbook / Cinematic gallery mode switcher
 * - Fullscreen Lightbox with keyboard navigation, swipe, and auto-play slideshow
 * - Interactive 3D wax-sealed love letter envelope
 * - Floating golden & rose-blush celebration petals canvas
 * - Vinyl music dock wired to AnniversaryMusicPlayer
 */
(function () {
  'use strict';

  /* ========================================================================
     1. CURATED GALLERY DATA (ALL 7 CONVERTED PHOTOS)
     ======================================================================== */
  const PHOTOS = [
    {
      src: 'assets/photos/photo-05.jpg',
      alt: 'Potret malam hangat Sechan dan Tiara',
      hand: 'Favorite night, favorite person ✨',
      sub: 'Potret Favorit • Sechan & Tiara'
    },
    {
      src: 'assets/photos/photo-06.jpg',
      alt: 'Sechan merangkul Tiara di depan cermin photobooth bercahaya hangat',
      hand: 'Abis photobooth, senyumnya nggak pernah luntur ♥',
      sub: 'Photobooth Date • Tahun Ketiga'
    },
    {
      src: 'assets/photos/photo-01.jpg',
      alt: 'Potret Sechan dan Tiara dalam bingkai hati kertas',
      hand: 'Dua senyum dalam satu hati ♥',
      sub: 'Keepsake • Awal Cerita & Luka yang Sama'
    },
    {
      src: 'assets/photos/photo-03.jpg',
      alt: 'Mirror selfie Sechan dan Tiara dengan outfit hitam dan jeans serasi',
      hand: 'Partner jalan & mirror selfie wajib di setiap kesempatan',
      sub: 'Weekend Date • Tetap Pulang ke Orang yang Sama'
    },
    {
      src: 'assets/photos/photo-04.jpg',
      alt: 'Selfie ekspresi lucu Sechan dan Tiara',
      hand: 'Mode paling nyaman: bebas tertawa dan jadi diri sendiri',
      sub: 'Candid Lucu • Kenangan Manis'
    },
    {
      src: 'assets/photos/photo-02.jpg',
      alt: 'Polaroid stiker lucu Sechan dan Tiara',
      hand: 'Manis, hangat, dan selalu bikin kangen',
      sub: 'Mini Polaroid • Kenangan Kecil yang Berharga'
    },
    {
      src: 'assets/photos/photo-07.jpg',
      alt: 'Foto edit AI Sechan dan Tiara berseragam putih abu-abu',
      hand: 'Versi SMA kita (kalau dulu satu sekolah bareng) 😄',
      sub: 'Bonus Edit AI • Sechan & Tiara'
    }
  ];

  /* ========================================================================
     2. MUSIC PLAYER WIRING
     ======================================================================== */
  const musicPlayer = new window.AnniversaryMusicPlayer();
  const musicDock = document.getElementById('musicDock');
  const musicPlayBtn = document.getElementById('musicPlayBtn');
  const musicTitle = document.getElementById('musicTitle');
  const musicStatus = document.getElementById('musicStatus');
  const musicTime = document.getElementById('musicTime');
  const musicProgressTrack = document.getElementById('musicProgressTrack');
  const musicProgressFill = document.getElementById('musicProgressFill');
  const musicMuteBtn = document.getElementById('musicMuteBtn');
  const customAudioInput = document.getElementById('customAudioInput');
  const navMusicBtn = document.getElementById('navMusicBtn');
  const heroStartBtn = document.getElementById('heroStartBtn');

  function formatTrackTime(sec) {
    if (!Number.isFinite(sec) || sec <= 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  musicPlayer.onChange((state) => {
    musicDock.classList.toggle('playing', state.isPlaying);
    musicDock.classList.toggle('muted', state.isMuted);
    navMusicBtn.classList.toggle('playing', state.isPlaying);

    musicTitle.textContent = state.trackName;
    if (state.isMuted) {
      musicStatus.textContent = `${state.artistName} • Dibisukan`;
    } else if (state.isPlaying) {
      musicStatus.textContent = `${state.artistName} • Sedang diputar`;
    } else {
      musicStatus.textContent = `${state.artistName} • Ketuk untuk putar`;
    }
  });

  musicPlayer.onProgress(({ current, duration, pct }) => {
    if (musicProgressFill) {
      musicProgressFill.style.width = `${pct.toFixed(2)}%`;
    }
    if (musicProgressTrack) {
      musicProgressTrack.setAttribute('aria-valuenow', String(Math.round(pct)));
    }
    if (musicTime) {
      musicTime.textContent = duration > 0
        ? `${formatTrackTime(current)} / ${formatTrackTime(duration)}`
        : formatTrackTime(current);
    }
  });

  if (musicProgressTrack) {
    musicProgressTrack.addEventListener('click', (e) => {
      const rect = musicProgressTrack.getBoundingClientRect();
      if (rect.width <= 0) return;
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      musicPlayer.seekPercent(pct);
    });
  }

  musicPlayBtn.addEventListener('click', () => musicPlayer.toggle());
  navMusicBtn.addEventListener('click', () => musicPlayer.toggle());
  musicMuteBtn.addEventListener('click', () => musicPlayer.toggleMute());

  if (heroStartBtn) {
    heroStartBtn.addEventListener('click', () => {
      if (!musicPlayer.isPlaying) {
        musicPlayer.play();
      }
    });
  }

  /* ========================================================================
     2B. WELCOME CURTAIN + AUTO-PLAY MUSIC ON ENTRY (DESKTOP & MOBILE SAFE)
     ======================================================================== */
  const welcomeGate = document.getElementById('welcomeGate');
  const openGateBtn = document.getElementById('openGateBtn');

  function dismissWelcomeGate(shouldStartMusic) {
    if (!welcomeGate || welcomeGate.classList.contains('dismissed')) return;
    welcomeGate.classList.add('dismissed');
    document.body.classList.remove('gate-locked');
    if (shouldStartMusic && !musicPlayer.isPlaying) {
      musicPlayer.play();
    }
    setTimeout(() => {
      burstPetals(32);
    }, 280);
  }

  if (openGateBtn) {
    openGateBtn.addEventListener('click', () => dismissWelcomeGate(true));
  }

  // Also try direct autoplay if the browser already allows sound on this origin
  musicPlayer.play().then(() => {
    if (musicPlayer.isPlaying && welcomeGate && !welcomeGate.classList.contains('dismissed')) {
      // Browser permitted instant autoplay! Keep gate optional or dismiss smoothly?
      // Dismiss automatically so desktop/allowed browsers jump straight in with music playing!
      dismissWelcomeGate(false);
    }
  }).catch(() => {
    // Autoplay blocked by browser policy (normal on iOS/Android/fresh desktop) ->
    // Welcome Gate stays up so the user's single tap starts music immediately!
  });

  customAudioInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) {
      musicPlayer.loadCustomFile(file);
    }
  });

  /* ========================================================================
     3. STICKY HEADER, MOBILE DRAWER & ACTIVE NAV
     ======================================================================== */
  const siteHeader = document.getElementById('siteHeader');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = ['beranda', 'waktu-kita', 'perjalanan', 'scrapbook', 'surat-cinta']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function updateHeaderScroll() {
    siteHeader.classList.toggle('scrolled', window.scrollY > 36);

    const scrollPos = window.scrollY + window.innerHeight * 0.34;
    let currentId = 'beranda';
    for (const sec of sections) {
      if (scrollPos >= sec.offsetTop) {
        currentId = sec.id;
      }
    }
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
    });
  }

  window.addEventListener('scroll', updateHeaderScroll, { passive: true });
  updateHeaderScroll();

  mobileMenuBtn.addEventListener('click', () => {
    const isOpen = mobileDrawer.classList.toggle('open');
    mobileMenuBtn.classList.toggle('open', isOpen);
    mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
  });

  mobileDrawer.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      mobileDrawer.classList.remove('open');
      mobileMenuBtn.classList.remove('open');
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
    });
  });

  /* ========================================================================
     4. LIVE TIME-TOGETHER COUNTER (SINCE 17 DESEMBER 2023 00:00 WIB)
     ======================================================================== */
  const START_DATE = new Date('2023-12-17T00:00:00+07:00');
  const THIRD_ANNIV_DATE = new Date('2026-12-17T00:00:00+07:00');

  const elYears = document.getElementById('tYears');
  const elMonths = document.getElementById('tMonths');
  const elDays = document.getElementById('tDays');
  const elHours = document.getElementById('tHours');
  const elMinutes = document.getElementById('tMinutes');
  const elSeconds = document.getElementById('tSeconds');
  const elTotalDays = document.getElementById('totalDaysStat');
  const elTotalHours = document.getElementById('totalHoursStat');
  const elMilestoneMsg = document.getElementById('milestoneMessage');

  const pad2 = (n) => String(Math.max(0, n)).padStart(2, '0');
  const formatID = (n) => new Intl.NumberFormat('id-ID').format(Math.max(0, Math.floor(n)));

  function computeCalendarDiff(start, now) {
    if (now < start) {
      return { years: 0, months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };
    }

    let years = now.getFullYear() - start.getFullYear();
    let months = now.getMonth() - start.getMonth();
    let days = now.getDate() - start.getDate();
    let hours = now.getHours() - start.getHours();
    let minutes = now.getMinutes() - start.getMinutes();
    let seconds = now.getSeconds() - start.getSeconds();

    if (seconds < 0) { seconds += 60; minutes -= 1; }
    if (minutes < 0) { minutes += 60; hours -= 1; }
    if (hours < 0) { hours += 24; days -= 1; }
    if (days < 0) {
      const prevMonthLastDay = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
      days += prevMonthLastDay;
      months -= 1;
    }
    if (months < 0) {
      months += 12;
      years -= 1;
    }

    return { years, months, days, hours, minutes, seconds };
  }

  function updateCounter() {
    const now = new Date();
    const diff = computeCalendarDiff(START_DATE, now);

    elYears.textContent = pad2(diff.years);
    elMonths.textContent = pad2(diff.months);
    elDays.textContent = pad2(diff.days);
    elHours.textContent = pad2(diff.hours);
    elMinutes.textContent = pad2(diff.minutes);
    elSeconds.textContent = pad2(diff.seconds);

    const totalMs = Math.max(0, now.getTime() - START_DATE.getTime());
    const totalDays = Math.floor(totalMs / (1000 * 60 * 60 * 24));
    const totalHours = Math.floor(totalMs / (1000 * 60 * 60));

    elTotalDays.textContent = formatID(totalDays);
    elTotalHours.textContent = formatID(totalHours);

    // Smart Milestone Banner: Countdown if hours away from Dec 17, 2026, celebration on/after!
    const msToThird = THIRD_ANNIV_DATE.getTime() - now.getTime();
    if (msToThird > 0 && msToThird < 1000 * 60 * 60 * 24 * 30) {
      const remH = Math.floor(msToThird / (1000 * 60 * 60));
      const remM = Math.floor((msToThird % (1000 * 60 * 60)) / (1000 * 60));
      const remS = Math.floor((msToThird % (1000 * 60)) / 1000);
      elMilestoneMsg.textContent = `Menuju Tepat 3 Tahun (17 Des 2026): ${pad2(remH)} Jam ${pad2(remM)} Menit ${pad2(remS)} Detik lagi`;
    } else if (msToThird <= 0 && msToThird > -1000 * 60 * 60 * 24 * 3) {
      elMilestoneMsg.textContent = 'Selamat Anniversary ke-3, Sechan & Tiara — 17 Desember 2026';
    } else {
      elMilestoneMsg.textContent = 'Merayakan 3 Tahun Kebersamaan — Sejak 17 Desember 2023';
    }
  }

  updateCounter();
  setInterval(updateCounter, 1000);

  /* ========================================================================
     5. SCROLL REVEAL OBSERVER
     ======================================================================== */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -36px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  /* ========================================================================
     6. GALLERY MODE SWITCHER (SCRAPBOOK <-> SINEMATIK)
     ======================================================================== */
  const gallerySection = document.getElementById('scrapbook');
  const modeButtons = document.querySelectorAll('[data-gallery-mode]');
  const galleryKicker = document.getElementById('galleryKicker');
  const gallerySubtitle = document.getElementById('gallerySubtitle');

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-gallery-mode');
      gallerySection.setAttribute('data-mode', mode);

      modeButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });

      if (mode === 'cinematic') {
        galleryKicker.textContent = '35MM FILM ARCHIVE • SECHAN & TIARA';
        gallerySubtitle.textContent = 'Tampilan galeri ruang gelap bergaya sinematik. Klik foto mana saja untuk membuka layar penuh atau jalankan slideshow.';
      } else {
        galleryKicker.textContent = 'Lembar Kenangan Kita';
        gallerySubtitle.textContent = 'Tujuh potongan kenangan yang selalu berhasil bikin senyum tiap kali dilihat ulang. Klik foto mana saja untuk melihat lebih dekat atau putar slideshow.';
      }
    });
  });

  /* ========================================================================
     7. FULLSCREEN LIGHTBOX + AUTO-PLAY SLIDESHOW
     ======================================================================== */
  const lightbox = document.getElementById('lightbox');
  const lbBackdrop = document.getElementById('lightboxBackdrop');
  const lbImage = document.getElementById('lbImage');
  const lbCounter = document.getElementById('lightboxCounter');
  const lbCaptionHand = document.getElementById('lbCaptionHand');
  const lbCaptionSub = document.getElementById('lbCaptionSub');
  const lbPrevBtn = document.getElementById('lbPrevBtn');
  const lbNextBtn = document.getElementById('lbNextBtn');
  const lbCloseBtn = document.getElementById('lbCloseBtn');
  const lbSlideshowToggle = document.getElementById('lbSlideshowToggle');
  const lbSlideshowText = document.getElementById('lbSlideshowText');
  const startSlideshowBtn = document.getElementById('startSlideshowBtn');

  let currentPhotoIdx = 0;
  let slideshowTimer = null;
  let touchStartX = 0;

  function renderLightboxPhoto(index, animate) {
    currentPhotoIdx = (index + PHOTOS.length) % PHOTOS.length;
    const item = PHOTOS[currentPhotoIdx];

    const applyContent = () => {
      lbImage.src = item.src;
      lbImage.alt = item.alt;
      lbCounter.textContent = `${pad2(currentPhotoIdx + 1)} / ${pad2(PHOTOS.length)}`;
      lbCaptionHand.textContent = item.hand;
      lbCaptionSub.textContent = item.sub;
      lbImage.classList.remove('switching');
    };

    if (animate) {
      lbImage.classList.add('switching');
      setTimeout(applyContent, 170);
    } else {
      applyContent();
    }
  }

  function openLightbox(index, autoPlay) {
    renderLightboxPhoto(index, false);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    if (autoPlay) {
      startSlideshow();
    } else {
      stopSlideshow();
    }
  }

  function closeLightbox() {
    stopSlideshow();
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }

  function startSlideshow() {
    stopSlideshow();
    lbSlideshowToggle.classList.add('active');
    lbSlideshowText.textContent = 'Jeda Slideshow';
    slideshowTimer = setInterval(() => {
      renderLightboxPhoto(currentPhotoIdx + 1, true);
    }, 3600);
  }

  function stopSlideshow() {
    if (slideshowTimer) {
      clearInterval(slideshowTimer);
      slideshowTimer = null;
    }
    lbSlideshowToggle.classList.remove('active');
    lbSlideshowText.textContent = 'Putar Slideshow';
  }

  document.querySelectorAll('[data-lightbox-index]').forEach((trigger) => {
    const open = () => {
      const idx = parseInt(trigger.getAttribute('data-lightbox-index'), 10) || 0;
      openLightbox(idx, false);
    };
    trigger.addEventListener('click', open);
    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });

  startSlideshowBtn.addEventListener('click', () => {
    openLightbox(0, true);
    if (!musicPlayer.isPlaying) {
      musicPlayer.play();
    }
  });

  lbPrevBtn.addEventListener('click', () => renderLightboxPhoto(currentPhotoIdx - 1, true));
  lbNextBtn.addEventListener('click', () => renderLightboxPhoto(currentPhotoIdx + 1, true));
  lbCloseBtn.addEventListener('click', closeLightbox);
  lbBackdrop.addEventListener('click', closeLightbox);
  lbSlideshowToggle.addEventListener('click', () => {
    if (slideshowTimer) stopSlideshow();
    else startSlideshow();
  });

  document.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') renderLightboxPhoto(currentPhotoIdx + 1, true);
    if (e.key === 'ArrowLeft') renderLightboxPhoto(currentPhotoIdx - 1, true);
  });

  lightbox.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  lightbox.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(dx) > 48) {
      renderLightboxPhoto(currentPhotoIdx + (dx < 0 ? 1 : -1), true);
    }
  }, { passive: true });

  /* ========================================================================
     8. INTERACTIVE WAX-SEALED LOVE LETTER ENVELOPE
     ======================================================================== */
  const envelopeStage = document.getElementById('envelopeStage');
  const envelopeBtn = document.getElementById('envelopeBtn');
  const letterPaper = document.getElementById('letterPaper');
  const closeEnvelopeBtn = document.getElementById('closeEnvelopeBtn');
  const letterCelebrateBtn = document.getElementById('letterCelebrateBtn');

  let isEnvelopeAnimating = false;

  envelopeBtn.addEventListener('click', () => {
    if (isEnvelopeAnimating || envelopeStage.classList.contains('opened')) return;
    isEnvelopeAnimating = true;
    envelopeBtn.classList.add('opening');
    envelopeBtn.setAttribute('aria-expanded', 'true');
    musicPlayer.playEnvelopeChime();

    setTimeout(() => {
      envelopeStage.classList.add('opened');
      letterPaper.setAttribute('aria-hidden', 'false');
      burstPetals(52);
      isEnvelopeAnimating = false;
    }, 560);
  });

  closeEnvelopeBtn.addEventListener('click', () => {
    envelopeStage.classList.remove('opened');
    envelopeBtn.classList.remove('opening');
    envelopeBtn.setAttribute('aria-expanded', 'false');
    letterPaper.setAttribute('aria-hidden', 'true');
  });

  /* ========================================================================
     9. ROMANTIC FLOATING GOLDEN & ROSE PETALS CANVAS
     ======================================================================== */
  const canvas = document.getElementById('petalsCanvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let animId = null;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  const PETAL_COLORS = [
    'rgba(214, 162, 162, 0.85)',
    'rgba(224, 191, 146, 0.88)',
    'rgba(245, 224, 210, 0.85)',
    'rgba(181, 113, 113, 0.78)',
    'rgba(201, 164, 117, 0.86)'
  ];

  function burstPetals(count) {
    for (let i = 0; i < count; i++) {
      const fromTop = Math.random() > 0.35;
      particles.push({
        x: Math.random() * canvas.width,
        y: fromTop ? -20 - Math.random() * 140 : canvas.height * (0.25 + Math.random() * 0.45),
        vx: (Math.random() - 0.5) * 1.9,
        vy: fromTop ? 1.1 + Math.random() * 1.9 : -1.2 + Math.random() * 2.2,
        size: 5 + Math.random() * 7.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.06,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.02 + Math.random() * 0.025,
        color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
        life: 1,
        decay: 0.0024 + Math.random() * 0.0024,
        isSparkle: Math.random() < 0.24
      });
    }
    if (!animId) {
      loopPetals();
    }
  }

  function loopPetals() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.swayPhase += p.swaySpeed;
      p.x += p.vx + Math.sin(p.swayPhase) * 0.65;
      p.y += p.vy;
      p.vy += 0.012; // soft gravity
      p.rot += p.vrot;
      p.life -= p.decay;

      if (p.life <= 0 || p.y > canvas.height + 40) {
        particles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;

      if (p.isSparkle) {
        // Tiny golden star diamond
        const s = p.size * 0.52;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(s * 0.4, -s * 0.4);
        ctx.lineTo(s, 0);
        ctx.lineTo(s * 0.4, s * 0.4);
        ctx.lineTo(0, s);
        ctx.lineTo(-s * 0.4, s * 0.4);
        ctx.lineTo(-s, 0);
        ctx.lineTo(-s * 0.4, -s * 0.4);
        ctx.closePath();
        ctx.fill();
      } else {
        // Soft rose petal silhouette
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 0.55, p.size, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    if (particles.length > 0) {
      animId = requestAnimationFrame(loopPetals);
    } else {
      animId = null;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  const celebrateBtn = document.getElementById('celebrateBtn');
  celebrateBtn.addEventListener('click', () => {
    burstPetals(70);
    musicPlayer.playEnvelopeChime();
  });

  letterCelebrateBtn.addEventListener('click', () => {
    burstPetals(65);
    musicPlayer.playEnvelopeChime();
  });

  // Gentle subtle ambient welcome sparkle on initial load
  setTimeout(() => burstPetals(16), 700);
})();
