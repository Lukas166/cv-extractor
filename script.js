/* ============================================================
   CVInsight — script.js
   All CV extraction and UI logic. No external AI APIs.
   All processing is done locally in the browser.
   ============================================================ */

'use strict';

/* ============================================================
   SECTION HEADER PATTERNS (bilingual)
   ============================================================ */
const SECTION_PATTERNS = {
  education: /^(education|pendidikan|riwayat\s*pendidikan|academic\s*background|academic\s*qualifications?|latar\s*belakang\s*pendidikan)/i,
  experience: /^(experience|work\s*experience|professional\s*experience|employment|work\s*history|pengalaman|pengalaman\s*kerja|riwayat\s*pekerjaan|riwayat\s*karir|karir|karier)/i,
  skills: /^(skills?|technical\s*skills?|core\s*competenc|competenc|keahlian|keterampilan|kemampuan|kompetensi)/i,
  softskills: /^(soft\s*skills?|personal\s*skills?|interpersonal|karakter|kepribadian)/i,
  languages: /^(languages?|foreign\s*languages?|bahasa(?!\s+pemrograman|\s+inggris|\s+indonesia|\s+asing\s+lain)|kemampuan\s*bahasa)/i,
  certifications: /^(certifications?|licen[sc]es?|credentials?|sertifikasi|sertifikat|lisensi|penghargaan\s*&\s*sertifikasi)/i,
  projects: /^(projects?|personal\s*projects?|proyek|pengalaman\s*proyek|portofolio\s*proyek)/i,
  summary: /^(summary|profile|objective|about\s*me|professional\s*summary|ringkasan|profil|tentang\s*saya|deskripsi\s*diri|pernyataan\s*profesional)/i,
};

/* ============================================================
   REGEX PATTERNS FOR FIELD EXTRACTION
   ============================================================ */
