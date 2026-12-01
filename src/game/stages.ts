import type { StageConfig } from './types'

const quick =
  typeof window !== 'undefined' &&
  new URLSearchParams(window.location.search).get('quick') === '1'

function len(full: number, short: number) {
  return quick ? short : full
}

export const STAGES: StageConfig[] = [
  {
    id: 1,
    name: 'First Signal',
    subtitle: 'A message across the city',
    storyBeat:
      'Kashu and Dan feel the pull. Long Distance watches from the skyline, but the first spark still finds its way.',
    length: len(320, 70),
    baseSpeed: 11.5,
    landmark: 'Warm neighborhood lanes & chai carts',
    palette: {
      skyTop: '#9fc4ef',
      skyBottom: '#ffd6ef',
      fog: '#f7d7ea',
      ground: '#d9b48a',
      groundAccent: '#c89b6d',
      building: '#f2b8cf',
      accent: '#ff7eb6',
      light: '#fff1d6',
      ambient: '#ffd0e8',
    },
    obstacleWeights: {
      cone: 3,
      clutter: 2,
      barricade: 1,
      lowBeam: 1,
    },
    spawnGap: [11, 16],
    villain: 'presence',
    introduce: ['jump', 'hearts'],
  },
  {
    id: 2,
    name: 'Busy Roads',
    subtitle: 'Traffic, teasing, and tricks',
    storyBeat:
      'City bustle thickens. Long Distance tosses playful interference across the route — stay sharp, stay soft.',
    length: len(380, 75),
    baseSpeed: 12.8,
    landmark: 'Flyover glow & market chatter',
    palette: {
      skyTop: '#7aa7d9',
      skyBottom: '#ffc4a8',
      fog: '#e8c4b4',
      ground: '#b9a08a',
      groundAccent: '#9f8670',
      building: '#8fb2d8',
      accent: '#ff8a5b',
      light: '#ffe0b8',
      ambient: '#ffc9b0',
    },
    obstacleWeights: {
      barricade: 2,
      cone: 2,
      highSign: 2,
      rolling: 2,
      clutter: 1,
      distanceWave: 1,
    },
    spawnGap: [8.5, 13],
    villain: 'interference',
    introduce: ['slide', 'villain'],
  },
  {
    id: 3,
    name: 'The Long Gap',
    subtitle: 'Love finds a bridge',
    storyBeat:
      'The path opens into longer stretches. Power-ups bloom — a shield, a magnet, a memory of closeness.',
    length: len(420, 80),
    baseSpeed: 13.6,
    landmark: 'Riverbelt greens & evening bridges',
    palette: {
      skyTop: '#6b8fc4',
      skyBottom: '#c9b6ff',
      fog: '#c8b8e8',
      ground: '#7d9b78',
      groundAccent: '#678566',
      building: '#9bb7d8',
      accent: '#c9b6ff',
      light: '#e8ddff',
      ambient: '#d7c7ff',
    },
    obstacleWeights: {
      gap: 3,
      lowBeam: 2,
      highSign: 2,
      barricade: 1,
      distanceWave: 2,
      rolling: 1,
    },
    spawnGap: [7, 11],
    villain: 'interference',
    introduce: ['powerup'],
  },
  {
    id: 4,
    name: 'Almost There',
    subtitle: 'The chase gets personal',
    storyBeat:
      'Long Distance stops teasing and starts chasing. Patterns you can learn — never unfair, never quiet.',
    length: len(460, 85),
    baseSpeed: 14.6,
    landmark: 'Skyline ribbons toward reunion',
    palette: {
      skyTop: '#4d6499',
      skyBottom: '#e89ab8',
      fog: '#b89ab8',
      ground: '#8a7a6c',
      groundAccent: '#726356',
      building: '#6d82b5',
      accent: '#a56cff',
      light: '#ffd0e6',
      ambient: '#c9a0d8',
    },
    obstacleWeights: {
      rolling: 3,
      distanceWave: 3,
      gap: 2,
      highSign: 2,
      barricade: 2,
      lowBeam: 1,
    },
    spawnGap: [6.2, 10],
    villain: 'chase',
  },
  {
    id: 5,
    name: 'One Last Run',
    subtitle: 'Distance can’t catch us',
    storyBeat:
      'One final challenge. Outrun the villain’s last flourish, and the city opens into a pink-sky reunion.',
    length: len(500, 90),
    baseSpeed: 15.4,
    landmark: 'Shared Pune light — not a map, a feeling',
    palette: {
      skyTop: '#3a4f86',
      skyBottom: '#ff9ed0',
      fog: '#d99bb8',
      ground: '#c4a07a',
      groundAccent: '#a98664',
      building: '#ffb6d9',
      accent: '#ff5ea8',
      light: '#ffe6f2',
      ambient: '#ffc2e2',
    },
    obstacleWeights: {
      distanceWave: 4,
      gap: 2,
      rolling: 3,
      barricade: 2,
      highSign: 2,
      lowBeam: 2,
      cone: 1,
    },
    spawnGap: [5.8, 9.2],
    villain: 'finale',
  },
]

export function getStage(id: number): StageConfig {
  return STAGES[Math.max(0, Math.min(STAGES.length - 1, id - 1))]
}
