import { LOOK_AHEAD } from './constants'
import { getStage } from './stages'
import type {
  Collectible,
  CollectibleKind,
  Lane,
  Obstacle,
  ObstacleKind,
  StageConfig,
} from './types'

let idCounter = 1
export function nextId(prefix: string) {
  idCounter += 1
  return `${prefix}-${idCounter}`
}

export function resetIds() {
  idCounter = 1
}

function pickLane(exclude?: Lane): Lane {
  const lanes: Lane[] = [-1, 0, 1]
  const options = exclude == null ? lanes : lanes.filter((l) => l !== exclude)
  return options[Math.floor(Math.random() * options.length)]
}

function weightedKind(weights: StageConfig['obstacleWeights']): ObstacleKind {
  const entries = Object.entries(weights) as Array<[ObstacleKind, number]>
  const total = entries.reduce((sum, [, w]) => sum + w, 0) || 1
  let roll = Math.random() * total
  for (const [kind, weight] of entries) {
    roll -= weight
    if (roll <= 0) return kind
  }
  return entries[0]?.[0] ?? 'cone'
}

export function createObstacle(
  kind: ObstacleKind,
  lane: Lane,
  z: number,
  telegraph = 0,
): Obstacle {
  return {
    id: nextId('obs'),
    type: 'obstacle',
    kind,
    lane,
    z,
    telegraph,
  }
}

export function createCollectible(
  kind: CollectibleKind,
  lane: Lane,
  z: number,
): Collectible {
  return {
    id: nextId('col'),
    type: 'collectible',
    kind,
    lane,
    z,
  }
}

export type SpawnState = {
  nextSpawnAt: number
  tutorialPowerGiven: boolean
  patternCooldown: number
}

export function initialSpawnState(stageId: number): SpawnState {
  const stage = getStage(stageId)
  return {
    nextSpawnAt: stage.id === 1 ? 28 : 22,
    tutorialPowerGiven: stage.id !== 3,
    patternCooldown: stage.villain === 'none' ? 999 : 26,
  }
}

export function spawnAhead(params: {
  stage: StageConfig
  distance: number
  spawn: SpawnState
  obstacles: Obstacle[]
  collectibles: Collectible[]
}): { obstacles: Obstacle[]; collectibles: Collectible[]; spawn: SpawnState } {
  const { stage, distance } = params
  let { spawn } = params
  const obstacles = [...params.obstacles]
  const collectibles = [...params.collectibles]
  const horizon = distance + LOOK_AHEAD

  while (spawn.nextSpawnAt < horizon) {
    const z = spawn.nextSpawnAt
    const progress = Math.min(1, (z - distance) / stage.length)

    // Heart spark clusters
    if (Math.random() < 0.55) {
      const lane = pickLane()
      collectibles.push(createCollectible('heart', lane, z + 1.2))
      if (Math.random() < 0.35) {
        collectibles.push(createCollectible('heart', pickLane(lane), z + 2.4))
      }
    }

    // Power-up tutorial / occasional drops
    if (!spawn.tutorialPowerGiven && progress > 0.2) {
      collectibles.push(createCollectible('shield', pickLane(), z + 3))
      spawn = { ...spawn, tutorialPowerGiven: true }
    } else if (Math.random() < 0.08 + stage.id * 0.01) {
      const powers: CollectibleKind[] = ['shield', 'magnet', 'dash', 'message']
      collectibles.push(
        createCollectible(powers[Math.floor(Math.random() * powers.length)], pickLane(), z + 2.8),
      )
    }

    // Villain pattern packs
    if (
      (stage.villain === 'chase' || stage.villain === 'finale' || stage.villain === 'interference') &&
      z > spawn.patternCooldown
    ) {
      const patternZ = z + 4
      if (stage.villain === 'finale' && Math.random() < 0.5) {
        // Sweep: consecutive obstacles across lanes with telegraph
        obstacles.push(createObstacle('distanceWave', -1, patternZ, 0.8))
        obstacles.push(createObstacle('distanceWave', 0, patternZ + 2.2, 0.8))
        obstacles.push(createObstacle('distanceWave', 1, patternZ + 4.4, 0.8))
        obstacles.push(createObstacle('gap', pickLane(), patternZ + 7))
      } else if (stage.villain === 'chase') {
        const safe = pickLane()
        for (const lane of [-1, 0, 1] as Lane[]) {
          if (lane !== safe) {
            obstacles.push(createObstacle('distanceWave', lane, patternZ, 0.7))
          }
        }
        obstacles.push(createObstacle('rolling', pickLane(safe), patternZ + 5))
      } else {
        obstacles.push(createObstacle('distanceWave', pickLane(), patternZ, 0.55))
        obstacles.push(createObstacle('barricade', pickLane(), patternZ + 3.5))
      }
      spawn = {
        ...spawn,
        patternCooldown: z + (stage.villain === 'finale' ? 22 : 28),
        nextSpawnAt: z + (stage.spawnGap[0] + stage.spawnGap[1]) / 2 + 6,
      }
      continue
    }

    // Standard obstacle set
    const kind = weightedKind(stage.obstacleWeights)
    const lane = pickLane()
    obstacles.push(createObstacle(kind, lane, z, kind === 'distanceWave' ? 0.45 : 0))

    // Companion obstacle on harder stages
    if (stage.id >= 3 && Math.random() < 0.22 + stage.id * 0.03) {
      const other = pickLane(lane)
      const companion: ObstacleKind =
        kind === 'gap' ? 'cone' : kind === 'highSign' ? 'lowBeam' : 'cone'
      obstacles.push(createObstacle(companion, other, z + 0.6))
    }

    const gap =
      stage.spawnGap[0] +
      Math.random() * (stage.spawnGap[1] - stage.spawnGap[0]) -
      progress * 0.8
    spawn = { ...spawn, nextSpawnAt: z + Math.max(4.8, gap) }
  }

  return { obstacles, collectibles, spawn }
}