const RE = {
  email:    /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/,
  phone:    /(?:\+?62[\s\-]?|0)(?:8[1-9][0-9][\s\-]?[0-9]{3,4}[\s\-]?[0-9]{3,5}|2[0-9]{7,10}|[3-7][0-9]{6,10})|(?:\+1[\s\-]?)?(?:\([0-9]{3}\)|[0-9]{3})[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}|\+44[\s\-]?[0-9]{4}[\s\-]?[0-9]{6}|\+[1-9][0-9]{0,2}[\s\-]?[0-9]{4,14}/,
  linkedin: /linkedin\.com\/in\/([a-zA-Z0-9\-_.]+)|linkedin[:\s]+(?:https?:\/\/)?linkedin\.com\/in\/([a-zA-Z0-9\-_.]+)/i,
  portfolio:/(?:github\.com\/|gitlab\.com\/|behance\.net\/|dribbble\.com\/|portfolio:\s*|website:\s*|web:\s*)([a-zA-Z0-9\-_./]+)/i,
  url:      /https?:\/\/[^\s<>"{}|\\^[\]`]+/g,
  domicile: /(?:(?:domisili|domicile|address|alamat|kota|city|location|lokasi|tinggal\s*di|berdomisili\s*di)\s*[:\-]?\s*)([A-Za-z,\s]+)/i,
  yearRange:/(?:(?:january|february|march|april|may|june|july|august|september|october|november|december|januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|aug|sep|oct|nov|dec)\s+)?\b(19|20)\d{2}\b\s*[-–—]\s*(?:(?:january|february|march|april|may|june|july|august|september|october|november|december|januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|jun|jul|aug|sep|oct|nov|dec)\s+)?\b(?:(19|20)\d{2}\b|(?:present|sekarang|current|now))/i,
  yearSingle:/\b(20|19)\d{2}\b/,
  gpa:      /(?:ipk|gpa|nilai|grade)\s*[:\-]?\s*([0-9]\.[0-9]{1,2})/i,
};

/* ============================================================
   SAMPLE CV DATA
   ============================================================ */
const SAMPLES = {
  en: `Alexandra Rivera
Senior Software Engineer

Email: alexandra.rivera@email.com
Phone: +1 (415) 555-0192
Location: San Francisco, CA
LinkedIn: linkedin.com/in/alexandrarivera
Portfolio: github.com/alex-rivera

SUMMARY
Results-driven software engineer with 7+ years of experience building scalable web applications and distributed systems. Passionate about clean code, developer tooling, and open source contribution.

EDUCATION
Bachelor of Science in Computer Science
University of California, Berkeley | 2013 – 2017
GPA: 3.85 / 4.00

Master of Science in Software Engineering
Stanford University | 2017 – 2019
GPA: 3.90 / 4.00

WORK EXPERIENCE
Senior Software Engineer — Stripe, Inc.
San Francisco, CA | January 2022 – Present
- Architected and led development of a real-time fraud detection pipeline processing 50M+ transactions/day.
- Reduced API latency by 40% through query optimization and intelligent caching strategies.
- Mentored 5 junior engineers and conducted 200+ code reviews.

Software Engineer — Airbnb
San Francisco, CA | June 2019 – December 2021
- Built scalable microservices for payment processing using Node.js and gRPC.
- Collaborated with product and design teams to ship 3 major platform features.
- Improved test coverage from 62% to 91% across 15 core services.

Software Engineering Intern — Google
Mountain View, CA | June 2017 – August 2017
- Developed internal tooling for performance monitoring using Python and Prometheus.

TECHNICAL SKILLS
Programming: Python, JavaScript/TypeScript, Go, Java, SQL
Frameworks: React, Node.js, Express, Django, FastAPI, gRPC
Cloud & DevOps: AWS (EC2, S3, Lambda, RDS), Docker, Kubernetes, Terraform, CI/CD
Databases: PostgreSQL, Redis, Elasticsearch, MongoDB
Other: REST API, GraphQL, Microservices, System Design, TDD

SOFT SKILLS
Leadership, Mentoring, Problem Solving, Communication, Collaboration, Adaptability, Attention to Detail

LANGUAGES
English (Native), Spanish (Intermediate), Mandarin (Beginner)

CERTIFICATIONS
AWS Certified Solutions Architect – Professional (2023)
Google Cloud Professional Data Engineer (2022)
Certified Kubernetes Administrator (CKA) (2021)

PROJECTS
Realtime Collaborative Editor (2020)
Built a Google Docs-like collaborative text editor using CRDT and WebSockets. Stack: TypeScript, React, Node.js, Redis.

OpenMetrics Dashboard (2019)
Open-source observability dashboard with 1.2k GitHub stars. Stack: Python, Grafana, Prometheus.`,

  id: `Budi Santoso
Analis Data Senior

Email: budi.santoso@email.co.id
Telepon: +62 812-3456-7890
Domisili: Jakarta Selatan, DKI Jakarta
LinkedIn: linkedin.com/in/budisantoso
GitHub: github.com/budi-santoso

PROFIL
Analis data berpengalaman dengan keahlian dalam pengolahan data skala besar, visualisasi data, dan pengembangan model prediktif. Berkomitmen memberikan wawasan berbasis data yang mendukung keputusan bisnis strategis.

PENDIDIKAN
Sarjana Statistika
Universitas Indonesia | 2014 – 2018
IPK: 3.72 / 4.00

Magister Ilmu Data
Institut Teknologi Bandung | 2019 – 2021
IPK: 3.85 / 4.00

PENGALAMAN KERJA
Data Analyst Senior — Gojek
Jakarta, Indonesia | Februari 2022 – Sekarang
- Membangun pipeline ETL otomatis yang mengolah 20 juta baris data transaksi per hari menggunakan Apache Spark dan Airflow.
- Mengembangkan dashboard analitik real-time menggunakan Tableau dan Power BI untuk tim manajemen C-level.
- Meningkatkan akurasi model prediksi permintaan driver sebesar 18% menggunakan XGBoost.

Data Analyst — Tokopedia
Jakarta, Indonesia | Agustus 2018 – Januari 2022
- Menganalisis perilaku pengguna dari 10 juta+ pengguna aktif bulanan untuk optimasi konversi.
- Membuat laporan otomatis menggunakan Python dan Google Sheets API, menghemat 15 jam kerja per minggu.
- Memimpin proyek segmentasi pelanggan menggunakan K-Means Clustering.

KETERAMPILAN TEKNIS
Bahasa Pemrograman: Python, R, SQL, Scala
Analitik & ML: Pandas, NumPy, Scikit-learn, TensorFlow, XGBoost, PySpark
Visualisasi: Tableau, Power BI, Matplotlib, Seaborn, Plotly
Cloud & Big Data: Google BigQuery, AWS Redshift, Apache Spark, Airflow, dbt
Database: PostgreSQL, MySQL, MongoDB

SOFT SKILLS
Pemecahan Masalah, Komunikasi, Kerja Tim, Manajemen Waktu, Berpikir Analitis, Detail-Oriented

BAHASA
Indonesia (Native), Inggris (Profesional), Mandarin (Dasar)

SERTIFIKASI
Google Professional Data Engineer (2023)
AWS Certified Data Analytics – Specialty (2022)
Tableau Desktop Specialist (2021)
Microsoft Azure Data Scientist Associate (2022)

PROYEK
Sistem Prediksi Permintaan Real-Time (2022)
Membangun sistem prediksi permintaan driver berbasis ML menggunakan data historis 2 tahun. Stack: Python, Airflow, BigQuery, Looker.

Dashboard Analitik Penjualan (2021)
Dashboard interaktif untuk monitoring KPI penjualan harian menggunakan Dash dan Plotly. Stack: Python, Plotly Dash, PostgreSQL.`,

  en2: `James Whitmore
Product Manager | Strategic Thinker | Growth Driver

james.whitmore@email.com | +44 7700 900123
London, United Kingdom
linkedin.com/in/jameswhitmore | https://jameswhitmore.io

About Me
Product leader with 9 years of experience driving product strategy across SaaS, fintech, and e-commerce. Proven track record of launching products from 0 to 1 and scaling them to millions of users.

Education
Bachelor of Arts in Economics
University of Oxford | 2010 – 2013

Executive MBA (Product & Innovation Track)
London Business School | 2016 – 2018

Work Experience
Head of Product — Revolut
London, UK | March 2021 – Present
- Spearheaded the launch of Revolut's savings product, acquiring 1.2M users in 6 months.
- Managed a cross-functional team of 18 (engineering, design, data, marketing).
- Defined and executed a 3-year product roadmap aligned with €500M ARR growth target.

Senior Product Manager — Deliveroo
London, UK | January 2018 – February 2021
- Owned the restaurant partner onboarding experience, reducing time-to-first-order from 14 days to 4 days.
- Increased restaurant NPS by 22 points through iterative UX improvements.

Product Manager — Skyscanner
Edinburgh, UK | September 2014 – December 2017
- Launched a price alert feature used by 8M+ monthly active users.

Skills
Product Strategy, Roadmap Planning, OKRs, A/B Testing, User Research, Data Analysis, Agile/Scrum, Stakeholder Management

Soft Skills
Leadership, Strategic Thinking, Communication, Negotiation, Empathy, Decision Making

Languages
English (Native), French (Intermediate), German (Basic)

Certifications
Certified Scrum Product Owner (CSPO) — Scrum Alliance, 2020
Product Management Certificate — Pragmatic Institute, 2019

Projects
AI-Powered Budget Planner (2022)
Conceptualised and launched an in-app AI budget planner for Revolut, powered by OpenAI GPT. Reached 400K active users within 3 months.`,

  id2: `Siti Rahayu
UI/UX Designer | Desainer Produk Digital

siti.rahayu@email.co.id | 0857-1234-5678
Yogyakarta, DIY
linkedin.com/in/sitirahayu | behance.net/sitirahayu

TENTANG SAYA
Desainer UI/UX berpengalaman 5 tahun dalam merancang pengalaman digital yang intuitif dan berpusat pada pengguna. Spesialisasi dalam desain aplikasi mobile dan web dengan pendekatan human-centered design.

PENDIDIKAN
Sarjana Desain Komunikasi Visual
Institut Seni Indonesia, Yogyakarta | 2015 – 2019
IPK: 3.68 / 4.00

Diploma Interaction Design
Coursera / Google UX Design Certificate | 2020

PENGALAMAN KERJA
UI/UX Designer Lead — Bukalapak
Yogyakarta / Remote | Januari 2022 – Sekarang
- Memimpin tim desain beranggotakan 4 orang dalam merancang ulang aplikasi mobile Bukalapak (10 juta+ pengguna).
- Mengimplementasikan design system berbasis Figma yang mengurangi waktu desain 30%.
- Melakukan user research dan usability testing dengan 50+ responden per siklus.

UI/UX Designer — Blibli
Jakarta, Indonesia | Juli 2019 – Desember 2021
- Mendesain antarmuka fitur checkout yang meningkatkan konversi sebesar 25%.
- Berkolaborasi dengan tim engineering dan product dalam sprint agile dua mingguan.

Desainer Freelance
2017 – 2019
- Mengerjakan lebih dari 30 proyek desain UI/UX untuk startup lokal dan UMKM.

KEAHLIAN TEKNIS
Design Tools: Figma, Adobe XD, Sketch, InVision, Zeplin
Prototyping: ProtoPie, Principle, Framer
Research: User Interview, Usability Testing, Card Sorting, Heuristic Evaluation
Lainnya: HTML/CSS (dasar), Design System, Atomic Design, WCAG Accessibility

SOFT SKILLS
Kreativitas, Empati, Kolaborasi, Komunikasi Visual, Manajemen Proyek, Berpikir Kritis

BAHASA
Indonesia (Native), Inggris (Profesional), Jawa (Native)

SERTIFIKASI
Google UX Design Certificate (Coursera) — 2020
Figma Advanced Design — 2021
Adobe Certified Expert (ACE) — 2022

PROYEK
Redesain Aplikasi E-Commerce (2023)
Redesain lengkap pengalaman belanja mobile untuk Bukalapak. Metode: Design Thinking, Double Diamond. Tools: Figma, ProtoPie.

Aplikasi Kesehatan Mental (2022)
Desain UI/UX untuk aplikasi kesehatan mental berbasis CBT untuk remaja. Tools: Figma, Maze.

Design System "ClearUI" (2021)
Membangun design system reusable berbasis atomic design untuk tim produk. Tools: Figma, Storybook.`
};

/* ============================================================
   EDUCATION INSTITUTION / DEGREE PATTERNS
   ============================================================ */
const DEGREE_PATTERNS = [
  /\b(bachelor|sarjana|s\.?1|b\.?s\.?|b\.?a\.?|b\.?eng|b\.?sc)\b/i,
  /\b(master|magister|s\.?2|m\.?s\.?|m\.?a\.?|m\.?b\.?a|m\.?eng|m\.?sc)\b/i,
  /\b(doctor|doktor|s\.?3|ph\.?d|d\.?phil|d\.?sc)\b/i,
  /\b(diploma|associate|d\.?3|d\.?4|a\.?s\.?|a\.?a\.?)\b/i,
  /\b(certificate|sertifikat|certification|bootcamp)\b/i,
];

const INSTITUTION_KEYWORDS = /\b(university|universitas|institute|institut|college|school|sekolah|academy|akademi|polytechnic|politeknik|faculty|fakultas|coursera|udemy|dicoding|google|microsoft|aws|coursework)\b/i;

/* ============================================================
   KNOWN TECH SKILLS (seed list for detection)
   ============================================================ */
const TECH_SKILL_SEEDS = new Set([
  // Languages
  'python','javascript','typescript','java','c','c++','c#','go','golang','rust','ruby','php','swift','kotlin','scala','r','matlab','sql','nosql','bash','shell','perl','dart','flutter','elixir',
  // Web
  'html','css','react','reactjs','vue','vuejs','angular','angularjs','svelte','nextjs','next.js','nuxt','gatsby','express','expressjs','nodejs','node.js','django','flask','fastapi','spring','laravel','rails','asp.net',
  // Data
  'pandas','numpy','scikit-learn','sklearn','tensorflow','pytorch','keras','xgboost','lightgbm','spark','pyspark','hadoop','hive','airflow','dbt','mlflow','huggingface',
  // DB
  'postgresql','postgres','mysql','sqlite','mongodb','redis','elasticsearch','cassandra','dynamodb','neo4j','oracle','mssql','bigquery','redshift','snowflake','firestore',
  // Cloud & DevOps
  'aws','azure','gcp','google cloud','docker','kubernetes','k8s','terraform','ansible','jenkins','gitlab ci','github actions','ci/cd','nginx','apache','linux','unix',
  // Tools
  'git','github','gitlab','bitbucket','jira','confluence','slack','figma','sketch','adobe xd','invision','zeplin','postman','swagger','graphql','grpc','rest','soap',
  // BI / Viz
  'tableau','power bi','looker','metabase','grafana','prometheus','kibana','matplotlib','seaborn','plotly','d3.js',
  // Design
  'figma','adobe xd','sketch','invision','protopie','principle','framer','zeplin','storybook',
]);

/* ============================================================
   KNOWN SOFT SKILLS
   ============================================================ */
const SOFT_SKILL_SEEDS = new Set([
  'leadership','mentoring','communication','teamwork','collaboration','problem solving','pemecahan masalah',
  'adaptability','creativity','kreativitas','critical thinking','berpikir kritis','time management',
  'manajemen waktu','detail-oriented','attention to detail','empathy','empati','negotiation','negosiasi',
  'decision making','strategic thinking','project management','manajemen proyek','public speaking',
  'presentation','analytical thinking','berpikir analitis','work ethic','etos kerja','self-motivated',
  'kerja tim','komunikasi','kolaborasi','kreativitas','inovasi','innovation','kepemimpinan',
]);

/* ============================================================
   KNOWN LANGUAGE NAMES
   ============================================================ */
const LANGUAGE_NAMES = new Set([
  'english','inggris','indonesia','indonesian','bahasa indonesia','javanese','jawa','sundanese','sunda',
  'mandarin','chinese','cina','japanese','jepang','korean','korea','arabic','arab','french','prancis',
  'german','jerman','spanish','spanyol','portuguese','portugis','dutch','belanda','italian','italia',
  'russian','rusia','hindi','malay','melayu','thai','thai','vietnamese',
]);

const PROFICIENCY_LABELS = /\b(native|fluent|professional|profesional|proficient|intermediate|basic|beginner|advanced|dasar|menengah|mahir|aktif|pasif|bisnis|working\s*proficiency|limited\s*working\s*proficiency|full\s*professional)\b/i;

/* ============================================================
   UTILITY HELPERS
   ============================================================ */
function cleanLine(line) {
  return line.replace(/\s+/g, ' ').trim();
}

function formatBytes(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

function initials(name) {
  if (!name || name === 'Not available') return '?';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return parts[0].substring(0, 2).toUpperCase();
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function sanitizeText(str) {
  // Preserve \n (0x0A) and \r (0x0D) so section detection still works.
  // Strip other control characters only.
  return String(str)
    .replace(/[\x00-\x09\x0B\x0C\x0E-\x1F\x7F]/g, ' ')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n');
}

/* ============================================================
   TEXT → SECTION MAP
   ============================================================ */
function splitIntoSections(text) {
  const lines = text.split('\n');
  const sections = { _header: [] };
  let current = '_header';

  for (const rawLine of lines) {
    const line = cleanLine(rawLine);
    if (!line) continue;

    // Detect section heading: short line (<=50 chars), no sentence ending, matches pattern
    const isHeading = line.length <= 60 && !line.endsWith('.') && Object.entries(SECTION_PATTERNS).some(([key, re]) => {
      if (re.test(line)) { current = key; sections[key] = sections[key] || []; return true; }
      return false;
    });

    if (!isHeading) {
      sections[current] = sections[current] || [];
      sections[current].push(line);
    }
  }
  return sections;
}

/* ============================================================
   EXTRACT BASIC FIELDS
   ============================================================ */
function extractBasicFields(headerLines, fullText) {
  const headerText = headerLines.join('\n');
  const lookupText = fullText;

  // Email
  const emailMatch = lookupText.match(RE.email);
  const email = emailMatch ? emailMatch[0].toLowerCase() : null;

  // Phone
  const phoneMatch = lookupText.match(RE.phone);
  const phone = phoneMatch ? phoneMatch[0].trim() : null;

  // LinkedIn — extract the full linkedin.com/in/username URL
  const liMatch = lookupText.match(RE.linkedin);
  let linkedin = null;
  if (liMatch) {
    // The regex captures the username in group 1 (or 2 for the alternate branch)
    const username = liMatch[1] || liMatch[2];
    if (username) {
      linkedin = 'https://linkedin.com/in/' + username;
    } else {
      // Fallback: use the full matched string and ensure it starts with https
      const raw = liMatch[0].replace(/^linkedin[:\s]+/i, '').trim();
      linkedin = raw.startsWith('http') ? raw : 'https://' + raw;
    }
  }

  // Portfolio / GitHub / Behance
  const portMatch = lookupText.match(RE.portfolio);
  let portfolio = null;
  if (portMatch) {
    portfolio = portMatch[0].replace(/^[a-z]+:\s*/i, '').trim();
    if (!portfolio.startsWith('http')) portfolio = 'https://' + portfolio;
  }

  // Name: first meaningful line from header that is not a contact field
  const contactSkipRe = /[@+\d\-\/\\|:]/;
  let name = null;
  for (const line of headerLines) {
    const l = cleanLine(line);
    if (!l) continue;
    if (contactSkipRe.test(l)) continue;
    if (l.length > 60) continue;
    if (/^(cv|resume|curriculum\s*vitae)/i.test(l)) continue;
    // Skip lines that are entirely soft-skill or role descriptions > 4 words AND contain pipe separators
    if (/\|/.test(l) && l.split(/\s+/).length > 5) continue;
    name = l.replace(/\s*[|—–-]\s*.+$/, '').trim(); // strip role after separator
    if (name.split(/\s+/).length >= 2 || (name.length > 3 && /^[A-Z][a-z]/.test(name))) break;
    name = null;
  }

  // Domicile
  let domicile = null;
  const domLineRe = /(?:domisili|domicile|address|alamat|kota|city|location|lokasi|tinggal\s*di|berdomisili\s*di)\s*[:\-]?\s*(.+)/i;
  for (const line of headerLines) {
    const m = line.match(domLineRe);
    if (m) { domicile = m[1].trim(); break; }
  }
  if (!domicile) {
    // Fallback: scan full text
    const m = lookupText.match(domLineRe);
    if (m) domicile = m[1].split('\n')[0].trim();
  }
  if (!domicile) {
    // Bare line pattern: "City, Country/State" on its own
    for (const line of headerLines) {
      const l = cleanLine(line);
      if (/^[A-Z][a-zA-Z\s]+,\s*[A-Z][a-zA-Z\s]+$/.test(l) && !contactSkipRe.test(l) && !RE.email.test(l)) {
        domicile = l; break;
      }
    }
  }

  return { name, email, phone, linkedin, portfolio, domicile };
}

/* ============================================================
   EXTRACT EDUCATION
   ============================================================ */
function extractEducation(lines) {
  const entries = [];
  if (!lines || !lines.length) return entries;

  let current = null;

  const pushCurrent = () => {
    if (current && (current.degree || current.institution)) entries.push(current);
  };

  for (const line of lines) {
    const l = cleanLine(line);
    if (!l) continue;

    // Determine if line starts a new entry
    const hasDegree = DEGREE_PATTERNS.some(r => r.test(l));
    const hasInstitution = INSTITUTION_KEYWORDS.test(l);
    const hasYear = RE.yearRange.test(l) || RE.yearSingle.test(l);

    // A line with degree or institution keyword is likely a new entry start.
    // Exception: if there's already a current entry with a degree but no institution yet,
    // treat institution-bearing continuation lines as filling in the missing institution.
    const isContinuationInstitution = hasInstitution && current && current.degree && !current.institution;

    if ((hasDegree || hasInstitution) && !isContinuationInstitution) {
      pushCurrent();
      current = { degree: '', institution: '', period: '', gpa: '', description: [] };

      // Split: "Bachelor of Science — MIT | 2010 - 2014"
      const parts = l.split(/[|—–]/).map(p => p.trim());
      if (hasDegree && !hasInstitution) {
        current.degree = parts[0];
        if (parts[1]) current.institution = parts[1].replace(RE.yearRange, '').replace(RE.yearSingle, '').trim();
      } else if (hasInstitution && !hasDegree) {
        // "University of X, City | 2014 – 2018" or just "University of X"
        current.institution = parts[0].replace(RE.yearRange, '').replace(RE.yearSingle, '').trim();
      } else {
        // Both degree and institution on the same line
        const degreeEnd = l.search(INSTITUTION_KEYWORDS);
        current.degree = l.substring(0, degreeEnd).trim().replace(/[,|—–]$/, '').trim();
        current.institution = l.substring(degreeEnd).trim().replace(RE.yearRange, '').trim();
      }

      // Extract period from the same line (applies to all three cases above)
      const yr = l.match(RE.yearRange) || l.match(RE.yearSingle);
      if (yr) {
        current.period = yr[0];
        // Also strip the period text from institution if it got captured there
        current.institution = current.institution.replace(yr[0], '').replace(/[|,\s]+$/, '').trim();
      }

    } else if (isContinuationInstitution) {
      // Fill in the institution (and period) for the current degree entry
      const parts = l.split(/[|—–]/).map(p => p.trim());
      current.institution = parts[0].replace(RE.yearRange, '').replace(RE.yearSingle, '').trim();
      const yr = l.match(RE.yearRange) || l.match(RE.yearSingle);
      if (yr && !current.period) {
        current.period = yr[0];
        current.institution = current.institution.replace(yr[0], '').replace(/[|,\s]+$/, '').trim();
      }
      if (parts[1] && !current.period) {
        const yr2 = parts[1].match(RE.yearRange) || parts[1].match(RE.yearSingle);
        if (yr2) current.period = yr2[0];
      }

    } else if (current) {
      // Continuation lines
      const gpaM = l.match(RE.gpa);
      if (gpaM) {
        current.gpa = gpaM[1];
        continue;
      }
      if (hasYear && !current.period) {
        current.period = (l.match(RE.yearRange) || l.match(RE.yearSingle) || [''])[0];
        // Remaining text could be institution
        const rest = l.replace(current.period, '').replace(/[|,]/g, '').trim();
        if (rest && !current.institution) current.institution = rest;
        continue;
      }
      if (l.length < 80 && !current.institution && INSTITUTION_KEYWORDS.test(l)) {
        current.institution = l;
      } else if (l.length > 10) {
        current.description.push(l);
      }
    }
  }
  pushCurrent();
  return entries;
}

/* ============================================================
   EXTRACT WORK EXPERIENCE
   ============================================================ */
function extractExperience(lines) {
  const entries = [];
  if (!lines || !lines.length) return entries;

  let current = null;
  const JOB_TITLE_RE = /\b(engineer|developer|designer|manager|analyst|lead|director|officer|consultant|specialist|architect|intern|internship|koordinator|manajer|analis|desainer|pengembang|insinyur|kepala|staf|staff|associate|senior|junior|head|vp|cto|ceo|cfo|principal|research)\b/i;
  const COMPANY_INDICATORS = /\b(inc\.|ltd|llc|co\.|corp|pt\.?|cv\.?|tbk|group|solutions|technologies|tech|software|digital|media|studio|agency|consulting|services|platform|startup|ventures)\b/i;

  const pushCurrent = () => {
    if (current && (current.title || current.company)) entries.push(current);
  };

  for (const line of lines) {
    const l = cleanLine(line);
    if (!l) continue;

    const hasJobTitle = JOB_TITLE_RE.test(l);
    const hasCompany = COMPANY_INDICATORS.test(l);
    const hasYear = RE.yearRange.test(l);
    const isBullet = /^[•\-–—*>]/.test(l);

    if ((hasJobTitle || hasCompany) && !isBullet && l.length < 100) {
      pushCurrent();
      current = { title: '', company: '', location: '', period: '', description: [] };

      // Parse "Job Title — Company" or "Job Title | Company"
      const sepMatch = l.match(/^(.+?)\s*[—–|]\s*(.+)$/);
      if (sepMatch) {
        const left = sepMatch[1].trim();
        const right = sepMatch[2].trim();
        if (JOB_TITLE_RE.test(left)) {
          current.title = left;
          // right may be "Company, Inc." or "Company, Location | Period"
          // Split on pipe only (not comma) to separate company+location from period
          const pipeParts = right.split(/\s*\|\s*/).map(p => p.trim());
          const companyPart = pipeParts[0]; // e.g. "Stripe, Inc." or "Google"
          // Check if the second comma-segment looks like a company suffix (Inc., Ltd etc.)
          const COMPANY_SUFFIX = /^(inc\.?|ltd\.?|llc\.?|co\.?|corp\.?|plc\.?)$/i;
          const companySegments = companyPart.split(',').map(p => p.trim());
          if (companySegments.length > 1 && COMPANY_SUFFIX.test(companySegments[companySegments.length - 1])) {
            // Rejoin: "Stripe, Inc."
            current.company = companySegments.join(', ');
          } else {
            current.company = companySegments[0];
          }
          const yr = right.match(RE.yearRange);
          if (yr) {
            current.period = yr[0];
          }
        } else {
          current.company = left;
          current.title = right;
        }
      } else {
        if (hasJobTitle) current.title = l.replace(RE.yearRange, '').trim();
        else current.company = l;
      }

      const yr = l.match(RE.yearRange);
      if (yr) {
        current.period = yr[0];
        current.title = current.title.replace(yr[0], '').trim();
        current.company = current.company.replace(yr[0], '').trim();
      }

    } else if (current) {
      if (!current.company && hasCompany && !isBullet && l.length < 80) {
        current.company = l.replace(RE.yearRange, '').trim();
        const yr = l.match(RE.yearRange);
        if (yr) current.period = yr[0];
      } else if (!current.period) {
        const yr = l.match(RE.yearRange);
        if (yr) {
          current.period = yr[0];
          // Strip the matched period text and pipe separators, but preserve commas (for "City, State")
          const rest = l.replace(yr[0], '').replace(/\|/g, '').replace(/^\s*[,\s]+|[,\s]+$/g, '').trim();
          if (rest && !current.location) current.location = rest;
        } else if (isBullet) {
          current.description.push(l.replace(/^[•\-–—*>]\s*/, ''));
        } else if (l.length > 5) {
          current.description.push(l);
        }
      } else if (isBullet) {
        current.description.push(l.replace(/^[•\-–—*>]\s*/, ''));
      } else if (l.length > 5 && l.length < 80 && !current.location) {
        // Could be location
        if (/,/.test(l) && !/[.;]$/.test(l)) current.location = l;
        else current.description.push(l);
      } else {
        current.description.push(l);
      }
    }
  }
  pushCurrent();
  return entries;
}

/* ============================================================
   EXTRACT SKILLS
   ============================================================ */
function extractSkills(lines) {
  const skills = [];
  if (!lines) return skills;
  for (const line of lines) {
    const l = cleanLine(line);
    if (!l) continue;
    // Strip label prefix like "Programming: Python, JS"
    const colonIdx = l.indexOf(':');
    const content = colonIdx !== -1 ? l.substring(colonIdx + 1) : l;
    // Split on common delimiters
    const tokens = content.split(/[,|•·;\/\n]/).map(t => t.trim()).filter(t => t.length > 0 && t.length < 50);
    for (const tok of tokens) {
      const clean = tok.replace(/^[\-–—*]\s*/, '').trim();
      if (clean.length > 1 && clean.length < 45) skills.push(clean);
    }
  }
  return [...new Set(skills)];
}

/* ============================================================
   CLASSIFY SKILLS
   ============================================================ */
function classifySkills(rawSkills) {
  const tech = [], soft = [];
  for (const s of rawSkills) {
    const lower = s.toLowerCase();
    if (SOFT_SKILL_SEEDS.has(lower) || [...SOFT_SKILL_SEEDS].some(ss => lower.includes(ss))) {
      soft.push(s);
    } else if (TECH_SKILL_SEEDS.has(lower) || [...TECH_SKILL_SEEDS].some(ts => lower.includes(ts))) {
      tech.push(s);
    } else {
      tech.push(s); // Default to tech
    }
  }
  return { tech: [...new Set(tech)], soft: [...new Set(soft)] };
}

/* ============================================================
   EXTRACT SOFT SKILLS (dedicated section)
   ============================================================ */
function extractSoftSkills(lines) {
  if (!lines) return [];
  return extractSkills(lines);
}

/* ============================================================
   EXTRACT LANGUAGES
   ============================================================ */
function extractLanguages(lines) {
  if (!lines) return [];
  const results = [];
  for (const line of lines) {
    const l = cleanLine(line);
    if (!l) continue;
    const tokens = l.split(/[,|•·;\/\n]/).map(t => t.trim()).filter(Boolean);
    for (const tok of tokens) {
      const profMatch = tok.match(PROFICIENCY_LABELS);
      const lang = tok.replace(PROFICIENCY_LABELS, '').replace(/[()[\]]/g, '').trim();
      if (lang.length > 1 && lang.length < 40) {
        results.push({ language: lang, proficiency: profMatch ? profMatch[0].trim() : '' });
      }
    }
  }
  return results;
}

/* ============================================================
   EXTRACT CERTIFICATIONS
   ============================================================ */
function extractCertifications(lines) {
  if (!lines) return [];
  const results = [];
  for (const line of lines) {
    const l = cleanLine(line);
    if (!l || l.length < 4) continue;
    const year = (l.match(/\b(20|19)\d{2}\b/) || [''])[0];
    const name = l.replace(/\b(20|19)\d{2}\b/, '').replace(/[()[\]\-—–]/g, ' ').replace(/\s+/g, ' ').trim();
    if (name.length > 2) results.push({ name, year });
  }
  return results;
}

/* ============================================================
   EXTRACT PROJECTS
   ============================================================ */
function extractProjects(lines) {
  if (!lines) return [];
  const projects = [];
  let current = null;
  for (const line of lines) {
    const l = cleanLine(line);
    if (!l) continue;
    const isBullet = /^[•\-–—*>]/.test(l);
    const hasYear = RE.yearSingle.test(l) || RE.yearRange.test(l);

    // Heuristic: a project title is a short capitalised line, optionally with a year.
    // Description lines (bullets, long sentences, "Stack:" lines) are continuations.
    const isDescriptionLine = isBullet
      || l.includes('Stack:') || l.includes('Tools:') || l.includes('Metode:')
      || (l.length > 80)
      || (current && !hasYear && /[.!?]$/.test(l) && l.split(/\s+/).length > 8);

    if (!isDescriptionLine && l.length < 80 && /^[A-Z0-9"']/.test(l)) {
      // Start a new project entry
      if (current) projects.push(current);
      const cleanName = l
        .replace(RE.yearRange, '')
        .replace(/\s*\(\s*\)\s*/, '')
        .replace(/\b(19|20)\d{2}\b/, '')
        .replace(/[()]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      current = { name: cleanName || l, description: [] };
    } else if (current) {
      current.description.push(l.replace(/^[•\-–—*>]\s*/, ''));
    } else {
      // No current project — treat as the first project name
      current = { name: l, description: [] };
    }
  }
  if (current) projects.push(current);
  return projects;
}

/* ============================================================
   EXTRACT SUMMARY
   ============================================================ */
function extractSummary(lines) {
  if (!lines || !lines.length) return '';
  return lines.slice(0, 6).join(' ').replace(/\s+/g, ' ').trim();
}

/* ============================================================
   MASTER EXTRACT FUNCTION
   ============================================================ */
function extractCVData(text) {
  const sanitized = sanitizeText(text);
  const sections = splitIntoSections(sanitized);

  const basic = extractBasicFields(sections._header || [], sanitized);

  const educationLines = sections.education || [];
  const experienceLines = sections.experience || [];
  const skillsLines = sections.skills || [];
  const softSkillsLines = sections.softskills || [];
  const languagesLines = sections.languages || [];
  const certLines = sections.certifications || [];
  const projectLines = sections.projects || [];
  const summaryLines = sections.summary || [];

  const rawSkills = extractSkills(skillsLines);
  const { tech: techSkills, soft: softFromTechSection } = classifySkills(rawSkills);
  const dedicatedSoftSkills = extractSoftSkills(softSkillsLines);
  const softSkills = [...new Set([...softFromTechSection, ...dedicatedSoftSkills])];

  return {
    name:         basic.name        || null,
    email:        basic.email       || null,
    phone:        basic.phone       || null,
    domicile:     basic.domicile    || null,
    linkedin:     basic.linkedin    || null,
    portfolio:    basic.portfolio   || null,
    summary:      extractSummary(summaryLines),
    education:    extractEducation(educationLines),
    experience:   extractExperience(experienceLines),
    techSkills,
    softSkills,
    languages:    extractLanguages(languagesLines),
    certifications: extractCertifications(certLines),
    projects:     extractProjects(projectLines),
    rawText:      sanitized,
  };
}

/* ============================================================
   PDF READER (PDF.js)
   ============================================================ */
async function readPDF(file) {
  const pdfjsLib = window['pdfjs-dist/build/pdf'];
  if (!pdfjsLib) throw new Error('PDF.js library not loaded. Check your internet connection.');

  pdfjsLib.GlobalWorkerOptions.workerSrc =
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

  const arrayBuffer = await file.arrayBuffer();
  const typedArray = new Uint8Array(arrayBuffer);
  const pdf = await pdfjsLib.getDocument({ data: typedArray }).promise;

  let fullText = '';
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items
      .map(item => item.str)
      .join('\n');
    fullText += pageText + '\n';
  }
  return fullText;
}

/* ============================================================
   STATE
   ============================================================ */
let state = {
  activeInputTab: 'upload',
  activeResultTab: 'profile',
  uploadedFile: null,
  extractedData: null,
  editMode: false,
};

/* ============================================================
   DOM REFERENCES
   ============================================================ */
const $ = id => document.getElementById(id);

const dom = {
  // Tabs
  tabBtns:     () => document.querySelectorAll('.tab-btn'),
  tabContents: () => document.querySelectorAll('.tab-content'),
  // Upload
  dropZone:    $('dropZone'),
  fileInput:   $('fileInput'),
  filePreview: $('filePreview'),
  fileName:    $('fileName'),
  fileSize:    $('fileSize'),
  removeFile:  $('removeFile'),
  // Paste
  cvTextarea:  $('cvTextarea'),
  charCount:   $('charCount'),
  // Sample
  sampleCards: () => document.querySelectorAll('.sample-card'),
  // Actions
  btnExtract:  $('btnExtract'),
  btnReset:    $('btnReset'),
  alertError:  $('alertError'),
  loadingState:$('loadingState'),
  loadingMsg:  $('loadingMsg'),
  // Results
  emptyState:  $('emptyState'),
  dashboard:   $('resultsDashboard'),
  rtabBtns:    () => document.querySelectorAll('.rtab'),
  rtabContents:() => document.querySelectorAll('.rtab-content'),
  // Dashboard
  avatar:      $('candidateAvatar'),
  cName:       $('candidateName'),
  cContacts:   $('candidateContacts'),
  statsBar:    $('statsBar'),
  profileTbody:() => $('profileTable').querySelector('tbody'),
  eduList:     $('educationList'),
  expList:     $('experienceList'),
  skillsCont:  $('skillsContent'),
  othersCont:  $('othersContent'),
  rawText:     $('rawTextContent'),
  missingBanner:$('missingBanner'),
  missingList: $('missingList'),
  btnCopy:        $('btnCopy'),
  btnExportCSV:   $('btnExportCSV'),
  btnExportJSON:  $('btnExportJSON'),
  btnEditToggle:  $('btnEditToggle'),
  btnEditDone:    $('btnEditDone'),
  editModeBanner: $('editModeBanner'),
};

/* ============================================================
   INPUT TAB SWITCHING
   ============================================================ */
function initInputTabs() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      state.activeInputTab = tab;
      document.querySelectorAll('.tab-btn').forEach(b => { b.classList.toggle('active', b === btn); b.setAttribute('aria-selected', b === btn); });
      document.querySelectorAll('.tab-content').forEach(c => c.classList.toggle('active', c.id === `content-${tab}`));
      clearError();
    });
  });
}

