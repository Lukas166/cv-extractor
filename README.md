# CVInsight — CV Information Extractor

A modern, locally-run web application that helps HR teams and recruiters automatically extract, categorise, and manage candidate information from CVs in various formats.

---

## Features

| Feature | Details |
|---|---|
| **File Upload** | Drag & drop or click to browse — PDF and TXT supported (max 10 MB) |
| **Paste Text** | Directly paste CV text into a textarea |
| **Sample CVs** | 4 built-in fictitious CVs for instant testing (2 English, 2 Indonesian) |
| **Extraction Engine** | Regex-based + section detection — no AI API required |
| **Bilingual Support** | Handles Indonesian and English CV structures |
| **Multiple Education / Experience** | Correctly parses multiple entries per CV |
| **Dashboard** | Candidate profile, timeline views, skill tags, stats, raw text |
| **Export CSV** | Flat CSV with Category, Field, Value columns |
| **Export JSON** | Structured JSON of all extracted fields |
| **Copy Data** | One-click copy of all extracted data as plain text |
| **Reset** | Clears all state and returns to empty state |
| **100% Local** | All processing in the browser — no server, no database, no AI API |

---

## Extracted Fields

### Profile
- Full Name
- Email
- Phone Number
- Domicile / Location
- LinkedIn URL
- Portfolio / GitHub / Behance URL
- Professional Summary

### Education (multiple entries)
- Degree / Programme name
- Institution name
- Period (year range)
- GPA / IPK

### Work Experience (multiple entries)
- Job Title
- Company
- Location
- Period
- Key responsibilities / achievements (bullet points)

### Skills
- Technical Skills (tagged individually)
- Soft Skills (tagged individually)

### Others
- Languages (with proficiency level)
- Certifications (with year)
- Projects (name + description)

---

## Supported CV Structures

The extraction engine recognises the following section headings (case-insensitive):

**English:** Education, Work Experience, Professional Experience, Skills, Technical Skills, Soft Skills, Languages, Certifications, Projects, Summary, About Me

**Indonesian:** Pendidikan, Riwayat Pendidikan, Pengalaman Kerja, Riwayat Pekerjaan, Keterampilan, Keahlian, Soft Skills, Bahasa, Sertifikasi, Proyek, Profil, Tentang Saya

---

## Project Structure

```
cv-extractor/
├── index.html          # Main HTML — two-column layout, all UI components
├── style.css           # IBM Carbon-inspired design system
├── script.js           # All extraction logic and UI interactions
├── examples/
│   ├── cv-alexandra-rivera-en.txt    # Sample: Software Engineer (EN)
│   ├── cv-budi-santoso-id.txt        # Sample: Data Analyst (ID)
│   ├── cv-james-whitmore-en.txt      # Sample: Product Manager (EN)
│   └── cv-siti-rahayu-id.txt         # Sample: UI/UX Designer (ID)
└── README.md
```

---

## Running Locally

The app uses PDF.js from a CDN and must be served over HTTP (not opened as a `file://` URL) to avoid CORS restrictions.

### Option 1 — Python (built-in)
```bash
# Python 3
python -m http.server 8080

# Then open:  http://localhost:8080
```

### Option 2 — Node.js `npx serve`
```bash
npx serve .
# Then open the URL printed in the terminal
```

### Option 3 — VS Code Live Server
Install the [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) extension, right-click `index.html`, and choose **Open with Live Server**.

> **Note:** If you open `index.html` directly as a `file://` URL, PDF parsing will work for TXT files but PDF reading may be blocked by browser security policies.

---

## Usage Guide

1. **Choose an input method** using the three tabs on the left panel:
   - **Upload File** — drag a `.pdf` or `.txt` file onto the drop zone, or click to browse.
   - **Paste Text** — paste the CV content directly.
   - **Sample CV** — click any of the four fictitious candidate cards.

2. **Click "Extract Information"** — the engine parses the text and renders results in the right panel.

3. **Browse results** using the six result tabs:
   - **Profile** — basic contact information table.
   - **Education** — timeline of academic records.
   - **Experience** — timeline of work history.
   - **Skills** — colour-coded tech and soft skill tags.
   - **Others** — languages, certifications, and projects.
   - **Raw Text** — the original text as parsed (for manual verification).

4. **Export or share:**
   - **Copy** — copies all extracted fields as plain text to the clipboard.
   - **CSV** — downloads a flat spreadsheet compatible with Excel / Google Sheets.
   - **JSON** — downloads a structured JSON file for programmatic use.

5. **Reset** clears everything and returns to the initial state.

---

## Limitations

| Limitation | Details |
|---|---|
| **Scanned PDFs** | Image-based PDFs (scanned documents) cannot be read — text layer is required. Use the "Paste Text" tab as a workaround. |
| **Complex PDF layouts** | Multi-column PDFs, heavily formatted documents with tables or graphics may extract text in incorrect order, reducing extraction accuracy. |
| **Non-standard headings** | Section headings that do not match known keywords will not be detected. Use the Raw Text tab to verify. |
| **Ambiguous names** | Candidate names are inferred from the first non-contact line of the document. Single-word names may not be detected reliably. |
| **Accuracy** | Extraction is regex/heuristic-based — not AI. Results should always be verified before use in an HR system. |
| **No persistence** | Extracted data is in-memory only. Refreshing the page clears all data. |
| **Internet required (PDF.js)** | PDF parsing uses PDF.js loaded from a CDN. TXT files work offline; PDF requires a network connection. |

---

## Security & Privacy

- **No data leaves your browser.** All text processing happens entirely on the client side.
- **No cookies, no analytics, no tracking.**
- The only external resource loaded is the PDF.js library from `cdnjs.cloudflare.com`.

---

## Technical Architecture

```
User Input (PDF / TXT / Paste / Sample)
        ↓
Text Extraction
  ├── PDF  → PDF.js (pdfjs-dist 3.11) → raw text
  └── TXT / Paste → direct string
        ↓
splitIntoSections()
  Splits text into named sections using bilingual heading patterns
        ↓
Field Extractors
  ├── extractBasicFields()   → name, email, phone, domicile, linkedin, portfolio
  ├── extractEducation()     → array of education entries
  ├── extractExperience()    → array of experience entries
  ├── extractSkills()        → raw skill tokens
  ├── classifySkills()       → tech vs soft classification
  ├── extractLanguages()     → language + proficiency pairs
  ├── extractCertifications()→ cert name + year
  └── extractProjects()      → project name + description
        ↓
renderDashboard()
  Renders all results into the DOM without page reload
        ↓
Export (CSV / JSON / Copy)
```

---

## Browser Compatibility

Tested on:
- Chrome 120+
- Firefox 121+
- Edge 120+
- Safari 17+

---

## License

This project is provided for educational and demonstration purposes.  
All candidate data in the sample CVs is entirely fictitious.
