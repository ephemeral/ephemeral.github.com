import React, { useLayoutEffect, useRef } from 'react'

function Media({ item, still }) {
  return (
    <figure>
      {item.type === 'video'
        ? <video src={item.src} poster={item.poster} aria-label={item.alt} controls muted loop playsInline autoPlay={!still} preload={still ? 'none' : 'metadata'} />
        : <a href={item.full ?? item.src} target="_blank" rel="noopener"><img src={item.src} alt={item.alt} loading="lazy" /></a>}
      {item.caption && <figcaption>{item.caption}</figcaption>}
    </figure>
  )
}

// Le Lab, en plein écran par-dessus la ville. <dialog> s'occupe du focus, de la touche Échap et du reste de la page.
export function Lab({ t, projects, reduced, onClose }) {
  const ref = useRef(null)
  // Layout : close() doit passer avant le retrait du DOM, sinon le focus ne revient pas au bouton LAB.
  useLayoutEffect(() => { const d = ref.current; d.showModal(); return () => d.close() }, [])
  // Pas de vrai lien #… : l'adresse doit rester #lab, sinon le Lab se ferme.
  const goTo = (key) => {
    const title = document.getElementById('lab-' + key)
    title.closest('article').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
    title.focus({ preventScroll: true })
  }
  return (
    <dialog ref={ref} className="lab" aria-labelledby="lab-title" onCancel={(e) => { e.preventDefault(); onClose() }}>
      <header>
        <div>
          <span className="play">{t.labOsd}</span>
          <h2 id="lab-title">{t.lab}</h2>
        </div>
        <button type="button" onClick={onClose}>{t.labClose} ×</button>
      </header>
      <nav className="toc" aria-label={t.labToc}>
        <ol>{projects.map((p) => <li key={p.key}><button type="button" onClick={() => goTo(p.key)}><b>{p.title}</b><span>{p.kind}</span></button></li>)}</ol>
      </nav>
      {projects.map((p) => (
        <article key={p.key}>
          <div className="media">
            {p.media.length > 0
              ? p.media.map((m) => <Media key={m.src} item={m} still={reduced} />)
              : <p className="nosignal"><span>{t.labEmpty}</span></p>}
          </div>
          <div className="about">
            <p className="eyebrow">{p.kind}</p>
            <h3 id={'lab-' + p.key} tabIndex={-1}>{p.title}</h3>
            <p className="tagline">{p.tagline}</p>
            <p className="txt">{p.text}</p>
            <ul className="list">{p.points.map((x) => <li key={x}>{x}</li>)}</ul>
            <ul className="chips">{p.chips.map((c) => <li key={c}>{c}</li>)}</ul>
            {p.credit && <p className="credit"><a href={p.credit.href} target="_blank" rel="noopener">{p.credit.text}</a></p>}
          </div>
        </article>
      ))}
    </dialog>
  )
}
