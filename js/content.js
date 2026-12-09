/* =====================================================================
   content.js — THE ONLY FILE YOU NEED TO EDIT TO UPDATE THE SITE
   ---------------------------------------------------------------------
   • Every text has { he: "...", en: "..." }.
   • New job / course?   → add an object at the TOP of `commits`.
   • New project?        → add an object at the TOP of `projects`
                           (image goes to assets/projects/).
   • New skill?          → add it to the right group in `skills`.
   Lanes in the graph: 0 = main (work), 1 = learning, 2 = freelance, 3 = teaching
   `short` = the station name on the hero metro map (keep it short)
   ===================================================================== */

window.PORTFOLIO = {
  links: {
    email: "sh7618sh@gmail.com",
    phone: "052-7618052",
    github: "https://github.com/shlmt",
    githubHandle: "shlmt",
    linkedin: "", // add a URL here and a button appears automatically
    cv: { he: "", en: "" } // optional: links to PDF CV per language
  },

  profile: {
    name: { he: "שולמית פרידמן", en: "Shulamit Friedman" },
    first: { he: "שולמית", en: "Shulamit" },
    last: { he: "פרידמן", en: "Friedman" },
    role: { he: "מפתחת Full Stack · AI", en: "Full Stack · AI Developer" },
    tagline: {
      he: "יצירתית, בעלת ידע רב-תחומי, תפיסה מערכתית ושימת לב לפרטים. מונעת על ידי סקרנות אינסופית.",
      en: "Creative, multidisciplinary, system-minded and detail-obsessed. Driven by endless curiosity."
    },
    about: {
      he: "מפתחת Full Stack עם נסיון מוכח בפיתוח מערכות SaaS מורכבות, התמחות בתחום ה-AI, ופורטפוליו עשיר ומגוון. משלבת חשיבת מוצר וחווית משתמש עם תפיסה מערכתית, יצירתיות ושימת לב לפרטים. מונעת על ידי סקרנות אינסופית, חיבור חזק לעולם הפיתוח ומוטיבציה גבוהה להתקדם ולהתפתח.",
      en: "Full-Stack Developer with hands-on experience in end-to-end web systems development. Specializing in Generative AI and Machine Learning, with strong enthusiasm for the domain. Combines creativity and broad knowledge with a system-oriented mindset and keen attention to detail. Highly motivated, driven by endless curiosity and a passion for continuous growth."
    },
    // shown in the hero "git status" card
    status: [
      { he: "On branch main — פתוחה להצעות 🚀", en: "On branch main — open to offers 🚀" },
      { he: "Your team is behind 'shulamit/main' by 1 developer.", en: "Your team is behind 'shulamit/main' by 1 developer." },
      { he: "  (use \"git merge shulamit\" to fast-forward)", en: "  (use \"git merge shulamit\" to fast-forward)" }
    ]
  },

  /* ---------- the career graph (newest first) ---------- */
  commits: [
    {
      lane: 0, branch: "main", date: "2025 → now", type: "feat", scope: "ifrachtech", head: true, short: { he: "Ifrach-Tech", en: "IfrachTech" },
      title: { he: "Full Stack Developer", en: "Full Stack Developer" },
      org: { he: "Ifrach-Tech", en: "IfrachTech" },
      msg: { he: "שותפות בפיתוח מקצה לקצה של מערכת Web לניהול משרדי עו\"ד ב-Production", en: "end-to-end development of a law-office management web system, in production" },
      body: {
        he: [
          "אפיון ופיתוח: תכנון ויישום פיצ'רים מרכזיים — ניהול מסמכים ותיקיות, ישויות מקושרות, מיפוי ועיבוד קבצי PDF וזרימות עבודה דינמיות.",
          "Back End: פיתוח API ב-Python (Flask) מול SQL Server, לוגיקה עסקית מורכבת ואינטגרציה עם שירותי תקשורת חיצוניים.",
          "Front End: React & TypeScript, אופטימיזציה של state עם Redux Toolkit, ו-PrimeReact + Tailwind CSS לממשק רספונסיבי.",
          "AI, DevOps & Automation: עבודה רציפה עם GitHub Copilot, Git, פריסה וניטור ביצועים, ואוטומציה לשליפת מידע עם GitHub Actions ו-Playwright."
        ],
        en: [
          "Feature spec & development: core features incl. document & folder management, linked entities, PDF mapping & processing, and dynamic workflows.",
          "Back End: APIs in Python (Flask) over SQL Server, complex business logic and integration with external communication services.",
          "Front End: React & TypeScript, state optimized with Redux Toolkit, PrimeReact + Tailwind CSS for a responsive UI.",
          "DevOps & Automation: Git, deployment on Render incl. performance monitoring, data-extraction automation with GitHub Actions & Playwright."
        ]
      },
      tags: ["Python", "Flask", "SQL Server", "React", "TypeScript", "Redux Toolkit", "Tailwind", "Playwright", "GitHub Actions"]
    },
    {
      lane: 1, branch: "learn/ai", date: "2025", type: "feat", scope: "ai", short: { he: "AI for Devs", en: "AI for Devs" },
      title: { he: "קורס AI For Developers", en: "AI for Developers Course" },
      org: { he: "יניב ארד", en: "Advanced AI program" },
      msg: { he: "Prompt Engineering, LLM Frameworks, RAG, Agents ו-MCP", en: "Prompt Engineering, LLM Frameworks, RAG, Agents and MCP" },
      body: {
        he: [
          "פרויקט אמצע: Kommiter — תוסף ל-VS Code שמייצר commit messages חכמים.",
          "פרויקט גמר: פלטפורמת Multi-Agent ב-CrewAI ו-MCPs למחזור TDD מלא — מרעיון ועד Production, בארכיטקטורת multi-container עם Docker Compose.",
          "פיתוח מעשי ב-Python ו-JavaScript."
        ],
        en: [
          "Mid-term project: Kommiter — a VS Code extension that writes smart commit messages.",
          "Final project: a Multi-Agent GenAI platform for a complete TDD lifecycle from idea to production, using CrewAI & MCPs, as a multi-container architecture via Docker Compose.",
          "Hands-on development in Python and JavaScript."
        ]
      },
      tags: ["LLM", "RAG", "Agents", "MCP", "CrewAI", "LangChain", "Docker Compose"]
    },
    {
      lane: 0, branch: "main", date: "2024", type: "feat", scope: "castory", short: { he: "Castory", en: "Castory" },
      title: { he: "Front End Developer", en: "Front End Developer" },
      org: { he: "Castory · TopGroup", en: "Castory · TopGroup" },
      url: "https://castory-ai.com/",
      msg: { he: "פרקטיקום בסטארטאפ שמתעד פרויקטי בנייה בצילומי פנורמה ותוכניות אדריכליות", en: "practicum at a startup documenting construction progress with panoramas over architectural plans" },
      body: {
        he: [
          "עבודה בצוות פיתוח במתודולוגיית Agile על פיצ'רים חדשים בצד הלקוח.",
          "ניתוח וייעול ביצועים, שדרוג גרסאות ופתרון באגים מורכבים — שיפור משמעותי בגמישות ובביצועי האתר.",
          "עבודה מול GraphQL API."
        ],
        en: [
          "Agile development team, building new client-side features.",
          "Performance analysis & optimization, version upgrades and complex bug fixing — a significant boost to the site's flexibility and performance.",
          "Working against a GraphQL API."
        ]
      },
      tags: ["React 18", "TypeScript", "MUI", "GraphQL", "Bitbucket", "Agile"]
    },
    {
      lane: 2, branch: "freelance/ichurit", date: "2024", type: "feat", scope: "ichurit", short: { he: "איחורית", en: "ICHURIT" },
      title: { he: "Freelance Full Stack", en: "Freelance Full Stack" },
      org: { he: "איחורית", en: "ICHURIT" },
      url: "https://ichurit.onrender.com?username=demo&password=1234",
      msg: { he: "מערכת לניהול חריגות נוכחות — מאפס ועד הטמעה בבית הספר", en: "attendance-exception system — from zero to deployed at a school" },
      body: {
        he: [
          "אפיון ופיתוח מאפס, קליטת נתונים מ-Excel, הפקת דוחות, הדפסה ושליחה במייל.",
          "הוטמעה בהצלחה בבית הספר הלקוח — 250 תלמידים בשנה וחיסכון של עשרות שעות עבודה."
        ],
        en: [
          "Designed and built from scratch: Excel import, reports, printing and emailing, a streamlined year-opening flow.",
          "Successfully deployed at the client school — 250 students a year, dozens of work hours saved."
        ]
      },
      tags: ["Node.js", "Express", "MongoDB", "JWT", "React", "RTK Query", "PrimeReact"]
    },
    {
      lane: 3, branch: "teach", date: "2023 → now", type: "docs", scope: "teaching", short: { he: "מתרגלת", en: "Teaching" },
      title: { he: "מתרגלת אקדמית", en: "Academic Teaching Assistant" },
      org: { he: "סטודנטים לתכנות, שנה א'", en: "1st-year programming students" },
      msg: { he: "מתרגלת אלגוריתמיקה ב-Java, SQL Server ו-JavaScript", en: "tutoring Java algorithmics, SQL Server and JavaScript" },
      body: {
        he: ["ליווי סטודנטים ועזרה בפתרון בעיות תכנות."],
        en: ["Mentoring students and helping them crack programming problems."]
      },
      tags: ["Java", "SQL Server", "JavaScript"]
    },
    {
      lane: 1, branch: "learn/diploma", date: "2023 – 2024", type: "chore", scope: "education", short: { he: "הנדסאות · 97", en: "Diploma · 97" }, tag: "honors · 97",
      title: { he: "הנדסאית תוכנה מצטיינת", en: "Software Engineering Diploma — with honors" },
      org: { he: "מה\"ט + קמאטק – אולטרה קוד", en: "MAHAT + KamaTech – Ultra Code" },
      msg: { he: "דיפלומת הנדסאי תוכנה מצטיין, בתוספת תוכנית הרחבה בבינה מלאכותית", en: "software engineering diploma + extended program in CS & Machine Learning" },
      body: {
        he: ["התמחות ב-Machine Learning, Computer Vision ו-Deep Learning.", "סיום בהצטיינות, ממוצע 97."],
        en: ["Specialization in Machine Learning, Computer Vision and Deep Learning.", "Graduated with honors — final average 97."]
      },
      tags: ["ML", "Computer Vision", "Deep Learning", "Algorithms", "OOP"]
    },
    {
      lane: 0, branch: "main", date: "init", type: "init", scope: "", root: true, short: { he: "Hello, World", en: "Hello, World" },
      title: { he: "Initial commit", en: "Initial commit" },
      org: { he: "", en: "" },
      msg: { he: "print(\"Hello, Python (now coronavirus era)\") — ושם רק התחיל הכיף 😄", en: "print(\"Hello, Python (coronavirus era)\") — it only got more interesting from there 😄" },
      body: { he: [], en: [] },
      tags: []
    }
  ],

  /* ---------- projects = branches (newest / best first) ---------- */
  projects: [
    {
      id: "ichurit", branch: "feature/ichurit", color: "mint", star: true,
      name: { he: "איחורית", en: "ICHURIT" },
      role: { he: "Freelance · Full Stack", en: "Freelance · Full Stack" },
      desc: {
        he: "מערכת לניהול חריגות נוכחות של תלמידים — קליטה מ-Excel, דוחות, הדפסה ושליחה במייל. רצה בבית ספר אמיתי עם 250 תלמידים בשנה.",
        en: "Attendance-exception management for a school — Excel import, reports, printing & email. Running in a real school with 250 students a year."
      },
      stack: ["Node.js", "Express", "MongoDB", "Mongoose", "React", "RTK Query", "PrimeReact", "JWT", "Postman"],
      image: "assets/projects/ichurit.png",
      demo: "https://ichurit.onrender.com?username=demo&password=1234",
      code: "https://github.com/shlmt/ichurit",
      note: { he: "דמו: demo / 1234", en: "demo login: demo / 1234" }
    },
    {
      id: "agents", branch: "feature/multi-agent-tdd", color: "violet", star: true,
      name: { he: "Multi-Agent TDD Platform", en: "Multi-Agent TDD Platform" },
      role: { he: "פרויקט גמר · GenAI", en: "Final project · GenAI" },
      desc: {
        he: "פלטפורמת Multi-Agent שמובילה מחזור TDD שלם — מרעיון ועד Production. סוכנים ב-CrewAI עם MCPs, בארכיטקטורת multi-container.",
        en: "A multi-agent GenAI platform driving a complete TDD lifecycle — from idea to production. CrewAI agents with MCPs, in a multi-container architecture."
      },
      stack: ["Python", "CrewAI", "MCP", "LLM", "Docker Compose"],
      image: "", demo: "", code: ""
    },
    {
      id: "kommiter", branch: "feature/kommiter", color: "pink",
      name: { he: "KOMMITER", en: "KOMMITER" },
      role: { he: "תוסף VS Code · AI", en: "VS Code extension · AI" },
      desc: {
        he: "תוסף ל-VS Code שמייצר commit messages באופן חכם ומהיר, על בסיס השינויים בקבצים. (כן — האתר הזה הוא בעצם git log 😉)",
        en: "A VS Code extension that writes smart commit messages from your file changes. (Yes — this whole site is basically a git log 😉)"
      },
      stack: ["Python", "LangChain", "TypeScript", "VS Code API"],
      image: "assets/projects/kommiter.png", demo: "",
      code: "https://github.com/shlmt/kommiter"
    },
    {
      id: "smarthome", branch: "feature/smart-home", color: "amber",
      name: { he: "SmartHome Dashboard", en: "SmartHome Dashboard" },
      role: { he: "Full Stack · Real-time", en: "Full Stack · Real-time" },
      desc: {
        he: "דאשבורד אינטראקטיבי לשליטה בזמן אמת בבית חכם.",
        en: "An interactive dashboard for real-time smart-home control."
      },
      stack: [".NET", "SignalR", "React", "MobX", "BackgroundService", "OpenWeather API"],
      image: "assets/projects/smart.png", demo: "",
      code: "https://github.com/shlmt/SmartHouse"
    },
    {
      id: "chat", branch: "feature/chat-app", color: "cyan",
      name: { he: "אפליקציית צ'אט", en: "Chat App" },
      role: { he: "Front End", en: "Front End" },
      desc: {
        he: "צ'אט רספונסיבי עם אימות, קבצים, הקלטה קולית, שיחה עם צ'אטבוט ועוד.",
        en: "A responsive chat with auth, file sharing, voice recording, a chatbot and more."
      },
      stack: ["Angular", "Firebase", "Angular Material", "Guards", "Google/GitHub Auth", "Unit Tests", "Animations"],
      image: "assets/projects/chat.png",
      demo: "https://chatangularfirebase.onrender.com/",
      code: "https://github.com/shlmt/chatApp"
    },
    {
      id: "api", branch: "feature/dotnet-api", color: "violet",
      name: { he: ".NET REST API", en: ".NET REST API" },
      role: { he: "Back End", en: "Back End" },
      desc: {
        he: "API מודולרי עם EF מול MSSQL, ארכיטקטורת שכבות, DI, AutoMapper ובדיקות יחידה ואינטגרציה.",
        en: "A modular API with EF over MSSQL, layered architecture, DI, AutoMapper, unit & integration tests."
      },
      stack: ["ASP.NET Core", "Entity Framework", "MSSQL", "AutoMapper", "DI", "Unit Tests", "Integration Tests"],
      image: "", demo: "",
      code: "https://github.com/shlmt/WebAPI_Shop"
    }
  ],

  /* ---------- skills = package.json ---------- */
  skills: [
    { key: "languages", name: { he: "שפות תכנות", en: "Languages" }, items: ["Python", "TypeScript", "JavaScript", "Java", "C#", "C", "C++"] },
    { key: "web", name: { he: "פיתוח Web", en: "Web" }, items: ["React", "Next.js", "Angular", "Node.js", ".NET Core", "HTML", "CSS"] },
    { key: "ai", name: { he: "בינה מלאכותית", en: "AI" }, items: ["GenAI", "LLM / RAG", "Agents & MCP", "Machine Learning", "Computer Vision", "Deep Learning"] },
    { key: "data", name: { he: "בסיסי נתונים", en: "Databases" }, items: ["SQL Server", "MySQL", "MongoDB"] },
    { key: "tools", name: { he: "כלים", en: "Tools" }, items: ["Git", "GitHub Copilot", "Docker", "Kubernetes", "AWS", "Postman", "Playwright"] },
    { key: "core", name: { he: "עקרונות יסוד", en: "Core" }, items: ["OOP", "Design Patterns", "Algorithms", "Data Structures", "Graph Theory"] }
  ],

  /* ---------- interface strings ---------- */
  ui: {
    he: {
      title: "שולמית פרידמן — git log",
      nav: { log: "git log", branches: "branches", deps: "dependencies", merge: "git merge" },
      hello: "שלום, אני",
      ctaLog: "תראו את ההיסטוריה",
      ctaMerge: "בואו נעשה merge",
      scroll: "גללו כדי לעשות checkout בזמן",
      stats: { commits: "commits", branches: "branches", deps: "dependencies", avg: "ממוצע הנדסאות" },
      logTitle: "git log --graph --author=shulamit",
      logSub: "כל הקריירה, commit אחרי commit. הרכבת היא ה-HEAD — והיא נוסעת איתכם.",
      branchesTitle: "git branch -a",
      branchesSub: "פרויקטים שהתחילו כ-branch ועשו merge למציאות.",
      depsTitle: "cat package.json",
      depsSub: "התלויות שאני מביאה איתי לכל צוות.",
      install: "התקנה",
      mergeTitle: "CONFLICT (content): Merge conflict in team.js",
      mergeSub: "משהו בצוות שלכם מתנגש. יש רק פתרון אחד נכון.",
      acceptCurrent: "Accept Current Change",
      acceptIncoming: "Accept Incoming Change",
      acceptBoth: "Accept Both",
      currentNope: "בטוחים? ה-build עדיין אדום 🔴",
      bothNope: "TypeError: Cannot hire undefined 😅 — נסו את Incoming",
      resolved: "Conflict resolved ✓ — הנה איך מגיעים אליי:",
      demo: "דמו חי",
      code: "קוד",
      copy: "העתק",
      copied: "הועתק!",
      share: "שתפו",
      shared: "הקישור הועתק",
      terminalHint: "נסו את הטרמינל: Ctrl+K",
      achievements: "הישגים",
      footer: "נבנה ב-commit אחד גדול של אהבה. אין cookies, יש easter eggs.",
      skip: "דלג ←",
      viewLive: "פתח",
      about: "about.md"
    },
    en: {
      title: "Shulamit Friedman — git log",
      nav: { log: "git log", branches: "branches", deps: "dependencies", merge: "git merge" },
      hello: "Hi, I'm",
      ctaLog: "Read the history",
      ctaMerge: "Let's merge",
      scroll: "scroll to checkout through time",
      stats: { commits: "commits", branches: "branches", deps: "dependencies", avg: "diploma average" },
      logTitle: "git log --graph --author=shulamit",
      logSub: "The whole career, commit by commit. The train is HEAD — and it rides with you.",
      branchesTitle: "git branch -a",
      branchesSub: "Projects that started as a branch and got merged into reality.",
      depsTitle: "cat package.json",
      depsSub: "The dependencies I ship to every team.",
      install: "install",
      mergeTitle: "CONFLICT (content): Merge conflict in team.js",
      mergeSub: "Something in your team conflicts. There's only one right resolution.",
      acceptCurrent: "Accept Current Change",
      acceptIncoming: "Accept Incoming Change",
      acceptBoth: "Accept Both",
      currentNope: "Are you sure? The build is still red 🔴",
      bothNope: "TypeError: Cannot hire undefined 😅 — try Incoming",
      resolved: "Conflict resolved ✓ — here's how to reach me:",
      demo: "Live demo",
      code: "Code",
      copy: "Copy",
      copied: "Copied!",
      share: "Share",
      shared: "Link copied",
      terminalHint: "Try the terminal: Ctrl+K",
      achievements: "Achievements",
      footer: "Built in one big commit of love. No cookies, plenty of easter eggs.",
      skip: "skip →",
      viewLive: "open",
      about: "about.md"
    }
  }
};
