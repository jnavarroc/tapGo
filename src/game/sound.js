/**
 * TapGo — Procedural Sound Module
 *
 * Generates all game sounds using zzfx (included in LittleJS) and AudioContext.
 * No external audio files needed — all sounds are synthesized at runtime.
 *
 * Usage (inside LittleJS game loop):
 *   import { playTap, playScore, playGameOver, playMenuSelect, playLevelUp, playCollision } from './sound';
 *
 * zzfx params: [volume, randomness, frequency, attack, sustain, release, shape, shapeCurve, slide,
 *               deltaSlide, pitchJump, pitchJumpTime, repeatTime, noise, modulation, bitCrush, delay, sustainVolume, decay, tremolo]
 */

// ============================================================
// zzfx micro — sound synthesis function (from LittleJS/zzfx)
// If LittleJS is loaded globally, use its zzfx. Otherwise, this
// standalone micro version is used as fallback.
// ============================================================

let audioCtx;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

// Minimal zzfx implementation (fallback if LittleJS zzfx not available)
function zzfxMicro(
  volume = 1,
  randomness = 0.05,
  frequency = 220,
  attack = 0,
  sustain = 0,
  release = 0.1,
  shape = 0,
  shapeCurve = 1,
  slide = 0,
  deltaSlide = 0,
  pitchJump = 0,
  pitchJumpTime = 0,
  repeatTime = 0,
  noise = 0,
  modulation = 0,
  bitCrush = 0,
  delay = 0,
  sustainVolume = 1,
  decay = 0,
  tremolo = 0
) {
  const ctx = getAudioContext();
  const sampleRate = ctx.sampleRate;
  const PI2 = Math.PI * 2;

  let startSlide = (slide *= (500 * PI2) / sampleRate / sampleRate);
  let startFrequency = (frequency *=
    ((1 + randomness * 2 * Math.random() - randomness) * PI2) / sampleRate);
  let b = [];
  let t = 0,
    tm = 0,
    f = 0,
    num = 0,
    sign = 1;

  attack = attack * sampleRate + 9;
  decay = decay * sampleRate;
  sustain = sustain * sampleRate;
  release = release * sampleRate;
  delay = delay * sampleRate;

  const length = attack + decay + sustain + release + delay;

  for (let i = 0; i < length; i++) {
    // Generate sample
    if (i < attack) {
      num = i / attack; // attack ramp
    } else if (i < attack + decay) {
      num = 1 - ((i - attack) / decay) * (1 - sustainVolume); // decay
    } else if (i < attack + decay + sustain) {
      num = sustainVolume; // sustain
    } else {
      num = sustainVolume * (1 - (i - attack - decay - sustain) / release); // release
    }

    // Frequency
    f = frequency * (1 + tremolo * Math.sin(PI2 * i / sampleRate / 0.1));
    frequency += slide += deltaSlide;

    // Pitch jump
    if (pitchJump && ++tm > pitchJumpTime * sampleRate) {
      frequency += pitchJump * PI2 / sampleRate;
      startFrequency += pitchJump * PI2 / sampleRate;
      tm = 0;
      if (repeatTime) {
        // Reset for repeat
      }
    }

    // Shape
    t += f;
    let sample;
    if (shape === 0) {
      sample = Math.sin(t); // Sine
    } else if (shape === 1) {
      sample = t % PI2 > Math.PI ? 1 : -1; // Square
    } else if (shape === 2) {
      sample = 1 - (2 * (t % PI2)) / PI2; // Sawtooth
    } else if (shape === 3) {
      sample = ((t % PI2) < Math.PI)
        ? (t % PI2) / Math.PI * 2 - 1
        : 3 - (t % PI2) / Math.PI * 2; // Triangle
    } else {
      sample = Math.sin(t) * Math.pow(Math.abs(Math.sin(t)), shapeCurve); // Custom
    }

    // Noise
    if (noise) {
      sample += noise * (Math.random() * 2 - 1);
    }

    // Bit crush
    if (bitCrush) {
      sample =
        Math.round(sample * Math.pow(2, bitCrush)) / Math.pow(2, bitCrush);
    }

    b.push(num * sample * volume);
  }

  return b;
}

