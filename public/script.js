(() => {
  'use strict';

  const ARTISTS = [
    {
      name: 'BossLady B',
      image: './assets/images/bosslady-b.png',
      width: 571,
      height: 1024,
      description: 'MadNoize First Lady! Confidence, Sexiness and Realness!!',
    },
    {
      name: 'The Illestrators',
      image: './assets/images/ill-cover-1.jpeg',
      width: 1001,
      height: 981,
      description: 'Hip-hop collective pushing underground boundaries',
    },
    {
      name: 'Da Arkatek',
      image: './assets/images/da-arkatek.jpg',
      width: 171,
      height: 171,
      description: 'The sonic architect behind the Mad Noize sound',
    },
    {
      name: 'Dubb Aff',
      image: './assets/images/dubb-aff-3.jpg',
      width: 467,
      height: 467,
      description: 'Commanding vocal cadence and street-tested presence',
    },
    {
      name: 'Slim Reap',
      image: './assets/images/slimreap.jpeg',
      width: 384,
      height: 376,
      description: 'Hard-hitting lyrics and gritty melodies',
    },
    {
      name: 'Snooze tha Illest',
      image: './assets/images/snooze.png',
      width: 400,
      height: 403,
      description: 'East Coast rhyme slinger',
    },
    {
      name: 'Cat Pro',
      image: './assets/images/cat-pro.jpg',
      width: 1000,
      height: 750,
      description: 'West Coast lyricism at its finest',
    },
    {
      name: 'Caro',
      image: './assets/images/caro.jpg',
      width: 706,
      height: 859,
      description: 'Laid-back Cali heavy hitter',
    },
  ];

  const TRACKS = [
    {
      title: '$NB',
      artist: 'BossLady B',
      label: 'Mad Noize Entertainment · Single',
      src: './assets/audio/bosslady-snb.m4a',
    },
    {
      title: 'ILL Mind State',
      artist: 'The Illestrators',
      label: 'Prod. by Da Arkatek · Official Track',
      src: './assets/audio/ill-mind-state.mp3',
    },
  ];

  const VIDEOS = [
    {
      title: 'Cheeks Cheeks Cheeks',
      subtitle: 'Tha Coop Media Group · World Premiere',
      src: './assets/video/cheeks-cheeks-cheeks.mp4',
    },
    {
      title: 'Chicken Coop Interlude',
      subtitle: 'Tha Coop Media Group · Official Interlude',
      src: './assets/video/chicken-coop-interlude.mp4',
    },
  ];

  // Dynamic copyright year
  const yearEl = document.getElementById('copyright-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // ---------------------------------------------------------------------------
  // Mobile Navigation Drawer
  // ---------------------------------------------------------------------------
  const mobileMenuBtn = document.getElementById('mobile-menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  const iconMenuOpen = document.getElementById('icon-menu-open');
  const iconMenuClose = document.getElementById('icon-menu-close');

  function setMobileMenu(open) {
    if (!mobileMenuBtn || !mobileNav) return;
    mobileNav.hidden = !open;
    mobileMenuBtn.setAttribute('aria-expanded', String(open));
    mobileMenuBtn.setAttribute(
      'aria-label',
      open ? 'Close navigation menu' : 'Open navigation menu'
    );
    if (iconMenuOpen) iconMenuOpen.hidden = open;
    if (iconMenuClose) iconMenuClose.hidden = !open;
  }

  if (mobileMenuBtn && mobileNav) {
    mobileMenuBtn.addEventListener('click', () => {
      setMobileMenu(mobileNav.hidden);
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMobileMenu(false));
    });
  }

  // ---------------------------------------------------------------------------
  // Audio Player & Header Volume Controls
  // ---------------------------------------------------------------------------
  const bgMusic = document.getElementById('bg-music');
  const volumeSlider = document.getElementById('volume-slider');
  const muteToggleBtn = document.getElementById('mute-toggle');
  const iconMuted = document.getElementById('icon-volume-muted');
  const iconOn = document.getElementById('icon-volume-on');

  const audioPlayToggle = document.getElementById('audio-play-toggle');
  const iconAudioPlay = document.getElementById('icon-audio-play');
  const iconAudioPause = document.getElementById('icon-audio-pause');
  const audioSeek = document.getElementById('audio-seek');
  const audioCurrentTimeEl = document.getElementById('audio-current-time');
  const audioDurationEl = document.getElementById('audio-duration');
  const nowPlayingTitleEl = document.getElementById('now-playing-title');
  const nowPlayingMetaEl = document.getElementById('now-playing-meta');
  const trackListEl = document.getElementById('track-list');

  const videoStage = document.getElementById('video-stage');
  const featuredVideo = document.getElementById('featured-video');
  const videoToggleBtn = document.getElementById('video-toggle-btn');
  const videoTitleEl = document.getElementById('video-title');
  const videoSubtitleEl = document.getElementById('video-subtitle');
  const videoTabs = document.querySelectorAll('.video-tab');

  let currentVolume = 0;
  let lastNonZeroVolume = 0.7;
  let activeTrackIndex = 0;
  const trackButtons = [];

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }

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
        isMuted ? 'Unmute audio' : 'Mute audio'
      );
    }
  }

  function syncAudioPlayUI() {
    const isPlaying = Boolean(bgMusic && !bgMusic.paused && !bgMusic.muted);
    if (iconAudioPlay) iconAudioPlay.hidden = isPlaying;
    if (iconAudioPause) iconAudioPause.hidden = !isPlaying;
    if (audioPlayToggle) {
      audioPlayToggle.setAttribute(
        'aria-label',
        isPlaying ? 'Pause current track' : 'Play current track'
      );
    }

    trackButtons.forEach((btn, idx) => {
      const stateLabel = btn.querySelector('.track-state-label');
      const isCurrent = idx === activeTrackIndex;
      if (isCurrent) {
        btn.setAttribute('aria-current', 'true');
      } else {
        btn.removeAttribute('aria-current');
      }
      if (stateLabel) {
        stateLabel.textContent = isCurrent ? (isPlaying ? 'Playing' : 'Selected') : 'Play';
      }
    });
  }

  function applyVolume(nextVolume, autoPlayIfPositive = true) {
    currentVolume = Math.max(0, Math.min(1, Number(nextVolume) || 0));
    if (currentVolume > 0) {
      lastNonZeroVolume = currentVolume;
    }

    if (bgMusic) {
      bgMusic.volume = currentVolume;
      const videoIsPlaying = Boolean(featuredVideo && !featuredVideo.paused);
      bgMusic.muted = currentVolume === 0 || videoIsPlaying;
      if (autoPlayIfPositive && currentVolume > 0 && !videoIsPlaying && bgMusic.paused) {
        bgMusic.play().catch(() => {
          // Autoplay blocked until direct interaction
        });
      }
    }

    syncVolumeUI();
    syncAudioPlayUI();
  }

  function selectTrack(index, shouldPlay) {
    const track = TRACKS[index];
    if (!track || !bgMusic) return;

    const isSameTrack = index === activeTrackIndex;
    activeTrackIndex = index;

    if (nowPlayingTitleEl) {
      nowPlayingTitleEl.textContent = `${track.artist} — ${track.title}`;
    }
    if (nowPlayingMetaEl) {
      nowPlayingMetaEl.textContent = track.label;
    }

    if (!isSameTrack) {
      bgMusic.src = track.src;
      bgMusic.currentTime = 0;
      if (audioSeek) audioSeek.value = '0';
      if (audioCurrentTimeEl) audioCurrentTimeEl.textContent = '0:00';
      if (audioDurationEl) audioDurationEl.textContent = '0:00';
    }

    if (shouldPlay) {
      if (featuredVideo && !featuredVideo.paused) {
        featuredVideo.pause();
      }
      if (currentVolume === 0) {
        applyVolume(lastNonZeroVolume, false);
      }
      bgMusic.muted = false;
      bgMusic.play().catch(() => {
        // Playback error or browser gesture restriction
      });
    }

    syncAudioPlayUI();
  }

  function buildTrackList() {
    if (!trackListEl) return;
    TRACKS.forEach((track, i) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'track-item-btn';
      if (i === 0) btn.setAttribute('aria-current', 'true');

      const left = document.createElement('span');
      left.className = 'track-item-left';

      const num = document.createElement('span');
      num.className = 'track-num';
      num.textContent = `0${i + 1}`;

      const info = document.createElement('span');
      const title = document.createElement('span');
      title.className = 'track-title';
      title.textContent = track.title;

      const artist = document.createElement('span');
      artist.className = 'track-artist';
      artist.textContent = track.artist;

      info.append(title, artist);
      left.append(num, info);

      const state = document.createElement('span');
      state.className = 'track-state-label';
      state.textContent = i === 0 ? 'Selected' : 'Play';

      btn.append(left, state);
      btn.addEventListener('click', () => {
        if (i === activeTrackIndex && bgMusic && !bgMusic.paused && !bgMusic.muted) {
          bgMusic.pause();
          syncAudioPlayUI();
        } else {
          selectTrack(i, true);
        }
      });

      li.appendChild(btn);
      trackListEl.appendChild(li);
      trackButtons.push(btn);
    });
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

  if (audioPlayToggle && bgMusic) {
    audioPlayToggle.addEventListener('click', () => {
      if (!bgMusic.paused && !bgMusic.muted) {
        bgMusic.pause();
        syncAudioPlayUI();
      } else {
        selectTrack(activeTrackIndex, true);
      }
    });
  }

  if (audioSeek && bgMusic) {
    audioSeek.addEventListener('input', (event) => {
      if (Number.isFinite(bgMusic.duration) && bgMusic.duration > 0) {
        const pct = parseFloat(event.target.value);
        bgMusic.currentTime = (pct / 100) * bgMusic.duration;
      }
    });
  }

  if (bgMusic) {
    bgMusic.addEventListener('loadedmetadata', () => {
      if (audioDurationEl) {
        audioDurationEl.textContent = formatTime(bgMusic.duration);
      }
    });

    bgMusic.addEventListener('timeupdate', () => {
      if (audioCurrentTimeEl) {
        audioCurrentTimeEl.textContent = formatTime(bgMusic.currentTime);
      }
      if (audioSeek && Number.isFinite(bgMusic.duration) && bgMusic.duration > 0) {
        audioSeek.value = String((bgMusic.currentTime / bgMusic.duration) * 100);
      }
    });

    bgMusic.addEventListener('play', syncAudioPlayUI);
    bgMusic.addEventListener('pause', syncAudioPlayUI);
    bgMusic.addEventListener('ended', () => {
      const nextIndex = (activeTrackIndex + 1) % TRACKS.length;
      selectTrack(nextIndex, true);
    });
  }

  buildTrackList();
  syncVolumeUI();
  syncAudioPlayUI();

  // ---------------------------------------------------------------------------
  // Media Hub Video Player
  // ---------------------------------------------------------------------------
  let activeVideoIndex = 0;

  function syncVideoUI(isPlaying) {
    const currentVideo = VIDEOS[activeVideoIndex];
    if (videoStage) {
      videoStage.dataset.playing = String(isPlaying);
    }
    if (videoToggleBtn && currentVideo) {
      videoToggleBtn.setAttribute(
        'aria-label',
        isPlaying
          ? `Pause featured video: ${currentVideo.title}`
          : `Play featured video: ${currentVideo.title}`
      );
    }
  }

  function selectVideo(index) {
    const nextVideo = VIDEOS[index];
    if (!nextVideo || !featuredVideo) return;

    activeVideoIndex = index;
    const wasPlaying = !featuredVideo.paused;
    featuredVideo.pause();
    featuredVideo.src = nextVideo.src;
    featuredVideo.load();

    if (videoTitleEl) videoTitleEl.textContent = nextVideo.title;
    if (videoSubtitleEl) videoSubtitleEl.textContent = nextVideo.subtitle;

    videoTabs.forEach((tab, idx) => {
      tab.setAttribute('aria-selected', String(idx === index));
    });

    if (wasPlaying) {
      featuredVideo.muted = false;
      featuredVideo.play().catch(() => syncVideoUI(false));
    } else {
      syncVideoUI(false);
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
        .then(() => {
          syncVideoUI(true);
          syncAudioPlayUI();
        })
        .catch(() => syncVideoUI(false));
    } else {
      featuredVideo.pause();
      syncVideoUI(false);
      if (bgMusic && currentVolume > 0) {
        bgMusic.muted = false;
        syncAudioPlayUI();
      }
    }
  }

  if (videoToggleBtn) {
    videoToggleBtn.addEventListener('click', toggleVideo);
  }

  videoTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const idx = Number(tab.dataset.videoIndex || 0);
      selectVideo(idx);
    });
  });

  if (featuredVideo) {
    featuredVideo.addEventListener('play', () => syncVideoUI(true));
    featuredVideo.addEventListener('pause', () => syncVideoUI(false));
  }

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

      const meta = document.createElement('p');
      meta.className = 'artist-meta';
      meta.textContent = `Mad Noize Roster · ${String(i + 1).padStart(2, '0')} / 0${ARTISTS.length}`;

      const reflection = document.createElement('div');
      reflection.className = 'artist-reflection';
      reflection.setAttribute('aria-hidden', 'true');

      card.append(photoWrap, nameEl, descEl, meta, reflection);
      carouselTrack.appendChild(card);
      cardElements.push(card);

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
  // Services Quick-Select & Static Booking Form
  // ---------------------------------------------------------------------------
  const bookingForm = document.getElementById('booking-form');
  const bookingServiceSelect = document.getElementById('booking-service');
  const bookingFeedback = document.getElementById('booking-feedback');
  const bookingNameInput = document.getElementById('booking-name');
  const bookingEmailInput = document.getElementById('booking-email');
  const bookingMessageInput = document.getElementById('booking-message');

  document.querySelectorAll('[data-select-service]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const selected = btn.getAttribute('data-select-service');
      if (bookingServiceSelect && selected) {
        bookingServiceSelect.value = selected;
      }
      const contactEl = document.getElementById('contact');
      if (contactEl) {
        contactEl.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
      if (bookingNameInput) {
        bookingNameInput.focus({ preventScroll: true });
      }
    });
  });

  if (bookingForm && bookingFeedback) {
    bookingForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const name = bookingNameInput?.value.trim() || '';
      const email = bookingEmailInput?.value.trim() || '';
      const service = bookingServiceSelect?.value || 'General Inquiry';
      const message = bookingMessageInput?.value.trim() || '';

      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!name || !emailValid || message.length < 5) {
        bookingFeedback.dataset.state = 'error';
        bookingFeedback.textContent =
          'Please enter your name, a valid email address, and project details.';
        return;
      }

      const subject = encodeURIComponent(`[Mad Noize] ${service} — ${name}`);
      const body = encodeURIComponent(
        `Name: ${name}\nEmail: ${email}\nInquiry: ${service}\n\n${message}`
      );
      const mailtoHref = `mailto:contact@madnoize.com?subject=${subject}&body=${body}`;

      bookingFeedback.dataset.state = 'success';
      bookingFeedback.textContent = '';

      const confirmText = document.createTextNode(
        'Inquiry ready — click to open in your mail app: '
      );
      const mailLink = document.createElement('a');
      mailLink.href = mailtoHref;
      mailLink.textContent = 'Send via Email';
      mailLink.style.textDecoration = 'underline';
      bookingFeedback.append(confirmText, mailLink);

      bookingForm.reset();
    });
  }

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
