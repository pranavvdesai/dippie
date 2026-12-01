import {
  DESPAWN_Z,
  DISTANCE_SCORE_RATE,
  GRAVITY,
  HEART_SCORE,
  INVULN_AFTER_HIT,
  JUMP_VELOCITY,
  LANE_LERP,
  LANE_WIDTH,
  MAGNET_RADIUS,
  PLAYER_Z,
  SLIDE_DURATION,
  START_INVULN,
} from './constants'
import { isObstacleDangerous } from './collision'
import { getStage } from './stages'
import {
  createCollectible,
  initialSpawnState,
  resetIds,
  spawnAhead,
  type SpawnState,
} from './spawn'
import type {
  ActivePower,
  CharacterId,
  Collectible,
  HitFeedback,
  Lane,
  Obstacle,
  PowerUpKind,
  StageId,
} from './types'

export type RuntimeSnapshot = {
  character: CharacterId
  stageId: StageId
  distance: number
  stageDistance: number
  score: number
  hearts: number
  combo: number
  speed: number
  lane: Lane
  visualLaneX: number
  y: number
  sliding: boolean
  slideLeft: number
  vy: number
  grounded: boolean
  invuln: number
  powers: ActivePower[]
  obstacles: Obstacle[]
  collectibles: Collectible[]
  villainIntensity: number
  villainPulse: number
  finishedStage: boolean
  dead: boolean
  reunionReady: boolean
  feedback: HitFeedback[]
  messageBoostLeft: number
  pose: 'run' | 'jump' | 'slide' | 'hit' | 'celebrate'
}

export type Runtime = RuntimeSnapshot & {
  spawn: SpawnState
  feedbackSeq: number
}

const POWER_DURATION: Record<PowerUpKind, number> = {
  shield: 12,
  magnet: 8,
  dash: 3.2,
  message: 4.5,
}

export function createRuntime(character: CharacterId, stageId: StageId = 1): Runtime {
  resetIds()
  const stage = getStage(stageId)
  return {
    character,
    stageId,
    distance: 0,
    stageDistance: 0,
    score: 0,
    hearts: 0,
    combo: 0,
    speed: stage.baseSpeed,
    lane: 0,
    visualLaneX: 0,
    y: 0,
    sliding: false,
    slideLeft: 0,
    vy: 0,
    grounded: true,
    invuln: START_INVULN,
    powers: [],
    obstacles: [],
    collectibles: [
      createCollectible('heart', 0, 10),
      createCollectible('heart', -1, 14),
      createCollectible('heart', 1, 18),
    ],
    villainIntensity: stage.villain === 'none' ? 0 : 0.35,
    villainPulse: 0,
    finishedStage: false,
    dead: false,
    reunionReady: false,
    feedback: [],
    messageBoostLeft: 0,
    pose: 'run',
    spawn: initialSpawnState(stageId),
    feedbackSeq: 1,
  }
}

function hasPower(runtime: Runtime, kind: PowerUpKind) {
  return runtime.powers.some((p) => p.kind === kind && p.remaining > 0)
}

function pushFeedback(runtime: Runtime, text: string, kind: HitFeedback['kind']) {
  runtime.feedbackSeq += 1
  runtime.feedback = [
    ...runtime.feedback.slice(-4),
    { id: runtime.feedbackSeq, text, kind },
  ]
}

export function requestLane(runtime: Runtime, dir: -1 | 1) {
  const next = (runtime.lane + dir) as number
  if (next < -1 || next > 1) return false
  runtime.lane = next as Lane
  return true
}

export function requestJump(runtime: Runtime) {
  if (!runtime.grounded || runtime.sliding) return false
  runtime.vy = JUMP_VELOCITY
  runtime.grounded = false
  runtime.pose = 'jump'
  return true
}

export function requestSlide(runtime: Runtime) {
  if (!runtime.grounded || runtime.sliding) return false
  runtime.sliding = true
  runtime.slideLeft = SLIDE_DURATION
  runtime.pose = 'slide'
  return true
}