/* ============================================================
   RESULT TAB SWITCHING
   ============================================================ */
function initResultTabs() {
  document.querySelectorAll('.rtab').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.rtab;
      state.activeResultTab = tab;
      document.querySelectorAll('.rtab').forEach(b => b.classList.toggle('active', b === btn));
      document.querySelectorAll('.rtab-content').forEach(c => c.classList.toggle('active', c.id === `rtab-${tab}`));
    });
  });
}

/* ============================================================
   FILE UPLOAD
   ============================================================ */
function initFileUpload() {
  dom.dropZone.addEventListener('click', () => dom.fileInput.click());
  dom.dropZone.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') dom.fileInput.click(); });

  dom.fileInput.addEventListener('change', e => {
    const file = e.target.files[0];
    if (file) handleFile(file);
  });

  dom.dropZone.addEventListener('dragover', e => { e.preventDefault(); dom.dropZone.classList.add('drag-over'); });
  dom.dropZone.addEventListener('dragleave', () => dom.dropZone.classList.remove('drag-over'));
  dom.dropZone.addEventListener('drop', e => {
    e.preventDefault();
    dom.dropZone.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  });

  dom.removeFile.addEventListener('click', () => {
    state.uploadedFile = null;
    dom.filePreview.classList.add('hidden');
    dom.dropZone.classList.remove('hidden');
    dom.fileInput.value = '';
    clearError();
  });
}

