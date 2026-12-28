import * as THREE from 'three'
import { ACCENT, INK, PAPER } from './theme.js'

export function wrap(ctx, text, maxW) {
  const words = text.split(' ')
  const lines = []
  let line = ''
  for (const w of words) {
    const t = line ? line + ' ' + w : w
    if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w } else line = t
  }
  if (line) lines.push(line)
  return lines
}

// Chaque case de comic est dessinée en canvas 2D puis posée comme texture.
export function makeTexture(role) {
  const W = 1024, H = 656
  const c = document.createElement('canvas')
  c.width = W; c.height = H
  const g = c.getContext('2d')
  const paper = role.style === 'paper'
  const bg = paper ? PAPER : INK
  const fg = paper ? INK : PAPER
  g.fillStyle = bg; g.fillRect(0, 0, W, H)
  if (role.style === 'ink' || role.style === 'paper') {
    g.fillStyle = paper ? '#c4c2ba' : '#33332f'
    for (let y = 12; y < H; y += 18) for (let x = 12 + ((y / 18) % 2) * 9; x < W; x += 18) {
      const r = 0.6 + 5.4 * Math.pow((x / W) * (y / H), 0.8)
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill()
    }
  }
  if (role.style === 'hatch') {
    g.strokeStyle = '#2b2b30'; g.lineWidth = 5
    for (let x = -H; x < W; x += 26) { g.beginPath(); g.moveTo(x, H); g.lineTo(x + H, 0); g.stroke() }
  }
  g.strokeStyle = role.style === 'dash' ? '#a3a39b' : PAPER
  g.lineWidth = 26
  if (role.style === 'dash') g.setLineDash([46, 30])
  g.strokeRect(13, 13, W - 26, H - 26)
  g.setLineDash([])
  if (paper) { g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(30, 30, W - 60, H - 60) }

  g.textBaseline = 'top'
  g.font = '44px Anton, Impact, sans-serif'
  const cap = role.date.toUpperCase()
  const cw = g.measureText(cap).width + 44
  g.fillStyle = paper ? INK : role.now ? ACCENT : PAPER
  g.fillRect(64, 64, cw, 72)
  g.fillStyle = paper ? PAPER : INK
  g.fillText(cap, 86, 76)

  g.font = '104px Anton, Impact, sans-serif'
  const lines = wrap(g, role.title.toUpperCase(), W - 150)
  let y = 176
  for (const l of lines) {
    const lw = g.measureText(l).width
    g.fillStyle = bg; g.fillRect(56, y - 4, lw + 24, 116)
    g.fillStyle = fg; g.fillText(l, 68, y)
    y += 112
  }
  g.font = '500 40px "Space Grotesk", system-ui, sans-serif'
  const ow = g.measureText(role.org).width
  g.fillStyle = bg; g.fillRect(56, y + 8, ow + 24, 60)
  g.fillStyle = fg; g.fillText(role.org, 68, y + 16)

  g.font = '48px VT323, monospace'
  const z = 'ZOOM + >'
  const zw = g.measureText(z).width
  g.fillStyle = bg; g.fillRect(W - zw - 92, H - 118, zw + 32, 62)
  g.fillStyle = paper ? INK : ACCENT; g.fillText(z, W - zw - 76, H - 112)

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

export function makeRoleTexture(r, card, parent, j) {
  const W = Math.round(card.w * 300), H = Math.round(card.h * 300)
  const c = document.createElement('canvas')
  c.width = W; c.height = H
  const g = c.getContext('2d')
  const paper = j % 2 === 1
  const bg = paper ? PAPER : INK, fg = paper ? INK : PAPER
  g.fillStyle = bg; g.fillRect(0, 0, W, H)
  g.fillStyle = paper ? '#c9c7bf' : '#2a2a27'
  for (let y = 10; y < H; y += 16) for (let x = 10 + ((y / 16) % 2) * 8; x < W; x += 16) {
    g.beginPath(); g.arc(x, y, 0.5 + 4 * Math.pow((x / W) * (y / H), 0.9), 0, Math.PI * 2); g.fill()
  }
  g.strokeStyle = paper ? INK : PAPER; g.lineWidth = 14; g.strokeRect(7, 7, W - 14, H - 14)
  g.textBaseline = 'top'
  const m = 30
  // Date en cartouche
  let cf = 30
  g.font = cf + 'px Anton, Impact, sans-serif'
  const cap = r.date.toUpperCase()
  while (g.measureText(cap).width > W - 2 * m - 24 && cf > 16) { cf -= 2; g.font = cf + 'px Anton, Impact, sans-serif' }
  g.fillStyle = parent.now && j === 0 ? ACCENT : fg
  g.fillRect(m, m, g.measureText(cap).width + 24, cf + 18)
  g.fillStyle = parent.now && j === 0 ? INK : bg
  g.fillText(cap, m + 12, m + 8)
  // Titre : on réduit la police jusqu'à ce qu'il tienne dans la carte
  const top = m + cf + 36, room = H - top - m - 44
  let f = Math.min(88, Math.floor(W / 6)), lines
  for (;;) {
    g.font = f + 'px Anton, Impact, sans-serif'
    lines = wrap(g, r.title.toUpperCase(), W - 2 * m)
    if (lines.length * f * 1.08 <= room || f <= 20) break
    f -= 2
  }
  let y = top
  for (const l of lines) {
    g.fillStyle = bg; g.fillRect(m - 6, y - 2, g.measureText(l).width + 12, f * 1.08)
    g.fillStyle = fg; g.fillText(l, m, y); y += f * 1.08
  }
  g.font = '32px VT323, monospace'
  g.fillStyle = bg; g.fillRect(W - m - 70, H - m - 34, 76, 36)
  g.fillStyle = paper ? INK : ACCENT; g.fillText('+ >', W - m - 58, H - m - 32)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

export function windowTexture(lit, accent) {
  const c = document.createElement('canvas')
  c.width = 32; c.height = 32
  const g = c.getContext('2d')
  g.fillStyle = '#050506'; g.fillRect(0, 0, 32, 32)
  let seed = lit * 977 + 13
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
  for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
    if (rnd() < (accent ? 0.8 : 0.45)) { g.fillStyle = accent ? ACCENT : PAPER; g.fillRect(4 + x * 16, 5 + y * 16, 8, 9) }
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.magFilter = THREE.NearestFilter
  return t
}
