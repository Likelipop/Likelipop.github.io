/**
 * Sound FX and Ambient Music Engine for Echoes of Bloom
 * Uses Web Audio API synthesizer for zero-dependency, ultra-responsive retro audio.
 */

class GameAudioEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;
  private bgmGain: GainNode | null = null;
  private bgmInterval: ReturnType<typeof setInterval> | null = null;
  private isBgmPlaying: boolean = false;

  constructor() {
    // Lazy init AudioContext on first user interaction to satisfy browser autoplay policies
  }

  private initCtx(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtxClass) {
        this.ctx = new AudioCtxClass();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  public setMuted(mute: boolean) {
    this.muted = mute;
    if (this.bgmGain) {
      this.bgmGain.gain.setValueAtTime(mute ? 0 : 0.08, this.ctx?.currentTime || 0);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  /**
   * Footstep sound on grass/stone
   */
  public playStep() {
    if (this.muted) return;
    const ctx = this.initCtx();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(140 + Math.random() * 40, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.04);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.04);
    } catch {
      // Ignore
    }
  }

  /**
   * Seed planting sound (soft earth thud + chime)
   */
  public playPlant() {
    if (this.muted) return;
    const ctx = this.initCtx();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      // Low thud
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(80, now + 0.12);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);

      // High sparkle
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(659.25, now + 0.05); // E5
      osc2.frequency.exponentialRampToValueAtTime(880, now + 0.2); // A5
      gain2.gain.setValueAtTime(0.08, now + 0.05);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + 0.05);
      osc2.stop(now + 0.22);
    } catch {
      // Ignore
    }
  }

  /**
   * Success Affirmation sound: Magical sparkling arpeggio
   */
  public playAffirmationSuccess() {
    if (this.muted) return;
    const ctx = this.initCtx();
    if (!ctx) return;

    try {
      const notes = [523.25, 659.25, 783.99, 987.77, 1046.5]; // C5, E5, G5, B5, C6
      const now = ctx.currentTime;
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.07);
        gain.gain.setValueAtTime(0.1, now + idx * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.07);
        osc.stop(now + idx * 0.07 + 0.3);
      });
    } catch {
      // Ignore
    }
  }

  /**
   * Negative / Wither sound: Sad descending minor tones
   */
  public playAffirmationFail() {
    if (this.muted) return;
    const ctx = this.initCtx();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const notes = [349.23, 311.13, 277.18, 233.08]; // F4, Eb4, Db4, Bb3
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now + idx * 0.1);
        gain.gain.setValueAtTime(0.08, now + idx * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.1);
        osc.stop(now + idx * 0.1 + 0.25);
      });
    } catch {
      // Ignore
    }
  }

  /**
   * Plant Bloom Fanfare & Burst: Glorious rich harmonic chords
   */
  public playBloomFanfare() {
    if (this.muted) return;
    const ctx = this.initCtx();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const chords = [
        [261.63, 329.63, 392.00, 523.25], // C Major
        [329.63, 392.00, 493.88, 659.25], // E Minor
        [349.23, 440.00, 523.25, 698.46], // F Major
        [392.00, 493.88, 587.33, 783.99], // G Major
        [523.25, 659.25, 783.99, 1046.5]  // C Major High
      ];

      chords.forEach((chord, step) => {
        const startTime = now + step * 0.14;
        chord.forEach((freq) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, startTime);
          gain.gain.setValueAtTime(0.07, startTime);
          gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.4);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(startTime);
          osc.stop(startTime + 0.4);
        });
      });
    } catch {
      // Ignore
    }
  }

  /**
   * Poison Hurt tick sound
   */
  public playHurt() {
    if (this.muted) return;
    const ctx = this.initCtx();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(70, now + 0.08);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    } catch {
      // Ignore
    }
  }

  /**
   * Safe tile healing sound
   */
  public playHeal() {
    if (this.muted) return;
    const ctx = this.initCtx();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.2);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    } catch {
      // Ignore
    }
  }

  /**
   * Sparkling magical chime for jumping, dandelion flight, and holy floral purification
   */
  public playSparkle() {
    if (this.muted) return;
    const ctx = this.initCtx();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const notes = [659.25, 880.0, 1046.5, 1318.5]; // E5, A5, C6, E6
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.04);
        gain.gain.setValueAtTime(0.06, now + idx * 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.04 + 0.15);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.04);
        osc.stop(now + idx * 0.04 + 0.15);
      });
    } catch {
      // Ignore
    }
  }

  /**
   * Princess Faint / Game Over
   */
  public playFaint() {
    if (this.muted) return;
    const ctx = this.initCtx();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const notes = [293.66, 261.63, 220.0, 174.61, 130.81]; // D4, C4, A3, F3, C3
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now + idx * 0.16);
        gain.gain.setValueAtTime(0.08, now + idx * 0.16);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.16 + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.16);
        osc.stop(now + idx * 0.16 + 0.35);
      });
    } catch {
      // Ignore
    }
  }

  /**
   * Eerie Princess Dissolution / Decomposition sound:
   * Low rumbling pitch downward slide + sweeping purple noise dissolve + subtle soul emergence ping.
   */
  public playDissolve() {
    if (this.muted) return;
    const ctx = this.initCtx();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;

      // 1. Low rumbling pitch downward slide (detuned saw/triangle oscillators)
      const oscLow1 = ctx.createOscillator();
      const oscLow2 = ctx.createOscillator();
      const lowFilter = ctx.createBiquadFilter();
      const lowGain = ctx.createGain();

      lowFilter.type = 'lowpass';
      lowFilter.frequency.setValueAtTime(450, now);
      lowFilter.frequency.exponentialRampToValueAtTime(50, now + 1.4);
      lowFilter.Q.setValueAtTime(3.5, now);

      oscLow1.type = 'sawtooth';
      oscLow1.frequency.setValueAtTime(160, now);
      oscLow1.frequency.exponentialRampToValueAtTime(30, now + 1.4);

      oscLow2.type = 'triangle';
      oscLow2.frequency.setValueAtTime(110, now);
      oscLow2.frequency.exponentialRampToValueAtTime(25, now + 1.4);

      lowGain.gain.setValueAtTime(0.14, now);
      lowGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);

      oscLow1.connect(lowFilter);
      oscLow2.connect(lowFilter);
      lowFilter.connect(lowGain);
      lowGain.connect(ctx.destination);

      oscLow1.start(now);
      oscLow2.start(now);
      oscLow1.stop(now + 1.4);
      oscLow2.stop(now + 1.4);

      // 2. Sweeping purple noise dissolve (procedural bandpass-swept noise)
      const bufferSize = Math.floor(ctx.sampleRate * 1.4);
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * 0.75;
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;

      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.frequency.setValueAtTime(2800, now);
      noiseFilter.frequency.exponentialRampToValueAtTime(180, now + 1.35);
      noiseFilter.Q.setValueAtTime(2.8, now);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.01, now);
      noiseGain.gain.linearRampToValueAtTime(0.12, now + 0.15);
      noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);

      whiteNoise.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(ctx.destination);

      whiteNoise.start(now);
      whiteNoise.stop(now + 1.4);

      // 3. Eerie high discordance fading into soul condensation ping
      const oscGhost = ctx.createOscillator();
      const ghostGain = ctx.createGain();
      oscGhost.type = 'sine';
      oscGhost.frequency.setValueAtTime(880, now + 0.1);
      oscGhost.frequency.exponentialRampToValueAtTime(220, now + 0.8);
      ghostGain.gain.setValueAtTime(0.03, now + 0.1);
      ghostGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);
      oscGhost.connect(ghostGain);
      ghostGain.connect(ctx.destination);
      oscGhost.start(now + 0.1);
      oscGhost.stop(now + 0.8);

      // Soul orb emergence crystal ping (as orb condenses)
      const oscSoul = ctx.createOscillator();
      const soulGain = ctx.createGain();
      oscSoul.type = 'sine';
      oscSoul.frequency.setValueAtTime(659.25, now + 0.75); // E5
      oscSoul.frequency.exponentialRampToValueAtTime(1318.51, now + 1.4); // E6
      soulGain.gain.setValueAtTime(0.06, now + 0.75);
      soulGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
      oscSoul.connect(soulGain);
      soulGain.connect(ctx.destination);
      oscSoul.start(now + 0.75);
      oscSoul.stop(now + 1.4);
    } catch {
      // Ignore
    }
  }

  /**
   * Gentle celestial rebirth chime:
   * Warm resonant hum + ascending harmonic crystal chimes with shimmering overtones.
   */
  public playRevive() {
    if (this.muted) return;
    const ctx = this.initCtx();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;

      // 1. Warm resonant hum (lush pad chord: C4, G4, C5, E5)
      const humNotes = [261.63, 392.00, 523.25, 659.25];
      humNotes.forEach((freq) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(800, now);
        filter.frequency.linearRampToValueAtTime(1400, now + 0.5);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.045, now + 0.2);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + 1.8);
      });

      // 2. Ascending harmonic crystal chimes (pure crystalline notes with shimmering overtones)
      const chimes = [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98, 2093.00];
      chimes.forEach((freq, idx) => {
        const startTime = now + idx * 0.09;

        // Fundamental pure bell tone
        const oscFund = ctx.createOscillator();
        const gainFund = ctx.createGain();
        oscFund.type = 'sine';
        oscFund.frequency.setValueAtTime(freq, startTime);
        gainFund.gain.setValueAtTime(0.08, startTime);
        gainFund.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.65);
        oscFund.connect(gainFund);
        gainFund.connect(ctx.destination);
        oscFund.start(startTime);
        oscFund.stop(startTime + 0.65);

        // Crystalline sparkle overtone (higher harmonic shimmer)
        const oscSparkle = ctx.createOscillator();
        const gainSparkle = ctx.createGain();
        oscSparkle.type = 'sine';
        oscSparkle.frequency.setValueAtTime(freq * 2.76, startTime);
        gainSparkle.gain.setValueAtTime(0.03, startTime);
        gainSparkle.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.25);
        oscSparkle.connect(gainSparkle);
        gainSparkle.connect(ctx.destination);
        oscSparkle.start(startTime);
        oscSparkle.stop(startTime + 0.25);
      });

      // 3. Final high celestial shimmer glow
      const shimmerOsc1 = ctx.createOscillator();
      const shimmerOsc2 = ctx.createOscillator();
      const shimmerGain = ctx.createGain();

      shimmerOsc1.type = 'sine';
      shimmerOsc1.frequency.setValueAtTime(2093.00, now + 0.63); // C7
      shimmerOsc2.type = 'sine';
      shimmerOsc2.frequency.setValueAtTime(2099.00, now + 0.63); // subtle beating shimmer

      shimmerGain.gain.setValueAtTime(0.03, now + 0.63);
      shimmerGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.9);

      shimmerOsc1.connect(shimmerGain);
      shimmerOsc2.connect(shimmerGain);
      shimmerGain.connect(ctx.destination);

      shimmerOsc1.start(now + 0.63);
      shimmerOsc2.start(now + 0.63);
      shimmerOsc1.stop(now + 1.9);
      shimmerOsc2.stop(now + 1.9);
    } catch {
      // Ignore
    }
  }

  /**
   * Victory Win sound
   */
  public playWin() {
    if (this.muted) return;
    const ctx = this.initCtx();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.51];
      const durations = [0.12, 0.12, 0.12, 0.24, 0.12, 0.12, 0.5];
      let t = now;
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.12, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + durations[idx]);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + durations[idx]);
        t += durations[idx];
      });
    } catch {
      // Ignore
    }
  }

  /**
   * Dandelion Wind Gust: Gentle sweeping wind gust with sparkling chime flurries
   */
  public playDandelionWind() {
    if (this.muted) return;
    const ctx = this.initCtx();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      
      // 1. Procedural sweeping wind gust (bandpass-filtered white noise)
      const bufferSize = Math.floor(ctx.sampleRate * 1.3);
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * 0.55;
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(350, now);
      filter.frequency.exponentialRampToValueAtTime(1800, now + 0.45);
      filter.frequency.exponentialRampToValueAtTime(450, now + 1.25);
      filter.Q.setValueAtTime(2.2, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.09, now + 0.3);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);

      whiteNoise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      whiteNoise.start(now);
      whiteNoise.stop(now + 1.3);

      // 2. Sparkling crystalline chime flurries drifting on air currents
      const chimes = [1046.50, 1318.51, 1567.98, 2093.00, 2637.02]; // C6, E6, G6, C7, E7
      chimes.forEach((freq, idx) => {
        const startTime = now + 0.15 + idx * 0.08;
        const osc = ctx.createOscillator();
        const cGain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startTime);
        cGain.gain.setValueAtTime(0.04, startTime);
        cGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.45);
        osc.connect(cGain);
        cGain.connect(ctx.destination);
        osc.start(startTime);
        osc.stop(startTime + 0.45);
      });
    } catch {
      // Ignore
    }
  }

  /**
   * Ancient Oak Earthquake: Deep resonant bass rumble + grand sacred chime fanfare (3-tile purification)
   */
  public playOakEarthquake() {
    if (this.muted) return;
    const ctx = this.initCtx();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;

      // 1. Sub-bass tectonic rumble & earth shaking
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const rumbleGain = ctx.createGain();
      const rumbleFilter = ctx.createBiquadFilter();

      rumbleFilter.type = 'lowpass';
      rumbleFilter.frequency.setValueAtTime(160, now);
      rumbleFilter.frequency.exponentialRampToValueAtTime(35, now + 1.6);
      rumbleFilter.Q.setValueAtTime(4.0, now);

      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(55, now);
      osc1.frequency.exponentialRampToValueAtTime(22, now + 1.6);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(38, now);
      osc2.frequency.exponentialRampToValueAtTime(18, now + 1.6);

      rumbleGain.gain.setValueAtTime(0.18, now);
      rumbleGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);

      osc1.connect(rumbleFilter);
      osc2.connect(rumbleFilter);
      rumbleFilter.connect(rumbleGain);
      rumbleGain.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 1.6);
      osc2.stop(now + 1.6);

      // Low sub rumble noise texture
      const bufferSize = Math.floor(ctx.sampleRate * 1.5);
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * 0.7;
      }
      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = noiseBuffer;
      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = 'lowpass';
      noiseFilter.frequency.setValueAtTime(90, now);
      noiseFilter.frequency.exponentialRampToValueAtTime(30, now + 1.5);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.12, now);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);
      noiseSrc.connect(noiseFilter);
      noiseFilter.connect(nGain);
      nGain.connect(ctx.destination);
      noiseSrc.start(now);
      noiseSrc.stop(now + 1.5);

      // 2. Grand sacred chime fanfare (purifying 3-tile radius)
      const fanfareChords = [
        [146.83, 220.00, 293.66, 369.99], // D3, A3, D4, F#4
        [220.00, 293.66, 369.99, 440.00], // A3, D4, F#4, A4
        [293.66, 369.99, 440.00, 587.33], // D4, F#4, A4, D5
        [440.00, 587.33, 739.99, 880.00], // A4, D5, F#5, A5
      ];
      fanfareChords.forEach((chord, step) => {
        const stepTime = now + 0.12 + step * 0.14;
        chord.forEach((freq) => {
          const cOsc = ctx.createOscillator();
          const cGain = ctx.createGain();
          cOsc.type = 'triangle';
          cOsc.frequency.setValueAtTime(freq, stepTime);
          cGain.gain.setValueAtTime(0.06, stepTime);
          cGain.gain.exponentialRampToValueAtTime(0.0001, stepTime + 0.7);
          cOsc.connect(cGain);
          cGain.connect(ctx.destination);
          cOsc.start(stepTime);
          cOsc.stop(stepTime + 0.7);
        });
      });
    } catch {
      // Ignore
    }
  }

  /**
   * Giant Mode Transformation: Power-up ascending frequency sweep with booming footstep resonance
   */
  public playGiantTransform() {
    if (this.muted) return;
    const ctx = this.initCtx();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;

      // 1. Power-up ascending frequency sweep
      const sweepOsc = ctx.createOscillator();
      const sweepGain = ctx.createGain();
      const sweepFilter = ctx.createBiquadFilter();

      sweepFilter.type = 'bandpass';
      sweepFilter.frequency.setValueAtTime(100, now);
      sweepFilter.frequency.exponentialRampToValueAtTime(1400, now + 0.75);
      sweepFilter.Q.setValueAtTime(3.5, now);

      sweepOsc.type = 'sawtooth';
      sweepOsc.frequency.setValueAtTime(80, now);
      sweepOsc.frequency.exponentialRampToValueAtTime(650, now + 0.75);

      sweepGain.gain.setValueAtTime(0.01, now);
      sweepGain.gain.linearRampToValueAtTime(0.12, now + 0.5);
      sweepGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);

      sweepOsc.connect(sweepFilter);
      sweepFilter.connect(sweepGain);
      sweepGain.connect(ctx.destination);

      sweepOsc.start(now);
      sweepOsc.stop(now + 0.85);

      // Ascending crystalline power steps
      const powerNotes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50, 1318.51];
      powerNotes.forEach((freq, idx) => {
        const stepTime = now + idx * 0.07;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, stepTime);
        gain.gain.setValueAtTime(0.07, stepTime);
        gain.gain.exponentialRampToValueAtTime(0.001, stepTime + 0.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(stepTime);
        osc.stop(stepTime + 0.4);
      });

      // 2. Booming footstep impact resonance at apex
      const bassOsc = ctx.createOscillator();
      const bassGain = ctx.createGain();
      bassOsc.type = 'sine';
      bassOsc.frequency.setValueAtTime(120, now + 0.55);
      bassOsc.frequency.exponentialRampToValueAtTime(28, now + 1.5);
      bassGain.gain.setValueAtTime(0.2, now + 0.55);
      bassGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);
      bassOsc.connect(bassGain);
      bassGain.connect(ctx.destination);
      bassOsc.start(now + 0.55);
      bassOsc.stop(now + 1.5);
    } catch {
      // Ignore
    }
  }

  /**
   * Swamp Slosh: Wet squelching mud sound with bubble pops and gooey suction
   */
  public playSwampSlosh() {
    if (this.muted) return;
    const ctx = this.initCtx();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;

      // 1. Wet squelch burst (bandpass swept noise)
      const bufferSize = Math.floor(ctx.sampleRate * 0.35);
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * 0.6;
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;

      const squelchFilter = ctx.createBiquadFilter();
      squelchFilter.type = 'bandpass';
      squelchFilter.frequency.setValueAtTime(420, now);
      squelchFilter.frequency.exponentialRampToValueAtTime(1600, now + 0.1);
      squelchFilter.frequency.exponentialRampToValueAtTime(280, now + 0.3);
      squelchFilter.Q.setValueAtTime(3.8, now);

      const squelchGain = ctx.createGain();
      squelchGain.gain.setValueAtTime(0.12, now);
      squelchGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);

      whiteNoise.connect(squelchFilter);
      squelchFilter.connect(squelchGain);
      squelchGain.connect(ctx.destination);

      whiteNoise.start(now);
      whiteNoise.stop(now + 0.35);

      // 2. Muddy suction bubble pops (downward frequency bends)
      const bubbleTimes = [0.02, 0.09, 0.16];
      const startFreqs = [380, 520, 310];
      const endFreqs = [95, 120, 80];

      bubbleTimes.forEach((delay, idx) => {
        const t = now + delay;
        const bOsc = ctx.createOscillator();
        const bGain = ctx.createGain();
        bOsc.type = 'sine';
        bOsc.frequency.setValueAtTime(startFreqs[idx], t);
        bOsc.frequency.exponentialRampToValueAtTime(endFreqs[idx], t + 0.08);
        bGain.gain.setValueAtTime(0.09, t);
        bGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
        bOsc.connect(bGain);
        bGain.connect(ctx.destination);
        bOsc.start(t);
        bOsc.stop(t + 0.08);
      });
    } catch {
      // Ignore
    }
  }

  /**
   * Obstacle Vine Grab: Sinister whipping/coiling lash sound with thorny constricting friction
   */
  public playVineGrab() {
    if (this.muted) return;
    const ctx = this.initCtx();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;

      // 1. Fast whip/lash snap (bandpass noise sweep)
      const bufferSize = Math.floor(ctx.sampleRate * 0.28);
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * 0.7;
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;

      const snapFilter = ctx.createBiquadFilter();
      snapFilter.type = 'bandpass';
      snapFilter.frequency.setValueAtTime(2400, now);
      snapFilter.frequency.exponentialRampToValueAtTime(320, now + 0.12);
      snapFilter.Q.setValueAtTime(4.5, now);

      const snapGain = ctx.createGain();
      snapGain.gain.setValueAtTime(0.14, now);
      snapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

      whiteNoise.connect(snapFilter);
      snapFilter.connect(snapGain);
      snapGain.connect(ctx.destination);

      whiteNoise.start(now);
      whiteNoise.stop(now + 0.2);

      // 2. Sinister coiling tension & thorny crunch
      const coilOsc = ctx.createOscillator();
      const coilGain = ctx.createGain();
      const coilFilter = ctx.createBiquadFilter();

      coilFilter.type = 'lowpass';
      coilFilter.frequency.setValueAtTime(450, now);
      coilFilter.frequency.exponentialRampToValueAtTime(80, now + 0.35);

      coilOsc.type = 'sawtooth';
      coilOsc.frequency.setValueAtTime(240, now);
      coilOsc.frequency.exponentialRampToValueAtTime(55, now + 0.35);

      coilGain.gain.setValueAtTime(0.1, now);
      coilGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

      coilOsc.connect(coilFilter);
      coilFilter.connect(coilGain);
      coilGain.connect(ctx.destination);

      coilOsc.start(now);
      coilOsc.stop(now + 0.35);

      // 3. Staggered thorny friction clicks
      [0.05, 0.12, 0.20].forEach((dt) => {
        const click = ctx.createOscillator();
        const clkGain = ctx.createGain();
        click.type = 'triangle';
        click.frequency.setValueAtTime(620, now + dt);
        click.frequency.exponentialRampToValueAtTime(120, now + dt + 0.03);
        clkGain.gain.setValueAtTime(0.08, now + dt);
        clkGain.gain.exponentialRampToValueAtTime(0.0001, now + dt + 0.03);
        click.connect(clkGain);
        clkGain.connect(ctx.destination);
        click.start(now + dt);
        click.stop(now + dt + 0.03);
      });
    } catch {
      // Ignore
    }
  }

  /**
   * Monster Bat Swoosh: High pitched ultrasonic bat screech and rapid wing flapping
   */
  public playBatSwoosh() {
    if (this.muted) return;
    const ctx = this.initCtx();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;

      // 1. High-pitched ultrasonic bat screech / echolocation chirp
      const screech = ctx.createOscillator();
      const sGain = ctx.createGain();
      screech.type = 'sine';
      screech.frequency.setValueAtTime(4200, now);
      screech.frequency.exponentialRampToValueAtTime(2200, now + 0.08);
      screech.frequency.exponentialRampToValueAtTime(5400, now + 0.16);
      screech.frequency.exponentialRampToValueAtTime(1800, now + 0.22);
      
      sGain.gain.setValueAtTime(0.06, now);
      sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      screech.connect(sGain);
      sGain.connect(ctx.destination);
      screech.start(now);
      screech.stop(now + 0.24);

      // 2. Rapid rhythmic wing flap whooshes (3 wing beats)
      [0.0, 0.09, 0.18].forEach((offset) => {
        const flapOsc = ctx.createOscillator();
        const flapFilter = ctx.createBiquadFilter();
        const flapGain = ctx.createGain();

        flapFilter.type = 'lowpass';
        flapFilter.frequency.setValueAtTime(280, now + offset);
        flapFilter.frequency.exponentialRampToValueAtTime(70, now + offset + 0.08);

        flapOsc.type = 'sawtooth';
        flapOsc.frequency.setValueAtTime(180, now + offset);
        flapOsc.frequency.exponentialRampToValueAtTime(45, now + offset + 0.08);

        flapGain.gain.setValueAtTime(0.08, now + offset);
        flapGain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.08);

        flapOsc.connect(flapFilter);
        flapFilter.connect(flapGain);
        flapGain.connect(ctx.destination);

        flapOsc.start(now + offset);
        flapOsc.stop(now + offset + 0.08);
      });
    } catch {
      // Ignore
    }
  }

  /**
   * Prince Davi Holy Sword Slash: Crisp metallic blade whoosh + shimmering holy slice chime
   */
  public playPrinceSlash() {
    if (this.muted) return;
    const ctx = this.initCtx();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;

      // 1. Crisp sword whoosh (bandpass noise sweep)
      const bufferSize = Math.floor(ctx.sampleRate * 0.2);
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * 0.6;
      }
      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;

      const slashFilter = ctx.createBiquadFilter();
      slashFilter.type = 'bandpass';
      slashFilter.frequency.setValueAtTime(3200, now);
      slashFilter.frequency.exponentialRampToValueAtTime(450, now + 0.16);
      slashFilter.Q.setValueAtTime(4.2, now);

      const slashGain = ctx.createGain();
      slashGain.gain.setValueAtTime(0.14, now);
      slashGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

      whiteNoise.connect(slashFilter);
      slashFilter.connect(slashGain);
      slashGain.connect(ctx.destination);

      whiteNoise.start(now);
      whiteNoise.stop(now + 0.2);

      // 2. High steel ring & holy chime
      const ringNotes = [1760.00, 2637.02, 3520.00]; // A6, E7, A7
      ringNotes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.02);
        gain.gain.setValueAtTime(0.08, now + idx * 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.02 + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.02);
        osc.stop(now + idx * 0.02 + 0.25);
      });
    } catch {
      // Ignore
    }
  }

  /**
   * Prince Davi Kiss of Devotion: Tender romantic harp arpeggio + warm golden heart resonance
   */
  public playPrinceKiss() {
    if (this.muted) return;
    const ctx = this.initCtx();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;

      // 1. Warm romantic chord (F Major / C Major lush pad)
      const padNotes = [349.23, 440.00, 523.25, 659.25]; // F4, A4, C5, E5
      padNotes.forEach((freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.05, now + 0.15);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 1.2);
      });

      // 2. Romantic ascending celestial harp arpeggio
      const harpNotes = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98]; // C5, E5, G5, C6, E6, G6
      harpNotes.forEach((freq, idx) => {
        const t = now + idx * 0.08;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.09, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.55);
      });

      // 3. Heart pulse chime
      const heartOsc = ctx.createOscillator();
      const heartGain = ctx.createGain();
      heartOsc.type = 'sine';
      heartOsc.frequency.setValueAtTime(880, now + 0.2);
      heartOsc.frequency.exponentialRampToValueAtTime(1760, now + 0.5);
      heartGain.gain.setValueAtTime(0.06, now + 0.2);
      heartGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
      heartOsc.connect(heartGain);
      heartGain.connect(ctx.destination);
      heartOsc.start(now + 0.2);
      heartOsc.stop(now + 0.9);
    } catch {
      // Ignore
    }
  }

  /**
   * Prince Davi Tragic Sacrifice: Deeply emotional celestial departure arpeggio + fading starlight chime
   */
  public playPrinceSacrifice() {
    if (this.muted) return;
    const ctx = this.initCtx();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;

      // 1. Somber yet glorious ascending progression (A Minor -> C Major -> E Minor)
      const chords = [
        [220.00, 261.63, 329.63, 440.00], // A Minor
        [261.63, 329.63, 392.00, 523.25], // C Major
        [329.63, 392.00, 493.88, 659.25], // E Minor
        [523.25, 659.25, 783.99, 1046.50]  // C Major High (Ascension)
      ];

      chords.forEach((chord, step) => {
        const stepTime = now + step * 0.35;
        chord.forEach((freq) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, stepTime);
          gain.gain.setValueAtTime(0.07, stepTime);
          gain.gain.exponentialRampToValueAtTime(0.0001, stepTime + 1.2);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(stepTime);
          osc.stop(stepTime + 1.2);
        });
      });

      // 2. High starlight crystal bells drifting into eternity
      const starNotes = [1046.50, 1318.51, 1567.98, 2093.00, 2637.02];
      starNotes.forEach((freq, idx) => {
        const t = now + 0.8 + idx * 0.18;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.08, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.0);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 1.0);
      });
    } catch {
      // Ignore
    }
  }

  /**
   * Start Ambient Procedural Forest BGM
   */
  public startBGM() {
    if (this.isBgmPlaying) return;
    const ctx = this.initCtx();
    if (!ctx) return;

    this.isBgmPlaying = true;
    const scale = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25]; // C Major pentatonic & diatonic
    let step = 0;

    this.bgmInterval = setInterval(() => {
      if (this.muted || !this.isBgmPlaying) return;
      try {
        const now = ctx.currentTime;
        const note = scale[(step * 3) % scale.length];
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(note, now);
        gain.gain.setValueAtTime(0.02, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.8);

        // Low drone on 4th beat
        if (step % 4 === 0) {
          const drone = ctx.createOscillator();
          const dGain = ctx.createGain();
          drone.type = 'triangle';
          drone.frequency.setValueAtTime(130.81, now); // C3
          dGain.gain.setValueAtTime(0.03, now);
          dGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
          drone.connect(dGain);
          dGain.connect(ctx.destination);
          drone.start(now);
          drone.stop(now + 1.6);
        }
        step++;
      } catch {
        // Ignore
      }
    }, 450);
  }

  /**
   * Giant Waterfall Roar: Deep continuous resonant water plunge + sparkling spray mist
   */
  public playWaterfallRoar() {
    if (this.muted) return;
    const ctx = this.initCtx();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      // 1. Heavy water plunge rumble (lowpass noise)
      const bufferSize = Math.floor(ctx.sampleRate * 0.45);
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * 0.7;
      }
      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(320, now);
      filter.frequency.linearRampToValueAtTime(450, now + 0.2);
      filter.frequency.linearRampToValueAtTime(280, now + 0.45);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

      whiteNoise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      whiteNoise.start(now);
      whiteNoise.stop(now + 0.45);

      // 2. Shimmering high water spray chimes
      [523.25, 783.99, 1046.50].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const sGain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.05);
        sGain.gain.setValueAtTime(0.03, now + idx * 0.05);
        sGain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.05 + 0.2);
        osc.connect(sGain);
        sGain.connect(ctx.destination);
        osc.start(now + idx * 0.05);
        osc.stop(now + idx * 0.05 + 0.2);
      });
    } catch {
      // Ignore
    }
  }

  /**
   * Sơn Đoòng Cave Water Droplet Reverb: Crystal pure water drip with decaying echoes
   */
  public playCaveDripReverb() {
    if (this.muted) return;
    const ctx = this.initCtx();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const dripFreqs = [1760.00, 1318.51, 1046.50]; // Primary drip and echoes

      dripFreqs.forEach((freq, idx) => {
        const t = now + idx * 0.14;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq + 400, t);
        osc.frequency.exponentialRampToValueAtTime(freq, t + 0.04);

        const amp = 0.09 / (idx + 1);
        gain.gain.setValueAtTime(amp, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.25);
      });
    } catch {
      // Ignore
    }
  }

  /**
   * Raging River Rapids: Churning whitewater swoosh with bubbly rapid pops
   */
  public playRagingRiverAudio() {
    if (this.muted) return;
    const ctx = this.initCtx();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const bufferSize = Math.floor(ctx.sampleRate * 0.35);
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * 0.65;
      }
      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(650, now);
      filter.frequency.linearRampToValueAtTime(1400, now + 0.15);
      filter.frequency.linearRampToValueAtTime(500, now + 0.35);
      filter.Q.setValueAtTime(3.2, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.13, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

      whiteNoise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      whiteNoise.start(now);
      whiteNoise.stop(now + 0.35);
    } catch {
      // Ignore
    }
  }

  /**
   * Blizzard Mountain Wind: Eerie whistling winter wind gusts
   */
  public playBlizzardWind() {
    if (this.muted) return;
    const ctx = this.initCtx();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      // Whistling sinusoidal wind howl
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.linearRampToValueAtTime(680, now + 0.3);
      osc.frequency.linearRampToValueAtTime(290, now + 0.7);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.08, now + 0.25);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.75);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.75);
    } catch {
      // Ignore
    }
  }

  /**
   * Ancient Hearth Fire Warmth: Crackling wood fire snaps & warm hum
   */
  public playFireWarmth() {
    if (this.muted) return;
    const ctx = this.initCtx();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      // Warm chord
      [196.00, 246.94, 293.66, 392.00].forEach((freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.6);
      });
    } catch {
      // Ignore
    }
  }

  /**
   * Crystal Shield Ward: Pure resonant harmonic chime ping
   */
  public playCrystalShield() {
    if (this.muted) return;
    const ctx = this.initCtx();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      [1318.51, 1760.00, 2637.02].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.03);
        gain.gain.setValueAtTime(0.08, now + idx * 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.03 + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.03);
        osc.stop(now + idx * 0.03 + 0.35);
      });
    } catch {
      // Ignore
    }
  }

  public stopBGM() {
    this.isBgmPlaying = false;
    if (this.bgmInterval) {
      clearInterval(this.bgmInterval);
      this.bgmInterval = null;
    }
  }
}

