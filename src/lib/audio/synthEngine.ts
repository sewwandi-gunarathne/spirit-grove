export interface SynthOptions {
  waveform: "sine" | "triangle" | "square" | "sawtooth";
  volume: number;
  attack: number;
  decay: number;
  sustain: number;
  release: number;
  reverb?: boolean;
  delay?: boolean;
}

class SynthEngine {
  private context: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverb: ConvolverNode | null = null;
  private delay: DelayNode | null = null;
  private isInitialized = false;

  async init() {
    if (this.isInitialized) return;

    try {
      this.context = new (
        window.AudioContext || (window as any).webkitAudioContext
      )();

      this.masterGain = this.context.createGain();
      this.masterGain.gain.value = 0.5;
      this.masterGain.connect(this.context.destination);

      await this.createReverb();
      this.createDelay();

      this.isInitialized = true;
    } catch (error) {
      console.error("Failed to initialize audio:", error);
    }
  }

  private async createReverb() {
    if (!this.context) return;

    const sampleRate = this.context.sampleRate;
    const impulseLength = sampleRate * 2;
    const impulse = this.context.createBuffer(2, impulseLength, sampleRate);

    for (let channel = 0; channel < 2; channel++) {
      const channelData = impulse.getChannelData(channel);
      for (let i = 0; i < impulseLength; i++) {
        channelData[i] =
          (Math.random() * 2 - 1) * Math.pow(1 - i / impulseLength, 2);
      }
    }

    this.reverb = this.context.createConvolver();
    this.reverb.buffer = impulse;
    if (this.masterGain) {
      this.reverb.connect(this.masterGain);
    }
  }

  private createDelay() {
    if (!this.context) return;

    this.delay = this.context.createDelay();
    this.delay.delayTime.value = 0.3;
  }

  playNote(
    frequency: number,
    duration: number = 1,
    options: Partial<SynthOptions> = {},
  ) {
    if (!this.context || !this.masterGain) return;

    if (this.context.state === "suspended") {
      this.context.resume();
    }

    const now = this.context.currentTime;

    const oscillator = this.context.createOscillator();
    oscillator.type = options.waveform || "sine";
    oscillator.frequency.value = frequency;

    const gainNode = this.context.createGain();
    gainNode.gain.setValueAtTime(0, now);

    gainNode.gain.linearRampToValueAtTime(
      options.volume || 0.3,
      now + (options.attack || 0.05),
    );

    gainNode.gain.linearRampToValueAtTime(
      (options.sustain || 0.7) * (options.volume || 0.3),
      now + (options.attack || 0.05) + (options.decay || 0.1),
    );

    gainNode.gain.linearRampToValueAtTime(0, now + duration);

    oscillator.connect(gainNode);

    if (options.reverb && this.reverb) {
      gainNode.connect(this.reverb);
    } else {
      gainNode.connect(this.masterGain);
    }

    if (options.delay && this.delay) {
      const delayGain = this.context.createGain();
      delayGain.gain.value = 0.3;
      gainNode.connect(this.delay);
      this.delay.connect(delayGain);
      delayGain.connect(this.masterGain);
    }

    oscillator.start();
    oscillator.stop(now + duration);
  }

  playMelody(
    notes: Array<{ frequency: number; duration: number }>,
    speed: number = 1,
  ) {
    const now = this.context!.currentTime;
    notes.forEach((note, index) => {
      const startTime = now + (index * note.duration) / speed;
      this.playNote(note.frequency, note.duration / speed, {
        waveform: "sine",
        volume: 0.3,
        attack: 0.05,
        decay: 0.1,
        sustain: 0.7,
        release: 0.1,
        reverb: true,
      });
    });
  }

  playChord(frequencies: number[], duration: number = 2) {
    frequencies.forEach((freq) => {
      this.playNote(freq, duration, {
        waveform: "sine",
        volume: 0.2,
        attack: 0.1,
        decay: 0.2,
        sustain: 0.6,
        release: 0.5,
        reverb: true,
      });
    });
  }

  setMasterVolume(volume: number) {
    if (this.masterGain) {
      this.masterGain.gain.value = Math.max(0, Math.min(1, volume));
    }
  }

  async resume() {
    if (this.context && this.context.state === "suspended") {
      await this.context.resume();
    }
  }

  get isReady() {
    return this.isInitialized;
  }
}

export const synthEngine = new SynthEngine();
