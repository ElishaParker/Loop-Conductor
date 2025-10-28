class LoopConductor {
  constructor(bars = '4/4', bpm = 120, notes = 'C-D-Z-G', basePitch = 432) {
    this.bars = bars;
    this.bpm = bpm;
    this.notes = notes.split(/[,-\s]+/);
    this.basePitch = basePitch;

    this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    this.isPlaying = false;
    this.intervalId = null;
    this.currentBeat = 0;
  }

  getFrequency(note) {
    const baseFreqs = { C: 261.63, D: 293.66, E: 329.63, F: 349.23, G: 392.0, A: 440.0, B: 493.88 };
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
        gain.gain.setValueAtTime(0.2, this.audioCtx.currentTime);
        osc.connect(gain).connect(this.audioCtx.destination);
        osc.start();
        osc.stop(this.audioCtx.currentTime + spb * 0.9);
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