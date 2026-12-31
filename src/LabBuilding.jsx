import React, { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { FLAT } from './City.jsx'
import { towerScale } from './theme.js'

// ---- Le bâtiment du Lab ----
// Un petit labo à côté de la ville, avec une enseigne en forme d'erlenmeyer sur le toit. Mêmes aplats que les tours faites dans Blender.
// Il ne fait pas partie des employeurs : un clic ouvre le Lab au lieu de déplacer la caméra.
export const LAB_TOP = 2.6
const LEAN = -0.75   // l'enseigne penche vers l'arrière, pour faire face à la caméra qui regarde d'en haut

const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z).toNonIndexed()

// Les douze arêtes d'une boîte posée au sol, en baguettes claires.
function frame(w, h, d, t = 0.07) {
  const out = []
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    out.push(box(w + t, t, t, 0, a > 0 ? h : 0, (b * d) / 2))
    out.push(box(t, t, d + t, (b * w) / 2, a > 0 ? h : 0, 0))
    out.push(box(t, h, t, (a * w) / 2, h / 2, (b * d) / 2))
  }
  return out
}

// Un aplat découpé (contour en [x, y]), un peu épais, incliné et posé sur le toit.
const H = 0.95
function sign(points, z, depth) {
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)))
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false }).translate(0, 0, z)
  return g.rotateX(LEAN).translate(0, H + 0.1, 0.35)
}
const FLASK = [[-1, 0], [1, 0], [1, 0.22], [0.36, 1.25], [0.36, 1.8], [0.5, 1.8], [0.5, 2], [-0.5, 2], [-0.5, 1.8], [-0.36, 1.8], [-0.36, 1.25], [-1, 0.22]]
const INSIDE = [[-0.84, 0.14], [0.84, 0.14], [0.84, 0.26], [0.22, 1.27], [0.22, 1.82], [-0.22, 1.82], [-0.22, 1.27], [-0.84, 0.26]]
const LIQUID = [[-0.84, 0.14], [0.84, 0.14], [0.84, 0.26], [0.47, 0.86], [-0.47, 0.86], [-0.84, 0.26]]

function build() {
  const W = 2.8, D = 1.5, front = D / 2 + 0.02
  return {
    wall: [box(W, H, D, 0, H / 2, 0), sign(INSIDE, 0.12, 0.02)],
    roof: [box(W - 0.1, 0.04, D - 0.1, 0, H + 0.02, 0)],
    trim: [...frame(W, H, D), sign(FLASK, 0, 0.12)],
    window: [-1.05, -0.6, 0.6, 1.05].map((x) => box(0.3, 0.34, 0.04, x, 0.55, front)),
    accent: [sign(LIQUID, 0.14, 0.03), box(0.44, 0.62, 0.04, 0, 0.31, front)],
  }
}

export function LabBuilding({ pos, smooth, reduced, onPick }) {
  const group = useRef()
  const bubbles = useRef([])
  const parts = useMemo(() => Object.entries(build()).map(([name, list]) => ({
    name, geometry: mergeGeometries(list), material: new THREE.MeshBasicMaterial({ color: FLAT[name], toneMapped: false }),
  })), [])
  useEffect(() => () => parts.forEach((p) => { p.geometry.dispose(); p.material.dispose() }), [parts])
  useFrame(({ clock }) => {
    group.current.scale.y = towerScale(smooth.current)
    // Trois bulles qui montent du liquide vers le goulot. Immobiles si le visiteur a demandé moins d'animations.
    bubbles.current.forEach((b, i) => {
      if (!b) return
      const p = reduced ? 0.2 + i * 0.25 : (clock.elapsedTime * 0.35 + i / 3) % 1
      b.position.set(Math.sin(i * 2.4 + p * 5) * 0.14, 0.75 + p * 1.05, 0.2)
      b.scale.setScalar(0.1 * Math.sin(Math.PI * Math.min(1, p + 0.15)) + 0.01)
    })
  })
  return (
    <group ref={group} position={[pos[0], 0, pos[1]]} onClick={(e) => { e.stopPropagation(); onPick() }}
      onPointerOver={() => { document.body.style.cursor = 'pointer' }} onPointerOut={() => { document.body.style.cursor = '' }}>
      {parts.map((p) => <mesh key={p.name} geometry={p.geometry} material={p.material} />)}
      <group position={[0, H + 0.1, 0.35]} rotation={[LEAN, 0, 0]}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} ref={(b) => { bubbles.current[i] = b }}>
            <octahedronGeometry args={[1, 1]} />
            <meshBasicMaterial color={FLAT.accent} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  )
}
