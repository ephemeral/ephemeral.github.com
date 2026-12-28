// Version texte du CV pour les agents (Claude, ChatGPT, moteurs de recherche), les aperçus de lien et les lecteurs d'écran.
// Le site dessine tout en WebGL : sans ceci, un agent qui lit le HTML brut ne voit que « LOADING… ».
// Tout est généré au build à partir de src/content.js, donc reste synchronisé avec le site.
import { ROLES, CONTACT, SITE_URL, localize } from '../src/content.js'

const LANG = 'en'
const NAME = 'Pierre Lacerte'
const URL = SITE_URL.replace(/\/$/, '') + '/'
const abs = (path) => URL + path
const email = CONTACT.find((c) => c.key === 'email')
const profiles = CONTACT.filter((c) => c.key !== 'email')

const cv = localize(ROLES, LANG)
const profile = cv.find((e) => e.key === 'profil')
const school = cv.find((e) => e.key === 'formation')
const jobs = cv.filter((e) => e !== profile && e !== school)
const current = jobs.find((e) => e.now)
const location = profile.roles.find((r) => r.title === 'Base')?.date
const community = profile.roles.filter((r) => r.title !== 'Base')
const TITLE = `${NAME} · ${current.title}`
const SUMMARY = `${current.title} at ${current.heading}, based in ${location}. ${profile.intro}`

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// ---- Markdown : /cv.md ----
export function markdown() {
  const out = [`# ${NAME}`, '', `${current.title} at ${current.heading}. ${location}.`, '', profile.intro, '']
  if (profile.chips.length) out.push(`Interests: ${profile.chips.join(', ')}.`, '')
  out.push('## Contact', '', ...CONTACT.map((c) => `- ${c.label}: ${c.key === 'email' ? c.text : c.href}`), '')
  out.push('## Experience', '')
  for (const e of jobs) {
    out.push(`### ${e.heading} (${e.date})`, '', e.intro, '')
    if (e.chips.length) out.push(`Focus: ${e.chips.join(', ')}.`, '')
    for (const r of e.roles) {
      out.push(`#### ${r.title} (${r.date})`, '')
      if (r.text) out.push(r.text, '')
      if (r.points.length) out.push(...r.points.map((p) => `- ${p}`), '')
    }
  }
  out.push('## Education', '', `### ${school.heading} (${school.date})`, '', school.intro, '')
  for (const r of school.roles) {
    out.push(`#### ${r.title}: ${r.date}`, '')
    if (r.points.length) out.push(...r.points.map((p) => `- ${p}`), '')
  }
  if (community.length) out.push('## Community', '', ...community.map((r) => `- ${r.date}: ${r.text ?? r.title}`), '')
  out.push(`Interactive version: ${URL}`, '')
  return out.join('\n')
}

// ---- /llms.txt : le format proposé sur llmstxt.org (titre, résumé, liens commentés) ----
export function llmsTxt() {
  return [
    `# ${NAME}`,
    '',
    `> ${SUMMARY}`,
    '',
    'This personal site is an interactive résumé drawn in WebGL. The same content is available as plain text below.',
    '',
    '## Résumé',
    '',
    `- [Full résumé (Markdown)](${abs('cv.md')}): every role, date, responsibility and focus area`,
    '',
    '## Contact',
    '',
    `- [Email](${email.href}): ${email.text}`,
    ...profiles.map((c) => `- [${c.label}](${c.href})`),
    '',
  ].join('\n')
}

// ---- HTML statique injecté dans index.html, hors de la zone gérée par React ----
// Caché à l'écran tant que la scène 3D tourne ; affiché comme page normale si le WebGL manque.
function html() {
  const role = (r) => `<li><h4>${esc(r.title)}</h4><p class="d">${esc(r.date)}</p>${r.text ? `<p>${esc(r.text)}</p>` : ''}${r.points.length ? `<ul>${r.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}</li>`
  const block = (e) => `<section><h3>${esc(e.heading)}</h3><p class="d">${esc(e.date)}</p><p>${esc(e.intro)}</p>${e.chips.length ? `<p class="d">${esc(e.chips.join(' · '))}</p>` : ''}<ul class="roles">${e.roles.map(role).join('')}</ul></section>`
  const links = CONTACT.map((c) => `<a href="${esc(c.href)}">${esc(c.label)}</a>`).join(' · ')
  return `<main id="cv-text" class="cv-text">
<h1>${esc(NAME)}</h1>
<p>${esc(current.title)} at ${esc(current.heading)}. ${esc(location)}.</p>
<p>${esc(profile.intro)}</p>
<p class="contact">${links}</p>
<h2>Experience</h2>
${jobs.map(block).join('\n')}
<h2>Education</h2>
${block(school)}
${community.length ? `<h2>Community</h2><ul>${community.map((r) => `<li>${esc(r.date)}: ${esc(r.text ?? r.title)}</li>`).join('')}</ul>` : ''}
<p class="d"><a href="cv.md">Résumé in Markdown</a></p>
</main>`
}

// ---- Données structurées schema.org, lues par les moteurs de recherche et beaucoup d'agents ----
function jsonLd() {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: NAME,
    url: URL,
    email: email.href,
    image: abs('og.jpg'),
    jobTitle: current.title,
    worksFor: { '@type': 'Organization', name: current.heading },
    address: { '@type': 'PostalAddress', addressLocality: 'Montreal', addressRegion: 'QC', addressCountry: 'CA' },
    alumniOf: { '@type': 'CollegeOrUniversity', name: school.heading },
    knowsAbout: [...new Set([...profile.chips, ...current.chips])],
    description: profile.intro,
    sameAs: profiles.map((c) => c.href),
  }
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`
}

