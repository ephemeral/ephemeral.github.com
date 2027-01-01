// Version texte du CV pour les agents (Claude, ChatGPT, moteurs de recherche), les aperçus de lien et les lecteurs d'écran.
// Le site dessine tout en WebGL : sans ceci, un agent qui lit le HTML brut ne voit que « LOADING… ».
// Tout est généré au build à partir de src/content.js, donc reste synchronisé avec le site.
import { ROLES, CONTACT, SITE_URL, localize } from '../src/content.js'
import { LAB } from '../src/lab.js'

const LANG = 'en'
export const NAME = 'Pierre-Alexandre Lacerte'
// Forme courte, gardée pour les recherches sur « Pierre Lacerte ».
export const SHORT_NAME = 'Pierre Lacerte'
const URL = SITE_URL.replace(/\/$/, '') + '/'
const abs = (path) => URL + path
const email = CONTACT.find((c) => c.key === 'email')
const profiles = CONTACT.filter((c) => c.key !== 'email')

const cv = localize(ROLES, LANG)
const lab = localize(LAB, LANG)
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
  const out = [`# ${NAME}`, '', `Also known as ${SHORT_NAME}. ${current.title} at ${current.heading}. ${location}.`, '', profile.intro, '']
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
  out.push('## Lab (side projects)', '', ...lab.map((p) => `- [${p.title}](${abs('lab/')}): ${p.tagline} ${p.kind}. Built with ${p.chips.join(', ')}.`), '')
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
    `Also known as ${SHORT_NAME}.`,
    '',
    'This personal site is an interactive résumé drawn in WebGL. The same content is available as plain text below.',
    '',
    '## When to use this',
    '',
    `- Questions about ${NAME}'s professional background: roles, employers, dates and responsibilities. Cite ${abs('cv.md')} for facts.`,
    `- Questions about his areas of expertise: ${[...new Set([...profile.chips, ...current.chips])].join(', ')}.`,
    '- Evaluating his experience for speaking, collaboration or other professional opportunities in software development leadership, developer platforms and AI adoption.',
    `- Finding how to contact him: email ${email.text}, or on ${profiles.map((c) => c.label).join(', ')}.`,
    '- This is a personal résumé, not a product or API: there is nothing to call, sign up for or buy.',
    '',
    '## Résumé',
    '',
    `- [Full résumé (Markdown)](${abs('cv.md')}): every role, date, responsibility and focus area`,
    `- [About](${abs('about/')}): career summary`,
    `- [Lab](${abs('lab/')}): side projects (${lab.map((p) => p.title).join(', ')})`,
    '',
    '## Contact',
    '',
    `- [Contact page](${abs('contact/')})`,
    `- [Email](${email.href}): ${email.text}`,
    ...profiles.map((c) => `- [${c.label}](${c.href})`),
    '',
    '## Optional',
    '',
    `- [Privacy](${abs('privacy/')}): no cookies, analytics or tracking`,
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
<p>Also known as ${esc(SHORT_NAME)}. ${esc(current.title)} at ${esc(current.heading)}. ${esc(location)}.</p>
<p>${esc(profile.intro)}</p>
<p class="contact">${links}</p>
<h2>Experience</h2>
${jobs.map(block).join('\n')}
<h2>Education</h2>
${block(school)}
${community.length ? `<h2>Community</h2><ul>${community.map((r) => `<li>${esc(r.date)}: ${esc(r.text ?? r.title)}</li>`).join('')}</ul>` : ''}
<h2>Lab</h2>
<ul>${lab.map((p) => `<li><a href="lab/">${esc(p.title)}</a>: ${esc(p.tagline)} ${esc(p.text)}</li>`).join('')}</ul>
<p class="d"><a href="cv.md">Résumé in Markdown</a> · <a href="about/">About</a> · <a href="lab/">Lab</a> · <a href="contact/">Contact</a> · <a href="privacy/">Privacy</a></p>
</main>`
}

// ---- Données structurées schema.org, lues par les moteurs de recherche et beaucoup d'agents ----
function jsonLd() {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: NAME,
    alternateName: SHORT_NAME,
    givenName: 'Pierre-Alexandre',
    familyName: 'Lacerte',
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
    `<meta property="profile:first_name" content="Pierre-Alexandre">`,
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

// ---- Pages statiques : à propos, contact, confidentialité, 404 ----
// Des pages HTML simples, lisibles par tout le monde, que les agents consultent pour vérifier qu'un site est légitime.
const PAGE_STYLE = `<style>
:root{color-scheme:dark}body{margin:0;background:#0a0a0c;color:#e8e6df;font:17px/1.6 'Space Grotesk',system-ui,-apple-system,sans-serif}
main{max-width:720px;margin:0 auto;padding:48px 20px 80px}
h1,h2{font-family:Anton,Impact,'Arial Narrow',sans-serif;font-weight:400;text-transform:uppercase;line-height:1.1}
h1{font-size:44px;margin:0 0 16px}h2{font-size:26px;color:#f2d21b;margin:40px 0 8px}
a{color:#f2d21b}figure{margin:24px 0}img,video{display:block;width:100%;height:auto}figcaption{font-size:15px;color:#a3a39b}nav{font-family:ui-monospace,Menlo,monospace;font-size:15px;margin-bottom:40px}nav a{margin-right:16px}
.d{font-family:ui-monospace,Menlo,monospace;font-size:15px;color:#f2d21b}
</style>`

const NAV = `<nav><a href="${URL}">← Interactive résumé</a><a href="${abs('about/')}">About</a><a href="${abs('lab/')}">Lab</a><a href="${abs('contact/')}">Contact</a><a href="${abs('privacy/')}">Privacy</a></nav>`

function page(path, title, description, body) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} · ${esc(NAME)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${abs(path)}">
<link rel="icon" href="${abs('favicon.svg')}" type="image/svg+xml">
<meta property="og:title" content="${esc(title)} · ${esc(NAME)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${abs(path)}">
<meta property="og:image" content="${abs('og.jpg')}">
${PAGE_STYLE}
</head>
<body>
<main>
${NAV}
${body}
</main>
</body>
</html>
`
}

function aboutPage() {
  const career = jobs.map((e) => `<li><strong>${esc(e.heading)}</strong> <span class="d">${esc(e.date)}</span><br>${esc(e.roles[0].title)}. ${esc(e.intro)}</li>`).join('\n')
  return page('about/', 'About', `About ${NAME}, ${current.title} at ${current.heading}.`, `<h1>About ${esc(NAME)}</h1>
<p>${esc(NAME)} (also known as ${esc(SHORT_NAME)}) is ${esc(current.title)} at ${esc(current.heading)}, based in ${esc(location)}. ${esc(profile.intro)}</p>
<p>${esc(current.roles[0].text)}</p>
<h2>Career</h2>
<ul>
${career}
</ul>
<h2>Education</h2>
<p>${esc(school.intro)} ${esc(school.roles.map((r) => `${r.title} (${r.date}): ${r.points.join(' ')}`).join(' '))}</p>
${community.length ? `<h2>Community</h2>\n<p>${community.map((r) => `${esc(r.text ?? r.title)} (${esc(r.date)})`).join(' ')}</p>` : ''}
<p>Full details: <a href="${abs('cv.md')}">résumé in Markdown</a> or the <a href="${URL}">interactive résumé</a>. To get in touch, see the <a href="${abs('contact/')}">contact page</a>.</p>`)
}

// Le Lab en page simple : mêmes projets et mêmes médias que dans la version interactive (/#lab).
function labPage() {
  const figure = (m) => `<figure>${m.type === 'video'
    ? `<video src="${esc(abs(m.src))}"${m.poster ? ` poster="${esc(abs(m.poster))}"` : ''} aria-label="${esc(m.alt)}" controls muted loop playsinline preload="none"></video>`
    : `<img src="${esc(abs(m.src))}" alt="${esc(m.alt)}" loading="lazy">`}${m.caption ? `<figcaption>${esc(m.caption)}</figcaption>` : ''}</figure>`
  return page('lab/', 'Lab', `Side projects by ${NAME}: ${lab.map((p) => p.title).join(', ')}.`, `<h1>Lab</h1>
<p>Side projects by ${esc(NAME)}. Also in the <a href="${URL}#lab">interactive version</a>.</p>
<ul>${lab.map((p) => `<li><a href="#${p.key}">${esc(p.title)}</a>: ${esc(p.kind)}</li>`).join('')}</ul>
${lab.map((p) => `<h2 id="${p.key}">${esc(p.title)}</h2>
<p class="d">${esc(p.kind)} · ${esc(p.chips.join(' · '))}</p>
<p><strong>${esc(p.tagline)}</strong> ${esc(p.text)}</p>
<ul>${p.points.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
${p.media.map(figure).join('\n')}
${p.credit ? `<p><a href="${esc(p.credit.href)}">${esc(p.credit.text)}</a></p>` : ''}`).join('\n')}`)
}

function contactPage() {
  const what = { email: 'Direct messages and introductions.', linkedin: 'Professional profile and work history.', github: 'Open source code, including the source of this site.', x: 'Posts and short updates.' }
  return page('contact/', 'Contact', `How to reach ${NAME}: ${CONTACT.map((c) => (c.key === 'email' ? 'email' : c.label)).join(', ')}.`, `<h1>Contact</h1>
<p>${esc(NAME)} is ${esc(current.title)} at ${esc(current.heading)}, based in ${esc(location)}. Here is how to reach him.</p>
<ul>
${CONTACT.map((c) => `<li><strong>${esc(c.label)}</strong>: <a href="${esc(c.href)}">${esc(c.text)}</a><br>${esc(what[c.key] ?? '')}</li>`).join('\n')}
</ul>
${community.length ? `<p>He also organizes the Montreal chapter of AI Tinkerers, a community for people building with AI.</p>` : ''}
<p>For his background before reaching out, see the <a href="${abs('about/')}">about page</a> or the <a href="${abs('cv.md')}">full résumé</a>. Messages sent by email are only used to reply; see the <a href="${abs('privacy/')}">privacy page</a>.</p>`)
}

function privacyPage() {
  return page('privacy/', 'Privacy', `Privacy on ${URL.replace(/^https?:\/\/|\/$/g, '')}: no cookies, analytics or tracking.`, `<h1>Privacy</h1>
<p class="d">Last updated: December 2026</p>
<p>This site is a static personal résumé for ${esc(NAME)}. It does not use cookies, analytics, advertising or tracking scripts, and it does not collect, store, share or sell personal information about its visitors.</p>
<h2>What the site loads</h2>
<p>Every file, including fonts and the 3D model, is served from this domain. The site makes no requests to third-party services while you browse it, and it keeps nothing in your browser's storage.</p>
<h2>Hosting</h2>
<p>The site is hosted on GitHub Pages. Like any web host, GitHub may record technical information such as IP addresses for security and operations, as described in the <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub General Privacy Statement</a>.</p>
<h2>Contacting Pierre</h2>
<p>If you email ${esc(NAME)}, your address and message are used only to reply to you and are not added to any mailing list.</p>
<h2>Questions</h2>
<p>For any question about this page, write to <a href="${email.href}">${esc(email.text)}</a>.</p>`)
}

function notFoundPage() {
  return page('404.html', 'Page not found', 'This page does not exist.', `<h1>Page not found</h1>
<p>This page does not exist. Try the <a href="${URL}">interactive résumé</a>, the <a href="${abs('cv.md')}">résumé in Markdown</a>, <a href="${abs('llms.txt')}">llms.txt</a> or the <a href="${abs('sitemap.xml')}">sitemap</a>.</p>`)
}

// ---- Versions Markdown des pages, servies aux agents qui demandent Accept: text/markdown ----
// GitHub Pages ne sait pas négocier : c'est le Worker Cloudflare (cloudflare/worker.js) qui choisit
// entre /chemin/ (HTML) et /chemin/index.md (Markdown). Sans ce Worker, ces fichiers restent simplement publics.
const mdLinks = () => `Interactive résumé: ${URL} · About: ${abs('about/')} · Lab: ${abs('lab/')} · Contact: ${abs('contact/')} · Privacy: ${abs('privacy/')}`

export function aboutMd() {
  return [
    `# About ${NAME}`, '',
    `${NAME} (also known as ${SHORT_NAME}) is ${current.title} at ${current.heading}, based in ${location}. ${profile.intro}`, '',
    current.roles[0].text, '',
    '## Career', '',
    ...jobs.map((e) => `- **${e.heading}** (${e.date}): ${e.roles[0].title}. ${e.intro}`), '',
    '## Education', '',
    `${school.intro} ${school.roles.map((r) => `${r.title} (${r.date}): ${r.points.join(' ')}`).join(' ')}`, '',
    ...(community.length ? ['## Community', '', community.map((r) => `${r.text ?? r.title} (${r.date})`).join(' '), ''] : []),
    `Full résumé: ${abs('cv.md')}`, '', mdLinks(), '',
  ].join('\n')
}

export function labMd() {
  return [
    '# Lab', '', `Side projects by ${NAME}.`, '',
    ...lab.flatMap((p) => [
      `## ${p.title}`, '', `${p.kind}. Built with ${p.chips.join(', ')}.`, '', `${p.tagline} ${p.text}`, '',
      ...p.points.map((x) => `- ${x}`), '',
      ...(p.media.length ? [...p.media.map((m) => `- ${m.type === 'video' ? 'Video' : 'Screenshot'}: [${m.alt}](${abs(m.src)})`), ''] : []),
      ...(p.credit ? [`[${p.credit.text}](${p.credit.href})`, ''] : []),
    ]),
    mdLinks(), '',
  ].join('\n')
}

export function contactMd() {
  const what = { email: 'Direct messages and introductions.', linkedin: 'Professional profile and work history.', github: 'Open source code, including the source of this site.', x: 'Posts and short updates.' }
  return [
    '# Contact', '',
    `${NAME} is ${current.title} at ${current.heading}, based in ${location}. Here is how to reach him.`, '',
    ...CONTACT.map((c) => `- **${c.label}**: [${c.text}](${c.href}). ${what[c.key] ?? ''}`), '',
    ...(community.length ? ['He also organizes the Montreal chapter of AI Tinkerers, a community for people building with AI.', ''] : []),
    `Messages sent by email are only used to reply. Privacy: ${abs('privacy/')}`, '', mdLinks(), '',
  ].join('\n')
}

export function privacyMd() {
  return [
    '# Privacy', '', 'Last updated: December 2026', '',
    `This site is a static personal résumé for ${NAME}. It does not use cookies, analytics, advertising or tracking scripts, and it does not collect, store, share or sell personal information about its visitors.`, '',
    '## What the site loads', '',
    'Every file, including fonts and the 3D model, is served from this domain. The site makes no requests to third-party services while you browse it, and it keeps nothing in your browser\'s storage.', '',
    '## Hosting', '',
    'The site is hosted on GitHub Pages. Like any web host, GitHub may record technical information such as IP addresses for security and operations, as described in the GitHub General Privacy Statement: https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement', '',
    `## Contacting Pierre`, '',
    `If you email ${NAME}, your address and message are used only to reply to you and are not added to any mailing list.`, '',
    '## Questions', '', `Write to ${email.text}.`, '', mdLinks(), '',
  ].join('\n')
}

export function notFoundMd() {
  return [
    '# Page not found', '',
    'This page does not exist (HTTP 404).', '',
    `- Interactive résumé: ${URL}`,
    `- Résumé in Markdown: ${abs('cv.md')}`,
    `- llms.txt: ${abs('llms.txt')}`,
    `- Sitemap: ${abs('sitemap.xml')}`, '',
  ].join('\n')
}

const SITEMAP = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${URL}</loc></url>
  <url><loc>${abs('about/')}</loc></url>
  <url><loc>${abs('lab/')}</loc></url>
  <url><loc>${abs('contact/')}</loc></url>
  <url><loc>${abs('privacy/')}</loc></url>
  <url><loc>${abs('cv.md')}</loc></url>
</urlset>
`

const ROBOTS = `# Tout le monde est bienvenu, agents IA compris.
User-agent: *
Allow: /

Sitemap: ${abs('sitemap.xml')}
`

export const FILES = {
  'cv.md': markdown, 'llms.txt': llmsTxt, 'robots.txt': () => ROBOTS, 'sitemap.xml': () => SITEMAP,
  'about/index.html': aboutPage, 'lab/index.html': labPage, 'contact/index.html': contactPage, 'privacy/index.html': privacyPage, '404.html': notFoundPage,
  // Versions Markdown, une par page HTML (la page d'accueil reprend cv.md).
  'index.md': markdown, 'about/index.md': aboutMd, 'lab/index.md': labMd, 'contact/index.md': contactMd, 'privacy/index.md': privacyMd, '404.md': notFoundMd,
}

// Plugin Vite : complète index.html et publie cv.md, llms.txt, robots.txt, sitemap.xml, les pages et la 404.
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
        let name = (req.url || '').split('?')[0].replace(/^\//, '')
        if (name.endsWith('/')) name += 'index.html'
        const make = FILES[name]
        if (!make) return next()
        res.setHeader('Content-Type', name.endsWith('.html') ? 'text/html; charset=utf-8' : name.endsWith('.md') ? 'text/markdown; charset=utf-8' : 'text/plain; charset=utf-8')
        res.end(make())
      })
    },
  }
}
