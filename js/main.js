/**
 * TEAM RIBEIRO - MAIN JAVASCRIPT CONTROLLER
 * Treinador Samuel Ribeiro (@treinador_samuelribeiro)
 * GSAP ScrollTrigger, Interactive UI, Video Handling & Gallery
 */

const REDUCED_MOTION =
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const TRANSFORMATION_CASES = [
  {
    id: 0,
    beforeImg: "assets/images/transformacoes/caso-01-antes.webp",
    afterImg: "assets/images/transformacoes/caso-01-depois.webp",
    altBefore: "Caso 1 — Aluno antes do protocolo de hipertrofia Team Ribeiro",
    altAfter: "Caso 1 — Aluno depois do protocolo de hipertrofia Team Ribeiro"
  },
  {
    id: 1,
    beforeImg: "assets/images/transformacoes/caso-02-antes.webp",
    afterImg: "assets/images/transformacoes/caso-02-depois.webp",
    altBefore: "Caso 2 — Aluno antes da recomposição corporal Team Ribeiro",
    altAfter: "Caso 2 — Aluno depois da recomposição corporal Team Ribeiro"
  },
  {
    id: 2,
    beforeImg: "assets/images/transformacoes/caso-03-antes.webp",
    afterImg: "assets/images/transformacoes/caso-03-depois.webp",
    altBefore: "Caso 3 — Aluno antes do protocolo de definição Team Ribeiro",
    altAfter: "Caso 3 — Aluno depois do protocolo de definição Team Ribeiro"
  },
  {
    id: 3,
    beforeImg: "assets/images/transformacoes/caso-04-antes.webp",
    afterImg: "assets/images/transformacoes/caso-04-depois.webp",
    altBefore: "Caso 4 — Aluno antes da construção de V-Taper Team Ribeiro",
    altAfter: "Caso 4 — Aluno depois da construção de V-Taper Team Ribeiro"
  },
  {
    id: 4,
    beforeImg: "assets/images/transformacoes/caso-05-antes.webp",
    afterImg: "assets/images/transformacoes/caso-05-depois.webp",
    altBefore: "Caso 5 — Aluno antes da transformação física Team Ribeiro",
    altAfter: "Caso 5 — Aluno depois da transformação física Team Ribeiro"
  },
  {
    id: 5,
    beforeImg: "assets/images/transformacoes/caso-06-antes.webp",
    afterImg: "assets/images/transformacoes/caso-06-depois.webp",
    altBefore: "Caso 6 — Aluno antes do protocolo de condicionamento Team Ribeiro",
    altAfter: "Caso 6 — Aluno depois do protocolo de condicionamento Team Ribeiro"
  }
];

function createLucideIcon(name, className) {
  const icon = document.createElement("i");
  icon.setAttribute("data-lucide", name);
  icon.className = className;
  return icon;
}

document.addEventListener("DOMContentLoaded", () => {
  let playHeroReveal = () => {};

  if (typeof lucide !== "undefined" && typeof lucide.createIcons === "function") {
    lucide.createIcons();
  }

  setupHeaderScroll();
  setupMobileNav();
  setupHeroVideo();
  setupStatsCounters();

  let deadlift3DInstance = null;
  if (typeof DeadliftBiomechanics3D !== "undefined") {
    deadlift3DInstance = new DeadliftBiomechanics3D("deadlift-canvas-container");
  }
  setupDeadliftHUDToggle();

  setupPlanCards3D();
  setupComparisonSlider();
  setupAnamneseModal();
  setupFeedbacksGallery();
  setupFAQAccordion();

  if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
    gsap.ticker.lagSmoothing(500, 33);
    ScrollTrigger.config({ limitCallbacks: true });
    playHeroReveal = setupGSAPAnimations(deadlift3DInstance);

    let refreshTimer = null;
    const scheduleRefresh = () => {
      if (refreshTimer) clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 120);
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(scheduleRefresh).catch(() => {});
    }
    window.addEventListener("load", scheduleRefresh, { once: true });
  }

  setupPreloader(playHeroReveal);
});

/**
 * 0. Preloader com disparo único garantido e failsafe
 */
