// Libellés de l'interface en français et en anglais. Le contenu du CV, lui, est dans content.js.
// Le site est en anglais seulement pour l'instant (voir LANG dans App.jsx) ; le français est gardé pour plus tard.
export const LANGS = ['fr', 'en']

export const UI = {
  fr: {
    levels: ['SATELLITE', 'TACTIQUE', 'TERRAIN', 'RÔLE'],
    view: (l) => 'VUE ' + l, altitude: 'ALTITUDE',
    zoomNav: 'Niveau de zoom',
    newer: 'Rôle plus récent', newerTitle: 'Rôle plus récent (flèche gauche)',
    older: 'Rôle plus ancien', olderTitle: 'Rôle plus ancien (flèche droite)',
    hint: 'MOLETTE POUR ZOOMER · GLISSER POUR SE DÉPLACER · ← → POUR PARCOURIR LES RÔLES',
    fxGroup: 'Niveau de l’effet VHS',
    fx: ['CSS', 'LÉGER', 'MOYEN', 'FORT', 'USÉE'],
    neighbors: 'VOISINS', neighborsAria: 'Garder les employeurs voisins visibles au niveau des rôles',
    ink: ['SANS ENCRE', 'ENCRE DOUCE', 'ENCRE FORTE'],
    zoomOut: 'Dézoomer', zoomIn: 'Zoomer',
    sheet: 'Détail du rôle', tour: 'Parcourir les rôles dans le temps',
    newerBtn: ['PLUS ', 'RÉCENT'], olderBtn: ['PLUS ', 'ANCIEN'],
    roleView: 'VUE RÔLE',
    lab: 'Lab', labOsd: 'PROJETS PERSONNELS', labTag: 'PROJETS', labClose: 'FERMER', labToc: 'Projets du Lab', labEmpty: 'IMAGES À VENIR',
    other: 'EN', otherAria: 'Read in English',
    description: 'Pierre-Alexandre Lacerte, directeur principal du développement logiciel. CV interactif en quatre niveaux de zoom.',
  },
  en: {
    levels: ['SATELLITE', 'TACTICAL', 'GROUND', 'ROLE'],
    view: (l) => l + ' VIEW', altitude: 'ALTITUDE',
    zoomNav: 'Zoom level',
    newer: 'More recent role', newerTitle: 'More recent role (left arrow)',
    older: 'Older role', olderTitle: 'Older role (right arrow)',
    hint: 'SCROLL TO ZOOM · DRAG TO MOVE · ← → TO BROWSE ROLES',
    fxGroup: 'VHS effect level',
    fx: ['CSS', 'LIGHT', 'MEDIUM', 'STRONG', 'WORN'],
    neighbors: 'NEIGHBORS', neighborsAria: 'Keep neighboring employers visible at role level',
    ink: ['NO INK', 'SOFT INK', 'STRONG INK'],
    zoomOut: 'Zoom out', zoomIn: 'Zoom in',
    sheet: 'Role details', tour: 'Browse roles over time',
    newerBtn: ['', 'NEWER'], olderBtn: ['', 'OLDER'],
    roleView: 'ROLE VIEW',
    lab: 'Lab', labOsd: 'SIDE PROJECTS', labTag: 'PROJECTS', labClose: 'CLOSE', labToc: 'Lab projects', labEmpty: 'FOOTAGE COMING SOON',
    other: 'FR', otherAria: 'Lire en français',
    description: 'Pierre-Alexandre Lacerte, Senior Director of Software Development. Interactive résumé in four zoom levels.',
  },
}

// Langue de départ : ?lang= dans l'adresse, sinon le dernier choix, sinon la langue du navigateur.
export function initialLang() {
  const q = new URLSearchParams(window.location.search).get('lang')
  if (LANGS.includes(q)) return q
  try { const s = localStorage.getItem('lang'); if (LANGS.includes(s)) return s } catch { /* stockage indisponible */ }
  return (navigator.language || '').toLowerCase().startsWith('fr') ? 'fr' : 'en'
}

// Reflète la langue dans la page : attribut lang, description, adresse partageable, et on s'en souvient.
export function applyLang(lang) {
  document.documentElement.lang = lang
  document.querySelector('meta[name="description"]')?.setAttribute('content', UI[lang].description)
  const url = new URL(window.location.href)
  if (url.searchParams.get('lang') !== lang) { url.searchParams.set('lang', lang); window.history.replaceState(null, '', url) }
  try { localStorage.setItem('lang', lang) } catch { /* stockage indisponible : sans conséquence */ }
}
