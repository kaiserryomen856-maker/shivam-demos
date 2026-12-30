import { createAudioEngine } from "./audio.js";
import { initStudioScene } from "./scene.js";

function applyTheme(theme) {
  if (!theme) return;
  const root = document.documentElement;
  root.style.setProperty("--bg", theme.bg);
  root.style.setProperty("--ink", theme.ink);
  root.style.setProperty("--accent", theme.accent);
  root.style.setProperty("--surface", theme.surface || "rgba(15, 20, 34, 0.72)");
}

async function bootCustomStudio() {
  let config = null;
  try {
    const resp = await fetch("./brand.config.json");
    config = await resp.json();
  } catch (err) {
    console.warn("Could not fetch brand.config.json", err);
    return;
  }

  const audio = createAudioEngine();
  const sceneApi = await initStudioScene(config);
  const themes = Array.isArray(config.themes) ? config.themes : [];
  if (themes[0]) {
    applyTheme(themes[0]);
  }

  // Audio mute toggle
  const sfxBtn = document.getElementById("btn-sfx-toggle");
  if (sfxBtn) {
    sfxBtn.addEventListener("click", () => {
      const isMuted = audio.toggleMute();
      sfxBtn.textContent = isMuted ? "SFX: OFF" : "SFX: ON";
    });
  }

  // Theme / Mood manual pills + interactive spec click micro-audio
  document.querySelectorAll(".mood-pill").forEach((pill, idx) => {
    pill.addEventListener("click", () => {
      document.querySelectorAll(".mood-pill").forEach((el) => el.classList.remove("active"));
      pill.classList.add("active");
      const th = themes[idx];
      if (th) {
        applyTheme(th);
        sceneApi?.setAccentColor(th.accent);
        audio.whoosh();
      }
    });
  });

  document.querySelectorAll(".spec-chip").forEach((chip) => {
    chip.addEventListener("click", () => audio.tick());
  });

  // Concierge FAB Drawer
  const fabBtn = document.getElementById("ask-bunny-trigger");
  const drawer = document.getElementById("fab-concierge-drawer");
  if (fabBtn && drawer) {
    fabBtn.addEventListener("click", () => {
      const open = drawer.classList.toggle("open");
      fabBtn.setAttribute("aria-expanded", open ? "true" : "false");
      audio.chime();
    });
  }

  // Sync Lenis + GSAP ScrollTrigger (Windrose scroll-morphing stage)
  const gsapObj = window.gsap;
  const stObj = window.ScrollTrigger;
  const LenisCls = window.Lenis;
  if (gsapObj && stObj) {
    gsapObj.registerPlugin(stObj);
    stObj.config({ ignoreMobileResize: true });

    let lenis = null;
    if (LenisCls) {
      lenis = new LenisCls({ duration: 1.05, smoothWheel: true });
      lenis.on("scroll", stObj.update);
      gsapObj.ticker.add((t) => lenis.raf(t * 1000));
      gsapObj.ticker.lagSmoothing(0);
    }

    const kineticWord = document.getElementById("kinetic-bg-word");
    const chapterWords = (config.chapters || []).map((c) => c.bg_word || config.brand_name);

    stObj.create({
      trigger: document.body,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.6,
      onUpdate(self) {
        const p = self.progress || 0;
        sceneApi?.setScrollProgress(p);
        if (themes.length >= 2) {
          const idx = Math.min(themes.length - 1, Math.floor(p * themes.length));
          applyTheme(themes[idx]);
          sceneApi?.setAccentColor(themes[idx].accent);
          if (kineticWord && chapterWords[idx]) {
            kineticWord.textContent = chapterWords[idx];
            kineticWord.style.transform = `translate(calc(-50% + ${(p - 0.5) * -90}px), -50%)`;
          }
        }
      }
    });
  }
}

if (document.readyState === "loading") {
  window.addEventListener("DOMContentLoaded", bootCustomStudio);
} else {
  bootCustomStudio();
}