function setupPreloader(onComplete) {
  const preloader = document.getElementById("preloader");
  const bar = document.getElementById("preloader-bar");
  const counter = document.getElementById("preloader-counter");

  if (!preloader || !bar || !counter) {
    if (typeof onComplete === "function") onComplete();
    return;
  }

  let finished = false;
  let progress = 0;
  let isWindowLoaded = document.readyState === "complete";
  let intervalId = null;

  const finishOnce = () => {
    if (finished) return;
    finished = true;
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
    bar.style.width = "100%";
    counter.textContent = "100%";

    setTimeout(() => {
      preloader.classList.add("preloader-hidden");
      if (typeof onComplete === "function") onComplete();
      setTimeout(() => {
        preloader.style.display = "none";
      }, 480);
    }, REDUCED_MOTION ? 0 : 120);
  };

  if (REDUCED_MOTION) {
    finishOnce();
    return;
  }

  window.addEventListener("load", () => {
    isWindowLoaded = true;
  }, { once: true });

  intervalId = setInterval(() => {
    if (isWindowLoaded) {
      progress += Math.random() * 16 + 14;
    } else if (progress < 90) {
      progress += Math.random() * 7 + 3;
    }

    if (progress >= 100) {
      finishOnce();
    } else {
      bar.style.width = `${progress}%`;
      counter.textContent = `${Math.floor(progress)}%`;
    }
  }, 25);

  setTimeout(finishOnce, 1800);
}

/**
 * GSAP Entrance & ScrollTrigger Animations
 */
function setupGSAPAnimations(deadlift3D) {
  if (REDUCED_MOTION) return () => {};

  const heroTL = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });

  heroTL
    .from("#hero-badge", { opacity: 0, y: -14, duration: 0.45 })
    .from("#hero-title > span", { opacity: 0, y: 20, stagger: 0.08, duration: 0.55 }, "-=0.25")
    .from("#hero-subtitle", { opacity: 0, y: 14, duration: 0.45 }, "-=0.35")
    .from("#hero-ctas", { opacity: 0, y: 14, duration: 0.45 }, "-=0.3")
    .from("#hero-stats", { opacity: 0, y: 12, duration: 0.45 }, "-=0.25");

  let heroPlayed = false;
  const playHero = () => {
    if (heroPlayed) return;
    heroPlayed = true;
    heroTL.play(0);
  };

  gsap.utils.toArray(".section-reveal").forEach((elem) => {
    gsap.from(elem, {
      scrollTrigger: {
        trigger: elem,
        start: "top 86%",
        toggleActions: "play none none none"
      },
      opacity: 0,
      y: 36,
      duration: 0.85,
      ease: "power2.out"
    });
  });

  gsap.utils.toArray(".stagger-group").forEach((group) => {
    const cards = Array.from(group.querySelectorAll(".stagger-card"));
    if (cards.length > 0) {
      gsap.from(cards, {
        scrollTrigger: {
          trigger: group,
          start: "top 82%",
          toggleActions: "play none none none"
        },
        opacity: 0,
        y: 40,
        stagger: 0.14,
        duration: 0.8,
        ease: "power2.out"
      });
    }
  });

  if (deadlift3D && document.getElementById("deadlift-section")) {
    ScrollTrigger.create({
      trigger: "#deadlift-section",
      start: "top 70%",
      end: "bottom 30%",
      once: true,
      onEnter: () => {
        if (!deadlift3D.isAutoPlaying) {
          gsap.to(deadlift3D, {
            targetProgress: 0.5,
            duration: 1.4,
            ease: "power2.out",
            onUpdate: () => deadlift3D.setPhase(deadlift3D.targetProgress)
          });
        }
      }
    });
  }

  return playHero;
}

/**
 * Hero Video Autoplay Assurance & Fallback (iOS Safari / Low Power Mode)
 */
function setupHeroVideo() {
  const video = document.getElementById("hero-video");
  const fallbackImg = document.getElementById("hero-video-fallback");

  if (!video) return;

  if (REDUCED_MOTION) {
    video.pause();
    return;
  }

  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.setAttribute("muted", "");
  video.setAttribute("playsinline", "");
  video.setAttribute("webkit-playsinline", "");
  video.setAttribute("x5-playsinline", "");

  const detachGestureListeners = () => {
    window.removeEventListener("touchstart", onGesture);
    window.removeEventListener("touchend", onGesture);
    window.removeEventListener("click", onGesture);
    window.removeEventListener("scroll", onGesture);
  };

  const onPlaySuccess = () => {
    if (fallbackImg) fallbackImg.style.opacity = "0";
    detachGestureListeners();
  };

  const startPlayback = () => {
    if (!video.paused) {
      onPlaySuccess();
      return;
    }
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.then(onPlaySuccess).catch(() => {
        if (fallbackImg) fallbackImg.style.opacity = "0.35";
      });
    }
  };

  function onGesture() {
    if (video.paused) {
      startPlayback();
    } else {
      detachGestureListeners();
    }
  }

  const onVisibilityChange = () => {
    if (!document.hidden && video.paused) {
      startPlayback();
    }
  };

  startPlayback();

  video.addEventListener("loadedmetadata", () => {
    if (video.paused) startPlayback();
  });
  video.addEventListener("canplay", () => {
    if (video.paused) startPlayback();
  });
  video.addEventListener("playing", onPlaySuccess);

  window.addEventListener("touchstart", onGesture, { passive: true });
  window.addEventListener("touchend", onGesture, { passive: true });
  window.addEventListener("click", onGesture, { passive: true });
  window.addEventListener("scroll", onGesture, { passive: true });
  document.addEventListener("visibilitychange", onVisibilityChange);
}

