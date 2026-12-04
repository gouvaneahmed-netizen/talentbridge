-- ============================================================================
-- TalentBridge — Realistic French Industrial & Academic Seed Data (supabase/seed.sql)
-- Run AFTER 001_talentbridge_schema.sql and 002_storage_rls.sql in Supabase SQL Editor
-- ============================================================================

do $$
declare
  d_auto uuid;
  d_elec uuid;
  d_ener uuid;
  d_indu uuid;
  d_info uuid;
  d_logi uuid;
  d_bati uuid;

  c_voltdrive uuid := '11111111-1111-4111-8111-111111111101';
  c_embedsys  uuid := '11111111-1111-4111-8111-111111111102';
  c_heliogrid uuid := '11111111-1111-4111-8111-111111111103';
  c_mecaprod  uuid := '11111111-1111-4111-8111-111111111104';
  c_novacloud uuid := '11111111-1111-4111-8111-111111111105';
  c_batistruc uuid := '11111111-1111-4111-8111-111111111106';

  p_pub1 uuid := '22222222-2222-4222-8222-222222222201';
  p_pub2 uuid := '22222222-2222-4222-8222-222222222202';
  p_pub3 uuid := '22222222-2222-4222-8222-222222222203';
  p_pub4 uuid := '22222222-2222-4222-8222-222222222204';
  p_pub5 uuid := '22222222-2222-4222-8222-222222222205';
  p_pub6 uuid := '22222222-2222-4222-8222-222222222206';