function handleFile(file) {
  clearError();
  const ext = file.name.split('.').pop().toLowerCase();
  if (!['pdf', 'txt'].includes(ext)) {
    showError('Only PDF and TXT files are supported.');
    return;
  }
  if (file.size > 10 * 1024 * 1024) {
    showError('File is too large. Maximum size is 10 MB.');
    return;
  }
  state.uploadedFile = file;
  dom.fileName.textContent = file.name;
  dom.fileSize.textContent = formatBytes(file.size);
  dom.filePreview.classList.remove('hidden');
  dom.dropZone.classList.add('hidden');
}

/* ============================================================
   TEXTAREA COUNTER
   ============================================================ */
function initTextarea() {
  dom.cvTextarea.addEventListener('input', () => {
    dom.charCount.textContent = dom.cvTextarea.value.length.toLocaleString();
  });
}

/* ============================================================
   SAMPLE CV BUTTONS
   ============================================================ */
function initSamples() {
  document.querySelectorAll('.sample-card').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.sample;
      dom.cvTextarea.value = SAMPLES[key] || '';
      dom.charCount.textContent = dom.cvTextarea.value.length.toLocaleString();
      // Switch to paste tab so user sees the text
      document.querySelector('[data-tab="paste"]').click();
      clearError();
    });
  });
}

