import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { CHARACTER_META } from '../constants'
import type { RuntimeSnapshot } from '../runtime'
import type { CharacterId, StageConfig } from '../types'
import { CharacterMesh, LongDistanceMesh } from './CharacterMesh'
import { CityDressing, CollectibleMesh, ObstacleMesh, Road } from './WorldKit'

type Props = {
  snapshot: RuntimeSnapshot
  stage: StageConfig
  character: CharacterId
  reducedMotion?: boolean
  reunion?: boolean
}

export function RunnerScene({
  snapshot,
  stage,
  character,
  reducedMotion = false,
  reunion = false,
}: Props) {
  const partner = character === 'kashu' ? 'dan' : 'kashu'
  const playerGroup = useRef<Group>(null)
  const camTarget = useRef({ x: 0, y: 2.2, z: -6.5 })

  const palette = useMemo(() => {
    if (!reunion) return stage.palette
    return {
      ...stage.palette,
      skyTop: '#ffb6d9',
      skyBottom: '#ffeaf7',
      fog: '#ffd6ef',
      ambient: '#ffc2e2',
      light: '#fff0f7',
      ground: '#e8c49a',
      building: '#ffc1e4',
      accent: '#ff5ea8',
    }
  }, [reunion, stage.palette])

  useFrame(({ camera, clock }) => {
    const t = clock.elapsedTime
    if (playerGroup.current) {
      playerGroup.current.position.x = snapshot.visualLaneX
      playerGroup.current.position.y = snapshot.y
    }

    const desiredX = snapshot.visualLaneX * 0.35
    const desiredY = reunion ? 2.6 : 2.35 + snapshot.y * 0.2
    const desiredZ = reunion ? -5.2 : -6.6
    camTarget.current.x += (desiredX - camTarget.current.x) * 0.08
    camTarget.current.y += (desiredY - camTarget.current.y) * 0.08
    camTarget.current.z += (desiredZ - camTarget.current.z) * 0.08

    camera.position.set(
      camTarget.current.x,
      camTarget.current.y,
      camTarget.current.z,
    )
    camera.lookAt(snapshot.visualLaneX * 0.2, 1.1 + snapshot.y * 0.3, reunion ? 2.5 : 8)

    // subtle camera breath
    if (!reducedMotion && !reunion) {
      camera.position.y += Math.sin(t * 2.5) * 0.02
    }
  })

  return (
    <>
      <color attach="background" args={[palette.skyTop]} />
      <fog attach="fog" args={[palette.fog, 18, 55]} />
      <ambientLight intensity={0.75} color={palette.ambient} />
      <directionalLight
        castShadow
        intensity={1.15}
        position={[6, 12, -4]}
        color={palette.light}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <hemisphereLight args={[palette.skyTop, palette.ground, 0.45]} />

      {/* sky wash plane */}
      <mesh position={[0, 10, 30]}>
        <planeGeometry args={[80, 40]} />
        <meshBasicMaterial color={palette.skyBottom} transparent opacity={0.85} />
      </mesh>

      <Road palette={palette} distance={snapshot.distance} />
      <CityDressing
        palette={palette}
        distance={snapshot.distance}
        landmarkSeed={stage.id * 13}
      />

      <group ref={playerGroup} position={[0, 0, 0]}>
        <CharacterMesh
          character={character}
          pose={reunion ? 'celebrate' : snapshot.pose}
          reducedMotion={reducedMotion}
        />
        {snapshot.powers.some((p) => p.kind === 'shield') && (
          <mesh position={[0, 1.1, 0]}>
            <sphereGeometry args={[0.95, 16, 16]} />
            <meshStandardMaterial
              color="#7ec8ff"
              transparent
              opacity={0.22}
              emissive="#7ec8ff"
              emissiveIntensity={0.35}
            />
          </mesh>
        )}
        {snapshot.powers.some((p) => p.kind === 'dash') && (
          <mesh position={[0, 0.8, -0.8]}>
            <coneGeometry args={[0.35, 1.2, 8]} />
            <meshBasicMaterial color="#9be7c4" transparent opacity={0.35} />
          </mesh>
        )}
      </group>

      {!reunion && snapshot.villainIntensity > 0.05 && (
        <group
          position={[
            Math.sin(snapshot.villainPulse * 0.9) * 1.8,
            1.1 + snapshot.villainIntensity * 0.35,
            snapshot.villainIntensity > 0.6 ? 10 : -4.8,
          ]}
        >
          <LongDistanceMesh
            intensity={snapshot.villainIntensity}
            reducedMotion={reducedMotion}
          />
        </group>
      )}

      {snapshot.obstacles.map((o) => (
        <ObstacleMesh key={o.id} obstacle={o} distance={snapshot.distance} />
      ))}

      {snapshot.collectibles.map((c) => (
        <CollectibleMesh
          key={c.id}
          item={c}
          distance={snapshot.distance}
          time={snapshot.distance * 0.2}
        />
      ))}

      {reunion && (
        <group position={[0.85, 0, 2.2]}>
          <CharacterMesh character={partner} pose="celebrate" reducedMotion={reducedMotion} />
        </group>
      )}

      {/* pathway safe glow during message boost */}
      {snapshot.messageBoostLeft > 0 && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[snapshot.visualLaneX, 0.03, 8]}>
          <planeGeometry args={[LANE_HINT_WIDTH, 20]} />
          <meshBasicMaterial color={CHARACTER_META[character].color} transparent opacity={0.22} />
        </mesh>
      )}
    </>
  )
}

const LANE_HINT_WIDTH = 2.1