function playBuffer(samples) {
  const ctx = getAudioContext();
  const buffer = ctx.createBuffer(1, samples.length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) {
    data[i] = samples[i];
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(ctx.destination);
  source.start();
  return source;
}

function play(params) {
  // Use LittleJS zzfx if available, otherwise fallback
  if (typeof zzfx === 'function') {
    zzfx(...params);
  } else {
    const samples = zzfxMicro(...params);
    playBuffer(samples);
  }
}

// ============================================================
// Sound definitions — tuned for pastel cartoon game feel
// ============================================================

/**
 * Tap/Jump sound — short, bright, bouncy pop
 */
export function playTap() {
  play([0.5, 0.05, 660, 0, 0.04, 0.1, 0, 1.5, 0, 0, 200, 0.02, 0, 0, 0, 0, 0, 0.8, 0.02, 0]);
}

/**
 * Score point — cheerful ascending sparkle
 */
export function playScore() {
  play([0.4, 0.02, 880, 0, 0.05, 0.15, 0, 1, 0, 0, 400, 0.04, 0, 0, 0, 0, 0, 0.7, 0.01, 0]);
}

/**
 * Collision/Hit — soft thud with crunch
 */
export function playCollision() {
  play([0.6, 0.1, 120, 0, 0.06, 0.2, 3, 1, 0, 0, 0, 0, 0, 0.4, 0, 0.5, 0, 0.5, 0.1, 0]);
}

/**
 * Game Over — descending sad tone
 */
export function playGameOver() {
  play([0.5, 0.05, 440, 0.02, 0.2, 0.4, 0, 1, -5, 0, -200, 0.15, 0, 0, 0, 0, 0, 0.6, 0.1, 0]);
}

/**
 * Menu select — soft click with resonance
 */
export function playMenuSelect() {
  play([0.3, 0.02, 520, 0, 0.02, 0.08, 0, 1.2, 0, 0, 150, 0.01, 0, 0, 0, 0, 0, 0.9, 0, 0]);
}

/**
 * Level up / Speed increase — ascending triumphant arpeggio
 */
export function playLevelUp() {
  play([0.4, 0.02, 440, 0, 0.08, 0.2, 0, 1, 10, 2, 300, 0.08, 0.1, 0, 0, 0, 0, 0.7, 0.02, 0]);
}

/**
 * Countdown tick — short metronome-like click
 */
export function playCountdown() {
  play([0.3, 0, 800, 0, 0.01, 0.05, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0]);
}

/**
 * Countdown final (Go!) — bright burst
 */
export function playCountdownGo() {
  play([0.6, 0.02, 660, 0, 0.08, 0.15, 0, 1.5, 5, 0, 400, 0.03, 0, 0, 0, 0, 0, 0.8, 0.02, 0]);
}

/**
 * New high score — triumphant fanfare
 */
export function playHighScore() {
  // Play 3 ascending notes with slight delay via setTimeout
  play([0.5, 0.02, 523, 0, 0.1, 0.15, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.7, 0.02, 0]);
  setTimeout(() => {
    play([0.5, 0.02, 659, 0, 0.1, 0.15, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.7, 0.02, 0]);
  }, 150);
  setTimeout(() => {
    play([0.6, 0.02, 880, 0, 0.15, 0.3, 0, 1, 0, 0, 200, 0.05, 0, 0, 0, 0, 0, 0.8, 0.05, 0]);
  }, 300);
}

/**
 * Whoosh — obstacle passing nearby
 */
export function playWhoosh() {
  play([0.2, 0.1, 200, 0, 0.05, 0.1, 3, 1, 20, -10, 0, 0, 0, 0.6, 0, 0, 0, 0.3, 0.05, 0]);
}

// ============================================================
// Sound state management
// ============================================================

let soundEnabled = true;

/**
 * Toggle sound on/off
 */
export function toggleSound() {
  soundEnabled = !soundEnabled;
  return soundEnabled;
}

/**
 * Check if sound is enabled
 */
export function isSoundEnabled() {
  return soundEnabled;
}

/**
 * Initialize audio context (call on first user interaction)
 * Required by browsers that block autoplay.
 */
export function initAudio() {
  const ctx = getAudioContext();
  if (ctx.state === 'suspended') {
    ctx.resume();
  }
}
