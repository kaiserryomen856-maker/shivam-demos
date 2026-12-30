// 0 KB Procedural Web Audio Micro-Sound Synthesizer (lazily unlocked on first pointerdown)
export function createAudioEngine() {
  let ctx = null;
  let muted = false;

  const ensureContext = () => {
    if (muted) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  };

  window.addEventListener("pointerdown", ensureContext, { once: true, passive: true });

  const tone = (freqStart, freqEnd, duration, type = "sine", gainPeak = 0.045) => {
    if (muted) return;
    const ac = ensureContext();
    if (!ac) return;
    try {
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch (_) {
      // Ignore autoplay lock errors cleanly
    }
  };

  return {
    tick() { tone(520, 260, 0.055, "triangle", 0.04); },
    whoosh() { tone(190, 420, 0.16, "sine", 0.035); },
    chime() {
      tone(660, 880, 0.16, "sine", 0.045);
      setTimeout(() => tone(990, 1320, 0.18, "sine", 0.03), 70);
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    }
  };
}