/**
 * Dynamic Header Glassmorphism on Scroll (dirty-check + passive listener)
 */
function setupHeaderScroll() {
  const header = document.getElementById("main-header");
  if (!header) return;

  let isScrolled = null;

  const updateHeader = () => {
    const nextScrolled = window.scrollY > 40;
    if (nextScrolled === isScrolled) return;
    isScrolled = nextScrolled;

    if (nextScrolled) {
      header.classList.add("bg-neutral-950/85", "backdrop-blur-xl", "border-b", "border-white/10", "py-3");
      header.classList.remove("py-5", "bg-transparent");
    } else {
      header.classList.remove("bg-neutral-950/85", "backdrop-blur-xl", "border-b", "border-white/10", "py-3");
      header.classList.add("py-5", "bg-transparent");
    }
  };

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });
}

/**
 * Mobile Navigation Drawer (zero innerHTML, safe target check)
 */
function setupMobileNav() {
  const mobileToggle = document.getElementById("mobile-menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const mobileLinks = document.querySelectorAll(".mobile-nav-link");

  if (!mobileToggle || !mobileDrawer) return;

  let isOpen = false;

  function setDrawerState(open) {
    if (open === isOpen) return;
    isOpen = open;

    if (!open) {
      mobileDrawer.classList.add("translate-x-full", "opacity-0", "pointer-events-none");
      mobileDrawer.classList.remove("translate-x-0", "opacity-100", "pointer-events-auto");
      document.body.style.overflowY = "";
      mobileToggle.setAttribute("aria-expanded", "false");
      mobileToggle.setAttribute("aria-label", "Abrir Menu");
      mobileToggle.replaceChildren(createLucideIcon("menu", "w-6 h-6"));
    } else {
      mobileDrawer.classList.remove("translate-x-full", "opacity-0", "pointer-events-none", "hidden");
      mobileDrawer.classList.add("translate-x-0", "opacity-100", "pointer-events-auto");
      document.body.style.overflowY = "hidden";
      mobileToggle.setAttribute("aria-expanded", "true");
      mobileToggle.setAttribute("aria-label", "Fechar Menu");
      mobileToggle.replaceChildren(createLucideIcon("x", "w-6 h-6 text-red-500"));
    }

    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons({ nodes: [mobileToggle] });
    }
  }

  mobileToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    setDrawerState(!isOpen);
  });

  mobileLinks.forEach((link) => {
    link.addEventListener("click", () => setDrawerState(false));
  });

  document.addEventListener("click", (e) => {
    if (!isOpen) return;
    if (!(e.target instanceof Element)) return;
    if (!mobileDrawer.contains(e.target) && !mobileToggle.contains(e.target)) {
      setDrawerState(false);
    }
  });

  window.addEventListener("keydown", (e) => {
    if (isOpen && e.key === "Escape") {
      setDrawerState(false);
    }
  });
}

/**
 * Interactive FAQ Accordion
 */
