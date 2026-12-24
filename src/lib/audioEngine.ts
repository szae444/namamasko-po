import type { Carol } from '../data/carols';
import { CHORDS, clamp, noteToFreq, type ChordName } from './music';

type BellEvent = {
  time: number;
  voice: 'bell';
  note: string;
  dur: number;
  gain: number;
};

type GuitarEvent = {
  time: number;
  voice: 'guitar';
  chord: ChordName;
  gain: number;
  up: boolean;
};

type BassEvent = {
  time: number;
  voice: 'bass';
  note: string;
  dur: number;
  gain: number;
};

type PadEvent = {
  time: number;
  voice: 'pad';
  chord: ChordName;
  dur: number;
  gain: number;
};

type SleighEvent = {
  time: number;
  voice: 'sleigh';
  gain: number;
};

type SynthEvent = BellEvent | GuitarEvent | BassEvent | PadEvent | SleighEvent;

const STRUM_ACCENTS = [1, 0.5, 0.72, 0.52, 0.68, 0.5];
const SCHEDULE_LEAD = 0.06;
const SCHEDULE_AHEAD = 1.5;
const SCHEDULER_TICK_MS = 100;

function buildEvents(carol: Carol): SynthEvent[] {
  const events: SynthEvent[] = [];
  const { spb } = carol;

  for (const note of carol.melody) {
    events.push({
      time: note.beat * spb,
      voice: 'bell',
      note: note.note,
      dur: Math.max(0.14, note.dur * spb),
      gain: 0.112,
    });
  }

  for (const chord of carol.chords) {
    const data = CHORDS[chord.chord];
    events.push({
      time: chord.beat * spb,
      voice: 'bass',
      note: data.bass,
      dur: chord.dur * spb,
      gain: 0.1,
    });

    const beats = Math.max(1, Math.round(chord.dur));
    for (let beat = 0; beat < beats; beat += 1) {
      events.push({
        time: (chord.beat + beat) * spb,
        voice: 'guitar',
        chord: chord.chord,
        gain: 0.031 * carol.guitarGain * (STRUM_ACCENTS[beat % STRUM_ACCENTS.length] ?? 0.55),
        up: beat % 2 === 1,
      });
    }

    if (carol.pad) {
      events.push({
        time: chord.beat * spb,
        voice: 'pad',
        chord: chord.chord,
        dur: chord.dur * spb,
        gain: 0.015,
      });
    }
  }

  if (carol.bells) {
    const { fromBeat, toBeat, every, offset = 0.5, gain = 0.5 } = carol.bells;
    if (every > 0) {
      for (let beat = fromBeat + offset; beat < toBeat - 0.001; beat += every) {
        events.push({ time: beat * spb, voice: 'sleigh', gain });
      }
    }
  }

  return events.sort((a, b) => a.time - b.time);
}

function makeImpulse(ctx: AudioContext, seconds: number, decay: number): AudioBuffer {
  const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel += 1) {
    const data = impulse.getChannelData(channel);
    let smoothed = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      smoothed = smoothed * 0.7 + white * 0.3;
      const t = i / length;
      const fadeIn = Math.min(1, i / 140);
      data[i] = smoothed * (1 - t) ** decay * fadeIn;
    }
  }
  return impulse;
}

function makeNoise(ctx: AudioContext, seconds: number): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

