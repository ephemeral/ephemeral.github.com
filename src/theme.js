// Couleurs, dimensions des cases et petits utilitaires partagés.
export const ACCENT = '#f2d21b'
export const INK = '#0a0a0c'
export const PAPER = '#e8e6df'
export const PW = 5
export const PH = 3.2
export const GAP = 0.6
export const ROW_GAP = 1.9   // bande derrière chaque case, où se dressent ses tours
export const LEVELS = ['SATELLITE', 'TACTIQUE', 'TERRAIN', 'RÔLE']   // noms affichés : voir i18n.js
export const MAX = LEVELS.length - 1

export const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

export function fit(w, h, t, aspect) {
  return Math.max(h / 2 / t, w / 2 / (t * aspect))
}

// Les tours restent debout en descendant, mais à hauteur réduite pour ne pas cacher les cases.
export const towerScale = (z) => 1 - 0.55 * sstep(0.3, 1.0, z)
