export type SoundType = "rain" | "waves" | "coffee" | "wind";

type NoiseColor = "white" | "pink" | "brown";

type ActiveGraph = {
  gain: GainNode;
  dispose: () => void;
};

const BASE_GAIN: Record<SoundType, number> = {
  rain: 0.35,
  waves: 0.5,
  coffee: 0.25,
  wind: 0.4,
};

let sharedContext: AudioContext | null = null;

export function getAudioContext(): AudioContext {
  if (!sharedContext) {
    sharedContext = new AudioContext();
  }
  if (sharedContext.state === "suspended") {
    sharedContext.resume();
  }
  return sharedContext;
}

function createNoiseBuffer(context: AudioContext, color: NoiseColor): AudioBuffer {
  const bufferSize = context.sampleRate * 2;
  const buffer = context.createBuffer(1, bufferSize, context.sampleRate);
  const data = buffer.getChannelData(0);

  if (color === "white") {
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
  } else if (color === "pink") {
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      const pink = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      b6 = white * 0.115926;
      data[i] = pink * 0.11;
    }
  } else {
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 3.5;
    }
  }

  return buffer;
}

/** Builds the noise/filter/LFO graph for one ambient sound and connects it to `gain`. */
function connectVoice(
  type: SoundType,
  context: AudioContext,
  gain: GainNode,
  cleanup: Array<() => void>
) {
  function noiseSource(color: NoiseColor) {
    const source = context.createBufferSource();
    source.buffer = createNoiseBuffer(context, color);
    source.loop = true;
    source.start();
    cleanup.push(() => source.stop());
    return source;
  }

  function lfo(frequency: number, depth: number, param: AudioParam, center: number) {
    const osc = context.createOscillator();
    osc.frequency.value = frequency;
    const depthGain = context.createGain();
    depthGain.gain.value = depth;
    osc.connect(depthGain);
    depthGain.connect(param);
    param.value = center;
    osc.start();
    cleanup.push(() => osc.stop());
  }

  if (type === "rain") {
    const source = noiseSource("white");
    const highpass = context.createBiquadFilter();
    highpass.type = "highpass";
    highpass.frequency.value = 900;
    const lowpass = context.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = 7000;
    source.connect(highpass);
    highpass.connect(lowpass);
    lowpass.connect(gain);
  } else if (type === "waves") {
    const source = noiseSource("brown");
    const lowpass = context.createBiquadFilter();
    lowpass.type = "lowpass";
    source.connect(lowpass);
    lowpass.connect(gain);
    lfo(0.12, 250, lowpass.frequency, 400);
  } else if (type === "coffee") {
    const source = noiseSource("pink");
    const bandpass = context.createBiquadFilter();
    bandpass.type = "bandpass";
    bandpass.frequency.value = 1200;
    bandpass.Q.value = 0.6;
    source.connect(bandpass);
    bandpass.connect(gain);
  } else {
    const source = noiseSource("pink");
    const lowpass = context.createBiquadFilter();
    lowpass.type = "lowpass";
    source.connect(lowpass);
    lowpass.connect(gain);
    lfo(0.07, 500, lowpass.frequency, 800);
  }
}

export function startAmbientSound(
  type: SoundType,
  volumePercent: number
): ActiveGraph {
  const context = getAudioContext();
  const gain = context.createGain();
  gain.gain.value = (volumePercent / 100) * BASE_GAIN[type];
  gain.connect(context.destination);

  const cleanup: Array<() => void> = [];
  connectVoice(type, context, gain, cleanup);

  return {
    gain,
    dispose: () => {
      cleanup.forEach((fn) => fn());
      gain.disconnect();
    },
  };
}

export function setAmbientVolume(
  graph: ActiveGraph,
  type: SoundType,
  volumePercent: number
) {
  const context = getAudioContext();
  graph.gain.gain.setTargetAtTime(
    (volumePercent / 100) * BASE_GAIN[type],
    context.currentTime,
    0.05
  );
}
