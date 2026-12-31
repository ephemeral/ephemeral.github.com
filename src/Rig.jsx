import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { PW, PH, MAX, sstep } from './theme.js'
import { pageFrame } from './layout.js'

// Caméra libre, façon canevas : une cible au sol (x, z) et une distance d.
// - goal : là où on veut aller (molette, glisser, boutons) ; cur : là où la caméra est, qui rattrape goal.
// - Le « niveau » n'est plus un état : il se déduit de la distance, entre quatre distances repères.
// - api.current expose zoomAt / panBy / flyTo au reste de l'app.
export function Rig({ api, smooth, insets, positions, allCards, focus, portrait, reduced, onLevel, onFocus }) {
  const { camera, size } = useThree()
  const st = useMemo(() => ({
    goal: { x: 0, z: 0, d: 0 }, cur: { x: 0, z: 0, d: 0 }, ready: false,
    refs: [40, 20, 10, 5], dMin: 1, off: () => 0, level: -1, fi: -1, fj: -1, lock: null,
    scratch: new THREE.PerspectiveCamera(), v: new THREE.Vector3(), dir: new THREE.Vector3(),
  }), [])
  const sizeRef = useRef(size)
  sizeRef.current = size

  // Altitude continue 0 → 3 à partir de la distance (interpolation en log entre les repères).
  const zOf = (d) => {
    const R = st.refs
    if (d >= R[0]) return 0
    for (let i = 0; i < MAX; i++) if (d >= R[i + 1]) return i + (Math.log(R[i]) - Math.log(d)) / (Math.log(R[i]) - Math.log(R[i + 1]))
    return MAX
  }
  const TILT = [portrait ? 0.4 : 0.6, 0.36, 0.32, 0.28]   // on garde de l'oblique pour voir les tours derrière les cases
  const tiltOf = (d) => { const z = zOf(d), i = Math.min(MAX - 1, Math.floor(z)); return TILT[i] + (TILT[i + 1] - TILT[i]) * (z - i) }
  const pose = (cam, s) => {
    const tilt = tiltOf(s.d)
    cam.position.set(s.x, s.d * Math.cos(tilt), s.z + s.d * Math.sin(tilt))
    cam.lookAt(s.x, 0, s.z)
    cam.updateMatrixWorld()
  }
  // Point sous un pixel de l'écran, à la hauteur y0 (0 = le sol), pour un état de caméra donné.
  const groundAt = (sx, sy, s, y0 = 0) => {
    const c = st.scratch, sz = sizeRef.current
    c.fov = camera.fov; c.aspect = sz.width / sz.height; c.near = camera.near; c.far = camera.far
    c.updateProjectionMatrix(); pose(c, s)
    st.v.set((sx / sz.width) * 2 - 1, -(sy / sz.height) * 2 + 1, 0.5).unproject(c)
    st.dir.copy(st.v).sub(c.position)
    const k = (y0 - c.position.y) / st.dir.y
    return { x: c.position.x + st.dir.x * k, z: c.position.z + st.dir.z * k }
  }
  const clampGoal = () => {
    const f = pageFrame(portrait)
    const lx = f.w / 2 + 1, lz = f.h / 2 + f.cz + 1
    const g = st.goal
    g.d = Math.max(st.dMin, Math.min(st.refs[0], g.d))
    g.x = Math.max(-lx, Math.min(lx, g.x)); g.z = Math.max(-lz, Math.min(lz, g.z))
  }
  // Distance pour cadrer la carte d'un rôle dans ce que la fiche laisse libre.
  const cardDist = (c, t, aspect, usable) => {
    const d = portrait
      ? Math.max(c.h / 2 / t / 0.2, c.w / 2 / (t * aspect) / 0.8)
      : Math.max(c.h / 2 / t / (usable * 0.82), c.w / 2 / (t * aspect) / 0.42)
    return Math.min(d, st.refs[2] * 0.85)
  }

  api.current = {
    // Zoom continu qui garde fixe le point du sol sous le curseur.
    zoomAt(sx, sy, factor) {
      st.lock = null
      // En vue ville, on vise ce qui est sous le curseur à la hauteur des toits (là où sont les étiquettes), pas le sol derrière.
      const y0 = 3 * (1 - sstep(0.15, 0.85, zOf(st.goal.d)))   // les étiquettes s'effacent sur cette plage
      const a = groundAt(sx, sy, st.goal, y0)
      st.goal.d *= factor; clampGoal()
      const b = groundAt(sx, sy, st.goal, y0)
      st.goal.x += a.x - b.x; st.goal.z += a.z - b.z; clampGoal()
    },
    panBy(dx, dy) {
      st.lock = null
      const sz = sizeRef.current, t = Math.tan((camera.fov * Math.PI) / 360)
      const perPixel = (2 * st.goal.d * t) / sz.height
      st.goal.x -= dx * perPixel
      st.goal.z -= (dy * perPixel) / Math.max(0.5, Math.cos(tiltOf(st.goal.d)))
      clampGoal()
    },
    // Vues cadrées : 0 la ville, 1 la page, 2 un employeur, 3 un rôle.
    flyTo(n, i = Math.max(0, st.fi), j = Math.max(0, st.fj)) {
      const sz = sizeRef.current, aspect = sz.width / sz.height, t = Math.tan((camera.fov * Math.PI) / 360)
      const [top, bot] = insets.current, usable = Math.max(0.4, (sz.height - top - bot) / sz.height)
      const R = st.refs, off = st.off, { cz } = pageFrame(portrait)
      const lvl = Math.max(0, Math.min(MAX, n))
      // Une vue cadrée désigne ce qu'on regarde, jusqu'au prochain geste libre.
      st.lock = lvl >= 2 ? [i, lvl === MAX ? Math.min(j, allCards[i].length - 1) : -1] : null
      if (lvl === 0) st.goal = { x: 0, z: cz + off(R[0]) - 0.6, d: R[0] }
      else if (lvl === 1) st.goal = { x: 0, z: cz + off(R[1]), d: R[1] }
      else {
        const [x, z] = positions[i]
        if (lvl === 2) st.goal = { x, z: z + off(R[2]), d: R[2] }
        else {
          const c = allCards[i][Math.min(j, allCards[i].length - 1)], d = cardDist(c, t, aspect, usable)
          st.goal = portrait ? { x: x + c.dx, z: z + c.dz + d * t * 0.28, d } : { x: x + c.dx + d * t * aspect * 0.44, z: z + c.dz + off(d), d }
        }
      }
    },
  }

  useFrame((_, dt) => {
    const aspect = size.width / size.height
    const t = Math.tan((camera.fov * Math.PI) / 360)
    const { w: pageW, h: pageH } = pageFrame(portrait)
    const [top, bot] = insets.current
    const usable = Math.max(0.4, (size.height - top - bot) / size.height)
    const frame = (w, h, m) => Math.max(h / 2 / t / usable, w / 2 / (t * aspect)) * m
    st.off = (d) => -((top - bot) / 2) * ((2 * d * t) / size.height)
    // Distances repères : la ville, la page, un employeur, un rôle (celui qu'on regarde).
    const page = frame(pageW, pageH, 1.06)
    st.refs[0] = page * 1.32; st.refs[1] = page; st.refs[2] = frame(PW, PH, 1.1)
    // Le repère « rôle » dépend de la carte regardée (celle qu'on vise si une vue cadrée est en cours).
    const li = st.lock ? st.lock[0] : Math.max(0, st.fi), lj = st.lock && st.lock[1] >= 0 ? st.lock[1] : Math.max(0, st.fj)
    const fc = allCards[li]?.[lj] ?? allCards[li]?.[0] ?? allCards[0][0]
    st.refs[3] = cardDist(fc, t, aspect, usable)
    // On peut s'approcher jusqu'à la plus petite carte, quelle que soit celle qu'on regarde.
    st.dMin = Math.min(...allCards.flat().map((c) => cardDist(c, t, aspect, usable))) * 0.8
    if (!st.ready) { api.current.flyTo(0); Object.assign(st.cur, st.goal); st.ready = true }
    clampGoal()

    const k = reduced ? 1 : 1 - Math.exp(-10 * Math.min(dt, 0.05))
    st.cur.x += (st.goal.x - st.cur.x) * k
    st.cur.z += (st.goal.z - st.cur.z) * k
    st.cur.d = Math.exp(Math.log(st.cur.d) + (Math.log(st.goal.d) - Math.log(st.cur.d)) * k)
    pose(camera, st.cur)

    const z = zOf(st.cur.d)
    smooth.current += (z - smooth.current) * (reduced ? 1 : 1 - Math.exp(-12 * Math.min(dt, 0.05)))
    const lvl = Math.round(zOf(st.goal.d))
    if (lvl !== st.level) { st.level = lvl; onLevel(lvl) }

    // Ce qu'on regarde : l'employeur et le rôle les plus proches du centre de la zone libre.
    const s = Math.max(0, Math.min(1, (z - 2.3) / 0.5))
    const fx = portrait ? size.width / 2 : size.width * (0.5 - 0.22 * s)
    const mid = top + (size.height - top - bot) / 2
    const fy = portrait ? mid + (size.height * 0.36 - mid) * s : mid
    const F = groundAt(fx, fy, st.cur)
    let bi = 0, bd = Infinity
    positions.forEach(([x, zz], i) => { const q = Math.hypot(x - F.x, zz - F.z); if (q < bd) { bd = q; bi = i } })
    if (st.lock) bi = st.lock[0]
    let bj = 0; bd = Infinity
    allCards[bi].forEach((c, j) => { const q = Math.hypot(positions[bi][0] + c.dx - F.x, positions[bi][1] + c.dz - F.z); if (q < bd) { bd = q; bj = j } })
    if (st.lock && st.lock[1] >= 0) bj = st.lock[1]
    if (bi !== st.fi || bj !== st.fj) { st.fi = bi; st.fj = bj; onFocus(bi, bj) }
    focus.current = [bi, bj]
  })
  return null
}