function activatePower(runtime: Runtime, kind: PowerUpKind) {
  const existing = runtime.powers.find((p) => p.kind === kind)
  if (existing) {
    existing.remaining = Math.max(existing.remaining, POWER_DURATION[kind])
  } else {
    runtime.powers = [...runtime.powers, { kind, remaining: POWER_DURATION[kind] }]
  }
  if (kind === 'message') {
    runtime.messageBoostLeft = POWER_DURATION.message
    // Clear a short stretch ahead
    runtime.obstacles = runtime.obstacles.filter(
      (o) => o.z > runtime.distance + 18 || o.z < runtime.distance + 2,
    )
  }
  pushFeedback(
    runtime,
    kind === 'shield'
      ? 'Heart Shield!'
      : kind === 'magnet'
        ? 'Love Magnet!'
        : kind === 'dash'
          ? 'Memory Dash!'
          : 'Message Boost!',
    'power',
  )
}

export type StepEvents = {
  heart?: boolean
  power?: boolean
  hit?: boolean
  shield?: boolean
  stageClear?: boolean
  reunion?: boolean
  lane?: boolean
  jump?: boolean
  slide?: boolean
  villain?: boolean
}

export function stepRuntime(runtime: Runtime, dt: number): StepEvents {
  const events: StepEvents = {}
  if (runtime.dead || runtime.reunionReady || runtime.finishedStage) {
    return events
  }

  const stage = getStage(runtime.stageId)
  const dash = hasPower(runtime, 'dash')
  const speed = stage.baseSpeed * (1 + (runtime.stageId - 1) * 0.03) * (dash ? 1.35 : 1)
  runtime.speed = speed

  runtime.distance += speed * dt
  runtime.stageDistance += speed * dt
  runtime.score += DISTANCE_SCORE_RATE * speed * dt * (1 + runtime.combo * 0.02)
  runtime.villainPulse = (runtime.villainPulse + dt) % 100
  runtime.villainIntensity =
    stage.villain === 'presence'
      ? 0.25 + Math.sin(runtime.villainPulse * 1.4) * 0.08
      : stage.villain === 'interference'
        ? 0.45
        : stage.villain === 'chase'
          ? 0.7
          : stage.villain === 'finale'
            ? 0.9
            : 0

  // Movement
  const targetX = runtime.lane * LANE_WIDTH
  runtime.visualLaneX += (targetX - runtime.visualLaneX) * Math.min(1, LANE_LERP * dt)

  if (!runtime.grounded) {
    runtime.vy += GRAVITY * dt
    runtime.y += runtime.vy * dt
    if (runtime.y <= 0) {
      runtime.y = 0
      runtime.vy = 0
      runtime.grounded = true
      runtime.pose = runtime.sliding ? 'slide' : 'run'
    } else {
      runtime.pose = 'jump'
    }
  }

  if (runtime.sliding) {
    runtime.slideLeft -= dt
    if (runtime.slideLeft <= 0) {
      runtime.sliding = false
      runtime.pose = runtime.grounded ? 'run' : 'jump'
    }
  }

  if (runtime.invuln > 0) runtime.invuln -= dt
  runtime.messageBoostLeft = Math.max(0, runtime.messageBoostLeft - dt)

  runtime.powers = runtime.powers
    .map((p) => ({ ...p, remaining: p.remaining - dt }))
    .filter((p) => p.remaining > 0)

  // Spawn
  const spawned = spawnAhead({
    stage,
    distance: runtime.distance,
    spawn: runtime.spawn,
    obstacles: runtime.obstacles,
    collectibles: runtime.collectibles,
  })
  runtime.obstacles = spawned.obstacles
  runtime.collectibles = spawned.collectibles
  runtime.spawn = spawned.spawn

  // Magnet
  if (hasPower(runtime, 'magnet')) {
    runtime.collectibles = runtime.collectibles.map((c) => {
      if (c.kind !== 'heart' || c.collected) return c
      const relZ = c.z - runtime.distance
      const dx = c.lane * LANE_WIDTH - runtime.visualLaneX
      const dist = Math.hypot(dx, relZ - PLAYER_Z)
      if (dist < MAGNET_RADIUS) {
        return { ...c, lane: runtime.lane, z: runtime.distance + 0.4 }
      }
      return c
    })
  }

  // Collectibles
  runtime.collectibles = runtime.collectibles.map((c) => {
    if (c.collected) return c
    const relZ = c.z - runtime.distance
    if (relZ < -1 || relZ > 1.6) return c
    if (c.lane !== runtime.lane && !hasPower(runtime, 'magnet')) return c
    if (Math.abs(relZ) > 1.1) return c

    if (c.kind === 'heart') {
      runtime.hearts += 1
      runtime.combo += 1
      runtime.score += HEART_SCORE + Math.min(40, runtime.combo * 2)
      pushFeedback(runtime, `+${HEART_SCORE}`, 'heart')
      events.heart = true
    } else {
      activatePower(runtime, c.kind)
      events.power = true
    }
    return { ...c, collected: true }
  })

  // Collisions
  const shielded = hasPower(runtime, 'shield')
  const dashing = dash
  const godMode =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('god') === '1'
  for (const obstacle of runtime.obstacles) {
    if (obstacle.hit) continue
    const dangerous = isObstacleDangerous(
      obstacle,
      {
        lane: runtime.lane,
        y: runtime.y,
        sliding: runtime.sliding,
        invulnerable: runtime.invuln > 0 || dashing || godMode,
        shielded,
      },
      runtime.distance,
    )
    if (!dangerous) continue
    if (runtime.invuln > 0 || dashing || godMode) {
      obstacle.hit = true
      continue
    }
    if (shielded) {
      obstacle.hit = true
      runtime.powers = runtime.powers.filter((p) => p.kind !== 'shield')
      runtime.invuln = INVULN_AFTER_HIT * 0.6
      pushFeedback(runtime, 'Shield saved you', 'power')
      events.shield = true
      continue
    }

    obstacle.hit = true
    runtime.dead = true
    runtime.pose = 'hit'
    runtime.combo = 0
    pushFeedback(runtime, 'Long Distance struck', 'hurt')
    events.hit = true
    return events
  }

  // Cleanup
  runtime.obstacles = runtime.obstacles.filter((o) => o.z - runtime.distance > DESPAWN_Z)
  runtime.collectibles = runtime.collectibles.filter(
    (c) => !c.collected && c.z - runtime.distance > DESPAWN_Z,
  )

  // Stage completion
  if (runtime.stageDistance >= stage.length) {
    runtime.finishedStage = true
    runtime.pose = 'celebrate'
    if (runtime.stageId === 5) {
      runtime.reunionReady = true
      events.reunion = true
    } else {
      events.stageClear = true
    }
    // Bonus hearts at stage end
    runtime.score += 250 * runtime.stageId
    pushFeedback(runtime, `${stage.name} clear!`, 'stage')
  }

  // Occasional villain shout on chase stages
  if (
    (stage.villain === 'chase' || stage.villain === 'finale') &&
    Math.floor(runtime.distance) % 40 === 0 &&
    Math.random() < 0.02
  ) {
    events.villain = true
  }

  return events
}

