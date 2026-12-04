import type {
  ActivityRegistrationRecord,
  ApplicationRecord,
  CandidateProfile,
  Company,
  Domain,
  ModerationReport,
  NotificationItem,
  Publication,
  UserProfile,
} from "./types";

export const INITIAL_DOMAINS: Domain[] = [
  {
    id: "dom-auto",
    name: "Automobile",
    slug: "automobile",
    description:
      "Conception véhicule, mobilité électrique, groupes motopropulseurs, bancs d'essais HIL et industrialisation automobile.",
    icon_name: "Car",
    color_accent: "#E11D48",
    image_url:
      "https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=1200&q=80",
    sort_order: 1,
    is_active: true,
  },
  {
    id: "dom-elec",
    name: "Électronique et systèmes embarqués",
    slug: "electronique-embarque",
    description:
      "Microcontrôleurs, firmware temps réel, cartes électroniques multicouches, capteurs intelligents, FPGA et IoT industriel.",
    icon_name: "Cpu",
    color_accent: "#0284C7",
    image_url:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
    sort_order: 2,
    is_active: true,
  },
  {
    id: "dom-ener",
    name: "Énergie et production énergétique",
    slug: "energie",
    description:
      "Énergies renouvelables, micro-réseaux intelligents, stockage batterie stationnaire, hydrogène et efficacité énergétique.",
    icon_name: "Zap",
    color_accent: "#059669",
    image_url:
      "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1200&q=80",
    sort_order: 3,
    is_active: true,
  },
  {
    id: "dom-indu",
    name: "Industrie et production",
    slug: "industrie-production",
    description:
      "Automatisation, cellules robotisées, génie mécanique, maintenance prédictive, méthodes et excellence opérationnelle.",
    icon_name: "Factory",
    color_accent: "#D97706",
    image_url:
      "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1200&q=80",
    sort_order: 4,
    is_active: true,
  },
  {
    id: "dom-info",
    name: "Informatique et technologies numériques",
    slug: "informatique-numerique",
    description:
      "Ingénierie logicielle, architectures cloud, cybersécurité industrielle, bases de données et plateformes numériques.",
    icon_name: "Code2",
    color_accent: "#4F46E5",
    image_url:
      "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80",
    sort_order: 5,
    is_active: true,
  },
  {
    id: "dom-logi",
    name: "Logistique et supply chain",
    slug: "logistique-supply-chain",
    description:
      "Planification industrielle S&OP, entrepôts automatisés, transport bas-carbone, achats techniques et traçabilité.",
    icon_name: "Truck",
    color_accent: "#0D9488",
    image_url:
      "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=80",
    sort_order: 6,
    is_active: true,
  },
  {
    id: "dom-bati",
    name: "Bâtiment et construction",
    slug: "batiment-construction",
    description:
      "Génie civil, ingénierie des structures bas-carbone, synthèse BIM 3D/4D, ouvrages industriels et conduite de travaux.",
    icon_name: "HardHat",
    color_accent: "#EA580C",
    image_url:
      "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1200&q=80",
    sort_order: 7,
    is_active: true,
  },
];

export const INITIAL_USERS: UserProfile[] = [
  {
    id: "usr-cand-1",
    email: "amina.benali@insa-lyon.fr",
    full_name: "Amina Benali",
    role: "candidate",
    account_status: "active",
    created_at: "2026-10-12T09:00:00Z",
  },
  {
    id: "usr-cand-2",
    email: "lucas.moreau@utc.fr",
    full_name: "Lucas Moreau",
    role: "candidate",
    account_status: "active",
    created_at: "2026-10-18T14:20:00Z",
  },
  {
    id: "usr-comp-1",
    email: "campus@voltdrive-mobility.fr",
    full_name: "Claire Marchand — VoltDrive",
    role: "company",
    account_status: "active",
    created_at: "2026-09-15T08:30:00Z",
  },
  {
    id: "usr-comp-pending",
    email: "contact@aeropulse.fr",
    full_name: "Marc Delmas — AeroPulse",
    role: "company",
    account_status: "active",
    created_at: "2026-12-01T11:15:00Z",
  },
  {
    id: "usr-admin-1",
    email: "admin@talentbridge.fr",
    full_name: "Supervision TalentBridge",
    role: "admin",
    account_status: "active",
    created_at: "2026-09-01T08:00:00Z",
  },
];

