import { useMemo } from 'react'
import { LANE_WIDTH } from '../constants'
import type { Collectible, Obstacle, StagePalette } from '../types'

export function Road({ palette, distance }: { palette: StagePalette; distance: number }) {
  const stripeOffset = (distance * 0.35) % 2.4
  const stripes = useMemo(() => Array.from({ length: 18 }, (_, i) => i), [])

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 12]} receiveShadow>
        <planeGeometry args={[LANE_WIDTH * 4.2, 70]} />
        <meshStandardMaterial color={palette.ground} roughness={0.9} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-LANE_WIDTH * 2.3, 0.01, 12]} receiveShadow>
        <planeGeometry args={[2.2, 70]} />
        <meshStandardMaterial color={palette.groundAccent} roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[LANE_WIDTH * 2.3, 0.01, 12]} receiveShadow>
        <planeGeometry args={[2.2, 70]} />
        <meshStandardMaterial color={palette.groundAccent} roughness={1} />
      </mesh>
      {stripes.map((i) => (
        <mesh
          key={i}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.02, i * 2.4 - stripeOffset]}
        >
          <planeGeometry args={[0.18, 1.1]} />
          <meshBasicMaterial color="#fff4df" transparent opacity={0.75} />
        </mesh>
      ))}
      {([-1, 1] as const).map((side) => (
        <mesh key={side} position={[side * LANE_WIDTH * 1.55, 0.05, 12]}>
          <boxGeometry args={[0.08, 0.1, 70]} />
          <meshStandardMaterial color={palette.accent} emissive={palette.accent} emissiveIntensity={0.15} />
        </mesh>
      ))}
    </group>
  )
}

