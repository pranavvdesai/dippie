export type SfxName =
  | 'jump'
  | 'slide'
  | 'lane'
  | 'heart'
  | 'power'
  | 'hit'
  | 'shield'
  | 'stage'
  | 'villain'
  | 'ui'
  | 'reunion'
  | 'foot'

type AudioApi = {
  primed: boolean
  muted: boolean
  ctx: AudioContext | null
  music: HTMLAudioElement | null
}

const state: AudioApi = {
  primed: false,
  muted: false,
  ctx: null,
  music: null,
}

function ensureCtx() {
  if (!state.ctx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    state.ctx = new Ctx()
  }
  if (state.ctx.state === 'suspended') {
    void state.ctx.resume()
  }
  return state.ctx
}

export function setMuted(muted: boolean) {
  state.muted = muted
  if (state.music) state.music.muted = muted
  if (muted && state.music) state.music.pause()
}

export function isMuted() {
  return state.muted
}

export async function primeAudio() {
  const ctx = ensureCtx()
  state.primed = true
  if (!state.music) {
    const music = new Audio('/music/heartwarming.mp3')
    music.loop = true
    music.preload = 'auto'
    music.volume = 0.72
    music.muted = state.muted
    state.music = music
  }
  try {
    const music = state.music
    music.muted = true
    await music.play()
    music.pause()
    music.currentTime = 0
    music.muted = state.muted
  } catch {
    // Browser may still require a later gesture for music.
  }
  return ctx
}

function tone(
  freq: number,
  duration: number,
  type: OscillatorType,
  gain = 0.08,
  slideTo?: number,
) {
  if (state.muted) return
  const ctx = ensureCtx()
  const osc = ctx.createOscillator()
  const amp = ctx.createGain()
  osc.type = type
  osc.frequency.value = freq
  if (slideTo != null) {
    osc.frequency.linearRampToValueAtTime(slideTo, ctx.currentTime + duration)
  }
  amp.gain.value = gain
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration)
  osc.connect(amp)
  amp.connect(ctx.destination)
  osc.start()
  osc.stop(ctx.currentTime + duration + 0.02)
}

function noiseBurst(duration: number, gain = 0.05) {
  if (state.muted) return
  const ctx = ensureCtx()
  const bufferSize = Math.floor(ctx.sampleRate * duration)
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < bufferSize; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize)
  }
  const src = ctx.createBufferSource()
  const amp = ctx.createGain()
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 900
  src.buffer = buffer
  amp.gain.value = gain
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration)
  src.connect(filter)
  filter.connect(amp)
  amp.connect(ctx.destination)
  src.start()
}

export function playSfx(name: SfxName) {
  if (!state.primed && name !== 'ui') {
    // Still try — priming happens on first gesture.
    void primeAudio()
  }

  switch (name) {
    case 'jump':
      tone(320, 0.12, 'triangle', 0.07, 520)
      break
    case 'slide':
      noiseBurst(0.14, 0.045)
      tone(180, 0.1, 'sine', 0.04, 90)
      break
    case 'lane':
      tone(420, 0.05, 'sine', 0.035)
      break
    case 'heart':
      tone(660, 0.08, 'sine', 0.06)
      tone(880, 0.12, 'triangle', 0.04)
      break
    case 'power':
      tone(520, 0.1, 'square', 0.04, 760)
      tone(760, 0.16, 'triangle', 0.05)
      break
    case 'hit':
      noiseBurst(0.2, 0.08)
      tone(140, 0.18, 'sawtooth', 0.05, 60)
      break
    case 'shield':
      tone(500, 0.2, 'sine', 0.05, 240)
      break
    case 'stage':
      tone(392, 0.12, 'triangle', 0.06)
      tone(523, 0.14, 'triangle', 0.05)
      tone(659, 0.22, 'sine', 0.05)
      break
    case 'villain':
      tone(110, 0.28, 'sawtooth', 0.045, 70)
      noiseBurst(0.25, 0.04)
      break
    case 'ui':
      tone(540, 0.06, 'sine', 0.04)
      break
    case 'reunion':
      tone(392, 0.18, 'sine', 0.05)
      tone(523, 0.22, 'triangle', 0.05)
      tone(659, 0.3, 'sine', 0.045)
      tone(784, 0.4, 'triangle', 0.04)
      break
    case 'foot':
      noiseBurst(0.04, 0.02)
      break
    default:
      break
  }
}

export async function playReunionMusic() {
  await primeAudio()
  if (!state.music || state.muted) return false
  try {
    state.music.currentTime = 0
    state.music.muted = false
    await state.music.play()
    return true
  } catch {
    return false
  }
}

export function stopMusic() {
  if (!state.music) return
  state.music.pause()
  state.music.currentTime = 0
}
