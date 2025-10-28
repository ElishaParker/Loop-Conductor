class LoopConductor {
  constructor(bars = '4/4', bpm = 120, notes = 'C-D-Z-G', basePitch = 432) {
    this.bars = bars;
    this.bpm = bpm;
    this.notes = notes.split(/[,\-\s]+/);
    this.basePitch = basePitch;

    this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    this.isPlaying = false;
    this.intervalId = null;
    this.currentBeat = 0;
  }

  // Convert note letter → frequency (adjusted to 432 Hz if desired)
  getFrequency(note) {
    const baseFreqs = {
      C: 261.63, D: 293.66, E: 329.63,
      F: 349.23, G: 392.00, A: 440.00, B: 493.88
    };
    if (!baseFreqs[note]) return null;
    const ratio = this.basePitch / 440;
    return baseFreqs[note] * ratio;
  }

  getSecondsPerBeat() {
    return 60 / this.bpm;
  }

  play() {
    if (this.isPlaying) return;
    this.isPlaying = true;
    const beats = parseInt(this.bars.split('/')[0]);
    const spb = this.getSecondsPerBeat();

    console.log(`▶ LoopConductor started — ${this.bars} at ${this.bpm} BPM`);

    this.intervalId = setInterval(() => {
      const note = this.notes[this.currentBeat % this.notes.length];
      const freq = this.getFrequency(note);

      if (note === 'Z' || !freq) {
        console.log(`Beat ${this.currentBeat + 1}: Rest`);
      } else {
        console.log(`Beat ${this.currentBeat + 1}: ${note} (${freq.toFixed(2)} Hz)`);
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;

        const now = this.audioCtx.currentTime;
        const duration = spb * 0.9;

        // Envelope smoothing — fade in/out to prevent clicks
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.2, now + 0.01);          // fade in
        gain.gain.setValueAtTime(0.2, now + duration - 0.05);
        gain.gain.linearRampToValueAtTime(0, now + duration);         // fade out

        osc.connect(gain).connect(this.audioCtx.destination);
        osc.start(now);
        osc.stop(now + duration);
      }

      this.currentBeat = (this.currentBeat + 1) % beats;
    }, spb * 1000);
  }

  stop() {
    if (!this.isPlaying) return;
    this.isPlaying = false;
    clearInterval(this.intervalId);
    this.intervalId = null;
    this.currentBeat = 0;
    console.log('⏹ LoopConductor stopped');
  }
}

export default LoopConductor;
