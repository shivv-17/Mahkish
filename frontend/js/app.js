document.addEventListener("DOMContentLoaded", () => {
  const openingGate = document.getElementById("openingGate");
  const sealTrigger = document.getElementById("sealTrigger");
  const skipGateBtn = document.getElementById("skipGateBtn");
  const bgMusic = document.getElementById("bgMusic");
  const musicToggleBtn = document.getElementById("musicToggleBtn");
  const confettiCanvas = document.getElementById("confettiCanvas");

  let isOpening = false;
  let isOpened = false;
  let openTimer = null;

  /* ---------------------------------------------------------
     1. Personalize Guest & Hydrate From Backend API
     --------------------------------------------------------- */
  const params = new URLSearchParams(window.location.search);
  const rawGuest = params.get("to");
  const guestName = rawGuest && rawGuest.trim() ? rawGuest.trim() : "Guest";

  const heroGuestLine = document.getElementById("heroGuestLine");
  if (heroGuestLine) {
    heroGuestLine.textContent = `Dear ${guestName}, your presence would mean the world to us`;
  }

  async function syncWithBackend() {
    try {
      const response = await fetch(`/api/invitation?to=${encodeURIComponent(guestName)}`);
      if (!response.ok) return;
      const data = await response.json();

      if (data.greeting && heroGuestLine) {
        heroGuestLine.textContent = data.greeting;
      }
      if (data.audio?.src && bgMusic) {
        bgMusic.src = data.audio.src;
      }
      if (data.celebrations?.featured?.length >= 2) {
        const [mehendi, haldi] = data.celebrations.featured;
        document.getElementById("mehendiMapBtn")?.setAttribute("href", mehendi.mapsUrl);
        document.getElementById("haldiMapBtn")?.setAttribute("href", haldi.mapsUrl);
      }
      if (data.celebrations?.wedding?.mapsUrl) {
        document.getElementById("weddingMapBtn")?.setAttribute("href", data.celebrations.wedding.mapsUrl);
      }
      if (data.venue?.mapsUrl) {
        document.getElementById("mainVenueMapBtn")?.setAttribute("href", data.venue.mapsUrl);
      }
    } catch {
      // Static fallback values already rendered in HTML
    }
  }

  syncWithBackend();

  /* ---------------------------------------------------------
     2. Background Music (Auto-Start on Seal Tap + Toggle)
     --------------------------------------------------------- */
  function startMusicWithFade() {
    if (!bgMusic) return;
    bgMusic.volume = 0;
    const playPromise = bgMusic.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          musicToggleBtn.classList.add("is-playing");
          let vol = 0;
          const fadeInterval = setInterval(() => {
            vol = Math.min(vol + 0.08, 0.85);
            bgMusic.volume = vol;
            if (vol >= 0.85) clearInterval(fadeInterval);
          }, 120);
        })
        .catch(() => {
          musicToggleBtn.classList.remove("is-playing");
        });
    }
  }

  musicToggleBtn?.addEventListener("click", () => {
    if (!bgMusic) return;
    if (bgMusic.paused) {
      bgMusic.play().then(() => musicToggleBtn.classList.add("is-playing")).catch(() => {});
    } else {
      bgMusic.pause();
      musicToggleBtn.classList.remove("is-playing");
    }
  });

  /* ---------------------------------------------------------
     3. Confetti & Gold Petal Burst Effect
     --------------------------------------------------------- */
  function launchConfettiBurst() {
    if (!confettiCanvas) return;
    const ctx = confettiCanvas.getContext("2d");
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;

    const palette = ["#E6C48D", "#C59F63", "#FFFDF9", "#6E1017", "#EAD7B7"];
    const particles = Array.from({ length: 95 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 8.5;
      return {
        x: confettiCanvas.width / 2,
        y: confettiCanvas.height / 2,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3,
        size: 4 + Math.random() * 5,
        color: palette[Math.floor(Math.random() * palette.length)],
        rotation: Math.random() * 360,
        vRot: (Math.random() - 0.5) * 10,
        alpha: 1,
      };
    });

    let frame = 0;
    function render() {
      frame++;
      ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      let active = false;

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.18;
        p.vx *= 0.985;
        p.rotation += p.vRot;
        if (frame > 45) p.alpha -= 0.022;

        if (p.alpha > 0) {
          active = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rotation * Math.PI) / 180);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
          ctx.restore();
        }
      });

      if (active) {
        requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      }
    }

    requestAnimationFrame(render);
  }

  /* ---------------------------------------------------------
     4. Gate Open Sequence & Skip Handler
     --------------------------------------------------------- */
  function completeGateTransition() {
    if (isOpened) return;
    isOpened = true;
    clearTimeout(openTimer);

    openingGate.classList.add("is-fading-out");
    document.body.classList.remove("gate-locked");
    document.body.classList.add("invitation-opened");
    window.scrollTo({ top: 0, behavior: "instant" });

    setTimeout(() => {
      openingGate.style.display = "none";
    }, 1000);
  }

  function triggerSealOpen() {
    if (isOpening || isOpened) return;
    isOpening = true;

    openingGate.classList.add("is-opening");
    startMusicWithFade();

    setTimeout(() => {
      launchConfettiBurst();
    }, 650);

    openTimer = setTimeout(() => {
      completeGateTransition();
    }, 1850);
  }

  sealTrigger?.addEventListener("click", triggerSealOpen);
  skipGateBtn?.addEventListener("click", () => {
    startMusicWithFade();
    completeGateTransition();
  });

  /* ---------------------------------------------------------
     5. Live Wedding Countdown (Jan 31, 2027 · 6:00 PM IST)
     --------------------------------------------------------- */
  const targetTimestamp = new Date("2027-01-31T18:00:00+05:30").getTime();
  const cdDays = document.getElementById("cdDays");
  const cdHours = document.getElementById("cdHours");
  const cdMinutes = document.getElementById("cdMinutes");
  const cdSeconds = document.getElementById("cdSeconds");

  function updateCountdown() {
    const now = Date.now();
    const diff = Math.max(0, targetTimestamp - now);

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    if (cdDays) cdDays.textContent = String(days).padStart(2, "0");
    if (cdHours) cdHours.textContent = String(hours).padStart(2, "0");
    if (cdMinutes) cdMinutes.textContent = String(minutes).padStart(2, "0");
    if (cdSeconds) cdSeconds.textContent = String(seconds).padStart(2, "0");
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ---------------------------------------------------------
     6. Scroll-Reveal Observer for Portraits, Cards & Gallery
     --------------------------------------------------------- */
  const revealElements = document.querySelectorAll(".reveal-on-scroll");
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
  );

  revealElements.forEach((el) => revealObserver.observe(el));

  /* ---------------------------------------------------------
     7. Gallery Lightbox Preview
     --------------------------------------------------------- */
  const lightbox = document.getElementById("photoLightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxClose = document.getElementById("lightboxClose");

  document.querySelectorAll(".memory-card img").forEach((img) => {
    img.addEventListener("click", () => {
      if (!lightbox || !lightboxImg) return;
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
    });
  });

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
  }

  lightboxClose?.addEventListener("click", closeLightbox);
  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });
});