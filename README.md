# Site perso de Pierre Lacerte

CV interactif en quatre niveaux de zoom : une ville de nuit en vue satellite, une case de comic par employeur, les rôles de chaque employeur, puis le détail d'un rôle. Rendu React Three Fiber, avec un shader VHS et une passe d'encre.

## Langues

Le site est en anglais pour l'instant (`LANG` dans `src/App.jsx`). La version française est prête mais pas affichée : dans `src/content.js`, chaque texte est une paire `T('anglais', 'français')`, et `src/i18n.js` contient les libellés de l'interface dans les deux langues, ainsi que la détection de langue et le bouton EN / FR à rebrancher.

Au Québec, « ingénieur » est un titre réservé : les titres parlent de développement logiciel.

## Pour les agents IA, les aperçus de lien et les lecteurs d'écran

Le CV est dessiné en WebGL, donc invisible pour un agent qui lit le HTML brut. Au build, `scripts/agent-files.js` génère à partir de `src/content.js` :

- le CV en HTML sémantique dans `index.html`, caché à l'écran mais lisible par les agents et les lecteurs d'écran, et affiché comme page normale si le navigateur n'a pas de WebGL ;
- les balises d'aperçu de lien (Open Graph, Twitter), l'adresse canonique et les icônes ;
- des données structurées schema.org `Person` (JSON-LD) ;
- `cv.md` (le CV complet en Markdown), `llms.txt`, `robots.txt` et `sitemap.xml`.

Rien à maintenir à la main : modifier `src/content.js` suffit. Seules les images d'aperçu sont à régénérer après un changement visuel :

```bash
npm run build && npm run og   # public/og.jpg et public/apple-touch-icon.png, demande Playwright
```

## Démarrer

```bash
npm install
npm run dev      # serveur local avec rechargement à chaud
npm run build    # version de production dans dist/
npm run lint
```

## Où changer quoi

| Pour changer… | Fichier |
|---|---|
| Le contenu du CV, la durée des rôles, l'adresse du site et les liens de contact | `src/content.js` |
| Les projets du Lab, leurs captures et vidéos (fichiers dans `public/lab/`) | `src/lab.js` |
| L'affichage du Lab (`/#lab`) | `src/Lab.jsx` |
| Le bâtiment du Lab dans la ville | `src/LabBuilding.jsx` |
| Les libellés de l'interface (français et anglais) | `src/i18n.js` |
| Couleurs, taille des cases | `src/theme.js` |
| La grille des cases et des cartes de rôle | `src/layout.js` |
| Le dessin des cases et des cartes (canvas 2D) | `src/textures.js` |
| Les mouvements de caméra par palier | `src/Rig.jsx` |
| La ville et le chargement du modèle Blender | `src/City.jsx` |
| Le shader VHS, l'encre et les niveaux d'effet | `src/VHS.jsx` |
| Molette, pinch, clavier, HUD | `src/App.jsx` |
| Le style du HUD et de la fiche | `src/styles.css` |
| La version texte pour les agents (`cv.md`, `llms.txt`, JSON-LD) | `scripts/agent-files.js` |

## La ville dans Blender

1. Ouvrir `blender/city.blend` (créé avec Blender 5.3).
2. Chaque employeur est une collection, chaque rôle un objet nommé `<employeur>_<index>` : `upgrade_0`, `appdirect_3`, etc.
3. Modifier ou remplacer une tour en gardant :
   - le nom de l'objet ;
   - l'origine au centre de la base ;
   - les matériaux `wall`, `roof`, `trim`, `window`, `accent` (le site les remplace par des aplats, donc textures et éclairage ne passent pas).
4. Sélectionner les tours et exporter en glTF binaire vers `public/city.glb`, avec l'option « Selected Objects » pour laisser de côté les repères.
5. Lancer `npm run optimize-city` : retire les normales inutiles et fusionne les sommets (environ 430 Ko → 120 Ko, forme identique).

Les tours d'un employeur forment une rangée derrière sa case. La collection `reperes` dessine le contour des six cases pour s'y retrouver ; elle n'est pas exportée.

La position des tours est décidée par le site, pas par Blender, pour que la grille s'adapte au téléphone. `blender/build_city.py` régénère la scène de départ.

## Déploiement

Chaque push sur `master` construit le site et le publie sur GitHub Pages (`.github/workflows/deploy.yml`). Dans les réglages du dépôt, la source de Pages doit être « GitHub Actions ».

## Archive

L'ancien site (mariage, 2014) est conservé dans `archive/mariage-2014/`. Il n'est plus publié.