function setupFAQAccordion() {
  const faqItems = document.querySelectorAll(".faq-item");

  faqItems.forEach((item) => {
    const trigger = item.querySelector(".faq-trigger");
    const content = item.querySelector(".faq-content");
    const chevron = item.querySelector(".faq-chevron");

    if (!trigger || !content) return;

    trigger.addEventListener("click", () => {
      const isExpanded = trigger.getAttribute("aria-expanded") === "true";

      faqItems.forEach((other) => {
        if (other !== item) {
          const otherTrigger = other.querySelector(".faq-trigger");
          const otherContent = other.querySelector(".faq-content");
          const otherChevron = other.querySelector(".faq-chevron");
          if (otherTrigger) otherTrigger.setAttribute("aria-expanded", "false");
          if (otherContent) otherContent.style.maxHeight = "";
          if (otherChevron) otherChevron.classList.remove("rotate-180");
        }
      });

      if (!isExpanded) {
        trigger.setAttribute("aria-expanded", "true");
        content.style.maxHeight = `${content.scrollHeight}px`;
        if (chevron) chevron.classList.add("rotate-180");
      } else {
        trigger.setAttribute("aria-expanded", "false");
        content.style.maxHeight = "";
        if (chevron) chevron.classList.remove("rotate-180");
      }
    });
  });
}

/**
 * Live Stats Numerical Counters
 */
function setupStatsCounters() {
  const counterElements = document.querySelectorAll("[data-counter-target]");
  if (!counterElements.length) return;

  if (REDUCED_MOTION) {
    counterElements.forEach((el) => {
      const target = el.getAttribute("data-counter-target") || "0";
      const prefix = el.getAttribute("data-counter-prefix") || "";
      const suffix = el.getAttribute("data-counter-suffix") || "";
      el.textContent = `${prefix}${target}${suffix}`;
    });
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.getAttribute("data-counter-target") || "0", 10);
        const prefix = el.getAttribute("data-counter-prefix") || "";
        const suffix = el.getAttribute("data-counter-suffix") || "";

        const duration = 1600;
        const startTime = performance.now();

        function updateCounter(currentTime) {
          const elapsed = currentTime - startTime;
          const progress = Math.min(elapsed / duration, 1);
          const easeProgress = 1 - Math.pow(1 - progress, 3);
          const count = Math.floor(easeProgress * target);
          el.textContent = `${prefix}${count}${suffix}`;

          if (progress < 1) {
            requestAnimationFrame(updateCounter);
          } else {
            el.textContent = `${prefix}${target}${suffix}`;
          }
        }

        requestAnimationFrame(updateCounter);
        observer.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );

  counterElements.forEach((el) => observer.observe(el));
}

/**
 * 3D Before & After Comparison Multi-Case Carousel (cached rect, zero layout thrashing)
 */
