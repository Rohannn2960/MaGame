/**
 * Lightweight Web Audio 8-bit chiptune sound effects manager.
 * Requires zero external audio files and automatically unlocks on first user gesture.
 */
window.SoundFX = (function () {
  let ctx = null;
  let muted = false;
  let activeClip = null;
  let unlocked = false;
  const clipCache = {};

  function stopClip() {
    if (activeClip) {
      try {
        activeClip.pause();
        activeClip.currentTime = 0;
      } catch (_) {}
      activeClip = null;
    }
  }

  function unlockAudio() {
    if (unlocked && ctx && ctx.state === "running") return;
    if (!muted) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        if (!ctx) ctx = new AudioCtx();
        if (ctx.state === "suspended") {
          ctx.resume().catch(() => {});
        }
        // Tiny silent buffer unlocks iOS Safari Web Audio reliably
        try {
          const buf = ctx.createBuffer(1, 1, 22050);
          const src = ctx.createBufferSource();
          src.buffer = buf;
          src.connect(ctx.destination);
          src.start(0);
        } catch (_) {}
      }
    }
    unlocked = true;
  }

  // Auto-unlock on first user gesture (Android & iOS compatible)
  if (typeof window !== "undefined") {
    const onFirstGesture = () => {
      unlockAudio();
      window.removeEventListener("touchstart", onFirstGesture);
      window.removeEventListener("pointerdown", onFirstGesture);
      window.removeEventListener("keydown", onFirstGesture);
    };
    window.addEventListener("touchstart", onFirstGesture, { passive: true });
    window.addEventListener("pointerdown", onFirstGesture, { passive: true });
    window.addEventListener("keydown", onFirstGesture, { passive: true });
  }

  function ensureCtx() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration, type = "square", volume = 0.06, delay = 0, slideTo = null) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  return {
    isMuted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      if (muted) stopClip();
      return muted;
    },
    isClipPlaying() {
      return Boolean(activeClip && !activeClip.paused && !activeClip.ended);
    },
    stopClip,
    playDanceClip(src, fallbackStyle = "saami", volume = 0.65) {
      stopClip();
      if (muted) return;
      try {
        let audio = clipCache[src];
        if (!audio) {
          audio = new Audio(src);
          audio.preload = "auto";
          clipCache[src] = audio;
        }
        audio.loop = true;
        audio.volume = volume;
        audio.currentTime = 0;
        activeClip = audio;
        const p = audio.play();
        if (p && typeof p.catch === "function") {
          p.catch(() => {
            if (activeClip === audio) activeClip = null;
            this.danceBeat(fallbackStyle);
          });
        }
      } catch (_) {
        this.danceBeat(fallbackStyle);
      }
    },
    unlock() {
      unlockAudio();
      ensureCtx();
    },
    uiMove() {
      tone(520, 0.055, "square", 0.045, 0, 620);
    },
    uiSelect() {
      tone(440, 0.07, "square", 0.055, 0);
      tone(660, 0.09, "square", 0.055, 0.06);
      tone(880, 0.14, "triangle", 0.065, 0.12);
    },
    step() {
      tone(130 + Math.random() * 28, 0.035, "triangle", 0.025, 0, 88);
    },
    talkBlip(pitch = 300) {
      const jitter = (Math.random() - 0.5) * 40;
      tone(pitch + jitter, 0.04, "square", 0.03);
    },
    npcOpen(pitch = 300) {
      tone(pitch * 0.9, 0.06, "square", 0.045, 0);
      tone(pitch * 1.25, 0.09, "triangle", 0.05, 0.055);
    },
    danceBeat(style = "saami") {
      // Original short upbeat chiptune groove stings (no copyrighted melodies)
      if (style === "thillana") {
        const notes = [392, 494, 587, 494, 659];
        notes.forEach((f, i) => tone(f, 0.075, "triangle", 0.055, i * 0.08));
      } else {
        const notes = [330, 440, 523, 440, 587];
        notes.forEach((f, i) => tone(f, 0.07, "square", 0.045, i * 0.075));
      }
    },
    rhymeWiggle() {
      tone(392, 0.06, "square", 0.045, 0, 470);
      tone(523, 0.08, "triangle", 0.05, 0.08, 440);
      tone(587, 0.09, "square", 0.04, 0.16);
    },
    jokeRimshot() {
      tone(220, 0.055, "triangle", 0.05, 0, 140);
      tone(310, 0.055, "triangle", 0.05, 0.07, 190);
      tone(680, 0.12, "square", 0.032, 0.15, 520);
    },
    surprisePing() {
      tone(520, 0.06, "square", 0.048, 0, 740);
      tone(880, 0.12, "triangle", 0.055, 0.06);
    },
    bonk() {
      tone(190, 0.11, "sawtooth", 0.07, 0, 72);
      tone(120, 0.14, "square", 0.05, 0.05, 58);
    },
    mudSquish() {
      tone(110 + Math.random() * 25, 0.06, "triangle", 0.03, 0, 75);
    },
    respawn() {
      tone(260, 0.1, "square", 0.05, 0, 196);
      tone(330, 0.12, "triangle", 0.05, 0.12, 392);
    },
    star() {
      tone(587.33, 0.08, "square", 0.055, 0);
      tone(783.99, 0.08, "square", 0.055, 0.07);
      tone(1046.5, 0.18, "triangle", 0.07, 0.14);
    },
    exitFanfare() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
      const times = [0, 0.1, 0.2, 0.3, 0.48, 0.6];
      const durs = [0.09, 0.09, 0.09, 0.16, 0.1, 0.38];
      notes.forEach((n, i) => {
        tone(n, durs[i], i === notes.length - 1 ? "triangle" : "square", 0.065, times[i]);
      });
    }
  };
})();
