/**
 * Tiny self-contained Christmas bell melody.
 *
 * It never autoplays — it just makes the explicit music toggle meaningful
 * without shipping an audio asset. A soft, slow Web-Audio bell arrangement
 * of the public-domain "Jingle Bells" chorus.
 */

const N = {
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
} as const;

/** [frequency (null = rest), length in beats] */
const MELODY: Array<[number | null, number]> = [
  [N.E5, 1],
  [N.E5, 1],
  [N.E5, 2],
  [N.E5, 1],
  [N.E5, 1],
  [N.E5, 2],
  [N.E5, 1],
  [N.G5, 1],
  [N.C5, 1],
  [N.D5, 1],
  [N.E5, 4],
  [N.F5, 1],
  [N.F5, 1],
  [N.F5, 1],
  [N.F5, 1],
  [N.F5, 1],
  [N.E5, 1],
  [N.E5, 1],
  [N.E5, 1],
  [N.E5, 1],
  [N.E5, 1],
  [N.D5, 1],
  [N.D5, 1],
  [N.E5, 1],
  [N.D5, 2],
  [N.G5, 2],
];

const BPM = 92;

export class ChristmasMusic {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private running = false;

  get playing(): boolean {
    return this.running;
  }

  async toggle(): Promise<boolean> {
    if (this.running) {
      this.stop();
      return false;
    }
    await this.start();
    return true;
  }

  async start(): Promise<void> {
    if (this.running || typeof window === 'undefined') return;
    const Ctor: typeof AudioContext | undefined =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) throw new Error('Web Audio not supported');

    const ctx = new Ctor();
    await ctx.resume();

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 1.4);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 2400;

    master.connect(lowpass);
    lowpass.connect(ctx.destination);

    this.ctx = ctx;
    this.master = master;
    this.running = true;
    this.scheduleLoop();
  }

  stop(): void {
    this.running = false;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    const ctx = this.ctx;
    const master = this.master;
    this.master = null;
    this.ctx = null;
    if (!ctx || !master) return;

    try {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
      master.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
    } catch {
      /* ignore */
    }
    setTimeout(() => {
      void ctx.close().catch(() => undefined);
    }, 600);
  }

  private scheduleLoop(): void {
    const ctx = this.ctx;
    if (!ctx || !this.running) return;

    const beat = 60 / BPM;
    let at = ctx.currentTime + 0.25;
    let total = 0;

    for (const [frequency, beats] of MELODY) {
      const length = beats * beat;
      if (frequency) this.bell(frequency, at, length);
      at += length;
      total += length;
    }

    const waitMs = Math.max(250, (total - 0.25) * 1000);
    this.timer = setTimeout(() => this.scheduleLoop(), waitMs);
  }

  private bell(frequency: number, at: number, noteLength: number): void {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;

    const decay = Math.max(0.5, noteLength * 1.35);
    const gain = ctx.createGain();
    gain.connect(master);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.linearRampToValueAtTime(0.55, at + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, at + decay);

    const fundamental = ctx.createOscillator();
    fundamental.type = 'sine';
    fundamental.frequency.value = frequency;

    const shimmer = ctx.createOscillator();
    shimmer.type = 'triangle';
    shimmer.frequency.value = frequency * 2.005;

    const shimmerGain = ctx.createGain();
    shimmerGain.gain.value = 0.14;

    fundamental.connect(gain);
    shimmer.connect(shimmerGain);
    shimmerGain.connect(gain);

    const end = at + decay + 0.1;
    fundamental.start(at);
    shimmer.start(at);
    fundamental.stop(end);
    shimmer.stop(end);
  }
}
