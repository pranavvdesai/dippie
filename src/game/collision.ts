import { COLLISION_Z } from './constants'
import type { Lane, Obstacle, ObstacleKind } from './types'

export type PlayerCollisionState = {
  lane: Lane
  y: number
  sliding: boolean
  invulnerable: boolean
  shielded: boolean
}

export function obstacleRequires(kind: ObstacleKind): {
  jump?: boolean
  slide?: boolean
  laneChange?: boolean
} {
  switch (kind) {
    case 'lowBeam':
    case 'clutter':
    case 'cone':
      return { jump: true }
    case 'highSign':
      return { slide: true }
    case 'gap':
      return { jump: true }
    case 'barricade':
    case 'rolling':
    case 'distanceWave':
      return { laneChange: true, jump: true }
    default:
      return { laneChange: true }
  }
}

export function isObstacleDangerous(
  obstacle: Obstacle,
  player: PlayerCollisionState,
  playerZ: number,
): boolean {
  if (obstacle.hit || obstacle.collected) return false
  const dz = obstacle.z - playerZ
  if (dz < -0.35 || dz > COLLISION_Z) return false
  if (obstacle.lane !== player.lane) return false

  const needs = obstacleRequires(obstacle.kind)

  if (obstacle.kind === 'gap') {
    // Must be airborne enough — generous window
    return player.y < 0.95
  }

  if (needs.slide && player.sliding && player.y < 0.45) {
    return false
  }

  if (needs.jump && !needs.laneChange && player.y > 0.7) {
    return false
  }

  if (needs.jump && needs.laneChange && player.y > 1.15) {
    return false
  }

  if (needs.slide && !player.sliding && player.y < 0.9) {
    return true
  }

  if (player.sliding && (obstacle.kind === 'lowBeam' || obstacle.kind === 'cone')) {
    // Sliding under low things is fine; sliding into barricade is not
    return false
  }

  return true
}

export type CollisionResult =
  | { type: 'none' }
  | { type: 'blocked'; absorbed: boolean }
  | { type: 'hit' }
