// Sound, generated in code: a few soft WebAudio bleeps, nothing more. There are no
// audio files to load. Sound starts on (a browser needs a first gesture anyway) and
// the M key toggles it; the current state shows in the corner of the scene.
let context = null;
let muted = false;

function ensureContext() {
  if (!context) {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      context = new AudioContext();
    } catch {
      context = null;
    }
  }
  if (context && context.state === 'suspended') context.resume().catch(() => {});
  return context;
}

function blip(frequency, duration, type, volume) {
  if (muted) return;
  const audio = ensureContext();
  if (!audio) return;
  try {
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = type || 'sine';
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(volume || 0.04, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + duration);
  } catch {
    // Sound is garnish: a failure here never stops the game.
  }
}

/** A soft click for walking and picking things up. */
export function playClick() {
  blip(660, 0.08, 'sine', 0.03);
}

/** A warm two-note chime when a puzzle step lands. */
export function playChime() {
  blip(523, 0.14, 'triangle', 0.05);
  window.setTimeout(() => blip(784, 0.22, 'triangle', 0.05), 90);
}

/** A low note when something is locked or does not fit. */
export function playThud() {
  blip(180, 0.12, 'sine', 0.05);
}

/** The rising arpeggio when the lamp lights. */
export function playFanfare() {
  [523, 659, 784, 1047].forEach((note, i) => {
    window.setTimeout(() => blip(note, 0.3, 'triangle', 0.05), i * 110);
  });
}

export function toggleMuted() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}
