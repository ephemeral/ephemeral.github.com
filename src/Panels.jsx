import React, { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { PW, PH, sstep } from './theme.js'

export function Icon({ kind, color }) {
  const p = { fill: 'none', stroke: color, strokeWidth: 2.5 }
  return (
    <svg aria-hidden="true" width="36" height="36" viewBox="0 0 40 40">
      {kind === 'square' && <rect x="6" y="6" width="28" height="28" {...p} />}
      {kind === 'flask' && <path d="M14 5H26M17 5V16L6 34H34L23 16V5M11 26H29" {...p} />}
      {kind === 'triangle' && <path d="M20 5 36 34H4Z" {...p} />}
      {(kind === 'diamond' || kind === 'double') && <path d="M20 4 36 20 20 36 4 20Z" {...p} />}
      {kind === 'double' && <path d="M20 12 28 20 20 28 12 20Z" {...p} />}
    </svg>
  )
}

export function Panel({ pos, tex, level, smooth, active, showAll, onPick }) {
  const mat = useRef()
  const mesh = useRef()
  // Fondu continu lié au zoom : les icônes s'effacent pendant que les cases apparaissent.
  useFrame(() => {
    const z = smooth.current
    // La case regardée devient un fond quand ses rôles apparaissent. Les autres disparaissent, sauf en mode « voisins visibles ».
    const near = active || showAll ? (1 - 0.9 * sstep(1.25, 1.85, z)) * (1 - sstep(2.1, 2.7, z)) : 1 - sstep(1.02, 1.3, z)
    mat.current.opacity = sstep(0.3, 0.9, z) * near
    mesh.current.visible = mat.current.opacity > 0.01
  })
  return (
    <group position={[pos[0], 0, pos[1]]}>
      <mesh
        ref={mesh}
        renderOrder={1}
        rotation={[-Math.PI / 2, 0, 0]}
        onClick={(e) => { if (level >= 2 && !active && !showAll) return; e.stopPropagation(); onPick() }}
        onPointerOver={() => { if (level < 2 || active || showAll) document.body.style.cursor = 'pointer' }}
        onPointerOut={() => { document.body.style.cursor = '' }}
      >
        <planeGeometry args={[PW, PH]} />
        <meshBasicMaterial ref={mat} map={tex} transparent depthWrite={false} opacity={0.06} toneMapped={false} />
      </mesh>
    </group>
  )
}

// Les cartes de rôle de l'employeur choisi : elles apparaissent entre les paliers 2 et 3.
export function RoleCards({ pos, cards, textures, smooth, active, showAll, sub, onPick }) {
  const mats = useRef([])
  useFrame(() => {
    const z = smooth.current
    const show = active || showAll ? sstep(1.3, 1.9, z) : 0
    cards.forEach((_, j) => {
      const m = mats.current[j]
      if (!m) return
      m.opacity = show * (active && j === sub ? 1 : 1 - 0.72 * sstep(2.15, 2.85, z))
      m.visible = m.opacity > 0.01
    })
  })
  return (
    <group position={[pos[0], 0.02, pos[1]]}>
      {cards.map((c, j) => (
        <mesh key={j} renderOrder={2} position={[c.dx, 0, c.dz]} rotation={[-Math.PI / 2, 0, 0]} onClick={(e) => { e.stopPropagation(); onPick(j) }}>
          <planeGeometry args={[c.w, c.h]} />
          <meshBasicMaterial ref={(m) => { mats.current[j] = m }} map={textures[j]} transparent depthWrite={false} opacity={0} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}