function setupComparisonSlider() {
  const card = document.getElementById("before-after-card");
  const handle = document.getElementById("comparison-handle");
  const afterLayer = document.getElementById("comparison-after-layer");
  const glare = document.getElementById("comparison-glare");
  const beforeImg = document.getElementById("case-before-img");
  const afterImg = document.getElementById("case-after-img");
  const prevBtn = document.getElementById("case-prev-btn");
  const nextBtn = document.getElementById("case-next-btn");

  if (!card || !handle || !afterLayer) return;

  let currentCaseIndex = 0;
  let currentPercent = 50;
  let isDragging = false;
  let cachedRect = null;
  let switchTimer = null;

  const refreshRect = () => {
    cachedRect = card.getBoundingClientRect();
  };

  let resizeTimer = null;
  window.addEventListener(
    "resize",
    () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(refreshRect, 120);
    },
    { passive: true }
  );

  function setSliderPercent(percentage) {
    currentPercent = Math.max(3, Math.min(97, percentage));
    handle.style.left = `${currentPercent}%`;
    afterLayer.style.clipPath = `polygon(0 0, ${currentPercent}% 0, ${currentPercent}% 100%, 0 100%)`;
    handle.setAttribute("aria-valuenow", String(Math.round(currentPercent)));
  }

  function resetSlider() {
    setSliderPercent(50);
  }

  function renderCase(index) {
    currentCaseIndex = (index + TRANSFORMATION_CASES.length) % TRANSFORMATION_CASES.length;
    const c = TRANSFORMATION_CASES[currentCaseIndex];

    if (switchTimer) clearTimeout(switchTimer);

    if (beforeImg && afterImg) {
      beforeImg.style.opacity = "0.2";
      afterImg.style.opacity = "0.2";

      switchTimer = setTimeout(() => {
        beforeImg.src = c.beforeImg;
        beforeImg.alt = c.altBefore;
        afterImg.src = c.afterImg;
        afterImg.alt = c.altAfter;
        beforeImg.style.opacity = "1";
        afterImg.style.opacity = "1";

        // Preload adjacent case for instant switching
        const nextCase = TRANSFORMATION_CASES[(currentCaseIndex + 1) % TRANSFORMATION_CASES.length];
        if (nextCase) {
          new Image().src = nextCase.beforeImg;
          new Image().src = nextCase.afterImg;
        }
      }, 110);
    }

    resetSlider();

    TRANSFORMATION_CASES.forEach((_, i) => {
      const tab = document.getElementById(`case-tab-${i}`);
      const dot = document.getElementById(`case-dot-${i}`);

      if (tab) {
        const dotSpan = tab.querySelector("span:first-child");
        if (i === currentCaseIndex) {
          tab.classList.add("active");
          tab.classList.remove("text-gray-400", "bg-neutral-900/60", "border-white/10");
          tab.setAttribute("aria-selected", "true");
          if (dotSpan) dotSpan.className = "w-2 h-2 rounded-full bg-red-500";
          tab.scrollIntoView({ behavior: REDUCED_MOTION ? "auto" : "smooth", block: "nearest", inline: "center" });
        } else {
          tab.classList.remove("active");
          tab.classList.add("text-gray-400", "bg-neutral-900/60", "border-white/10");
          tab.setAttribute("aria-selected", "false");
          if (dotSpan) dotSpan.className = "w-2 h-2 rounded-full bg-neutral-600";
        }
      }

      if (dot) {
        if (i === currentCaseIndex) {
          dot.className = "case-dot h-2 rounded-full transition-all duration-300 w-8 bg-white active";
          dot.setAttribute("aria-current", "true");
        } else {
          dot.className = "case-dot h-2 rounded-full transition-all duration-300 w-2.5 bg-neutral-700 hover:bg-neutral-500";
          dot.removeAttribute("aria-current");
        }
      }
    });
  }

  if (prevBtn) prevBtn.addEventListener("click", () => renderCase(currentCaseIndex - 1));
  if (nextBtn) nextBtn.addEventListener("click", () => renderCase(currentCaseIndex + 1));

  TRANSFORMATION_CASES.forEach((_, i) => {
    const tab = document.getElementById(`case-tab-${i}`);
    const dot = document.getElementById(`case-dot-${i}`);
    if (tab) tab.addEventListener("click", () => renderCase(i));
    if (dot) dot.addEventListener("click", () => renderCase(i));
  });

  function updateSlider(clientX) {
    if (!cachedRect || cachedRect.width <= 0) refreshRect();
    const offsetX = clientX - cachedRect.left;
    setSliderPercent((offsetX / cachedRect.width) * 100);
  }

  handle.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setSliderPercent(currentPercent - 5);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setSliderPercent(currentPercent + 5);
    }
  });

  function startDrag(clientX) {
    refreshRect();
    isDragging = true;
    card.classList.add("is-dragging");
    updateSlider(clientX);
  }

  function endDrag() {
    if (isDragging) {
      isDragging = false;
      card.classList.remove("is-dragging");
    }
  }

  handle.addEventListener("mousedown", (e) => startDrag(e.clientX));
  handle.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches && e.touches[0]) {
        startDrag(e.touches[0].clientX);
      }
    },
    { passive: true }
  );

  let touchStartX = 0;
  let touchStartY = 0;

  card.addEventListener("mousedown", (e) => startDrag(e.clientX));

  card.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches && e.touches[0]) {
        refreshRect();
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      }
    },
    { passive: true }
  );

  card.addEventListener(
    "touchmove",
    (e) => {
      if (!e.touches || !e.touches[0]) return;
      const currentX = e.touches[0].clientX;
      const currentY = e.touches[0].clientY;
      const diffX = Math.abs(currentX - touchStartX);
      const diffY = Math.abs(currentY - touchStartY);

      if (isDragging) {
        if (e.cancelable) e.preventDefault();
        updateSlider(currentX);
        return;
      }

      if (diffX > 10 && diffX > diffY) {
        if (e.cancelable) e.preventDefault();
        startDrag(currentX);
      }
    },
    { passive: false }
  );

  window.addEventListener("mousemove", (e) => {
    if (!isDragging) return;
    updateSlider(e.clientX);
  });

  window.addEventListener("mouseup", endDrag);
  window.addEventListener("touchend", endDrag);
  window.addEventListener("touchcancel", endDrag);

  const isFinePointer =
    typeof window.matchMedia === "function" && window.matchMedia("(pointer: fine)").matches;

  if (isFinePointer && !REDUCED_MOTION && window.innerWidth > 1024) {
    card.addEventListener("mouseenter", refreshRect);

    card.addEventListener("mousemove", (e) => {
      if (isDragging || !cachedRect || cachedRect.width <= 0) return;
      const x = e.clientX - cachedRect.left;
      const y = e.clientY - cachedRect.top;
      const centerX = cachedRect.width / 2;
      const centerY = cachedRect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -7;
      const rotateY = ((x - centerX) / centerX) * 7;

      card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.02, 1.02, 1.02)`;

      if (glare) {
        glare.style.opacity = "1";
        const glareX = (x / cachedRect.width) * 100;
        const glareY = (y / cachedRect.height) * 100;
        glare.style.background = `radial-gradient(circle at ${glareX.toFixed(1)}% ${glareY.toFixed(1)}%, rgba(255, 255, 255, 0.15) 0%, transparent 65%)`;
      }
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
      if (glare) glare.style.opacity = "0";
    });
  } else {
    card.style.transform = "none";
  }
}

/**
 * 3D Tilt Effect on Plan Cards (cached rect on mouseenter, zero layout thrashing)
 */
function setupPlanCards3D() {
  const planCards = document.querySelectorAll(".plan-card-3d");
  if (!planCards.length || REDUCED_MOTION) return;

  const isFinePointer =
    typeof window.matchMedia === "function" && window.matchMedia("(pointer: fine)").matches;
  if (!isFinePointer) return;

  planCards.forEach((card) => {
    const glare = card.querySelector(".plan-card-glare");
    let rect = null;

    card.addEventListener("mouseenter", () => {
      rect = card.getBoundingClientRect();
    });

    card.addEventListener("mousemove", (e) => {
      if (!rect || rect.width <= 0) rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -6;
      const rotateY = ((x - centerX) / centerX) * 6;

      card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.02, 1.02, 1.02)`;

      if (glare) {
        glare.style.opacity = "1";
        const glareX = (x / rect.width) * 100;
        const glareY = (y / rect.height) * 100;
        glare.style.background = `radial-gradient(circle at ${glareX.toFixed(1)}% ${glareY.toFixed(1)}%, rgba(255, 255, 255, 0.18) 0%, transparent 65%)`;
      }
    });

    card.addEventListener("mouseleave", () => {
      rect = null;
      card.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
      if (glare) glare.style.opacity = "0";
    });
  });
}

