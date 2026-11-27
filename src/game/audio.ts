class SoundController {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private isMusicEnabled: boolean = true;
  private userHasInteracted: boolean = false;

  // Ambient soundscape nodes
  private waterNoiseNode: AudioBufferSourceNode | null = null;
  private waterGainNode: GainNode | null = null;
  private waterFilterNode: BiquadFilterNode | null = null;
  private isAmbienceRunning: boolean = false;

  // Generative music timer
  private musicIntervalId: number | null = null;

  constructor() {
    try {
      const savedMute = localStorage.getItem('viper_sound_muted');
      if (savedMute !== null) {
        this.isMuted = savedMute === 'true';
      }
      const savedMusic = localStorage.getItem('viper_music_enabled');
      if (savedMusic !== null) {
        this.isMusicEnabled = savedMusic === 'true';
      }
    } catch {
      // ignore
    }

    if (typeof window !== 'undefined') {
      const markInteracted = () => {
        this.userHasInteracted = true;
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        if (this.isMusicEnabled && !this.isMuted) {
          this.startWaterAmbienceAndMusic();
        }
        window.removeEventListener('pointerdown', markInteracted);
        window.removeEventListener('keydown', markInteracted);
      };
      window.addEventListener('pointerdown', markInteracted);
      window.addEventListener('keydown', markInteracted);
    }
  }

  private initCtx(): boolean {
    if (this.isMuted) return false;
    if (!this.userHasInteracted) return false;

    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }

    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    return !!this.ctx;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    try {
      localStorage.setItem('viper_sound_muted', String(this.isMuted));
    } catch {
      // ignore
    }

    if (this.isMuted) {
      this.stopWaterAmbienceAndMusic();
    } else if (this.isMusicEnabled) {
      this.startWaterAmbienceAndMusic();
    }

    return this.isMuted;
  }

  public getMusicEnabled(): boolean {
    return this.isMusicEnabled;
  }

  public toggleMusic(): boolean {
    this.isMusicEnabled = !this.isMusicEnabled;
    try {
      localStorage.setItem('viper_music_enabled', String(this.isMusicEnabled));
    } catch {
      // ignore
    }

    if (this.isMusicEnabled && !this.isMuted) {
      this.startWaterAmbienceAndMusic();
    } else {
      this.stopWaterAmbienceAndMusic();
    }

    return this.isMusicEnabled;
  }

  /**
   * Starts ambient flowing pond water and gentle generative lotus water chimes.
   */
  public startWaterAmbienceAndMusic() {
    if (!this.initCtx() || !this.ctx || this.isMuted || !this.isMusicEnabled) return;
    if (this.isAmbienceRunning) return;

    try {
      // 1. Generate gentle water ripple noise loop (3 seconds buffer looped)
      const sampleRate = this.ctx.sampleRate;
      const bufferSize = sampleRate * 3;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, sampleRate);
      const output = noiseBuffer.getChannelData(0);

      // Brownian / filtered pink noise for soft water stream sound
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.02 * white) / 1.02;
        output[i] = lastOut * 3.5;
      }

      this.waterNoiseNode = this.ctx.createBufferSource();
      this.waterNoiseNode.buffer = noiseBuffer;
      this.waterNoiseNode.loop = true;

      // Resonant bandpass filter tuned to water stream frequency
      this.waterFilterNode = this.ctx.createBiquadFilter();
      this.waterFilterNode.type = 'bandpass';
      this.waterFilterNode.frequency.setValueAtTime(450, this.ctx.currentTime);
      this.waterFilterNode.Q.setValueAtTime(1.8, this.ctx.currentTime);

      this.waterGainNode = this.ctx.createGain();
      this.waterGainNode.gain.setValueAtTime(0.04, this.ctx.currentTime);

      this.waterNoiseNode.connect(this.waterFilterNode);
      this.waterFilterNode.connect(this.waterGainNode);
      this.waterGainNode.connect(this.ctx.destination);

      this.waterNoiseNode.start();
      this.isAmbienceRunning = true;

      // 2. Start generative water droplet melody
      this.startGenerativeWaterMelody();
    } catch {
      // ignore
    }
  }

  public stopWaterAmbienceAndMusic() {
    if (this.waterNoiseNode) {
      try {
        this.waterNoiseNode.stop();
        this.waterNoiseNode.disconnect();
      } catch {
        // ignore
      }
      this.waterNoiseNode = null;
    }
    this.isAmbienceRunning = false;

    if (this.musicIntervalId !== null) {
      clearInterval(this.musicIntervalId);
      this.musicIntervalId = null;
    }
  }

  /**
   * Generative ambient water chimes playing peaceful pentatonic notes like water drops in a lotus pond.
   */
  private startGenerativeWaterMelody() {
    if (this.musicIntervalId !== null) {
      clearInterval(this.musicIntervalId);
    }

    // Pentatonic frequencies (G3, C4, D4, E4, G4, A4, C5, D5, E5, G5)
    const scale = [196.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99];

    this.musicIntervalId = window.setInterval(() => {
      if (!this.ctx || this.isMuted || !this.isMusicEnabled || this.ctx.state === 'suspended') return;

      // Play 1 or 2 soft droplet notes with slight delay
      const noteCount = Math.random() > 0.6 ? 2 : 1;
      for (let n = 0; n < noteCount; n++) {
        const delay = n * 0.22;
        const noteFreq = scale[Math.floor(Math.random() * scale.length)];
        this.playWaterDropletChime(noteFreq, delay);
      }
    }, 1800);
  }

  private playWaterDropletChime(freq: number, delaySec: number = 0) {
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime + delaySec;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      // Subtle pitch drop like a water drop forming
      osc.frequency.setValueAtTime(freq * 1.05, t);
      osc.frequency.exponentialRampToValueAtTime(freq, t + 0.08);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.045, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(t);
      osc.stop(t + 1.25);
    } catch {
      // ignore
    }
  }

  /**
   * Snake Swimming Water Sound:
   * Crisp, fluid water ripples sound played as the snake slithers across the pond.
   */
  public playWaterSplash() {
    if (!this.initCtx() || !this.ctx || this.isMuted) return;

    try {
      const now = this.ctx.currentTime;

      // 1. Sloshing noise burst
      const bufferSize = this.ctx.sampleRate * 0.12;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(950, now);
      filter.frequency.exponentialRampToValueAtTime(220, now + 0.1);

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.06, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(this.ctx.destination);

      noise.start(now);
      noise.stop(now + 0.12);

      // 2. Liquid bubble chirp
      const bubble = this.ctx.createOscillator();
      const bubbleGain = this.ctx.createGain();
      bubble.type = 'sine';
      const baseFreq = 240 + Math.random() * 80;
      bubble.frequency.setValueAtTime(baseFreq, now);
      bubble.frequency.exponentialRampToValueAtTime(baseFreq * 1.6, now + 0.06);
      bubble.frequency.exponentialRampToValueAtTime(baseFreq * 0.9, now + 0.1);

      bubbleGain.gain.setValueAtTime(0.03, now);
      bubbleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

      bubble.connect(bubbleGain);
      bubbleGain.connect(this.ctx.destination);

      bubble.start(now);
      bubble.stop(now + 0.11);
    } catch {
      // ignore
    }
  }

  /**
   * Realistic Frog Ribbit / Croak:
   * Multi-formant throat resonance with rapid guttural amplitude modulation.
   */
  public playFrogCroak(pitchMultiplier: number = 1.0) {
    if (!this.initCtx() || !this.ctx || this.isMuted) return;

    try {
      const now = this.ctx.currentTime;
      const duration = 0.22;

      // Throat formant oscillator
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      // Guttural AM tremolo (amplitude modulation at ~38Hz)
      const tremolo = this.ctx.createOscillator();
      const tremoloGain = this.ctx.createGain();

      tremolo.type = 'sawtooth';
      tremolo.frequency.setValueAtTime(36, now);

      tremoloGain.gain.setValueAtTime(0.4, now);
      tremolo.connect(tremoloGain.gain);

      // Characteristic low-mid throat croak with slight upward scoop
      const baseFreq = (280 + Math.random() * 40) * pitchMultiplier;
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.linearRampToValueAtTime(baseFreq * 1.25, now + 0.09);
      osc.frequency.linearRampToValueAtTime(baseFreq * 0.95, now + duration);

      // Bandpass formant filter for resonant frog throat sack
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(750 * pitchMultiplier, now);
      filter.Q.setValueAtTime(4.0, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      tremolo.start(now);
      osc.stop(now + duration + 0.02);
      tremolo.stop(now + duration + 0.02);
    } catch {
      // ignore
    }
  }

  /**
   * Hop sound: uses frog croak with water splash
   */
  public playHop() {
    this.playFrogCroak(0.9 + Math.random() * 0.25);
    this.playWaterSplash();
  }

  /**
   * Cute gentle quack sound for Level 2 ducklings
   */
  public playQuack() {
    if (!this.initCtx() || !this.ctx || this.isMuted) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(230, now + 0.12);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    } catch {
      // ignore
    }
  }

  /**
   * Cute high-pitched chirp/peep for Level 3 baby chicks
   */
  public playChirp() {
    if (!this.initCtx() || !this.ctx || this.isMuted) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1400, now);
      osc.frequency.exponentialRampToValueAtTime(2100, now + 0.04);
      osc.frequency.exponentialRampToValueAtTime(1600, now + 0.09);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
    } catch {
      // ignore
    }
  }

  /**
   * High-pitched playful squeak and scurrying scamper for Level 4 White Mice
   */
  public playSqueak() {
    if (!this.initCtx() || !this.ctx || this.isMuted) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      // Dual-frequency chirpy rodent squeak: 2100Hz rising to 2700Hz then soft drop
      osc.frequency.setValueAtTime(2100, now);
      osc.frequency.exponentialRampToValueAtTime(2700, now + 0.035);
      osc.frequency.exponentialRampToValueAtTime(1900, now + 0.08);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.045, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.09);
    } catch {
      // ignore
    }
  }

  /**
   * Quick scurrying rustle sound for Level 4 lizards / rodents
   */
  public playScuttle() {
    if (!this.initCtx() || !this.ctx || this.isMuted) return;
    try {
      const now = this.ctx.currentTime;
      const bufferSize = this.ctx.sampleRate * 0.09;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1800, now);
      filter.Q.setValueAtTime(2.5, now);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      noise.start(now);
      noise.stop(now + 0.09);
    } catch {
      // ignore
    }
  }

  /**
   * Realistic Snake Hiss sound for Pink Hissing Snake event
   */
  public playHiss() {
    if (!this.initCtx() || !this.ctx || this.isMuted) return;
    try {
      const now = this.ctx.currentTime;
      const duration = 0.55;
      const bufferSize = Math.floor(this.ctx.sampleRate * duration);
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(4200, now);
      filter.frequency.linearRampToValueAtTime(3600, now + duration);
      filter.Q.setValueAtTime(4.2, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.06);
      gain.gain.linearRampToValueAtTime(0.09, now + 0.35);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      noise.start(now);
      noise.stop(now + duration + 0.05);
    } catch {
      // ignore
    }
  }

  /**
   * Strawberry Speed Boost Power-Up Chime
   */
  public playPowerUp() {
    if (!this.initCtx() || !this.ctx || this.isMuted) return;
    try {
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        const t = now + idx * 0.06;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.12, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        osc.start(t);
        osc.stop(t + 0.2);
      });
    } catch {
      // ignore
    }
  }

  /**
   * Tortoise plodding step (low earthy tap/thud)
   */
  public playPlod() {
    if (!this.initCtx() || !this.ctx || this.isMuted) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(130, now);
      osc.frequency.exponentialRampToValueAtTime(50, now + 0.1);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.13);
    } catch {
      // ignore
    }
  }

  public playChomp() {
    if (!this.initCtx() || !this.ctx || this.isMuted) return;

    try {
      const now = this.ctx.currentTime;

      // 1. Crunch transient
      const osc1 = this.ctx.createOscillator();
      const gain1 = this.ctx.createGain();
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(420, now);
      osc1.frequency.exponentialRampToValueAtTime(80, now + 0.08);
      gain1.gain.setValueAtTime(0.18, now);
      gain1.gain.exponentialRampToValueAtTime(0.01, now + 0.09);
      osc1.connect(gain1);
      gain1.connect(this.ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.1);

      // 2. Bright reward chime (+10 points!)
      const osc2 = this.ctx.createOscillator();
      const gain2 = this.ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(784, now + 0.05); // G5
      osc2.frequency.setValueAtTime(1046.5, now + 0.12); // C6
      gain2.gain.setValueAtTime(0.16, now + 0.05);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc2.connect(gain2);
      gain2.connect(this.ctx.destination);
      osc2.start(now + 0.05);
      osc2.stop(now + 0.36);
    } catch {
      // ignore
    }
  }

  public playWaveAlert() {
    if (!this.initCtx() || !this.ctx || this.isMuted) return;

    try {
      const now = this.ctx.currentTime;
      // Chorus of frog croaks welcoming new frogs
      this.playFrogCroak(0.8);
      setTimeout(() => this.playFrogCroak(1.15), 100);
      setTimeout(() => this.playFrogCroak(1.35), 220);

      const notes = [349.23, 440, 523.25, 698.46];
      notes.forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        const t = now + idx * 0.07;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.09, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        osc.start(t);
        osc.stop(t + 0.2);
      });
    } catch {
      // ignore
    }
  }

  public playVictory() {
    if (!this.initCtx() || !this.ctx || this.isMuted) return;

    try {
      const now = this.ctx.currentTime;
      const melody = [
        { f: 523.25, d: 0.12 },
        { f: 659.25, d: 0.12 },
        { f: 783.99, d: 0.12 },
        { f: 1046.5, d: 0.35 },
      ];

      let elapsed = 0;
      melody.forEach(({ f, d }) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        const t = now + elapsed;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.18, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + d);
        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        osc.start(t);
        osc.stop(t + d + 0.05);
        elapsed += d * 0.85;
      });
    } catch {
      // ignore
    }
  }

  public playDefeat() {
    if (!this.initCtx() || !this.ctx || this.isMuted) return;

    try {
      const now = this.ctx.currentTime;
      const notes = [440, 392, 349.23, 293.66];
      notes.forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        const t = now + idx * 0.15;
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.1, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        osc.start(t);
        osc.stop(t + 0.28);
      });
    } catch {
      // ignore
    }
  }

  public playClick() {
    if (!this.initCtx() || !this.ctx || this.isMuted) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, now);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.06);
    } catch {
      // ignore
    }
  }
}

export const soundManager = new SoundController();
