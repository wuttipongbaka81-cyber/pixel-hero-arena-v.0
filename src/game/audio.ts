// Pure Web Audio API 16-bit Chiptune Synthesizer (Zero external dependencies)

class ChiptuneAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'square',
    volume = 0.08,
    delay = 0
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, freq), now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playNoise(duration: number, volume = 0.08, delay = 0, highpass = 600) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const now = ctx.currentTime + delay;
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(highpass, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(now);
    source.stop(now + duration + 0.02);
  }

  playClick() {
    this.playTone(580, 760, 0.055, 'square', 0.05);
  }

  playEquip() {
    this.playTone(440, 660, 0.07, 'triangle', 0.09, 0);
    this.playTone(660, 880, 0.09, 'square', 0.06, 0.05);
  }

  playEnhance(success = true) {
    if (!success) return;
    this.playNoise(0.06, 0.09, 0, 1400);
    this.playTone(920, 1380, 0.12, 'triangle', 0.1, 0.02);
    this.playTone(1380, 1760, 0.16, 'square', 0.07, 0.1);
  }

  playSlash() {
    this.playNoise(0.11, 0.1, 0, 900);
    this.playTone(520, 170, 0.11, 'sawtooth', 0.07, 0);
  }

  playHit(isCrit = false) {
    this.playNoise(isCrit ? 0.18 : 0.11, isCrit ? 0.14 : 0.09, 0, 220);
    this.playTone(isCrit ? 220 : 160, 55, isCrit ? 0.2 : 0.12, 'square', isCrit ? 0.11 : 0.08, 0);
    if (isCrit) {
      this.playTone(880, 1320, 0.12, 'triangle', 0.08, 0.03);
    }
  }

  playMagicFire() {
    this.playNoise(0.28, 0.11, 0, 320);
    this.playTone(300, 110, 0.28, 'sawtooth', 0.08, 0);
    this.playTone(620, 280, 0.22, 'square', 0.05, 0.06);
  }

  playMagicWater() {
    this.playTone(520, 980, 0.15, 'triangle', 0.08, 0);
    this.playTone(980, 420, 0.22, 'sine', 0.08, 0.08);
    this.playNoise(0.18, 0.07, 0.05, 1600);
  }

  playMagicNature() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, n * 1.03, 0.11, 'triangle', 0.07, i * 0.045);
    });
  }

  playHeal() {
    const notes = [587.33, 739.99, 880, 1174.66];
    notes.forEach((n, i) => {
      this.playTone(n, n, 0.14, 'sine', 0.08, i * 0.06);
    });
  }

  playUltimateCutIn() {
    this.playTone(330, 660, 0.14, 'sawtooth', 0.08, 0);
    this.playTone(440, 880, 0.16, 'square', 0.07, 0.08);
    this.playTone(660, 1320, 0.22, 'triangle', 0.09, 0.15);
  }

  playGachaWhoosh() {
    this.playTone(220, 880, 0.35, 'sawtooth', 0.07, 0);
    this.playNoise(0.3, 0.06, 0.05, 1100);
  }

  playGachaReveal(rarity: 'R' | 'SR' | 'SSR') {
    if (rarity === 'SSR') {
      const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
      fanfare.forEach((f, idx) => {
        this.playTone(f, f, 0.18, 'square', 0.08, idx * 0.075);
      });
    } else if (rarity === 'SR') {
      const fanfare = [440, 554.37, 659.25, 880];
      fanfare.forEach((f, idx) => {
        this.playTone(f, f, 0.15, 'triangle', 0.09, idx * 0.07);
      });
    } else {
      this.playTone(440, 587, 0.14, 'triangle', 0.08, 0);
    }
  }

  playVictory() {
    const melody = [
      { f: 523.25, d: 0.12, t: 0 },
      { f: 659.25, d: 0.12, t: 0.12 },
      { f: 783.99, d: 0.12, t: 0.24 },
      { f: 1046.5, d: 0.35, t: 0.36 },
      { f: 783.99, d: 0.12, t: 0.56 },
      { f: 1046.5, d: 0.42, t: 0.7 },
    ];
    melody.forEach((m) => this.playTone(m.f, m.f, m.d, 'square', 0.075, m.t));
  }

  playDefeat() {
    const melody = [
      { f: 392, d: 0.18, t: 0 },
      { f: 349.23, d: 0.18, t: 0.18 },
      { f: 311.13, d: 0.2, t: 0.36 },
      { f: 261.63, d: 0.45, t: 0.56 },
    ];
    melody.forEach((m) => this.playTone(m.f, m.f * 0.96, m.d, 'triangle', 0.09, m.t));
  }
}

export const sfx = new ChiptuneAudioEngine();
