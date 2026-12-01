import type { CharacterId, Lane } from './types'

export const STORAGE_KEY = 'kashu-dan-runner-v1'
export const LANE_WIDTH = 2.2
export const LANES: Lane[] = [-1, 0, 1]
export const PLAYER_Z = 0
export const LOOK_AHEAD = 48
export const DESPAWN_Z = -8
export const JUMP_VELOCITY = 9.2
export const GRAVITY = -22
export const SLIDE_DURATION = 0.72
export const LANE_LERP = 14
export const COLLISION_Z = 0.95
export const HEART_SCORE = 25
export const DISTANCE_SCORE_RATE = 2.4
export const INVULN_AFTER_HIT = 1.4
export const START_INVULN = 2.2
export const MAGNET_RADIUS = 4.5

export const CHARACTER_META: Record<
  CharacterId,
  {
    name: string
    short: string
    start: string
    goal: string
    color: string
    accent: string
    outfit: string
  }
> = {
  kashu: {
    name: 'Kashu',
    short: 'K',
    start: 'Bibwewadi, Pune',
    goal: 'Running toward Dan in Viman Nagar',
    color: '#ff7eb6',
    accent: '#ffe0c2',
    outfit: '#ff9ec7',
  },
  dan: {
    name: 'Dan',
    short: 'D',
    start: 'Viman Nagar, Pune',
    goal: 'Running toward Kashu in Bibwewadi',
    color: '#1f3a68',
    accent: '#f2c7a0',
    outfit: '#2f5ca8',
  },
}

export const CONTROLS_HELP = [
  { action: 'Move', keys: '← → / A D', touch: 'Left / Right' },
  { action: 'Jump', keys: '↑ / W / Space', touch: 'Jump' },
  { action: 'Slide', keys: '↓ / S', touch: 'Slide' },
  { action: 'Pause', keys: 'Esc / P', touch: 'Pause' },
  { action: 'Restart', keys: 'R', touch: 'Restart' },
]
