"use client";

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === "suspended") {
    void sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

/**
 * Synthesizes a realistic physical paper-flip sound using filtered white noise
 * + a subtle page-settle tap so page turns work offline with zero MP3 latency.
 */
export function playPageFlipSound(direction: "next" | "prev" = "next"): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const duration = 0.16;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i += 1) {
      const t = i / bufferSize;
      // Soft attack -> crisp paper middle rustle -> clean tail decay
      const env = Math.sin(Math.PI * t) * Math.pow(1 - t, 0.55);
      data[i] = (Math.random() * 2 - 1) * env * 0.42;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.setValueAtTime(1.4, now);
    if (direction === "next") {
      filter.frequency.setValueAtTime(950, now);
      filter.frequency.exponentialRampToValueAtTime(2500, now + 0.08);
      filter.frequency.exponentialRampToValueAtTime(650, now + duration);
    } else {
      filter.frequency.setValueAtTime(2100, now);
      filter.frequency.exponentialRampToValueAtTime(850, now + duration);
    }

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.045);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + duration);

    // Subtle soft paper-settle thump near end of flip
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(145, now + 0.1);
    osc.frequency.exponentialRampToValueAtTime(70, now + 0.17);
    oscGain.gain.setValueAtTime(0.001, now + 0.1);
    oscGain.gain.linearRampToValueAtTime(0.055, now + 0.115);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.175);
    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now + 0.1);
    osc.stop(now + 0.18);
  } catch {
    // Ignore autoplay / browser Web Audio locks gracefully
  }
}

/**
 * Gentle UI pop when sliding open the bottom-sheet tools drawer.
 */
export function playDrawerOpenSound(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.07);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  } catch {}
}
