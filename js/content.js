/* =====================================================================
   content.js — THE ONLY FILE YOU NEED TO EDIT TO UPDATE THE SITE
   ---------------------------------------------------------------------
   Every text is { he: "...", en: "..." }.

   NEW JOB / COURSE  → add an object at the TOP of `route`
     side:  "work" | "learn"          (which side of the map it sits on)
     line:  "main" (work) | "free" (freelance) | "learn" (studies) | "teach" (teaching)
     year:  "now" | 2025 | 2024 ...   (cards with the same year share a row)
     body:  list of { k: label, v: text } — keep the label short

   NEW PROJECT       → add to `projects.featured` (card) or `projects.more` (list row)
     big:   true  → an important project, gets a wider card (remove the line to make it regular)
     order: the order in this list is the order on the site (visitors can drag to swap, for themselves only)
     image: "assets/projects/x.png"
     video: "assets/projects/x.mp4"  OR a YouTube / Google-Drive link  (optional)

   NEW SKILL         → add it to the right group in `skills`
   ===================================================================== */

window.PORTFOLIO = {
  links: {
    email: "sh7618sh@gmail.com",
    phone: "052-7618052",
    phoneIntl: "+972527618052",
    github: "https://github.com/shlmt",
    githubHandle: "shlmt",
    leetcode: "https://leetcode.com/u/sh7618sh/",
    cv: { he: "", en: "" } // optional: links to PDF CVs — a button appears automatically
  },

  profile: {
    name: { he: "שולמית פרידמן", en: "Shulamit Friedman" },
    first: { he: "שולמית", en: "Shulamit" },
    last: { he: "פרידמן", en: "Friedman" },
    role: { he: "מפתחת Full Stack · AI", en: "Full Stack · AI Developer" },
    // lines of the hero "git status" window
    status: [
      { he: "On branch main — פתוחה להצעות", en: "On branch main — open to offers" },
      { he: "Your team is behind 'shulamit/main' by 1 developer.", en: "Your team is behind 'shulamit/main' by 1 developer." },
      { he: "  (use \"git merge shulamit\" to fast-forward)", en: "  (use \"git merge shulamit\" to fast-forward)" }
    ],
    roles: [
      { he: "מפתחת Full Stack", en: "Full Stack Developer" },
      { he: "מפתחת AI", en: "AI Developer" },
      { he: "מורה לפיתוח עם AI", en: "AI-Assisted Dev Instructor" },
      { he: "הצוות שלכם", en: "Your team", next: true }
    ],
    tagline: {
      he: "יצירתית, בעלת ידע רב-תחומי, תפיסה מערכתית ושימת לב לפרטים. מונעת על ידי סקרנות אינסופית.",
      en: "Creative, multidisciplinary, system-minded and detail-driven. Powered by endless curiosity."
    },
    about: {
      he: "מפתחת Full Stack עם ניסיון מוכח בפיתוח מערכות SaaS מורכבות, התמחות בתחום ה-AI ופורטפוליו עשיר ומגוון. משלבת חשיבת מוצר וחוויית משתמש עם תפיסה מערכתית, יצירתיות ושימת לב לפרטים.",
      en: "Full-Stack Developer with hands-on experience building end-to-end web systems, specializing in Generative AI and Machine Learning. I combine product thinking and UX with a system-level mindset, creativity and keen attention to detail."
    }
  },

  /* ---------- the route: career map (newest first) ---------- */
  route: [
    {
      side: "work", line: "main", year: "now", head: true, kind: "feat", scope: "ifrachtech", short: { he: "IfrachTech", en: "IfrachTech" },
      date: { he: "2025 – היום", en: "2025 – now" },
      title: { he: "מפתחת Full Stack", en: "Full Stack Developer" },
      org: { he: "IfrachTech", en: "IfrachTech" },
      msg: { he: "פיתוח מקצה לקצה של מערכת לניהול משרדי עורכי דין, בסביבת Production.", en: "End-to-end development of a law-office management system, in production." },
      body: {
        he: [
          { k: "אפיון ופיתוח", v: "תכנון ויישום פיצ'רים מרכזיים: ניהול מסמכים ותיקיות, ישויות מקושרות, מיפוי ועיבוד קבצי PDF וזרימות עבודה דינמיות." },
          { k: "צד שרת", v: "פיתוח API ב-Python ו-Flask מול SQL Server, לוגיקה עסקית מורכבת ואינטגרציה עם שירותי תקשורת חיצוניים." },
          { k: "צד לקוח", v: "פיתוח ב-React ו-TypeScript, ניהול state עם Redux Toolkit, וממשק רספונסיבי עם PrimeReact ו-Tailwind." },
          { k: "AI ואוטומציה", v: "עבודה שוטפת עם GitHub Copilot, ניהול גרסאות ב-Git, פריסה וניטור ביצועים, ואוטומציות לשליפת מידע עם GitHub Actions ו-Playwright." }
        ],
        en: [
          { k: "Spec & build", v: "Planned and shipped core features: document & folder management, linked entities, PDF mapping & processing, and dynamic workflows." },
          { k: "Back end", v: "APIs in Python (Flask) over SQL Server, complex business logic and integration with external communication services." },
          { k: "Front end", v: "React & TypeScript, state optimized with Redux Toolkit, PrimeReact and Tailwind for a responsive UI." },
          { k: "DevOps", v: "Git, deployment on Render incl. performance monitoring, and data-extraction automation with GitHub Actions & Playwright." }
        ]
      },
      tags: ["Python", "Flask", "SQL Server", "React", "TypeScript", "Redux Toolkit", "Tailwind", "Playwright"]
    },
    {
      side: "learn", line: "teach", year: "now", kind: "docs", scope: "teaching", short: { he: "המכללה למנהל", en: "College" },
      date: { he: "היום", en: "now" },
      title: { he: "מורה לפיתוח בעזרת AI", en: "Instructor, AI-Assisted Development" },
      org: { he: "המכללה למנהל", en: "The College of Management" },
      msg: { he: "מעבירה את הקורס AI-Assisted Development.", en: "Teaching the AI-Assisted Development course." },
      body: { he: [], en: [] },
      tags: []
    },
    {
      side: "learn", line: "learn", year: 2025, kind: "feat", scope: "ai", short: { he: "AI for Devs", en: "AI for Devs" },
      date: { he: "2025", en: "2025" },
      title: { he: "קורס AI for Developers", en: "AI for Developers course" },
      org: { he: "יניב ארד", en: "Advanced AI program" },
      msg: { he: "הנדסת פרומפטים, LLM Frameworks, RAG, סוכנים ו-MCP, עם פיתוח מעשי ב-Python וב-JavaScript.", en: "Prompt engineering, LLM frameworks, RAG, agents and MCP, with hands-on Python & JavaScript." },
      body: {
        he: [
          { k: "פרויקט אמצע", v: "Kommiter — תוסף ל-VS Code שכותב הודעות commit חכמות." },
          { k: "פרויקט גמר", v: "DevCrew — פלטפורמת Multi-Agent שמובילה תהליך פיתוח שלם מרעיון ועד Production, עם CrewAI ו-MCPs." }
        ],
        en: [
          { k: "Mid-term", v: "Kommiter — a VS Code extension that writes smart commit messages." },
          { k: "Final project", v: "DevCrew — a multi-agent platform running a full development process from idea to production, with CrewAI & MCPs." }
        ]
      },
      tags: ["LangChain", "LangGraph", "CrewAI", "MCP", "RAG", "OpenAI"]
    },
    {
      side: "work", line: "main", year: 2024, kind: "feat", scope: "castory", short: { he: "Castory", en: "Castory" },
      date: { he: "2024", en: "2024" },
      title: { he: "מפתחת Front End", en: "Front End Developer" },
      org: { he: "Castory · TopGroup", en: "Castory · TopGroup" },
      url: "https://castory-ai.com/",
      msg: { he: "פרקטיקום בסטארטאפ שמתעד התקדמות של פרויקטי בנייה בצילומי פנורמה על גבי תוכניות אדריכליות.", en: "Practicum at a startup documenting construction progress with panoramas over architectural plans." },
      body: {
        he: [
          { k: "צוות", v: "פיתוח פיצ'רים חדשים בצד הלקוח, בצוות שעובד ב-Agile." },
          { k: "ביצועים", v: "ניתוח וייעול ביצועים, שדרוג גרסאות ופתרון באגים מורכבים — שיפור משמעותי בגמישות ובמהירות האתר." },
          { k: "טכנולוגיות", v: "React 18, TypeScript ו-MUI מול GraphQL API." }
        ],
        en: [
          { k: "Team", v: "Building new client-side features in an Agile team." },
          { k: "Performance", v: "Profiling & optimization, version upgrades and complex bug fixes — a significant boost in flexibility and speed." },
          { k: "Stack", v: "React 18, TypeScript and MUI over a GraphQL API." }
        ]
      },
      tags: ["React 18", "TypeScript", "MUI", "GraphQL", "Bitbucket"]
    },
    {
      side: "work", line: "free", year: 2024, kind: "feat", scope: "ichurit", short: { he: "איחורית", en: "ICHURIT" },
      date: { he: "2024 · פרילנס", en: "2024 · freelance" },
      title: { he: "מפתחת Full Stack", en: "Full Stack Developer" },
      org: { he: "איחורית", en: "ICHURIT" },
      url: "https://ichurit.onrender.com?username=demo&password=1234",
      msg: { he: "מערכת לניהול חריגות נוכחות של תלמידים — מאפס ועד הטמעה בבית ספר.", en: "An attendance-exception system for a school — from zero to deployed." },
      body: {
        he: [
          { k: "מה בניתי", v: "קליטת נתונים מ-Excel, הפקת דוחות, הדפסה ושליחה במייל, ותהליך מהיר לפתיחת שנה." },
          { k: "תוצאה", v: "הוטמעה בבית הספר הלקוח — 250 תלמידים בשנה וחיסכון של עשרות שעות עבודה." }
        ],
        en: [
          { k: "What I built", v: "Excel import, report generation, printing and emailing, and a streamlined year-opening flow." },
          { k: "Outcome", v: "Deployed at the client school — 250 students a year, dozens of work hours saved." }
        ]
      },
      tags: ["Node.js", "Express", "MongoDB", "JWT", "React", "RTK Query", "PrimeReact"]
    },
    {
      side: "learn", line: "learn", year: 2023, kind: "chore", scope: "education", tag: "97", short: { he: "הנדסאית · 97", en: "Diploma · 97" },
      date: { he: "2023 – 2024", en: "2023 – 2024" },
      title: { he: "הנדסאית תוכנה מצטיינת", en: "Software Engineering Diploma, with honors" },
      org: { he: "מה\"ט · קמאטק – אולטרה קוד", en: "MAHAT · KamaTech – Ultra Code" },
      msg: { he: "דיפלומת הנדסאי תוכנה מצטיין, בתוספת תוכנית הרחבה בבינה מלאכותית.", en: "Software engineering diploma plus an extended program in CS & Machine Learning." },
      body: {
        he: [
          { k: "התמחות", v: "Machine Learning, Computer Vision ו-Deep Learning." },
          { k: "ממוצע", v: "97, בהצטיינות." }
        ],
        en: [
          { k: "Focus", v: "Machine Learning, Computer Vision and Deep Learning." },
          { k: "Average", v: "97, graduated with honors." }
        ]
      },
      tags: ["ML", "Computer Vision", "Deep Learning", "Algorithms"]
    },
    {
      side: "learn", line: "teach", year: 2023, kind: "docs", scope: "teaching", short: { he: "מתרגלת", en: "TA" },
      date: { he: "2023", en: "2023" },
      title: { he: "מתרגלת אקדמית", en: "Teaching Assistant" },
      org: { he: "סטודנטים לתכנות, שנה א'", en: "First-year programming students" },
      msg: { he: "תרגול אלגוריתמיקה ב-Java, SQL Server ו-JavaScript, וליווי בפתרון בעיות תכנות.", en: "Tutoring Java algorithmics, SQL Server and JavaScript, and helping students crack problems." },
      body: { he: [], en: [] },
      tags: []
    }
  ],

  /* ---------- projects ---------- */
  projects: {
    featured: [
      {
        id: "ichurit", line: "free", name: { he: "איחורית", en: "ICHURIT" },
        role: { he: "פרילנס · Full Stack", en: "Freelance · Full Stack" },
        desc: {
          he: "ניהול חריגות נוכחות לבית ספר: קליטה מ-Excel, דוחות, הדפסה ומייל. רצה בבית ספר אמיתי עם 250 תלמידים בשנה.",
          en: "Attendance-exception management for a school: Excel import, reports, printing & email. Running in a real school, 250 students a year."
        },
        stack: ["Node.js", "Express", "MongoDB", "React", "RTK Query", "PrimeReact", "JWT", "Playwright"],
        image: "assets/projects/ichurit.png",
        demo: "https://ichurit.onrender.com?username=demo&password=1234",
        code: "https://github.com/shlmt/ichurit",
        note: { he: "כניסה לדמו: demo / 1234", en: "demo login: demo / 1234" }
      },
      {
        id: "devcrew", line: "learn", name: { he: "DevCrew", en: "DevCrew" },
        role: { he: "פרויקט גמר · Multi-Agent", en: "Final project · Multi-Agent" },
        desc: {
          he: "פלטפורמת Multi-Agent שמובילה תהליך פיתוח שלם — מרעיון ועד Production. סוכני CrewAI עם MCPs, בארכיטקטורת multi-container.",
          en: "A multi-agent platform that runs a complete development process — from idea to production. CrewAI agents with MCPs, multi-container."
        },
        stack: ["Python", "CrewAI", "MCP", "GenAI", "Docker Compose"],
        image: "", code: "https://github.com/shlmt/DevCrew"
      },
      {
        id: "kommiter", line: "teach", name: { he: "Kommiter", en: "Kommiter" }, stars: 15,
        role: { he: "תוסף VS Code · AI", en: "VS Code extension · AI" },
        desc: {
          he: "תוסף ל-VS Code שמציע הודעות commit בעזרת AI, לפי השינויים וההקשר בקוד.",
          en: "A VS Code extension that suggests commit messages with AI, based on your changes and context."
        },
        stack: ["TypeScript", "VS Code API", "Python", "Flask", "LangChain", "Groq"],
        image: "assets/projects/kommiter.png",
        video: "https://drive.google.com/file/d/1a727LL9ew66g4XRkQ6JfLaFj-o5H0SqC/view?usp=sharing",
        code: "https://github.com/shlmt/Kommiter"
      },
      {
        id: "transit", line: "main", name: { he: "Public Transit GIS", en: "Public Transit GIS" },
        role: { he: "Full Stack · GIS", en: "Full Stack · GIS" },
        desc: {
          he: "פלטפורמת נתונים מרחביים מקצה לקצה ומפה אינטראקטיבית לניתוח תחנות התחבורה הציבורית בישראל, קישוריות הרשת וגובה פני השטח.",
          en: "An end-to-end spatial data platform and interactive web map for analyzing public transit stops, network connectivity and terrain elevation across Israel."
        },
        stack: ["TypeScript", "PostgreSQL", "PostGIS", "ArcGIS"],
        image: "", code: "https://github.com/shlmt/PublicTransitStopsGIS"
      },
      {
        id: "smarthome", big: true, line: "learn", name: { he: "Smart Home", en: "Smart Home" },
        role: { he: "Full Stack · זמן אמת", en: "Full Stack · Real-time" },
        desc: {
          he: "דאשבורד אינטראקטיבי לשליטה בזמן אמת במערכות של בית חכם.",
          en: "An interactive dashboard for real-time control of smart-home systems."
        },
        stack: [".NET", "SignalR", "Entity Framework", "MySQL", "React", "MobX", "OpenWeather API"],
        image: "assets/projects/smart.png",
        video: "", // ← put the demo video here (assets/projects/smarthome.mp4 or a YouTube/Drive link)
        code: "https://github.com/shlmt/SmartHouse"
      },
      {
        id: "chat", line: "free", name: { he: "אפליקציית צ'אט", en: "Chat App" },
        role: { he: "Front End", en: "Front End" },
        desc: {
          he: "צ'אט רספונסיבי עם התחברות דרך Google ו-GitHub, שליחת קבצים, הקלטה קולית ושיחה עם צ'אטבוט.",
          en: "A responsive chat with Google & GitHub sign-in, file sharing, voice recording and a chatbot."
        },
        stack: ["Angular", "Firebase", "Firestore", "Angular Material", "Gemini API", "Unit Tests"],
        image: "assets/projects/chat.png",
        demo: "https://chatangularfirebase.onrender.com/",
        code: "https://github.com/shlmt/chatApp"
      }
    ],
    more: [
      { name: "Guy", desc: { he: "סוכן קוד שרץ ב-CLI.", en: "A CLI coding agent." }, stack: ["Python", "pydantic-ai", "prompt-toolkit", "rich"], code: "https://github.com/shlmt/Guy" },
      { name: "FlightsAngular", desc: { he: "תכנון טיסות דרך ממשק משתמש וצ'אטבוט AI.", en: "Flight planning through a UI and an AI chatbot." }, stack: ["Angular 19", "PrimeNG", "Tailwind"], code: "https://github.com/shlmt/FlightsAngular" },
      { name: "solar-calculator", desc: { he: "פיתוח ללקוח: מחשבון שווי גג להקמת מערכת סולארית.", en: "Built for a client: a roof-value calculator for solar systems." }, stack: ["HTML", "CSS", "JavaScript"], demo: "https://solar-calculator-09gk.onrender.com/", code: "https://github.com/shlmt/solar-calculator" },
      { name: "WebApi_Shop", desc: { he: "REST API ב-.NET בארכיטקטורת שכבות, עם בדיקות יחידה ואינטגרציה.", en: "A layered .NET REST API with unit & integration tests." }, stack: ["ASP.NET Core", "Entity Framework", "SQL Server", "AutoMapper", "Swagger"], code: "https://github.com/shlmt/WebApi_Shop" },
      { name: "emotions-detector", desc: { he: "תוסף Chrome לזיהוי רגשות עם face-api.js.", en: "A Chrome extension for emotion detection with face-api.js." }, stack: ["JavaScript", "face-api.js", "Chrome Extension"], code: "https://github.com/shlmt/emotions-detector-emoji-selector" },
      { name: "HtmlCrawler", desc: { he: "ספריית C# לפענוח HTML ושאילתות לפי CSS selectors.", en: "A C# library for HTML parsing and CSS-selector queries." }, stack: ["C#", ".NET", "Regex"], code: "https://github.com/shlmt/HtmlCrawler" }
    ]
  },

  /* ---------- skills (toolbox) ---------- */
  skills: [
    { key: "languages", color: "main", items: ["Python", "TypeScript", "JavaScript", "C#", "Java", "SQL", "C", "C++"] },
    { key: "frontend", color: "learn", items: ["React", "Next.js", "Angular", "Redux Toolkit", "RTK Query", "MobX", "Tailwind CSS", "PrimeReact", "PrimeNG", "Angular Material", "MUI", "HTML", "CSS"] },
    { key: "backend", color: "free", items: ["Node.js", "Express", "NestJS", ".NET Core", "Entity Framework", "Flask", "SignalR", "REST", "GraphQL", "WebSockets"] },
    { key: "ai", color: "pink", items: ["LangChain", "LangGraph", "CrewAI", "MCP", "OpenAI API", "Gemini API", "RAG", "Agents", "pydantic-ai", "Machine Learning", "Computer Vision", "Deep Learning"] },
    { key: "data", color: "teach", items: ["SQL Server", "PostgreSQL", "PostGIS", "MySQL", "MongoDB", "Firebase", "ArcGIS"] },
    { key: "tools", color: "cyan", items: ["Git", "GitHub Actions", "GitHub Copilot", "Docker", "Kubernetes", "AWS", "Render", "Postman", "Swagger", "Playwright", "NUnit", "VS Code API"] },
    { key: "core", color: "ink", items: ["OOP", "Design Patterns", "Algorithms", "Data Structures", "Graph Theory", "TDD"] }
  ],

  /* ---------- interface text ---------- */
  ui: {
    he: {
      title: "שולמית פרידמן · מפתחת Full Stack ו-AI",
      nav: { route: "git log", projects: "branches", toolbox: "dependencies", merge: "git merge" },
      navM: { route: "המסלול", projects: "פרויקטים", toolbox: "ארגז כלים", merge: "צור קשר" },
      ctaLog: "תראו את ההיסטוריה", about: "about.md",
      line: "קו 2023 → היום",
      board: { dest: "יעד", platform: "רציף", status: "סטטוס", onTime: "בזמן", boarding: "עולים עכשיו" },
      ride: "עלו לרכבת",
      route: { title: "המסלול", sub: "עבודה מימין, לימודים והוראה משמאל. הרכבת נוסעת איתכם.", work: "עבודה", learn: "לימודים והוראה", all: "הכל", more: "פרטים", less: "פחות", now: "היום", start: "Hello, World", initTitle: "Initial commit", initCode: "print(\"Hello, Python (now coronavirus era)\")", initMsg: "ושם רק התחיל הכיף 😄" },
      projects: { title: "פרויקטים", sub: "קווים שיצאו לדרך ועשו merge למציאות.", more: "עוד branches", all: "כל ה-repositories ב-GitHub", drag: "גררו כרטיס על כרטיס אחר כדי להחליף ביניהם", demo: "דמו חי", code: "קוד", video: "וידאו", stars: "כוכבים" },
      toolbox: { title: "ארגז הכלים", sub: "בחרו קבוצה כדי לסנן. געו בתגית כדי להגדיל אותה.", all: "הכל",
        groups: { languages: "שפות", frontend: "צד לקוח", backend: "צד שרת", ai: "AI", data: "נתונים", tools: "כלים", core: "יסודות" } },
      merge: { title: "בואו נעשה merge", sub: "משהו בצוות שלכם מתנגש. רק פתרון אחד מתקמפל.", current: "Accept Current Change", incoming: "Accept Incoming Change", both: "Accept Both",
        currentNope: "בטוחים? ה-build עדיין אדום.", bothNope: "TypeError: Cannot hire undefined — try Incoming", resolved: "הקונפליקט נפתר. כך מגיעים אליי:", saveContact: "שמירה באנשי קשר", whatsapp: "שליחת הודעה" },
      copy: "העתקה", copied: "הועתק", share: "שיתוף", shared: "הקישור הועתק",
      peek: { hint: "פסס… למעלה יש טרמינל", done: "כבר הייתם שם? נסו sudo" },
      terminalHint: "טרמינל: Ctrl+K", achievements: "הישגים", unlocked: "הישג נפתח",
      footer: "נבנה ב-commit אחד גדול של אהבה. אין cookies, יש easter eggs.", skip: "דלג ←", close: "סגירה"
    },
    en: {
      title: "Shulamit Friedman · Full Stack & AI Developer",
      nav: { route: "git log", projects: "branches", toolbox: "dependencies", merge: "git merge" },
      navM: { route: "Route", projects: "Projects", toolbox: "Toolbox", merge: "Contact" },
      ctaLog: "Read the history", about: "about.md",
      line: "Line 2023 → now",
      board: { dest: "Destination", platform: "Platform", status: "Status", onTime: "On time", boarding: "Boarding now" },
      ride: "Board the train",
      route: { title: "The route", sub: "Work on the left, learning & teaching on the right. The train rides along with you.", work: "Work", learn: "Learning & teaching", all: "All", more: "Details", less: "Less", now: "Now", start: "Hello, World", initTitle: "Initial commit", initCode: "print(\"Hello, Python (coronavirus era)\")", initMsg: "it only got more interesting from there 😄" },
      projects: { title: "Projects", sub: "Branches that made it into the real world.", more: "More branches", all: "All repositories on GitHub", drag: "Drag a card onto another to swap them", demo: "Live demo", code: "Code", video: "Video", stars: "stars" },
      toolbox: { title: "Toolbox", sub: "Pick a group to filter. Touch a tag to zoom in.", all: "All",
        groups: { languages: "Languages", frontend: "Front end", backend: "Back end", ai: "AI", data: "Data", tools: "Tools", core: "Core" } },
      merge: { title: "Let's merge", sub: "Your team has a conflict. Only one resolution compiles.", current: "Accept Current Change", incoming: "Accept Incoming Change", both: "Accept Both",
        currentNope: "Sure? The build is still red.", bothNope: "TypeError: Cannot hire undefined — try Incoming", resolved: "Conflict resolved. Here's how to reach me:", saveContact: "Save contact", whatsapp: "Send a message" },
      copy: "Copy", copied: "Copied", share: "Share", shared: "Link copied",
      peek: { hint: "psst… there's a terminal up there", done: "Been there? Try sudo" },
      terminalHint: "Terminal: Ctrl+K", achievements: "Achievements", unlocked: "Achievement unlocked",
      footer: "Built in one big commit of love. No cookies, plenty of easter eggs.", skip: "skip →", close: "Close"
    }
  }
};
