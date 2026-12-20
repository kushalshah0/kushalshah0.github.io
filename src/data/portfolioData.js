// Portfolio Data - filled from kushalshah0.github.io

export const personalInfo = {
  name: "Kushal Shah",
  role: "Full Stack Developer",
  tagline:
    "Full stack developer in Kathmandu. React, Node.js and MongoDB at work; TeleVault, KeyHive and FlowTeX after hours.",
  email: "dev@kushalshah.com.np",
  location: "Kathmandu, Nepal",
  // Using an existing image from the older portfolio repo (keeps portfolio-pro self-contained)
  avatarUrl:
    "https://raw.githubusercontent.com/kushalshah0/kushalshah0.github.io/main/public/HeroImage.png",
  // In the source portfolio this is a website link rather than a downloadable PDF
  resumeUrl: "https://www.kushalshah.com.np",
};

export const socialLinks = {
  github: "https://github.com/kushalshah0",
  linkedin: "https://www.linkedin.com/in/kushalshah0/",
  twitter: "https://twitter.com/",
  email: "mailto:dev@kushalshah.com.np",
};

export const about = {
  greeting: "Hi, I'm Kushal.",
  description: [
    "A full stack engineer at CloudTech Services in Kathmandu. At work I build and ship production web apps with React, Node and MongoDB, from the interface down to the API.",
    "After hours I build my own tools: a Telegram-backed cloud drive, a password manager, a LaTeX editor in the browser, an expense splitter. I like software that is fast, private by default and pleasant to use.",
  ],
  // `value` animates (count-up); `suffix` is appended as-is.
  stats: [
    { label: "Coding since", value: 2020, suffix: "" },
    { label: "Projects shipped", value: 9, suffix: "+" },
    { label: "Tools in use", value: 27, suffix: "" },
    { label: "Open source since", value: 2021, suffix: "" },
  ],
  now: {
    role: "Associate Software Engineer",
    company: "CloudTech Services",
    study: "B.E. Computer Engineering, IOE Thapathali",
    timeZone: "Asia/Kathmandu",
  },
  path: [
    { year: "2020", label: "Freelancing" },
    { year: "2023", label: "Computer Engineering" },
    { year: "2026", label: "SE Intern" },
    { year: "Now", label: "Associate SE" },
  ],
};

export const skills = {
  web: ["React Js", "Next Js", "TypeScript", "JavaScript", "Tailwind CSS", "Material UI", "Bootstrap", "HTML", "CSS"],
  api: ["Node Js", "Express Js", "MongoDB", "MySQL", "Firebase", "Python"],
  mobile: ["Flutter", "Kotlin", "Java", "XML", "Android Studio"],
  ship: ["Git", "GitHub", "Docker", "Vercel", "Netlify", "Postman", "Figma"],
};

