/**
 * Single source of truth for Sriram prasath V S's portfolio content (v11).
 * Verified facts only — leave optional URL strings as "" to hide their button.
 */
const PORTFOLIO_DATA = {
  profile: {
    wordmark: "Sriram prasath V S",
    fullName: "Sriram prasath V S",
    roleShort: "KPR Institute · Coimbatore",
    location: "Coimbatore, Tamil Nadu, India",
    locationShort: "Coimbatore, IN",
    statusText: "B.E. CSE · OPEN TO 2026 INTERNSHIPS",
    photoFile: "profile.jpg",
    email: "sriramprasath92@gmail.com",
    githubUrl: "https://github.com/SriramprasathVS",
    linkedinUrl: "", // Add your LinkedIn URL here to reveal the button
    resumeUrl: "resume.pdf",
    copyrightYear: "2026",
    roles: [
      "Data Science Intern · BizLogix",
      "SQL & MySQL Developer",
      "Python & Streamlit Builder",
      "B.E. CSE · KPR Institute"
    ],
    pitch:
      "Computer Science Engineering student in Coimbatore focused on reliable SQL querying, relational schema design, and Python data applications."
  },

  heroStats: [
    { value: 8.1, decimals: 1, suffix: "", label: "CGPA (Sem IV)" },
    { value: 2, decimals: 0, suffix: "", label: "Internships" },
    { value: 15, decimals: 0, prefix: "Top ", suffix: "", label: "Hackathon" },
    { value: 4, decimals: 0, suffix: "", label: "Certifications" }
  ],

  experience: {
    index: "02 / 06 · Field Experience",
    heading: "Experience",
    items: [
      {
        id: "bizlogix",
        company: "BizLogix",
        badge: "Intern – Data Science",
        track: "data-science",
        tone: "accent",
        period: "03 Jun 2026 – 20 Jun 2026",
        location: "Tidel Park (Phase 1), Coimbatore",
        bullets: [
          "Selected as Intern – Data Science for practical training and project exposure in Data Science.",
          "Scheduled at BizLogix branch office, Tidel Park (Phase 1), Coimbatore."
        ],
        chips: ["Data Science", "Practical Training"],
        // Add verified tools/deliverables later if desired.
        letterUrl: "" // Optional: set to "bizlogix-letter.pdf" when uploaded
      },
      {
        id: "asvam",
        company: "ASVAM Infotech Pvt. Ltd.",
        badge: "Internship",
        track: "sql-db",
        tone: "neutral",
        period: "Dec 2025 – Jan 2026",
        location: "Coimbatore, Tamil Nadu",
        bullets: [
          "Wrote, tested, and optimized SQL queries in MySQL and MySQL Workbench to support structured data retrieval and database operations.",
          "Applied SDLC practices across development, debugging, and testing workflows."
        ],
        chips: ["MySQL", "MySQL Workbench", "SQL"],
        letterUrl: ""
      }
    ],
    summaryStrip: [
      { value: "2", label: "Internships" },
      { value: "Data Science & SQL", label: "Focus" },
      { value: "Coimbatore, TN", label: "Location" }
    ]
  },

  projects: {
    index: "03 / 06 · The Lab",
    heading: "Projects",
    items: [
      {
        id: "credit-card-risk",
        number: "01",
        title: "Credit Card Risk Prediction",
        subtitle: "Web Application · Machine Learning",
        date: "",
        bannerType: "risk",
        summary:
          "Built a web application predicting credit card default risks with Python, Streamlit, and machine learning, implementing data processing, risk-scoring workflows, and interactive customer risk analysis.",
        modules: ["Data Processing", "Risk Scoring", "Customer Analysis"],
        tags: ["Python", "Streamlit", "Machine Learning"],
        flowNodes: ["Input Features", "Risk Scoring (ML)", "Streamlit UI"],
        architecture: [
          {
            step: "01",
            title: "Input Features",
            detail: "Collects structured customer credit attributes required for default-risk evaluation."
          },
          {
            step: "02",
            title: "Data Processing (Python)",
            detail: "Prepares and normalizes input fields in Python prior to scoring."
          },
          {
            step: "03",
            title: "Risk Scoring (ML)",
            detail: "Evaluates default-risk classification through a machine learning scoring workflow."
          },
          {
            step: "04",
            title: "Interactive UI (Streamlit)",
            detail: "Surfaces interactive customer risk analysis in a clean Streamlit web interface."
          }
        ],
        codeUrl: "",
        demoUrl: ""
      },
      {
        id: "inventory-management",
        number: "02",
        title: "Inventory Management",
        subtitle: "Industry-Based Application",
        date: "Mar 2026 – Apr 2026",
        bannerType: "inventory",
        summary:
          "Developed stock management and warehouse tracking modules backed by designed MySQL schemas and queries for product cataloging, stock updates, and inventory workflows.",
        modules: ["Product Cataloging", "Stock Updates", "Warehouse Tracking"],
        tags: ["MySQL", "SQL", "Warehouse Tracking"],
        flowNodes: ["Product Catalog", "MySQL Schema", "Warehouse Tracking"],
        architecture: [
          {
            step: "01",
            title: "Product Catalog",
            detail: "Structures product records and reference identifiers for consistent inventory entry."
          },
          {
            step: "02",
            title: "Relational Schema (MySQL)",
            detail: "Models linked product, stock, and warehouse tables inside MySQL."
          },
          {
            step: "03",
            title: "Stock Updates (SQL)",
            detail: "Uses tested SQL queries to record stock movements and retrieve current inventory."
          },
          {
            step: "04",
            title: "Warehouse Tracking",
            detail: "Supports day-to-day warehouse tracking and operational inventory workflows."
          }
        ],
        codeUrl: "",
        demoUrl: ""
      }
    ]
  },

  skills: {
    index: "04 / 06 · My Toolkit",
    heading: "Skills",
    hint: "Click any skill to inspect where I applied it.",
    groups: [
      {
        category: "Languages",
        icon: "code",
        context: "Core programming and structured query languages.",
        items: ["Python", "Java", "C++", "SQL"]
      },
      {
        category: "Databases",
        icon: "database",
        context: "Relational schema design and query operations.",
        items: ["MySQL"]
      },
      {
        category: "Tools",
        icon: "wrench",
        context: "Daily database administration and coding workspace.",
        items: ["MySQL Workbench", "VS Code"]
      },
      {
        category: "Platforms",
        icon: "layers",
        context: "Interactive Python web application deployment.",
        items: ["Streamlit"]
      }
    ]
  },
  // Secondary resume skills (commented out until ready to defend live):
  // JavaScript, TypeScript, React, HTML, CSS, REST APIs, Git, GitHub

  skillUsage: {
    Python: {
      category: "Languages",
      monogram: "Py",
      description: "Used in Credit Card Risk Prediction for data processing and risk-scoring workflows.",
      actions: [{ label: "Open Project →", href: "#projects", highlight: "proj-credit-card-risk" }]
    },
    SQL: {
      category: "Languages",
      monogram: "SQ",
      description: "Used in ASVAM Infotech Internship and Inventory Management for querying and updates.",
      actions: [
        { label: "Experience →", href: "#experience", highlight: "exp-asvam" },
        { label: "Projects →", href: "#projects", highlight: "proj-inventory-management" }
      ]
    },
    MySQL: {
      category: "Databases",
      monogram: "MY",
      description: "Used in ASVAM Infotech Internship and Inventory Management schema design.",
      actions: [
        { label: "Experience →", href: "#experience", highlight: "exp-asvam" },
        { label: "Projects →", href: "#projects", highlight: "proj-inventory-management" }
      ]
    },
    "MySQL Workbench": {
      category: "Tools",
      monogram: "MW",
      description: "Used during ASVAM Infotech Internship to write, test, and optimize SQL queries.",
      actions: [{ label: "Experience →", href: "#experience", highlight: "exp-asvam" }]
    },
    Streamlit: {
      category: "Platforms",
      monogram: "ST",
      description: "Used in Credit Card Risk Prediction to build the interactive risk analysis interface.",
      actions: [{ label: "Open Project →", href: "#projects", highlight: "proj-credit-card-risk" }]
    },
    Java: {
      category: "Languages",
      monogram: "JV",
      description: "Core language listed on resume. Ready to apply in software engineering roles.",
      actions: [{ label: "Credentials →", href: "#credentials", highlight: "" }]
    },
    "C++": {
      category: "Languages",
      monogram: "C+",
      description: "Core language listed on resume (paired with C Programming certification via Infosys Springboard).",
      actions: [{ label: "Credentials →", href: "#credentials", highlight: "" }]
    },
    "VS Code": {
      category: "Tools",
      monogram: "VS",
      description: "Primary development editor and workspace across coursework and projects.",
      actions: [{ label: "Projects →", href: "#projects", highlight: "" }]
    }
  },

  credentials: {
    index: "05 / 06 · Trophy Shelf",
    heading: "Credentials",
    achievementsHeading: "Achievements",
    achievements: [
      {
        badge: "Top 15",
        icon: "trophy",
        title: "National Level Hackathon, Bits & Bytes",
        meta: "Noida"
      },
      {
        badge: "1st Place",
        icon: "medal",
        title: "E-Poster Presentation, KCT",
        meta: "Coimbatore"
      },
      {
        badge: "Round 1 Qualifier",
        icon: "star",
        title: "Nexera National Level Hackathon, CIT",
        meta: "Coimbatore"
      }
    ],
    certificationsHeading: "Certifications",
    certifications: [
      {
        title: "C Programming",
        issuer: "Infosys Springboard",
        tag: "Programming",
        verifyUrl: ""
      },
      {
        title: "Python for Data Science",
        issuer: "Cognitive Class",
        tag: "Data Science",
        verifyUrl: ""
      },
      {
        title: "MongoDB Data Modeling Skills for Developers",
        issuer: "MongoDB",
        tag: "Databases",
        verifyUrl: ""
      },
      {
        title: "AWS AI Practitioner",
        issuer: "Udacity (part of Accenture)",
        tag: "Cloud & AI",
        verifyUrl: ""
      }
    ]
  },

  education: {
    index: "06 / 07 · Academics",
    heading: "Education",
    degree: {
      institution: "KPR Institute of Engineering and Technology, Coimbatore",
      program: "B.E. Computer Science Engineering",
      period: "Aug 2024 – May 2028",
      score: "8.1",
      suffix: "/ 10.0 CGPA (till SEM IV)",
      pct: "81%"
    },
    school: {
      institution: "Jaycee Higher Secondary School, Coimbatore",
      rows: [
        { label: "HSC (12th) · Mar 2024", score: "92%", pct: "92%" },
        { label: "SSLC (10th) · May 2022", score: "84%", pct: "84%" }
      ]
    }
  },

  contact: {
    index: "06 / 06 · Say Hello",
    status: "Open to Data Engineering & Software Internships",
    subjects: [
      "Internship Opportunity",
      "Project Discussion",
      "Collaboration"
    ]
  },

  sqlTabs: [
    {
      id: "profile",
      label: "profile.sql",
      table: "sriram_prasath",
      columns: ["field", "value"],
      rows: [
        ["name", "Sriram prasath V S"],
        ["degree", "B.E. CSE · KPR Institute"],
        ["period", "Aug 2024 – May 2028"],
        ["cgpa", "8.1 (till SEM IV)"],
        ["location", "Coimbatore, Tamil Nadu"],
        ["email", "sriramprasath92@gmail.com"]
      ]
    },
    {
      id: "highlights",
      label: "highlights.sql",
      table: "career_highlights",
      columns: ["metric", "record"],
      rows: [
        ["internships", "2 (BizLogix, ASVAM Infotech)"],
        ["projects", "2 (ML & MySQL)"],
        ["hackathon", "Top 15 · Bits & Bytes (Noida)"],
        ["certifications", "4 verified credentials"]
      ]
    },
    {
      id: "skills",
      label: "skills.sql",
      table: "verified_skills",
      columns: ["category", "technologies"],
      rows: [
        ["Languages", "Python, Java, C++, SQL"],
        ["Databases", "MySQL"],
        ["Tools", "MySQL Workbench, VS Code"],
        ["Platforms", "Streamlit"]
      ]
    },
    {
      id: "experience",
      label: "experience.sql",
      table: "internships",
      columns: ["organization", "role_and_period"],
      rows: [
        ["BizLogix", "Intern – Data Science · 03–20 Jun 2026"],
        ["ASVAM Infotech Pvt. Ltd.", "Internship (SQL/MySQL) · Dec 2025–Jan 2026"]
      ]
    }
  ]
};
