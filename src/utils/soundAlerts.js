/**
 * Real-Time Audio Chime Synthesizer for HotelCRM
 * Uses Web Audio API to create a crisp, professional hotel front-desk bell chime.
 * Requires 0 external audio files, operates offline, and never fails due to 404 assets.
 */

let audioCtx = null;

const getAudioContext = () => {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
};

// Check if sound alerts are enabled (defaults to true)
export const isSoundAlertsEnabled = () => {
  try {
    const val = localStorage.getItem('hotelcrm_sound_enabled');
    return val === null ? true : val === 'true';
  } catch {
    return true;
  }
};

export const setSoundAlertsEnabled = (enabled) => {
  try {
    localStorage.setItem('hotelcrm_sound_enabled', enabled ? 'true' : 'false');
  } catch {}
};

/**
 * Plays a resonant, dual-tone hotel reservation bell chime
 * Harmonious C5 -> E5 -> G5 -> C6 arpeggio chord
 */
export const playBookingChimeSound = () => {
  if (!isSoundAlertsEnabled()) return;

  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Resonant chime bell frequencies (Hz) & start offsets (sec)
    const bellNotes = [
      { freq: 523.25, time: 0.00, duration: 0.55, gain: 0.28 }, // C5
      { freq: 659.25, time: 0.08, duration: 0.65, gain: 0.32 }, // E5
      { freq: 783.99, time: 0.16, duration: 0.75, gain: 0.36 }, // G5
      { freq: 1046.50, time: 0.24, duration: 0.95, gain: 0.42 }, // C6 (sparkling top bell)
      { freq: 2093.00, time: 0.24, duration: 0.35, gain: 0.08 }, // C7 harmonic shimmer
    ];

    bellNotes.forEach(({ freq, time, duration, gain }) => {
      const startTime = now + time;
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      // Sine tone for pure metallic chime
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      // Attack & exponential decay envelope
      gainNode.gain.setValueAtTime(0.0001, startTime);
      gainNode.gain.exponentialRampToValueAtTime(gain, startTime + 0.025);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + duration);
    });
  } catch (err) {
    console.warn('Unable to play audio chime (browser policy or unsupported):', err);
  }
};

/**
 * Interactive test chime trigger to test sound and unlock AudioContext
 */
export const testBookingChime = () => {
  const ctx = getAudioContext();
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().then(() => playBookingChimeSound());
  } else {
    playBookingChimeSound();
  }
};