export const projects = [
  {
    id: 1,
    title: "TeleVault – Telegram Cloud Storage",
    description:
      "Uses Telegram bots as a free storage backend: upload files through a web UI, they are stored in Telegram chats and fetched back on demand. Node.js and the Telegram Bot API.",
    image: "/projects/televault.webp",
    tags: ["Node.js", "Telegram Bot API", "TypeScript"],
    githubUrl: "https://github.com/kushalshah0/TeleVault",
    liveUrl: "https://tele-vault-flax.vercel.app/",
    spotlight: {
      problem: "Cloud storage costs money and runs out of space.",
      built: "A web drive that stores your files in Telegram chats through bots and fetches them back on demand.",
    },
    category: "web",
    featured: true,
  },
  {
    id: 2,
    title: "VoidMail – Disposable Email",
    description:
      "Temporary disposable email service with no signup and no tracking. Instantly generate throwaway inboxes for privacy-conscious browsing.",
    image: "/projects/voidmail.webp",
    tags: ["Node.js", "JavaScript"],
    githubUrl: "https://github.com/kushalshah0/VoidMail",
    liveUrl: "https://voidmail.pages.dev/",
    category: "web",
    featured: true,
  },
  {
    id: 3,
    title: "Hisab Barabar – Expense Splitter",
    description:
      "Cross-platform expense-splitting app for friends, roommates, and travel companions. Features equal/unequal/percentage splits, an optimized settlement algorithm to minimize transactions, Google OAuth, QR group sharing, and push notifications via Firebase.",
    image: null,
    tags: ["React Native", "Next.js", "MongoDB", "TypeScript", "Firebase"],
    githubUrl: null,
    liveUrl: "https://hisabbarabar.qzz.io/",
    category: "mobile",
    featured: true,
  },
  {
    id: 4,
    title: "KeyHive – Password Manager",
    description:
      "Password manager with an encrypted vault, account login and a built-in password generator. TypeScript and React on the front, MongoDB for storage.",
    image: "/projects/keyhive.webp",
    tags: ["TypeScript", "React", "MongoDB"],
    githubUrl: "https://github.com/kushalshah0/KeyHive",
    liveUrl: "https://keyhive.qzz.io/",
    spotlight: {
      problem: "Passwords end up reused, or saved in plain notes.",
      built: "An encrypted vault behind a login, with a password generator. TypeScript and React, MongoDB for storage.",
    },
    category: "web",
    featured: true,
  },
  {
    id: 5,
    title: "FlowTeX – LaTeX Editor",
    description:
      "Online LaTeX editor with real-time preview and compilation, making it easy to write and render LaTeX documents directly in the browser.",
    image: "/projects/flowtex.webp",
    tags: ["React", "JavaScript", "LaTeX"],
    githubUrl: "https://github.com/kushalshah0/FlowTeX",
    liveUrl: "https://nexus-tex.vercel.app/",
    spotlight: {
      problem: "Writing LaTeX usually means installing a full TeX setup.",
      built: "An editor in the browser that compiles as you type and shows the rendered document side by side.",
    },
    category: "web",
    featured: true,
  },
  {
    id: 6,
    title: "CookieVault – Session Management",
    description:
      "Saves and restores browser cookies and sessions behind a login, with the stored data encrypted. Next.js, TypeScript and MongoDB.",
    image: "/projects/cookievault.webp",
    tags: ["Next.js", "TypeScript", "MongoDB"],
    githubUrl: "https://github.com/kushalshah0/CookieVault",
    liveUrl: "https://cookievault0.vercel.app/",
    category: "web",
    featured: true,
  },
  {
    id: 7,
    title: "NeuraMind – AI Chat Assistant",
    description:
      "Real-time streaming AI chat interface with session management and syntax highlighting. Designed a scalable frontend architecture for LLM-based applications.",
    image: "/projects/neuramind.webp",
    tags: ["React", "Vite", "Tailwind CSS"],
    githubUrl: "https://github.com/kushalshah0/NeuraMind",
    liveUrl: "https://neuramind.pages.dev/",
    category: "web",
    featured: false,
  },
  {
    id: 8,
    title: "SharePulse – NEPSE Tracker",
    description:
      "Real-time Nepal Stock Exchange (NEPSE) monitoring dashboard with dynamic charts and portfolio tracking, built with React and Node.js.",
    image: "/projects/sharepulse.webp",
    tags: ["React", "Node.js"],
    githubUrl: "https://github.com/kushalshah0/SharePulse",
    liveUrl: "https://sharepulse.qzz.io/",
    category: "web",
    featured: false,
  },
  {
    id: 9,
    title: "HTTP Server – Systems Programming",
    description:
      "An HTTP server written from scratch in C++ on raw TCP sockets: it parses requests, serves responses and handles many connections at once.",
    image: null,
    tags: ["C++", "TCP Sockets", "Systems Programming"],
    githubUrl: null,
    liveUrl: null,
    category: "systems",
    featured: false,
  },
  
];

export const experience = [
  {
    id: 1,
    type: "work",
    title: "Associate Software Engineer",
    company: "CloudTech Services",
    location: "Kathmandu, Nepal",
    period: "Nov 2026 - Present",
    impact: "Promoted from intern in November 2026, after five months on the team.",
    description: [
      "Build features across the front end, API and database, review teammates' pull requests, and take changes through QA to production.",
    ],
  },
  {
    id: 2,
    type: "work",
    title: "Software Engineer Intern",
    company: "CloudTech Services",
    location: "Kathmandu, Nepal",
    period: "Jun 2026 - Nov 2026",
    impact: "Shipped features on the team's web apps with React, Node.js, Express and MongoDB.",
    description: [
      "Learned the team's release flow: feature branches, pull-request reviews and QA testing before anything reaches production.",
    ],
  },
  {
    id: 3,
    type: "work",
    title: "Freelancing",
    company: "Independent",
    location: "Remote",
    period: "2020 - Present",
    impact: "Take small web projects end to end: agree the scope, build it, deploy it and hand it over.",
    description: [
      "Fit around studies, it is where I first deployed real sites for real users.",
    ],
  },
  {
    id: 4,
    type: "work",
    title: "Open Source Contributor",
    company: "Open Source",
    location: "Remote",
    period: "2021 - Present",
    impact: "7 of my projects are public on GitHub, most with a live demo: TeleVault, KeyHive, FlowTeX, CookieVault, VoidMail and more.",
    description: [
      "Each repo has its source, a live demo link and a README on how to run it.",
    ],
  },
  {
    id: 5,
    type: "education",
    title: "Bachelor In Computer Engineering",
    company: "IOE Thapathali Campus, Thapathali",
    location: "Kathmandu, Nepal",
    period: "2023 - Present",
    description: [
      "Coursework in data structures, operating systems, computer networks and databases, studied alongside full-time work.",
    ],
  },
  {
    id: 6,
    type: "education",
    title: "ISC (XII), Science with Computer",
    company: "Makawanpur Multiple Campus, Hetauda",
    location: "Hetauda, Nepal",
    period: "2019 - 2022",
    description: [
      "Science stream with Computer Science, where I wrote my first programs.",
    ],
  },
];

export const navLinks = [
  { name: "Home", href: "#home" },
  { name: "About", href: "#about" },
  { name: "Skills", href: "#skills" },
  { name: "Projects", href: "#projects" },
  { name: "Experience", href: "#experience" },
  { name: "Contact", href: "#contact" },
];
