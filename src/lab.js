// Le Lab : projets personnels, avec captures d'écran et vidéos. Affiché par src/Lab.jsx, et repris dans /lab/ et cv.md au build.
//
// Pour ajouter une image ou une vidéo : déposer le fichier dans public/lab/<projet>/, puis l'ajouter à `media`, dans l'ordre d'affichage.
//   { type: 'image', src: 'lab/pixel-drive/storm.webp', alt: T('…', '…'), caption: T('…', '…') }
//     full (facultatif) : l'image entière, ouverte au clic, quand src est un gros plan.
//   { type: 'video', src: 'lab/pixel-drive/drift.mp4', poster: 'lab/pixel-drive/drift.jpg', alt: T('…', '…'), caption: T('…', '…') }
// Vidéos : MP4 H.264, sans son nécessaire (elles jouent en boucle, muettes), idéalement moins de 10 Mo.
const T = (en, fr) => ({ en, fr })

// Affichés en ordre alphabétique, peu importe l'ordre ici.
export const LAB = [
  {
    key: 'spacedock', title: 'Spacedock', kind: T('Infrastructure telemetry · prototype', 'Télémétrie d’infrastructure · prototype'),
    tagline: T('See what a config change could do to your cluster, right in the pull request.', 'Voir ce qu’un changement de config pourrait faire au cluster, directement dans la pull request.'),
    text: T(
      'An experiment in using the latest AI models, like Claude Opus 5.6, to visualize infrastructure telemetry. A Kubernetes cluster becomes a space station: each docked ship is a node, each cargo module is a pod, and red is capacity you pay for that no pod requested.',
      'Une expérience : utiliser les derniers modèles d’IA, comme Claude Opus 5.6, pour visualiser la télémétrie d’infrastructure. Un cluster Kubernetes devient une station spatiale : chaque vaisseau amarré est un node, chaque module de cargo est un pod, et le rouge est la capacité payée qu’aucun pod n’a demandée.',
    ),
    points: T([
      'The delta in the PR: the same traffic spike is replayed before and after the change, and the example PR shows both side by side.',
      'In that example, one line of a PodDisruptionBudget takes the cluster from $1.02 to $0.51 per hour once the spike is over (median of 3 runs each).',
      'The trade-off shows too: more pods restart elsewhere, and payment briefly drops to 3 ready pods out of 4 in 2 of the 3 runs.',
      'It is a simulation: Karpenter and the Kubernetes scheduler are real, but the nodes, pods and traffic are simulated, with sample prices.',
    ], [
      'Le delta dans la PR : le même pic de trafic est rejoué avant et après le changement, et la PR d’exemple montre les deux côte à côte.',
      'Dans cet exemple, une ligne d’un PodDisruptionBudget fait passer le cluster de 1,02 $ à 0,51 $ l’heure une fois le pic passé (médiane de 3 exécutions par réglage).',
      'Le compromis est visible aussi : plus de pods redémarrent ailleurs, et payment descend brièvement à 3 pods prêts sur 4 dans 2 des 3 exécutions.',
      'C’est une simulation : Karpenter et le planificateur Kubernetes sont réels, mais les nodes, les pods et le trafic sont simulés, avec des prix d’exemple.',
    ]),
    chips: ['Unreal Engine 5', 'C++', 'Kubernetes', 'Karpenter', 'Claude Opus 5.6'],
    media: [
      {
        type: 'video', src: 'lab/spacedock/pr-delta.mp4', poster: 'lab/spacedock/pr-delta-poster.webp',
        alt: T('Simulation, before and after side by side: the same traffic spike with the payment PodDisruptionBudget at maxUnavailable 0, then 1. After the spike, the cluster costs $1.02 per hour before the change and $0.51 after', 'Simulation, avant et après côte à côte : le même pic de trafic avec le PodDisruptionBudget de payment à maxUnavailable 0, puis 1. Après le pic, le cluster coûte 1,02 $ l’heure avant le changement et 0,51 $ après'),
        caption: T('The PR delta, simulated: same traffic spike, one line changed.', 'Le delta de la PR, simulé : même pic de trafic, une seule ligne changée.'),
      },
      {
        type: 'image', src: 'lab/spacedock/advisor.webp',
        alt: T('Three half-empty ships with padlocks, and an Advisor panel explaining that a PDB keeps nodes alive and that $0.59 of the $1.02 per hour is empty', 'Trois vaisseaux à moitié vides avec des cadenas, et un panneau Advisor qui explique qu’un PDB garde des nodes en vie et que 0,59 $ sur 1,02 $ l’heure est vide'),
        caption: T('The problem: padlocked nodes, kept alive by a PDB.', 'Le problème : des nodes verrouillés, gardés en vie par un PDB.'),
      },
      {
        type: 'image', src: 'lab/spacedock/pending-pods.webp',
        alt: T('32 pending pods waiting on the dock while three amber hologram ships show nodes that are starting', '32 pods en attente sur le quai pendant que trois vaisseaux en hologramme ambre montrent les nodes qui démarrent'),
        caption: T('Traffic spike: 32 pods on the dock, three nodes on the way.', 'Pic de trafic : 32 pods sur le quai, trois nodes en route.'),
      },
      {
        type: 'image', src: 'lab/spacedock/languages.webp',
        alt: T('Nine full ships with pods coloured by programming language, and a table of hourly cost for Java, Node.js, Python and Go', 'Neuf vaisseaux pleins, avec les pods colorés par langage de programmation et un tableau du coût horaire de Java, Node.js, Python et Go'),
        caption: T('Cost by language (demo data).', 'Le coût par langage (données de démo).'),
      },
      {
        type: 'image', src: 'lab/spacedock/pods.webp',
        alt: T('Close-up of one ship: each cargo module is labelled with its service, language, CPU and memory', 'Gros plan d’un vaisseau : chaque module de cargo porte son service, son langage, son CPU et sa mémoire'),
        caption: T('Zoom in on a node to see its pods.', 'Zoom sur un node pour voir ses pods.'),
      },
    ],
  },
  {
    key: 'pixel-drive', title: 'PixelDrive', kind: T('Video game · in development', 'Jeu vidéo · en développement'),
    tagline: T('Deliver chicken around Beaubien metro, in the snow.', 'Livrer du poulet autour du métro Beaubien, dans la neige.'),
    text: T(
      'A relaxed driving game set in a snowy, pixelated Rosemont–La Petite-Patrie, Montréal. Pick up the chicken at La Poule à Tuque, choose your route and get it there while it is hot.',
      'Un jeu de conduite relax dans un Rosemont–La Petite-Patrie enneigé et pixélisé, à Montréal. On ramasse le poulet à La Poule à Tuque, on choisit son trajet et on livre pendant que c’est chaud.',
    ),
    points: T([
      'No art or sound files: the town, the faces, the engine and the music are all generated by code.',
      'A custom arcade driving model, made for drifting on snow and ice.',
      'Freezing rain and snowstorms that change how the car handles.',
    ], [
      'Aucun fichier d’image ou de son : la ville, les visages, le moteur et la musique sont tous générés par le code.',
      'Un modèle de conduite arcade maison, fait pour déraper sur la neige et la glace.',
      'De la pluie verglaçante et des tempêtes de neige qui changent la tenue de route.',
    ]),
    chips: ['Unreal Engine 5', 'C++', 'Pixel art'],
    // Mention exigée par la licence ODbL : le plan de la ville vient d'OpenStreetMap.
    credit: { text: T('Map data © OpenStreetMap contributors', 'Données cartographiques © les contributeurs d’OpenStreetMap'), href: 'https://www.openstreetmap.org/copyright' },
    media: [
      {
        type: 'video', src: 'lab/pixel-drive/gameplay.mp4', poster: 'lab/pixel-drive/gameplay-poster.webp',
        alt: T('Gameplay: the yellow delivery car drives through night traffic, drifts around a corner, then slides between snowbanks in a snowstorm', 'Séquence de jeu : l’auto de livraison jaune roule dans le trafic la nuit, dérape à un coin de rue, puis glisse entre les bancs de neige dans une tempête'),
        caption: T('Light snow, a drift, then the mega storm.', 'Neige légère, un dérapage, puis la méga tempête.'),
      },
      {
        type: 'image', src: 'lab/pixel-drive/mega-storm.webp',
        alt: T('The yellow delivery car sliding sideways through a snowstorm, between snowbanks, with blowing snow across the whole street', 'L’auto de livraison jaune qui dérape dans une tempête, entre les bancs de neige, avec de la poudrerie dans toute la rue'),
        caption: T('Mega storm on rue Beaubien: a 75° drift between the snowbanks.', 'Méga tempête sur la rue Beaubien : un dérapage de 75° entre les bancs de neige.'),
      },
      {
        type: 'image', src: 'lab/pixel-drive/snowplow.webp',
        alt: T('A snowplow with its orange blade pushing snow along rue Beaubien, just ahead of the yellow delivery car', 'Une déneigeuse à la pelle orange qui pousse la neige sur la rue Beaubien, juste devant l’auto de livraison jaune'),
        caption: T('Snowplow at work on rue Beaubien.', 'La déneigeuse au travail sur la rue Beaubien.'),
      },
      {
        type: 'image', src: 'lab/pixel-drive/boss.webp', full: 'lab/pixel-drive/boss-full.webp',
        alt: T('Pixel portrait of the boss, with a turquoise tuque and a big moustache, saying “Mets ta tuque, il fait frette !”', 'Portrait en pixels du patron, tuque turquoise et grosse moustache, qui dit « Mets ta tuque, il fait frette ! »'),
        caption: T('The boss: “Put your tuque on, it’s freezing!”', 'Le patron, toujours de bon conseil.'),
      },
      {
        type: 'image', src: 'lab/pixel-drive/customer.webp', full: 'lab/pixel-drive/customer-full.webp',
        alt: T('Pixel portrait of a customer, Mme Ginette, with a white bun and glasses, saying “Merci, mon trésor. Couvre-toi bien !”', 'Portrait en pixels d’une cliente, Mme Ginette, chignon blanc et lunettes, qui dit « Merci, mon trésor. Couvre-toi bien ! »'),
        caption: T('Mme Ginette, a happy customer: “Thank you, sweetheart. Bundle up!”', 'Mme Ginette, une cliente contente.'),
      },
      {
        type: 'image', src: 'lab/pixel-drive/start-menu.webp',
        alt: T('Start menu with the La Poule à Tuque logo, beside the restaurant’s basement kitchen seen from above', 'Menu de départ avec le logo de La Poule à Tuque, à côté de la cuisine au sous-sol du restaurant vue d’en haut'),
        caption: T('Start menu, in French, over the restaurant’s basement.', 'Menu de départ, au-dessus du sous-sol du restaurant.'),
      },
      {
        type: 'image', src: 'lab/pixel-drive/rue-beaubien.webp',
        alt: T('The delivery car in traffic at an intersection, with three coloured arrows pointing to its deliveries', 'L’auto de livraison dans le trafic à une intersection, avec trois flèches de couleur vers ses livraisons'),
        caption: T('Three deliveries, three arrows. The route is up to you.', 'Trois livraisons, trois flèches. Le trajet, c’est toi qui le choisis.'),
      },
      {
        type: 'image', src: 'lab/pixel-drive/garage.webp',
        alt: T('Garage menu with winter tires, an insulated bag and paint colours, next to the car painted turquoise', 'Menu du garage avec pneus d’hiver, sac isolant et couleurs, à côté de l’auto peinte en turquoise'),
        caption: T('Tips pay for winter tires and new paint.', 'Les pourboires paient les pneus d’hiver et la peinture.'),
      },
      {
        type: 'image', src: 'lab/pixel-drive/metro.webp',
        alt: T('The delivery car passing the lit entrance of Beaubien metro at night', 'L’auto de livraison devant l’entrée éclairée du métro Beaubien, la nuit'),
        caption: T('Beaubien metro.', 'Le métro Beaubien.'),
      },
      {
        type: 'image', src: 'lab/pixel-drive/freezing-rain.webp',
        alt: T('The yellow delivery car, a chicken in a tuque on its roof, on a street covered with patches of ice under freezing rain', 'L’auto de livraison jaune, une poule à tuque sur le toit, dans une rue couverte de plaques de glace sous la pluie verglaçante'),
        caption: T('Freezing rain on rue Saint-Hubert: the streets ice over and the car starts to slide.', 'Pluie verglaçante sur la rue Saint-Hubert : les rues gèlent et l’auto se met à glisser.'),
      },
    ],
  },
].sort((a, b) => a.title.localeCompare(b.title))
