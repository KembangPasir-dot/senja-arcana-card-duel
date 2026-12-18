'use strict';
/* SENJA ARCANA sound: an original slow dusk loop and card-table effects,
   all synthesised with WebAudio. No samples, nothing borrowed. */
const Sound = {
  ctx: null, muted: false, musicTimer: null, chordStep: 0,

  ensureContext() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },

  tone(freq, seconds, type, volume, slideTo) {
    if (this.muted || !this.ensureContext()) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + seconds);
    gain.gain.setValueAtTime(volume || 0.16, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    osc.connect(gain); gain.connect(this.master);
    osc.start(t); osc.stop(t + seconds + 0.02);
  },

  noiseBurst(seconds, volume, filterFreq) {
    if (this.muted || !this.ensureContext()) return;
    const t = this.ctx.currentTime;
    const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * seconds, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = this.ctx.createBufferSource(); src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = filterFreq;
    const gain = this.ctx.createGain(); gain.gain.value = volume;
    src.connect(filter); filter.connect(gain); gain.connect(this.master);
    src.start(t);
  },

  playCard() { this.noiseBurst(0.16, 0.22, 1900); this.tone(392, 0.18, 'triangle', 0.1, 587); },
  drawCard() { this.noiseBurst(0.1, 0.13, 2600); },
  attackHit() { this.noiseBurst(0.2, 0.3, 420); this.tone(150, 0.24, 'sawtooth', 0.13, 62); },
  heroHit() { this.noiseBurst(0.3, 0.34, 300); this.tone(110, 0.4, 'sawtooth', 0.16, 48); },
  shieldPop() { this.tone(1180, 0.22, 'sine', 0.15, 420); },
  healChime() { [659, 880, 1175].forEach((f, i) => setTimeout(() => this.tone(f, 0.34, 'sine', 0.1), i * 90)); },
  burnWhoosh() { this.noiseBurst(0.42, 0.24, 900); this.tone(220, 0.4, 'sawtooth', 0.06, 660); },
  turnBell() { this.tone(880, 0.5, 'sine', 0.11); this.tone(1318, 0.42, 'sine', 0.06); },
  winFanfare() { [523, 659, 784, 1047, 1319].forEach((f, i) =>
    setTimeout(() => this.tone(f, 0.55, 'triangle', 0.15), i * 140)); },
  loseDirge() { [392, 330, 262, 196].forEach((f, i) =>
    setTimeout(() => this.tone(f, 0.7, 'triangle', 0.13), i * 210)); },
  uiClick() { this.tone(740, 0.08, 'triangle', 0.07, 980); },

  /* A slow original dusk progression: Am – F – C – G arpeggiated on soft plucks. */
  startMusic() {
    if (this.musicTimer || this.muted) return;
    const chords = [[220, 262, 330], [175, 220, 262], [262, 330, 392], [196, 247, 294]];
    const playChord = () => {
      if (this.muted) return;
      const chord = chords[this.chordStep % chords.length];
      this.chordStep++;
      chord.forEach((freq, i) => setTimeout(() => this.tone(freq, 2.6, 'triangle', 0.045), i * 420));
      this.tone(chord[0] / 2, 3.4, 'sine', 0.05);
    };
    playChord();
    this.musicTimer = setInterval(playChord, 3400);
  },

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted && this.musicTimer) { clearInterval(this.musicTimer); this.musicTimer = null; }
    if (!this.muted) this.startMusic();
    return this.muted;
  },
};
