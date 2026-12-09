export type ProjectKind =
  | 'Product'
  | 'Prototype'
  | 'Dissertation'
  | 'Coursework'
  | 'Group project'
  | 'Game'
  | 'Game jam'
  | 'Study';

export interface Project {
  date: string;
  title: string;
  /** One line for the archive row, under 90 characters. */
  summary: string;
  description: string;
  kind: ProjectKind;
  /** Main technologies, shown as tags. The first two also label compact rows. */
  tech: string[];
  madeAt: string;
  image?: string;
  url: string;
}

/** The home page's Selected projects, in order. Each must be a title in `projects`. */
export const selectedProjectTitles = ['cardgameshub.io', 'tugrulsubekci.com'];

/** A project listed under a degree or a job. `title` must match a project in `projects`. */
export interface ProjectRef {
  title: string;
  /** Shorter label for the compact project rows (defaults to `title`). */
  shortTitle?: string;
}

export const projects: Project[] = [
  {
    date: '01/03/2026',
    title: 'Uppar',
    summary: 'UK mortgage broker platform: search homes and compare mortgages in one place',
    description: 'A UK mortgage broker platform from Pauzible\'s sister company, where buyers search properties and explore mortgage options in one place before making an offer. Built with Next.js and React, deployed on Vercel.',
    kind: 'Product',
    tech: ['Next.js', 'React', 'Vercel'],
    madeAt: 'Pauzible',
    image: '/projects/uppar.webp',
    url: 'https://uppar.co.uk/',
  },
  {
    date: '01/03/2026',
    title: 'tugrulsubekci.com',
    summary: 'This site, open source: a design system, an AI agent, live Web Vitals and a blog',
    description: 'This site, built as a showcase of engineering quality and open source on GitHub. A Next.js and React site with a Storybook design system, typed content and an MDX blog; an AI agent that answers from the site’s own code (LangGraph, hybrid search with pgvector, approval before it sends a message); real-user Core Web Vitals on a public status board; an owner-only dashboard with passkey sign-in; Playwright and axe tests on every page and story; and a tughra maker that writes names in Old Turkic runes.',
    kind: 'Product',
    tech: ['Next.js', 'React', 'Storybook', 'Playwright'],
    madeAt: 'Independent',
    image: '/projects/tugrulsubekci-com.webp',
    url: 'https://github.com/tugrulsubekci/portfolio',
  },
  {
    date: '01/05/2025',
    title: 'cardgameshub.io',
    summary: 'Free online card games with real-time multiplayer and a Rust/WebAssembly client',
    description: 'A platform for free online card games with real-time multiplayer. A Next.js and Payload CMS site hosts Solitaire, Spider, FreeCell, Sudoku and Cribbage as embeddable games; a Socket.io server runs multiplayer matches, and the Cribbage client runs Rust compiled to WebAssembly.',
    kind: 'Product',
    tech: ['Next.js', 'Payload CMS', 'Socket.io', 'Rust/WASM'],
    madeAt: 'Independent',
    image: '/projects/cardgameshub.webp',
    url: 'https://cardgameshub.io/',
  },
  {
    date: '01/09/2025',
    title: 'Image Anonymization - ML',
    summary: 'MSc dissertation: finds faces and licence plates, then blurs or regenerates them',
    description: 'My MSc dissertation at the University of Greenwich: a machine learning system that detects faces and licence plates in images and obscures them. RetinaFace finds the faces and a YOLOv12 model I trained on the CCPD dataset finds the plates; each is then blurred, pixelated or replaced with DeepPrivacy2 generative masking in asynchronous pipelines. It runs as a Flask app with PostgreSQL and AWS S3 behind a React frontend.',
    kind: 'Dissertation',
    tech: ['RetinaFace', 'YOLOv12', 'Flask', 'React', 'AWS S3'],
    madeAt: 'University of Greenwich',
    image: '/projects/image-anonymization.webp',
    url: 'https://youtu.be/RCVvqtBqA_8',
  },
  {
    date: '01/01/2024',
    title: 'RapidRender',
    summary: 'Cross-platform 3D interior design app with cloud renders in seconds',
    description: 'A cross-platform 3D interior design application available on Android, iOS, macOS, and Universal Windows Platform, this app leverages cloud-based rendering technology to deliver high-quality visualizations within seconds. It supports both virtual reality and AI-driven features, enhancing the user experience and design capabilities. The application is actively used by leading furniture companies in Turkey.',
    kind: 'Product',
    tech: ['Cloud rendering', 'Cross-platform', 'VR', 'AI'],
    madeAt: 'Sugar Technology',
    image: '/projects/rapidRender.webp',
    url: 'https://rapidrender.app/',
  },
  {
    date: '01/02/2025',
    title: 'Predicting Lifespan - ML',
    summary: 'Models that predict a material’s lifespan and flag defective samples',
    description: 'This repository contains solutions for machine learning tasks applied to a dataset involving material properties and manufacturing parameters. The goal is to predict Lifespan using regression and classify samples as defective or non-defective.',
    kind: 'Coursework',
    tech: ['Python', 'Regression', 'Classification'],
    madeAt: 'University of Greenwich',
    image: '/projects/ml.jpg',
    url: 'https://tugrulsubekci.notion.site/Predicting-Lifespan-and-Classifying-Defects-in-Materials-A-Machine-Learning-Approach-196e81ad840880dc8d25c8e4d7215df8',
  },
  {
    date: '01/09/2022',
    title: 'Connect Them All',
    summary: 'Endless connect-and-pop puzzle game, launched on Google Play',
    description: 'I developed a mobile puzzle game with endless pop-connecting gameplay, vibration feedback, and ad integration. Using tools like Firebase, Appmetrica, and Airbridge, I tracked user behavior and performance. The game launched on Google Play with features like push notifications, in-app updates, and user reviews.',
    kind: 'Game',
    tech: ['Merge-chain puzzle', 'Firebase messaging', 'Play Games leaderboards', 'In-app purchases'],
    madeAt: 'Independent',
    image: '/projects/connect-them-all.webp',
    url: 'https://youtu.be/nnrWYf4EwZk',
  },
  {
    date: '01/05/2025',
    title: 'Online Booking System',
    summary: 'Event ticketing with real-time seat availability and an admin dashboard',
    description: 'Developed as part of my MSc Computer Science programme at the University of Greenwich. Built using ASP.NET MVC for the backend and PostgreSQL for data management. Deployed the PostgreSQL database on AWS RDS for scalability, availability, and reliability. Supports: Online and offline ticket reservations, Real-time seat availability, Event scheduling and management, Admin dashboard for system control and monitoring.',
    kind: 'Group project',
    tech: ['ASP.NET MVC', 'PostgreSQL', 'AWS RDS'],
    madeAt: 'University of Greenwich',
    image: '/projects/booking.webp',
    url: 'https://youtu.be/JHlpEvzrGQs',
  },
  {
    date: '01/02/2025',
    title: 'Istanbul Metro Network Visualization',
    summary: 'Istanbul’s metro as a graph, with distances between stations',
    description: 'This project visualizes the part of Istanbul metro system using networkx and matplotlib. It includes the calculation of Euclidean distances between metro stations and draws the network graph with the stations and lines. The stations are represented by points on a Cartesian plane, and the metro lines are visualized as edges connecting these points.',
    kind: 'Coursework',
    tech: ['Python', 'networkx', 'matplotlib'],
    madeAt: 'University of Greenwich',
    image: '/projects/metro-map.png',
    url: 'https://tugrulsubekci.notion.site/Istanbul-Metro-Network-Visualization-196e81ad840880b49579ee72d306aead?pvs=74',
  },
  {
    date: '01/03/2025',
    title: 'Banking System Web Application',
    summary: 'Java EE banking app with accounts, transfers and transaction history',
    description: 'Developed as part of a university group project: Built a dynamic banking system using Java EE in Eclipse. Implemented CRUD for students/accounts and money transfer functionality. Designed the database schema and dynamic JSP views. Created flow controllers and RESTful APIs (tested with Postman). Deployed on WildFly server with MySQL integration. Key features: account management, transaction history, search, modular layout. Strengthened skills in Java enterprise development and teamwork.',
    kind: 'Group project',
    tech: ['Java EE', 'WildFly', 'MySQL'],
    madeAt: 'University of Greenwich',
    image: '/projects/banking.png',
    url: '#',
  },
  {
    date: '01/02/2025',
    title: 'Data Analysis - Fraud and Computer Misuse Offences',
    summary: 'Fraud and computer misuse offences across England and Wales, analysed in R',
    description: 'Analysis and visualizations of fraud and computer misuse offences reported to the National Fraud Intelligence Bureau (NFIB) and Action Fraud across time periods and police regions in England and Wales. Built with R and related libraries, including descriptive statistics and data transformation workflows.',
    kind: 'Coursework',
    tech: ['R', 'Statistics'],
    madeAt: 'University of Greenwich',
    image: '/projects/fraud-analysis.webp',
    url: 'https://gist.github.com/tugrulsubekci/70f1739fe230a795b21432d6e1e2a63d',
  },
  {
    date: '01/01/2024',
    title: 'Mixed Reality',
    summary: 'Design a real room together, placing virtual furniture on Meta Quest',
    description: 'An interior design app for collaborative room design where users place virtual objects in real environments. Uses Meta Quest room scans for accurate wall and floor customization and integrates new objects seamlessly for an interactive design workflow.',
    kind: 'Prototype',
    tech: ['Meta Quest', 'Mixed reality'],
    madeAt: 'Sugar Technology',
    image: '/projects/mixed-reality.webp',
    url: 'https://youtu.be/70kFg30x7MQ?si=eYIW1gn4jc0S6wta',
  },
  {
    date: '01/01/2024',
    title: 'Cabinet Configurator',
    summary: 'Browser cabinet designer, doors to shelves, with VR and proforma invoices',
    description: 'A customizable cabinet design platform with end-to-end configuration from doors to shelves. Generates detailed proforma invoices and supports WebGL with Oculus VR integration for immersive browser-based interaction.',
    kind: 'Product',
    tech: ['WebGL', 'Oculus VR'],
    madeAt: 'Sugar Technology',
    image: '/projects/cabinet-configurator.webp',
    url: 'https://youtu.be/-yCDWoIQ0HM?si=6nEvJn4W1F0ZkfP9',
  },
  {
    date: '01/09/2023',
    title: '3D Math',
    summary: 'Game-math exercises: bouncing lasers, turret targeting, cone and sphere sensors',
    description: 'Collection of 3D mathematics works including bouncing lasers, local/world transformations, turret placement from the main camera, frame-rate independent turret targeting, cheese wedge sensor, spherical sensor, cone sensor, and clock implementations.',
    kind: 'Study',
    tech: ['Vectors', 'Transforms', 'Sensors'],
    madeAt: 'Independent',
    url: 'https://github.com/tugrulsubekci/Game-Math.git',
  },
  {
    date: '01/01/2023',
    title: 'Metaverse',
    summary: 'A multiplayer shopping mall where avatars browse and buy together',
    description: 'Prototype of a metaverse shopping mall where users shop with personalized avatars in a multiplayer environment and interact with others while browsing and purchasing products from virtual shops.',
    kind: 'Prototype',
    tech: ['Multiplayer', 'Avatars'],
    madeAt: 'Sugar Technology',
    image: '/projects/metaverse.webp',
    url: 'https://youtu.be/pH8xy8-yNPg?si=xCgN4R2LoI8XzvaK',
  },
  {
    date: '01/07/2022',
    title: 'Soccer Ball Run',
    summary: 'Physics runner with a shop, released ad-supported on Google Play',
    description: 'A game created from scratch with a new concept, focused on visual quality through artist collaboration. Includes vibration, shop system, mobile optimization, and SDK integrations including ad mediation, Facebook, and GameAnalytics for ad-supported Google Play release.',
    kind: 'Game',
    tech: ['Physics runner', 'Rewarded-ad revives', 'In-game shop'],
    madeAt: 'Independent',
    image: '/projects/soccer-ball-run.webp',
    url: 'https://tugrulsubekci.itch.io/soccer-ball-run',
  },
  {
    date: '01/08/2022',
    title: 'Chemistry Lab',
    summary: 'A potion-mixing science game for children, made in 48 hours',
    description: 'Educational game developed in 48 hours for the I Love Science Game Jam. Designed for children to create compounds by combining potions and reactants, with Object Pooling implemented for efficient resource usage.',
    kind: 'Game jam',
    tech: ['Object pooling', 'Drag and drop', 'Timed order queue'],
    madeAt: 'Game Jam',
    image: '/projects/chemistry-lab.webp',
    url: 'https://tugrulsubekci.itch.io/chemistrylab',
  },
  {
    date: '01/06/2022',
    title: 'Helix Jump',
    summary: 'My first 3D game: a Helix Jump take with procedural levels',
    description: 'First 3D game inspired by Helix Jump with slider controls, button animations, and Trail Renderer effects. Added PlayerPrefs data saving and procedural level generation to improve gameplay and replayability.',
    kind: 'Game',
    tech: ['Procedural levels', 'Difficulty scaling', 'Camera follow'],
    madeAt: 'Independent',
    image: '/projects/helix-jump.webp',
    url: 'https://tugrulsubekci.itch.io/helix-jump-clone',
  },
  {
    date: '01/08/2022',
    title: 'Pacman',
    summary: 'Pacman clone with ghost AI and node-graph pathfinding',
    description: 'Clone of Pacman featuring advanced ghost AI and pathfinding. Uses raycasts and boxcasts for collision detection, tilemaps for level design, and fluid 2D character animations.',
    kind: 'Game',
    tech: ['Ghost state machine', 'Node-graph pathfinding', 'Sprite animation'],
    madeAt: 'Independent',
    image: '/projects/pacman.webp',
    url: 'https://tugrulsubekci.itch.io/pacman-clone',
  },
  {
    date: '01/08/2022',
    title: 'Tetris',
    summary: 'Tetris clone built around grid collision and line clearing',
    description: 'Tetris clone built from a passion for puzzle games, centered on an efficient gameplay algorithm and puzzle mechanics. Controls: Left/Right Arrow to move, Up Arrow to rotate, Down Arrow to drop.',
    kind: 'Game',
    tech: ['Grid collision', 'Line clearing', 'Pivot rotation'],
    madeAt: 'Independent',
    image: '/projects/tetris.webp',
    url: 'https://tugrulsubekci.itch.io/my-tetris',
  },
  {
    date: '01/06/2022',
    title: 'My Bird',
    summary: '2.5D Flappy Bird-style game with every model made in Blender',
    description: '2.5D Flappy Bird-style game with all models created in Blender, including birds, clouds, and obstacles. Added flapping wing animations and ad monetization for Google Play.',
    kind: 'Game',
    tech: ['Blender models', 'Coroutine spawning', 'Ad monetization'],
    madeAt: 'Independent',
    image: '/projects/my-bird.webp',
    url: 'https://tugrulsubekci.itch.io/my-bird',
  },
  {
    date: '01/06/2022',
    title: 'Snake',
    summary: 'My first solo project: Snake on a fixed-step game loop',
    description: 'Snake clone developed as a first solo project with focus on a robust and efficient core gameplay algorithm. Built foundational game development and problem-solving experience.',
    kind: 'Game',
    tech: ['Grid movement', 'Fixed-step game loop', 'Segment growth'],
    madeAt: 'Independent',
    image: '/projects/snake.webp',
    url: 'https://tugrulsubekci.itch.io/snake-clone',
  },
];
