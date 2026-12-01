import { describe, expect, it } from 'vitest'
import {
  createRuntime,
  requestJump,
  requestLane,
  stepRuntime,
} from './runtime'

describe('runtime', () => {
  it('creates a runnable first stage', () => {
    const runtime = createRuntime('kashu', 1)
    expect(runtime.stageId).toBe(1)
    expect(runtime.lane).toBe(0)
    expect(runtime.dead).toBe(false)
  })

  it('moves lanes and jumps', () => {
    const runtime = createRuntime('dan', 1)
    expect(requestLane(runtime, 1)).toBe(true)
    expect(runtime.lane).toBe(1)
    expect(requestJump(runtime)).toBe(true)
    expect(runtime.grounded).toBe(false)
  })

  it('advances distance while playing', () => {
    const runtime = createRuntime('kashu', 1)
    const before = runtime.distance
    stepRuntime(runtime, 0.2)
    expect(runtime.distance).toBeGreaterThan(before)
    expect(runtime.score).toBeGreaterThan(0)
  })

  it('marks reunion ready after finishing stage 5 length', () => {
    const runtime = createRuntime('kashu', 5)
    runtime.stageDistance = 499
    runtime.obstacles = []
    runtime.collectibles = []
    runtime.spawn.nextSpawnAt = runtime.distance + 999
    stepRuntime(runtime, 0.5)
    expect(runtime.finishedStage).toBe(true)
    expect(runtime.reunionReady).toBe(true)
  })
})
