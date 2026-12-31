import { PW, PH, GAP, ROW_GAP } from './theme.js'
import { ROLES } from './content.js'

export const grid = (portrait) => (portrait ? [2, 3] : [3, 2])   // colonnes, rangées

export function layout(portrait) {
  const [cols, rows] = grid(portrait)
  return ROLES.map((_, i) => [((i % cols) - (cols - 1) / 2) * (PW + GAP), (Math.floor(i / cols) - (rows - 1) / 2) * (PH + ROW_GAP) + ROW_GAP / 2])
}

// Dimensions de la page entière, bandes de tours comprises.
export function pageSize(portrait) {
  const [cols, rows] = grid(portrait)
  return [cols * PW + (cols - 1) * GAP, rows * (PH + ROW_GAP)]
}

// Le bâtiment du Lab est un peu à l'écart : à droite de la ville sur un écran large, devant sur un téléphone.
const LAB_ROOM = { side: 3.6, front: 2.2 }
export function labSpot(portrait) {
  const [w, h] = pageSize(portrait)
  return portrait ? [0, h / 2 + 1.1] : [w / 2 + 2, h / 2 - PH / 2]
}

// Ce que la caméra doit cadrer : la page et le Lab. cz = le centre du cadre en profondeur.
export function pageFrame(portrait) {
  const [w, h] = pageSize(portrait)
  return portrait ? { w, h: h + LAB_ROOM.front, cz: LAB_ROOM.front / 2 } : { w: w + 2 * LAB_ROOM.side, h, cz: 0 }
}

// Les tours d'un employeur forment une rangée derrière sa case, une par rôle, de gauche à droite.
export function towerSlot(pos, n, j, depth) {
  return [pos[0] + (j - (n - 1) / 2) * (PW / n), pos[1] - PH / 2 - 0.2 - depth / 2]
}

// Les rôles d'un employeur sont rangés en grille à l'intérieur de sa case.
export function subLayout(n) {
  const cols = Math.min(n, 3), rows = Math.ceil(n / cols), pad = 0.28, gap = 0.16
  const w = (PW - 2 * pad - (cols - 1) * gap) / cols
  const h = (PH - 2 * pad - (rows - 1) * gap) / rows
  return Array.from({ length: n }, (_, i) => ({
    w, h,
    dx: -PW / 2 + pad + w / 2 + (i % cols) * (w + gap),
    dz: -PH / 2 + pad + h / 2 + Math.floor(i / cols) * (h + gap),
  }))
}