export class SynthEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private wet: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private events: SynthEvent[] = [];
  private sources = new Set<AudioScheduledSourceNode>();
  private carol: Carol | null = null;
  private offset = 0;
  private startCtxTime = 0;
  private schedulerTimer: number | null = null;
  private nextEventIndex = 0;
  private volume = 0.72;
  private playing = false;

  onEnded: (() => void) | null = null;

  get currentCarolId(): string | null {
    return this.carol?.id ?? null;
  }

  get isPlaying(): boolean {
    return this.playing;
  }

  load(carol: Carol): void {
    if (this.carol?.id === carol.id) {
      return;
    }
    this.stop();
    this.carol = carol;
    this.events = buildEvents(carol);
  }

  setVolume(value: number): void {
    this.volume = clamp(value, 0, 1);
    if (this.ctx && this.master) {
      this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.02);
    }
  }

  getTime(): number {
    if (!this.carol) {
      return 0;
    }
    if (!this.playing || !this.ctx) {
      return this.offset;
    }
    return clamp(this.ctx.currentTime - this.startCtxTime, 0, this.carol.duration);
  }

  async play(offsetSeconds?: number): Promise<void> {
    if (!this.carol) {
      return;
    }
    this.ensureContext();
    const target = clamp(offsetSeconds ?? this.offset, 0, this.carol.duration);
    this.offset = target;
    await this.resumeContext();
    this.playing = true;
    this.beginScheduling(this.offset);
  }

  pause(): void {
    if (!this.ctx || !this.playing || !this.carol) {
      return;
    }
    this.offset = this.getTime();
    this.playing = false;
    this.clearScheduler();
    this.stopSources();
  }

  unlock(): void {
    if (this.ctx && this.ctx.state !== 'running') {
      void this.resumeContext().catch(() => undefined);
    }
  }

  private async resumeContext(): Promise<void> {
    const ctx = this.ctx;
    if (!ctx) {
      return;
    }
    const stateNow = (): AudioContextState => ctx.state;
    if (stateNow() === 'running') {
      return;
    }
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        await ctx.resume();
      } catch {
        // Retry below; some browsers need a fresh user gesture.
      }
      if (stateNow() === 'running') {
        return;
      }
      await new Promise((resolve) => window.setTimeout(resolve, 60));
    }
    throw new Error("Audio context could not resume.");
  }

  seek(seconds: number): void {
    if (!this.carol) {
      return;
    }
    const target = clamp(seconds, 0, this.carol.duration);
    this.offset = target;
    if (this.playing && this.ctx) {
      this.beginScheduling(target);
    }
  }

  stop(): void {
    this.playing = false;
    this.clearScheduler();
    this.stopSources();
    this.offset = 0;
    this.nextEventIndex = 0;
  }

  destroy(): void {
    this.stop();
    if (this.ctx && this.ctx.state !== 'closed') {
      void this.ctx.close().catch(() => undefined);
    }
    this.ctx = null;
    this.master = null;
    this.wet = null;
    this.noise = null;
    this.carol = null;
    this.events = [];
    this.onEnded = null;
  }

  private ensureContext(): AudioContext {
    if (this.ctx) {
      return this.ctx;
    }
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) {
      throw new Error('Web Audio is not supported in this browser.');
    }
    const ctx = new Ctor({ latencyHint: 'interactive' });
    this.ctx = ctx;

    const master = ctx.createGain();
    master.gain.value = this.volume;
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -16;
    compressor.knee.value = 18;
    compressor.ratio.value = 3;
    compressor.attack.value = 0.006;
    compressor.release.value = 0.25;
    master.connect(compressor);
    compressor.connect(ctx.destination);
    this.master = master;

    const convolver = ctx.createConvolver();
    convolver.buffer = makeImpulse(ctx, 1.9, 2.7);
    const wet = ctx.createGain();
    wet.gain.value = 0.27;
    wet.connect(convolver);
    convolver.connect(master);
    this.wet = wet;

    this.noise = makeNoise(ctx, 2);

    const unlock = ctx.createBufferSource();
    unlock.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
    unlock.connect(master);
    unlock.start();
    return ctx;
  }

  private beginScheduling(offset: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.carol) {
      return;
    }
    this.clearScheduler();
    this.stopSources();
    this.startCtxTime = ctx.currentTime - offset;
    this.nextEventIndex = this.events.findIndex((event) => event.time >= offset - 0.02);
    if (this.nextEventIndex < 0) {
      this.nextEventIndex = this.events.length;
    }
    this.scheduleDue();
    this.schedulerTimer = window.setInterval(() => this.scheduleDue(), SCHEDULER_TICK_MS);
  }

  private clearScheduler(): void {
    if (this.schedulerTimer !== null) {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }

  private songTimeNow(): number {
    if (!this.ctx) {
      return this.offset;
    }
    return this.ctx.currentTime - this.startCtxTime - SCHEDULE_LEAD;
  }

  private scheduleDue(): void {
    const ctx = this.ctx;
    if (!ctx || !this.carol || !this.playing) {
      return;
    }
    const songNow = this.songTimeNow();
    const horizon = songNow + SCHEDULE_AHEAD;
    while (this.nextEventIndex < this.events.length) {
      const event = this.events[this.nextEventIndex];
      if (event.time > horizon) {
        break;
      }
      const when = this.startCtxTime + SCHEDULE_LEAD + Math.max(0, event.time);
      this.scheduleEvent(event, when);
      this.nextEventIndex += 1;
    }
    if (songNow >= this.carol.duration && this.nextEventIndex >= this.events.length) {
      this.finishPlayback();
    }
  }

  private scheduleEvent(event: SynthEvent, when: number): void {
    switch (event.voice) {
      case 'bell': {
        const pan = clamp(Math.log2(noteToFreq(event.note) / 660) * 0.22, -0.3, 0.3);
        this.playBell(when, noteToFreq(event.note), event.dur, event.gain, pan);
        break;
      }
      case 'guitar':
        this.playGuitar(when, event.chord, event.gain, event.up);
        break;
      case 'bass':
        this.playBass(when, noteToFreq(event.note), event.dur, event.gain);
        break;
      case 'pad':
        this.playPad(when, event.chord, event.dur, event.gain);
        break;
      case 'sleigh':
        this.playSleigh(when, event.gain);
        break;
    }
  }

  private finishPlayback(): void {
    if (!this.carol) {
      return;
    }
    this.clearScheduler();
    this.playing = false;
    this.offset = this.carol.duration;
    this.stopSources();
    this.onEnded?.();
  }

  private track(source: AudioScheduledSourceNode): void {
    this.sources.add(source);
    source.addEventListener('ended', () => {
      this.sources.delete(source);
    });
  }

  private stopSources(): void {
    for (const source of Array.from(this.sources)) {
      try {
        source.stop();
      } catch {
        this.sources.delete(source);
      }
    }
    this.sources.clear();
  }

  private routeOut(out: GainNode, pan: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.master || !this.wet) {
      return;
    }
    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.value = clamp(pan, -1, 1);
      out.connect(panner);
      panner.connect(this.master);
      panner.connect(this.wet);
    } else {
      out.connect(this.master);
      out.connect(this.wet);
    }
  }

  private makeOsc(
    type: OscillatorType,
    frequency: number,
    when: number,
    stopAt: number,
    detune = 0,
  ): OscillatorNode {
    const ctx = this.ctx as AudioContext;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, when);
    osc.detune.setValueAtTime(detune, when);
    osc.start(when);
    osc.stop(stopAt);
    this.track(osc);
    return osc;
  }

  private playBell(when: number, frequency: number, dur: number, gain: number, pan: number): void {
    const ctx = this.ctx as AudioContext;
    const out = ctx.createGain();
    out.gain.value = gain;
    this.routeOut(out, pan);

    const decayMain = Math.min(3.4, Math.max(0.85, dur * 1.6 + 0.75));
    const partials = [
      { ratio: 1, amp: 1, decay: decayMain },
      { ratio: 2, amp: 0.25, decay: Math.max(0.5, dur * 0.75 + 0.38), type: 'sine' as OscillatorType },
      { ratio: 4.02, amp: 0.065, decay: 0.32, type: 'sine' as OscillatorType },
      { ratio: 2.76, amp: 0.04, decay: 0.55, type: 'sine' as OscillatorType },
    ];

    for (const partial of partials) {
      const osc = this.makeOsc(
        partial.type ?? 'sine',
        frequency * partial.ratio,
        when,
        when + partial.decay + 0.12,
        2,
      );
      const env = ctx.createGain();
      env.gain.setValueAtTime(0, when);
      env.gain.linearRampToValueAtTime(partial.amp, when + 0.006);
      env.gain.exponentialRampToValueAtTime(0.0001, when + partial.decay);
      osc.connect(env);
      env.connect(out);
    }
  }

  private playGuitar(when: number, chord: ChordName, gain: number, up: boolean): void {
    const ctx = this.ctx as AudioContext;
    const chordNotes = CHORDS[chord].notes;
    const notes = up ? [...chordNotes].reverse() : chordNotes;
    const spacing = up ? 0.01 : 0.013;

    notes.forEach((note, index) => {
      const t = when + index * spacing;
      const frequency = noteToFreq(note);
      const out = ctx.createGain();
      out.gain.value = gain * (1 - Math.min(index, 4) * 0.05);
      this.routeOut(out, clamp(-0.26 + index * 0.12, -0.34, 0.34));

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.Q.value = 0.6;
      filter.frequency.setValueAtTime(1750, t);
      filter.frequency.exponentialRampToValueAtTime(720, t + 0.55);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(1, t + 0.007);
      env.gain.exponentialRampToValueAtTime(0.34, t + 0.15);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);

      const body = this.makeOsc('triangle', frequency, t, t + 1.3);
      body.connect(filter);

      const shimmer = ctx.createGain();
      shimmer.gain.value = 0.2;
      const saw = this.makeOsc('sawtooth', frequency, t, t + 1.3, 3);
      saw.connect(shimmer);
      shimmer.connect(filter);

      filter.connect(env);
      env.connect(out);
    });
  }

  private playBass(when: number, frequency: number, dur: number, gain: number): void {
    const ctx = this.ctx as AudioContext;
    const out = ctx.createGain();
    out.gain.value = gain;
    this.routeOut(out, 0);

    const env = ctx.createGain();
    const release = when + dur + 0.2;
    const attackEnd = when + 0.02;
    env.gain.setValueAtTime(0, when);
    env.gain.linearRampToValueAtTime(1, attackEnd);
    env.gain.setValueAtTime(0.86, Math.max(attackEnd + 0.001, when + dur));
    env.gain.exponentialRampToValueAtTime(0.0001, release + 0.08);

    const body = this.makeOsc('sine', frequency, when, release + 0.15);
    body.connect(env);

    const harmonicGain = ctx.createGain();
    harmonicGain.gain.value = 0.16;
    const harmonic = this.makeOsc('triangle', frequency, when, release + 0.15);
    harmonic.connect(harmonicGain);
    harmonicGain.connect(env);

    env.connect(out);
  }

  private playPad(when: number, chord: ChordName, dur: number, gain: number): void {
    const ctx = this.ctx as AudioContext;
    const chordNotes = CHORDS[chord].notes.slice(0, 4);
    const releaseAt = when + dur + 0.95;
    const attackEnd = when + Math.min(0.55, Math.max(0.2, dur * 0.4));

    chordNotes.forEach((note, index) => {
      const frequency = noteToFreq(note);
      const out = ctx.createGain();
      out.gain.value = gain * (index === 0 ? 0.95 : 0.72);
      this.routeOut(out, clamp((index - 1.5) * 0.18, -0.3, 0.3));

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(760, when);
      filter.Q.value = 0.4;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0, when);
      env.gain.linearRampToValueAtTime(1, attackEnd);
      env.gain.setValueAtTime(0.9, Math.max(attackEnd + 0.001, when + dur));
      env.gain.exponentialRampToValueAtTime(0.0001, releaseAt);

      const a = this.makeOsc('triangle', frequency, when, releaseAt + 0.1, -5);
      const b = this.makeOsc('sine', frequency, when, releaseAt + 0.1, 5);
      const bGain = ctx.createGain();
      bGain.gain.value = 0.55;
      a.connect(filter);
      b.connect(bGain);
      bGain.connect(filter);
      filter.connect(env);
      env.connect(out);
    });
  }

  private playSleigh(when: number, gain: number): void {
    const pan = (Math.random() * 2 - 1) * 0.32;
    this.sleighHit(when, gain * 0.085, pan);
    this.sleighHit(when + 0.058, gain * 0.052, -pan * 0.65);
  }

  private sleighHit(when: number, level: number, pan: number): void {
    const ctx = this.ctx as AudioContext;
    if (!this.noise) {
      return;
    }
    const source = ctx.createBufferSource();
    source.buffer = this.noise;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(4200, when);
    filter.Q.value = 0.7;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0, when);
    env.gain.linearRampToValueAtTime(level, when + 0.004);
    env.gain.exponentialRampToValueAtTime(Math.max(0.0002, level * 0.2), when + 0.035);
    env.gain.exponentialRampToValueAtTime(0.0001, when + 0.17);

    const out = ctx.createGain();
    out.gain.value = 1;
    this.routeOut(out, pan);

    source.connect(filter);
    filter.connect(env);
    env.connect(out);
    source.start(when, Math.random() * 1.3, 0.32);
    this.track(source);
  }
}