// ---- En-tête : adresse canonique, aperçus de lien (LinkedIn, Slack, iMessage…), icônes ----
function head() {
  const desc = esc(SUMMARY)
  return [
    `<link rel="canonical" href="${URL}">`,
    `<link rel="icon" href="favicon.svg" type="image/svg+xml">`,
    `<link rel="apple-touch-icon" href="apple-touch-icon.png">`,
    `<link rel="alternate" type="text/markdown" href="cv.md" title="Résumé (Markdown)">`,
    `<meta name="theme-color" content="#0a0a0c">`,
    `<meta property="og:type" content="profile">`,
    `<meta property="og:url" content="${URL}">`,
    `<meta property="og:title" content="${esc(TITLE)}">`,
    `<meta property="og:description" content="${desc}">`,
    `<meta property="og:image" content="${abs('og.jpg')}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${esc(NAME)}: an interactive résumé drawn as a night city">`,
    `<meta property="profile:first_name" content="Pierre">`,
    `<meta property="profile:last_name" content="Lacerte">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${esc(TITLE)}">`,
    `<meta name="twitter:description" content="${desc}">`,
    `<meta name="twitter:image" content="${abs('og.jpg')}">`,
    jsonLd(),
    STYLE,
  ].join('\n')
}

// Texte caché pendant que la scène tourne (lisible par agents et lecteurs d'écran) ; page lisible sans WebGL.
const STYLE = `<style>
.cv-text{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
.no-webgl body{overflow:auto;height:auto}
.no-webgl .cv-text{position:static;width:auto;height:auto;margin:0 auto;padding:48px 20px 80px;max-width:760px;overflow:visible;clip:auto;white-space:normal;color:#e8e6df;font:17px/1.6 'Space Grotesk',system-ui,sans-serif}
.no-webgl .cv-text h1,.no-webgl .cv-text h2,.no-webgl .cv-text h3{font-family:Anton,Impact,sans-serif;font-weight:400;text-transform:uppercase;line-height:1.1}
.no-webgl .cv-text h1{font-size:48px;margin:0 0 12px}.no-webgl .cv-text h2{font-size:30px;color:#f2d21b;margin:48px 0 8px}
.no-webgl .cv-text h3{font-size:24px;margin:32px 0 4px}.no-webgl .cv-text h4{font-size:18px;margin:20px 0 2px}
.no-webgl .cv-text .d{font-family:VT323,monospace;font-size:20px;color:#f2d21b;margin:2px 0}
.no-webgl .cv-text a{color:#f2d21b}.no-webgl .cv-text ul.roles{list-style:none;padding:0}
</style>`

const SITEMAP = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${URL}</loc></url>
  <url><loc>${abs('cv.md')}</loc></url>
</urlset>
`

const ROBOTS = `# Tout le monde est bienvenu, agents IA compris.
User-agent: *
Allow: /

Sitemap: ${abs('sitemap.xml')}
`

const FILES = { 'cv.md': markdown, 'llms.txt': llmsTxt, 'robots.txt': () => ROBOTS, 'sitemap.xml': () => SITEMAP }

// Plugin Vite : complète index.html et publie cv.md, llms.txt, robots.txt et sitemap.xml à côté du site.
export function agentFiles() {
  return {
    name: 'agent-files',
    transformIndexHtml(page) {
      return page
        .replace(/<title>.*?<\/title>/, `<title>${esc(TITLE)}</title>`)
        .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(SUMMARY)}">`)
        .replace('</head>', `${head()}\n</head>`)
        .replace('<div id="root">', `${html()}\n<div id="root">`)
    },
    generateBundle() {
      for (const [fileName, make] of Object.entries(FILES)) this.emitFile({ type: 'asset', fileName, source: make() })
    },
    // En développement, les mêmes fichiers sont servis à la volée.
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const make = FILES[(req.url || '').split('?')[0].replace(/^\//, '')]
        if (!make) return next()
        res.setHeader('Content-Type', 'text/plain; charset=utf-8')
        res.end(make())
      })
    },
  }
}
