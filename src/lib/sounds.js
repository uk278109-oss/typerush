let audioContext;
export function playSound(kind = "click") {
  try {
    if (localStorage.getItem("tr-sound-enabled") === "0") return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    audioContext ||= new AudioCtx();
    if (audioContext.state === "suspended") audioContext.resume();
    const now = audioContext.currentTime;
    const presets = {
      click: [520, 0.045, "sine"], key: [680, 0.025, "triangle"],
      start: [420, 0.14, "triangle"], correct: [880, 0.11, "sine"],
      wrong: [170, 0.12, "square"], combo: [1180, 0.12, "sine"],
      level: [660, 0.24, "triangle"], reward: [1040, 0.18, "sine"],
      finish: [740, 0.32, "sine"]
    };
    const [frequency, duration, wave] = presets[kind] || presets.click;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(frequency, now);
    if (["level", "reward", "combo", "finish"].includes(kind)) oscillator.frequency.exponentialRampToValueAtTime(frequency * 1.55, now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(kind === "key" ? 0.035 : 0.075, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain); gain.connect(audioContext.destination);
    oscillator.start(now); oscillator.stop(now + duration + 0.02);
  } catch { /* Audio is optional; gameplay must work without it. */ }
}