/* ============================================================
   ERROR / LOADING HELPERS
   ============================================================ */
function showError(msg) {
  dom.alertError.textContent = msg;
  dom.alertError.classList.remove('hidden');
}
function clearError() {
  dom.alertError.textContent = '';
  dom.alertError.classList.add('hidden');
}
function setLoading(active, msg = 'Processing CV…') {
  dom.loadingState.classList.toggle('hidden', !active);
  dom.loadingMsg.textContent = msg;
  dom.btnExtract.disabled = active;
}

/* ============================================================
   EXTRACT BUTTON
   ============================================================ */
function initExtract() {
  dom.btnExtract.addEventListener('click', async () => {
    clearError();
    let text = '';

    try {
      if (state.activeInputTab === 'upload') {
        if (!state.uploadedFile) { showError('Please upload a PDF or TXT file first.'); return; }
        setLoading(true, 'Reading file…');
        const ext = state.uploadedFile.name.split('.').pop().toLowerCase();
        if (ext === 'pdf') {
          setLoading(true, 'Parsing PDF pages…');
          text = await readPDF(state.uploadedFile);
        } else {
          text = await state.uploadedFile.text();
        }
      } else {
        text = dom.cvTextarea.value.trim();
        if (!text) { showError('Please paste some CV text first.'); return; }
      }

      if (!text || text.trim().length < 20) {
        showError('The document appears to be empty or could not be read (possibly a scanned image PDF). Please use a text-based PDF or paste the text directly.');
        setLoading(false);
        return;
      }

      setLoading(true, 'Extracting information…');

      // Small async delay to allow UI to repaint
      await new Promise(r => setTimeout(r, 80));

      const data = extractCVData(text);
      state.extractedData = data;

      setLoading(false);
      renderDashboard(data);

    } catch (err) {
      setLoading(false);
      showError('An error occurred: ' + err.message);
      console.error(err);
    }
  });
}


/* ============================================================
   SHARED SVG ICONS
   ============================================================ */
const ICON = {
  delete: `<svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"/></svg>`,
  add:    `<svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd"/></svg>`,
};

/* ============================================================
   RENDER HERO (name + contact chips) — always live
   ============================================================ */
