(() => {
  'use strict';

  const ARTISTS = [
    {
      name: 'BossLady B',
      image: './assets/BossLady%20B.jpg',
      width: 571,
      height: 1024,
      description: 'MadNoize First Lady! Confidence, Sexiness and Realness!!',
    },
    {
      name: 'The Illestrators',
      image: './assets/Ill%20Cover%201.jpeg',
      width: 1001,
      height: 981,
      description: 'Hip-hop collective pushing boundaries',
    },
    {
      name: 'Da Arkatek',
      image: './assets/Da%20Arkatek.png',
      width: 171,
      height: 171,
      description: 'The sonic architect behind the sound',
    },
    {
      name: 'Dubb Aff',
      image: './assets/Dubb-Aff-3.JPG',
      width: 467,
      height: 467,
      description: 'The sonic architect behind the sound',
    },
    {
      name: 'Slim Reap',
      image: './assets/Slim%20Reap.png',
      width: 384,
      height: 376,
      description: 'Hard-hitting lyrics and gritty melodies',
    },
    {
      name: 'Snooze tha Illest',
      image: './assets/Snooze.png',
      width: 400,
      height: 403,
      description: 'East Coast rhyme slinger',
    },
    {
      name: 'Cat Pro',
      image: './assets/Cat%20Pro.jpg',
      width: 1000,
      height: 750,
      description: 'West Coast Lyricism at its finest',
    },
    {
      name: 'Caro',
      image: './assets/Caro.jpg',
      width: 706,
      height: 859,
      description: 'Laid back Cali heavy hitter',
    },
  ];

  // Dynamic copyright year
  const yearEl = document.getElementById('copyright-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // ---------------------------------------------------------------------------
  // Background Music & Volume Controls
  // ---------------------------------------------------------------------------
  const bgMusic = document.getElementById('bg-music');
  const volumeSlider = document.getElementById('volume-slider');
  const muteToggleBtn = document.getElementById('mute-toggle');
  const iconMuted = document.getElementById('icon-volume-muted');
  const iconOn = document.getElementById('icon-volume-on');

  let currentVolume = 0;
  let lastNonZeroVolume = 0.7;

  function syncVolumeUI() {
    const isMuted = currentVolume === 0;
    if (volumeSlider) {
      volumeSlider.value = String(currentVolume);
      volumeSlider.setAttribute(
        'aria-valuetext',
        isMuted ? 'Muted' : `${Math.round(currentVolume * 100)} percent`
      );
    }
    if (iconMuted) iconMuted.hidden = !isMuted;
    if (iconOn) iconOn.hidden = isMuted;
    if (muteToggleBtn) {
      muteToggleBtn.setAttribute(
        'aria-label',
        isMuted ? 'Unmute background music' : 'Mute background music'
      );
    }
  }

  function applyVolume(nextVolume) {
    currentVolume = Math.max(0, Math.min(1, Number(nextVolume) || 0));
    if (currentVolume > 0) {
      lastNonZeroVolume = currentVolume;
    }

    if (bgMusic) {
      bgMusic.volume = currentVolume;
      const videoIsPlaying = featuredVideo && !featuredVideo.paused;
      bgMusic.muted = currentVolume === 0 || videoIsPlaying;
      if (currentVolume > 0 && !videoIsPlaying && bgMusic.paused) {
        bgMusic.play().catch(() => {
          // Autoplay blocked until user interaction
        });
      }
    }

    syncVolumeUI();
  }

  if (volumeSlider) {
    volumeSlider.addEventListener('input', (event) => {
      applyVolume(parseFloat(event.target.value));
    });
  }

  if (muteToggleBtn) {
    muteToggleBtn.addEventListener('click', () => {
      applyVolume(currentVolume === 0 ? lastNonZeroVolume : 0);
    });
  }

  // ---------------------------------------------------------------------------
  // Media Hub Video Player
  // ---------------------------------------------------------------------------
  const videoStage = document.getElementById('video-stage');
  const featuredVideo = document.getElementById('featured-video');
  const videoToggleBtn = document.getElementById('video-toggle-btn');

  function syncVideoUI(isPlaying) {
    if (videoStage) {
      videoStage.dataset.playing = String(isPlaying);
    }
    if (videoToggleBtn) {
      videoToggleBtn.setAttribute(
        'aria-label',
        isPlaying
          ? 'Pause featured video: Cheeks Cheeks Cheeks'
          : 'Play featured video: Cheeks Cheeks Cheeks'
      );
    }
  }

  function toggleVideo() {
    if (!featuredVideo) return;

    if (featuredVideo.paused) {
      if (bgMusic) {
        bgMusic.muted = true;
      }
      featuredVideo.muted = false;
      featuredVideo
        .play()
        .then(() => syncVideoUI(true))
        .catch(() => syncVideoUI(false));
    } else {
      featuredVideo.pause();
      syncVideoUI(false);
      if (bgMusic && currentVolume > 0) {
        bgMusic.muted = false;
      }
    }
  }

  if (videoToggleBtn) {
    videoToggleBtn.addEventListener('click', toggleVideo);
  }

  if (featuredVideo) {
    featuredVideo.addEventListener('play', () => syncVideoUI(true));
    featuredVideo.addEventListener('pause', () => syncVideoUI(false));
  }

  syncVolumeUI();

  // ---------------------------------------------------------------------------
  // 3D Artist Roster Carousel
  // ---------------------------------------------------------------------------
  const carouselTrack = document.getElementById('carousel-track');
  const carouselDots = document.getElementById('carousel-dots');
  const prevBtn = document.getElementById('carousel-prev');
  const nextBtn = document.getElementById('carousel-next');
  const autoplayToggleBtn = document.getElementById('carousel-autoplay-toggle');
  const iconCarouselPause = document.getElementById('icon-carousel-pause');
  const iconCarouselPlay = document.getElementById('icon-carousel-play');
  const carouselLive = document.getElementById('carousel-live');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let currentIndex = 0;
  let isAutoplayPaused = prefersReducedMotion;
  let autoplayTimer = null;

  const cardElements = [];
  const dotElements = [];

  function normalizedIndex(index) {
    return ((index % ARTISTS.length) + ARTISTS.length) % ARTISTS.length;
  }

  function createUsersSvg() {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('icon', 'icon-xs');

    const paths = [
      'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2',
      'M22 21v-2a4 4 0 0 0-3-3.87',
      'M16 3.13a4 4 0 0 1 0 7.75',
    ];
    for (const d of paths) {
      const path = document.createElementNS(svgNS, 'path');
      path.setAttribute('d', d);
      svg.appendChild(path);
    }

    const circle = document.createElementNS(svgNS, 'circle');
    circle.setAttribute('cx', '9');
    circle.setAttribute('cy', '7');
    circle.setAttribute('r', '4');
    svg.appendChild(circle);

    return svg;
  }

  function buildCarousel() {
    if (!carouselTrack || !carouselDots) return;

    ARTISTS.forEach((artist, i) => {
      const card = document.createElement('article');
      card.className = 'artist-card';
      card.style.setProperty('--card-index', String(i));
      card.dataset.active = String(i === 0);

      const photoWrap = document.createElement('div');
      photoWrap.className = 'artist-photo-wrap';

      const img = document.createElement('img');
      img.src = artist.image;
      img.alt = artist.name;
      img.width = artist.width;
      img.height = artist.height;
      img.className = 'artist-photo';
      if (i > 1) {
        img.loading = 'lazy';
      }

      const vignette = document.createElement('div');
      vignette.className = 'artist-photo-vignette';
      vignette.setAttribute('aria-hidden', 'true');

      photoWrap.append(img, vignette);

      const nameEl = document.createElement('h3');
      nameEl.className = 'artist-name';
      nameEl.textContent = artist.name;

      const descEl = document.createElement('p');
      descEl.className = 'artist-desc';
      descEl.textContent = artist.description;

      const badge = document.createElement('div');
      badge.className = 'artist-badge';
      const badgeText = document.createElement('span');
      badgeText.textContent = 'MAD NOIZE ARTIST';
      badge.append(createUsersSvg(), badgeText);

      const reflection = document.createElement('div');
      reflection.className = 'artist-reflection';
      reflection.setAttribute('aria-hidden', 'true');

      card.append(photoWrap, nameEl, descEl, badge, reflection);
      carouselTrack.appendChild(card);
      cardElements.push(card);

      // Indicator dot button
      const dotBtn = document.createElement('button');
      dotBtn.type = 'button';
      dotBtn.className = 'carousel-dot';
      dotBtn.setAttribute('aria-label', `Show ${artist.name}`);
      if (i === 0) {
        dotBtn.setAttribute('aria-current', 'true');
      }

      const dotPill = document.createElement('span');
      dotPill.className = 'carousel-dot-pill';
      dotPill.setAttribute('aria-hidden', 'true');

      dotBtn.appendChild(dotPill);
      dotBtn.addEventListener('click', () => goToDot(i, true));
      carouselDots.appendChild(dotBtn);
      dotElements.push(dotBtn);
    });
  }

  function updateCarousel(announce = false) {
    const active = normalizedIndex(currentIndex);

    if (carouselTrack) {
      carouselTrack.style.setProperty('--carousel-index', String(currentIndex));
    }

    cardElements.forEach((card, i) => {
      const isActive = i === active;
      card.dataset.active = String(isActive);
      card.setAttribute('aria-hidden', String(!isActive));
    });

    dotElements.forEach((dot, i) => {
      if (i === active) {
        dot.setAttribute('aria-current', 'true');
      } else {
        dot.removeAttribute('aria-current');
      }
    });

    if (announce && carouselLive) {
      const artist = ARTISTS[active];
      carouselLive.textContent = `${artist.name}: ${artist.description}`;
    }
  }

  function nextSlide(announce = false) {
    currentIndex += 1;
    updateCarousel(announce);
  }

  function prevSlide(announce = false) {
    currentIndex -= 1;
    updateCarousel(announce);
  }

  function goToDot(targetIndex, announce = false) {
    const currentNorm = normalizedIndex(currentIndex);
    let diff = targetIndex - currentNorm;
    if (Math.abs(diff) > ARTISTS.length / 2) {
      diff = diff > 0 ? diff - ARTISTS.length : diff + ARTISTS.length;
    }
    currentIndex += diff;
    updateCarousel(announce);
  }

  function syncAutoplayUI() {
    if (iconCarouselPause) iconCarouselPause.hidden = isAutoplayPaused;
    if (iconCarouselPlay) iconCarouselPlay.hidden = !isAutoplayPaused;
    if (autoplayToggleBtn) {
      autoplayToggleBtn.setAttribute(
        'aria-label',
        isAutoplayPaused
          ? 'Play artist carousel auto-rotation'
          : 'Pause artist carousel auto-rotation'
      );
    }
  }

  function startAutoplay() {
    stopAutoplay();
    if (!isAutoplayPaused) {
      autoplayTimer = window.setInterval(() => nextSlide(false), 5000);
    }
  }

  function stopAutoplay() {
    if (autoplayTimer !== null) {
      window.clearInterval(autoplayTimer);
      autoplayTimer = null;
    }
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      prevSlide(true);
      startAutoplay();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      nextSlide(true);
      startAutoplay();
    });
  }

  if (autoplayToggleBtn) {
    autoplayToggleBtn.addEventListener('click', () => {
      isAutoplayPaused = !isAutoplayPaused;
      syncAutoplayUI();
      if (isAutoplayPaused) {
        stopAutoplay();
      } else {
        startAutoplay();
      }
    });
  }

  // Keyboard arrow navigation when focused inside the roster section
  const rosterSection = document.getElementById('roster');
  if (rosterSection) {
    rosterSection.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        prevSlide(true);
        startAutoplay();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        nextSlide(true);
        startAutoplay();
      }
    });
  }

  // Touch swipe support on carousel
  const carouselWrapper = document.querySelector('.carousel-wrapper');
  if (carouselWrapper) {
    let touchStartX = null;
    carouselWrapper.addEventListener(
      'touchstart',
      (event) => {
        touchStartX = event.changedTouches[0]?.clientX ?? null;
      },
      { passive: true }
    );
    carouselWrapper.addEventListener(
      'touchend',
      (event) => {
        if (touchStartX === null) return;
        const deltaX = (event.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
        touchStartX = null;
        if (Math.abs(deltaX) > 40) {
          if (deltaX < 0) {
            nextSlide(true);
          } else {
            prevSlide(true);
          }
          startAutoplay();
        }
      },
      { passive: true }
    );
  }

  buildCarousel();
  updateCarousel(false);
  syncAutoplayUI();
  startAutoplay();

  // ---------------------------------------------------------------------------
  // Scroll Reveal Observer (Progressive Enhancement)
  // ---------------------------------------------------------------------------
  const revealItems = document.querySelectorAll('.reveal');
  if (!prefersReducedMotion && 'IntersectionObserver' in window && revealItems.length > 0) {
    document.documentElement.classList.add('js-ready');
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealItems.forEach((el) => observer.observe(el));
  }
})();
