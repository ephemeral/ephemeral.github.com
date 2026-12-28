import React from 'react'

// tour : { index, total, onNewer, onOlder } pour passer d'un rôle au suivant dans le temps.
export function Sheet({ t, parent, role, tour }) {
  return (
    <aside className="sheet" aria-label={t.sheet}>
      {tour && (
        <div className="tour" role="group" aria-label={t.tour}>
          <button type="button" onClick={tour.onNewer} disabled={tour.index <= 0}>← <span className="pre">{t.newerBtn[0]}</span>{t.newerBtn[1]}</button>
          <span className="count">{tour.index + 1} / {tour.total}</span>
          <button type="button" onClick={tour.onOlder} disabled={tour.index >= tour.total - 1}><span className="pre">{t.olderBtn[0]}</span>{t.olderBtn[1]} →</button>
        </div>
      )}
      <p className="eyebrow">{t.roleView} · {parent.short.toUpperCase()}</p>
      <h2>{role.title}</h2>
      <p className="when">{role.date}</p>
      {role.text && <p className="txt">{role.text}</p>}
      {role.points.length > 0 && <ul className="list">{role.points.map((m) => <li key={m}>{m}</li>)}</ul>}
      <section className="role">
        <h3>{parent.heading}</h3>
        <p className="org">{parent.intro}</p>
        {parent.chips.length > 0 && <ul className="chips">{parent.chips.map((m) => <li key={m}>{m}</li>)}</ul>}
      </section>
    </aside>
  )
}