function renderHero(data) {
  const displayName = data.name || 'Unknown Candidate';
  dom.avatar.textContent = initials(displayName);
  dom.cName.textContent = displayName;

  dom.cContacts.innerHTML = '';
  const addChip = (iconSvg, text, href) => {
    const chip = document.createElement('span');
    chip.className = 'contact-chip';
    chip.innerHTML = iconSvg + (href
      ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(text)}</a>`
      : `<span>${escapeHtml(text)}</span>`);
    dom.cContacts.appendChild(chip);
  };
  if (data.email)    addChip(`<svg viewBox="0 0 20 20" fill="currentColor"><path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z"/><path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z"/></svg>`, data.email, `mailto:${data.email}`);
  if (data.phone)    addChip(`<svg viewBox="0 0 20 20" fill="currentColor"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z"/></svg>`, data.phone);
  if (data.domicile) addChip(`<svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd"/></svg>`, data.domicile);
  if (data.linkedin) addChip(`<svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M16.338 16.338H13.67V12.16c0-.995-.017-2.277-1.387-2.277-1.39 0-1.601 1.086-1.601 2.207v4.248H8.014v-8.59h2.559v1.174h.037c.356-.675 1.227-1.387 2.526-1.387 2.703 0 3.203 1.778 3.203 4.092v4.711zM5.005 6.575a1.548 1.548 0 11-.003-3.096 1.548 1.548 0 01.003 3.096zm-1.337 9.763H6.34v-8.59H3.667v8.59zM17.668 1H2.328C1.595 1 1 1.581 1 2.298v15.403C1 18.418 1.595 19 2.328 19h15.34c.734 0 1.332-.582 1.332-1.299V2.298C19 1.581 18.402 1 17.668 1z" clip-rule="evenodd"/></svg>`, 'LinkedIn', data.linkedin);
  if (data.portfolio) addChip(`<svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M12.586 4.586a2 2 0 112.828 2.828l-3 3a2 2 0 01-2.828 0 1 1 0 00-1.414 1.414 4 4 0 005.656 0l3-3a4 4 0 00-5.656-5.656l-1.5 1.5a1 1 0 101.414 1.414l1.5-1.5zm-5 5a2 2 0 012.828 0 1 1 0 101.414-1.414 4 4 0 00-5.656 0l-3 3a4 4 0 105.656 5.656l1.5-1.5a1 1 0 10-1.414-1.414l-1.5 1.5a2 2 0 11-2.828-2.828l3-3z" clip-rule="evenodd"/></svg>`, 'Portfolio', data.portfolio);
}

/* ============================================================
   RENDER STATS BAR — always live
   ============================================================ */
function renderStats(data) {
  dom.statsBar.innerHTML = '';
  const stats = [
    { label: 'Education',      value: data.education.length },
    { label: 'Experience',     value: data.experience.length },
    { label: 'Tech Skills',    value: data.techSkills.length },
    { label: 'Soft Skills',    value: data.softSkills.length },
    { label: 'Languages',      value: data.languages.length },
    { label: 'Certifications', value: data.certifications.length },
    { label: 'Projects',       value: data.projects.length },
  ];
  stats.forEach(s => {
    const el = document.createElement('div');
    el.className = 'stat-item';
    el.innerHTML = `<span class="stat-value">${s.value}</span><span class="stat-label">${s.label}</span>`;
    dom.statsBar.appendChild(el);
  });
}

/* ============================================================
   RENDER MISSING BANNER — always live
   ============================================================ */
function renderMissingBanner(data) {
  const missingFields = [];
  if (!data.name)              missingFields.push('Name');
  if (!data.email)             missingFields.push('Email');
  if (!data.phone)             missingFields.push('Phone');
  if (!data.domicile)          missingFields.push('Location');
  if (!data.linkedin)          missingFields.push('LinkedIn');
  if (!data.education.length)  missingFields.push('Education');
  if (!data.experience.length) missingFields.push('Work Experience');
  if (!data.techSkills.length) missingFields.push('Skills');

  if (missingFields.length) {
    dom.missingBanner.classList.remove('hidden');
    dom.missingList.textContent = ' ' + missingFields.join(', ');
  } else {
    dom.missingBanner.classList.add('hidden');
  }
}

/* ============================================================
   RENDER PROFILE TAB
   ============================================================ */
function renderProfileTab(data) {
  const em = state.editMode;
  const tb = dom.profileTbody();
  tb.innerHTML = '';

  // Field definitions: [label, stateKey, inputType, extraClass]
  const profileFields = [
    ['Full Name', 'name',     'text',     ''],
    ['Email',     'email',    'email',    ''],
    ['Phone',     'phone',    'tel',      ''],
    ['Location',  'domicile', 'text',     ''],
    ['LinkedIn',  'linkedin', 'url',      'edit-input-url'],
    ['Portfolio', 'portfolio','url',      'edit-input-url'],
    ['Summary',   'summary',  'textarea', ''],
  ];

  profileFields.forEach(([label, key, inputType, extraClass]) => {
    const tr = document.createElement('tr');
    const isLink = key === 'linkedin' || key === 'portfolio';
    const val = data[key] || '';

    if (em) {
      // Edit mode: show input/textarea
      const ctrl = inputType === 'textarea'
        ? `<textarea class="edit-input ${extraClass}" data-field="${key}" rows="3">${escapeHtml(val)}</textarea>`
        : `<input type="${inputType}" class="edit-input ${extraClass}" data-field="${key}" value="${escapeHtml(val)}" />`;
      tr.innerHTML = `<td>${escapeHtml(label)}</td><td>${ctrl}</td>`;
    } else {
      // View mode
      let display;
      if (!val) {
        display = `<span class="not-available">Not available</span>`;
      } else if (isLink) {
        display = `<a href="${escapeHtml(val)}" target="_blank" rel="noopener noreferrer">${escapeHtml(val)}</a>`;
      } else {
        display = escapeHtml(val);
      }
      tr.innerHTML = `<td>${escapeHtml(label)}</td><td>${display}</td>`;
    }
    tb.appendChild(tr);
  });

  if (em) {
    // Live bind: update state on input/change
    tb.querySelectorAll('.edit-input').forEach(input => {
      const handler = () => {
        const key = input.dataset.field;
        const val = input.value.trim();
        state.extractedData[key] = val || null;
        // Sync hero (name, contacts) and stats immediately
        renderHero(state.extractedData);
        renderStats(state.extractedData);
        renderMissingBanner(state.extractedData);
      };
      input.addEventListener('input', handler);
      input.addEventListener('change', handler);
    });
  }
}

/* ============================================================
   DELETE SVG BUTTON HELPER
   ============================================================ */
function deleteBtn(title) {
  return `<button class="btn-delete-entry" title="${title}" aria-label="${title}">${ICON.delete}</button>`;
}

/* ============================================================
   RENDER EDUCATION TAB
   ============================================================ */
function renderEducationTab(data) {
  const em = state.editMode;
  dom.eduList.innerHTML = '';

  if (data.education.length === 0 && !em) {
    dom.eduList.innerHTML = '<div class="timeline-empty">No education records found</div>';
    return;
  }

  data.education.forEach((e, idx) => {
    const item = document.createElement('div');
    item.className = em ? 'timeline-item edit-mode-item' : 'timeline-item';

    if (em) {
      item.innerHTML = `
        <div class="timeline-dot"></div>
        <div class="timeline-fields">
          <div class="timeline-field-row">
            <span class="timeline-field-label">Degree</span>
            <input class="edit-input" data-edu="${idx}" data-subfield="degree" value="${escapeHtml(e.degree || '')}" placeholder="Degree / Programme" />
          </div>
          <div class="timeline-field-row">
            <span class="timeline-field-label">Institution</span>
            <input class="edit-input" data-edu="${idx}" data-subfield="institution" value="${escapeHtml(e.institution || '')}" placeholder="University / School" />
          </div>
          <div class="timeline-field-row">
            <span class="timeline-field-label">Period</span>
            <input class="edit-input edit-input-sm" data-edu="${idx}" data-subfield="period" value="${escapeHtml(e.period || '')}" placeholder="2018 – 2022" />
          </div>
          <div class="timeline-field-row">
            <span class="timeline-field-label">GPA / IPK</span>
            <input class="edit-input edit-input-sm" data-edu="${idx}" data-subfield="gpa" value="${escapeHtml(e.gpa || '')}" placeholder="3.80" />
          </div>
        </div>
        ${deleteBtn('Remove this education entry')}`;

      // Bind input changes
      item.querySelectorAll('.edit-input').forEach(inp => {
        inp.addEventListener('input', () => {
          const i = +inp.dataset.edu;
          const sf = inp.dataset.subfield;
          state.extractedData.education[i][sf] = inp.value.trim();
        });
      });

      // Delete entry
      item.querySelector('.btn-delete-entry').addEventListener('click', () => {
        state.extractedData.education.splice(idx, 1);
        renderStats(state.extractedData);
        renderMissingBanner(state.extractedData);
        renderEducationTab(state.extractedData);
      });

    } else {
      item.innerHTML = `
        <div class="timeline-dot"></div>
        <div class="timeline-body">
          <div class="timeline-title">${escapeHtml(e.degree || 'Degree not specified')}</div>
          <div class="timeline-sub">${escapeHtml(e.institution || 'Institution not specified')}</div>
          <div class="timeline-date">${escapeHtml(e.period || '')}${e.gpa ? ` &nbsp;·&nbsp; GPA/IPK: ${escapeHtml(e.gpa)}` : ''}</div>
          ${e.description.length ? `<div class="timeline-desc">${e.description.map(escapeHtml).join('<br>')}</div>` : ''}
        </div>`;
    }
    dom.eduList.appendChild(item);
  });

  if (em) {
    const addBtn = document.createElement('button');
    addBtn.className = 'btn-add-entry';
    addBtn.innerHTML = `${ICON.add} Add Education Entry`;
    addBtn.addEventListener('click', () => {
      state.extractedData.education.push({ degree: '', institution: '', period: '', gpa: '', description: [] });
      renderStats(state.extractedData);
      renderMissingBanner(state.extractedData);
      renderEducationTab(state.extractedData);
      // Focus first input of new entry
      const items = dom.eduList.querySelectorAll('.timeline-item');
      const last = items[items.length - 1];
      if (last) last.querySelector('input')?.focus();
    });
    dom.eduList.appendChild(addBtn);
  }
}

/* ============================================================
   RENDER EXPERIENCE TAB
   ============================================================ */
function renderExperienceTab(data) {
  const em = state.editMode;
  dom.expList.innerHTML = '';

  if (data.experience.length === 0 && !em) {
    dom.expList.innerHTML = '<div class="timeline-empty">No work experience records found</div>';
    return;
  }

  data.experience.forEach((e, idx) => {
    const item = document.createElement('div');
    item.className = em ? 'timeline-item edit-mode-item' : 'timeline-item';

    if (em) {
      // Build description lines
      const descLines = e.description.length
        ? e.description.map((d, di) => `
            <div class="desc-line-row">
              <input class="edit-input" data-exp="${idx}" data-desc="${di}" value="${escapeHtml(d)}" placeholder="Responsibility / achievement" />
              <button class="btn-delete-entry" data-exp="${idx}" data-desc-del="${di}" title="Remove this line" aria-label="Remove line">${ICON.delete}</button>
            </div>`).join('')
        : '';

      item.innerHTML = `
        <div class="timeline-dot"></div>
        <div class="timeline-fields">
          <div class="timeline-field-row">
            <span class="timeline-field-label">Title</span>
            <input class="edit-input" data-exp="${idx}" data-subfield="title" value="${escapeHtml(e.title || '')}" placeholder="Job Title" />
          </div>
          <div class="timeline-field-row">
            <span class="timeline-field-label">Company</span>
            <input class="edit-input" data-exp="${idx}" data-subfield="company" value="${escapeHtml(e.company || '')}" placeholder="Company name" />
          </div>
          <div class="timeline-field-row">
            <span class="timeline-field-label">Location</span>
            <input class="edit-input edit-input-sm" data-exp="${idx}" data-subfield="location" value="${escapeHtml(e.location || '')}" placeholder="City, Country" />
          </div>
          <div class="timeline-field-row">
            <span class="timeline-field-label">Period</span>
            <input class="edit-input edit-input-sm" data-exp="${idx}" data-subfield="period" value="${escapeHtml(e.period || '')}" placeholder="Jan 2020 – Present" />
          </div>
          <div style="margin-top:6px">
            <div class="timeline-field-desc">Responsibilities</div>
            <div class="desc-lines" data-exp-desc="${idx}">${descLines}</div>
            <div style="margin-top:6px">
              <button class="btn-add-entry" data-exp-add-desc="${idx}" style="margin-top:4px;padding:4px 10px;font-size:11px;">
                ${ICON.add} Add line
              </button>
            </div>
          </div>
        </div>
        ${deleteBtn('Remove this work experience entry')}`;

      // Bind subfield inputs
      item.querySelectorAll('[data-subfield]').forEach(inp => {
        inp.addEventListener('input', () => {
          const i = +inp.dataset.exp;
          state.extractedData.experience[i][inp.dataset.subfield] = inp.value.trim();
        });
      });

      // Bind description inputs
      item.querySelectorAll('[data-desc]').forEach(inp => {
        inp.addEventListener('input', () => {
          const i = +inp.dataset.exp;
          const di = +inp.dataset.desc;
          state.extractedData.experience[i].description[di] = inp.value.trim();
        });
      });

      // Delete description lines
      item.querySelectorAll('[data-desc-del]').forEach(btn => {
        btn.addEventListener('click', () => {
          const i = +btn.dataset.exp;
          const di = +btn.dataset.descDel;
          state.extractedData.experience[i].description.splice(di, 1);
          renderExperienceTab(state.extractedData);
        });
      });

      // Add description line
      item.querySelector('[data-exp-add-desc]').addEventListener('click', () => {
        const i = +item.querySelector('[data-exp-add-desc]').dataset.expAddDesc;
        state.extractedData.experience[i].description.push('');
        renderExperienceTab(state.extractedData);
        // Focus newly added desc input
        const descContainer = dom.expList.querySelectorAll(`[data-exp-desc="${i}"]`)[0];
        if (descContainer) {
          const inputs = descContainer.querySelectorAll('input');
          inputs[inputs.length - 1]?.focus();
        }
      });

      // Delete experience entry
      item.querySelector('.btn-delete-entry').addEventListener('click', (ev) => {
        // Make sure we hit the outer delete, not a desc-line delete
        if (ev.target.closest('[data-desc-del]')) return;
        state.extractedData.experience.splice(idx, 1);
        renderStats(state.extractedData);
        renderMissingBanner(state.extractedData);
        renderExperienceTab(state.extractedData);
      });

    } else {
      item.innerHTML = `
        <div class="timeline-dot"></div>
        <div class="timeline-body">
          <div class="timeline-title">${escapeHtml(e.title || 'Role not specified')}</div>
          <div class="timeline-sub">${escapeHtml(e.company || 'Company not specified')}${e.location ? ` &nbsp;·&nbsp; ${escapeHtml(e.location)}` : ''}</div>
          <div class="timeline-date">${escapeHtml(e.period || 'Period not specified')}</div>
          ${e.description.length ? `<div class="timeline-desc"><ul style="list-style:disc;padding-left:16px;margin-top:4px">${e.description.slice(0, 5).map(d => `<li>${escapeHtml(d)}</li>`).join('')}</ul></div>` : ''}
        </div>`;
    }
    dom.expList.appendChild(item);
  });

  if (em) {
    const addBtn = document.createElement('button');
    addBtn.className = 'btn-add-entry';
    addBtn.innerHTML = `${ICON.add} Add Work Experience Entry`;
    addBtn.addEventListener('click', () => {
      state.extractedData.experience.push({ title: '', company: '', location: '', period: '', description: [] });
      renderStats(state.extractedData);
      renderMissingBanner(state.extractedData);
      renderExperienceTab(state.extractedData);
      const items = dom.expList.querySelectorAll('.timeline-item');
      const last = items[items.length - 1];
      if (last) last.querySelector('input')?.focus();
    });
    dom.expList.appendChild(addBtn);
  }
}

/* ============================================================
   RENDER SKILLS TAB
   ============================================================ */
function renderSkillsTab(data) {
  const em = state.editMode;
  dom.skillsCont.innerHTML = '';

  const renderSkillGroup = (title, items, tagClass, stateKey) => {
    const grp = document.createElement('div');
    grp.className = 'skill-group';

    const tagsHtml = items.map((s, si) => `
      <span class="skill-tag ${tagClass}" data-skill-idx="${si}" data-skill-key="${stateKey}">
        ${escapeHtml(s)}
        <span class="tag-delete" title="Remove skill" aria-label="Remove ${escapeHtml(s)}">${ICON.delete}</span>
      </span>`).join('');

    grp.innerHTML = `
      <div class="skill-group-title">${escapeHtml(title)}</div>
      <div class="skill-tags">${tagsHtml}</div>
      <div class="add-skill-row">
        <input type="text" class="edit-input" placeholder="Add skill…" data-skill-add="${stateKey}" />
        <button class="btn-add-inline" data-skill-confirm="${stateKey}">${ICON.add} Add</button>
      </div>`;

    if (em) {
      // Delete skill
      grp.querySelectorAll('.tag-delete').forEach(btn => {
        btn.addEventListener('click', () => {
          const tag = btn.closest('.skill-tag');
          const si = +tag.dataset.skillIdx;
          const key = tag.dataset.skillKey;
          state.extractedData[key].splice(si, 1);
          renderStats(state.extractedData);
          renderMissingBanner(state.extractedData);
          renderSkillsTab(state.extractedData);
        });
      });

      // Add skill (button click or Enter)
      const addInput = grp.querySelector(`[data-skill-add="${stateKey}"]`);
      const addConfirm = grp.querySelector(`[data-skill-confirm="${stateKey}"]`);
      const doAdd = () => {
        const val = addInput.value.trim();
        if (!val) return;
        if (!state.extractedData[stateKey].includes(val)) {
          state.extractedData[stateKey].push(val);
          renderStats(state.extractedData);
          renderMissingBanner(state.extractedData);
          renderSkillsTab(state.extractedData);
        } else {
          addInput.value = '';
        }
      };
      addConfirm.addEventListener('click', doAdd);
      addInput.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); doAdd(); } });
    }

    dom.skillsCont.appendChild(grp);
  };

  if (data.techSkills.length || em) {
    renderSkillGroup('Technical Skills', data.techSkills, 'skill-tag-tech', 'techSkills');
  }
  if (data.softSkills.length || em) {
    renderSkillGroup('Soft Skills', data.softSkills, 'skill-tag-soft', 'softSkills');
  }
  if (!data.techSkills.length && !data.softSkills.length && !em) {
    dom.skillsCont.innerHTML = '<p class="skill-empty">No skills found</p>';
  }
}

