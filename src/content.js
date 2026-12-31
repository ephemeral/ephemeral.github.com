// Contenu tiré du CV (nov. 2026). Satellite = employeurs, tactique = une case par employeur, terrain = les rôles.
// Chaque texte affiché est une paire T(anglais, français). localize() choisit la langue.
// Au Québec, « ingénieur » est un titre réservé : les titres parlent de développement logiciel.
const T = (en, fr) => ({ en, fr })

// Adresse du site et moyens de contact : affichés dans le HUD, et repris dans cv.md, llms.txt et le JSON-LD.
export const SITE_URL = 'https://palacerte.com'
export const CONTACT = [
  { key: 'email', label: 'Email', href: 'mailto:pierrealexandre.lacerte@gmail.com', text: 'pierrealexandre.lacerte@gmail.com' },
  { key: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/pierrealexandrelacerte/', text: 'linkedin.com/in/pierrealexandrelacerte' },
  { key: 'github', label: 'GitHub', href: 'https://github.com/ephemeral', text: 'github.com/ephemeral' },
  { key: 'x', label: 'X', href: 'https://x.com/palacerte', text: 'x.com/palacerte' },
]

export const ROLES = [
  {
    key: 'profil', short: T('Profile', 'Profil'), date: T('Profile', 'Profil'), title: T('How can I help?', 'Comment puis-je aider ?'),
    org: T('Software development leader · 80s sci-fi fan', 'Leader en développement logiciel · fan de science-fiction des années 80'), icon: 'triangle', style: 'hatch',
    heading: 'Pierre-Alexandre Lacerte',
    intro: T(
      'Humble software development leader, 80s sci-fi fan with an interest in AI, observability, service architecture, tooling and scalability.',
      'Leader humble en développement logiciel et fan de science-fiction des années 80, passionné d’IA, d’observabilité, d’architecture de services, d’outillage et de mise à l’échelle.',
    ),
    chips: T(['AI', 'Observability', 'Service architecture', 'Tooling', 'Scalability'], ['IA', 'Observabilité', 'Architecture de services', 'Outillage', 'Mise à l’échelle']),
    roles: [
      { title: 'Base', date: T('Montreal, Quebec, Canada', 'Montréal, Québec, Canada'), points: [] },
      { title: T('Community', 'Communauté'), date: 'AI Tinkerers Montréal', text: T('Organizer of the Montreal chapter.', 'Organisateur du chapitre de Montréal.'), points: [] },
    ],
  },
  {
    key: 'upgrade', short: 'Upgrade', date: T('2020 → present', '2020 → aujourd’hui'), title: T('Senior Director of Software Development', 'Directeur principal, développement logiciel'),
    org: T('Upgrade · 3 roles', 'Upgrade · 3 rôles'), icon: 'double', style: 'ink', now: true,
    heading: 'Upgrade',
    intro: T('Six years building and leading the Platform organization.', 'Six ans à bâtir et à diriger l’organisation Plateforme.'),
    chips: T(
      ['AI adoption', 'Platform', 'Dev productivity', 'ML infrastructure', 'Auth & identity'],
      ['Adoption de l’IA', 'Plateforme', 'Productivité des développeurs', 'Infrastructure ML', 'Authentification et identité'],
    ),
    roles: [
      {
        title: T('Senior Director of Software Development', 'Directeur principal, développement logiciel'), date: T('Feb 2026 → present', 'févr. 2026 → aujourd’hui'),
        text: T(
          'Same Platform organization (25 developers), with a mandate expanded from platform services to AI adoption across Upgrade. Mentor software development managers and tech leads. Own the unified platform roadmap with internal stakeholders.',
          'Même organisation Plateforme (25 développeurs), avec un mandat élargi des services de plateforme à l’adoption de l’IA dans tout Upgrade. Mentorat des gestionnaires en développement logiciel et des leads techniques. Responsable de la feuille de route unifiée de la plateforme avec les parties prenantes internes.',
        ),
        points: T([
          'Accelerate loan approval using agentic workflows and our OCR foundation.',
          'Development velocity: AI tooling for coding, evals, code review, production monitoring and feedback loops.',
          'Token efficiency: AI Gateway routing to frontier and open-weight models, with personalized usage recommendations.',
          'Software factory: automated pipeline accelerating feature development and security patches.',
        ], [
          'Accélérer l’approbation des prêts grâce aux workflows agentiques et à notre fondation OCR.',
          'Vélocité de développement : outils d’IA pour le code, les évaluations, la revue de code, la surveillance en production et les boucles de rétroaction.',
          'Efficacité des jetons : routage par une passerelle IA vers des modèles de pointe et à poids ouverts, avec des recommandations d’utilisation personnalisées.',
          'Usine logicielle : pipeline automatisé qui accélère le développement de fonctionnalités et les correctifs de sécurité.',
        ]),
      },
      {
        title: T('Director of Software Development', 'Directeur, développement logiciel'), date: T('Feb 2022 → Feb 2026', 'févr. 2022 → févr. 2026'),
        text: T('Led multiple squads (25 developers) on platform initiatives.', 'Direction de plusieurs escouades (25 développeurs) sur les initiatives de plateforme.'),
        points: T([
          'Machine learning and AI: training and serving infrastructure, generative AI foundation.',
          'Dev productivity infrastructure and tooling.',
          'Shared runtime foundation and platform services.',
          'Auth and identity services.',
        ], [
          'Apprentissage automatique et IA : infrastructure d’entraînement et de service, fondation d’IA générative.',
          'Infrastructure et outillage de productivité des développeurs.',
          'Fondation d’exécution partagée et services de plateforme.',
          'Services d’authentification et d’identité.',
        ]),
      },
      {
        title: T('Senior Principal Software Developer', 'Développeur logiciel principal sénior'), date: T('Feb 2020 → Feb 2022', 'févr. 2020 → févr. 2022'),
        text: T(
          'Led the Platform team. Bootstrapped a platform roadmap and built a staffing strategy to bring it to life.',
          'Direction de l’équipe Plateforme. Mise sur pied d’une feuille de route de plateforme et d’une stratégie de dotation pour la concrétiser.',
        ),
        points: [],
      },
    ],
  },
  {
    key: 'elementai', short: 'Element AI', date: '2019 → 2020', title: T('Software Architect', 'Architecte logiciel'), org: 'Element AI', icon: 'diamond', style: 'paper',
    heading: 'Element AI',
    intro: T('Hands-on work with application development teams.', 'Travail concret auprès des équipes de développement d’applications.'),
    chips: T(['Kubernetes', 'CRD + Controller', 'Kubebuilder', 'Monitoring & alerting'], ['Kubernetes', 'CRD + contrôleur', 'Kubebuilder', 'Surveillance et alertes']),
    roles: [
      {
        title: T('Software Architect', 'Architecte logiciel'), date: T('Feb 2019 → Feb 2020', 'févr. 2019 → févr. 2020'),
        text: T(
          'Architecture review, coding, evolving the deployment pipeline. Advocated monitoring and alerting best practices.',
          'Revue d’architecture, programmation, évolution du pipeline de déploiement. Promotion des bonnes pratiques de surveillance et d’alertes.',
        ),
        points: T([
          'Created a Kubernetes CRD + Controller to dynamically deploy data flows.',
          'Contributed to the Kubebuilder project, part of the Kubernetes api-machinery SIG.',
        ], [
          'Création d’un CRD et d’un contrôleur Kubernetes pour déployer dynamiquement des flux de données.',
          'Contribution au projet Kubebuilder, rattaché au SIG api-machinery de Kubernetes.',
        ]),
      },
    ],
  },
  {
    key: 'appdirect', short: 'AppDirect', date: '2014 → 2019', title: T('Director of Software Development', 'Directeur, développement logiciel'),
    org: T('AppDirect · 5 roles', 'AppDirect · 5 rôles'), icon: 'diamond', style: 'ink',
    heading: 'AppDirect',
    intro: T('From first employee of the Montreal office to leading the Production group.', 'De premier employé du bureau de Montréal à la direction du groupe Production.'),
    chips: T(
      ['Kubernetes', 'Envoy API gateway', 'Data pipelines', 'CI/CD', 'KubeCon 2018'],
      ['Kubernetes', 'Passerelle d’API Envoy', 'Pipelines de données', 'CI/CD', 'KubeCon 2018'],
    ),
    roles: [
      {
        title: T('Director of Software Development, Production', 'Directeur, développement logiciel — Production'), date: T('Sep 2018 → Feb 2019', 'sept. 2018 → févr. 2019'),
        text: T(
          'Led a group of 50 developers, the unification of 5 teams: Platform, Developer Productivity, QA Acceleration, TechOps, Data Analytics.',
          'Direction d’un groupe de 50 développeurs, né de l’unification de 5 équipes : Plateforme, Productivité des développeurs, Accélération QA, TechOps, Analytique de données.',
        ),
        points: T([
          'Missions: complete the continuous deployment pipeline, unify the runtime infrastructure, create more self-service tools.',
          'Presented at KubeCon Seattle 2018.',
        ], [
          'Missions : compléter le pipeline de déploiement continu, unifier l’infrastructure d’exécution, créer plus d’outils libre-service.',
          'Conférencier à KubeCon Seattle 2018.',
        ]),
      },
      {
        title: T('Director of Software Development', 'Directeur, développement logiciel'), date: T('Sep 2017 → Sep 2018', 'sept. 2017 → sept. 2018'),
        text: T(
          'Led the runtime infrastructure (Kubernetes, ingress services with an API gateway on Envoy, DevOps) and the Data and Analytics teams (data pipelines, eventing and ML platforms).',
          'Direction de l’infrastructure d’exécution (Kubernetes, services d’entrée avec une passerelle d’API sur Envoy, DevOps) et des équipes Données et Analytique (pipelines de données, plateformes d’événements et d’apprentissage automatique).',
        ),
        points: T(['Part of the Architecture council and Montreal leadership groups.'], ['Membre du conseil d’architecture et des groupes de direction de Montréal.']),
      },
      {
        title: T('Senior Software Development Manager', 'Gestionnaire principal, développement logiciel'), date: T('Mar 2017 → Aug 2017', 'mars 2017 → août 2017'),
        text: T(
          'Led the Platform and Data Analytics teams. Part of the Montreal office leadership.',
          'Direction des équipes Plateforme et Analytique de données. Membre de la direction du bureau de Montréal.',
        ),
        points: T(
          ['Started initiatives to boost developer productivity and alignment with the San Francisco HQ.', 'Internship program. Coached new software development managers.'],
          ['Lancement d’initiatives pour stimuler la productivité des développeurs et l’alignement avec le siège social de San Francisco.', 'Programme de stages. Coaching de nouveaux gestionnaires en développement logiciel.'],
        ),
      },
      {
        title: T('Staff Software Developer', 'Développeur logiciel expert'), date: '2015 → 2017',
        text: T(
          'Tech lead, then software development manager for the Platform and Data teams.',
          'Lead technique, puis gestionnaire en développement logiciel des équipes Plateforme et Données.',
        ),
        points: T([
          'Hired and grew 2 teams of backend, frontend, data and DevOps developers.',
          'Built the AppDirect Kubernetes infrastructure and data pipeline foundation.',
          'Performance testing, monitoring and alerting platforms.',
        ], [
          'Recrutement et croissance de 2 équipes de développeurs backend, frontend, données et DevOps.',
          'Construction de l’infrastructure Kubernetes et de la fondation du pipeline de données d’AppDirect.',
          'Plateformes de tests de performance, de surveillance et d’alertes.',
        ]),
      },
      {
        title: T('Senior Software Developer', 'Développeur logiciel sénior'), date: '2014 → 2015',
        text: T(
          'First employee of the AppDirect Montreal office. Founding member of the Platform team.',
          'Premier employé du bureau montréalais d’AppDirect. Membre fondateur de l’équipe Plateforme.',
        ),
        points: T(
          ['Frontend and backend features for billing as a service and domain components.', 'Revamped the CI and delivery pipelines.'],
          ['Fonctionnalités frontend et backend pour la facturation en tant que service et les composants de domaine.', 'Refonte des pipelines d’intégration et de livraison continues.'],
        ),
      },
    ],
  },
  {
    key: 'morganstanley', short: 'Morgan Stanley', date: '2009 → 2014', title: 'Associate', org: 'Morgan Stanley', icon: 'square', style: 'paper',
    heading: 'Morgan Stanley',
    intro: T(
      'Built services and user interfaces for electricity trading, bond pricing systems, connectors and content publishing platforms.',
      'Développement de services et d’interfaces pour le négoce d’électricité, l’évaluation d’obligations, des connecteurs et des plateformes de publication de contenu.',
    ),
    chips: T(['Trading systems', 'Bond pricing', 'Cobol'], ['Systèmes de négoce', 'Évaluation d’obligations', 'Cobol']),
    roles: [
      {
        title: 'Associate', date: '2009 → 2014',
        points: T(
          ['Decoded legacy Cobol programs (it was fun, really).', 'Major contributor to the campus recruiting team.', 'Grew into a tech lead role.'],
          ['Décodage de vieux programmes Cobol (c’était amusant, vraiment).', 'Contributeur majeur à l’équipe de recrutement sur les campus.', 'Évolution vers un rôle de lead technique.'],
        ),
      },
    ],
  },
  {
    // Le nom officiel du diplôme est conservé tel quel : c'est un fait, pas un titre professionnel.
    key: 'formation', short: 'Sherbrooke', date: '2008', title: T('B.Eng. Computer Engineering', 'Bac. en génie informatique'),
    org: T('Université de Sherbrooke · Co-op', 'Université de Sherbrooke · Régime coopératif'), icon: 'square', style: 'hatch',
    heading: 'Université de Sherbrooke',
    intro: T('B.Eng. Computer Engineering (Co-op), 2008.', 'Baccalauréat en génie informatique (régime coopératif), 2008.'),
    chips: [],
    roles: [
      {
        title: 'Vert et Or', date: T('Track and Field', 'Athlétisme'),
        points: T(
          ['Sprints and relays.', 'Canadian Interuniversity Sport Academic All-Canadian Honour Roll: 2004, 2005, 2006, 2007, 2008.'],
          ['Sprints et relais.', 'Tableau d’honneur des Étudiants-athlètes académiques canadiens de Sport interuniversitaire canadien : 2004, 2005, 2006, 2007, 2008.'],
        ),
      },
    ],
  },
]

// Remplace chaque paire { en, fr } par le texte de la langue choisie, dans toute la structure.
export function localize(v, lang) {
  if (Array.isArray(v)) return v.map((x) => localize(x, lang))
  if (v && typeof v === 'object') {
    const keys = Object.keys(v)
    if (keys.length === 2 && 'en' in v && 'fr' in v) return v[lang]
    return Object.fromEntries(keys.map((k) => [k, localize(v[k], lang)]))
  }
  return v
}

// Durée de chaque rôle en années, dans l'ordre du tableau ROLES. Elle donne la hauteur des tours en vue satellite.
// Profil et Sherbrooke n'ont pas de durée sur le CV : valeurs approximatives.
export const YEARS = { profil: [0.6, 0.6], upgrade: [0.8, 4, 2], elementai: [1], appdirect: [0.4, 1, 0.4, 2, 1], morganstanley: [5], formation: [3] }
export const towerH = (key, j) => 0.9 + (YEARS[key]?.[j] ?? 1) * 0.8
