// Tests du Worker de négociation Markdown : npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { negotiate, parseAccept, isPage, markdownPath, handle } from '../cloudflare/worker.js'

// Faux GitHub Pages : quelques pages HTML, leurs versions Markdown et la 404.
const ORIGIN = {
  '/': ['text/html; charset=utf-8', '<!doctype html><title>Home</title>'],
  '/index.md': ['text/markdown', '# Pierre-Alexandre Lacerte\n'],
  '/about/': ['text/html; charset=utf-8', '<!doctype html><title>About</title>'],
  '/about/index.md': ['text/markdown', '# About Pierre-Alexandre Lacerte\n'],
  '/404.md': ['text/markdown', '# Page not found\n\nThis page does not exist (HTTP 404).\n'],
  '/og.jpg': ['image/jpeg', 'JPEG'],
}
const calls = []
async function origin(request) {
  const path = new URL(request.url).pathname
  calls.push(path)
  const hit = ORIGIN[path]
  if (!hit) return new Response('<!doctype html><title>404</title>', { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8', Vary: 'Accept-Encoding' } })
  return new Response(hit[1], { status: 200, headers: { 'Content-Type': hit[0], Vary: 'Accept-Encoding', 'Cache-Control': 'max-age=600' } })
}
const get = (path, accept, method = 'GET') => handle(new Request('https://palacerte.com' + path, { method, headers: accept ? { Accept: accept } : {} }), origin)

test('parseAccept lit les plages et les q-values', () => {
  assert.deepEqual(parseAccept('text/markdown;q=0.9, text/html'), [
    { type: 'text', subtype: 'markdown', q: 0.9 },
    { type: 'text', subtype: 'html', q: 1 },
  ])
})

test('negotiate suit les q-values et la spécificité (RFC 9110)', () => {
  assert.equal(negotiate(undefined), 'html')
  assert.equal(negotiate(''), 'html')
  assert.equal(negotiate('text/markdown'), 'markdown')
  assert.equal(negotiate('text/html'), 'html')
  assert.equal(negotiate('*/*'), 'html')
  assert.equal(negotiate('text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'), 'html') // navigateur
  assert.equal(negotiate('text/markdown, text/html;q=0.5'), 'markdown')
  assert.equal(negotiate('text/html, text/markdown;q=0.5'), 'html')
  assert.equal(negotiate('text/markdown, text/html'), 'html') // égalité : HTML
  assert.equal(negotiate('text/*;q=0.5, text/markdown'), 'markdown')
  assert.equal(negotiate('text/markdown;q=0, */*'), 'html')
  assert.equal(negotiate('application/json'), null)
  assert.equal(negotiate('image/png, text/html;q=0'), null)
})

test('isPage et markdownPath', () => {
  for (const p of ['/', '/about/', '/about', '/index.html', '/__probe']) assert.equal(isPage(p), true, p)
  for (const p of ['/og.jpg', '/cv.md', '/llms.txt', '/assets/index.js']) assert.equal(isPage(p), false, p)
  assert.equal(markdownPath('/'), '/index.md')
  assert.equal(markdownPath('/about/'), '/about/index.md')
  assert.equal(markdownPath('/about'), '/about/index.md')
  assert.equal(markdownPath('/index.html'), '/index.md')
  assert.equal(markdownPath('/about/index.html'), '/about/index.md')
})

test('Accept: text/markdown sur la page d’accueil renvoie du Markdown avec Vary: Accept', async () => {
  const r = await get('/', 'text/markdown')
  assert.equal(r.status, 200)
  assert.equal(r.headers.get('Content-Type'), 'text/markdown; charset=utf-8')
  assert.equal(r.headers.get('Vary'), 'Accept')
  assert.equal(r.headers.get('Cache-Control'), 'max-age=600')
  assert.match(await r.text(), /^# Pierre-Alexandre Lacerte/)
})

test('Accept: text/html garde la page HTML, avec Vary complété', async () => {
  const r = await get('/', 'text/html')
  assert.equal(r.status, 200)
  assert.match(r.headers.get('Content-Type'), /^text\/html/)
  assert.equal(r.headers.get('Vary'), 'Accept-Encoding, Accept')
  assert.match(await r.text(), /<title>Home/)
})

test('sans Accept, le HTML est servi comme avant', async () => {
  const r = await get('/about/')
  assert.match(r.headers.get('Content-Type'), /^text\/html/)
  assert.match(r.headers.get('Vary'), /Accept$/)
})

test('les sous-pages ont aussi leur version Markdown', async () => {
  const r = await get('/about', 'text/markdown')
  assert.equal(r.status, 200)
  assert.match(await r.text(), /^# About/)
})

test('page inexistante + Markdown : 404 avec un corps Markdown', async () => {
  const r = await get('/__ora-404-probe-test', 'text/markdown')
  assert.equal(r.status, 404)
  assert.equal(r.headers.get('Content-Type'), 'text/markdown; charset=utf-8')
  assert.equal(r.headers.get('Vary'), 'Accept')
  const body = await r.text()
  assert.ok(body.length >= 20)
  assert.match(body, /HTTP 404/)
})

test('page inexistante + HTML : 404 HTML de GitHub Pages, inchangée', async () => {
  const r = await get('/__nope', 'text/html')
  assert.equal(r.status, 404)
  assert.match(r.headers.get('Content-Type'), /^text\/html/)
})

test('type non supporté : 406', async () => {
  const r = await get('/', 'application/json')
  assert.equal(r.status, 406)
  assert.equal(r.headers.get('Vary'), 'Accept')
})

test('HEAD renvoie les mêmes en-têtes sans corps', async () => {
  const r = await get('/', 'text/markdown', 'HEAD')
  assert.equal(r.status, 200)
  assert.equal(r.headers.get('Content-Type'), 'text/markdown; charset=utf-8')
  assert.equal(await r.text(), '')
})

test('les fichiers passent tels quels, sans négociation', async () => {
  calls.length = 0
  const r = await get('/og.jpg', 'text/markdown')
  assert.equal(r.headers.get('Content-Type'), 'image/jpeg')
  assert.deepEqual(calls, ['/og.jpg'])
})
