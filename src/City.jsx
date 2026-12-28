import React, { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { ACCENT, PAPER, sstep, towerScale } from './theme.js'
import { ROLES, towerH } from './content.js'
import { subLayout, towerSlot } from './layout.js'
import { windowTexture } from './textures.js'

// ---- Ville de nuit (vue satellite) ----
// Une tour par rôle, en rangée derrière la case de son employeur ; hauteur = durée du rôle.
// En descendant, les tours restent debout (à hauteur réduite) : chaque case garde sa silhouette.
// Échelle verticale d'une tour : réduite en descendant, repliée si son employeur est caché.
const rise = (z, shown) => towerScale(z) * (shown ? 1 : 1 - sstep(1.05, 1.35, z))

export function Towers({ positions, smooth, level, selected, showAll, onPick }) {
  const groups = useRef([])
  const towers = useMemo(() => {
    const unit = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0)
    const edges = new THREE.EdgesGeometry(unit)
    const roof = new THREE.MeshBasicMaterial({ color: '#3a3a3e', toneMapped: false })
    const list = []
    ROLES.forEach((emp, i) => {
      const n = emp.roles.length
      subLayout(n).forEach((c, j) => {
        const h = towerH(emp.key, j), w = Math.min(c.w * 0.62, 1.5), d = Math.min(c.h * 0.62, 1.5)
        const [x, z] = towerSlot(positions[i], n, j, d)
        const now = !!emp.now && j === 0
        const side = (len) => { const t = windowTexture(i * 7 + j + len, now); t.repeat.set(Math.max(1, Math.round(len * 1.6)), Math.max(1, Math.round(h * 1.4))); return new THREE.MeshBasicMaterial({ map: t, toneMapped: false }) }
        const sx = side(d), sz = side(w)
        list.push({ i, x, z, w, d, h, now, mats: [sx, sx, roof, roof, sz, sz] })
      })
    })
    return { unit, edges, list }
  }, [positions])
  useFrame(() => {
    towers.list.forEach((t, k) => {
      const g = groups.current[k]
      if (!g) return
      const s = rise(smooth.current, showAll || t.i === selected)
      g.visible = s > 0.01
      g.scale.set(t.w, Math.max(0.001, t.h * s), t.d)
    })
  })
  return towers.list.map((t, k) => (
    <group key={k} ref={(g) => { groups.current[k] = g }} position={[t.x, 0, t.z]} scale={[t.w, t.h, t.d]}>
      <mesh geometry={towers.unit} material={t.mats} onClick={(e) => { if (level > 1) return; e.stopPropagation(); onPick(t.i) }} />
      <lineSegments geometry={towers.edges}>
        <lineBasicMaterial color={t.now ? ACCENT : PAPER} toneMapped={false} />
      </lineSegments>
    </group>
  ))
}

// ---- Ville modélisée dans Blender (city.glb) ----
// Chaque objet nommé <employeur>_<index> est une tour. Le site garde la forme faite dans Blender,
// la replace selon la grille et remplace les matériaux par des aplats (pas d'éclairage dans la scène).
export const FLAT = { wall: '#232329', roof: '#3d3d43', trim: PAPER, window: PAPER, accent: ACCENT }

export function useCity() {
  const [city, setCity] = useState(null)
  useEffect(() => {
    let alive = true
    const onLoad = (gltf) => {
      if (!alive) return
      const flat = {}
      const mat = (name) => (flat[name] ||= new THREE.MeshBasicMaterial({ color: FLAT[name] || PAPER, toneMapped: false }))
      const towers = {}
      gltf.scene.updateMatrixWorld(true)
      gltf.scene.traverse((o) => {
        if (!/^[a-z]+_\d+$/.test(o.name)) return
        o.traverse((m) => { if (m.isMesh) m.material = mat(m.material.name) })
        const box = new THREE.Box3().setFromObject(o)
        towers[o.name] = { object: o, top: box.max.y, depth: box.max.z - box.min.z }
      })
      Object.values(towers).forEach((t) => { t.object.removeFromParent(); t.object.position.set(0, 0, 0) })
      setCity(towers)
    }
    // public/city.glb est l'export de blender/city.blend. En cas d'échec, on garde les tours en boîtes.
    const inline = typeof window !== 'undefined' && window.CITY_GLB   // aperçu hébergé là où un .glb ne peut pas être servi
    if (inline) {
      const bin = atob(inline), buf = new Uint8Array(bin.length)
      for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i)
      new GLTFLoader().parse(buf.buffer, '', onLoad, () => {})
    } else {
      new GLTFLoader().load(import.meta.env.BASE_URL + 'city.glb', onLoad, undefined, () => {})
    }
    return () => { alive = false }
  }, [])
  return city
}

export function BlenderTowers({ city, positions, smooth, level, selected, showAll, onPick }) {
  const groups = useRef([])
  const list = useMemo(() => {
    const out = []
    ROLES.forEach((emp, i) => emp.roles.forEach((_, j) => {
      const t = city[emp.key + '_' + j]
      if (!t) return
      const [x, z] = towerSlot(positions[i], emp.roles.length, j, t.depth)
      out.push({ i, object: t.object, x, z })
    }))
    return out
  }, [city, positions])
  useFrame(() => {
    list.forEach((t, k) => {
      const g = groups.current[k]
      if (!g) return
      const s = rise(smooth.current, showAll || t.i === selected)
      g.visible = s > 0.01; g.scale.y = Math.max(0.001, s)
    })
  })
  return list.map((t, k) => (
    <group key={k} ref={(g) => { groups.current[k] = g }} position={[t.x, 0, t.z]} onClick={(e) => { if (level > 1) return; e.stopPropagation(); onPick(t.i) }}>
      <primitive object={t.object} />
    </group>
  ))
}
