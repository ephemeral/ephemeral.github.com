import { useMemo } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { PH, sstep, towerScale } from './theme.js'
import { LAB_TOP } from './LabBuilding.jsx'
import { ROLES, towerH } from './content.js'

// Accroche des éléments HTML à des points 3D : on projette chaque position à l'écran.
export function Project({ positions, labPos, labRef, refs, smooth, city }) {
  const tops = useMemo(() => ROLES.map((e) => Math.max(...e.roles.map((_, j) => city?.[e.key + '_' + j]?.top ?? towerH(e.key, j)))), [city])
  const { camera, size } = useThree()
  const v = useMemo(() => new THREE.Vector3(), [])
  useFrame(() => {
    const o = String(1 - sstep(0.1, 0.65, smooth.current))
    const place = (el, x, top, z) => {
      if (!el) return
      v.set(x, (top + 0.5) * towerScale(smooth.current), z).project(camera)
      const px = (v.x * 0.5 + 0.5) * size.width
      const py = (-v.y * 0.5 + 0.5) * size.height
      el.style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px) translate(-50%,-50%)`
      el.style.opacity = o
    }
    positions.forEach(([x, z], i) => place(refs.current[i], x, tops[i], z - PH / 2 - 0.9))   // au-dessus de la rangée de tours
    place(labRef.current, labPos[0], LAB_TOP + (size.width < size.height ? 2.8 : 0.4), labPos[1] - 1.2)   // au-dessus de l’enseigne
  })
  return null
}
