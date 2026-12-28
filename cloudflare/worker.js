// Worker Cloudflare placé devant GitHub Pages : négociation de contenu Markdown pour les agents.
//
// GitHub Pages sert des fichiers statiques sans pouvoir choisir selon l'en-tête Accept. Ce Worker le fait :
// - Accept préfère text/markdown → la version Markdown de la page (/chemin/index.md), en text/markdown ;
// - Accept préfère text/html, ou pas d'Accept → la page HTML habituelle, inchangée ;
// - ni l'un ni l'autre n'est acceptable → 406 Not Acceptable ;
// - page inexistante → 404, avec un corps Markdown si l'agent demande du Markdown.
// Les pages répondent toujours avec Vary: Accept. Les fichiers (images, .md, .txt, .js…) passent tels quels.
// Règles d'Accept et de q-values : RFC 9110 §12.5.1. Type Markdown : RFC 7763.

const HTML = 'text/html'
const MARKDOWN = 'text/markdown'
const MD_TYPE = 'text/markdown; charset=utf-8'

// Analyse un en-tête Accept en liste de { type, subtype, q }.
export function parseAccept(header) {
  return String(header || '')
    .split(',')
    .map((part) => {
      const [range, ...params] = part.trim().split(';').map((s) => s.trim())
      if (!range) return null
      const [type, subtype = '*'] = range.toLowerCase().split('/')
      let q = 1
      for (const p of params) {
        const [k, v] = p.split('=').map((s) => s.trim())
        if (k.toLowerCase() === 'q') q = Math.min(1, Math.max(0, Number.parseFloat(v)))
      }
      return { type, subtype, q: Number.isFinite(q) ? q : 0 }
    })
    .filter(Boolean)
}

// q d'un type précis : la plage la plus spécifique qui le couvre l'emporte (exacte, puis type/*, puis */*).
function qualityFor(mime, ranges) {
  const [type, subtype] = mime.split('/')
  let best = null
  for (const r of ranges) {
    const specificity = r.type === type && r.subtype === subtype ? 3 : r.type === type && r.subtype === '*' ? 2 : r.type === '*' && r.subtype === '*' ? 1 : 0
    if (specificity && (!best || specificity > best.specificity)) best = { specificity, q: r.q }
  }
  return best ? best.q : 0
}

// Renvoie 'markdown', 'html' ou null (rien d'acceptable). Sans Accept, ou à égalité, le HTML l'emporte.
export function negotiate(header) {
  if (!header || !String(header).trim()) return 'html'
  const ranges = parseAccept(header)
  const html = qualityFor(HTML, ranges)
  const md = qualityFor(MARKDOWN, ranges)
  if (html === 0 && md === 0) return null
  return md > html ? 'markdown' : 'html'
}

// Une « page » : la racine, un dossier (/about/), un chemin sans extension (/about) ou un .html.
export function isPage(pathname) {
  const last = pathname.split('/').pop()
  return last === '' || !last.includes('.') || last.endsWith('.html')
}

// Adresse de la version Markdown d'une page : / → /index.md, /about/ → /about/index.md, /about → /about/index.md.
export function markdownPath(pathname) {
  if (pathname.endsWith('.html')) return pathname.replace(/(index)?\.html$/, (m, idx) => (idx ? 'index.md' : '.md'))
  return pathname.endsWith('/') ? pathname + 'index.md' : pathname + '/index.md'
}

function withHeaders(response, extra, status = response.status) {
  const headers = new Headers(response.headers)
  for (const [k, v] of Object.entries(extra)) headers.set(k, v)
  return new Response(response.body, { status, statusText: status === response.status ? response.statusText : '', headers })
}

function addVaryAccept(response) {
  const vary = response.headers.get('Vary')
  const has = vary && vary.split(',').some((v) => v.trim().toLowerCase() === 'accept')
  return has ? response : withHeaders(response, { Vary: vary ? `${vary}, Accept` : 'Accept' })
}

function markdownResponse(source, status, method) {
  const headers = new Headers({ 'Content-Type': MD_TYPE, Vary: 'Accept', 'X-Content-Type-Options': 'nosniff' })
  const cache = source.headers.get('Cache-Control')
  if (cache) headers.set('Cache-Control', cache)
  return new Response(method === 'HEAD' ? null : source.body, { status, headers })
}

// fetchOrigin : la fonction qui joint GitHub Pages (fetch en production, une fausse en test).
export async function handle(request, fetchOrigin = fetch) {
  const url = new URL(request.url)
  if ((request.method !== 'GET' && request.method !== 'HEAD') || !isPage(url.pathname)) return fetchOrigin(request)

  const choice = negotiate(request.headers.get('Accept'))

  if (choice === null) {
    const body = `406 Not Acceptable. This page is available as ${HTML} or ${MARKDOWN}.\n`
    return new Response(request.method === 'HEAD' ? null : body, {
      status: 406,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', Vary: 'Accept' },
    })
  }

  if (choice === 'html') return addVaryAccept(await fetchOrigin(request))

  const mdUrl = new URL(markdownPath(url.pathname), url)
  const md = await fetchOrigin(new Request(mdUrl, { method: 'GET', headers: request.headers }))
  if (md.ok) return markdownResponse(md, 200, request.method)

  // Page inexistante : 404 avec la page d'erreur en Markdown.
  const notFound = await fetchOrigin(new Request(new URL('/404.md', url), { method: 'GET', headers: request.headers }))
  if (notFound.ok) return markdownResponse(notFound, 404, request.method)
  return new Response(request.method === 'HEAD' ? null : '# Page not found\n\nThis page does not exist (HTTP 404).\n', {
    status: 404,
    headers: { 'Content-Type': MD_TYPE, Vary: 'Accept' },
  })
}

export default {
  fetch(request) {
    return handle(request)
  },
}
