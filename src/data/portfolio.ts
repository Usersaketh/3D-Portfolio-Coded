/**
 * ============================================================================
 * SINGLE SOURCE OF TRUTH — PORTFOLIO DATA
 * ============================================================================
 * Update ANY section in this single file (personal details, experience,
 * education, projects, skills, achievements, resume documents, contact links,
 * companion quotes, or shelf books) and every 3D device & HUD across the
 * entire workspace updates automatically.
 * ============================================================================
 */

export interface ProjectItem {
  id: string;
  name: string;
  shortSubtitle: string;
  tagline: string;
  duration: string;
  category: 'AI & Agents' | 'Full-Stack' | 'Data & Systems';
  accent: string;
  thumbnail: string;
  description: string;
  problem: string;
  features: string[];
  highlights: string[];
  tech: string[];
  github: string;
  demo: string;
}

export interface AchievementNote {
  id: string;
  title: string;
  subtitle: string;
  year: string;
  category: 'Hackathon' | 'Security & Research' | 'Certification' | 'Publication' | 'Product';
  description: string;
  noteColor: string;
  inkColor: string;
  tiltDeg: number;
}

export interface SkillGroup {
  id: string;
  title: string;
  page: 'left' | 'right';
  items: string[];
}

export interface SocialLink {
  id: 'email' | 'linkedin' | 'github' | 'portfolio';
  name: string;
  handle: string;
  url: string;
  detail: string;
  actionLabel: string;
  accent: string;
}

export interface DocumentItem {
  id: string;
  title: string;
  label: string;
  kind: 'Resume PDF' | 'Certification' | 'Publication' | 'Recognition' | 'Award';
  updated: string;
  pages: number;
  size: string;
  summary: string;
}

export interface JourneyMilestone {
  period: string;
  title: string;
  place: string;
  detail: string;
}

export interface CompanionMessage {
  greeting: string;
  fact: string;
}

export interface DeviceSpecInfo {
  id: 'monitor' | 'laptop' | 'tablet' | 'phone';
  name: string;
  role: string;
  os: string;
  display: string;
  specs: string;
  highlights: string[];
}

export interface PhotoFrameConfig {
  imageUrl: string;
  title: string;
  subtitle: string;
  caption: string;
}

export interface WallPosterItem {
  id: string;
  title: string;
  subtitle: string;
  quote: string;
  tag: string;
  imageUrl?: string;
  orientation: 'portrait' | 'landscape';
  palette: {
    bg: string;
    accent: string;
    ink: string;
    muted: string;
  };
  defaultLikes: number;
}

export interface ShelfBookItem {
  id: string;
  title: string;
  subtitle: string;
  author: string;
  genre: 'Fantasy' | 'Manga' | 'Reference' | 'Self-Help' | 'Psychology';
  coverImageUrl: string;
  displayMode: 'upright' | 'showcase';
  heightCm: number;
  thicknessCm: number;
  depthCm: number;
  spineBg: string;
  coverBg: string;
  accent: string;
  ink: string;
  badgeKind: 'eye' | 'orbit' | 'comic' | 'grid' | 'leaf' | 'bolt' | 'waves' | 'prism';
  spineStyle: 'classic' | 'band' | 'boxed' | 'bordered';
}