/**
 * Alternador de Visibilidade do HUD Biomecânico do Deadlift 3D
 * Persistência segura em localStorage, atalho 'H' e zero innerHTML
 */
function setupDeadliftHUDToggle() {
  const toggleBtn = document.getElementById("deadlift-hud-toggle");
  const hudCard = document.getElementById("deadlift-hud-card");
  if (!toggleBtn || !hudCard) return;

  const STORAGE_KEY = "deadlift_hud_visible";

  let savedState = null;
  try {
    savedState = localStorage.getItem(STORAGE_KEY);
  } catch (_err) {
    savedState = null;
  }

  let isVisible = savedState === null ? true : savedState === "true";

  function applyHUDState(visible, animate = true) {
    if (!animate) {
      hudCard.classList.remove("duration-300", "transition-all");
    }

    const iconName = visible ? "eye" : "eye-off";
    const labelText = visible ? "Ocultar Fases" : "Exibir Fases";
    const labelSpan = document.createElement("span");
    labelSpan.textContent = labelText;

    toggleBtn.replaceChildren(createLucideIcon(iconName, "w-3.5 h-3.5"), labelSpan);

    if (visible) {
      hudCard.classList.remove("opacity-0", "-translate-y-2", "pointer-events-none");
      hudCard.classList.add("opacity-100", "translate-y-0");
      toggleBtn.classList.remove("border-red-500/40", "text-red-400");
      toggleBtn.classList.add("border-white/15", "text-gray-300");
      toggleBtn.setAttribute("aria-expanded", "true");
    } else {
      hudCard.classList.remove("opacity-100", "translate-y-0");
      hudCard.classList.add("opacity-0", "-translate-y-2", "pointer-events-none");
      toggleBtn.classList.remove("border-white/15", "text-gray-300");
      toggleBtn.classList.add("border-red-500/40", "text-red-400");
      toggleBtn.setAttribute("aria-expanded", "false");
    }

    if (!animate) {
      void hudCard.offsetWidth;
      hudCard.classList.add("transition-all", "duration-300");
    }

    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons({ nodes: [toggleBtn] });
    }
  }

  applyHUDState(isVisible, false);

  function toggleHUD() {
    isVisible = !isVisible;
    try {
      localStorage.setItem(STORAGE_KEY, String(isVisible));
    } catch (_err) {
      // Storage blocked in private browsing mode
    }
    applyHUDState(isVisible, true);
  }

  toggleBtn.addEventListener("click", (e) => {
    e.preventDefault();
    toggleHUD();
  });

  window.addEventListener("keydown", (e) => {
    const activeEl = document.activeElement;
    const isInput =
      activeEl instanceof Element &&
      (activeEl.tagName === "INPUT" ||
        activeEl.tagName === "TEXTAREA" ||
        activeEl.hasAttribute("contenteditable"));

    if (isInput) return;

    if (e.key === "h" || e.key === "H") {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault();
      toggleHUD();
    }
  });
}