export function advanceStage(runtime: Runtime): Runtime {
  const nextId = Math.min(5, runtime.stageId + 1) as StageId
  const next = createRuntime(runtime.character, nextId)
  next.score = runtime.score
  next.hearts = runtime.hearts
  next.combo = Math.max(0, runtime.combo)
  // Welcome gift on stage 3+
  if (nextId >= 3) {
    next.collectibles = [
      createCollectible('magnet', 0, 16),
      createCollectible('heart', -1, 14),
      createCollectible('heart', 1, 14),
    ]
  }
  return next
}

export function snapshotOf(runtime: Runtime): RuntimeSnapshot {
  return {
    character: runtime.character,
    stageId: runtime.stageId,
    distance: runtime.distance,
    stageDistance: runtime.stageDistance,
    score: runtime.score,
    hearts: runtime.hearts,
    combo: runtime.combo,
    speed: runtime.speed,
    lane: runtime.lane,
    visualLaneX: runtime.visualLaneX,
    y: runtime.y,
    sliding: runtime.sliding,
    slideLeft: runtime.slideLeft,
    vy: runtime.vy,
    grounded: runtime.grounded,
    invuln: runtime.invuln,
    powers: runtime.powers,
    obstacles: runtime.obstacles,
    collectibles: runtime.collectibles,
    villainIntensity: runtime.villainIntensity,
    villainPulse: runtime.villainPulse,
    finishedStage: runtime.finishedStage,
    dead: runtime.dead,
    reunionReady: runtime.reunionReady,
    feedback: runtime.feedback,
    messageBoostLeft: runtime.messageBoostLeft,
    pose: runtime.pose,
  }
}
