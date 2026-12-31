// Tests des fichiers générés pour les agents : npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { LAB } from '../src/lab.js'
import { FILES, NAME, SHORT_NAME, markdown, llmsTxt, aboutMd, labMd, contactMd, privacyMd, notFoundMd } from '../scripts/agent-files.js'

test('chaque page HTML a sa version Markdown', () => {
  for (const name of Object.keys(FILES)) {
    if (name === '404.html') assert.ok(FILES['404.md'])
    else if (name.endsWith('index.html')) assert.ok(FILES[name.replace(/index\.html$/, 'index.md')], name)
  }
  assert.equal(FILES['index.md'](), markdown())
})

test('les versions Markdown sont non vides et commencent par un titre', () => {
  for (const make of [markdown, aboutMd, labMd, contactMd, privacyMd, notFoundMd]) {
    const md = make()
    assert.ok(md.length > 100, make.name)
    assert.match(md, /^# /, make.name)
  }
})

test('la 404 Markdown explique l’erreur et pointe vers llms.txt et le sitemap', () => {
  const md = notFoundMd()
  assert.match(md, /HTTP 404/)
  assert.match(md, /https:\/\/palacerte\.com\/llms\.txt/)
  assert.match(md, /https:\/\/palacerte\.com\/sitemap\.xml/)
})

test('llms.txt suit le format llmstxt.org : titre, résumé, sections de liens', () => {
  const txt = llmsTxt()
  assert.match(txt, /^# Pierre-Alexandre Lacerte\n\n> /)
  assert.match(txt, /\n## When to use this\n/)
  assert.match(txt, /\n## Optional\n/)
  for (const [, url] of txt.matchAll(/\]\((https?:[^)]+)\)/g)) assert.ok(new URL(url))
})

test('aucun titre de poste ne contient « engineer » (titre réservé au Québec)', () => {
  for (const make of [markdown, aboutMd, contactMd]) {
    const titles = make().split('\n').filter((l) => /^#{3,4} /.test(l) || /^- \*\*/.test(l))
    for (const t of titles) assert.ok(!/engineer\b/i.test(t.replace(/B\.Eng\. Computer Engineering/, '')), t)
  }
})

test('le nom affiché est Pierre-Alexandre Lacerte, la forme courte reste mentionnée', () => {
  assert.equal(NAME, 'Pierre-Alexandre Lacerte')
  assert.equal(SHORT_NAME, 'Pierre Lacerte')
  for (const make of [markdown, llmsTxt, aboutMd, FILES['about/index.html']]) {
    assert.match(make(), /^#? ?.*Pierre-Alexandre Lacerte/m, make.name)
    assert.match(make(), /Also known as Pierre Lacerte|also known as Pierre Lacerte/, make.name)
  }
})

test('chaque image ou vidéo du Lab existe dans public/ et a un texte de remplacement', () => {
  for (const p of LAB) {
    for (const m of p.media) {
      assert.ok(['image', 'video'].includes(m.type), m.src)
      for (const f of [m.src, m.poster, m.full].filter(Boolean)) assert.ok(existsSync(new URL('../public/' + f, import.meta.url)), f)
      assert.ok(m.alt, m.src)
    }
  }
})
