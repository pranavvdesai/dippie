import { Suspense, useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import type { RuntimeSnapshot } from '../runtime'
import type { CharacterId, StageConfig } from '../types'
import { RunnerScene } from './RunnerScene'

type Props = {
  snapshot: RuntimeSnapshot
  stage: StageConfig
  character: CharacterId
  reducedMotion?: boolean
  reunion?: boolean
  onWebglFail?: () => void
}

function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      canvas.getContext('webgl') || canvas.getContext('experimental-webgl'),
    )
  } catch {
    return false
  }
}

export function GameCanvas({
  snapshot,
  stage,
  character,
  reducedMotion,
  reunion,
  onWebglFail,
}: Props) {
  const [ok, setOk] = useState(true)

  useEffect(() => {
    if (!supportsWebGL()) {
      setOk(false)
      onWebglFail?.()
    }
  }, [onWebglFail])

  if (!ok) {
    return (
      <div className="webgl-fallback" role="alert">
        <h2>3D view unavailable</h2>
        <p>
          WebGL could not start on this device. You can still use the menus,
          and the run continues with a simplified side view below.
        </p>
        <FallbackTrack snapshot={snapshot} character={character} stage={stage} />
      </div>
    )
  }

  return (
    <div className="game-canvas-wrap">
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ position: [0, 2.4, -6.5], fov: 50, near: 0.1, far: 80 }}
        onCreated={({ gl }) => {
          gl.setClearColor(stage.palette.skyTop)
        }}
      >
        <Suspense fallback={null}>
          <RunnerScene
            snapshot={snapshot}
            stage={stage}
            character={character}
            reducedMotion={reducedMotion}
            reunion={reunion}
          />
        </Suspense>
      </Canvas>
    </div>
  )
}

function FallbackTrack({
  snapshot,
  character,
  stage,
}: {
  snapshot: RuntimeSnapshot
  character: CharacterId
  stage: StageConfig
}) {
  const lanePct = ((snapshot.lane + 1) / 2) * 100
  return (
    <div
      className="fallback-track"
      style={{
        background: `linear-gradient(180deg, ${stage.palette.skyTop}, ${stage.palette.skyBottom})`,
      }}
    >
      <div className="fallback-road">
        <div
          className="fallback-player"
          style={{ left: `calc(${lanePct}% - 18px)` }}
          data-pose={snapshot.pose}
        >
          {character === 'kashu' ? 'K' : 'D'}
        </div>
        {snapshot.obstacles
          .filter((o) => {
            const z = o.z - snapshot.distance
            return z > 0 && z < 30
          })
          .map((o) => (
            <div
              key={o.id}
              className={`fallback-hazard kind-${o.kind}`}
              style={{
                left: `calc(${((o.lane + 1) / 2) * 100}% - 12px)`,
                bottom: `${12 + (o.z - snapshot.distance) * 2.2}%`,
              }}
              title={o.kind}
            />
          ))}
      </div>
      <p className="fallback-note">Simplified view · lane {(snapshot.lane + 2) as 1 | 2 | 3}</p>
    </div>
  )
}
