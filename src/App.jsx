import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { ACCENT, INK, PAPER, MAX } from './theme.js'
import { ROLES, CONTACT, localize } from './content.js'
import { LAB } from './lab.js'
import { UI } from './i18n.js'
import { labSpot, layout, subLayout } from './layout.js'
import { makeTexture, makeRoleTexture } from './textures.js'
import { Rig } from './Rig.jsx'
import { Icon, Panel, RoleCards } from './Panels.jsx'
import { Towers, BlenderTowers, useCity } from './City.jsx'
import { VHS, FX } from './VHS.jsx'
import { Project } from './Project.jsx'
import { Sheet } from './Sheet.jsx'
import { Lab } from './Lab.jsx'
import { LabBuilding } from './LabBuilding.jsx'

// Site en anglais pour l'instant. La version française est prête dans content.js et i18n.js, à revoir plus tard.
const LANG = 'en'
const t = UI[LANG]
const roles = localize(ROLES, LANG)
const lab = localize(LAB, LANG)
const openLab = () => { window.location.hash = 'lab' }
const atLab = () => window.location.hash === '#lab'

export function App() {
  const [level, setLevel] = useState(0)
  const [selected, setSelected] = useState(1)   // l'employeur qu'on regarde
  const [sub, setSub] = useState(0)             // le rôle qu'on regarde chez cet employeur
  const [showAll, setShowAll] = useState(false) // au niveau des rôles : garder les autres employeurs visibles ?
  const [glitch, setGlitch] = useState(false)
  const [fxLevel, setFxLevel] = useState(1)   // VHS léger par défaut
  const [ink, setInk] = useState(1)   // 0 sans, 1 douce, 2 forte
  const [labOpen, setLabOpen] = useState(atLab)   // l'adresse #lab ouvre directement le Lab
  const city = useCity()
  const shader = fxLevel > 0
  const burst = useRef(0)
  const [fonts, setFonts] = useState(0)
  const [portrait, setPortrait] = useState(() => window.innerWidth < window.innerHeight)
  const stage = useRef(null)
  const reduced = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, [])
  const levelRef = useRef(0)
  levelRef.current = level

  const labRef = useRef(labOpen)
  labRef.current = labOpen
  useEffect(() => {
    const on = () => setLabOpen(atLab())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  const closeLab = useCallback(() => {
    window.history.replaceState(null, '', window.location.pathname + window.location.search)
    setLabOpen(false)
  }, [])

  const api = useRef(null)        // zoomAt / panBy / flyTo, fournis par Rig
  const focus = useRef([1, 0])
  const smooth = useRef(0)
  const labels = useRef([])
  const labLabel = useRef(null)
  const insets = useRef([120, 70])
  const hudTop = useRef(null)
  const hudBot = useRef(null)
  const lastDrag = useRef(0)
  const tourAt = useRef({ index: -1, at: 0 })

  // Le niveau affiché suit l'altitude de la caméra ; à chaque changement, un coup de glitch.
  const onLevel = useCallback((n) => {
    if (n === levelRef.current) return
    levelRef.current = n
    setLevel(n)
    burst.current = 1
    if (!reduced) { setGlitch(true); setTimeout(() => setGlitch(false), 400) }
  }, [reduced])
  const onFocus = useCallback((i, j) => { setSelected(i); setSub(j) }, [])
  const go = useCallback((n) => { api.current?.flyTo(n) }, [])

  // Le fil de la carrière : tous les rôles datés, du plus récent au plus ancien (le Profil n'en fait pas partie).
  const timeline = useMemo(() => ROLES.flatMap((e, i) => (e.key === 'profil' ? [] : e.roles.map((_, j) => [i, j]))), [])
  const focusRef = useRef([1, 0])
  focusRef.current = [selected, sub]
  // dir = +1 vers le rôle plus ancien, -1 vers le plus récent. Hors de la vue rôle, le premier appui amène au rôle regardé.
  const step = useCallback((dir) => {
    const flying = Date.now() - tourAt.current.at < 1500
    let k = flying ? tourAt.current.index : timeline.findIndex(([i, j]) => i === focusRef.current[0] && j === focusRef.current[1])
    if (k < 0 || (levelRef.current < 2 && !flying)) k = 0   // depuis la vue d'ensemble, on commence par le rôle actuel
    else if (levelRef.current === MAX || flying) k = Math.max(0, Math.min(timeline.length - 1, k + dir))
    tourAt.current = { index: k, at: Date.now() }
    api.current?.flyTo(MAX, timeline[k][0], timeline[k][1])
  }, [timeline])

  useEffect(() => {
    const on = () => {
      setPortrait(window.innerWidth < window.innerHeight)
      if (hudTop.current && hudBot.current) {
        insets.current = [hudTop.current.offsetHeight, hudBot.current.offsetHeight]
        stage.current.style.setProperty('--foot', hudBot.current.offsetHeight + 'px')
      }
    }
    on()
    window.addEventListener('resize', on)
    let alive = true
    const wait = document.fonts ? Promise.all([document.fonts.load('104px Anton'), document.fonts.load('48px VT323'), document.fonts.load('500 40px "Space Grotesk"')]) : Promise.resolve()
    Promise.race([wait, new Promise((r) => setTimeout(r, 2500))]).catch(() => {}).then(() => { if (alive) { setFonts(1); on() } })
    return () => { alive = false; window.removeEventListener('resize', on) }
  }, [])

  // Navigation façon canevas : molette ou pinch = zoom continu sous le curseur, glisser = déplacement.
  useEffect(() => {
    const el = stage.current
    const local = (cx, cy) => { const r = el.getBoundingClientRect(); return [cx - r.left, cy - r.top] }
    const wheel = (e) => {
      if (e.target.closest && e.target.closest('.sheet, .lab')) return
      e.preventDefault()
      const unit = e.deltaMode === 1 ? 33 : 1
      const [x, y] = local(e.clientX, e.clientY)
      api.current?.zoomAt(x, y, Math.exp(e.deltaY * unit * (e.ctrlKey ? 0.012 : 0.002)))
    }
    let d0 = 0
    const dist = (e) => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY)
    const ts = (e) => { if (!labRef.current && e.touches.length === 2) { d0 = dist(e); lastDrag.current = Date.now() } }
    const tm = (e) => {
      if (e.touches.length !== 2 || !d0) return
      e.preventDefault()
      const d = dist(e)
      const [x, y] = local((e.touches[0].clientX + e.touches[1].clientX) / 2, (e.touches[0].clientY + e.touches[1].clientY) / 2)
      api.current?.zoomAt(x, y, d0 / d)
      d0 = d; lastDrag.current = Date.now()
    }
    const te = (e) => { if (d0 && e.touches.length < 2) { d0 = 0; lastDrag.current = Date.now() } }
    // Glisser pour se déplacer. Un glisser ne compte pas comme un clic.
    let drag = null
    const pointers = new Set()
    const pd = (e) => {
      pointers.add(e.pointerId)
      if (pointers.size !== 1 || e.button > 0 || (e.target.closest && e.target.closest('.sheet, .hud, .lab'))) { drag = null; return }
      drag = { x: e.clientX, y: e.clientY, moved: false }
    }
    const pm = (e) => {
      if (!drag || pointers.size !== 1 || d0) return
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y
      if (!drag.moved && Math.hypot(dx, dy) < 6) return
      drag.moved = true; drag.x = e.clientX; drag.y = e.clientY
      el.style.cursor = 'grabbing'
      api.current?.panBy(dx, dy)
    }
    const pu = (e) => {
      pointers.delete(e.pointerId)
      if (drag && drag.moved) lastDrag.current = Date.now()
      drag = null; el.style.cursor = ''
    }
    const key = (e) => {
      if (labRef.current) return
      if (e.key === '+' || e.key === '=' || e.key === 'ArrowUp') go(levelRef.current + 1)
      else if (e.key === '-' || e.key === 'ArrowDown' || e.key === 'Escape') go(levelRef.current - 1)
      else if (e.key === 'ArrowRight') step(1)
      else if (e.key === 'ArrowLeft') step(-1)
    }
    el.addEventListener('wheel', wheel, { passive: false })
    el.addEventListener('pointerdown', pd)
    window.addEventListener('pointermove', pm)
    window.addEventListener('pointerup', pu)
    window.addEventListener('pointercancel', pu)
    el.addEventListener('touchstart', ts, { passive: true })
    el.addEventListener('touchmove', tm, { passive: false })
    el.addEventListener('touchend', te)
    el.addEventListener('touchcancel', te)
    window.addEventListener('keydown', key)
    return () => {
      el.removeEventListener('wheel', wheel); el.removeEventListener('pointerdown', pd)
      window.removeEventListener('pointermove', pm); window.removeEventListener('pointerup', pu); window.removeEventListener('pointercancel', pu)
      el.removeEventListener('touchstart', ts); el.removeEventListener('touchmove', tm)
      el.removeEventListener('touchend', te); el.removeEventListener('touchcancel', te)
      window.removeEventListener('keydown', key)
    }
  }, [go, step])

  const positions = useMemo(() => layout(portrait), [portrait])
  const labPos = useMemo(() => labSpot(portrait), [portrait])
  const textures = useMemo(() => roles.map((r) => makeTexture(r)), [fonts])
  const allCards = useMemo(() => ROLES.map((e) => subLayout(e.roles.length)), [])
  const roleTextures = useMemo(() => roles.map((e, i) => e.roles.map((r, j) => makeRoleTexture(r, allCards[i][j], e, j))), [allCards, fonts])
  useEffect(() => () => roleTextures.forEach((list) => list.forEach((x) => x.dispose())), [roleTextures])
  const sj = Math.min(sub, allCards[selected].length - 1)
  // Clic sur un employeur : on vole vers sa case. Clic sur un rôle : vers sa carte.
  const dragged = () => Date.now() - lastDrag.current < 400
  const pick = (i) => { if (!dragged()) api.current?.flyTo(2, i, 0) }
  const pickLab = () => { if (!dragged()) openLab() }
  const pickSub = (i, j) => { if (dragged()) return; if (level < 2) pick(i); else api.current?.flyTo(3, i, j) }

  return (
    <div ref={stage} className={'stage' + (shader ? ' shader' : '') + (level === 3 ? ' terrain' : '') + (glitch ? ' glitch' : '')}>
      <Canvas frameloop={labOpen ? 'never' : 'always'} camera={{ fov: 40, near: 0.1, far: 400, position: [0, 40, 3] }} dpr={[1, 1.5]}>
        <color attach="background" args={[INK]} />
        <gridHelper args={[160, 160, '#2a2a30', '#17171c']} position={[0, -0.02, 0]} />
        <Rig api={api} smooth={smooth} insets={insets} positions={positions} allCards={allCards} focus={focus} portrait={portrait} reduced={reduced} onLevel={onLevel} onFocus={onFocus} />
        {city
          ? <BlenderTowers city={city} positions={positions} smooth={smooth} level={level} selected={selected} showAll={showAll} onPick={(i) => pick(i)} />
          : <Towers positions={positions} smooth={smooth} level={level} selected={selected} showAll={showAll} onPick={(i) => pick(i)} />}
        <LabBuilding pos={labPos} smooth={smooth} reduced={reduced} onPick={pickLab} />
        {roles.map((r, i) => (
          <Panel key={r.key} role={r} pos={positions[i]} tex={textures[i]} level={level} smooth={smooth} active={i === selected} showAll={showAll} onPick={() => pick(i)} />
        ))}
        {roles.map((r, i) => (
          <RoleCards key={r.key} pos={positions[i]} cards={allCards[i]} textures={roleTextures[i]} smooth={smooth} active={i === selected} showAll={showAll} sub={sj} onPick={(j) => pickSub(i, j)} />
        ))}
        <Project positions={positions} labPos={labPos} labRef={labLabel} refs={labels} smooth={smooth} city={city} />
        <VHS level={fxLevel} glitch={burst} reduced={reduced} ink={ink} />
      </Canvas>

      <div className="labels">
        {roles.map((r, i) => (
          <button key={r.key} ref={(el) => { labels.current[i] = el }} type="button" className={'node' + (r.now ? ' now' : '')}
            style={{ pointerEvents: level === 0 ? 'auto' : 'none' }} tabIndex={level === 0 ? 0 : -1} aria-hidden={level !== 0} onClick={() => pick(i)}>
            <Icon kind={r.icon} color={r.now ? ACCENT : PAPER} />
            <span className="ntx">
              <span className="nd">{r.date.toUpperCase()}</span>
              <span className="nt">{r.short}</span>
            </span>
          </button>
        ))}
        <button ref={labLabel} type="button" className="node" aria-haspopup="dialog"
          style={{ pointerEvents: level === 0 ? 'auto' : 'none' }} tabIndex={level === 0 ? 0 : -1} aria-hidden={level !== 0} onClick={pickLab}>
          <Icon kind="flask" color={PAPER} />
          <span className="ntx">
            <span className="nd">{t.labTag}</span>
            <span className="nt">{t.lab}</span>
          </span>
        </button>
      </div>

      <header ref={hudTop} className="hud top">
        <div className="osd">
          <span className="play">PLAY &gt; SP</span>
          <h1 aria-label="Pierre-Alexandre Lacerte"><span>Pierre-Alexandre</span><span>Lacerte</span></h1>
          <span className="alt">{t.view(t.levels[level])} · {t.altitude} {MAX + 1 - level}/{MAX + 1}{level >= 2 ? ' · ' + roles[selected].short.toUpperCase() : ''}</span>
          <p className="links">{CONTACT.map((c) => <a key={c.key} href={c.href} {...(c.key === 'email' ? {} : { target: '_blank', rel: 'noopener' })}>{c.label.toUpperCase()}</a>)}</p>
        </div>
        <nav aria-label={t.zoomNav}>
          {t.levels.map((l, i) => (
            <button key={l} type="button" aria-current={i === level ? 'true' : undefined} className={i === level ? 'on' : ''} onClick={() => go(i)}>0{i + 1} {l}</button>
          ))}
          <button type="button" className="arrow" aria-label={t.newer} title={t.newerTitle} onClick={() => step(-1)}>←</button>
          <button type="button" className="arrow" aria-label={t.older} title={t.olderTitle} onClick={() => step(1)}>→</button>
          <button type="button" className="labbtn" aria-haspopup="dialog" onClick={openLab}>{t.lab.toUpperCase()}</button>
        </nav>
      </header>

      {level === 3 && <Sheet key={selected + '-' + sj} t={t} parent={roles[selected]} role={roles[selected].roles[sj]}
        tour={(() => { const k = timeline.findIndex(([i, j]) => i === selected && j === sj); return k < 0 ? null : { index: k, total: timeline.length, onNewer: () => step(-1), onOlder: () => step(1) } })()} />}

      <footer ref={hudBot} className="hud bottom">
        <span className="hint">{t.hint}</span>
        <div className="fxbar" role="group" aria-label={t.fxGroup}>
          <span className="fxname"><span className="pre">VHS · </span>{t.fx[fxLevel]}</span>
          {FX.map((f, i) => (
            <button key={f.name} type="button" aria-pressed={i === fxLevel} aria-label={'VHS ' + t.fx[i]} onClick={() => setFxLevel(i)}>{i === 0 ? 'CSS' : i}</button>
          ))}
        </div>
        <div className="zoom">
          <button type="button" className="ink" aria-pressed={showAll} aria-label={t.neighborsAria} title={t.neighborsAria} onClick={() => setShowAll((v) => !v)}>{t.neighbors}</button>
          <button type="button" className="ink" aria-pressed={ink > 0} disabled={!shader} onClick={() => setInk((v) => (v + 1) % 3)}>{t.ink[ink]}</button>
          <button type="button" onClick={() => go(level - 1)} disabled={level === 0} aria-label={t.zoomOut}><span className="pre">ZOOM </span>−</button>
          <button type="button" onClick={() => go(level + 1)} disabled={level === MAX} aria-label={t.zoomIn}><span className="pre">ZOOM </span>+</button>
        </div>
      </footer>
      {labOpen && <Lab t={t} projects={lab} reduced={reduced} onClose={closeLab} />}
      <div className="scan" aria-hidden="true"></div>
      <div className="track" aria-hidden="true"></div>
    </div>
  )
}
