export class AudioEffects {
  private context: AudioContext;
  private masterGain: GainNode;

  constructor(context: AudioContext, masterGain: GainNode) {
    this.context = context;
    this.masterGain = masterGain;
  }

  createReverb(decay: number = 2) {
    const sampleRate = this.context.sampleRate;
    const impulseLength = sampleRate * decay;
    const impulse = this.context.createBuffer(2, impulseLength, sampleRate);

    for (let channel = 0; channel < 2; channel++) {
      const channelData = impulse.getChannelData(channel);
      for (let i = 0; i < impulseLength; i++) {
        channelData[i] =
          (Math.random() * 2 - 1) * Math.pow(1 - i / impulseLength, 2);
      }
    }

    const reverb = this.context.createConvolver();
    reverb.buffer = impulse;
    reverb.connect(this.masterGain);
    return reverb;
  }

  createDelay(delayTime: number = 0.3, feedback: number = 0.3) {
    const delay = this.context.createDelay();
    const feedbackGain = this.context.createGain();

    delay.delayTime.value = delayTime;
    feedbackGain.gain.value = feedback;

    delay.connect(feedbackGain);
    feedbackGain.connect(delay);

    return { delay, feedbackGain };
  }

  createFilter(type: BiquadFilterType, frequency: number = 1000) {
    const filter = this.context.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = frequency;
    return filter;
  }

  createTremolo(frequency: number = 5, depth: number = 0.5) {
    const gain = this.context.createGain();
    const oscillator = this.context.createOscillator();
    const gainMod = this.context.createGain();

    oscillator.frequency.value = frequency;
    gainMod.gain.value = depth;

    oscillator.connect(gainMod);
    gainMod.connect(gain.gain);
    oscillator.start();

    return { tremolo: gain, oscillator };
  }
}