export const INITIAL_CANDIDATES: CandidateProfile[] = [
  {
    id: "usr-cand-1",
    email: "amina.benali@insa-lyon.fr",
    first_name: "Amina",
    last_name: "Benali",
    headline:
      "Élève-ingénieure 5e année Génie Électromécanique & Systèmes Embarqués — Recherche PFE / Premier emploi",
    bio: "Passionnée par l'électromobilité, la commande de moteurs électriques et les systèmes embarqués temps réel. J'aime relier la simulation physique (MATLAB/Simulink) à l'implémentation concrète sur microcontrôleur et bancs d'essais.",
    institution: "INSA Lyon",
    degree_specialty: "Génie Électrique & Électromécanique",
    study_level: "5e année",
    city: "Lyon",
    candidate_status: "student",
    technical_skills: [
      "Langage C",
      "STM32",
      "MATLAB/Simulink",
      "Bus CAN",
      "Électronique de puissance",
      "KiCad",
      "Python",
      "Git",
    ],
    soft_skills: [
      "Rigueur expérimentale",
      "Travail en équipe pluridisciplinaire",
      "Vulgarisation technique",
      "Autonomie laboratoire",
    ],
    domain_ids: ["dom-auto", "dom-elec", "dom-indu"],
    cv_file_name: "CV_Amina_Benali_Ingenieure_2026.pdf",
    cv_storage_path: "demo/cv/CV_Amina_Benali_Ingenieure_2026.pdf",
    linkedin_url: "https://linkedin.com/in/amina-benali-demo",
    github_url: "https://github.com/amina-benali-embedded",
    experiences: [
      {
        id: "exp-1",
        candidate_id: "usr-cand-1",
        kind: "internship",
        role_title: "Stagiaire Ingénieure Banc d'Essais Moteurs Brushless",
        company_name: "Valeo Systèmes de Propulsion",
        location: "Créteil",
        start_date: "Mai 2026",
        end_date: "Août 2026",
        is_current: false,
        description:
          "Automatisation en Python des séquences de caractérisation thermique et analyse des trames CAN sur onduleur 48V.",
        technologies: ["Python", "Bus CAN", "Oscilloscope", "MATLAB"],
      },
    ],
    projects: [
      {
        id: "proj-1",
        candidate_id: "usr-cand-1",
        project_type: "academic",
        title: "Carte BMS 4S LiFePO4 avec équilibrage actif & télémétrie CAN",
        description:
          "Conception complète d'une carte de supervision batterie 4 cellules sous KiCad et écriture du firmware STM32 en C avec protection surintensité.",
        technologies: ["STM32", "C Embarqué", "KiCad", "CAN 2.0B"],
        outcomes_results:
          "Précision de mesure ±4 mV par cellule, validée sur banc de décharge 25A au département Génie Électrique.",
        project_url: "https://github.com/amina-benali-embedded/bms-4s-stm32",
        created_at: "2026-06-15T10:00:00Z",
      },
      {
        id: "proj-2",
        candidate_id: "usr-cand-1",
        project_type: "personal",
        title: "Banc miniature d'asservissement PID vitesse moteur CC",
        description:
          "Réalisation d'un démonstrateur pédagogique avec encodeur incrémental, commande PWM et interface graphique temps réel.",
        technologies: ["C++", "PWM", "PID", "PyQt"],
        outcomes_results:
          "Temps de réponse réduit de 38 % sans dépassement sous échelon de couple résistant.",
        created_at: "2026-02-20T10:00:00Z",
      },
    ],
    certifications: [
      {
        id: "cert-1",
        candidate_id: "usr-cand-1",
        name: "Habilitation Électrique B1V / BR — Véhicules Électriques B2VL",
        issuer: "APAVE Formation",
        issue_date: "Avril 2026",
      },
      {
        id: "cert-2",
        candidate_id: "usr-cand-1",
        name: "Simulink Onramp & Control Design",
        issuer: "MathWorks",
        issue_date: "Janvier 2026",
      },
    ],
    updated_at: "2026-11-28T16:00:00Z",
  },
  {
    id: "usr-cand-2",
    email: "lucas.moreau@utc.fr",
    first_name: "Lucas",
    last_name: "Moreau",
    headline: "Étudiant 4e année Génie Informatique & Systèmes Logistiques — Recherche Stage 6 mois",
    bio: "Orienté développement full-stack TypeScript, bases de données relationnelles et digitalisation des flux logistiques.",
    institution: "UTC Compiègne",
    degree_specialty: "Génie Informatique & Aide à la Décision",
    study_level: "4e année",
    city: "Paris",
    candidate_status: "student",
    technical_skills: ["TypeScript", "React", "Next.js", "PostgreSQL", "Docker", "Python"],
    soft_skills: ["Esprit synthétique", "Écoute métier", "Fiabilité"],
    domain_ids: ["dom-info", "dom-logi"],
    cv_file_name: "CV_Lucas_Moreau_UTC.pdf",
    cv_storage_path: "demo/cv/CV_Lucas_Moreau_UTC.pdf",
    experiences: [],
    projects: [
      {
        id: "proj-3",
        candidate_id: "usr-cand-2",
        project_type: "academic",
        title: "Simulateur d'ordonnancement de quais d'entrepôt",
        description:
          "Application web permettant de visualiser et réduire les temps d'attente camions sur plateforme multi-quais.",
        technologies: ["Next.js", "PostgreSQL", "TypeScript"],
        outcomes_results: "Réduction simulée de 22 % des files d'attente aux heures de pointe.",
        created_at: "2026-05-10T10:00:00Z",
      },
    ],
    certifications: [],
    updated_at: "2026-11-20T12:00:00Z",
  },
];

