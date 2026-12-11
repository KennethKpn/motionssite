export interface ProjectAccordion {
  title: string;
  content: string;
}

export interface ProjectPalette {
  paper: string;
  accent: string;
  accentSoft: string;
  ink: string;
  surface: string;
}

export interface Realization {
  id: number;
  slug: string;
  indexLabel: string;
  title: string;
  role: string;
  category: string;
  year: string;
  stackLabel: string;
  summary: string;
  description: string;
  metricValue: string;
  metricLabel: string;
  videoUrl?: string;
  repoUrl: string;
  liveLabel: string;
  palette: ProjectPalette;
  focusOptions: string[];
  scopeOptions: string[];
  deliveryOptions: string[];
  accordions: ProjectAccordion[];
}

export const REALIZATIONS: Realization[] = [
  {
    id: 0,
    slug: 'marsal',
    indexLabel: '01',
    title: 'MARSAL TECHNOLOGIES',
    role: 'Sécurité & Domotique · Cotonou',
    category: 'Plateforme B2B/B2C',
    year: '2026',
    stackLabel: 'TANSTACK START · TS',
    summary:
      'Sécurité électronique et domotique pour maisons, entreprises et hôtels au Bénin : carrousel 3D, catalogue 28 produits et devis en ligne.',
    description:
      'Refonte complète de Marsal Smart Technologies & Conseil à Cotonou (marsal-refont.vercel.app). Mise en avant des équipements par carrousel 3D interactif, catalogue filtrable de 28 références (serrures intelligentes, vidéosurveillance CCTV, interphones vidéo, contrôle d’accès, domotique, solaire), bilingue FR/EN et tiroir « Mon devis » pour sélection et envoi direct.',
    metricValue: '28',
    metricLabel: 'Équipements sécurité & domotique',
    videoUrl: '/assets/aistudio/20261207-1910-18.4062797_fafb3151.mp4',
    repoUrl: 'https://github.com/KennethKpn/marsal-refont',
    liveLabel: 'Explorer Marsal Technologies',
    palette: {
      paper: '#FBFAF6',
      accent: '#0E5A8A',
      accentSoft: '#DCEAF4',
      ink: '#121821',
      surface: '#FFFFFF',
    },
    focusOptions: ['Carrousel 3D Produits', 'Tiroir Mon Devis', 'SSR TanStack Start'],
    scopeOptions: ['Serrures & Biométrie', 'CCTV & Contrôle d’Accès', 'Domotique & Solaire'],
    deliveryOptions: ['TanStack Start SSR', 'Catalogue 28 Produits', 'Interface FR / EN'],
    accordions: [
      {
        title: 'Architecture & Stack',
        content:
          'Application React + TypeScript propulsée par TanStack Start / Router en rendu SSR sur Vercel, stylée en Tailwind CSS avec préchargement des routes produits et tiroir de devis réactif.',
      },
      {
        title: 'Catalogue & Parcours Devis',
        content:
          '6 univers produits (Serrures intelligentes, CCTV ColorVu/PTZ, Interphones vidéo, Contrôle d’accès, Domotique, Solaire & autonomie) avec ajout en un clic au tiroir « MON DEVIS » et fiches techniques détaillées.',
      },
      {
        title: 'Confiance & Présence Terrain',
        content:
          'Section méthode en 4 étapes (Conseille, Conçoit, Installe, Maintient), références clients locaux (GDIZ, SOBECO, PMI Foods, 7Elite), blog technique « Derrière l’objectif » et carte Google Maps de la boutique à Cotonou.',
      },
    ],
  },
  {
    id: 1,
    slug: 'orcadeco',
    indexLabel: '02',
    title: 'ORCADECO',
    role: 'Décoration & Mobilier Bénin',
    category: 'Vitrine & Catalogue',
    year: '2026',
    stackLabel: 'HTML · CSS · JS',
    summary:
      'L’excellence du mobilier et de la décoration d’intérieur au Bénin : catalogue multi-critères, luminaires et rendez-vous showroom.',
    description:
      'Plateforme vitrine et catalogue conçue pour Orca Deco Bénin (« Tout pour la maison »). Navigation multi-pages entre salon, luminaires et accessoires, filtrage précis par catégorie, matériau (velours, cuir, marbre, bois massif, laiton), finition et fourchette de prix, avec demande de devis et prise de rendez-vous showroom.',
    metricValue: '350+',
    metricLabel: 'Pièces & mobilier en catalogue',
    videoUrl: '/assets/aistudio/20261207-1839-18.5601670_735f098d.mp4',
    repoUrl: 'https://github.com/KennethKpn/ORCA-DECO',
    liveLabel: 'Visiter Orca Deco',
    palette: {
      paper: '#F8F6F2',
      accent: '#23322D',
      accentSoft: '#E3DED3',
      ink: '#1A1A1A',
      surface: '#FFFFFF',
    },
    focusOptions: ['Catalogue Filtrable', 'Showroom & RDV', 'Design Éditorial'],
    scopeOptions: ['Canapés & Tables', 'Luminaires', 'Accessoires Déco'],
    deliveryOptions: ['Site Multi-Pages', 'Filtres Matériaux/Prix', 'Demande de Devis'],
    accordions: [
      {
        title: 'Architecture & Stack',
        content:
          'Architecture web multi-pages légère (HTML5, CSS3, JavaScript vanilla) structurée autour de Playfair Display et Montserrat pour marier lisibilité éditoriale et rapidité d’affichage sur orca-deco.vercel.app.',
      },
      {
        title: 'Catalogue & Expérience',
        content:
          'Système de filtrage par catégorie principale (Canapés, Fauteuils, Tables, Rangement, Luminaires, Accessoires), matériaux, finitions et budget, couplé aux indicateurs de stock et boutons de demande de devis.',
      },
      {
        title: 'Showroom & Conversion',
        content:
          'Entête fixe vitré, accès direct conseiller dédié et parcours de prise de rendez-vous showroom pour transformer la navigation catalogue en visites qualifiées.',
      },
    ],
  },
  {
    id: 2,
    slug: 'devconnect',
    indexLabel: '03',
    title: 'DEVCONNECT',
    role: 'Communauté & Plateforme',
    category: 'Plateforme Communautaire',
    year: '2026',
    stackLabel: 'REACT · SUPABASE',
    summary:
      'La communauté des développeurs d’Afrique de l’Ouest : entraide technique, projets présentés et espace membre.',
    description:
      'Plateforme communautaire complète pensée pour rendre la progression des développeurs visible. Connexion par lien sécurisé (Brevo), discussions classées par domaines, mise en avant de projets et interface claire ou sombre adaptée du bureau au mobile.',
    metricValue: 'TS Strict',
    metricLabel: 'Supabase RLS + Auth Magic Link',
    videoUrl: '/assets/aistudio/20261207-1516-48.7592115_1927922d.mp4',
    repoUrl: 'https://github.com/KennethKpn',
    liveLabel: 'Explorer DevConnect',
    palette: {
      paper: '#F8FAFC',
      accent: '#2563EB',
      accentSoft: '#DBEAFE',
      ink: '#0F172A',
      surface: '#FFFFFF',
    },
    focusOptions: ['Interface & UX', 'Auth & Supabase RLS', 'Mobile & Thèmes'],
    scopeOptions: ['Espace Membre', 'Fil Discussions', 'Vitrine Projets'],
    deliveryOptions: ['Full-Stack Web', 'Design System', 'PWA Responsive'],
    accordions: [
      {
        title: 'Architecture & Stack',
        content:
          'Frontend React + TypeScript strict avec routage client fluide, base PostgreSQL gérée sous Supabase avec Row-Level Security (RLS) granulaire et envoi transactionnel de liens magiques via Brevo.',
      },
      {
        title: 'Expérience & Parcours Membre',
        content:
          'Profil public structuré autour des réponses reconnues, projets documentés (Dashboard de suivi, API communautaire) et commutation instantanée entre mode clair éditorial et mode sombre.',
      },
      {
        title: 'Performance & Accessibilité',
        content:
          'Rendu optimisé mobile-first, contraste WCAG AA sur l’ensemble des cartes de discussion, gestion claire des états de validation sans surcharge visuelle.',
      },
    ],
  },
  {
    id: 3,
    slug: 'iconlabs',
    indexLabel: '04',
    title: 'ICONLABS STUDIO',
    role: 'Agence Digitale · Cotonou',
    category: 'Studio & Direction Artistique',
    year: '2026',
    stackLabel: 'REACT · THREE.JS',
    summary:
      'Identité numérique et vitrine interactive de notre studio à Cotonou : stratégie produit, design UI/UX et ingénierie web.',
    description:
      'Vitrine studio alliant mise en scène 3D légère, typographie éditoriale assumée et études de cas immersives destinées aux fondateurs et marques ambitieuses d’Afrique de l’Ouest et d’Europe.',
    metricValue: '60 FPS',
    metricLabel: 'Animations GPU natives WAAPI',
    repoUrl: 'https://github.com/KennethKpn/Iconlabs',
    liveLabel: 'Découvrir IconLabs',
    palette: {
      paper: '#F6F1E7',
      accent: '#1F2421',
      accentSoft: '#DFD3BE',
      ink: '#171918',
      surface: '#FFFDF8',
    },
    focusOptions: ['Direction Artistique', 'Scénographie 3D', 'Storytelling'],
    scopeOptions: ['Identité Visuelle', 'Études de Cas', 'Tunnel Prise de Contact'],
    deliveryOptions: ['Vitrine Interactive', 'Motion WAAPI', 'SEO Technique'],
    accordions: [
      {
        title: 'Architecture & Stack',
        content:
          'SPA React / Vite propulsée par Web Animations API et shaders légers, optimisée pour charger sous la barre de 1,2 seconde même sur connexion 4G mobile.',
      },
      {
        title: 'Défis & Solutions',
        content:
          'Équilibrer richesse visuelle et lisibilité immédiate grâce à une hiérarchie typographique stricte et des transitions pilotées au scroll.',
      },
      {
        title: 'Livrables & Impact',
        content:
          'Positionnement studio affirmé et multiplication des demandes de conception produit sur mesure.',
      },
    ],
  },
  {
    id: 4,
    slug: 'payflow-benin',
    indexLabel: '05',
    title: 'PAYFLOW BÉNIN',
    role: 'Fintech & API Paiement',
    category: 'Fintech · Mobile Money',
    year: '2025',
    stackLabel: 'NODE.JS · MOMO API',
    summary:
      'Passerelle unifiée MTN MoMo, Moov Money et cartes bancaires avec webhooks idempotents pour e-commerçants.',
    description:
      'Infrastructure d’encaissement fiable offrant un SDK TypeScript léger, une réconciliation automatique des transactions et un journal d’événements webhooks vérifiables par signature HMAC.',
    metricValue: '99.94%',
    metricLabel: 'Fiabilité webhooks réconciliés',
    repoUrl: 'https://github.com/KennethKpn',
    liveLabel: 'Inspecter PayFlow',
    palette: {
      paper: '#F3F6FA',
      accent: '#1E3A8A',
      accentSoft: '#FDE68A',
      ink: '#111827',
      surface: '#FFFFFF',
    },
    focusOptions: ['Webhooks Idempotents', 'SDK TypeScript', 'Console Marchand'],
    scopeOptions: ['MoMo + Carte', 'Réconciliation', 'Sandbox Développeur'],
    deliveryOptions: ['API Express', 'Queue Retry', 'Dashboard Temps Réel'],
    accordions: [
      {
        title: 'Architecture & Stack',
        content:
          'Service Express TypeScript avec verrouillage distribué, file d’attente exponentielle sur les callbacks opérateurs et signature HMAC-SHA256.',
      },
      {
        title: 'Défis & Solutions',
        content:
          'Résilience face aux délais variables des passerelles Mobile Money grâce à une machine à états transactionnelle auditable.',
      },
      {
        title: 'Livrables & Impact',
        content:
          'Documentation OpenAPI interactive, tableau de bord marchand et zéro double facturation constatée en phase pilote.',
      },
    ],
  },
  {
    id: 5,
    slug: 'kpnui-system',
    indexLabel: '06',
    title: 'KPNUI SYSTEM',
    role: 'Design System & Tokens',
    category: 'Design Engineering',
    year: '2025',
    stackLabel: 'REACT 19 · TAILWIND',
    summary:
      'Bibliothèque de 38 primitives accessibles, tokens sémantiques et composants interactifs prêts pour la production.',
    description:
      'Conçue pour unifier la qualité visuelle et l’ergonomie clavier à travers tous nos produits web : navigation au clavier complète, contrastes vérifiés et thèmes automatiques.',
    metricValue: '38',
    metricLabel: 'Composants accessibles AA/AAA',
    repoUrl: 'https://github.com/KennethKpn',
    liveLabel: 'Parcourir KpnUI',
    palette: {
      paper: '#FFF7E8',
      accent: '#3A3550',
      accentSoft: '#FCEB93',
      ink: '#29243B',
      surface: '#FFFDF8',
    },
    focusOptions: ['Tokens Sémantiques', 'Accessibilité Clavier', 'Zero Runtime CSS'],
    scopeOptions: ['38 Primitives', 'Documentation', 'Tests Visuels'],
    deliveryOptions: ['Package NPM Privé', 'Tailwind v4 Preset', 'React 19 Hooks'],
    accordions: [
      {
        title: 'Architecture & Stack',
        content:
          'Construit sur React 19 et Tailwind CSS v4 avec variables CSS natives pour commuter les thèmes sans ré-hydratation coûteuse.',
      },
      {
        title: 'Défis & Solutions',
        content:
          'Gestion rigoureuse du focus trap sur tiroirs, modales et menus déroulants tout en préservant une API développeur minimaliste.',
      },
      {
        title: 'Livrables & Impact',
        content:
          'Divisé par deux le temps de mise en production des nouvelles interfaces sur Marsal et DevConnect.',
      },
    ],
  },
  {
    id: 6,
    slug: 'pulsemetrics',
    indexLabel: '07',
    title: 'PULSEMETRICS',
    role: 'Observabilité Temps Réel',
    category: 'Data & Monitoring',
    year: '2025',
    stackLabel: 'WEBSOCKETS · CANVAS',
    summary:
      'Moniteur de télémétrie haute fréquence visualisant latences API, files d’attente et alertes sans geler le navigateur.',
    description:
      'Dashboard d’ingénierie utilisant le rendu Canvas 2D décorrélé du DOM React pour tracer plus de 10 000 points par seconde avec zoom temporel fluide.',
    metricValue: '10k/s',
    metricLabel: 'Événements tracés en direct',
    repoUrl: 'https://github.com/KennethKpn',
    liveLabel: 'Voir PulseMetrics',
    palette: {
      paper: '#EFF8F4',
      accent: '#065F46',
      accentSoft: '#A7F3D0',
      ink: '#0A241C',
      surface: '#FFFFFF',
    },
    focusOptions: ['Rendu Canvas', 'Flux WebSockets', 'Seuils d’Alerte'],
    scopeOptions: ['Sondes HTTP', 'Logs Structurés', 'Export CSV/JSON'],
    deliveryOptions: ['Collecteur Node', 'Graphiques Canvas', 'Alerting Webhook'],
    accordions: [
      {
        title: 'Architecture & Stack',
        content:
          'Serveur d’ingestion Node.js en WebSockets avec ring-buffer en mémoire côté client et tracé Canvas HD.',
      },
      {
        title: 'Défis & Solutions',
        content:
          'Éviter la saturation du thread UI lors de pics de trafic via agrégation par fenêtres glissantes côté serveur.',
      },
      {
        title: 'Livrables & Impact',
        content:
          'Détection proactive des dégradations API en moins de 3 secondes.',
      },
    ],
  },
  {
    id: 7,
    slug: 'agritrack-iot',
    indexLabel: '08',
    title: 'AGRITRACK IOT',
    role: 'Télémétrie & Cartographie',
    category: 'AgriTech · IoT',
    year: '2024',
    stackLabel: 'TYPESCRIPT · MQTT',
    summary:
      'Supervision d’humidité des sols, irrigation ciblée et alertes météo pour exploitations agricoles connectées.',
    description:
      'Application web résiliente aux faibles débits permettant aux coopératives de suivre l’état des capteurs terrain par parcelle et d’anticiper les cycles d’arrosage.',
    metricValue: '-28%',
    metricLabel: 'Économie d’eau mesurée',
    repoUrl: 'https://github.com/KennethKpn',
    liveLabel: 'Voir AgriTrack',
    palette: {
      paper: '#F6F9EE',
      accent: '#365314',
      accentSoft: '#D9F99D',
      ink: '#1A2E05',
      surface: '#FFFFFF',
    },
    focusOptions: ['Ingestion MQTT', 'Mode Hors-Ligne', 'Cartes Parcellaires'],
    scopeOptions: ['Capteurs Sol', 'Calendrier Hydrique', 'Alertes SMS'],
    deliveryOptions: ['PWA Offline-First', 'Broker MQTT', 'Historique 12 mois'],
    accordions: [
      {
        title: 'Architecture & Stack',
        content:
          'Collecte des trames LoRaWAN/MQTT agrégées en séries temporelles, exposées à une PWA légère synchronisée en IndexedDB.',
      },
      {
        title: 'Défis & Solutions',
        content:
          'Interface lisible en plein soleil avec palette haut contraste et fonctionnement garanti hors couverture réseau.',
      },
      {
        title: 'Livrables & Impact',
        content:
          'Réduction mesurée de la consommation hydrique tout en fiabilisant les relevés terrain.',
      },
    ],
  },
  {
    id: 8,
    slug: 'edubridge-campus',
    indexLabel: '09',
    title: 'EDUBRIDGE CAMPUS',
    role: 'Portail Académique',
    category: 'EdTech · Plateforme',
    year: '2024',
    stackLabel: 'NEXT.JS · DRIZZLE',
    summary:
      'Espace pédagogique unifié pour cours, évaluations interactives et suivi de progression étudiant.',
    description:
      'Plateforme structurée autour de parcours modulaires, remise de travaux horodatée et corrigés commentés facilitant le mentorat technique.',
    metricValue: '1 400+',
    metricLabel: 'Devoirs évalués par session',
    repoUrl: 'https://github.com/KennethKpn',
    liveLabel: 'Explorer EduBridge',
    palette: {
      paper: '#F8F5FC',
      accent: '#5B21B6',
      accentSoft: '#E9D5FF',
      ink: '#1E1035',
      surface: '#FFFFFF',
    },
    focusOptions: ['Parcours Modulaires', 'Évaluations', 'Suivi Mentor'],
    scopeOptions: ['Espace Étudiant', 'Espace Enseignant', 'Bibliothèque PDF'],
    deliveryOptions: ['Next.js + Drizzle', 'Auth par Rôles', 'Exports Relevés'],
    accordions: [
      {
        title: 'Architecture & Stack',
        content:
          'Next.js couplé à Drizzle ORM sur PostgreSQL pour garantir des requêtes typées et des migrations déterministes.',
      },
      {
        title: 'Défis & Solutions',
        content:
          'Gestion des remises simultanées en fin de session avec stockage signé S3 et files de validation asynchrones.',
      },
      {
        title: 'Livrables & Impact',
        content:
          'Adoption fluide par les promotions grâce à une prise en main immédiate sans formation lourde.',
      },
    ],
  },
];
