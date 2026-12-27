/**
 * Zero-Latency Web Audio API JoJo Sound Engine
 * Synthesizes authentic JoJo anime sound effects cleanly in the browser:
 *  - DIO 9s Time Stop: Sub-bass pitch-down WHOOSH + per-second hollow clock ticks + 7s Road Roller slam + Reverse Snap!
 *  - Jotaro 5s Time Stop: Crystalline stardust pitch-drop + per-second ticks + Reverse Snap!
 *  - Tarot 3D Card Spin Swoosh
 *  - Polaroid Camera Smash / Shutter Crack
 *  - Hamon Golden Electric Crackle
 *  - Caesar Bubble Pop ("Boop/Pop!")
 *  - Silver Chariot Metallic Rapier Slash
 *  - Vanilla Ice Cream Black-Hole Gravitational Rumble
 *  - Avdol Crossfire Flame Burst
 */

class JojoSoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  public setMuted(m: boolean) {
    this.muted = m;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private getCtx(): AudioContext | null {
    if (this.muted) return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  public getEffectsContext() {
    return this.getCtx();
  }

  /** Eagerly unlock Web Audio API on first user tap/click (critical for iOS Safari / mobile browsers) */
  public unlock() {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
    } catch {
      // ignore
    }
  }

  /** Iconic JOJO Time-Stop Pitch-Down Sub-Bass BWWWOOOMMM! */
  public playTimeStopEnter(mode: 'dio' | 'jotaro') {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Sub-bass exponential pitch-drop oscillator
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc2.type = 'sine';

    const startFreq = mode === 'dio' ? 240 : 320;
    const endFreq = mode === 'dio' ? 32 : 44;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + 1.15);
    osc2.frequency.setValueAtTime(startFreq * 0.5, now);
    osc2.frequency.exponentialRampToValueAtTime(endFreq * 0.65, now + 1.25);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(110, now + 1.2);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.36, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.35);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + 1.4);
    osc2.stop(now + 1.4);

    // 2. High metallic shimmer drop
    const shim = ctx.createOscillator();
    const sg = ctx.createGain();
    shim.type = 'triangle';
    shim.frequency.setValueAtTime(mode === 'dio' ? 780 : 1280, now);
    shim.frequency.exponentialRampToValueAtTime(90, now + 0.85);
    sg.gain.setValueAtTime(0.14, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
    shim.connect(sg);
    sg.connect(ctx.destination);
    shim.start(now);
    shim.stop(now + 0.95);
  }

  /** Crisp mechanical pocket-watch / Cairo clocktower second-hand TICK-TOCK (every 1s during Time Stop!) */
  public playTimeStopTick(sec: number, mode: 'dio' | 'jotaro') {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const isTick = sec % 2 === 1;
    const total = mode === 'dio' ? 9 : 5;
    const isUrgent = sec >= total - 1;

    // 1. Crisp metallic escapement gear click (short bandpass noise transient)
    const clickLen = Math.floor(ctx.sampleRate * 0.028);
    const buf = ctx.createBuffer(1, clickLen, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < clickLen; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.0045));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(isTick ? 3400 : 2650, now);
    bp.Q.value = 2.6;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(isUrgent ? 0.58 : 0.46, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
    noise.connect(bp);
    bp.connect(ng);
    ng.connect(ctx.destination);
    noise.start(now);

    // 2. Brass/wood watch-body resonant ping (alternating TICK / TOCK pitch)
    const body = ctx.createOscillator();
    const bg = ctx.createGain();
    body.type = 'triangle';
    const baseFreq = mode === 'dio' ? (isTick ? 1180 : 910) : (isTick ? 1360 : 1060);
    body.frequency.setValueAtTime(baseFreq, now);
    body.frequency.exponentialRampToValueAtTime(baseFreq * 0.68, now + 0.055);
    bg.gain.setValueAtTime(isUrgent ? 0.24 : 0.18, now);
    bg.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    body.connect(bg);
    bg.connect(ctx.destination);
    body.start(now);
    body.stop(now + 0.065);

    // 3. Heavy stopped-world pendulum low thump (gives cinematic clocktower weight)
    const thump = ctx.createOscillator();
    const tg = ctx.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(isTick ? 165 : 138, now);
    thump.frequency.exponentialRampToValueAtTime(52, now + 0.085);
    tg.gain.setValueAtTime(isUrgent ? 0.28 : 0.2, now);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
    thump.connect(tg);
    tg.connect(ctx.destination);
    thump.start(now);
    thump.stop(now + 0.1);
  }

  /** Heavy metallic impact slam for DIO 7th-second ROAD ROLLER DA! */
  public playRoadRollerSlam() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.55);
    g.gain.setValueAtTime(0.45, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.65);

    // Metallic noise burst
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.28), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.08));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.26, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    noise.connect(ng);
    ng.connect(ctx.destination);
    noise.start(now);
  }

  /** Time-Resume Reverse Snap ("Soshite toki wa ugokidasu!") */
  public playTimeResume() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(48, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.34);
    g.gain.setValueAtTime(0.02, now);
    g.gain.linearRampToValueAtTime(0.32, now + 0.3);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.45);
  }

  /** 3D Tarot Card Double-Spin Swoosh */
  public playTarotSpin() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.45), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      const t = i / ctx.sampleRate;
      d[i] = (Math.random() * 2 - 1) * Math.sin((t / 0.45) * Math.PI) * 0.3;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.setValueAtTime(500, now);
    flt.frequency.exponentialRampToValueAtTime(2400, now + 0.22);
    flt.frequency.exponentialRampToValueAtTime(700, now + 0.45);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.24, now);
    src.connect(flt);
    flt.connect(g);
    g.connect(ctx.destination);
    src.start(now);
  }

  /** Golden Hamon Electric Crackle */
  public playHamonCrackle() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(1480, now + 0.22);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  /** Crisp Bubble Pop for Caesar's Hamon Bubbles */
  public playBubblePop() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(1240, now + 0.08);
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  /** Polaroid Camera Flash Shutter Crack */
  public playCameraFlash() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.14), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.025));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.32, now);
    src.connect(g);
    g.connect(ctx.destination);
    src.start(now);
  }

  /** Metallic Rapier Slash for Silver Chariot & Kars */
  public playMetallicSlash() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(2200, now);
    osc.frequency.exponentialRampToValueAtTime(480, now + 0.22);
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  /** Deep Gravitational Vortex Rumble for Vanilla Ice Black Hole */
  public playBlackHoleDevour() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(26, now + 2.2);
    const flt = ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(480, now);
    flt.frequency.exponentialRampToValueAtTime(75, now + 2.2);
    g.gain.setValueAtTime(0.02, now);
    g.gain.linearRampToValueAtTime(0.32, now + 0.6);
    g.gain.exponentialRampToValueAtTime(0.001, now + 2.4);
    osc.connect(flt);
    flt.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 2.5);
  }

  /** Crisp Western Stand Revolver Shot + Ricochet Ping (Hol Horse Emperor) */
  public playGunshot() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.24), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.04));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    noise.connect(g);
    g.connect(ctx.destination);
    noise.start(now);

    const ric = ctx.createOscillator();
    const rg = ctx.createGain();
    ric.type = 'sine';
    ric.frequency.setValueAtTime(1400, now + 0.05);
    ric.frequency.exponentialRampToValueAtTime(520, now + 0.34);
    rg.gain.setValueAtTime(0.14, now + 0.05);
    rg.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    ric.connect(rg);
    rg.connect(ctx.destination);
    ric.start(now + 0.05);
    ric.stop(now + 0.36);
  }

  /** Crystalline Ice Spear Shatter (Pet Shop Horus) */
  public playIceShatter() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [1680, 2240, 3120, 1290].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.04);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.55, now + i * 0.04 + 0.22);
      g.gain.setValueAtTime(0.12, now + i * 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.24);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + i * 0.04);
      osc.stop(now + i * 0.04 + 0.26);
    });
  }

  /** High-Pressure Desert Water Slash (N'Doul Geb) */
  public playWaterSlash() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.45), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.setValueAtTime(420, now);
    flt.frequency.exponentialRampToValueAtTime(2400, now + 0.22);
    flt.frequency.exponentialRampToValueAtTime(520, now + 0.44);
    flt.Q.value = 3.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.01, now);
    g.gain.linearRampToValueAtTime(0.28, now + 0.12);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
    src.connect(flt);
    flt.connect(g);
    g.connect(ctx.destination);
    src.start(now);
  }

  /** Retro Arcade Psychic Chime (Terence D'Arby YES/NO!) */
  public playArcadeYesNo(isYes: boolean) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = isYes ? [523.25, 659.25, 1046.5] : [311.13, 233.08, 174.61];
    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(f, now + idx * 0.06);
      g.gain.setValueAtTime(0.09, now + idx * 0.06);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.14);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.15);
    });
  }
}

export const jojoSound = new JojoSoundEngine();
