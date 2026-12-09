// Tone.js + Web Audio API playback engine for interactive theory exploration.
import * as Tone from 'tone';
import { midiToNoteName } from './musicTheory';

class AudioEngine {
  constructor() {
    this.synth = null;
    this.clickSynth = null;
    this.reverb = null;
    this.initialized = false;
    this.activeTimers = [];
    this.metronomeTimer = null;
  }

  async ensureReady() {
    if (Tone.getContext().state !== 'running') {
      await Tone.start();
    }
    if (!this.initialized) {
      this.reverb = new Tone.Reverb({ decay: 1.6, wet: 0.18 }).toDestination();
      this.synth = new Tone.PolySynth(Tone.Synth, {
        maxPolyphony: 12,
        oscillator: { type: 'triangle' },
        envelope: {
          attack: 0.015,
          decay: 0.25,
          sustain: 0.45,
          release: 0.9,
        },
      }).connect(this.reverb);
      this.synth.volume.value = -6;

      this.clickSynth = new Tone.Synth({
        oscillator: { type: 'sine' },
        envelope: {
          attack: 0.002,
          decay: 0.045,
          sustain: 0,
          release: 0.02,
        },
      }).toDestination();
      this.clickSynth.volume.value = -12;

      this.initialized = true;
    }
  }

  clearScheduled() {
    this.activeTimers.forEach((id) => clearTimeout(id));
    this.activeTimers = [];
  }

  async playNote(midi, duration = '4n') {
    await this.ensureReady();
    const note = midiToNoteName(midi);
    this.synth.triggerAttackRelease(note, duration);
  }

  async playChord(midiNotes, { arpeggiate = false, strumMs = 95, duration = '2n' } = {}) {
    await this.ensureReady();
    this.clearScheduled();

    if (!arpeggiate) {
      const notes = midiNotes.map((m) => midiToNoteName(m));
      this.synth.triggerAttackRelease(notes, duration);
      return;
    }

    midiNotes.forEach((midi, idx) => {
      const id = setTimeout(() => {
        this.synth.triggerAttackRelease(midiToNoteName(midi), duration);
      }, idx * strumMs);
      this.activeTimers.push(id);
    });
  }

  async playSequence(midiNotes, { stepMs = 340, onStep, onDone } = {}) {
    await this.ensureReady();
    this.clearScheduled();

    midiNotes.forEach((midi, idx) => {
      const id = setTimeout(() => {
        this.synth.triggerAttackRelease(midiToNoteName(midi), '8n');
        if (onStep) onStep(idx, midi);
        if (idx === midiNotes.length - 1 && onDone) {
          const doneId = setTimeout(onDone, stepMs);
          this.activeTimers.push(doneId);
        }
      }, idx * stepMs);
      this.activeTimers.push(id);
    });
  }

  async playProgression(chordsMidiList, { stepMs = 1100, onChordIndex, onDone } = {}) {
    await this.ensureReady();
    this.clearScheduled();

    chordsMidiList.forEach((chordMidis, idx) => {
      const id = setTimeout(() => {
        const names = chordMidis.map((m) => midiToNoteName(m));
        this.synth.triggerAttackRelease(names, '2n.');
        if (onChordIndex) onChordIndex(idx);
        if (idx === chordsMidiList.length - 1 && onDone) {
          const doneId = setTimeout(onDone, stepMs);
          this.activeTimers.push(doneId);
        }
      }, idx * stepMs);
      this.activeTimers.push(id);
    });
  }

  stopMetronome() {
    if (this.metronomeTimer) {
      clearInterval(this.metronomeTimer);
      this.metronomeTimer = null;
    }
  }

  async startMetronome(bpm, { beatsPerBar = 4, onBeat } = {}) {
    await this.ensureReady();
    this.stopMetronome();

    const intervalMs = Math.max(250, Math.round(60000 / bpm));
    let beat = 0;

    const tick = () => {
      const isAccent = beat % beatsPerBar === 0;
      if (this.clickSynth) {
        this.clickSynth.triggerAttackRelease(isAccent ? 'C6' : 'G5', '64n');
      }
      if (onBeat) onBeat(beat % beatsPerBar);
      beat += 1;
    };

    tick();
    this.metronomeTimer = setInterval(tick, intervalMs);
  }

  stop() {
    this.clearScheduled();
    this.stopMetronome();
    if (this.synth) {
      this.synth.releaseAll();
    }
  }
}

export const audioEngine = new AudioEngine();