export const gameAudio = new GameAudioEngine();

// Export standalone helper functions
export const playDissolve = () => gameAudio.playDissolve();
export const playRevive = () => gameAudio.playRevive();
export const playStep = () => gameAudio.playStep();
export const playPlant = () => gameAudio.playPlant();
export const playAffirmationSuccess = () => gameAudio.playAffirmationSuccess();
export const playAffirmationFail = () => gameAudio.playAffirmationFail();
export const playBloomFanfare = () => gameAudio.playBloomFanfare();
export const playHurt = () => gameAudio.playHurt();
export const playHeal = () => gameAudio.playHeal();
export const playFaint = () => gameAudio.playFaint();
export const playWin = () => gameAudio.playWin();
export const playDandelionWind = () => gameAudio.playDandelionWind();
export const playOakEarthquake = () => gameAudio.playOakEarthquake();
export const playGiantTransform = () => gameAudio.playGiantTransform();
export const playSwampSlosh = () => gameAudio.playSwampSlosh();
export const playVineGrab = () => gameAudio.playVineGrab();
export const playBatSwoosh = () => gameAudio.playBatSwoosh();
export const playPrinceSlash = () => gameAudio.playPrinceSlash();
export const playPrinceKiss = () => gameAudio.playPrinceKiss();
export const playPrinceSacrifice = () => gameAudio.playPrinceSacrifice();
export const playWaterfallRoar = () => gameAudio.playWaterfallRoar();
export const playCaveDripReverb = () => gameAudio.playCaveDripReverb();
export const playRagingRiverAudio = () => gameAudio.playRagingRiverAudio();
export const playBlizzardWind = () => gameAudio.playBlizzardWind();
export const playFireWarmth = () => gameAudio.playFireWarmth();
export const playCrystalShield = () => gameAudio.playCrystalShield();