export const INITIAL_COMPANIES: Company[] = [
  {
    id: "comp-voltdrive",
    owner_id: "usr-comp-1",
    name: "VoltDrive Mobility Systems",
    slug: "voltdrive-mobility",
    tagline: "Ingénierie des groupes motopropulseurs électriques, BMS 800V et bancs d'essais HIL.",
    description:
      "VoltDrive Mobility Systems conçoit, valide et industrialise des calculateurs de gestion batterie (BMS) et des onduleurs carbure de silicium (SiC) haute efficacité destinés aux constructeurs automobiles et véhicules industriels européens.",
    sector: "Automobile & Électromobilité",
    city: "Lyon",
    address: "Parc Technologique de Gerland, 69007 Lyon",
    contact_email: "campus@voltdrive-mobility.fr",
    contact_phone: "+33 4 72 00 41 10",
    website_url: "https://voltdrive-mobility.example.com",
    domain_ids: ["dom-auto", "dom-elec", "dom-ener"],
    products_services: [
      "Calculateurs BMS 400V / 800V",
      "Onduleurs de traction SiC",
      "Bancs de validation Hardware-in-the-Loop (HIL)",
    ],
    core_activities: [
      "Conception électronique de puissance & cartes embarquées",
      "Développement logiciel embarqué certifié ISO 26262",
      "Essais climatiques, vibratoires et qualification CEM",
    ],
    technologies_used: [
      "C/C++ Embarqué",
      "STM32 / Aurix Tricore",
      "MATLAB/Simulink",
      "CAN-FD",
      "AUTOSAR",
      "Altium Designer",
    ],
    job_roles_present: [
      "Ingénieur Systèmes Embarqués",
      "Ingénieur Essais HIL & Validation",
      "Architecte Électronique de Puissance",
      "Ingénieur Industrialisation Série",
    ],
    media_gallery: [
      {
        type: "photo",
        title: "Laboratoire d'essais packs batterie haute tension à Lyon",
        url: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1200&q=80",
      },
      {
        type: "photo",
        title: "Revue de conception carte onduleur SiC avec nos stagiaires PFE",
        url: "https://images.unsplash.com/photo-1581092335397-9583eb92d232?auto=format&fit=crop&w=1200&q=80",
      },
    ],
    technical_challenges:
      "Réduire de 18 % les pertes par commutation sur nos onduleurs SiC tout en garantissant la compatibilité électromagnétique (CEM) à haute fréquence.",
    innovation_needs:
      "Modèles déterministes d'estimation d'état de santé (SoH) et de résistance interne batterie embarquables sur microcontrôleur à ressources limitées.",
    industrial_problems:
      "Accélération des cycles de test de fin de ligne (EOL) sans compromis sur la traçabilité unitaire des modules cellules.",
    recruitment_difficulties:
      "Difficulté à identifier des jeunes ingénieurs capables de dialoguer à la fois avec l'équipe électronique de puissance et l'équipe firmware C bas niveau.",
    sought_market_skills: [
      "Langage C embarqué",
      "Bus CAN / CAN-FD",
      "MATLAB/Simulink",
      "Électronique de puissance",
      "Instrumentation laboratoire",
    ],
    verification_status: "verified",
    followers_count: 184,
    created_at: "2026-09-15T08:30:00Z",
  },
  {
    id: "comp-nexaembed",
    name: "NexaEmbed Technologies",
    slug: "nexaembed-technologies",
    tagline: "Cartes électroniques critiques, IoT industriel basse consommation et RTOS.",
    description:
      "NexaEmbed accompagne les acteurs du ferroviaire, de l'industrie et de l'énergie dans le développement de systèmes électroniques embarqués robustes, du schéma électronique jusqu'au firmware temps réel.",
    sector: "Électronique & Systèmes Embarqués",
    city: "Toulouse",
    address: "14 Avenue de l'Aéropôle, 31700 Blagnac",
    contact_email: "talents@nexaembed.fr",
    contact_phone: "+33 5 61 00 88 20",
    website_url: "https://nexaembed.example.com",
    domain_ids: ["dom-elec", "dom-indu", "dom-info"],
    products_services: [
      "Passerelles industrielles LoRaWAN / LTE-M",
      "Cartes capteurs STM32 ultra-basse consommation",
      "Bancs de test automatisés Python",
    ],
    core_activities: [
      "Conception hardware & routage PCB multicouches",
      "Développement firmware FreeRTOS / Zephyr",
      "Pré-qualification CEM et thermique",
    ],
    technologies_used: ["STM32", "Zephyr RTOS", "FreeRTOS", "KiCad", "VHDL", "Python", "MQTT"],
    job_roles_present: [
      "Concepteur Hardware PCB",
      "Ingénieur Firmware Temps Réel",
      "Ingénieur Test & Qualification",
    ],
    media_gallery: [
      {
        type: "photo",
        title: "Plateau prototypage et analyseurs logiques haute vitesse",
        url: "https://images.unsplash.com/photo-1517077304055-6e89abbf09b0?auto=format&fit=crop&w=1200&q=80",
      },
    ],
    technical_challenges:
      "Atteindre une autonomie énergétique supérieure à 8 ans sur pile lithium industrielle tout en chiffrant chaque trame radio de bout en bout.",
    innovation_needs:
      "Mécanismes de mise à jour firmware à distance (OTA) ultra-compacts avec retour arrière automatique sur panne d'alimentation.",
    industrial_problems:
      "Double-sourcing composants pour parer aux tensions d'approvisionnement semi-conducteurs.",
    recruitment_difficulties:
      "Trouver des étudiants ayant déjà pratiqué le débogage matériel réel (oscilloscope, I2C/SPI, lecture de datasheets constructeurs).",
    sought_market_skills: [
      "STM32",
      "FreeRTOS / Zephyr",
      "I2C / SPI / UART",
      "KiCad ou Altium",
      "C/C++",
    ],
    verification_status: "verified",
    followers_count: 142,
    created_at: "2026-09-20T10:00:00Z",
  },
  {
    id: "comp-heliogrid",
    name: "HelioGrid Énergie",
    slug: "heliogrid-energie",
    tagline: "Micro-réseaux intelligents, stockage stationnaire BESS et centrales solaires industrielles.",
    description:
      "HelioGrid conçoit, construit et pilote des infrastructures photovoltaïques hybrides et des systèmes de stockage d'énergie permettant la décarbonation des sites industriels européens.",
    sector: "Énergie & Réseaux Électriques",
    city: "Grenoble",
    address: "Presqu'île Scientifique, 38000 Grenoble",
    contact_email: "recrutement@heliogrid.fr",
    website_url: "https://heliogrid.example.com",
    domain_ids: ["dom-ener", "dom-elec", "dom-bati"],
    products_services: [
      "Ombrières & toitures PV industrielles",
      "Unités de stockage batterie BESS HTA",
      "Système de pilotage énergétique EMS",
    ],
    core_activities: [
      "Études électrotechniques HTA/BT",
      "Automatismes de régulation réseau",
      "Supervision SCADA et maintenance préventive",
    ],
    technologies_used: ["PVsyst", "AutoCAD Electrical", "SCADA", "Modbus TCP", "IEC 61850", "Python"],
    job_roles_present: [
      "Ingénieur Études Électriques",
      "Ingénieur EMS / Smart Grid",
      "Chef de Projet Photovoltaïque",
    ],
    media_gallery: [
      {
        type: "photo",
        title: "Mise en service d'un conteneur de stockage 2 MWh à Grenoble",
        url: "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=1200&q=80",
      },
    ],
    technical_challenges:
      "Maintenir la stabilité tension/fréquence lors du basculement îloté d'un site industriel équipé de charges fortement inductives.",
    innovation_needs:
      "Pilotage déterministe combinant production solaire locale, stockage stationnaire et recharge de flottes poids lourds électriques.",
    industrial_problems:
      "Intégration de postes de transformation HTA sur des sites en exploitation continue 24/7.",
    recruitment_difficulties:
      "Forte tension sur les profils électrotechniciens maîtrisant à la fois les normes NF C 15-100 / C 13-100 et les réseaux de communication industriels.",
    sought_market_skills: [
      "Électrotechnique HTA/BT",
      "PVsyst",
      "Modbus TCP",
      "SCADA",
      "AutoCAD Electrical",
    ],
    verification_status: "verified",
    followers_count: 165,
    created_at: "2026-09-25T09:00:00Z",
  },
  {
    id: "comp-mecaprod",
    name: "MécaProd Robotique 4.0",
    slug: "mecaprod-robotique",
    tagline: "Cellules robotisées clés en main, vision industrielle et transitique automatisée.",
    description:
      "Intégrateur industriel spécialisé dans la conception mécanique et l'automatisation de lignes d'assemblage flexibles pour l'automobile, l'agro-industrie et la logistique.",
    sector: "Industrie, Robotique & Supply Chain",
    city: "Nantes",
    address: "Pôle Industriel Jules Verne, 44300 Nantes",
    contact_email: "carrieres@mecaprod40.fr",
    website_url: "https://mecaprod40.example.com",
    domain_ids: ["dom-indu", "dom-auto", "dom-logi"],
    products_services: [
      "Îlots robotisés polyarticulés 6 axes",
      "Portiques de palettisation haute cadence",
      "Postes d'assemblage assistés Poka-Yoke",
    ],
    core_activities: [
      "Études mécaniques SolidWorks",
      "Programmation automates Siemens & robots Fanuc/KUKA",
      "Montage, câblage et mise en route sur site",
    ],
    technologies_used: ["Siemens TIA Portal", "SolidWorks", "Fanuc", "KUKA", "OPC-UA", "Profinet"],
    job_roles_present: [
      "Ingénieur Automaticien",
      "Concepteur Mécanique CAO",
      "Ingénieur Méthodes & Lean",
      "Chargé d'Affaires Robotique",
    ],
    media_gallery: [
      {
        type: "photo",
        title: "Hall de montage et essais cellules robotisées à Nantes",
        url: "https://images.unsplash.com/photo-1565043589221-1a6fd9ae45c7?auto=format&fit=crop&w=1200&q=80",
      },
    ],
    technical_challenges:
      "Coupler prise de vue optique haute vitesse et trajectoire robot dynamique sans arrêt du convoyeur principal.",
    innovation_needs:
      "Préhenseurs modulaires à changement rapide permettant de traiter 12 références produits sur une même ligne.",
    industrial_problems:
      "Réduction des temps de mise en service chantier chez les industriels grâce à la simulation virtuelle préalable.",
    recruitment_difficulties:
      "Pénurie de jeunes automaticiens et mécaniciens aimant le concret de l'atelier autant que la conception sur poste CAO.",
    sought_market_skills: [
      "Siemens TIA Portal",
      "SolidWorks",
      "Grafcet / IEC 61131-3",
      "Robotique 6 axes",
      "Lean Manufacturing",
    ],
    verification_status: "verified",
    followers_count: 129,
    created_at: "2026-10-01T11:00:00Z",
  },
  {
    id: "comp-novacloud",
    name: "NovaCloud Digital Systems",
    slug: "novacloud-digital",
    tagline: "Plateformes logicielles B2B, traçabilité supply chain et cybersécurité industrielle.",
    description:
      "Éditeur et société d'ingénierie logicielle concevant des applications web critiques, portails de pilotage supply chain et architectures cloud souveraines.",
    sector: "Informatique & Logistique Numérique",
    city: "Paris",
    address: "58 Rue de Châteaudun, 75009 Paris",
    contact_email: "stages@novacloud.fr",
    website_url: "https://novacloud.example.com",
    domain_ids: ["dom-info", "dom-logi"],
    products_services: [
      "Suite SaaS de traçabilité transport & entrepôt",
      "Portails fournisseurs industriels",
      "Conseil sécurité applicative & Cloud",
    ],
    core_activities: [
      "Développement Full-Stack TypeScript / Python",
      "Ingénierie de données PostgreSQL",
      "DevSecOps & Observabilité",
    ],
    technologies_used: [
      "Next.js",
      "TypeScript",
      "PostgreSQL",
      "Supabase",
      "Python FastAPI",
      "Docker",
      "Playwright",
    ],
    job_roles_present: [
      "Ingénieur Full-Stack",
      "Backend & Data Engineer",
      "Ingénieur QA & Automatisation",
      "Ingénieur Sécurité Cloud",
    ],
    media_gallery: [
      {
        type: "photo",
        title: "Atelier d'architecture logicielle avec nos stagiaires et alternants",
        url: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80",
      },
    ],
    technical_challenges:
      "Traiter en temps réel des millions d'événements logistiques multi-transporteurs avec une isolation multi-tenant PostgreSQL irréprochable.",
    innovation_needs:
      "Interfaces opérateurs ultra-rapides utilisables sur terminaux durcis en entrepôt à faible connectivité.",
    industrial_problems:
      "Interopérabilité avec des systèmes EDI/ERP hétérogènes chez des centaines de sous-traitants.",
    recruitment_difficulties:
      "Recruter des profils juniors maîtrisant réellement les fondamentaux SQL relationnels, le typage strict TypeScript et le débogage méthodique.",
    sought_market_skills: [
      "TypeScript",
      "React / Next.js",
      "PostgreSQL",
      "API REST",
      "Tests E2E",
      "Git",
    ],
    verification_status: "verified",
    followers_count: 218,
    created_at: "2026-10-04T09:30:00Z",
  },
  {
    id: "comp-batistruct",
    name: "BâtiStruct Ingénierie & BIM",
    slug: "batistruct-ingenierie",
    tagline: "Ingénierie des structures bas-carbone, synthèse BIM et ouvrages industriels.",
    description:
      "Bureau d'études techniques indépendant spécialisé dans le calcul de structures mixtes bois-béton-métal, la coordination BIM et la maîtrise d'œuvre d'usines durables.",
    sector: "Bâtiment, Génie Civil & Éco-construction",
    city: "Lille",
    address: "Pôle EuraTechnologies, 59000 Lille",
    contact_email: "rh@batistruct.fr",
    website_url: "https://batistruct.example.com",
    domain_ids: ["dom-bati", "dom-ener", "dom-indu"],
    products_services: [
      "Études d'exécution structures Eurocodes",
      "Maquettes numériques BIM 3D/4D/5D",
      "Audits structurels de réhabilitation industrielle",
    ],
    core_activities: [
      "Dimensionnement béton armé, charpente métallique et bois",
      "Synthèse technique multi-fluides sous Revit",
      "Direction de l'exécution des travaux",
    ],
    technologies_used: ["Autodesk Revit", "Robot Structural Analysis", "AutoCAD", "IFC OpenBIM", "RE2020"],
    job_roles_present: [
      "Ingénieur Calculateur Structure",
      "BIM Coordinateur",
      "Ingénieur Travaux & Chantier",
    ],
    media_gallery: [
      {
        type: "photo",
        title: "Chantier de halle industrielle bas-carbone charpente bois-métal",
        url: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=1200&q=80",
      },
    ],
    technical_challenges:
      "Concevoir des dalles industrielles fortes charges à empreinte carbone réduite de 40 % respectant les tolérances de planéité pour AGV logistiques.",
    innovation_needs:
      "Automatisation des contrôles de clashs entre réseaux process industriels et charpente primaire sous OpenBIM.",
    industrial_problems:
      "Phasage de travaux de réhabilitation lourde en site occupé.",
    recruitment_difficulties:
      "Identifier des étudiants ingénieurs génie civil déjà formés aux flux collaboratifs Revit/IFC autant qu'à la descente de charges Eurocodes.",
    sought_market_skills: [
      "Revit BIM",
      "Eurocodes",
      "Robot Structural Analysis",
      "AutoCAD",
      "Suivi de chantier",
    ],
    verification_status: "verified",
    followers_count: 97,
    created_at: "2026-10-08T10:00:00Z",
  },
  {
    id: "comp-aeropulse",
    owner_id: "usr-comp-pending",
    name: "AeroPulse Systèmes Mécatroniques",
    slug: "aeropulse-systemes",
    tagline: "Actionneurs électromécaniques compacts pour la mobilité décarbonée.",
    description:
      "Jeune entreprise industrielle développant des actionneurs linéaires haute densité de couple et leurs contrôleurs électroniques associés.",
    sector: "Mécatronique & Électronique",
    city: "Bordeaux",
    address: "Parc Newton, 33700 Mérignac",
    contact_email: "contact@aeropulse.fr",
    website_url: "https://aeropulse.example.com",
    domain_ids: ["dom-elec", "dom-auto", "dom-indu"],
    products_services: ["Actionneurs intelligents CANopen", "Bancs d'endurance mécatroniques"],
    core_activities: ["Conception mécatronique", "Commande vectorielle FOC"],
    technologies_used: ["STM32G4", "FOC", "SolidWorks", "CANopen"],
    job_roles_present: ["Ingénieur Mécatronique", "Ingénieur Commande Moteur"],
    media_gallery: [],
    technical_challenges: "Dissipation thermique passive dans des actionneurs ultra-compacts.",
    innovation_needs: "Auto-calibration sans capteur d'angle haute résolution.",
    industrial_problems: "Passage du prototype unitaire à la présérie de 500 pièces/an.",
    recruitment_difficulties: "Faire connaître nos métiers techniques auprès des écoles d'ingénieurs.",
    sought_market_skills: ["Commande FOC", "STM32", "CAO SolidWorks"],
    verification_status: "pending",
    followers_count: 12,
    created_at: "2026-12-01T11:15:00Z",
  },
];

