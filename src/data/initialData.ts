import { SiteData } from '../types/portfolio'
import { INITIAL_ADMIN_HASH, INITIAL_ADMIN_SALT } from '../utils/security'

export const INITIAL_SITE_DATA: SiteData = {
  profile: {
    name: 'Sarvananda Letchuman',
    firstName: 'Sarvananda',
    lastName: 'Letchuman',
    monogram: 'SL',
    heroBackdropWord: 'RESEARCHER',
    title: 'Natural Products · Drug Discovery · NanoBiotechnology',
    researcherType: 'Independent Researcher & Collaborators',
    tagline:
      'Translating plant alkaloids, seaweed bioactives, and engineered nanomaterials into next-generation therapeutic discoveries.',
    bio: 'I am an independent life-sciences researcher collaborating across academic laboratories and biotechnology organizations worldwide. My work bridges natural products chemistry, phytocompound activity, neuroprotective marine bioactives, and nanobiotechnology — turning underexplored botanical and coastal resources into peer-reviewed scientific insights.',
    location: 'India & Sri Lanka · Global Collaborations',
    email: 'contact@sarvanandalab.org',
    phone: '+94 / +91 (Available on request)',
    orcidId: '0000-0001-8904-9123',
    availabilityStatus: 'Open to Collaborations & Co-Authorship',
    portraitUrl: './images/hero-bio-core.jpg',
    portraitMode: 'framed',
    showReferencesPublicly: true,
    links: {
      linkedin: 'https://www.linkedin.com/in/sarvananda-letchuman-76560a17b/',
      orcid: 'https://orcid.org/0000-0001-8904-9123',
      googleScholar: 'https://scholar.google.com/citations?q=Sarvananda+Letchuman',
      researchGate: 'https://www.researchgate.net/profile/Sarvananda-Letchuman',
      email: 'mailto:contact@sarvanandalab.org',
    },
    fields: [
      {
        id: 'natural-products',
        index: '01',
        name: 'Natural Products',
        shortLabel: 'Natural Products',
        description:
          'Bio-prospection, DNA barcoding, and sustainable characterization of medicinal plants and renewable microbial polymers.',
        icon: 'leaf',
        tags: ['Bioactive Extracts', 'DNA Barcoding', 'Microbial Cellulose'],
      },
      {
        id: 'phytocompounds',
        index: '02',
        name: 'Phytocompounds & Activity',
        shortLabel: 'Phytocompounds',
        description:
          'Mechanistic activity profiling of alkaloids, polyphenols, and botanical leads targeting oxidative stress and inflammation.',
        icon: 'flask',
        tags: ['Plant Alkaloids', 'SAR Analysis', 'Bioactivity Screening'],
      },
      {
        id: 'drug-discovery',
        index: '03',
        name: 'Drug Discovery & Development',
        shortLabel: 'Drug Discovery',
        description:
          'Translational pathways uniting gut–brain signaling, metabolic disease modulation, and monoclonal antibody enhancement.',
        icon: 'microscope',
        tags: ['Neuroprotection', 'mAb Synergy', 'Gut–Microbiota Axis'],
      },
      {
        id: 'nanobiotechnology',
        index: '04',
        name: 'NanoBiotechnology',
        shortLabel: 'NanoBiotechnology',
        description:
          'Green biogenic nanoparticle synthesis and smart biopolymer carriers improving targeted delivery of natural molecules.',
        icon: 'atom',
        tags: ['Green Synthesis', 'Nanocarriers', 'Targeted Delivery'],
      },
      {
        id: 'seaweed',
        index: '05',
        name: 'Seaweed & Marine Bioactives',
        shortLabel: 'Seaweed Bioactives',
        description:
          'Coastal macroalgae polysaccharides and functional marine foods explored for neuroprotection in Parkinson’s and metabolic health.',
        icon: 'waves',
        tags: ['Macroalgae', 'Functional Foods', 'Neuroprotection'],
      },
    ],
  },

  classAnnouncement: {
    enabled: true,
    badge: 'Upcoming Live Class · Sample',
    title: 'Seaweed Bioactives & Green Nano-Synthesis Workshop',
    description:
      'Interactive online masterclass covering marine macroalgae extraction, phytocompound screening workflows, and scientific paper writing for students & early-career researchers.',
    dateTime: 'Date & Time — Edit inside Admin → Class Popup',
    venue: 'Live Online (Zoom / Google Meet)',
    seatsOrFee: 'Limited Seats · E-Certificate Provided',
    ctaLabel: 'Register / Enquire Now',
    ctaUrl: '#/contact',
    posterImage: './images/paper-seaweed-cover.jpg',
    showOncePerSession: true,
  },

  publications: [
    {
      id: 'pub-2025-2',
      title:
        'Seaweed as a functional food: Exploring bioactive compounds for neuroprotection and gut-brain health in Parkinson’s disease',
      authors: 'Kiruthiga C., Das M., Sahu R., Sarvananda L., Premarathna A.D.',
      journal: 'Next Research',
      year: 2025,
      volume: 'Article 100875',
      doi: '10.1016/j.nexres.2025.100875',
      url: 'https://doi.org/10.1016/j.nexres.2025.100875',
      fieldId: 'seaweed',
      type: 'Review',
      coverImage: './images/paper-seaweed-cover.jpg',
      abstract:
        'Evaluates marine macroalgae bioactives as functional neuroprotective interventions modulating oxidative stress and gut-brain signaling in Parkinson’s disease.',
      featured: true,
      citations: 11,
    },
    {
      id: 'pub-2025-1',
      title:
        'Alkaloids unveiled: A comprehensive analysis of novel therapeutic properties, mechanisms, and plant-based innovations',
      authors:
        'Sarvananda Letchuman, Madhuranga H.D.T., Madhurangi B.L.N.K., Premarathna A.D., Saravanan M.',
      journal: 'Intelligent Pharmacy',
      year: 2025,
      volume: '3(4), 268–276',
      doi: '10.1016/j.ipha.2024.09.007',
      url: 'https://doi.org/10.1016/j.ipha.2024.09.007',
      fieldId: 'phytocompounds',
      type: 'Review',
      abstract:
        'Dissects therapeutic mechanisms, translational bottlenecks, and emerging botanical sourcing pipelines for bioactive plant alkaloids.',
      featured: true,
      citations: 18,
    },
    {
      id: 'pub-2025-4',
      title:
        'Enhancing monoclonal antibodies with natural products: Mechanisms and applications',
      authors: 'Gunasekaran M., Sarvananda L., Premarathna A.D.',
      journal: 'Intelligent Pharmacy',
      year: 2025,
      volume: '3(1)',
      doi: '10.1016/j.ipha.2024.09.002',
      url: 'https://doi.org/10.1016/j.ipha.2024.09.002',
      fieldId: 'drug-discovery',
      type: 'Journal Article',
      abstract:
        'Explores synergistic co-administration and bio-conjugation of natural compounds to amplify monoclonal antibody efficacy.',
      featured: true,
      citations: 14,
    },
    {
      id: 'pub-2025-3',
      title:
        'Mechanisms and key mediators of gut microbiota and type 2 diabetes mellitus: A comprehensive overview',
      authors: 'Mendis B.I.L.M., Sarvananda L., Jayasinghe T.N., Rajapakse I.H., Dissanayake A.S.',
      journal: 'Medicine in Microecology',
      year: 2025,
      volume: '26, 100144',
      doi: '10.1016/j.medmic.2025.100144',
      url: 'https://doi.org/10.1016/j.medmic.2025.100144',
      fieldId: 'drug-discovery',
      type: 'Review',
      abstract:
        'Synthesizes microbial metabolites, inflammatory axes, and dietary modulators connecting gut dysbiosis with type 2 diabetes.',
      citations: 9,
    },
    {
      id: 'pub-2025-5',
      title:
        'Flowering and fruiting phenology of Solanum mauritianum – a potential invasive alien species in the upcountry wet zone of Sri Lanka',
      authors: 'Sarvananda L., Wickramarathne D.C.N.A., Kottawa-Arachchi J.D., Ariyarathna H.A.C.K.',
      journal: 'Silva Balcanica',
      year: 2025,
      volume: '26',
      doi: '10.3897/silvabalcanica.26.e145432',
      url: 'https://doi.org/10.3897/silvabalcanica.26.e145432',
      fieldId: 'natural-products',
      type: 'Journal Article',
      abstract:
        'Documents seasonal reproductive ecology of Solanum mauritianum to guide ecological and phytochemical resource mapping.',
      citations: 4,
    },
    {
      id: 'pub-2024-1',
      title:
        'Aquaporins: Multifunctional Players in Plant Growth, Development and Stress Responses',
      authors: 'Hewawitharanage H., Sarvananda L.',
      journal: 'Silva Balcanica',
      year: 2024,
      volume: '25(1), 73–86',
      doi: '10.3897/silvabalcanica.25.e117347',
      url: 'https://doi.org/10.3897/silvabalcanica.25.e117347',
      fieldId: 'natural-products',
      type: 'Journal Article',
      abstract:
        'Examines aquaporin water channel diversity and regulatory mechanisms mediating abiotic stress resilience in medicinal crops.',
      citations: 7,
    },
    {
      id: 'pub-2024-2',
      title: 'Microbial cellulose: An alternate source for plant cellulose',
      authors: 'Sarvananda L., Fernando P.R.M.K., Palihaderu P.A.D.S., Premarathna A.D.',
      journal: 'Silva Balcanica',
      year: 2024,
      volume: '25(2)',
      doi: '',
      url: 'https://orcid.org/0000-0001-8904-9123',
      fieldId: 'nanobiotechnology',
      type: 'Review',
      abstract:
        'Reviews biosynthetic bacterial cellulose scaffolds as sustainable biopolymer matrices for nanobiotechnology applications.',
      citations: 6,
    },
    {
      id: 'pub-2023-1',
      title:
        'Phytochemical-mediated green synthesis of biogenic nanoparticles for antimicrobial delivery (Sample)',
      authors: 'Sarvananda L., Collaborators',
      journal: 'Biotechnology Archive Sample',
      year: 2023,
      volume: '12(3), 114–129',
      doi: '',
      url: 'https://scholar.google.com/citations?q=Sarvananda+Letchuman',
      fieldId: 'nanobiotechnology',
      type: 'Journal Article',
      abstract:
        'Replaceable multi-year archive entry. Edit, delete, or attach a graphical abstract via the hidden Admin CMS.',
      citations: 12,
    },
    {
      id: 'pub-2022-1',
      title:
        'Molecular characterization and DNA barcoding of Justicia gendarussa using matK and COI gene markers',
      authors: 'Sarvananda L., & Research Collaborators',
      journal: 'European Journal of Pharmaceutical and Medical Research',
      year: 2022,
      volume: 'Archive Edition',
      doi: '',
      url: 'https://www.researchgate.net/profile/Sarvananda-Letchuman',
      fieldId: 'phytocompounds',
      type: 'Journal Article',
      abstract:
        'Molecular authentication of the alkaloid-rich medicinal herb Justicia gendarussa for quality-assured ethnopharmacological work.',
      citations: 15,
    },
  ],

  team: [
    {
      id: 'tm-1',
      name: 'Dr. Amal D. Premarathna',
      role: 'Senior Marine Biotech Collaborator',
      affiliation: 'International Marine Bioactives Network',
      bio: 'Co-author specializing in seaweed functional foods, algal polysaccharides, and neuroprotective natural formulations.',
      focusArea: 'Seaweed & Marine Bioactives',
      initials: 'AP',
      isCore: true,
      links: {
        googleScholar: 'https://scholar.google.com/scholar?q=Amal+Premarathna',
        researchGate: 'https://www.researchgate.net/search?q=Amal+Premarathna',
      },
    },
    {
      id: 'tm-2',
      name: 'H. D. T. Madhuranga',
      role: 'Phytochemistry Co-Author',
      affiliation: 'Collaborative Natural Products Group',
      bio: 'Focuses on systematic screening and therapeutic profiling of plant-based alkaloids and herbal lead molecules.',
      focusArea: 'Phytocompounds & Alkaloids',
      initials: 'HM',
      isCore: true,
      links: {
        googleScholar: 'https://scholar.google.com/scholar?q=Madhuranga+alkaloids',
      },
    },
    {
      id: 'tm-3',
      name: 'C. Kiruthiga',
      role: 'Neuroprotection Research Associate',
      affiliation: 'Drug Discovery & Gut–Brain Team',
      bio: 'Investigates marine bioactive peptides and seaweed-derived nutraceuticals targeting Parkinson’s disease pathways.',
      focusArea: 'Neuroprotection',
      initials: 'CK',
      links: {
        researchGate: 'https://www.researchgate.net/search?q=Kiruthiga+seaweed',
      },
    },
    {
      id: 'tm-4',
      name: 'B. I. L. M. Mendis',
      role: 'Molecular Biology Collaborator',
      affiliation: 'Metabolic & Microecology Studies',
      bio: 'Studies host–microbiota interactions and natural product mediators in type 2 diabetes mellitus.',
      focusArea: 'Gut Microecology',
      initials: 'BM',
      links: {
        googleScholar: 'https://scholar.google.com/scholar?q=Mendis+gut+microbiota',
      },
    },
    {
      id: 'tm-5',
      name: 'M. Gunasekaran',
      role: 'Biologics & Immunology Collaborator',
      affiliation: 'Translational Therapeutics Group',
      bio: 'Co-author exploring natural product synergy with monoclonal antibody therapeutics.',
      focusArea: 'Biologics & Drug Discovery',
      initials: 'MG',
      links: {
        linkedin: 'https://www.linkedin.com/',
      },
    },
    {
      id: 'tm-6',
      name: 'Upload Collaborator Photo Here',
      role: 'Open Team Slot (Sample)',
      affiliation: 'Editable via Hidden Admin CMS',
      bio: 'Upload a headshot for any collaborator directly in Admin → Team. Members without photos display sleek monogram tiles.',
      focusArea: 'NanoBiotechnology',
      initials: 'NT',
      links: {
        linkedin: 'https://www.linkedin.com/in/sarvananda-letchuman-76560a17b/',
      },
    },
  ],

  partners: [
    {
      id: 'pt-1',
      name: 'Alagappa University',
      type: 'University',
      location: 'Karaikudi, India',
      focus: 'Academic affiliation & collaborative research in biotechnology, marine biology, and natural product pharmacology.',
      since: 'Academic Partner',
      url: 'https://www.alagappauniversity.ac.in/',
      initials: 'AU',
    },
    {
      id: 'pt-2',
      name: 'University of Peradeniya',
      type: 'University',
      location: 'Peradeniya, Sri Lanka',
      focus: 'Collaborative molecular nutritional biochemistry, phytochemistry, and plant biodiversity research.',
      since: 'Research Network',
      url: 'https://www.pdn.ac.lk/',
      initials: 'UP',
    },
    {
      id: 'pt-3',
      name: 'Biozone Research Technologies',
      type: 'Biotech Company',
      location: 'Chennai, India',
      focus: 'Biotechnology research lab partnership supporting applied molecular workflows and bioactive screening.',
      since: 'Industry Lab',
      url: 'https://www.google.com/search?q=Biozone+Research+Technologies+Chennai',
      initials: 'BR',
    },
    {
      id: 'pt-4',
      name: 'Partner Biotech Company (Sample)',
      type: 'Research Lab',
      location: 'Global Remote Network',
      focus: 'Upload company logos in Admin → Companies & Labs to feature sponsors, CROs, or marine biotech startups.',
      since: '2025 – Present',
      url: 'https://orcid.org/0000-0001-8904-9123',
      initials: 'PB',
    },
  ],

  activities: [
    {
      id: 'act-1',
      title: 'Seaweed Bioactives & Parkinson’s Neuroprotection Review Published',
      date: '2025-10-14',
      category: 'Publication',
      summary:
        'Our collaborative review in Next Research explores coastal macroalgae compounds modulating gut-brain signaling and oxidative stress.',
      link: 'https://doi.org/10.1016/j.nexres.2025.100875',
      coverImage: './images/paper-seaweed-cover.jpg',
      pinned: true,
    },
    {
      id: 'act-2',
      title: 'Comprehensive Plant Alkaloids Analysis in Intelligent Pharmacy',
      date: '2025-07-02',
      category: 'Publication',
      summary:
        'Co-authored review analyzing novel therapeutic mechanisms and sustainable plant-based innovations across alkaloid drug discovery.',
      link: 'https://doi.org/10.1016/j.ipha.2024.09.007',
    },
    {
      id: 'act-3',
      title: 'Seeking Global Partners for Green Nanocarrier Trials',
      date: '2025-04-18',
      category: 'Collaboration',
      summary:
        'Opening new cross-border co-authorship and experimental tracks combining seaweed polysaccharides with targeted nanoparticle delivery.',
      link: '#contact',
    },
    {
      id: 'act-4',
      title: 'Gut Microbiota & Type 2 Diabetes Review Released',
      date: '2025-02-09',
      category: 'Milestone',
      summary:
        'Published an open-access synthesis connecting microbial signaling metabolites with metabolic disease therapeutics.',
      link: 'https://doi.org/10.1016/j.medmic.2025.100144',
    },
  ],

  education: [
    {
      id: 'edu-1',
      degree: 'Doctor of Philosophy / Advanced Biotechnology Research (Editable)',
      institution: 'Alagappa University',
      location: 'Karaikudi, India',
      period: 'Update Years in Admin',
      details:
        'Natural products, phytocompounds, drug discovery, and bioactive compound characterization.',
    },
    {
      id: 'edu-2',
      degree: 'Master of Science in Biotechnology / Molecular Life Sciences (Sample)',
      institution: 'University of Peradeniya / Partner Institution',
      location: 'Sri Lanka / India',
      period: 'Update Years in Admin',
      details:
        'Molecular nutritional biochemistry, extraction protocols, and pharmacological screening.',
    },
    {
      id: 'edu-3',
      degree: 'Bachelor of Science in Life Sciences (Sample)',
      institution: 'Edit Institution in Admin',
      location: 'Sri Lanka',
      period: 'Update Years in Admin',
      details: 'Botany, biochemistry, genetics, and microbiology foundations.',
    },
  ],

  experience: [
    {
      id: 'exp-1',
      role: 'Independent Researcher & Lead Collaborator',
      organization: 'Global Research Collective',
      location: 'India & Sri Lanka (Remote)',
      period: 'Present',
      current: true,
      summary:
        'Driving multi-institutional reviews, original research manuscripts, and bioactives discovery pipelines across natural products and nanobiotechnology.',
      highlights: [
        'Co-authored 5+ peer-reviewed indexed papers in 2025 across Elsevier & Pensoft journals.',
        'Coordinates distributed teams across Sri Lanka, India, and international marine labs.',
        'Available for scientific advisory, collaborative R&D, and invited reviews.',
      ],
    },
    {
      id: 'exp-2',
      role: 'Research Associate / Affiliate (Sample)',
      organization: 'Molecular Nutritional Biochemistry Lab · University of Peradeniya',
      location: 'Peradeniya, Sri Lanka',
      period: 'Update Dates in Admin',
      summary:
        'Phytochemical extraction, molecular DNA barcoding of medicinal plants, and collaborative nutritional biochemistry manuscripts.',
      highlights: [
        'DNA barcoding using matK and COI markers on alkaloid-rich medicinal herbs.',
      ],
    },
    {
      id: 'exp-3',
      role: 'Biotechnology Research Collaborator (Sample)',
      organization: 'Biozone Research Technologies',
      location: 'Chennai, India',
      period: 'Update Dates in Admin',
      summary:
        'Molecular biology workflows, antimicrobial bioassays, and applied lab documentation.',
      highlights: ['Antioxidant and antimicrobial natural product screening.'],
    },
  ],

  references: [
    {
      id: 'ref-1',
      name: 'Academic Supervisor Name (Sample)',
      title: 'Professor & Head of Department',
      affiliation: 'Alagappa University, India',
      relationship: 'Research Mentor / Academic Referee',
      email: 'supervisor@example-university.edu',
      phone: 'Available on request',
      profileUrl: 'https://www.alagappauniversity.ac.in/',
    },
    {
      id: 'ref-2',
      name: 'Senior Collaborator Name (Sample)',
      title: 'Principal Investigator — Natural Products',
      affiliation: 'University of Peradeniya, Sri Lanka',
      relationship: 'Co-Author & Institutional Referee',
      email: 'collaborator@example-university.edu',
      phone: 'Available on request',
      profileUrl: 'https://www.pdn.ac.lk/',
    },
    {
      id: 'ref-3',
      name: 'Industry Biotech Director (Sample)',
      title: 'Head of R&D Collaborations',
      affiliation: 'Partner Biotech Organization',
      relationship: 'Industry Reference',
      email: 'director@example-biotech.com',
      phone: 'Available on request',
    },
  ],

  subscribers: [
    {
      id: 'sub-1',
      email: 'seaweed.digest@example.org',
      name: 'Dr. Kavitha R. (Sample)',
      topics: ['Publications', 'Seaweed Bioactives'],
      subscribedAt: '2026-11-18',
    },
    {
      id: 'sub-2',
      email: 'nanobio.network@example.com',
      name: 'BioLab Weekly (Sample)',
      topics: ['Publications', 'NanoBiotechnology', 'Collaborations'],
      subscribedAt: '2026-12-09',
    },
  ],

  messages: [
    {
      id: 'msg-1',
      name: 'Dr. Elena Martin (Sample Inquiry)',
      email: 'elena.martin@example-institute.eu',
      organization: 'Coastal Therapeutics Institute',
      subject: 'Joint study on seaweed polysaccharide nanocarriers',
      message:
        'Hello Sarvananda — we read your 2025 Next Research review on seaweed bioactives and would love to explore a collaborative pilot study.',
      createdAt: '2026-12-19',
      read: false,
    },
  ],

  adminAuth: {
    salt: INITIAL_ADMIN_SALT,
    hash: INITIAL_ADMIN_HASH,
    updatedAt: new Date().toISOString().split('T')[0],
    isDefault: true,
  },
  lastUpdated: new Date().toISOString().split('T')[0],
}