/* ============================================================
   RENDER OTHERS TAB (Languages, Certifications, Projects)
   ============================================================ */
function renderOthersTab(data) {
  const em = state.editMode;
  dom.othersCont.innerHTML = '';

  /* ----- Languages ----- */
  const langSec = document.createElement('div');
  langSec.className = 'others-section';
  const langItemsHtml = data.languages.map((l, li) => `
    <li>
      <span class="item-text">${escapeHtml(l.language)}${l.proficiency ? ` <span style="color:var(--text-muted)">(${escapeHtml(l.proficiency)})</span>` : ''}</span>
      <span class="item-delete" data-lang-del="${li}" title="Remove">${ICON.delete}</span>
    </li>`).join('');
  langSec.innerHTML = `
    <div class="others-title">Languages</div>
    <ul class="others-list">${langItemsHtml || '<li style="color:var(--text-muted);font-style:italic;padding-left:0">None</li>'}</ul>
    <div class="add-item-row" id="addLangRow">
      <input type="text" class="edit-input" id="addLangName" placeholder="Language" />
      <input type="text" class="edit-input edit-input-sm" id="addLangProf" placeholder="Proficiency" />
      <button class="btn-add-inline" id="addLangBtn">${ICON.add} Add</button>
    </div>`;

  if (em) {
    langSec.querySelectorAll('[data-lang-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.extractedData.languages.splice(+btn.dataset.langDel, 1);
        renderStats(state.extractedData); renderOthersTab(state.extractedData);
      });
    });
    langSec.querySelector('#addLangBtn').addEventListener('click', () => {
      const name = langSec.querySelector('#addLangName').value.trim();
      const prof = langSec.querySelector('#addLangProf').value.trim();
      if (!name) return;
      state.extractedData.languages.push({ language: name, proficiency: prof });
      renderStats(state.extractedData); renderOthersTab(state.extractedData);
    });
    langSec.querySelector('#addLangName').addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); langSec.querySelector('#addLangBtn').click(); }
    });
  }
  dom.othersCont.appendChild(langSec);

  /* ----- Certifications ----- */
  const certSec = document.createElement('div');
  certSec.className = 'others-section';
  const certItemsHtml = data.certifications.map((c, ci) => `
    <li>
      <span class="item-text">${escapeHtml(c.name)}${c.year ? ` <span style="color:var(--text-muted)">(${escapeHtml(c.year)})</span>` : ''}</span>
      <span class="item-delete" data-cert-del="${ci}" title="Remove">${ICON.delete}</span>
    </li>`).join('');
  certSec.innerHTML = `
    <div class="others-title">Certifications</div>
    <ul class="others-list">${certItemsHtml || '<li style="color:var(--text-muted);font-style:italic;padding-left:0">None</li>'}</ul>
    <div class="add-item-row" id="addCertRow">
      <input type="text" class="edit-input" id="addCertName" placeholder="Certification name" />
      <input type="text" class="edit-input edit-input-sm" id="addCertYear" placeholder="Year" />
      <button class="btn-add-inline" id="addCertBtn">${ICON.add} Add</button>
    </div>`;

  if (em) {
    certSec.querySelectorAll('[data-cert-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.extractedData.certifications.splice(+btn.dataset.certDel, 1);
        renderStats(state.extractedData); renderOthersTab(state.extractedData);
      });
    });
    certSec.querySelector('#addCertBtn').addEventListener('click', () => {
      const name = certSec.querySelector('#addCertName').value.trim();
      const year = certSec.querySelector('#addCertYear').value.trim();
      if (!name) return;
      state.extractedData.certifications.push({ name, year });
      renderStats(state.extractedData); renderOthersTab(state.extractedData);
    });
    certSec.querySelector('#addCertName').addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); certSec.querySelector('#addCertBtn').click(); }
    });
  }
  dom.othersCont.appendChild(certSec);

  /* ----- Projects ----- */
  const projSec = document.createElement('div');
  projSec.className = 'others-section';
  const projItemsHtml = data.projects.map((p, pi) => `
    <li>
      <span class="item-text"><strong>${escapeHtml(p.name)}</strong>${p.description.length ? ` — ${escapeHtml(p.description[0])}` : ''}</span>
      <span class="item-delete" data-proj-del="${pi}" title="Remove">${ICON.delete}</span>
    </li>`).join('');
  projSec.innerHTML = `
    <div class="others-title">Projects</div>
    <ul class="others-list">${projItemsHtml || '<li style="color:var(--text-muted);font-style:italic;padding-left:0">None</li>'}</ul>
    <div class="add-item-row" id="addProjRow">
      <input type="text" class="edit-input" id="addProjName" placeholder="Project name" />
      <input type="text" class="edit-input" id="addProjDesc" placeholder="Short description (optional)" />
      <button class="btn-add-inline" id="addProjBtn">${ICON.add} Add</button>
    </div>`;

  if (em) {
    projSec.querySelectorAll('[data-proj-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.extractedData.projects.splice(+btn.dataset.projDel, 1);
        renderStats(state.extractedData); renderOthersTab(state.extractedData);
      });
    });
    projSec.querySelector('#addProjBtn').addEventListener('click', () => {
      const name = projSec.querySelector('#addProjName').value.trim();
      const desc = projSec.querySelector('#addProjDesc').value.trim();
      if (!name) return;
      state.extractedData.projects.push({ name, description: desc ? [desc] : [] });
      renderStats(state.extractedData); renderOthersTab(state.extractedData);
    });
    projSec.querySelector('#addProjName').addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); projSec.querySelector('#addProjBtn').click(); }
    });
  }
  dom.othersCont.appendChild(projSec);
}