export const INITIAL_PUBLICATIONS: Publication[] = [
  {
    id: "pub-1",
    company_id: "comp-voltdrive",
    publication_type: "offer",
    title: "Stage PFE — Développement Firmware BMS 800V & Validation sur Banc HIL",
    short_description:
      "Rejoignez l'équipe Systèmes Batterie de VoltDrive à Lyon pour développer en C embarqué des modules de diagnostic cellule et les valider sur banc temps réel.",
    full_description:
      "Intégré(e) au pôle Électromobilité (18 ingénieurs), vous participerez à la nouvelle génération de calculateur BMS 800V. Vous interviendrez depuis la spécification logicielle jusqu'aux essais sur banc Hardware-in-the-Loop, avec un accompagnement hebdomadaire par un architecte embarqué senior.",
    location: "Lyon",
    domain_ids: ["dom-auto", "dom-elec"],
    target_study_levels: ["5e année", "Master / Ingénieur", "Jeune diplômé"],
    target_specialties: ["Génie Électrique", "Systèmes Embarqués", "Électromécanique"],
    status: "published",
    deadline_date: "2027-02-15T23:59:00Z",
    created_at: "2026-12-02T14:30:00Z",
    offer_details: {
      opportunity_type: "pfe",
      missions: [
        "Implémenter en C embarqué les algorithmes de surveillance tension/température et détection d'anomalies cellules",
        "Développer des scripts Python d'automatisation de scénarios de défauts sur banc HIL",
        "Analyser les trames CAN-FD et documenter les résultats d'essais conformément au référentiel qualité automobile",
      ],
      experience_required: "Stage de fin d'études (6 mois) — Projets académiques ou associatifs (Formula Student, robotique) très appréciés.",
      software_and_tools: ["Langage C", "STM32 / Tricore", "CANalyzer", "MATLAB/Simulink", "Git"],
      behavioral_skills: ["Esprit d'analyse", "Travail en équipe", "Curiosité matérielle", "Clarté documentaire"],
      mandatory_skills: ["Langage C", "Architecture microcontrôleurs", "Bases électronique"],
      desirable_skills: ["Bus CAN / CAN-FD", "MATLAB/Simulink", "Python"],
      post_hire_skills: ["Norme sécurité ISO 26262", "Standard AUTOSAR", "Prise en main bancs Vector HIL"],
      recommended_trainings: [
        {
          title: "Architecture des packs batterie Li-Ion & protocole CAN automobile",
          provider: "VoltDrive Campus Academy",
          duration: "Module en ligne — 4h",
        },
        {
          title: "Bonnes pratiques MISRA-C pour systèmes critiques",
          provider: "Institut Embarqué Partenaire",
          duration: "Atelier — 3h",
        },
      ],
    },
    attached_mini_projects: [
      {
        id: "mp-inline-1",
        linked_offer_id: "pub-1",
        title: "Défi Débutant — Filtrage de mesures NTC & alerte thermique sur trame CAN",
        description:
          "Mini-projet facultatif valorisé lors de votre candidature : écrivez un court module C qui convertit 8 voies ADC thermistances, rejette les valeurs aberrantes et génère un octet d'état CAN.",
        objectives: [
          "Démontrer un code C lisible, modulaire et sans allocation dynamique",
          "Gérer proprement les cas limites (capteur débranché / court-circuit)",
        ],
        required_skills: ["Langage C", "Logique binaire"],
        instructions:
          "Fournir un fichier .c/.h compilable sous GCC ainsi qu'un court fichier main de test affichant la sortie sur 5 jeux d'entrées simulés.",
        expected_deliverables: ["Lien GitHub ou archive code source", "Note d'explication (1 page max)"],
        deadline: "2027-02-10T23:59:00Z",
      },
    ],
  },
  {
    id: "pub-2",
    company_id: "comp-voltdrive",
    publication_type: "company_visit",
    title: "Visite d'entreprise — Immersion au Laboratoire d'Essais Batterie & Onduleurs SiC",
    short_description:
      "Après-midi portes ouvertes réservée aux étudiants 3e, 4e et 5e année : découverte des enceintes climatiques, bancs HIL et échanges directs avec nos jeunes ingénieurs.",
    full_description:
      "Découvrez concrètement le quotidien d'un centre d'ingénierie électromobilité avant même de postuler à un stage. Vous suivrez le parcours d'une carte électronique depuis sa CAO jusqu'aux essais haute tension.",
    location: "Lyon",
    domain_ids: ["dom-auto", "dom-elec", "dom-ener"],
    target_study_levels: ["3e année", "4e année", "5e année"],
    target_specialties: ["Génie Électromécanique", "Génie Électrique", "Électronique", "Énergie"],
    status: "published",
    deadline_date: "2026-12-22T18:00:00Z",
    created_at: "2026-12-01T16:10:00Z",
    activity_details: {
      activity_category: "company_visit",
      sub_type: "Visite de laboratoire & ligne pilote",
      target_audience: "Étudiants en école d'ingénieurs ou Master technique (3e à 5e année)",
      event_date: "2026-12-28T13:30:00Z",
      duration: "4 heures (13h30 – 17h30)",
      venue_or_online_link: "Centre Technique VoltDrive, Parc de Gerland, 69007 Lyon",
      is_online: false,
      seats_total: 25,
      seats_remaining: 8,
      participation_conditions: "Carte étudiante en cours de validité ; chaussures fermées obligatoires (EPI fournis).",
      price_info: "Gratuit",
      registration_modalities: "Demande d'inscription sur TalentBridge confirmée sous 48h par l'équipe Campus.",
    },
  },
  {
    id: "pub-3",
    company_id: "comp-nexaembed",
    publication_type: "mini_project",
    title: "Mini-Projet Pratique — Driver Capteur I2C Non-Bloquant & Trame CRC8 sur STM32",
    short_description:
      "Un défi concret conçu par nos ingénieurs firmware pour permettre aux étudiants de 3e, 4e et 5e année de démontrer leurs compétences techniques sans exigence d'expérience préalable.",
    full_description:
      "Chez NexaEmbed, nous savons qu'un projet bien structuré vaut mieux qu'un long discours. Réalisez ce mini-projet à votre rythme : les meilleures réalisations bénéficient d'un entretien technique direct avec notre responsable embarqué.",
    location: "À distance / Toulouse",
    domain_ids: ["dom-elec", "dom-auto", "dom-info"],
    target_study_levels: ["3e année", "4e année", "5e année", "Jeune diplômé"],
    target_specialties: ["Systèmes Embarqués", "Électronique", "Informatique Industrielle"],
    status: "published",
    deadline_date: "2027-01-20T23:59:00Z",
    created_at: "2026-11-30T11:00:00Z",
    mini_project_details: {
      id: "mp-standalone-1",
      title: "Driver Capteur Température I2C & Télémesure Série CRC8",
      description:
        "Écriture d'un module C découplé du matériel permettant d'interroger périodiquement un capteur I2C, de calculer une moyenne glissante sur 8 échantillons et d'émettre une trame UART protégée par CRC8.",
      objectives: [
        "Concevoir une interface .h claire avec injection des fonctions bas niveau I2C/UART",
        "Gérer les erreurs de communication (timeout, NACK) sans boucle infinie bloquante",
        "Écrire 4 tests unitaires exécutables sur PC",
      ],
      required_skills: ["Langage C", "Protocoles I2C & UART", "Structuration modulaire", "Git"],
      instructions:
        "1. Cloner ou initialiser un dépôt Git propre.\n2. Séparer la logique driver (`sensor_drv.c`) de l'abstraction matérielle (`hal_port.h`).\n3. Documenter vos choix techniques dans un README synthétique.",
      expected_deliverables: [
        "Lien vers le dépôt Git public (GitHub/GitLab)",
        "Code source C commenté + script de compilation",
        "Capture des tests unitaires passants",
      ],
      deadline: "2027-01-20T23:59:00Z",
    },
  },
  {
    id: "pub-4",
    company_id: "comp-mecaprod",
    publication_type: "offer",
    title: "Premier Emploi — Ingénieur Automaticien & Robotique Industrielle Junior (H/F)",
    short_description:
      "Intégrez notre bureau d'études automatisme à Nantes : programmation Siemens TIA Portal, couplage robots 6 axes et mise en service accompagnée.",
    full_description:
      "Vous sortez d'école ou de Master et souhaitez voir vos programmes animer de vraies lignes robotisées ? Notre parcours d'intégration de 6 mois en binôme avec un chef de projet senior vous permet de monter en autonomie sereinement.",
    location: "Nantes",
    domain_ids: ["dom-indu", "dom-auto", "dom-logi"],
    target_study_levels: ["5e année", "Jeune diplômé"],
    target_specialties: ["Automatisme", "Robotique", "Génie Électromécanique", "Génie Industriel"],
    status: "published",
    deadline_date: "2027-02-28T23:59:00Z",
    created_at: "2026-11-29T09:15:00Z",
    offer_details: {
      opportunity_type: "premier_emploi",
      missions: [
        "Rédiger les analyses fonctionnelles et structurer les blocs automates sous Siemens TIA Portal (S7-1500)",
        "Concevoir les synoptiques opérateurs IHM clairs et ergonomiques",
        "Participer aux essais plateforme à Nantes puis à la mise en route client",
      ],
      experience_required: "Débutant(e) accepté(e) avec un premier stage ou projet significatif en automatisme/robotique.",
      software_and_tools: ["Siemens TIA Portal", "WinCC Unified", "OPC-UA", "Profinet", "SolidWorks Viewer"],
      behavioral_skills: ["Goût du terrain", "Esprit méthodique", "Dialogue atelier & client"],
      mandatory_skills: ["Grafcet / IEC 61131-3", "Lecture de schémas électriques", "Bases TIA Portal"],
      desirable_skills: ["Robotique Fanuc ou KUKA", "Réseaux industriels Profinet"],
      post_hire_skills: ["Automates de sécurité F-CPU (ISO 13849)", "Intégration vision Cognex/Keyence"],
      recommended_trainings: [
        {
          title: "Travaux Pratiques : Structuration d'un projet industriel sous TIA Portal",
          provider: "MécaProd Campus Nantes",
          duration: "Atelier présentiel — 1 journée",
        },
      ],
    },
  },
  {
    id: "pub-5",
    company_id: "comp-heliogrid",
    publication_type: "online_training",
    title: "Formation en ligne — Dimensionnement d'un Micro-Réseau Solaire + Stockage BESS",
    short_description:
      "Webinaire technique gratuit de 2h30 animé par nos ingénieurs études : schémas HTA/BT, régulation EMS et communication Modbus TCP.",
    full_description:
      "Ce module technique s'adresse aux étudiants souhaitant découvrir comment on dimensionne concrètement une installation photovoltaïque industrielle couplée à une batterie stationnaire de 2 MWh.",
    location: "En ligne",
    domain_ids: ["dom-ener", "dom-elec"],
    target_study_levels: ["3e année", "4e année", "5e année", "Jeune diplômé"],
    target_specialties: ["Génie Électrique", "Énergétique", "Électrotechnique"],
    status: "published",
    deadline_date: "2026-12-19T17:00:00Z",
    created_at: "2026-11-28T15:00:00Z",
    activity_details: {
      activity_category: "online_training",
      sub_type: "Cours technique & étude de cas réelle",
      target_audience: "Étudiants dès la 3e année et jeunes diplômés des filières énergie/électricité",
      event_date: "2026-12-21T17:00:00Z",
      duration: "2h30 (17h00 – 19h30)",
      venue_or_online_link: "Classe virtuelle interactive (lien envoyé dès validation)",
      is_online: true,
      seats_total: 90,
      seats_remaining: 31,
      participation_conditions: "Connaissances de base en régimes triphasés et puissance active/réactive.",
      price_info: "Gratuit",
      registration_modalities: "Inscription directe sur TalentBridge — attestation de suivi délivrée.",
    },
  },
  {
    id: "pub-6",
    company_id: "comp-novacloud",
    publication_type: "offer",
    title: "Stage 4e / 5e année — Ingénieur Full-Stack Next.js, TypeScript & PostgreSQL",
    short_description:
      "Participez au développement de notre plateforme temps réel d'orchestration supply chain et d'observabilité industrielle à Paris.",
    full_description:
      "Au sein d'une équipe produit de 7 ingénieurs, vous concevrez de nouvelles fonctionnalités bout-en-bout : schéma relationnel PostgreSQL sécurisé par RLS, API typées et interfaces réactives accessibles.",
    location: "Paris",
    domain_ids: ["dom-info", "dom-logi"],
    target_study_levels: ["4e année", "5e année", "Master / Ingénieur"],
    target_specialties: ["Informatique", "Génie Logiciel", "Systèmes d'Information"],
    status: "published",
    deadline_date: "2027-02-01T23:59:00Z",
    created_at: "2026-11-27T10:40:00Z",
    offer_details: {
      opportunity_type: "stage",
      missions: [
        "Développer des vues analytiques et tableaux de suivi flux transport en React / Next.js",
        "Écrire des migrations SQL PostgreSQL optimisées et des politiques Row Level Security",
        "Contribuer à la suite de tests automatisés end-to-end",
      ],
      experience_required: "Étudiant(e) en 4e ou 5e année — Projets personnels ou académiques web structurés.",
      software_and_tools: ["Next.js", "TypeScript", "PostgreSQL", "Supabase", "Tailwind CSS", "Playwright"],
      behavioral_skills: ["Sens du détail UI/UX", "Communication claire", "Esprit d'équipe"],
      mandatory_skills: ["TypeScript", "React", "SQL relationnel", "Git"],
      desirable_skills: ["Next.js App Router", "Tailwind CSS"],
      post_hire_skills: ["Optimisation avancée PostgreSQL", "Observabilité OpenTelemetry"],
      recommended_trainings: [
        {
          title: "Modélisation SQL Relationnelle & Row Level Security",
          provider: "NovaCloud Engineering Guild",
          duration: "Atelier en ligne — 2h",
        },
      ],
    },
  },
  {
    id: "pub-7",
    company_id: "comp-mecaprod",
    publication_type: "in_person_training",
    title: "Atelier Pratique en Présentiel — Initiation Programmation Robot 6 Axes & Sécurité Cellule",
    short_description:
      "Manipulez réellement une cellule robotisée industrielle pendant une demi-journée encadrée par nos automaticiens à Nantes.",
    full_description:
      "Passez de la théorie des repères géométriques à la prise en main réelle du pupitre d'apprentissage (Teach Pendant), au réglage d'un préhenseur pneumatique et à la validation des barrières immatérielles.",
    location: "Nantes",
    domain_ids: ["dom-indu", "dom-auto"],
    target_study_levels: ["3e année", "4e année", "5e année"],
    target_specialties: ["Robotique", "Mécatronique", "Génie Mécanique", "Automatisme"],
    status: "published",
    deadline_date: "2027-01-08T18:00:00Z",
    created_at: "2026-11-25T13:20:00Z",
    activity_details: {
      activity_category: "in_person_training",
      sub_type: "Travaux pratiques & manipulation sur cellule réelle",
      target_audience: "Étudiants en 3e, 4e et 5e année (groupe limité à 12 participants)",
      event_date: "2027-01-14T14:00:00Z",
      duration: "4 heures (14h00 – 18h00)",
      venue_or_online_link: "Hall Robotique MécaProd, 44300 Nantes",
      is_online: false,
      seats_total: 12,
      seats_remaining: 4,
      participation_conditions: "Notions de cinématique ou d'automatisme industriel.",
      price_info: "Gratuit (pris en charge par MécaProd Campus)",
      registration_modalities: "Sélection sur courte motivation afin de constituer des binômes équilibrés.",
    },
  },
  {
    id: "pub-8",
    company_id: "comp-batistruct",
    publication_type: "offer",
    title: "Stage PFE — Conception Structure Mixte Bois-Béton Bas-Carbone & Synthèse BIM",
    short_description:
      "Participez au dimensionnement Eurocodes et à la maquette Revit d'un bâtiment industriel exemplaire RE2020 à Lille.",
    full_description:
      "Sous le mentorat d'une ingénieure structure cheffe de projet, vous étudierez les variantes bas-carbone d'une halle industrielle de 14 000 m² et coordonnerez la maquette numérique IFC.",
    location: "Lille",
    domain_ids: ["dom-bati", "dom-ener"],
    target_study_levels: ["5e année", "Master / Ingénieur"],
    target_specialties: ["Génie Civil", "Structures", "Bâtiment Durable", "BIM"],
    status: "published",
    deadline_date: "2027-02-20T23:59:00Z",
    created_at: "2026-11-23T09:00:00Z",
    offer_details: {
      opportunity_type: "pfe",
      missions: [
        "Réaliser les descentes de charges et le pré-dimensionnement mixte bois-béton selon les Eurocodes 2, 5 et 8",
        "Comparer le bilan carbone ACV des variantes structurelles",
        "Mettre à jour la maquette Autodesk Revit et participer aux réunions de synthèse BIM",
      ],
      experience_required: "Élève-ingénieur(e) 5e année Génie Civil / Bâtiment.",
      software_and_tools: ["Autodesk Revit", "Robot Structural Analysis", "AutoCAD", "Excel / VBA"],
      behavioral_skills: ["Rigueur de calcul", "Dialogue architecte / chantier", "Esprit critique"],
      mandatory_skills: ["Résistance des matériaux (RDM)", "Bases Eurocodes", "Lecture de plans d'exécution"],
      desirable_skills: ["Autodesk Revit", "Robot Structural Analysis"],
      post_hire_skills: ["Coordination OpenBIM IFC avancée", "Analyse ACV réglementaire RE2020"],
      recommended_trainings: [
        {
          title: "Workflow OpenBIM Revit <-> Calcul de Structure",
          provider: "BâtiStruct Studio",
          duration: "Webinaire — 2h",
        },
      ],
    },
  },
  {
    id: "pub-9",
    company_id: "comp-nexaembed",
    publication_type: "meetup",
    title: "Rencontre Professionnelle — Échange sans filtre avec 3 Ingénieurs Systèmes Embarqués",
    short_description:
      "Table ronde interactive (1h30) : du premier stage jusqu'au rôle d'architecte hardware/firmware, nos ingénieurs répondent à toutes vos questions.",
    full_description:
      "À quoi ressemble réellement une semaine en bureau d'études systèmes embarqués ? Quelles compétences font la différence sur un CV de jeune diplômé ? Échange ouvert en petit comité.",
    location: "Toulouse & En ligne",
    domain_ids: ["dom-elec", "dom-info"],
    target_study_levels: ["3e année", "4e année", "5e année", "Jeune diplômé"],
    target_specialties: ["Électronique", "Systèmes Embarqués", "Informatique"],
    status: "published",
    deadline_date: "2026-12-16T18:00:00Z",
    created_at: "2026-11-21T17:00:00Z",
    activity_details: {
      activity_category: "meetup",
      sub_type: "Échange avec des ingénieurs & responsables techniques",
      target_audience: "Étudiants toutes années & jeunes diplômés curieux des métiers de l'embarqué",
      event_date: "2026-12-18T18:00:00Z",
      duration: "1h30 (18h00 – 19h30)",
      venue_or_online_link: "Locaux NexaEmbed Blagnac + retransmission simultanée en ligne",
      is_online: true,
      seats_total: 45,
      seats_remaining: 14,
      participation_conditions: "Ouvert à tous sur inscription gratuite.",
      price_info: "Gratuit",
      registration_modalities: "Inscription directe sur TalentBridge (précisez vos questions éventuelles).",
    },
  },
  {
    id: "pub-10",
    company_id: "comp-novacloud",
    publication_type: "event",
    title: "Forum & Conférence — Digitalisation de la Supply Chain & Industrie Décarbonée 2027",
    short_description:
      "Présentations de projets industriels réels, démonstrations techniques et job-dating stages/premiers emplois avec nos équipes.",
    full_description:
      "Trois conférences techniques suivies d'un temps d'échange privilégié autour de nos problématiques de traçabilité logistique temps réel, optimisation d'entrepôts et ingénierie cloud.",
    location: "Paris",
    domain_ids: ["dom-logi", "dom-info", "dom-indu"],
    target_study_levels: ["3e année", "4e année", "5e année", "Jeune diplômé", "Professionnel"],
    target_specialties: ["Supply Chain", "Génie Industriel", "Informatique", "Data"],
    status: "published",
    deadline_date: "2027-01-22T18:00:00Z",
    created_at: "2026-11-19T10:00:00Z",
    activity_details: {
      activity_category: "event",
      sub_type: "Conférence projets industriels & forum stages",
      target_audience: "Étudiants 3e–5e année, jeunes diplômés et professionnels en reconversion",
      event_date: "2027-01-25T14:00:00Z",
      duration: "Après-midi (14h00 – 18h30)",
      venue_or_online_link: "Auditorium Châteaudun, 75009 Paris",
      is_online: false,
      seats_total: 120,
      seats_remaining: 42,
      participation_conditions: "Inscription nominative obligatoire.",
      price_info: "Gratuit",
      registration_modalities: "Confirmation immédiate avec badge d'accès numérique.",
    },
  },
];

