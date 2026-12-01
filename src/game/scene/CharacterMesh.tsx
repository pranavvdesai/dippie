import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { CHARACTER_META } from '../constants'
import type { CharacterId } from '../types'

type Props = {
  character: CharacterId
  pose?: 'run' | 'jump' | 'slide' | 'hit' | 'celebrate' | 'idle'
  reducedMotion?: boolean
  scale?: number
}

export function CharacterMesh({
  character,
  pose = 'run',
  reducedMotion = false,
  scale = 1,
}: Props) {
  const group = useRef<Group>(null)
  const legL = useRef<Group>(null)
  const legR = useRef<Group>(null)
  const armL = useRef<Group>(null)
  const armR = useRef<Group>(null)
  const meta = CHARACTER_META[character]

  const colors = useMemo(
    () => ({
      skin: meta.accent,
      outfit: meta.outfit,
      hair: character === 'kashu' ? '#4a2c1a' : '#2a1d16',
      detail: meta.color,
    }),
    [character, meta],
  )

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const g = group.current
    if (!g) return

    if (pose === 'slide') {
      g.rotation.x = 0.85
      g.position.y = -0.15
    } else if (pose === 'jump') {
      g.rotation.x = -0.12
      g.position.y = 0
    } else if (pose === 'hit') {
      g.rotation.z = Math.sin(t * 20) * 0.2
      g.position.y = 0
    } else if (pose === 'celebrate') {
      g.rotation.x = 0
      g.position.y = Math.sin(t * 6) * 0.08
    } else {
      g.rotation.x = 0
      g.rotation.z = 0
      g.position.y = reducedMotion ? 0 : Math.sin(t * 10) * 0.03
    }

    const swing = reducedMotion || pose === 'idle' || pose === 'slide' ? 0 : Math.sin(t * (pose === 'jump' ? 4 : 12))
    if (legL.current) legL.current.rotation.x = swing * 0.7
    if (legR.current) legR.current.rotation.x = -swing * 0.7
    if (armL.current) armL.current.rotation.x = -swing * 0.55
    if (armR.current) armR.current.rotation.x = swing * 0.55
  })

  return (
    <group ref={group} scale={scale} castShadow>
      {/* body */}
      <mesh position={[0, 0.95, 0]} castShadow>
        <capsuleGeometry args={[0.28, 0.55, 6, 12]} />
        <meshStandardMaterial color={colors.outfit} roughness={0.45} />
      </mesh>
      {/* heart badge */}
      <mesh position={[0, 1.05, 0.28]}>
        <sphereGeometry args={[0.09, 12, 12]} />
        <meshStandardMaterial color={colors.detail} emissive={colors.detail} emissiveIntensity={0.35} />
      </mesh>
      {/* head */}
      <mesh position={[0, 1.55, 0]} castShadow>
        <sphereGeometry args={[0.28, 16, 16]} />
        <meshStandardMaterial color={colors.skin} roughness={0.55} />
      </mesh>
      {/* hair */}
      <mesh position={[0, 1.72, -0.02]}>
        <sphereGeometry args={[0.3, 16, 16]} />
        <meshStandardMaterial color={colors.hair} roughness={0.8} />
      </mesh>
      {character === 'kashu' && (
        <mesh position={[0.22, 1.78, 0.05]}>
          <sphereGeometry args={[0.07, 10, 10]} />
          <meshStandardMaterial color="#ff7eb6" emissive="#ff7eb6" emissiveIntensity={0.4} />
        </mesh>
      )}
      {/* eyes */}
      <mesh position={[-0.1, 1.58, 0.22]}>
        <sphereGeometry args={[0.035, 8, 8]} />
        <meshStandardMaterial color="#1d140f" />
      </mesh>
      <mesh position={[0.1, 1.58, 0.22]}>
        <sphereGeometry args={[0.035, 8, 8]} />
        <meshStandardMaterial color="#1d140f" />
      </mesh>
      {/* arms */}
      <group ref={armL} position={[-0.38, 1.15, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <capsuleGeometry args={[0.08, 0.28, 4, 8]} />
          <meshStandardMaterial color={colors.skin} />
        </mesh>
      </group>
      <group ref={armR} position={[0.38, 1.15, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <capsuleGeometry args={[0.08, 0.28, 4, 8]} />
          <meshStandardMaterial color={colors.skin} />
        </mesh>
      </group>
      {/* legs */}
      <group ref={legL} position={[-0.14, 0.55, 0]}>
        <mesh position={[0, -0.28, 0]} castShadow>
          <capsuleGeometry args={[0.1, 0.34, 4, 8]} />
          <meshStandardMaterial color={character === 'kashu' ? '#c2467d' : '#15284a'} />
        </mesh>
      </group>
      <group ref={legR} position={[0.14, 0.55, 0]}>
        <mesh position={[0, -0.28, 0]} castShadow>
          <capsuleGeometry args={[0.1, 0.34, 4, 8]} />
          <meshStandardMaterial color={character === 'kashu' ? '#c2467d' : '#15284a'} />
        </mesh>
      </group>
    </group>
  )
}

export function LongDistanceMesh({ intensity = 0.5, reducedMotion = false }: { intensity?: number; reducedMotion?: boolean }) {
  const ref = useRef<Group>(null)
  useFrame(({ clock }) => {
    if (!ref.current) return
    const t = clock.elapsedTime
    ref.current.position.y = reducedMotion ? 1.4 : 1.3 + Math.sin(t * 2.2) * 0.15
    ref.current.rotation.y = t * 0.6
    const s = 0.9 + intensity * 0.35 + (reducedMotion ? 0 : Math.sin(t * 3) * 0.05)
    ref.current.scale.setScalar(s)
  })

  return (
    <group ref={ref} position={[0, 1.4, -6]}>
      <mesh>
        <icosahedronGeometry args={[0.7, 1]} />
        <meshStandardMaterial
          color="#2a1848"
          emissive="#7a3cff"
          emissiveIntensity={0.4 + intensity * 0.5}
          roughness={0.25}
          metalness={0.35}
          transparent
          opacity={0.88}
        />
      </mesh>
      <mesh position={[0, 0, 0.55]}>
        <ringGeometry args={[0.25, 0.4, 20]} />
        <meshBasicMaterial color="#d7c7ff" transparent opacity={0.85} />
      </mesh>
      <mesh position={[-0.55, 0.35, 0]} rotation={[0.4, 0.2, 0.4]}>
        <torusGeometry args={[0.18, 0.04, 8, 16]} />
        <meshStandardMaterial color="#a56cff" emissive="#a56cff" emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[0.55, -0.2, 0.1]} rotation={[-0.3, 0.4, -0.2]}>
        <torusGeometry args={[0.14, 0.035, 8, 16]} />
        <meshStandardMaterial color="#ff7eb6" emissive="#ff7eb6" emissiveIntensity={0.45} />
      </mesh>
    </group>
  )
}
