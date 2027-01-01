// Web Audio API synthesizer for Morse telegraph tones & gentle UI sound effects

class SoundEngine {
  private ctx: AudioContext | null = null;
  private activeTimers: number[] = [];
  private activeOscillators: OscillatorNode[] = [];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public stopAll(): void {
    this.activeTimers.forEach((id) => window.clearTimeout(id));
    this.activeTimers = [];
    this.activeOscillators.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // already stopped
      }
    });
    this.activeOscillators = [];
  }

  public playTone(
    durationMs: number,
    frequency = 700,
    enabled = true,
    type: OscillatorType = 'sine',
    volume = 0.22
  ): void {
    if (!enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const dur = durationMs / 1000;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.008);
    gain.gain.setValueAtTime(volume, Math.max(now + 0.01, now + dur - 0.012));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.01);

    this.activeOscillators.push(osc);
    osc.onended = () => {
      this.activeOscillators = this.activeOscillators.filter((o) => o !== osc);
    };
  }

  public playMorseSymbolSequence(
    code: string,
    unitMs: number,
    frequency: number,
    enabled: boolean,
    onStep?: (index: number, isOn: boolean) => void,
    onComplete?: () => void
  ): void {
    this.stopAll();
    let elapsed = 0;

    for (let i = 0; i < code.length; i++) {
      const ch = code[i];
      if (ch === '.' || ch === '-') {
        const dur = ch === '.' ? unitMs : unitMs * 3;
        const startIdx = i;
        this.activeTimers.push(
          window.setTimeout(() => {
            onStep?.(startIdx, true);
            this.playTone(dur, frequency, enabled, 'sine', 0.22);
          }, elapsed)
        );
        elapsed += dur;
        this.activeTimers.push(
          window.setTimeout(() => {
            onStep?.(startIdx, false);
          }, elapsed)
        );
        elapsed += unitMs; // intra-char gap
      } else if (ch === ' ') {
        elapsed += unitMs * 2;
      } else if (ch === '/') {
        elapsed += unitMs * 4;
      }
    }

    this.activeTimers.push(
      window.setTimeout(() => {
        onStep?.(-1, false);
        onComplete?.();
      }, elapsed + 60)
    );
  }

  public playCorrect(enabled: boolean): void {
    if (!enabled) return;
    this.playTone(110, 523.25, true, 'triangle', 0.16);
    this.activeTimers.push(
      window.setTimeout(() => this.playTone(120, 659.25, true, 'triangle', 0.16), 95),
      window.setTimeout(() => this.playTone(220, 783.99, true, 'triangle', 0.18), 195)
    );
  }

  public playWrong(enabled: boolean): void {
    if (!enabled) return;
    this.playTone(140, 260, true, 'sawtooth', 0.08);
    this.activeTimers.push(
      window.setTimeout(() => this.playTone(180, 210, true, 'sawtooth', 0.07), 120)
    );
  }

  public playStamp(enabled: boolean): void {
    if (!enabled) return;
    this.playTone(90, 180, true, 'triangle', 0.2);
    this.activeTimers.push(
      window.setTimeout(() => this.playTone(160, 587.33, true, 'sine', 0.15), 80),
      window.setTimeout(() => this.playTone(260, 880, true, 'sine', 0.14), 190)
    );
  }
}

export const soundEngine = new SoundEngine();
