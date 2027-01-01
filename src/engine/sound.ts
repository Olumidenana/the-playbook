// Pure Web Audio API tactile Monopoly sounds (zero external MP3 files needed!)
let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) ctx = new AudioCtx();
  }
  if (ctx && ctx.state === 'suspended') {
    void ctx.resume();
  }
  return ctx;
}

export function playDiceRoll() {
  const c = getCtx();
  if (!c) return;
  // Decelerating physical ivory-on-felt clacks matching the 0.9s 3D bounce curve
  const offsets = [0, 0.055, 0.12, 0.195, 0.29, 0.42, 0.56, 0.71, 0.83];
  offsets.forEach((offset, idx) => {
    const t = c.currentTime + offset;
    const isLanding = idx >= offsets.length - 2;
    const vol = isLanding ? 0.11 : 0.07 + Math.random() * 0.04;

    // Resonant ivory body tap
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'triangle';
    const baseFreq = isLanding ? 150 + idx * 14 : 210 + Math.random() * 170;
    osc.frequency.setValueAtTime(baseFreq, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(85, baseFreq * 0.55), t + 0.045);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.052);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t);
    osc.stop(t + 0.056);

    // Subtle crisp transient click
    const clickLen = Math.floor(c.sampleRate * 0.014);
    const buffer = c.createBuffer(1, clickLen, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let j = 0; j < clickLen; j++) {
      data[j] = (Math.random() * 2 - 1) * (1 - j / clickLen);
    }
    const noise = c.createBufferSource();
    noise.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100 + Math.random() * 900, t);
    filter.Q.setValueAtTime(1.8, t);
    const nGain = c.createGain();
    nGain.gain.setValueAtTime(vol * 0.55, t);
    nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.015);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(c.destination);
    noise.start(t);
  });
}

export function playTokenHop(stepIndex: number) {
  const c = getCtx();
  if (!c) return;
  const t = c.currentTime;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(340 + stepIndex * 28, t);
  gain.gain.setValueAtTime(0.08, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(t);
  osc.stop(t + 0.07);
}

export function playStamp(kind: 'reform' | 'palliative' | 'playbook') {
  const c = getCtx();
  if (!c) return;
  const t = c.currentTime;
  const osc = c.createOscillator();
  const gain = c.createGain();
  if (kind === 'reform') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, t);
    osc.frequency.exponentialRampToValueAtTime(660, t + 0.14);
  } else if (kind === 'palliative') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, t);
    osc.frequency.exponentialRampToValueAtTime(280, t + 0.14);
  } else {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.exponentialRampToValueAtTime(72, t + 0.22);
  }
  gain.gain.setValueAtTime(0.11, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(t);
  osc.stop(t + 0.25);
}
