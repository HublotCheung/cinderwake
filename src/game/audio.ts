/**
 * All music and sound in CINDERWAKE is composed and synthesised at runtime.
 * No samples, no external audio files. © 2026 Hublot_Cheung. Non-commercial use only.
 */

type TrackName = 'title' | 'rust' | 'rail' | 'marsh' | 'spire' | 'boss' | 'ending' | 'none';

interface TrackDef {
  bpm: number;
  chords: string[];
  melody: [number, number, number][]; // [step(absolute), midi, length in steps]
  arpGain: number;
  padGain: number;
  bassGain: number;
  drums: string[];
  bassOct: number;
  swing: number;
  leadType: OscillatorType;
}

const NOTE_PC: Record<string, number> = {
  C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6,
  G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11,
};

function chordNotes(name: string): { root: number; tones: number[] } {
  const m = name.match(/^([A-G][#b]?)(.*)$/);
  if (!m) return { root: 57, tones: [0, 3, 7] };
  const pc = NOTE_PC[m[1]] ?? 9;
  const quality = m[2];
  let tones = [0, 4, 7];
  if (quality.startsWith('m') && !quality.startsWith('maj')) tones = [0, 3, 7];
  if (quality.startsWith('maj7')) tones = [0, 4, 7, 11];
  if (quality.startsWith('m7')) tones = [0, 3, 7, 10];
  if (quality.startsWith('dim')) tones = [0, 3, 6];
  return { root: 48 + pc, tones };
}

const TRACKS: Record<TrackName, TrackDef> = {
  none: { bpm: 60, chords: [], melody: [], arpGain: 0, padGain: 0, bassGain: 0, drums: [], bassOct: -2, swing: 0, leadType: 'triangle' },
  title: {
    bpm: 69,
    chords: ['Am', 'Fmaj7', 'Cmaj7', 'G'],
    melody: [
      [0, 76, 6], [6, 72, 4], [10, 71, 5],
      [16, 69, 8], [24, 72, 4], [28, 76, 4],
      [32, 79, 6], [38, 76, 4], [42, 74, 5],
      [48, 74, 7], [55, 71, 3], [58, 67, 6],
      [64, 72, 8], [72, 76, 5], [77, 74, 3],
    ],
    arpGain: 0.055,
    padGain: 0.1,
    bassGain: 0.15,
    drums: ['K......H........', 'K......H........', 'K......H........', 'K......H....H...'],
    bassOct: -2,
    swing: 0.03,
    leadType: 'triangle',
  },
  rust: {
    bpm: 101,
    chords: ['Dm', 'Bb', 'F', 'C'],
    melody: [
      [0, 74, 3], [3, 77, 3], [6, 76, 2], [8, 74, 4], [12, 72, 2], [14, 69, 2],
      [16, 70, 4], [20, 74, 2], [22, 77, 4], [26, 76, 2],
      [32, 72, 3], [35, 76, 3], [38, 79, 4], [42, 76, 2], [44, 74, 2],
      [48, 74, 4], [52, 71, 4], [56, 67, 3], [59, 71, 3], [62, 74, 2],
      [64, 77, 4], [68, 76, 2], [70, 74, 3], [73, 72, 3],
      [80, 74, 4], [84, 77, 4], [88, 76, 2], [90, 74, 4],
      [96, 72, 4], [100, 74, 2], [102, 76, 4], [106, 79, 4], [110, 76, 2],
      [112, 74, 6], [118, 71, 2], [120, 74, 8],
    ],
    arpGain: 0.075,
    padGain: 0.055,
    bassGain: 0.2,
    drums: [
      'K..H..S.H..K..S.', 'K..H..S.H..K..S.', 'K..H..S.H..K.K.S', 'K..H..S.H....S..',
      'K..H..S.H..K..S.', 'K..H..S.H..K..S.', 'K..H..S.H..K.K.S', 'K..H..S.H..S.S.S',
    ],
    bassOct: -2,
    swing: 0.045,
    leadType: 'square',
  },
  rail: {
    bpm: 113,
    chords: ['Em', 'C', 'G', 'D'],
    melody: [
      [0, 76, 4], [4, 79, 4], [8, 76, 2], [10, 74, 3], [13, 71, 3],
      [16, 72, 4], [20, 76, 4], [24, 74, 2], [26, 72, 4],
      [32, 74, 4], [36, 79, 4], [40, 78, 2], [42, 76, 4],
      [48, 74, 4], [52, 76, 4], [56, 72, 2], [58, 69, 4],
      [64, 76, 2], [66, 79, 2], [68, 83, 4], [72, 79, 2], [74, 76, 4],
      [80, 72, 4], [84, 74, 2], [86, 76, 4], [90, 79, 2],
      [96, 78, 4], [100, 76, 2], [102, 74, 4], [106, 71, 4],
      [112, 72, 4], [116, 74, 2], [118, 76, 4], [122, 74, 3], [125, 71, 2],
    ],
    arpGain: 0.06,
    padGain: 0.06,
    bassGain: 0.18,
    drums: [
      'K..H..S..H.K..S.', 'K..H..S..H.K..S.', 'K..H..S..H.K.K.S', 'K..H..S..H..S.S.',
      'K..H..S..H.K..S.', 'K..H..S..H.K..S.', 'K..H..S..H.K.K.S', 'K..H..S..H..S..S',
    ],
    bassOct: -2,
    swing: 0.02,
    leadType: 'triangle',
  },
  marsh: {
    bpm: 79,
    chords: ['Cm', 'Ab', 'Eb', 'Bb'],
    melody: [
      [0, 75, 8], [10, 72, 4], [14, 70, 2],
      [16, 68, 8], [26, 72, 4], [30, 75, 2],
      [32, 74, 6], [40, 70, 4], [44, 67, 4],
      [48, 70, 8], [58, 74, 4], [62, 77, 2],
      [64, 75, 6], [70, 72, 6], [76, 70, 4],
      [80, 68, 10], [92, 67, 4],
      [96, 70, 8], [106, 74, 6],
      [112, 72, 8], [122, 68, 6],
    ],
    arpGain: 0.045,
    padGain: 0.12,
    bassGain: 0.13,
    drums: ['K........H......', 'K........H......', 'K........H......', 'K......H.H......', 'K........H......', 'K........H......', 'K....H...H......', 'K........H..H...'],
    bassOct: -2,
    swing: 0.06,
    leadType: 'sine',
  },
  spire: {
    bpm: 127,
    chords: ['Fm', 'Db', 'Ab', 'Eb'],
    melody: [
      [0, 77, 4], [4, 80, 4], [8, 79, 2], [10, 77, 4],
      [16, 73, 4], [20, 77, 4], [24, 80, 2], [26, 79, 4],
      [32, 75, 4], [36, 79, 4], [40, 82, 2], [42, 80, 4],
      [48, 79, 4], [52, 75, 4], [56, 72, 4], [60, 74, 4],
      [64, 77, 2], [66, 80, 2], [68, 84, 4], [72, 80, 2], [74, 77, 4],
      [80, 73, 4], [84, 77, 2], [86, 80, 4], [90, 84, 2],
      [96, 82, 4], [100, 79, 2], [102, 75, 4], [106, 79, 4],
      [112, 77, 4], [116, 75, 2], [118, 74, 4], [122, 72, 3], [125, 74, 2],
    ],
    arpGain: 0.08,
    padGain: 0.07,
    bassGain: 0.21,
    drums: [
      'K..H..S.H..K..S.', 'K..H..S.H..K..S.', 'K..H..S.H.K.K.S.', 'K..H.S.S.H..S.S.',
      'K..H..S.H..K..S.', 'K..H..S.H..K..S.', 'K..H..S.H.K.K.S.', 'K..H.S.S.H.S.S.S',
    ],
    bassOct: -2,
    swing: 0.02,
    leadType: 'sawtooth',
  },
  boss: {
    bpm: 143,
    chords: ['Dm', 'Dm', 'Bb', 'A'],
    melody: [
      [0, 74, 2], [2, 74, 2], [4, 77, 2], [6, 74, 2], [8, 81, 4], [12, 79, 2], [14, 77, 2],
      [16, 74, 2], [18, 74, 2], [20, 77, 2], [22, 79, 2], [24, 81, 4], [28, 82, 4],
      [32, 82, 2], [34, 81, 2], [36, 79, 2], [38, 77, 2], [40, 74, 4], [44, 70, 4],
      [48, 76, 2], [50, 76, 2], [52, 73, 2], [54, 76, 2], [56, 81, 6], [62, 79, 2],
      [64, 74, 3], [67, 77, 3], [70, 81, 4], [74, 84, 2], [76, 81, 2], [78, 79, 2],
      [80, 77, 4], [84, 74, 4], [88, 77, 2], [90, 79, 2], [92, 81, 4],
      [96, 82, 4], [100, 81, 2], [102, 79, 2], [104, 77, 4], [108, 74, 4],
      [112, 76, 4], [116, 77, 2], [118, 79, 2], [120, 76, 4], [124, 73, 4],
    ],
    arpGain: 0.07,
    padGain: 0.06,
    bassGain: 0.24,
    drums: [
      'K..H.S.H.K.S.H.S.', 'K..H.S.H.K.S.H.S.', 'K..H.S.H.K.S.HHSS', 'K..H.S.H.S.S.SSSS',
      'K..H.S.H.K.S.H.S.', 'K..H.S.H.K.S.H.S.', 'K..H.S.H.K.S.HHSS', 'K.SH.S.H.S.SHHSSS',
    ],
    bassOct: -2,
    swing: 0,
    leadType: 'square',
  },
  ending: {
    bpm: 63,
    chords: ['C', 'G', 'Am', 'F'],
    melody: [
      [0, 76, 8], [9, 79, 7],
      [16, 74, 8], [25, 71, 7],
      [32, 72, 8], [41, 76, 7],
      [48, 77, 8], [57, 72, 7],
      [64, 76, 10], [76, 79, 8],
      [84, 81, 10], [96, 79, 8],
      [106, 76, 10], [118, 72, 10],
    ],
    arpGain: 0.05,
    padGain: 0.13,
    bassGain: 0.11,
    drums: [],
    bassOct: -2,
    swing: 0.04,
    leadType: 'triangle',
  },
};

class AudioEngine {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private musicBus!: GainNode;
  private sfxBus!: GainNode;
  private reverb!: ConvolverNode;
  private reverbSend!: GainNode;
  private noiseBuffer: AudioBuffer | null = null;
  private trackGain: GainNode | null = null;
  private musicReverb: ConvolverNode | null = null;
  private timer: number | null = null;
  private step = 0;
  private nextNoteTime = 0;
  private currentTrack: TrackName = 'none';
  private pendingTrack: TrackName | null = null;
  unlocked = false;
  musicVolume = 0.62;
  sfxVolume = 0.75;
  muted = false;

  unlock(): void {
    if (this.unlocked) {
      if (this.ctx?.state === 'suspended') void this.ctx.resume();
      return;
    }
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    this.ctx = new Ctor();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.9;
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.knee.value = 24;
    comp.ratio.value = 4;
    comp.attack.value = 0.004;
    comp.release.value = 0.25;
    this.master.connect(comp);
    comp.connect(this.ctx.destination);

    this.musicBus = this.ctx.createGain();
    this.musicBus.gain.value = this.muted ? 0 : this.musicVolume;
    this.musicBus.connect(this.master);

    this.sfxBus = this.ctx.createGain();
    this.sfxBus.gain.value = this.muted ? 0 : this.sfxVolume;
    this.sfxBus.connect(this.master);

    this.reverb = this.ctx.createConvolver();
    this.reverb.buffer = this.makeImpulse(2.2, 2.4);
    this.reverbSend = this.ctx.createGain();
    this.reverbSend.gain.value = 0.3;
    this.reverbSend.connect(this.reverb);
    this.reverb.connect(this.sfxBus);

    this.noiseBuffer = this.makeNoise(2);
    this.unlocked = true;
    if (this.pendingTrack) {
      const track = this.pendingTrack;
      this.pendingTrack = null;
      this.playMusic(track);
    }
  }

  private makeImpulse(seconds: number, decay: number): AudioBuffer {
    const ctx = this.ctx!;
    const rate = ctx.sampleRate;
    const len = Math.floor(rate * seconds);
    const buf = ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const t = i / len;
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decay);
      }
    }
    return buf;
  }

  private makeNoise(seconds: number): AudioBuffer {
    const ctx = this.ctx!;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  setMusicVolume(v: number): void {
    this.musicVolume = v;
    if (this.musicBus && this.ctx) {
      this.musicBus.gain.setTargetAtTime(this.muted ? 0 : v, this.ctx.currentTime, 0.05);
    }
  }

  setSfxVolume(v: number): void {
    this.sfxVolume = v;
    if (this.sfxBus && this.ctx) {
      this.sfxBus.gain.setTargetAtTime(this.muted ? 0 : v, this.ctx.currentTime, 0.05);
    }
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (!this.ctx) return;
    this.musicBus.gain.setTargetAtTime(muted ? 0 : this.musicVolume, this.ctx.currentTime, 0.04);
    this.sfxBus.gain.setTargetAtTime(muted ? 0 : this.sfxVolume, this.ctx.currentTime, 0.04);
  }

  playMusic(name: TrackName): void {
    if (!this.unlocked) {
      this.pendingTrack = name;
      return;
    }
    if (this.currentTrack === name) return;
    this.stopMusic(0);
    if (name === 'none') {
      this.currentTrack = name;
      return;
    }
    this.currentTrack = name;
    this.step = 0;
    const ctx = this.ctx!;
    this.trackGain = ctx.createGain();
    this.trackGain.gain.value = 0;
    this.trackGain.gain.setTargetAtTime(1, ctx.currentTime, 0.4);
    this.trackGain.connect(this.musicBus);
    this.musicReverb = ctx.createConvolver();
    this.musicReverb.buffer = this.makeImpulse(name === 'marsh' ? 1.8 : 0.65, 3);
    const wet = ctx.createGain();
    wet.gain.value = name === 'marsh' ? 0.22 : 0.09;
    this.musicReverb.connect(wet);
    wet.connect(this.trackGain);
    this.nextNoteTime = ctx.currentTime + 0.08;
    this.timer = window.setInterval(() => this.schedule(), 25);
  }

  stopMusic(fade = 0.4): void {
    this.pendingTrack = null;
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.trackGain && this.ctx) {
      const g = this.trackGain;
      g.gain.cancelScheduledValues(this.ctx.currentTime);
      g.gain.setValueAtTime(0, this.ctx.currentTime);
      g.disconnect();
      window.setTimeout(() => {
        try {
          g.disconnect();
        } catch {
          /* already gone */
        }
      }, fade * 1000 + 400);
    }
    this.trackGain = null;
    this.musicReverb?.disconnect();
    this.musicReverb = null;
    this.currentTrack = 'none';
  }

  private schedule(): void {
    const ctx = this.ctx;
    if (!ctx || !this.trackGain) return;
    const def = TRACKS[this.currentTrack];
    if (!def || def.chords.length === 0) return;
    const stepDur = 60 / def.bpm / 4;
    while (this.nextNoteTime < ctx.currentTime + 0.14) {
      this.playStep(def, this.step, this.nextNoteTime);
      this.nextNoteTime += stepDur;
      this.step++;
    }
  }

  private playStep(def: TrackDef, step: number, time: number): void {
    const barLen = 16;
    const total = Math.max(def.chords.length * barLen, Math.ceil(Math.max(...def.melody.map(n => n[0] + n[2])) / barLen) * barLen);
    const s = step % total;
    const bar = Math.floor(s / barLen);
    const local = s % barLen;
    const chord = chordNotes(def.chords[bar % def.chords.length]);
    const swing = local % 2 === 1 ? def.swing * 0.08 : 0;

    // drums
    const pattern = def.drums[bar % def.drums.length] ?? '';
    const ch = pattern[local] ?? '.';
    if (ch === 'K') this.kick(time + swing);
    if (ch === 'S') this.snare(time + swing, 0.5);
    if (ch === 'H') this.hat(time + swing, 0.28);

    // bass on eighths and key accents
    if (local % (this.currentTrack === 'marsh' ? 8 : this.currentTrack === 'rust' ? 4 : 2) === 0) {
      const rootMidi = chord.root + def.bassOct * 12 + 12;
      const note = local === 14 && bar % 2 === 1 ? rootMidi + 7 : rootMidi;
      if (def.bassGain > 0) this.bass(note, time, 60 / def.bpm / 2, def.bassGain);
    }

    // pad at bar start
    if (local === 0 && def.padGain > 0) {
      const notes = chord.tones.map((n) => chord.root + 12 + n);
      this.pad(notes, time, (60 / def.bpm) * 4.2, def.padGain);
    }

    // arpeggio
    if (def.arpGain > 0 && local % (this.currentTrack === 'marsh' ? 8 : 2) === 0) {
      const idx = (local / 2 + bar) % chord.tones.length;
      const octave = local % 8 === 0 ? 24 : 12;
      const midi = chord.root + octave + chord.tones[idx];
      if (this.currentTrack === 'rail') this.bell(midi, time + swing, def.arpGain);
      else this.pluck(midi, time + swing, def.arpGain, def.leadType);
    }

    // melody
    for (const [mStep, midi, len] of def.melody) {
      if (mStep === s) {
        const dur = (60 / def.bpm / 4) * len;
        this.lead(midi, time, dur, def.leadType);
      }
    }

    // light conversation between melody phrases
    if (local === 15 && bar % 4 === 3 && def.bpm < 120) {
      this.bell(chord.root + 36, time, 0.06);
    }
  }

  // ---------------- instruments ----------------

  private env(gain: GainNode, t: number, attack: number, dur: number, peak: number, release = 0.2): void {
    const g = gain.gain;
    g.cancelScheduledValues(t);
    g.setValueAtTime(0.0001, t);
    g.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + attack);
    g.exponentialRampToValueAtTime(0.0001, t + dur + release);
  }

  private midiToFreq(m: number): number {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  private baseTone(
    time: number,
    freq: number,
    dur: number,
    type: OscillatorType,
    peak: number,
    filterFreq?: number,
    attack = 0.008,
    release = 0.18,
    detune = 0,
  ): void {
    const ctx = this.ctx;
    if (!ctx || !this.trackGain) return;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    osc.detune.value = detune;
    const g = ctx.createGain();
    this.env(g, time, attack, dur, peak, release);
    let node: AudioNode = osc;
    if (filterFreq) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = filterFreq;
      f.Q.value = 0.8;
      osc.connect(f);
      node = f;
    }
    node.connect(g);
    g.connect(this.trackGain);
    osc.start(time);
    osc.stop(time + dur + release + 0.05);
  }

  private lead(midi: number, time: number, dur: number, type: OscillatorType): void {
    const ctx = this.ctx;
    if (!ctx || !this.trackGain) return;
    const freq = this.midiToFreq(midi);
    const g = ctx.createGain();
    this.env(g, time, 0.02, dur, 0.09, 0.25);
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 2400;
    filter.Q.value = 1.2;
    osc.connect(filter);
    filter.connect(g);
    g.connect(this.trackGain);
    const send = ctx.createGain();
    send.gain.value = 0.25;
    g.connect(send);
    send.connect(this.musicReverb!);
    osc.start(time);
    osc.stop(time + dur + 0.3);
    // gentle octave shimmer
    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.value = freq * 2;
    const g2 = ctx.createGain();
    this.env(g2, time, 0.02, dur * 0.8, 0.02, 0.2);
    osc2.connect(g2);
    g2.connect(this.trackGain);
    osc2.start(time);
    osc2.stop(time + dur + 0.2);
  }

  private pad(midis: number[], time: number, dur: number, gain: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.trackGain) return;
    const g = ctx.createGain();
    this.env(g, time, 0.5, dur, gain, 0.9);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    filter.Q.value = 0.6;
    filter.connect(g);
    g.connect(this.trackGain);
    for (const m of midis) {
      for (const det of [-4, 4]) {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.value = this.midiToFreq(m);
        osc.detune.value = det;
        osc.connect(filter);
        osc.start(time);
        osc.stop(time + dur + 1);
      }
    }
    const send = ctx.createGain();
    send.gain.value = 0.5;
    g.connect(send);
    send.connect(this.musicReverb!);
  }

  private bass(midi: number, time: number, dur: number, gain: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.trackGain) return;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = this.midiToFreq(midi);
    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.value = this.midiToFreq(midi - 12);
    const g = ctx.createGain();
    this.env(g, time, 0.008, dur, gain, 0.08);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    osc.connect(filter);
    sub.connect(filter);
    filter.connect(g);
    g.connect(this.trackGain);
    osc.start(time);
    sub.start(time);
    osc.stop(time + dur + 0.1);
    sub.stop(time + dur + 0.1);
  }

  private pluck(midi: number, time: number, gain: number, type: OscillatorType): void {
    const ctx = this.ctx;
    if (!ctx || !this.trackGain) return;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = this.midiToFreq(midi);
    const g = ctx.createGain();
    this.env(g, time, 0.005, 0.1, gain, 0.14);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1800;
    osc.connect(filter);
    filter.connect(g);
    g.connect(this.trackGain);
    g.connect(this.musicReverb!);
    osc.start(time);
    osc.stop(time + 0.35);
  }

  private bell(midi: number, time: number, gain: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.trackGain) return;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = this.midiToFreq(midi);
    const g = ctx.createGain();
    this.env(g, time, 0.004, 0.5, gain, 1.2);
    osc.connect(g);
    g.connect(this.trackGain);
    g.connect(this.musicReverb!);
    osc.start(time);
    osc.stop(time + 1.8);
  }

  private kick(time: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.trackGain) return;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(130, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.11);
    const g = ctx.createGain();
    this.env(g, time, 0.004, 0.12, 0.55, 0.04);
    osc.connect(g);
    g.connect(this.trackGain);
    osc.start(time);
    osc.stop(time + 0.22);
  }

  private snare(time: number, gain: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.trackGain || !this.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;
    filter.Q.value = 1.1;
    const g = ctx.createGain();
    this.env(g, time, 0.003, 0.1, gain, 0.12);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.trackGain);
    src.start(time);
    src.stop(time + 0.3);
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(190, time);
    osc.frequency.exponentialRampToValueAtTime(120, time + 0.08);
    const g2 = ctx.createGain();
    this.env(g2, time, 0.003, 0.06, gain * 0.4, 0.05);
    osc.connect(g2);
    g2.connect(this.trackGain);
    osc.start(time);
    osc.stop(time + 0.2);
  }

  private hat(time: number, gain: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.trackGain || !this.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 7000;
    const g = ctx.createGain();
    this.env(g, time, 0.002, 0.03, gain, 0.03);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.trackGain);
    src.start(time, Math.random() * 1.5);
    src.stop(time + 0.1);
  }

  // ---------------- sound effects ----------------

  private sfxNode(gain: number, time: number): GainNode | null {
    const ctx = this.ctx;
    if (!ctx) return null;
    const g = ctx.createGain();
    g.gain.value = 0;
    g.connect(this.sfxBus);
    this.env(g, time, 0.004, 0.09, gain, 0.1);
    return g;
  }

  private sweep(
    from: number,
    to: number,
    dur: number,
    type: OscillatorType,
    gain: number,
    delay = 0,
  ): void {
    const ctx = this.ctx;
    if (!ctx || !this.unlocked) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
    const g = ctx.createGain();
    this.env(g, t, 0.005, dur, gain, 0.08);
    osc.connect(g);
    g.connect(this.sfxBus);
    osc.start(t);
    osc.stop(t + dur + 0.15);
  }

  private noiseBurst(dur: number, freq: number, gain: number, type: BiquadFilterType = 'lowpass', delay = 0): void {
    const ctx = this.ctx;
    if (!ctx || !this.unlocked || !this.noiseBuffer) return;
    const t = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;
    const g = ctx.createGain();
    this.env(g, t, 0.002, dur, gain, 0.06);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxBus);
    src.start(t, Math.random());
    src.stop(t + dur + 0.1);
  }

  sfx(name: string): void {
    if (!this.unlocked || this.muted || this.sfxVolume <= 0.001) return;
    const ctx = this.ctx!;
    switch (name) {
      case 'roll':
        this.noiseBurst(0.14, 1200, 0.09, 'bandpass');
        this.sweep(180, 70, 0.15, 'triangle', 0.07);
        break;
      case 'parry':
        this.sweep(1046, 2093, 0.16, 'sine', 0.14);
        this.sweep(1568, 2349, 0.22, 'triangle', 0.09, 0.04);
        break;
      case 'critical':
        this.sweep(1319, 2637, 0.12, 'triangle', 0.1);
        this.sweep(1976, 2960, 0.19, 'sine', 0.08, 0.03);
        break;
      case 'hitstop':
        this.sweep(90, 38, 0.045, 'sine', 0.07);
        this.noiseBurst(0.025, 600, 0.025, 'lowpass');
        break;
      case 'skillEmber':
        this.noiseBurst(0.25, 1700, 0.1, 'bandpass');
        this.sweep(150, 520, 0.24, 'sawtooth', 0.045);
        break;
      case 'skillFrost':
        this.sweep(880, 1760, 0.25, 'sine', 0.08);
        this.sweep(1320, 660, 0.32, 'triangle', 0.055, 0.03);
        break;
      case 'jump':
        this.sweep(320, 620, 0.1, 'square', 0.08);
        this.noiseBurst(0.06, 2400, 0.03, 'highpass');
        break;
      case 'doubleJump':
        this.sweep(480, 820, 0.12, 'triangle', 0.07);
        break;
      case 'land':
        this.sweep(110, 45, 0.12, 'sine', 0.16);
        this.noiseBurst(0.09, 900, 0.06);
        break;
      case 'run':
        this.noiseBurst(0.03, 1400, 0.012);
        break;
      case 'stomp':
        this.sweep(220, 70, 0.1, 'square', 0.16);
        this.noiseBurst(0.1, 1600, 0.12, 'bandpass');
        this.sweep(880, 440, 0.08, 'triangle', 0.05, 0.01);
        break;
      case 'shard': {
        const t = ctx.currentTime;
        for (const [freq, delay] of [[1046, 0], [1568, 0.06]] as [number, number][]) {
          const osc = ctx.createOscillator();
          osc.type = 'triangle';
          osc.frequency.value = freq;
          const g = ctx.createGain();
          this.env(g, t + delay, 0.003, 0.09, 0.09, 0.12);
          osc.connect(g);
          g.connect(this.sfxBus);
          osc.start(t + delay);
          osc.stop(t + delay + 0.3);
        }
        break;
      }
      case 'fragment': {
        const t = ctx.currentTime;
        for (const [freq, delay] of [[523, 0], [784, 0.08], [1046, 0.16], [1318, 0.24]] as [number, number][]) {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = freq;
          const g = ctx.createGain();
          this.env(g, t + delay, 0.01, 0.25, 0.07, 0.3);
          osc.connect(g);
          g.connect(this.sfxBus);
          g.connect(this.reverbSend);
          osc.start(t + delay);
          osc.stop(t + delay + 0.8);
        }
        break;
      }
      case 'hurt':
        this.sweep(280, 90, 0.22, 'sawtooth', 0.12);
        this.noiseBurst(0.2, 700, 0.09, 'bandpass');
        break;
      case 'death':
        this.sweep(330, 60, 0.7, 'triangle', 0.14);
        this.noiseBurst(0.5, 500, 0.08);
        break;
      case 'checkpoint': {
        const t = ctx.currentTime;
        for (const [freq, delay] of [[392, 0], [523, 0.1], [659, 0.2], [784, 0.32]] as [number, number][]) {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = freq;
          const g = ctx.createGain();
          this.env(g, t + delay, 0.02, 0.4, 0.06, 0.6);
          osc.connect(g);
          g.connect(this.sfxBus);
          g.connect(this.reverbSend);
          osc.start(t + delay);
          osc.stop(t + delay + 1.2);
        }
        break;
      }
      case 'powerup': {
        const t = ctx.currentTime;
        for (let i = 0; i < 5; i++) {
          const osc = ctx.createOscillator();
          osc.type = 'square';
          osc.frequency.value = 440 * Math.pow(1.26, i);
          const g = ctx.createGain();
          this.env(g, t + i * 0.06, 0.005, 0.08, 0.045, 0.1);
          osc.connect(g);
          g.connect(this.sfxBus);
          osc.start(t + i * 0.06);
          osc.stop(t + i * 0.06 + 0.25);
        }
        break;
      }
      case 'pound':
        this.sweep(600, 120, 0.14, 'sawtooth', 0.1);
        break;
      case 'impact':
        this.sweep(160, 40, 0.18, 'sine', 0.24);
        this.noiseBurst(0.22, 1200, 0.16);
        break;
      case 'bossHit':
        this.sweep(320, 80, 0.22, 'square', 0.18);
        this.noiseBurst(0.25, 2200, 0.16, 'bandpass');
        this.sweep(1200, 300, 0.3, 'triangle', 0.06, 0.02);
        break;
      case 'boltHit':
        this.sweep(620, 180, 0.075, 'triangle', 0.1);
        this.noiseBurst(0.045, 2400, 0.075, 'bandpass');
        break;
      case 'bossRoar':
        this.sweep(90, 55, 0.7, 'sawtooth', 0.2);
        this.noiseBurst(0.6, 300, 0.12, 'lowpass');
        break;
      case 'explode':
        this.noiseBurst(0.7, 600, 0.28);
        this.sweep(90, 30, 0.5, 'sine', 0.22);
        break;
      case 'crate':
        this.noiseBurst(0.14, 1800, 0.12, 'bandpass');
        this.sweep(180, 70, 0.1, 'square', 0.09);
        break;
      case 'uiHover':
        this.sweep(1200, 1500, 0.035, 'sine', 0.02);
        break;
      case 'uiClick':
        this.sweep(700, 1100, 0.06, 'triangle', 0.035);
        break;
      case 'uiBack':
        this.sweep(700, 420, 0.08, 'triangle', 0.03);
        break;
      case 'unlock':
        this.sfx('fragment');
        break;
      case 'victory': {
        const t = ctx.currentTime;
        const notes = [523, 659, 784, 1046];
        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          osc.type = 'triangle';
          osc.frequency.value = freq;
          const g = ctx.createGain();
          this.env(g, t + i * 0.16, 0.01, 0.4, 0.09, 0.8);
          osc.connect(g);
          g.connect(this.sfxBus);
          g.connect(this.reverbSend);
          osc.start(t + i * 0.16);
          osc.stop(t + i * 0.16 + 1.5);
        });
        break;
      }
      default:
        break;
    }
  }
}

export const audio = new AudioEngine();