export const INITIAL_APPLICATIONS: ApplicationRecord[] = [
  {
    id: "app-1",
    publication_id: "pub-1",
    candidate_id: "usr-cand-1",
    company_id: "comp-voltdrive",
    cover_message:
      "Bonjour, élève-ingénieure en 5e année à l'INSA Lyon, j'ai conçu une carte BMS 4S sous STM32/KiCad et réalisé un stage sur banc moteur 48V. Votre sujet PFE BMS 800V correspond exactement à mon projet professionnel.",
    cv_file_name: "CV_Amina_Benali_Ingenieure_2026.pdf",
    cv_storage_path: "demo/cv/CV_Amina_Benali_Ingenieure_2026.pdf",
    deliverable_url: "https://github.com/amina-benali-embedded/bms-4s-stm32",
    status: "in_review",
    company_feedback: "Profil très pertinent — dossier transmis au responsable Systèmes Batterie pour entretien.",
    created_at: "2026-12-02T17:15:00Z",
    updated_at: "2026-12-03T09:30:00Z",
  },
  {
    id: "app-2",
    publication_id: "pub-4",
    candidate_id: "usr-cand-1",
    company_id: "comp-mecaprod",
    cover_message:
      "Très intéressée par la robotique industrielle et l'automatisation de lignes d'assemblage après mon diplôme d'ingénieure électromécanicienne.",
    cv_file_name: "CV_Amina_Benali_Ingenieure_2026.pdf",
    cv_storage_path: "demo/cv/CV_Amina_Benali_Ingenieure_2026.pdf",
    status: "pending",
    created_at: "2026-12-01T19:00:00Z",
    updated_at: "2026-12-01T19:00:00Z",
  },
];

