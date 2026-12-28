/** 音效全部用 WebAudio 即時合成，不載入音檔。 */
const MUTE_KEY = 'emberstair.muted.v1';

const store = () => {
  if (typeof window === 'undefined') return null;
  try {
    return window.CGBridge?.storage ?? window.localStorage;
  } catch {
    return null;
  }
};

let audio = null;
let muted = null;

export const isMuted = () => {
  if (muted === null) {
    try {
      muted = store()?.getItem(MUTE_KEY) === '1';
    } catch {
      muted = false;
    }
  }
  return muted;
};

export const setMuted = (next) => {
  muted = next;
  try {
    store()?.setItem(MUTE_KEY, next ? '1' : '0');
  } catch {
    // 無法寫入儲存空間時，靜音設定只在這次開啟期間有效。
  }
};

const context = () => {
  const Ctor = typeof window === 'undefined' ? null : window.AudioContext ?? window.webkitAudioContext;
  if (!Ctor) return null;
  audio ??= new Ctor();
  if (audio.state === 'suspended') audio.resume().catch(() => {});
  return audio;
};

/** 廣告播放前後呼叫：暫停時整個音訊環境停下，不會有尾音。 */
export const pauseAudio = () => audio?.suspend().catch(() => {});
export const resumeAudio = () => audio?.resume().catch(() => {});

const envelope = (ctx, at, peak, length) => {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(peak, at + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  gain.connect(ctx.destination);
  return gain;
};

const tone = (ctx, { from, to = from, length, peak = 0.12, type = 'triangle', delay = 0 }) => {
  const at = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(from, at);
  osc.frequency.exponentialRampToValueAtTime(to, at + length);
  osc.connect(envelope(ctx, at, peak, length));
  osc.start(at);
  osc.stop(at + length);
};

const noise = (ctx, { cutoff, length, peak = 0.14, delay = 0, type = 'lowpass' }) => {
  const at = ctx.currentTime + delay;
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = cutoff;
  source.connect(filter);
  filter.connect(envelope(ctx, at, peak, length));
  source.start(at);
};

const SOUNDS = {
  card: (c) => noise(c, { cutoff: 2600, length: 0.09, peak: 0.07, type: 'bandpass' }),
  hit: (c) => { noise(c, { cutoff: 900, length: 0.14, peak: 0.24 }); tone(c, { from: 190, to: 55, length: 0.16, peak: 0.22 }); },
  hurt: (c) => { noise(c, { cutoff: 500, length: 0.2, peak: 0.26 }); tone(c, { from: 120, to: 42, length: 0.24, peak: 0.26, type: 'square' }); },
  blocked: (c) => { tone(c, { from: 720, to: 540, length: 0.12, peak: 0.09, type: 'square' }); noise(c, { cutoff: 3200, length: 0.06, peak: 0.09, type: 'highpass' }); },
  block: (c) => tone(c, { from: 260, to: 420, length: 0.16, peak: 0.13 }),
  burn: (c) => noise(c, { cutoff: 1500, length: 0.26, peak: 0.13, type: 'bandpass' }),
  buff: (c) => { tone(c, { from: 392, length: 0.1, peak: 0.09 }); tone(c, { from: 588, length: 0.16, peak: 0.09, delay: 0.07 }); },
  debuff: (c) => tone(c, { from: 330, to: 165, length: 0.24, peak: 0.1, type: 'sawtooth' }),
  heal: (c) => [523, 659, 784].forEach((from, i) => tone(c, { from, length: 0.16, peak: 0.08, type: 'sine', delay: i * 0.06 })),
  die: (c) => { noise(c, { cutoff: 700, length: 0.42, peak: 0.2 }); tone(c, { from: 240, to: 40, length: 0.42, peak: 0.16 }); },
  coin: (c) => { tone(c, { from: 1046, length: 0.08, peak: 0.08 }); tone(c, { from: 1568, length: 0.18, peak: 0.08, delay: 0.06 }); },
  step: (c) => tone(c, { from: 180, to: 240, length: 0.12, peak: 0.12 }),
  deny: (c) => tone(c, { from: 150, to: 130, length: 0.12, peak: 0.09, type: 'square' }),
};

/** 播放一個音效；玩家靜音、平台靜音或不支援 WebAudio 時不出聲。 */
export const sfx = (name) => {
  if (isMuted() || (typeof window !== 'undefined' && (window.CGBridge?.isMuted || window.CGBridge?.adActive))) return;
  const ctx = context();
  if (ctx && SOUNDS[name]) SOUNDS[name](ctx);
};