/* ============================================================
   RENDER DASHBOARD — full initial render
   ============================================================ */
function renderDashboard(data) {
  dom.emptyState.classList.add('hidden');
  dom.dashboard.classList.remove('hidden');

  renderHero(data);
  renderStats(data);
  renderProfileTab(data);
  renderEducationTab(data);
  renderExperienceTab(data);
  renderSkillsTab(data);
  renderOthersTab(data);

  // Raw Text
  dom.rawText.textContent = data.rawText;

  renderMissingBanner(data);
}

/* ============================================================
   RE-RENDER ALL EDITABLE TABS (called when edit mode toggles)
   ============================================================ */
function rerenderAllTabs() {
  const data = state.extractedData;
  if (!data) return;
  renderProfileTab(data);
  renderEducationTab(data);
  renderExperienceTab(data);
  renderSkillsTab(data);
  renderOthersTab(data);
  // Apply/remove .edit-mode class on dashboard
  dom.dashboard.classList.toggle('edit-mode', state.editMode);
}

/* ============================================================
   EXPORT: CSV
   ============================================================ */
function exportCSV() {
  if (!state.extractedData) return;
  const d = state.extractedData;

  const csvRows = [];
  const addRow = (category, field, value) => {
    csvRows.push([category, field, value].map(v => `"${String(v || '').replace(/"/g, '""')}"`).join(','));
  };

  csvRows.push('Category,Field,Value');
  addRow('Profile', 'Name', d.name);
  addRow('Profile', 'Email', d.email);
  addRow('Profile', 'Phone', d.phone);
  addRow('Profile', 'Location', d.domicile);
  addRow('Profile', 'LinkedIn', d.linkedin);
  addRow('Profile', 'Portfolio', d.portfolio);
  addRow('Profile', 'Summary', d.summary);

  d.education.forEach((e, i) => {
    addRow(`Education[${i+1}]`, 'Degree', e.degree);
    addRow(`Education[${i+1}]`, 'Institution', e.institution);
    addRow(`Education[${i+1}]`, 'Period', e.period);
    addRow(`Education[${i+1}]`, 'GPA', e.gpa);
  });

  d.experience.forEach((e, i) => {
    addRow(`Experience[${i+1}]`, 'Title', e.title);
    addRow(`Experience[${i+1}]`, 'Company', e.company);
    addRow(`Experience[${i+1}]`, 'Location', e.location);
    addRow(`Experience[${i+1}]`, 'Period', e.period);
    addRow(`Experience[${i+1}]`, 'Description', e.description.join('; '));
  });

  d.techSkills.forEach(s  => addRow('Technical Skills', 'Skill', s));
  d.softSkills.forEach(s  => addRow('Soft Skills', 'Skill', s));
  d.languages.forEach(l   => addRow('Languages', l.language, l.proficiency));
  d.certifications.forEach(c => addRow('Certifications', c.name, c.year));
  d.projects.forEach((p, i) => addRow(`Projects[${i+1}]`, p.name, p.description.join('; ')));

  downloadFile(csvRows.join('\n'), 'cv-extracted.csv', 'text/csv;charset=utf-8;');
}

/* ============================================================
   EXPORT: JSON
   ============================================================ */
function exportJSON() {
  if (!state.extractedData) return;
  const { rawText, ...exportData } = state.extractedData;
  const json = JSON.stringify(exportData, null, 2);
  downloadFile(json, 'cv-extracted.json', 'application/json');
}

/* ============================================================
   COPY
   ============================================================ */
async function copyData() {
  if (!state.extractedData) return;
  const d = state.extractedData;
  const lines = [];
  lines.push('=== CV EXTRACTED DATA ===');
  lines.push(`Name: ${d.name || 'N/A'}`);
  lines.push(`Email: ${d.email || 'N/A'}`);
  lines.push(`Phone: ${d.phone || 'N/A'}`);
  lines.push(`Location: ${d.domicile || 'N/A'}`);
  lines.push(`LinkedIn: ${d.linkedin || 'N/A'}`);
  lines.push(`Portfolio: ${d.portfolio || 'N/A'}`);
  if (d.summary) lines.push(`\nSummary:\n${d.summary}`);
  lines.push('\n--- Education ---');
  d.education.forEach(e => lines.push(`- ${e.degree} | ${e.institution} | ${e.period}${e.gpa ? ` | GPA: ${e.gpa}` : ''}`));
  lines.push('\n--- Work Experience ---');
  d.experience.forEach(e => lines.push(`- ${e.title} @ ${e.company} | ${e.period}`));
  lines.push('\n--- Technical Skills ---');
  lines.push(d.techSkills.join(', ') || 'N/A');
  lines.push('\n--- Soft Skills ---');
  lines.push(d.softSkills.join(', ') || 'N/A');
  lines.push('\n--- Languages ---');
  d.languages.forEach(l => lines.push(`- ${l.language}${l.proficiency ? ` (${l.proficiency})` : ''}`));
  lines.push('\n--- Certifications ---');
  d.certifications.forEach(c => lines.push(`- ${c.name}${c.year ? ` (${c.year})` : ''}`));
  lines.push('\n--- Projects ---');
  d.projects.forEach(p => lines.push(`- ${p.name}`));

  try {
    await navigator.clipboard.writeText(lines.join('\n'));
    const orig = dom.btnCopy.textContent;
    dom.btnCopy.innerHTML = `<svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg> Copied!`;
    setTimeout(() => {
      dom.btnCopy.innerHTML = `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z"/><path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z"/></svg> Copy`;
    }, 2000);
  } catch {
    // Fallback: show text in alert
    showError('Could not copy to clipboard. Please copy manually from the Raw Text tab.');
  }
}

/* ============================================================
   DOWNLOAD HELPER
   ============================================================ */
function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* ============================================================
   EXPORT BUTTON WIRING
   ============================================================ */
function initExports() {
  dom.btnExportCSV.addEventListener('click', exportCSV);
  dom.btnExportJSON.addEventListener('click', exportJSON);
  dom.btnCopy.addEventListener('click', copyData);
}

/* ============================================================
   EDIT MODE — toggle and Done button
   ============================================================ */
function setEditMode(active) {
  state.editMode = active;
  dom.btnEditToggle.classList.toggle('active', active);
  dom.btnEditToggle.setAttribute('aria-pressed', String(active));
  dom.btnEditToggle.innerHTML = active
    ? `<svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg> Done`
    : `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z"/></svg> Edit`;
  dom.editModeBanner.classList.toggle('hidden', !active);
  rerenderAllTabs();
}

function initEditMode() {
  dom.btnEditToggle.addEventListener('click', () => setEditMode(!state.editMode));
  dom.btnEditDone.addEventListener('click', () => setEditMode(false));
}

/* ============================================================
   RESET — clears all state including edit mode
   ============================================================ */
function initReset() {
  dom.btnReset.addEventListener('click', () => {
    // Exit edit mode silently
    if (state.editMode) {
      state.editMode = false;
      dom.btnEditToggle.classList.remove('active');
      dom.btnEditToggle.setAttribute('aria-pressed', 'false');
      dom.btnEditToggle.innerHTML = `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z"/></svg> Edit`;
      dom.editModeBanner.classList.add('hidden');
      dom.dashboard.classList.remove('edit-mode');
    }
    state.uploadedFile = null;
    state.extractedData = null;
    dom.filePreview.classList.add('hidden');
    dom.dropZone.classList.remove('hidden');
    dom.fileInput.value = '';
    dom.cvTextarea.value = '';
    dom.charCount.textContent = '0';
    clearError();
    setLoading(false);
    dom.dashboard.classList.add('hidden');
    dom.emptyState.classList.remove('hidden');
    document.querySelector('[data-rtab="profile"]').click();
  });
}

/* ============================================================
   INIT
   ============================================================ */
function init() {
  initInputTabs();
  initResultTabs();
  initFileUpload();
  initTextarea();
  initSamples();
  initExtract();
  initReset();
  initExports();
  initEditMode();
}

document.addEventListener('DOMContentLoaded', init);