window.setupDeadliftHUDToggle = setupDeadliftHUDToggle;

/**
 * Student Feedbacks Lightbox Modal & Zoom Interactions
 */
function setupFeedbacksGallery() {
  const cards = document.querySelectorAll(".feedback-card");
  const modal = document.getElementById("feedback-modal");
  const modalImg = document.getElementById("feedback-modal-img");
  const modalCounter = document.getElementById("feedback-modal-counter");
  const modalCaption = document.getElementById("feedback-modal-caption");
  const closeBtn = document.getElementById("feedback-modal-close");
  const prevBtn = document.getElementById("feedback-modal-prev");
  const nextBtn = document.getElementById("feedback-modal-next");

  if (!modal || !modalImg || cards.length === 0) return;

  const feedbacks = Array.from(cards).map((card, idx) => ({
    src: card.getAttribute("data-feedback-src") || "",
    caption: card.getAttribute("data-feedback-caption") || "Relato de Aluno Oficial • Team Ribeiro",
    index: idx
  }));

  let currentIdx = 0;
  let isOpen = false;

  function openModal(index) {
    currentIdx = (index + feedbacks.length) % feedbacks.length;
    const item = feedbacks[currentIdx];

    modalImg.src = item.src;
    modalImg.alt = item.caption;
    if (modalCounter) {
      modalCounter.textContent = `Feedback ${currentIdx + 1} de ${feedbacks.length}`;
    }
    if (modalCaption) {
      modalCaption.textContent = item.caption;
    }

    modal.classList.remove("hidden");
    requestAnimationFrame(() => {
      modal.classList.remove("opacity-0");
      modal.classList.add("opacity-100");
    });
    document.body.style.overflowY = "hidden";
    isOpen = true;
  }

  function closeModal() {
    if (!isOpen) return;
    modal.classList.remove("opacity-100");
    modal.classList.add("opacity-0");
    setTimeout(() => {
      modal.classList.add("hidden");
      modalImg.removeAttribute("src");
    }, 250);
    document.body.style.overflowY = "";
    isOpen = false;
  }

  function nextFeedback() {
    openModal(currentIdx + 1);
  }

  function prevFeedback() {
    openModal(currentIdx - 1);
  }

  cards.forEach((card, idx) => {
    card.addEventListener("click", () => openModal(idx));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openModal(idx);
      }
    });
  });

  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (prevBtn) {
    prevBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      prevFeedback();
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      nextFeedback();
    });
  }

  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });

  window.addEventListener("keydown", (e) => {
    if (!isOpen) return;
    if (e.key === "Escape") {
      closeModal();
    } else if (e.key === "ArrowLeft") {
      prevFeedback();
    } else if (e.key === "ArrowRight") {
      nextFeedback();
    }
  });
}

window.setupFeedbacksGallery = setupFeedbacksGallery;

/**
 * Pré-Anamnese Interativa (Questionário nos Cards de Objetivos -> WhatsApp)
 * Zero innerHTML, validação inline, cooldown anti-spam e acessibilidade por teclado
 */