begin
  select id into d_auto from public.domains where slug = 'automobile';
  select id into d_elec from public.domains where slug = 'electronique-embarque';
  select id into d_ener from public.domains where slug = 'energie';
  select id into d_indu from public.domains where slug = 'industrie-production';
  select id into d_info from public.domains where slug = 'informatique-numerique';
  select id into d_logi from public.domains where slug = 'logistique-supply-chain';
  select id into d_bati from public.domains where slug = 'batiment-construction';

  -- Insert Verified Showcase Companies
  insert into public.companies (
    id, name, slug, tagline, description, sector, city, address, contact_email, website_url,
    products_services, core_activities, technologies_used, job_roles_present,
    technical_challenges, innovation_needs, industrial_problems, recruitment_difficulties, sought_market_skills,
    verification_status, verified_at
  ) values
  (
    c_voltdrive,
    'VoltDrive Mobility Systems',
    'voltdrive-mobility',
    'Ingénierie des groupes motopropulseurs électriques et gestion thermique batterie.',
    'VoltDrive conçoit des calculateurs de gestion batterie (BMS) et des onduleurs haute efficacité pour la nouvelle génération de véhicules électriques européens.',
    'Industrie Automobile & Électromobilité',
    'Lyon',
    'Parc Technologique Gerland, 69007 Lyon',
    'campus@voltdrive-mobility.fr',
    'https://voltdrive-mobility.example.com',
    array['Systèmes BMS 800V', 'Onduleurs SiC', 'Bancs d''essais HIL'],
    array['Conception électronique de puissance', 'Validation HIL/SIL', 'Industrialisation série'],
    array['C/C++ Embarqué', 'AUTOSAR', 'MATLAB/Simulink', 'CAN-FD', 'Altium Designer'],
    array['Ingénieur Systèmes Embarqués', 'Ingénieur Essais HIL', 'Architecte Électronique de Puissance', 'Chef de Projet Industrialisation'],
    'Réduction des pertes de commutation sur onduleurs carbure de silicium (SiC) et estimation précise de l''état de santé (SoH) batterie en conditions extrêmes.',
    'Prototypage rapide de jumeaux numériques thermiques temps réel embarquables sur microcontrôleur automobile.',
    'Cadences de test en fin de ligne d''assemblage et traçabilité unitaire des modules cellules.',
    'Pénurie de profils juniors maîtrisant à la fois l''électronique de puissance et le code C embarqué normé ISO 26262.',
    array['C Embarqué', 'MATLAB/Simulink', 'Bus CAN', 'Électronique de puissance', 'ISO 26262'],
    'verified',
    now()
  ),
  (
    c_embedsys,
    'NexaEmbed Technologies',
    'nexaembed-technologies',
    'Cartes électroniques critiques, IoT industriel et capteurs intelligents embarqués.',
    'Partenaire technologique des équipementiers industriels et ferroviaires, NexaEmbed développe des systèmes embarqués basse consommation et temps réel.',
    'Électronique & Systèmes Embarqués',
    'Toulouse',
    '14 Avenue de l''Aéropôle, 31700 Blagnac',
    'talents@nexaembed.fr',
    'https://nexaembed.example.com',
    array['Passerelles IoT LoRaWAN/5G', 'Cartes STM32 & FPGA', 'Capteurs vibratoires'],
    array['Routage PCB multicouches', 'Développement FreeRTOS / Zephyr', 'Qualification CEM'],
    array['STM32', 'Zephyr RTOS', 'VHDL/Verilog', 'KiCad', 'Python TestBench', 'MQTT'],
    array['Concepteur Hardware PCB', 'Développeur Firmware RTOS', 'Ingénieur Test & Qualification CEM'],
    'Conception d''architectures ultra-basse consommation capables de tenir 8 ans sur pile industrielle avec chiffrement matériel.',
    'Mise à jour firmware sécurisée (OTA) résiliente aux coupures réseau en milieu industriel dense.',
    'Gestion de l''obsolescence composants et qualification multi-sources des microcontrôleurs.',
    'Difficulté à recruter des jeunes diplômés à l''aise avec l''instrumentation laboratoire (oscilloscope, analyseur logique) et le débogage bas niveau.',
    array['STM32', 'FreeRTOS', 'I2C/SPI/UART', 'Lecture de schémas PCB', 'C/C++'],
    'verified',
    now()
  ),
  (
    c_heliogrid,
    'HelioGrid Énergie',
    'heliogrid-energie',
    'Micro-réseaux intelligents, stockage stationnaire et centrales photovoltaïques hybrides.',
    'HelioGrid déploie et supervise des infrastructures de production solaire et de stockage d''énergie pour sites industriels électro-intensifs.',
    'Énergie & Smart Grids',
    'Grenoble',
    'Presqu''île Scientifique, 38000 Grenoble',
    'recrutement@heliogrid.fr',
    'https://heliogrid.example.com',
    array['Centrales PV industrielles', 'Conteneurs de stockage BESS', 'EMS de pilotage énergétique'],
    array['Études électrotechniques HTA/BT', 'Supervision SCADA', 'Mise en service sur site'],
    array['SCADA', 'Modbus TCP', 'IEC 61850', 'AutoCAD Electrical', 'Python', 'PVsyst'],
    array['Ingénieur Études Électriques', 'Automaticien Smart Grid', 'Chargé d''Affaires Énergie'],
    'Équilibrage sous la seconde des micro-réseaux industriels lors de l''îlotage et intégration des bornes de recharge poids lourds.',
    'Optimisation déterministe du délestage industriel selon la tarification horosaisonnière.',
    'Raccordement HTA sur sites industriels anciens en maintien d''exploitation continue.',
    'Besoin fort d''étudiants PFE maîtrisant les normes électriques HTA/BT et les protocoles industriels Modbus/IEC 61850.',
    array['Électrotechnique HTA/BT', 'PVsyst', 'Modbus TCP', 'SCADA', 'Schémas électriques'],
    'verified',
    now()
  ),
  (
    c_mecaprod,
    'MécaProd Robotique 4.0',
    'mecaprod-robotique',
    'Cellules robotisées clés en main, vision industrielle et lignes d''assemblage automatisées.',
    'Intégrateur français de référence pour la modernisation d''usines manufacturières, la robotique collaborative et la logistique interne automatisée.',
    'Industrie, Robotique & Supply Chain',
    'Nantes',
    'Pôle Jules Verne, 44300 Nantes',
    'carrieres@mecaprod40.fr',
    'https://mecaprod40.example.com',
    array['Îlots robotisés 6 axes', 'Systèmes de contrôle vision', 'Convoyeurs intelligents AGV'],
    array['Conception mécanique CAO', 'Programmation automates & robots', 'Mise au point atelier'],
    array['Siemens TIA Portal', 'SolidWorks', 'Fanuc / KUKA', 'OPC-UA', 'Lean Six Sigma'],
    array['Ingénieur Automaticien', 'Concepteur Mécanique SolidWorks', 'Ingénieur Méthodes & Lean', 'Chef de Chantier Robotique'],
    'Synchronisation haute cadence entre robots polyarticulés et contrôle qualité optique zéro défaut.',
    'Standardisation modulaire des cellules d''assemblage reconfigurables en moins de 15 minutes (SMED).',
    'Intégration mécanique dans des ateliers contraints sans arrêt prolongé des lignes existantes.',
    'Recherche d''étudiants de 4e et 5e année capables de passer de la CAO SolidWorks à la mise en service automate réelle.',
    array['TIA Portal', 'SolidWorks', 'Grafcet / IEC 61131-3', 'Robotique industrielle', 'Lean Manufacturing'],
    'verified',
    now()
  ),
  (
    c_novacloud,
    'NovaCloud Digital Systems',
    'novacloud-digital',
    'Plateformes logicielles souveraines, cybersécurité industrielle et ingénierie cloud.',
    'NovaCloud accompagne les grands comptes industriels et logistiques dans la conception d''applications critiques, portails métiers et architectures cloud sécurisées.',
    'Informatique & Technologies Numériques',
    'Paris',
    '58 Rue de Châteaudun, 75009 Paris',
    'stages@novacloud.fr',
    'https://novacloud.example.com',
    array['Portails SaaS B2B', 'Plateformes Data & APIs', 'Audit Cybersécurité'],
    array['Ingénierie Full-Stack TypeScript/Python', 'Architecture Cloud & DevSecOps', 'Observabilité'],
    array['Next.js', 'TypeScript', 'PostgreSQL', 'Python', 'Docker', 'Kubernetes', 'OpenTelemetry'],
    array['Ingénieur Full-Stack', 'Ingénieur DevSecOps', 'Architecte Données', 'Product Engineer'],
    'Haute disponibilité multi-régions et isolation stricte des données multi-locataires (RLS) à très faible latence.',
    'Outils de diagnostic temps réel pour flottes d''équipements connectés.',
    'Migration progressive de systèmes ERP historiques sans interruption des opérations logistiques.',
    'Identifier des profils juniors rigoureux sur la modélisation SQL relationnelle, la sécurité applicative et les tests automatisés.',
    array['TypeScript', 'React / Next.js', 'PostgreSQL', 'API REST', 'Docker', 'Git'],
    'verified',
    now()
  ),
  (
    c_batistruc,
    'BâtiStruct Ingénierie & BIM',
    'batistruct-ingenierie',
    'Bureau d''études structures bas-carbone, jumeaux BIM et ouvrages industriels.',
    'BâtiStruct conçoit des bâtiments industriels nouvelle génération, ouvrages de génie civil et réhabilitations énergétiques complexes.',
    'Bâtiment & Génie Civil',
    'Lille',
    'EuraTechnologies, 59000 Lille',
    'rh@batistruct.fr',
    'https://batistruct.example.com',
    array['Études béton/métal/bois', 'Synthèse BIM 3D/4D', 'Maîtrise d''œuvre d''exécution'],
    array['Calcul de structures Eurocodes', 'Modélisation Revit BIM', 'Suivi de chantier'],
    array['Autodesk Revit', 'Robot Structural Analysis', 'AutoCAD', 'IFC / OpenBIM', 'RE2020'],
    array['Ingénieur Structure', 'BIM Modeleur / Coordinateur', 'Conducteur de Travaux'],
    'Optimisation structurelle mixte bois-béton bas-carbone conforme aux seuils RE2020 2028.',
    'Continuité numérique BIM de la phase conception jusqu''à la maintenance d''exploitation.',
    'Coordination multi-lots en milieu urbain dense et maîtrise des délais d''approvisionnement chantier.',
    'Manque de jeunes ingénieurs maîtrisant simultanément les Eurocodes et la coordination BIM sous Revit.',
    array['Revit BIM', 'Eurocodes', 'Robot Structural Analysis', 'AutoCAD', 'Conduite de chantier'],
    'verified',
    now()
  )
  on conflict (id) do nothing;

  -- Link Companies to Domains
  insert into public.company_domains (company_id, domain_id) values
    (c_voltdrive, d_auto), (c_voltdrive, d_elec), (c_voltdrive, d_ener),
    (c_embedsys, d_elec), (c_embedsys, d_indu), (c_embedsys, d_info),
    (c_heliogrid, d_ener), (c_heliogrid, d_elec),
    (c_mecaprod, d_indu), (c_mecaprod, d_auto), (c_mecaprod, d_logi),
    (c_novacloud, d_info), (c_novacloud, d_logi),
    (c_batistruc, d_bati), (c_batistruc, d_ener)
  on conflict do nothing;

  -- Seed Publications across Offers, Trainings, Visits & Mini-Projects
  insert into public.publications (
    id, company_id, publication_type, title, short_description, full_description, location,
    target_study_levels, target_specialties, status, deadline_date
  ) values
  (
    p_pub1, c_voltdrive, 'offer',
    'Stage PFE — Développement Firmware BMS 800V & Validation HIL',
    'Intégrez notre équipe Systèmes Batterie à Lyon pour concevoir et valider des algorithmes d''équilibrage cellule sur cible embarquée.',
    'Au sein du pôle Électromobilité de VoltDrive, vous participerez au développement en C embarqué des modules de diagnostic BMS et à leur validation sur banc Hardware-in-the-Loop.',
    'Lyon (Hybride)',
    array['5e année', 'Master / Ingénieur', 'Jeune diplômé'],
    array['Génie Électrique', 'Systèmes Embarqués', 'Mécatronique'],
    'published',
    now() + interval '45 days'
  ),
  (
    p_pub2, c_voltdrive, 'company_visit',
    'Visite d''usine & Laboratoire d''Essais Batterie Haute Tension',
    'Journée d''immersion dédiée aux étudiants ingénieurs : découverte des bancs climatiques, chambres CEM et ligne pilote onduleurs SiC.',
    'Nos ingénieurs essais et responsables industrialisation vous ouvrent les portes du centre technique de Lyon Gerland pour comprendre concrètement la validation d''un pack batterie série.',
    'Lyon — Centre Technique Gerland',
    array['3e année', '4e année', '5e année'],
    array['Génie Électromécanique', 'Électronique', 'Automobile', 'Énergie'],
    'published',
    now() + interval '20 days'
  ),
  (
    p_pub3, c_embedsys, 'mini_project',
    'Mini-Projet Débutant — Driver Capteur Température I2C & Télémesure UART sur STM32',
    'Relevez ce défi technique concret proposé par nos ingénieurs firmware pour démontrer votre rigueur en C embarqué et enrichir votre portfolio.',
    'Conception modulaire d''un driver I2C non-bloquant avec filtrage glissant et trame de diagnostic CRC8 documentée.',
    'En ligne / À distance',
    array['3e année', '4e année', '5e année', 'Jeune diplômé'],
    array['Électronique', 'Systèmes Embarqués', 'Informatique Industrielle'],
    'published',
    now() + interval '30 days'
  ),
  (
    p_pub4, c_heliogrid, 'online_training',
    'Formation Technique — Architecture d''un Micro-Réseau Solaire + Stockage Industriel',
    'Atelier intensif en ligne animé par le bureau d''études HelioGrid : dimensionnement HTA/BT, couplage BESS et communication Modbus TCP.',
    'Apprenez à lire un schéma unifilaire industriel et à paramétrer une boucle de régulation énergétique réelle à partir d''études de cas terrain.',
    'En ligne (Visioconférence interactive)',
    array['3e année', '4e année', '5e année', 'Jeune diplômé'],
    array['Génie Électrique', 'Énergies Renouvelables', 'Électrotechnique'],
    'published',
    now() + interval '15 days'
  ),
  (
    p_pub5, c_mecaprod, 'offer',
    'Premier Emploi — Ingénieur Automaticien & Cellules Robotisées Junior (H/F)',
    'Participez à la programmation TIA Portal, à l''intégration de robots 6 axes et à la mise en service chez nos clients industriels.',
    'Accompagné par un référent technique senior durant vos 6 premiers mois, vous interviendrez de l''analyse fonctionnelle jusqu''aux essais de réception atelier.',
    'Nantes',
    array['5e année', 'Jeune diplômé'],
    array['Automatisme', 'Robotique', 'Génie Industriel', 'Électromécanique'],
    'published',
    now() + interval '60 days'
  ),
  (
    p_pub6, c_novacloud, 'offer',
    'Stage 4e/5e année — Ingénieur Full-Stack TypeScript & PostgreSQL',
    'Concevez des tableaux de bord temps réel pour la traçabilité logistique et l''observabilité d''équipements industriels.',
    'Vous rejoindrez une squad produit à taille humaine pratiquant la revue de code bienveillante, le design relationnel PostgreSQL strict et les tests E2E.',
    'Paris (Télétravail partiel)',
    array['4e année', '5e année', 'Master / Ingénieur'],
    array['Informatique', 'Génie Logiciel', 'Systèmes d''Information'],
    'published',
    now() + interval '40 days'
  )
  on conflict (id) do nothing;

  insert into public.publication_domains (publication_id, domain_id) values
    (p_pub1, d_auto), (p_pub1, d_elec),
    (p_pub2, d_auto), (p_pub2, d_ener), (p_pub2, d_indu),
    (p_pub3, d_elec), (p_pub3, d_auto),
    (p_pub4, d_ener), (p_pub4, d_elec),
    (p_pub5, d_indu), (p_pub5, d_auto), (p_pub5, d_logi),
    (p_pub6, d_info), (p_pub6, d_logi)
  on conflict do nothing;

  insert into public.job_offers (
    publication_id, opportunity_type, missions, experience_required, software_and_tools, behavioral_skills,
    mandatory_skills, desirable_skills, post_hire_skills, recommended_trainings
  ) values
  (
    p_pub1, 'pfe',
    array[
      'Développer des modules C embarqué pour le suivi tension/température des cellules Li-Ion',
      'Automatiser des scénarios de défauts sur banc HIL',
      'Rédiger les rapports de validation selon les exigences qualité automobile'
    ],
    'Stage de fin d''études (6 mois) — Projets académiques embarqués appréciés',
    array['C Embarqué', 'Git', 'CANalyzer', 'MATLAB/Simulink'],
    array['Rigueur analytique', 'Esprit d''équipe', 'Curiosité technique'],
    array['Langage C', 'Microcontrôleurs 32 bits', 'Bases électronique'],
    array['Protocole CAN / CAN-FD', 'Modélisation Simulink'],
    array['Norme ISO 26262', 'Architecture AUTOSAR', 'Bancs HIL Vector'],
    '[{"title": "Initiation aux bus CAN & architectures embarquées véhicules", "provider": "VoltDrive Academy", "duration": "4h"}]'::jsonb
  ),
  (
    p_pub5, 'premier_emploi',
    array[
      'Programmer des automates Siemens S7-1500 sous TIA Portal',
      'Configurer les échanges OPC-UA avec la supervision usine',
      'Participer aux mises en route sur sites industriels'
    ],
    '0 à 2 ans (Jeunes diplômés bienvenus avec alternance ou stage significatif)',
    array['Siemens TIA Portal', 'SolidWorks Viewer', 'OPC-UA', 'HMI WinCC'],
    array['Sens pratique terrain', 'Communication client', 'Autonomie progressive'],
    array['Logique séquentielle / Grafcet', 'Lecture de schémas électriques', 'Bases TIA Portal'],
    array['Notions de robotique Fanuc ou KUKA', 'Réseaux Profinet'],
    array['Certification sécurité machines ISO 13849', 'Calibration vision industrielle'],
    '[{"title": "Atelier Pratique TIA Portal & Sécurité Cellules Robotisées", "provider": "MécaProd Campus", "duration": "1 jour"}]'::jsonb
  ),
  (
    p_pub6, 'stage',
    array[
      'Concevoir des composants React/Next.js accessibles et performants',
      'Modéliser des schémas PostgreSQL normalisés avec politiques RLS',
      'Écrire des tests d''intégration fiables'
    ],
    'Étudiant en 4e ou 5e année d''école d''ingénieurs ou Master Informatique',
    array['Next.js', 'TypeScript', 'PostgreSQL', 'Tailwind CSS', 'Git'],
    array['Clarté d''écriture', 'Goût du produit bien fini', 'Collaboration'],
    array['TypeScript / JavaScript moderne', 'React', 'SQL relationnel'],
    array['Next.js App Router', 'Tailwind CSS'],
    array['Optimisation PostgreSQL avancée', 'OpenTelemetry & CI/CD industrielle'],
    '[{"title": "Architecture Relationnelle & Sécurité RLS PostgreSQL", "provider": "NovaCloud Engineering", "duration": "3h"}]'::jsonb
  )
  on conflict (publication_id) do nothing;

  insert into public.student_activities (
    publication_id, activity_category, sub_type, target_audience, event_date, duration,
    venue_or_online_link, is_online, seats_total, seats_remaining, participation_conditions, price_info, registration_modalities
  ) values
  (
    p_pub2, 'company_visit', 'Visite de laboratoire & chaîne pilote',
    'Étudiants 3e, 4e et 5e année en génie électrique, électromécanique ou automobile',
    now() + interval '24 days', 'Demi-journée (13h30 – 17h30)',
    'Centre Technique VoltDrive, 69007 Lyon (EPI fournis sur place)', false,
    25, 9, 'Carte d''étudiant en cours de validité et chaussures fermées.', 'Gratuit',
    'Demande d''inscription via TalentBridge soumise à validation par l''équipe Campus.'
  ),
  (
    p_pub4, 'online_training', 'Webinaire technique & étude de cas',
    'Étudiants ingénieurs & jeunes diplômés intéressés par la transition énergétique',
    now() + interval '16 days', '2h30 (17h00 – 19h30)',
    'Lien visioconférence transmis après confirmation d''inscription', true,
    80, 34, 'Notions de base en électrotechnique triphasée.', 'Gratuit',
    'Inscription directe en 1 clic — support PDF et cas pratique fournis.'
  )
  on conflict (publication_id) do nothing;

  insert into public.mini_projects (
    publication_id, linked_offer_id, company_id, title, description, objectives,
    required_skills, instructions, expected_deliverables, deadline
  ) values
  (
    p_pub3, p_pub1, c_embedsys,
    'Driver Capteur Température I2C & Télémesure UART sur STM32',
    'Projet pratique conçu pour permettre aux étudiants sans longue expérience en entreprise de prouver leur qualité de structuration de code C embarqué.',
    array[
      'Structurer un driver matériel découplé (.h / .c) testable sur simulateur ou carte Nucleo',
      'Implémenter une gestion d''erreurs bus I2C propre (timeout, NACK)',
      'Formater une trame de télémesure série vérifiable par CRC8'
    ],
    array['Langage C', 'Protocole I2C', 'UART', 'Git'],
    'Écrire un module C portable (sans dépendance bloquante HAL infinie), documenter le diagramme d''états et fournir un court jeu de tests unitaires sur PC.',
    array['Dépôt Git propre avec README explicatif', 'Code source C (.c/.h) commenté', 'Capture ou log d''exécution des tests'],
    now() + interval '30 days'
  )
  on conflict (publication_id) do nothing;
end;
$$;
