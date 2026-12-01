export type CharacterId = 'kashu' | 'dan'

export type GamePhase =
  | 'title'
  | 'intro'
  | 'briefing'
  | 'playing'
  | 'stageClear'
  | 'paused'
  | 'gameover'
  | 'reunion'

export type Lane = -1 | 0 | 1

export type ObstacleKind =
  | 'barricade'
  | 'cone'
  | 'lowBeam'
  | 'highSign'
  | 'gap'
  | 'rolling'
  | 'clutter'
  | 'distanceWave'

export type PowerUpKind = 'shield' | 'magnet' | 'dash' | 'message'

export type CollectibleKind = 'heart' | PowerUpKind

export type EntityBase = {
  id: string
  lane: Lane
  z: number
  collected?: boolean
  hit?: boolean
}

export type Obstacle = EntityBase & {
  type: 'obstacle'
  kind: ObstacleKind
  telegraph?: number
}

export type Collectible = EntityBase & {
  type: 'collectible'
  kind: CollectibleKind
}

export type StageId = 1 | 2 | 3 | 4 | 5

export type StageConfig = {
  id: StageId
  name: string
  subtitle: string
  storyBeat: string
  length: number
  baseSpeed: number
  palette: StagePalette
  landmark: string
  obstacleWeights: Partial<Record<ObstacleKind, number>>
  spawnGap: [number, number]
  villain: VillainPattern
  introduce?: Array<'jump' | 'slide' | 'hearts' | 'powerup' | 'villain'>
}

export type StagePalette = {
  skyTop: string
  skyBottom: string
  fog: string
  ground: string
  groundAccent: string
  building: string
  accent: string
  light: string
  ambient: string
}

export type VillainPattern =
  | 'none'
  | 'presence'
  | 'interference'
  | 'chase'
  | 'finale'

export type ActivePower = {
  kind: PowerUpKind
  remaining: number
}

export type Preferences = {
  muted: boolean
  reducedMotion: boolean
}

export type SavedProgress = {
  bestScore: number
  bestHearts: number
  highestStageUnlocked: StageId
  lastCharacter: CharacterId | null
  prefs: Preferences
}

export type GameStats = {
  score: number
  hearts: number
  distance: number
  stageDistance: number
  combo: number
}

export type HitFeedback = {
  id: number
  text: string
  kind: 'heart' | 'power' | 'score' | 'hurt' | 'stage'
}
