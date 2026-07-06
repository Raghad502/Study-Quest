let audioCtx = null

function getContext() {
  if (typeof window === 'undefined') return null
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (!AudioContextClass) return null
    audioCtx = new AudioContextClass()
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume()
  }
  return audioCtx
}

function playTone(freq, duration, { type = 'square', startTime = 0, gain = 0.15, glideTo } = {}) {
  const ctx = getContext()
  if (!ctx) return

  const osc = ctx.createOscillator()
  const gainNode = ctx.createGain()
  osc.type = type

  const at = ctx.currentTime + startTime
  osc.frequency.setValueAtTime(freq, at)
  if (glideTo) {
    osc.frequency.exponentialRampToValueAtTime(glideTo, at + duration)
  }

  gainNode.gain.setValueAtTime(gain, at)
  gainNode.gain.exponentialRampToValueAtTime(0.001, at + duration)

  osc.connect(gainNode)
  gainNode.connect(ctx.destination)
  osc.start(at)
  osc.stop(at + duration + 0.02)
}

export function unlockAudio() {
  getContext()
}

export function playJumpSound() {
  playTone(420, 0.14, { type: 'square', glideTo: 840, gain: 0.12 })
}

export function playCoinSound() {
  playTone(988, 0.08, { type: 'square', gain: 0.15 })
  playTone(1319, 0.16, { type: 'square', startTime: 0.08, gain: 0.15 })
}

export function playTaskCompleteJingle() {
  const notes = [523, 659, 784, 1047]
  notes.forEach((freq, i) => {
    playTone(freq, 0.2, { type: 'square', startTime: i * 0.12, gain: 0.16 })
  })
}

export function playFailSound() {
  playTone(320, 0.45, { type: 'sawtooth', glideTo: 70, gain: 0.14 })
}

// Noise burst (white noise through a quick decay) layered with a falling
// oscillator "thud" - the initial impact when HP hits zero, played once
// alongside the game-over jingle rather than repeated on every hit.
export function playCrashFx() {
  const ctx = getContext()
  if (!ctx) return

  const duration = 0.35
  const bufferSize = Math.floor(ctx.sampleRate * duration)
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize)
  }

  const noise = ctx.createBufferSource()
  noise.buffer = buffer
  const noiseGain = ctx.createGain()
  noiseGain.gain.setValueAtTime(0.3, ctx.currentTime)
  noiseGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)
  noise.connect(noiseGain)
  noiseGain.connect(ctx.destination)
  noise.start()
  noise.stop(ctx.currentTime + duration)

  playTone(150, 0.3, { type: 'sawtooth', glideTo: 40, gain: 0.25 })
}

// Down-tempo 8-bit "Game Over" melody: a slow descending run followed by a
// low resolving note, distinct from the quick playFailSound stinger used on
// regular hits. Fired once on the HP-reaches-0 transition.
export function playGameOverJingle() {
  const notes = [
    { freq: 392, duration: 0.28 }, // G4
    { freq: 349, duration: 0.28 }, // F4
    { freq: 311, duration: 0.28 }, // Eb4
    { freq: 294, duration: 0.28 }, // D4
    { freq: 262, duration: 0.6 }, // C4 (resolve, held)
  ]
  let t = 0.15
  notes.forEach(({ freq, duration }) => {
    playTone(freq, duration, { type: 'triangle', startTime: t, gain: 0.18 })
    playTone(freq / 2, duration, { type: 'square', startTime: t, gain: 0.08 })
    t += duration * 0.85
  })
}