export const INITIAL_REGISTRATIONS: ActivityRegistrationRecord[] = [
  {
    id: "reg-1",
    publication_id: "pub-2",
    candidate_id: "usr-cand-1",
    company_id: "comp-voltdrive",
    motivation_note:
      "Étudiante à Lyon en génie électromécanique, je souhaite découvrir vos bancs d'essais HIL et échanger avec vos ingénieurs validation.",
    status: "approved",
    created_at: "2026-12-01T18:10:00Z",
    updated_at: "2026-12-02T10:00:00Z",
  },
  {
    id: "reg-2",
    publication_id: "pub-5",
    candidate_id: "usr-cand-1",
    company_id: "comp-heliogrid",
    motivation_note: "Souhaite approfondir le couplage stockage batterie stationnaire et Modbus TCP.",
    status: "pending",
    created_at: "2026-12-02T20:00:00Z",
    updated_at: "2026-12-02T20:00:00Z",
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif-1",
    user_id: "usr-cand-1",
    title: "Visite d'entreprise confirmée",
    message:
      "VoltDrive Mobility Systems a validé votre inscription à « Visite d'entreprise — Immersion au Laboratoire d'Essais Batterie ».",
    link_url: "/candidate/applications",
    is_read: false,
    created_at: "2026-12-02T10:00:00Z",
  },
  {
    id: "notif-2",
    user_id: "usr-cand-1",
    title: "Candidature en cours d'étude",
    message:
      "Votre candidature pour « Stage PFE — Développement Firmware BMS 800V » est en cours d'examen par l'équipe technique.",
    link_url: "/candidate/applications",
    is_read: false,
    created_at: "2026-12-03T09:30:00Z",
  },
  {
    id: "notif-3",
    user_id: "usr-comp-1",
    title: "Nouvelle candidature reçue",
    message: "Amina Benali (INSA Lyon — 5e année) a postulé à votre offre Stage PFE BMS 800V.",
    link_url: "/company/applications",
    is_read: false,
    created_at: "2026-12-02T17:15:00Z",
  },
];

export const INITIAL_REPORTS: ModerationReport[] = [
  {
    id: "rep-1",
    reporter_id: "usr-cand-2",
    reporter_name: "Lucas Moreau",
    publication_id: "pub-10",
    publication_title: "Forum & Conférence — Digitalisation de la Supply Chain 2027",
    company_name: "NovaCloud Digital Systems",
    reason: "Vérification d'horaire",
    details: "L'horaire de fin indiqué dans le texte complet diffère de 30 minutes avec le programme externe.",
    status: "open",
    created_at: "2026-12-02T11:00:00Z",
  },
];