function setupAnamneseModal() {
  const triggers = document.querySelectorAll("[data-anamnese-objetivo]");
  const modal = document.getElementById("anamnese-modal");
  const closeBtn = document.getElementById("anamnese-modal-close");
  const form = document.getElementById("anamnese-form");
  const nomeInput = document.getElementById("anamnese-nome");
  const idadeInput = document.getElementById("anamnese-idade");
  const medidasInput = document.getElementById("anamnese-medidas");
  const lesoesInput = document.getElementById("anamnese-lesoes");
  const metaInput = document.getElementById("anamnese-meta");
  const errorBox = document.getElementById("anamnese-error");

  if (!modal || !form || triggers.length === 0) return;

  const WHATSAPP_PHONE = "553598657628";
  const selected = {
    objetivo: "Musculação & Estética",
    nivel: "Intermediário",
    frequencia: "4x por semana",
    local: "Academia completa"
  };

  let isOpen = false;
  let lastSubmitTs = 0;

  function selectPill(groupName, value) {
    selected[groupName] = value;
    const group = modal.querySelector(`[data-pill-group="${groupName}"]`);
    if (!group) return;
    group.querySelectorAll("[data-pill-value]").forEach((btn) => {
      const active = btn.getAttribute("data-pill-value") === value;
      btn.classList.toggle("is-selected", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  // Initialize pill groups
  modal.querySelectorAll("[data-pill-group]").forEach((group) => {
    const groupName = group.getAttribute("data-pill-group");
    if (!groupName) return;
    group.querySelectorAll("[data-pill-value]").forEach((btn) => {
      const val = btn.getAttribute("data-pill-value") || "";
      btn.setAttribute("aria-pressed", String(btn.classList.contains("is-selected")));
      btn.addEventListener("click", () => selectPill(groupName, val));
    });
  });

  function showError(msg) {
    if (!errorBox) return;
    errorBox.textContent = msg;
    errorBox.classList.remove("hidden");
  }

  function clearError() {
    if (!errorBox) return;
    errorBox.textContent = "";
    errorBox.classList.add("hidden");
  }

  function openModal(objetivo) {
    if (objetivo) selectPill("objetivo", objetivo);
    clearError();
    modal.classList.remove("hidden");
    requestAnimationFrame(() => {
      modal.classList.remove("opacity-0");
      modal.classList.add("opacity-100");
    });
    document.body.style.overflowY = "hidden";
    isOpen = true;
    if (nomeInput) {
      setTimeout(() => nomeInput.focus(), 120);
    }
  }

  function closeModal() {
    if (!isOpen) return;
    modal.classList.remove("opacity-100");
    modal.classList.add("opacity-0");
    setTimeout(() => {
      modal.classList.add("hidden");
    }, 250);
    document.body.style.overflowY = "";
    isOpen = false;
  }

  triggers.forEach((btn) => {
    btn.addEventListener("click", () => {
      const objetivo = btn.getAttribute("data-anamnese-objetivo") || "Musculação & Estética";
      openModal(objetivo);
    });
  });

  if (closeBtn) closeBtn.addEventListener("click", closeModal);

  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  window.addEventListener("keydown", (e) => {
    if (isOpen && e.key === "Escape") {
      closeModal();
    }
  });

  if (nomeInput) {
    nomeInput.addEventListener("input", clearError);
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    clearError();

    const now = Date.now();
    if (now - lastSubmitTs < 1500) return;

    const nome = (nomeInput?.value || "").trim();
    const idade = (idadeInput?.value || "").trim();
    const medidas = (medidasInput?.value || "").trim();
    const lesoes = (lesoesInput?.value || "").trim();
    const meta = (metaInput?.value || "").trim();

    if (nome.length < 2) {
      showError("Por favor, informe seu nome para enviarmos sua pré-anamnese.");
      if (nomeInput) nomeInput.focus();
      return;
    }

    if (idade && (Number(idade) < 14 || Number(idade) > 90)) {
      showError("Informe uma idade válida entre 14 e 90 anos.");
      if (idadeInput) idadeInput.focus();
      return;
    }

    lastSubmitTs = now;

    const lines = [
      "Olá, Treinador Samuel Ribeiro! Preenchi minha pré-anamnese no site do Team Ribeiro:",
      "",
      `• Objetivo: ${selected.objetivo}`,
      `• Nome: ${nome}`
    ];

    if (idade) lines.push(`• Idade: ${idade} anos`);
    if (medidas) lines.push(`• Peso / Altura: ${medidas}`);
    lines.push(`• Nível de treino: ${selected.nivel}`);
    lines.push(`• Frequência semanal: ${selected.frequencia}`);
    lines.push(`• Local de treino: ${selected.local}`);
    lines.push(`• Dores / Lesões: ${lesoes || "Nenhuma informada"}`);
    if (meta) lines.push(`• Principal meta: ${meta}`);
    lines.push("", "Quero saber como funciona a consultoria personalizada para o meu perfil!");

    const whatsappUrl = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    closeModal();
  });
}

window.setupAnamneseModal = setupAnamneseModal;