export function CityDressing({
  palette,
  distance,
  landmarkSeed,
}: {
  palette: StagePalette
  distance: number
  landmarkSeed: number
}) {
  const buildings = useMemo(() => {
    return Array.from({ length: 16 }, (_, i) => {
      const side = i % 2 === 0 ? -1 : 1
      const z = (i * 7 + 4 - (distance % 7) + 70) % 70
      const h = 1.8 + ((i * 17 + landmarkSeed) % 5) * 0.55
      const w = 1.1 + (i % 3) * 0.25
      return { side, z, h, w, x: side * (4.2 + (i % 3) * 0.35) }
    })
  }, [distance, landmarkSeed])

  return (
    <group>
      {buildings.map((b, i) => (
        <group key={i} position={[b.x, b.h / 2, b.z]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[b.w, b.h, 1.4]} />
            <meshStandardMaterial color={palette.building} roughness={0.7} />
          </mesh>
          <mesh position={[0, b.h * 0.15, 0.72]}>
            <planeGeometry args={[b.w * 0.55, b.h * 0.35]} />
            <meshBasicMaterial color={palette.light} transparent opacity={0.55} />
          </mesh>
        </group>
      ))}
      {/* stylized trees / carts */}
      {Array.from({ length: 8 }, (_, i) => {
        const side = i % 2 === 0 ? -1 : 1
        const z = (i * 9 - (distance * 0.8 % 9) + 50) % 50
        return (
          <group key={`tree-${i}`} position={[side * 3.3, 0, z]}>
            <mesh position={[0, 0.35, 0]}>
              <cylinderGeometry args={[0.08, 0.12, 0.7, 6]} />
              <meshStandardMaterial color="#6b4a2f" />
            </mesh>
            <mesh position={[0, 0.95, 0]}>
              <sphereGeometry args={[0.42, 10, 10]} />
              <meshStandardMaterial color={i % 3 === 0 ? '#49a878' : '#6bc094'} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}

export function ObstacleMesh({
  obstacle,
  distance,
}: {
  obstacle: Obstacle
  distance: number
}) {
  const z = obstacle.z - distance
  const x = obstacle.lane * LANE_WIDTH
  const telegraph = obstacle.telegraph ?? 0

  if (obstacle.kind === 'gap') {
    return (
      <group position={[x, 0, z]}>
        <mesh position={[0, -0.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[LANE_WIDTH * 0.9, 2.2]} />
          <meshStandardMaterial color="#2a2030" />
        </mesh>
        <mesh position={[0, 0.05, -1.1]}>
          <boxGeometry args={[LANE_WIDTH * 0.95, 0.12, 0.2]} />
          <meshStandardMaterial color="#ffb347" emissive="#ffb347" emissiveIntensity={0.3} />
        </mesh>
      </group>
    )
  }

  if (obstacle.kind === 'highSign') {
    return (
      <group position={[x, 0, z]}>
        <mesh position={[0, 1.35, 0]}>
          <boxGeometry args={[1.4, 0.7, 0.18]} />
          <meshStandardMaterial color="#ff8a5b" />
        </mesh>
        <mesh position={[-0.55, 0.7, 0]}>
          <boxGeometry args={[0.1, 1.4, 0.1]} />
          <meshStandardMaterial color="#6a4a3a" />
        </mesh>
        <mesh position={[0.55, 0.7, 0]}>
          <boxGeometry args={[0.1, 1.4, 0.1]} />
          <meshStandardMaterial color="#6a4a3a" />
        </mesh>
      </group>
    )
  }

  if (obstacle.kind === 'lowBeam' || obstacle.kind === 'clutter') {
    return (
      <mesh position={[x, 0.28, z]} castShadow>
        <boxGeometry args={[1.3, 0.55, 0.55]} />
        <meshStandardMaterial color={obstacle.kind === 'clutter' ? '#c9b6ff' : '#7ea4cf'} />
      </mesh>
    )
  }

  if (obstacle.kind === 'rolling') {
    return (
      <mesh position={[x, 0.45, z]} rotation={[z * 1.5, 0, 0]} castShadow>
        <sphereGeometry args={[0.45, 14, 14]} />
        <meshStandardMaterial color="#e85a9b" roughness={0.35} metalness={0.2} />
      </mesh>
    )
  }

  if (obstacle.kind === 'distanceWave') {
    return (
      <group position={[x, 0.7, z]}>
        <mesh>
          <octahedronGeometry args={[0.55, 0]} />
          <meshStandardMaterial
            color="#5b2d9b"
            emissive="#a56cff"
            emissiveIntensity={0.55 + telegraph}
            transparent
            opacity={0.9}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.7, 0.9, 20]} />
          <meshBasicMaterial color="#d7c7ff" transparent opacity={0.5 + telegraph * 0.3} />
        </mesh>
      </group>
    )
  }

  if (obstacle.kind === 'cone') {
    return (
      <mesh position={[x, 0.35, z]} castShadow>
        <coneGeometry args={[0.28, 0.7, 10]} />
        <meshStandardMaterial color="#ff8a5b" />
      </mesh>
    )
  }

  // barricade default
  return (
    <group position={[x, 0.4, z]}>
      <mesh castShadow>
        <boxGeometry args={[1.5, 0.8, 0.28]} />
        <meshStandardMaterial color="#d94f4f" />
      </mesh>
      <mesh position={[0, 0, 0.02]}>
        <boxGeometry args={[1.5, 0.12, 0.3]} />
        <meshBasicMaterial color="#fff4df" />
      </mesh>
    </group>
  )
}

export function CollectibleMesh({
  item,
  distance,
  time,
}: {
  item: Collectible
  distance: number
  time: number
}) {
  if (item.collected) return null
  const z = item.z - distance
  const x = item.lane * LANE_WIDTH
  const bob = Math.sin(time * 5 + item.z) * 0.12

  if (item.kind === 'heart') {
    return (
      <group position={[x, 1 + bob, z]}>
        <mesh>
          <sphereGeometry args={[0.22, 12, 12]} />
          <meshStandardMaterial color="#ff5ea8" emissive="#ff7eb6" emissiveIntensity={0.55} />
        </mesh>
        <mesh position={[-0.12, 0.1, 0]}>
          <sphereGeometry args={[0.14, 10, 10]} />
          <meshStandardMaterial color="#ff7eb6" emissive="#ff7eb6" emissiveIntensity={0.4} />
        </mesh>
        <mesh position={[0.12, 0.1, 0]}>
          <sphereGeometry args={[0.14, 10, 10]} />
          <meshStandardMaterial color="#ff7eb6" emissive="#ff7eb6" emissiveIntensity={0.4} />
        </mesh>
      </group>
    )
  }

  const color =
    item.kind === 'shield'
      ? '#7ec8ff'
      : item.kind === 'magnet'
        ? '#ffb347'
        : item.kind === 'dash'
          ? '#9be7c4'
          : '#d7c7ff'

  return (
    <group position={[x, 1.1 + bob, z]}>
      <mesh rotation={[0, time * 2, 0]}>
        <octahedronGeometry args={[0.32, 0]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.45} />
      </mesh>
    </group>
  )
}