export const PORTFOLIO_DATA = {
  loadingScreen: {
    headline: 'DUSSA PRANAY SAKETH',
    subtitle: 'LOADING EXPERIENCE...',
  },
  header: {
    eyebrow: 'INTERACTIVE 3D DEVELOPER WORKSPACE',
    availability: 'Open to Software & AI Engineering Roles',
    hint: 'Click any device, sticky note, wall poster, or accessory to inspect',
  },
  hoverLabels: {
    monitor: 'Monitor — About Me',
    laptop: 'Laptop — Projects',
    tablet: 'Tablet — Resume & files',
    phone: 'Mobile — Contact',
    notebook: 'Notebook — Skills',
    board: 'Wall Board — Achievements',
    posterGallery: 'Wall Posters — My Favourites',
    shelf: 'Wall Shelf — Books & Calendar',
    cpu: 'PC Tower — System Specs',
    lamp: 'Desk Lamp — Light / Dark',
    headphones: 'Headphones — Sound on/off',
    mug: 'Coffee Mug — Take a Sip',
    companion: 'Grogu — Desk Buddy',
    photoFrame: 'Photo Frame — Memory',
    cactus: 'Cactus — Mindset',
    bin: 'Trash Bin',
  },
  hud: {
    backToDesk: 'Back to Desk',
    binLabel: 'I usually make no mistakes',
    boardHint: 'Click any sticky note or use the arrows below to browse',
    posterHint: 'Click any wall poster to inspect closely & like',
    shelfHint: 'Personal Bookshelf · Harry Potter, Solo Leveling, Death Note & More · Live Calendar',
  },
  personal: {
    name: 'Dussa Pranay Saketh',
    shortName: 'Pranay Saketh',
    title: 'AI Full Stack Developer',
    primaryFocus: 'Full-Stack · Multi-Agent AI',
    tagline:
      'Engineering intelligent systems and refined interfaces, where thoughtful architecture meets human-centered design.',
    email: 'sakethdussa1234@gmail.com',
    phone: '+91 9398085750',
    location: 'Khammam, Telangana, India',
    website: 'https://sakethdev.vercel.app',
    websiteHost: 'sakethdev.vercel.app',
    browserBaseUrl: 'https://saketh.dev',
    linkedin: 'https://linkedin.com/in/saketh190705',
    linkedinHandle: 'Dussa Pranay Saketh',
    github: 'https://github.com/Usersaketh',
    githubHandle: 'Usersaketh',
    summary:
      'Computer Science graduate specialized in full-stack development with strong backend foundations and practical experience in frontend systems and AI-driven applications. Skilled in building scalable APIs, interactive React interfaces, and intelligent systems using modern frameworks. Focused on clean architecture, performance, and delivering user-centric products.',
  },
  workspaceMeta: {
    clockTimeZone: 'Asia/Kolkata',
    clockZoneLabel: 'IST',
    companionName: 'Grogu',
    notebookLeftHeader: 'Engineering Stack & Craft',
    notebookRightHeader: 'AI, Data & Foundations',
    notebookFootnote: '“Measure twice, architect once, iterate with purpose.”',
    documentsFolderPath: '/Documents/',
    resumeFileName: 'Dussa_Pranay_Saketh_Resume.pdf',
    resumePdfName: 'Dussa_Pranay_Saketh_Resume.pdf',
    resumePdfPath: '/documents/Resume/Dussa_Pranay_Saketh_Resume.pdf',
  },
  collectibles: {
    deskModelUrl: '/models/baby_yoda_grogu.glb',
  },
  shelfBooks: [
    {
      id: 'harry-potter',
      title: 'HARRY POTTER',
      subtitle: "and the Sorcerer's Stone",
      author: 'J. K. Rowling',
      genre: 'Fantasy',
      coverImageUrl: '/assets/books/harry-potter.jpg',
      displayMode: 'upright',
      heightCm: 21.0,
      thicknessCm: 3.8,
      depthCm: 14.0,
      spineBg: '#5B1D24',
      coverBg: '#4D191F',
      accent: '#EAB308',
      ink: '#FEF3C7',
      badgeKind: 'bolt',
      spineStyle: 'bordered',
    },
    {
      id: 'death-note',
      title: 'DEATH NOTE',
      subtitle: 'Vol. 1',
      author: 'Ohba · Obata',
      genre: 'Manga',
      coverImageUrl: '/assets/books/death-note.jpg',
      displayMode: 'upright',
      heightCm: 19.0,
      thicknessCm: 2.6,
      depthCm: 13.4,
      spineBg: '#141519',
      coverBg: '#111216',
      accent: '#DC2626',
      ink: '#F8FAFC',
      badgeKind: 'prism',
      spineStyle: 'bordered',
    },
    {
      id: 'encyclopedia',
      title: 'ENCYCLOPEDIA',
      subtitle: 'Knowledge Visual Guide',
      author: 'DK Smithsonian',
      genre: 'Reference',
      coverImageUrl: '/assets/books/encyclopedia.jpg',
      displayMode: 'upright',
      heightCm: 23.2,
      thicknessCm: 4.6,
      depthCm: 14.4,
      spineBg: '#1D2C3E',
      coverBg: '#F8FAFC',
      accent: '#DC2626',
      ink: '#F8FAFC',
      badgeKind: 'orbit',
      spineStyle: 'classic',
    },
    {
      id: 'subconscious-mind',
      title: 'SUBCONSCIOUS MIND',
      subtitle: 'The Power of Your',
      author: 'Joseph Murphy',
      genre: 'Self-Help',
      coverImageUrl: '/assets/books/subconscious-mind.jpg',
      displayMode: 'upright',
      heightCm: 19.8,
      thicknessCm: 3.0,
      depthCm: 13.6,
      spineBg: '#0D3B46',
      coverBg: '#0B313B',
      accent: '#EF4444',
      ink: '#F1F5F9',
      badgeKind: 'eye',
      spineStyle: 'classic',
    },
    {
      id: 'art-of-manipulation',
      title: 'THE ART OF MANIPULATION',
      subtitle: 'Social Influence & Strategy',
      author: 'R. B. Sparkman',
      genre: 'Psychology',
      coverImageUrl: '/assets/books/art-of-manipulation.jpg',
      displayMode: 'upright',
      heightCm: 20.6,
      thicknessCm: 3.2,
      depthCm: 13.8,
      spineBg: '#1B4D7E',
      coverBg: '#E5E7EB',
      accent: '#FACC15',
      ink: '#FEF9C3',
      badgeKind: 'grid',
      spineStyle: 'band',
    },
    {
      id: 'atomic-habits',
      title: 'ATOMIC HABITS',
      subtitle: 'Tiny Changes, Remarkable Results',
      author: 'James Clear',
      genre: 'Self-Help',
      coverImageUrl: '/assets/books/atomic-habits.jpg',
      displayMode: 'showcase',
      heightCm: 20.8,
      thicknessCm: 2.5,
      depthCm: 13.8,
      spineBg: '#F3EFE6',
      coverBg: '#FAF7F0',
      accent: '#D97706',
      ink: '#1C1917',
      badgeKind: 'orbit',
      spineStyle: 'bordered',
    },
    {
      id: 'solo-leveling',
      title: 'SOLO LEVELING',
      subtitle: 'Vol. 1',
      author: 'Chugong · DUBU',
      genre: 'Manga',
      coverImageUrl: '/assets/books/solo-leveling.jpg',
      displayMode: 'showcase',
      heightCm: 21.2,
      thicknessCm: 2.4,
      depthCm: 14.0,
      spineBg: '#0F172A',
      coverBg: '#0B1120',
      accent: '#38BDF8',
      ink: '#F8FAFC',
      badgeKind: 'bolt',
      spineStyle: 'band',
    },
  ] as ShelfBookItem[],
  photoFrame: {
    // Optional: drop a custom photo in /assets/photo-frame.jpg and set imageUrl to '/assets/photo-frame.jpg'
    imageUrl: '/assets/Photoframe/Graduation_Photo_frame.jpeg',
    title: 'Studio Memory',
    subtitle: 'Pranay Saketh · KITS Warangal',
    caption: 'Desk keepsake frame',
  } as PhotoFrameConfig,
  
    wallPosters: [
      {
        id: 'spidey-poster',
        title: 'SPIDERMAN',
        subtitle: 'The Amazing Spider-Man',
        quote: 'With great power comes great responsibility.',
        tag: '01 · MARVEL UNIVERSE',
        imageUrl: '/assets/images/poster-1.jpg',
        orientation: 'landscape',
        palette: {
          bg: '#000000',
          accent: '#D9363E',
          ink: '#173D68',
          muted: '#6689A8',
        },
        defaultLikes: 24,
      },
      {
        id: 'ironman-poster',
        title: 'IRONMAN',
        subtitle: 'The Genius Behind the Armor',
        quote: 'Sometimes you gotta run before you can walk.',
        tag: '02 · MARVEL UNIVERSE',
        imageUrl: '/assets/images/poster-2.jpeg',
        orientation: 'portrait',
        palette: {
          bg: '#000000',
          accent: '#D94B24',
          ink: '#F4D08A',
          muted: '#A66A36',
        },
        defaultLikes: 19,
      },
      {
        id: 'virat-poster',
        title: 'VIRAT KOHLI',
        subtitle: 'Virat Kohli · The Relentless Pursuit',
        quote: 'A legacy built on discipline, passion and consistency.',
        tag: '03 · CRICKET LEGENDS',
        imageUrl: '/assets/images/poster-3.jpg',
        orientation: 'portrait',
        palette: {
          bg: '#000000',
          accent: '#548B54',
          ink: '#F0F0E9',
          muted: '#A2B49A',
        },
        defaultLikes: 31,
      },
      {
        id: 'hanuman-poster',
        title: 'HANUMAN',
        subtitle: 'Bajrangbali · The Embodiment of Strength',
        quote: 'Where faith takes flight, no force can hold you back.',
        tag: '04 · DIVINE HERITAGE',
        imageUrl: '/assets/images/poster-4.jpeg',
        orientation: 'landscape',
        palette: {
          bg: '#000000',
          accent: '#A66BB5',
          ink: '#542F68',
          muted: '#C18DAF',
        },
        defaultLikes: 22,
      },
      {
        id: 'NarutoSasuke-poster',
        title: 'Naruto vs Sasuke',
        subtitle: 'Naruto Uzumaki × Sasuke Uchiha',
        quote: 'Two paths. One bond. A battle that defined a generation.',
        tag: '05 · ANIME LEGENDS',
        imageUrl: '/assets/images/poster-5.jpg',
        orientation: 'landscape',
        palette: {
          bg: '#000000',
          accent: '#4E8EC5',
          ink: '#F0E9DF',
          muted: '#A17A72',
        },
        defaultLikes: 27,
      },
      {
        id: 'max-poster',
        title: 'MAX VERSTAPPEN',
        subtitle: 'Max Verstappen · Red Bull Racing',
        quote: 'Precision under pressure. Relentless on every lap.',
        tag: '06 · FORMULA ONE',
        imageUrl: '/assets/images/poster-6.jpg',
        orientation: 'portrait',
        palette: {
          bg: '#000000',
          accent: '#D92732',
          ink: '#F5E9E5',
          muted: '#9E4B50',
        },
        defaultLikes: 35,
      },
    ] as WallPosterItem[],
  systemSpecs: {
    brand: 'ASUS',
    workstationName: 'Personal PC',
    chassis: 'Dual-Chamber Smoked Glass Tower',
    processor: 'Ryzen 7',
    graphics: '4GB RTX 2050 GPU',
    memory: '16GB RAM',
    cooling: 'Liquid AIO',
    storage: '512GB Storage',
    os: 'Windows 11 Studio Edition',
  },
  devicesInfo: [
    {
      id: 'monitor',
      name: 'Curved Studio Monitor',
      role: 'Windows 11 PC · About, Explorer, CMD & Chrome',
      os: 'Windows 11 Studio Edition',
      display: '34" Curved Ultrawide (1800x820 HiDPI)',
      specs: 'Connected to Dual-Chamber Tower · Chrome, File Explorer & CMD',
      highlights: [
        'Live Google Chrome with real web browsing & clean About page',
        'Real codebase File Explorer with PDFs & certifications',
        'Interactive Windows Command Prompt with 18+ commands',
      ],
    },
    {
      id: 'laptop',
      name: 'MacBook Pro 14"',
      role: 'macOS · Projects Showcase & Control Center',
      os: 'macOS Sequoia Workspace',
      display: '14.2" Liquid Retina XDR (1272x792 HiDPI)',
      specs: 'M-Series Unified Architecture · Project Architecture Lab',
      highlights: [
        'Interactive folders for all 8 AI & Full-Stack systems',
        'Wallpapers, Control Center audio & lamp toggles',
        'Live project source links & architecture breakdowns',
      ],
    },
    {
      id: 'tablet',
      name: 'Android Tablet',
      role: 'Android · Resume, Drive & Projects',
      os: 'Android Tablet UI',
      display: '11" Landscape Display (1280x800 HiDPI)',
      specs: 'Stylus-Ready · Material 3 · Resume & Credential Hub',
      highlights: [
        'Single-page complete interactive Resume with PDF download',
        'Drive document viewer for certificates, awards & papers',
        'Dedicated Projects directory with GitHub source downloads',
      ],
    },
    {
      id: 'phone',
      name: 'Smartphone',
      role: 'Mobile · Direct Contact & Social Links',
      os: 'Mobile Contact Hub',
      display: '6.3" OLED Edge Display (560x1168 HiDPI)',
      specs: 'MagSafe Desk Dock · Live IST Clock & One-Tap Copy',
      highlights: [
        'Direct Email, Phone, LinkedIn, GitHub & Portfolio access',
        'One-click clipboard copy for fast recruiter outreach',
        'Synced studio Light/Dark visual theme',
      ],
    },
  ] as DeviceSpecInfo[],
  about: {
    story:
      "I grew up curious about how things work under the surface — not just what software does, but why it's built that way. That curiosity led me from algorithms and systems design to building products people actually use.",
    philosophy:
      'Clean architecture is invisible to end users, yet every user feels its absence when it is missing. I design backend pipelines for resilience, AI workflows for grounded utility, and frontend interfaces for clarity and speed.',
    mindset:
      'Ship with intention. Measure twice, architect once, iterate with purpose.',
    courseworkSummary:
      'Core coursework spanning Data Structures & Algorithms, Object-Oriented Programming, Database Management Systems, Operating Systems, System Design, and Applied Machine Learning.',
    experienceSummaryNote:
      'Across independent engineering builds — including GRIT Interview Hub, ResumeGPT, Worknix, MAS, F.R.I.D.A.Y, StockPulse, Odyssey, and Hybrid Fake News Detection — explore full architecture breakdowns on the Laptop.',
    enjoysBuilding: [
      'Backend systems that scale without drama',
      'AI pipelines that feel invisible until you need them',
      'Interfaces that respect your attention',
    ],
    interests: [
      'System design',
      'Multi-agent AI',
      'Developer experience',
      'Security research',
    ],
    journeyTimeline: [
      {
        period: 'Oct 2022 - May 2026',
        title: 'B.Tech in Computer Science (AI & ML)',
        place: 'Kakatiya Institute of Technology & Science, Warangal',
        detail:
          'Started undergraduate studies focused on DSA, operating systems, DBMS, and machine learning foundations (9.08 / 10 CGPA).',
      },
      {
        period: 'Mar 2025 - May 2025',
        title: 'Full-Stack Architecture with Java & React',
        place: 'Odyssey Platform',
        detail:
          'Built JWT-secured Spring Boot REST APIs, indexed MySQL schemas, and Dockerized responsive web interfaces.',
      },
      {
        period: 'Apr 2025 - Jun 2025',
        title: 'Tech Collaborator (Startup MVP)',
        place: 'GreenThicks',
        detail:
          'Engineered scalable Node.js & Express APIs, MongoDB schemas, and shipped production features in an agile startup team.',
      },
      {
        period: '2025',
        title: 'STACKATHON 1st Place & OnePlus Security Recognition',
        place: 'Hackathon, Cloud & Security',
        detail:
          'Won 1st prize at STACKATHON 2025, earned OnePlus Student Research & Bug Bounty recognition, and achieved Oracle Foundations Associate.',
      },
      {
        period: 'Dec 2025 - Feb 2026',
        title: 'Multi-Agent AI & ICRISD 2026 Research',
        place: 'MAS & Hybrid Verification',
        detail:
          'Orchestrated LangGraph + FAISS multi-agent systems and achieved 88.87% accuracy on DeBERTa-v3 fake news detection (accepted at ICRISD 2026).',
      },
      {
        period: 'May 2026 - Present',
        title: 'AI Products & Career Systems',
        place: 'GRIT Interview Hub, ResumeGPT, Worknix, StockPulse & F.R.I.D.A.Y',
        detail:
          'Shipping Gemini-powered ATS tools, autonomous agent workflows, financial ETL platforms, and developer productivity software.',
      },
    ] as JourneyMilestone[],
  },
  documents: [
    {
      id: 'resume-pdf',
      title: 'DUSSA_PRANAY_SAKETH_RESUME.pdf',
      label: 'Resume · AI Full Stack Developer',
      kind: 'Resume PDF',
      updated: '2026',
      pages: 1,
      size: '95 KB',
      summary:
        'Complete academic, experience, project, skills, and achievement curriculum vitae.',
    },
    {
      id: 'oracle-cert',
      title: 'Oracle_Foundations_Associate.pdf',
      label: 'Oracle Foundations Associate',
      kind: 'Certification',
      updated: '2025',
      pages: 1,
      size: '96 KB',
      summary:
        'Oracle certified credential validating cloud architecture, data management, and infrastructure fundamentals.',
    },
    {
      id: 'icrisd-paper',
      title: 'ICRISD_2026_Acceptance.pdf',
      label: 'ICRISD 2026 Research Acceptance',
      kind: 'Publication',
      updated: '2026',
      pages: 1,
      size: '218 KB',
      summary:
        'Accepted paper on Hybrid AI Fake News Detection combining DeBERTa-v3 (88.87% accuracy) with evidence retrieval.',
    },
    {
      id: 'stackathon-award',
      title: 'STACKATHON_2025_First_Place.pdf',
      label: 'STACKATHON 2025 — 1st Place',
      kind: 'Award',
      updated: '2025',
      pages: 1,
      size: '78 KB',
      summary:
        '1st Prize winner at Intra-college Hackathon for architecting and shipping a complete full-stack solution.',
    },
  ] as DocumentItem[],
  education: [
    {
      degree: 'Bachelor of Technology',
      specialization: 'Computer Science & Engineering (AI & ML)',
      institution: 'Kakatiya Institute of Technology & Science, Warangal',
      shortInstitution: 'KITS Warangal',
      duration: 'Oct 2022 - May 2026',
      cgpa: '9.08 / 10',
    },
  ],
  experience: [
    {
      company: 'GreenThicks',
      role: 'Tech Collaborator (Startup MVP)',
      duration: 'Apr 2025 - Jun 2025',
      description:
        'Built and launched a production-ready MVP in a startup team by developing RESTful APIs and integrating frontend & backend modules.',
      highlights: [
        'Developed scalable REST APIs using Node.js and Express.js.',
        'Integrated frontend and backend modules for seamless communication.',
        'Designed efficient MongoDB data models.',
        'Worked in a startup environment delivering production-ready features.',
      ],
      tech: ['Node.js', 'Express.js', 'MongoDB', 'REST APIs'],
    },
  ],
  projects: [
    {
      id: 'grit-interview-hub',
      name: 'GRIT Interview Hub',
      shortSubtitle: 'Full-Stack · Interview Management',
      tagline: 'End-to-End Technical Interview Scheduling & Evaluation Platform',
      duration: '2026',
      category: 'Full-Stack',
      accent: '#2563EB',
      thumbnail: '/assets/thumbnails/GRIT.png',
      description:
        'A role-based interview management platform built to streamline the GRIT Track Badge certification process, connecting eligible students, interviewers, and operations teams through structured scheduling, evaluation, and certification workflows.',
      problem:
        'Managing large-scale campus interview programs involves coordinating student eligibility, interviewer availability, booking conflicts, evaluation outcomes, retakes, and certification status across multiple teams. Fragmented workflows make it difficult to maintain consistency, visibility, and operational control.',
      features: [
        'Role-based access control for Students, Interviewers, Operations, and Admins',
        'Eligibility-driven interview booking with interviewer availability management',
        'Conflict-aware scheduling and idempotent booking workflows',
        'Structured interview evaluations with Pass, Fail, and Retake outcomes',
        'Malpractice reporting and controlled evaluation workflows',
        'Automated certification state transitions with approval workflows',
        'Operations dashboard for monitoring eligible, booked, and unbooked students',
        'Secure authentication and database-level access control using Supabase RLS',
      ],
      highlights: [
        'Designed a modular full-stack architecture separating frontend features, backend services, and validation logic.',
        'Implemented Supabase Auth, PostgreSQL, and Row Level Security for role-aware authentication and data protection.',
        'Built transactional booking and evaluation workflows with database-backed safeguards and idempotency.',
        'Implemented certification lifecycle management with approval-based badge awarding and an event-driven outbox workflow.',
        'Added automated validation and testing using Zod and Vitest, covering booking, evaluation, eligibility, and security workflows.',
      ],
      tech: [
        'Next.js 15',
        'React',
        'TypeScript',
        'Tailwind CSS',
        'Supabase',
        'PostgreSQL',
        'Zod',
        'Vitest',
        'Vercel',
      ],
      github: 'https://github.com/Usersaketh/grit-interview-hub',
      demo: 'https://gritinterviewhub.vercel.app',
    },
    {
      id: 'resumegpt',
      name: 'ResumeGPT',
      shortSubtitle: 'AI Resume + ATS',
      tagline: 'AI Resume Builder & ATS Optimizer',
      duration: 'Jun 2026 - Present',
      category: 'AI & Agents',
      accent: '#D97706',
      thumbnail: '/assets/thumbnails/resume_enhancer.jpg',
      description:
        "An AI-powered resume platform that generates professional resumes, analyzes existing PDFs, and provides ATS-focused recommendations using Google's Gemini AI.",
      problem:
        'Many job seekers struggle to create ATS-friendly resumes that effectively showcase their skills and pass automated screening systems.',
      features: [
        'AI-powered resume analysis and ATS scoring',
        'Multiple professional resume templates',
        'Live preview with auto-save functionality',
        'AI-assisted content generation and resume enhancement',
      ],
      highlights: [
        'Integrated Gemini AI for resume analysis and content generation.',
        'Built a multi-template resume builder using Next.js and TypeScript.',
        'Implemented PDF upload, parsing, and ATS optimization.',
        'Designed responsive UI with real-time preview and local persistence.',
      ],
      tech: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Gemini AI', 'Zustand', 'React PDF'],
      github: 'https://github.com/Usersaketh/ResumeGPT-ResumeEnhancer',
      demo: '',
    },
    {
      id: 'worknix',
      name: 'Worknix',
      shortSubtitle: 'Career Portal',
      tagline: 'Job Listings & Career Portal',
      duration: 'May 2026 - Present',
      category: 'Full-Stack',
      accent: '#059669',
      thumbnail: '/assets/thumbnails/Worknix.jpg',
      description:
        'An enhanced fork of Worknix featuring improved job discovery, filtering, and administrative workflows for private and government job listings.',
      problem:
        'Job seekers often need to browse multiple platforms to discover relevant opportunities, while administrators require efficient tools to manage listings.',
      features: [
        'Advanced filters for private and government jobs',
        'Featured job listings with responsive UI',
        'Admin dashboard for managing job postings',
        'Supabase-powered data management',
      ],
      highlights: [
        'Contributed new features and bug fixes to the Worknix codebase.',
        'Enhanced job search experience with advanced filtering.',
        'Developed admin interfaces for manual job management.',
        'Built responsive React components using TypeScript.',
      ],
      tech: ['React', 'TypeScript', 'Supabase', 'Tailwind CSS'],
      github: 'https://github.com/Usersaketh/worknix',
      demo: '',
    },
    {
      id: 'mas',
      name: 'MAS',
      shortSubtitle: 'Multi-Agent AI',
      tagline: 'Multi-Agent Customer Query System',
      duration: 'Dec 2025 - Jan 2026',
      category: 'AI & Agents',
      accent: '#7C3AED',
      thumbnail: '/assets/thumbnails/multiagentsystem.jpeg',
      description:
        'An orchestrated multi-agent platform that routes customer queries through specialized AI agents, with semantic retrieval and a real-time operations dashboard.',
      problem:
        'Customer support teams struggle to route complex queries to the right knowledge base quickly, leading to slow resolution and fragmented workflows.',
      features: [
        'Multi-agent orchestration with LangGraph',
        'Semantic retrieval powered by FAISS',
        'Real-time agent workflow visualization',
        'React dashboard for monitoring pipelines',
      ],
      highlights: [
        'Built a multi-agent system using FastAPI and LangGraph.',
        'Implemented semantic retrieval using FAISS.',
        'Developed a React + TypeScript dashboard.',
        'Visualized agent workflows and retrieval pipelines in real time.',
      ],
      tech: ['Python', 'FastAPI', 'LangGraph', 'FAISS', 'React', 'TypeScript'],
      github: 'https://github.com/Usersaketh/Multi-Agent-Customer-Support-System',
      demo: '',
    },
    {
      id: 'friday',
      name: 'F.R.I.D.A.Y',
      shortSubtitle: 'Agentic Assistant',
      tagline: 'Autonomous Agentic AI Assistant',
      duration: 'Jul 2026 - Present',
      category: 'AI & Agents',
      accent: '#0284C7',
      thumbnail: '/assets/thumbnails/Friday.jpg',
      description:
        'A modular agentic AI assistant featuring a Planner -> Executor -> Feedback architecture capable of reasoning, searching, code execution, image generation, and voice interaction.',
      problem:
        'Traditional AI assistants rely on single-step reasoning and limited tool usage, making complex multi-step task automation inefficient.',
      features: [
        'Planner-Executor architecture with self-feedback loop',
        'Parallel tool execution using asyncio',
        'Vector memory with semantic retrieval',
        'Voice interaction, code sandbox, and image generation',
      ],
      highlights: [
        'Built an autonomous multi-agent workflow integrating Groq, Gemini, and Cohere.',
        'Implemented secure Python code execution with sandboxing.',
        'Developed semantic memory using FAISS/Chroma embeddings.',
        'Integrated search, image generation, and voice pipelines into a unified assistant.',
      ],
      tech: ['Python', 'Groq', 'Gemini', 'Cohere', 'FAISS', 'ChromaDB', 'AsyncIO'],
      github: '',
      demo: '',
    },
    {
      id: 'stockpulse',
      name: 'StockPulse',
      shortSubtitle: 'Market ETL + UI',
      tagline: 'Enterprise Stock Market ETL Platform',
      duration: 'Jul 2026 - Present',
      category: 'Data & Systems',
      accent: '#0D9488',
      thumbnail: '/assets/thumbnails/Stockpulse.avif',
      description:
        'An end-to-end ETL platform that collects, processes, stores, and visualizes Indian stock market data with scalable pipelines and real-time analytics.',
      problem:
        'Stock market data is fragmented across multiple sources, making large-scale analysis and visualization difficult for investors and analysts.',
      features: [
        'Scalable ETL pipeline for NSE/BSE market data',
        'Interactive Streamlit dashboard with sector filtering',
        'Technical indicators including SMA, momentum, and volatility',
        'Real-time PostgreSQL data storage using Supabase',
      ],
      highlights: [
        'Processed stock data for 63+ companies across 10 industry sectors.',
        'Built a modular ETL pipeline using Python and SQLAlchemy.',
        'Developed an interactive Streamlit analytics dashboard.',
        'Integrated Supabase PostgreSQL for persistent financial data storage.',
      ],
      tech: [
        'Python',
        'Pandas',
        'SQLAlchemy',
        'PostgreSQL',
        'Supabase',
        'Streamlit',
        'Altair',
        'yfinance',
      ],
      github: 'https://github.com/Usersaketh/Stockpulse',
      demo: '',
    },
    {
      id: 'odyssey',
      name: 'Odyssey',
      shortSubtitle: 'Travel Journal',
      tagline: 'Full-Stack Travel Journal Platform',
      duration: 'Mar 2025 - Jul 2025',
      category: 'Full-Stack',
      accent: '#E11D48',
      thumbnail: '/assets/thumbnails/odyssey.jpg',
      description:
        'A secure travel journaling platform where users capture trips, photos, and memories with a performant full-stack architecture.',
      problem:
        'Travelers need a reliable way to document journeys with fast search, secure authentication, and responsive access across devices.',
      features: [
        'JWT-secured REST APIs',
        'Optimized MySQL with indexing and pagination',
        'Responsive React frontend',
        'Dockerized deployment workflow',
      ],
      highlights: [
        'Developed secure REST APIs using Java 17 and Spring Boot.',
        'Implemented JWT authentication.',
        'Optimized MySQL queries with indexing and pagination.',
        'Built responsive React frontend components.',
      ],
      tech: ['Java', 'Spring Boot', 'MySQL', 'React', 'Docker'],
      github: 'https://github.com/Usersaketh/odyssey',
      demo: '',
    },
    {
      id: 'fake-news-detection',
      name: 'Fake News Detection',
      shortSubtitle: 'Hybrid AI Verifier',
      tagline: 'AI Hybrid Verification System',
      duration: 'Sep 2025 - Feb 2026',
      category: 'AI & Agents',
      accent: '#4F46E5',
      thumbnail: '/assets/thumbnails/fakenewsdetection.jpg',
      description:
        'A hybrid verification system that combines fine-tuned language models with evidence retrieval to assess news credibility.',
      problem:
        'Misinformation spreads faster than manual fact-checking can keep up — automated, evidence-backed verification is essential.',
      features: [
        'DeBERTa-v3 fine-tuning at 88.87% accuracy',
        'Hybrid pipeline with evidence retrieval',
        'Flask-based inference deployment',
        'Confidence scoring for claims',
      ],
      highlights: [
        'Fine-tuned DeBERTa-v3 achieving 88.87% accuracy.',
        'Built hybrid verification pipeline with evidence retrieval.',
        'Deployed the inference system using Flask.',
      ],
      tech: ['Python', 'PyTorch', 'Transformers', 'Flask'],
      github: 'https://github.com/Usersaketh/fake-news-detector',
      demo: '',
    },
  ] as ProjectItem[],
  skills: [
    {
      id: 'languages',
      title: 'Programming Languages',
      page: 'left',
      items: ['Java', 'Python', 'JavaScript', 'TypeScript', 'SQL'],
    },
    {
      id: 'frontend',
      title: 'Frontend Development',
      page: 'left',
      items: ['React', 'Next.js', 'TypeScript', 'JavaScript (ES6+)', 'HTML5 & CSS3', 'Tailwind CSS'],
    },
    {
      id: 'backend',
      title: 'Backend Development',
      page: 'left',
      items: ['Spring Boot', 'Node.js & Express', 'FastAPI', 'REST APIs', 'Microservices'],
    },
    {
      id: 'databases',
      title: 'Databases',
      page: 'left',
      items: ['MySQL', 'PostgreSQL', 'MongoDB', 'Supabase'],
    },
    {
      id: 'ai-ml',
      title: 'AI & Machine Learning',
      page: 'right',
      items: ['PyTorch', 'Transformers (DeBERTa)', 'FAISS Vector Search', 'Pandas & NumPy'],
    },
    {
      id: 'genai',
      title: 'Generative AI',
      page: 'right',
      items: ['LangGraph & Agents', 'RAG Pipelines', 'Large Language Models', 'Prompt Engineering'],
    },
    {
      id: 'tools',
      title: 'Tools & Technologies',
      page: 'right',
      items: ['Git & GitHub', 'Docker', 'Postman', 'Chrome DevTools', 'CI/CD Workflows'],
    },
    {
      id: 'core',
      title: 'Core CS Foundations',
      page: 'right',
      items: ['Data Structures & Algos', 'OOP & System Design', 'DBMS & Operating Systems'],
    },
  ] as SkillGroup[],
  achievements: [
    {
      id: 'stackathon-2025',
      title: 'STACKATHON 2025',
      subtitle: '1st Place · Hackathon',
      year: '2025',
      category: 'Hackathon',
      description:
        '1st Prize — Intra-college Hackathon, building and shipping a winning full-stack solution under tight deadlines.',
      noteColor: '#FEF3C7',
      inkColor: '#78350F',
      tiltDeg: -3.2,
    },
    {
      id: 'oneplus-challenge',
      title: 'OnePlus Recognition',
      subtitle: 'Student Research & Bug Bounty',
      year: '2025',
      category: 'Security & Research',
      description:
        'OnePlus Student Research Challenge recognition & Bug Bounty — reported and validated a real security vulnerability.',
      noteColor: '#DBEAFE',
      inkColor: '#1E3A8A',
      tiltDeg: 2.5,
    },
    {
      id: 'oracle-foundations',
      title: 'Oracle Certified',
      subtitle: 'Foundations Associate',
      year: '2025',
      category: 'Certification',
      description:
        'Oracle Foundations Associate certification validating cloud infrastructure, data, and core architectural fundamentals.',
      noteColor: '#D1FAE5',
      inkColor: '#064E3B',
      tiltDeg: -1.8,
    },
    {
      id: 'icrisd-2026',
      title: 'ICRISD 2026 Paper',
      subtitle: 'Accepted Research',
      year: '2026',
      category: 'Publication',
      description:
        'Research paper accepted at ICRISD 2026 on hybrid AI-based fake news detection with evidence retrieval.',
      noteColor: '#EDE9FE',
      inkColor: '#4C1D95',
      tiltDeg: 3.1,
    },
    {
      id: 'nanogram-game',
      title: 'Nanogram Game',
      subtitle: '110k+ Plays · 1.5k+ Saves',
      year: '2026',
      category: 'Product',
      description:
        'Launched an AI-developed puzzle game reaching over 110,000 plays and 1.5k+ player saves.',
      noteColor: '#FCE7F3',
      inkColor: '#831843',
      tiltDeg: -2.4,
    },
  ] as AchievementNote[],
  socials: [
    {
      id: 'email',
      name: 'Email',
      handle: 'sakethdussa1234@gmail.com',
      url: 'mailto:sakethdussa1234@gmail.com',
      detail: 'Direct inbox for engineering roles, AI collaborations, and product conversations.',
      actionLabel: 'Compose Email',
      accent: '#EA580C',
    },
    {
      id: 'linkedin',
      name: 'LinkedIn',
      handle: 'linkedin.com/in/saketh190705',
      url: 'https://linkedin.com/in/saketh190705',
      detail: 'Experience updates, academic milestones, and engineering network.',
      actionLabel: 'Open LinkedIn',
      accent: '#0A66C2',
    },
    {
      id: 'github',
      name: 'GitHub',
      handle: 'github.com/Usersaketh',
      url: 'https://github.com/Usersaketh',
      detail: 'Source code for MAS, ResumeGPT, StockPulse, Odyssey, Worknix, and Fake News Detection.',
      actionLabel: 'View Repositories',
      accent: '#18181B',
    },
    {
      id: 'portfolio',
      name: 'Portfolio',
      handle: 'sakethdev.vercel.app',
      url: 'https://sakethdev.vercel.app',
      detail: 'Live web portfolio & resume snapshot hosted on Vercel.',
      actionLabel: 'Visit Live Site',
      accent: '#0D9488',
    },
  ] as SocialLink[],
  
  companionMessages: [
    {
      greeting: 'Hey! Welcome to Saketh’s little corner of the internet.',
      fact: 'The laptop is your gateway to MAS, ResumeGPT, Worknix, and GRIT Interview Hub. Go ahead, explore!',
    },
    {
      greeting: 'Oh, you found your way around the desk!',
      fact: 'Saketh’s Nanogram Game crossed 75,000+ plays and 500+ saves. Not bad for a little puzzle game!',
    },
    {
      greeting: 'A little mood lighting, perhaps?',
      fact: 'The desk lamp controls the entire studio atmosphere. Tap it to switch between Light and Dark mode.',
    },
    {
      greeting: 'Grogu approves of this engineering setup!',
      fact: 'Saketh built a Fake News Detection model achieving 88.87% accuracy, with a research paper accepted at ICRISD 2026.',
    },
    {
      greeting: 'Big wins deserve a little wall space!',
      fact: 'Check the achievement board for STACKATHON 2025 – 1st Place at KITSW and OnePlus Security Researcher recognition.',
    },
  ] as CompanionMessage[],
  
  cactusMessages: [
    {
      title: 'Low Maintenance. High Resilience.',
      note: 'Barely needs attention, survives almost anything, and never complains. Honestly, a pretty good model for the kind of systems I like building.',
    },
    {
      title: 'Thrive Against the Odds',
      note: 'Not every environment is easy, but that’s no excuse to stop growing. Adapt, stay grounded, and make the most of what you have. A little cactus philosophy I try to live by.',
    },
    {
      title: 'Slow Growth. Strong Roots.',
      note: 'Doesn’t grow overnight, but keeps getting stronger. A reminder that good engineering, like good growth, takes patience and consistency.',
    },
  ],

};
