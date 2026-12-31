// Live Spoken Voice & Phone Ringtone Engine (100% browser-native, zero API cost, works on mobile & desktop!)

let ringInterval: number | null = null;
let audioCtx: AudioContext | null = null;

function getAudio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
}

/** Realistic dual-tone smartphone ringtone + subtle mobile vibration */
export function startPhoneRing() {
  stopPhoneRing();
  const playBurst = () => {
    const c = getAudio();
    if (!c) return;
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate([220, 120, 220]);
      } catch {
        // ignore vibration unsupported
      }
    }
    const freqs = [440, 480];
    freqs.forEach((f) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, c.currentTime);
      gain.gain.setValueAtTime(0.06, c.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.65);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(c.currentTime);
      osc.stop(c.currentTime + 0.68);
    });
  };
  playBurst();
  ringInterval = window.setInterval(playBurst, 1450);
}

export function stopPhoneRing() {
  if (ringInterval !== null) {
    window.clearInterval(ringInterval);
    ringInterval = null;
  }
}

export function playCountdownTick() {
  const c = getAudio();
  if (!c) return;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(760, c.currentTime);
  gain.gain.setValueAtTime(0.035, c.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.05);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(c.currentTime);
  osc.stop(c.currentTime + 0.055);
}

export function playBetrayalSting() {
  const c = getAudio();
  if (!c) return;
  [220, 185, 138].forEach((freq, idx) => {
    const t = c.currentTime + idx * 0.11;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t);
    osc.stop(t + 0.25);
  });
}

/** Speaks the caller's line out loud using browser AI SpeechSynthesis with distinct caller voice tuning! */
export function speakCallerLine(
  text: string,
  voiceProfile: 'mummy' | 'senator' | 'spindoctor',
  onEnd?: () => void
) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return;
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  const voices = window.speechSynthesis.getVoices();
  const enVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));

  if (voiceProfile === 'mummy') {
    utter.pitch = 1.18;
    utter.rate = 0.98;
    const fem = enVoices.find((v) => /female|zira|samantha|victoria|google uk english female/i.test(v.name));
    if (fem) utter.voice = fem;
  } else if (voiceProfile === 'senator') {
    utter.pitch = 0.78;
    utter.rate = 0.92;
    const deep = enVoices.find((v) => /david|daniel|male|google uk english male/i.test(v.name));
    if (deep) utter.voice = deep;
  } else {
    utter.pitch = 1.02;
    utter.rate = 1.1;
  }

  utter.onend = () => onEnd?.();
  utter.onerror = () => onEnd?.();
  window.speechSynthesis.speak(utter);
}

export function stopSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
