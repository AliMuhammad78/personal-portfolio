cat > README.md <<'EOF'
<div align="center">

# Muhammad Ali Saagar — Personal Portfolio

### AI/ML Engineer · Aspiring MLOps Engineer · Full-Stack Developer

A modern, full-stack professional portfolio featuring a custom content management system, dynamic project case studies, academic records, professional credentials, and an authenticated administration interface.

<br />

<a href="https://personal-portfolio-eight-delta-i1boka6x0z.vercel.app">
  <img src="https://img.shields.io/badge/EXPLORE_LIVE_PORTFOLIO-B7F34A?style=for-the-badge&logo=vercel&logoColor=101C17" alt="Explore Live Portfolio" />
</a>

<br /><br />

![Next.js](https://img.shields.io/badge/Next.js-16-101C17?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-1D3328?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-1D3328?style=for-the-badge&logo=typescript&logoColor=3178C6)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-101C17?style=for-the-badge&logo=tailwindcss&logoColor=06B6D4)
![Supabase](https://img.shields.io/badge/Supabase-1D3328?style=for-the-badge&logo=supabase&logoColor=3ECF8E)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-101C17?style=for-the-badge&logo=postgresql&logoColor=white)
![Motion](https://img.shields.io/badge/Motion-Animations-B7F34A?style=for-the-badge&logoColor=101C17)
![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-101C17?style=for-the-badge&logo=vercel&logoColor=white)

<br />

<a href="https://github.com/AliMuhammad78">
  <img src="https://img.shields.io/badge/GitHub-101C17?style=for-the-badge&logo=github&logoColor=white" alt="GitHub" />
</a>
<a href="https://www.linkedin.com/in/muhammad-ali-saagar-91294a290">
  <img src="https://img.shields.io/badge/LinkedIn-0077B5?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn" />
</a>
<a href="https://www.kaggle.com/ali98muhammad45">
  <img src="https://img.shields.io/badge/Kaggle-20BEFF?style=for-the-badge&logo=kaggle&logoColor=white" alt="Kaggle" />
</a>
<a href="https://www.youtube.com/@TechyBits20121">
  <img src="https://img.shields.io/badge/YouTube-FF0000?style=for-the-badge&logo=youtube&logoColor=white" alt="YouTube" />
</a>

<br /><br />

**Development:** Completed &nbsp; · &nbsp; **Deployment:** Live &nbsp; · &nbsp; **Content:** Dynamically Managed

</div>

---

## Live Website

<div align="center">

### [Visit My Professional Portfolio](https://personal-portfolio-eight-delta-i1boka6x0z.vercel.app)

Explore my projects, technical expertise, professional experience, academic journey, certifications, programming collections, and educational resources.

</div>

The portfolio is deployed on Vercel, with Supabase providing its PostgreSQL database, authentication, storage, and dynamic content management infrastructure.

---

## About the Project

This project is a database-driven professional portfolio designed to present my journey from pre-medical education to Computer Science, software engineering, data science, artificial intelligence, and production AI.

Rather than building a conventional static portfolio, I developed a full-stack application that separates presentation from content management.

The platform allows me to manage portfolio content through a dedicated administration interface without modifying the frontend source code every time I complete a new project, earn a certificate, or update my professional profile.

The application combines modern frontend engineering, dynamic server-side rendering, structured content management, authentication, database authorization, and cloud storage.

## Portfolio at a Glance

The initial migrated portfolio content includes:

<div align="center">

| Featured Projects | Other Projects | Code Collections | Credential Groups | Learning Playlists |
| :---: | :---: | :---: | :---: | :---: |
| **13** | **15** | **33** | **20** | **6** |

</div>

These collections can be expanded dynamically through the content management system.

---

## Public Portfolio

| Page | Description |
| --- | --- |
| **Home** | Professional introduction, featured projects, technical expertise, achievements, statistics, and personal journey. |
| **Projects** | Filterable project collection with featured and additional projects. |
| **Project Details** | Structured technical case studies and individual project documentation. |
| **Experience** | Client applications, professional contributions, ongoing experience, and practical development. |
| **Skills** | Technical disciplines, technologies, applied skills, academic foundations, and current learning. |
| **Education** | Academic journey, semester-wise performance, coursework, and computing foundations. |
| **Certifications** | Professional specializations, individual course certificates, previews, and verification links. |
| **Code Gallery** | Programming exercises, algorithms, implementations, and technical collections. |
| **Learning** | Educational video playlists and selected learning resources. |
| **Contact** | Professional connections, social platforms, and inquiry interface. |

## Technical Project Case Studies

Project detail pages are designed to support more than a basic title and description.

Depending on the available project documentation, a case study can include:

- Project overview
- Problem statement
- Proposed solution
- System architecture
- Implementation workflow
- Technologies used
- Dataset and preprocessing
- Model architecture and training approach
- Evaluation metrics
- Screenshots and demonstration videos
- GitHub repository links
- Challenges and lessons learned
- Contributions
- Limitations and future improvements

Sections are displayed according to the available project data.

---

## Custom Content Management System

The portfolio includes a dedicated authenticated administration interface for managing its content.

### Content Management Features

- Create new content records.
- Edit existing content.
- Save unpublished drafts.
- Publish and unpublish records.
- Restore editable drafts from published content.
- Manage content ordering.
- Permanently delete individual or selected records.
- Upload and preview media.
- Manage project screenshots and demonstration media.
- Add professional credentials and verification links.
- Update professional branding and contact information.
- Configure public visibility settings.

### Supported Collections

```text
Profile
Projects
Certifications
Skills
Education
Experience
Playlists
Documents
Settings
```

Content updates are separated from source code updates, allowing published portfolio information to change without requiring a new application deployment.

## Draft and Publication Workflow

```mermaid
flowchart LR
    A[Create or edit content] --> B[Private draft]
    B --> C[Validate content]
    C --> D[Publish]
    D --> E[Published record]
    E --> F[Filtered public view]
    F --> G[Public portfolio]
    E --> H[Unpublish]
    H --> I[Remove public version]

    classDef forest fill:#1D3328,stroke:#B7F34A,color:#F4F5EF;
    classDef lime fill:#B7F34A,stroke:#101C17,color:#101C17;

    class A,B,C,E,F,H,I forest;
    class D,G lime;
```

The private draft remains editable independently of the published website content.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | Next.js, React |
| Programming | TypeScript, JavaScript |
| Styling | Tailwind CSS, custom CSS |
| Animation | Motion |
| Icons | Lucide |
| Backend | Next.js Server Components, Server Actions |
| Authentication | Supabase Auth |
| Database | PostgreSQL, Supabase |
| Authorization | Server-side administrator checks, Row Level Security |
| Storage | Supabase Storage |
| Development | Git, GitHub, VS Code, WSL |
| Deployment | Vercel |

## System Architecture

```mermaid
flowchart TD

    V[Public Visitor]
    A[Authorized Administrator]

    V --> P[Public Portfolio]
    A --> AUTH[Authentication and Authorization]

    P --> R[Server Components]
    AUTH --> CMS[Content Management System]

    CMS --> SA[Server Actions]
    SA --> DB[(PostgreSQL Database)]

    DB --> VIEW[Privacy-filtered Public View]
    VIEW --> R

    CMS --> STORAGE[Supabase Storage]
    STORAGE --> P

    classDef forest fill:#1D3328,stroke:#B7F34A,color:#F4F5EF;
    classDef lime fill:#B7F34A,stroke:#101C17,color:#101C17;

    class P,R,CMS,SA,AUTH,DB,VIEW,STORAGE forest;
    class V,A lime;
```

The application uses separate public and administrative data access paths.

Public pages retrieve published content through a filtered, read-only database view, while authorized administrative operations use the original content table.

## Security and Privacy Design

The application incorporates multiple authorization and privacy mechanisms:

- Verified authentication sessions.
- Administrator membership checks.
- Independent server-side authorization.
- Supabase Row Level Security policies.
- Private draft and published content separation.
- Restricted public database access.
- Privacy-filtered public records.
- Administrator-controlled storage operations.
- Private and public media separation.
- Publication validation for recognized restricted storage references.
- Environment-based configuration.
- Explicit confirmation for permanent deletion.
- Generic not-found responses for unauthorized dashboard requests.

These mechanisms provide layered access controls. Publicly published information and public storage assets must still be reviewed before publication.

---

## Visual Design

The portfolio follows a forest-inspired visual identity, combining deep green backgrounds, acid-lime accents, ivory sections, and restrained motion.

<div align="center">

| Color | Hex | Purpose |
| --- | --- | --- |
| Deep Forest | `#101C17` | Primary background |
| Forest Green | `#1D3328` | Cards and navigation |
| Acid Lime | `#B7F34A` | Interactive elements and highlights |
| Ivory | `#F4F5EF` | Light sections and contrast |
| Soft Grey | `#A6ADA7` | Secondary text |
| Forest Border | `#304238` | Borders and dividers |

</div>

### Frontend Features

- Responsive layouts for desktop, tablet, and mobile.
- Animated and accessible navigation.
- Dark and ivory section contrast.
- Interactive project cards.
- Project search and filtering.
- Grid and list views.
- Progressive image presentation.
- Certificate previews.
- Academic performance visualization.
- Technical skill categorization.
- Integrated educational playlists.
- Reduced-motion support.
- Loading states and dynamic content rendering.

---

## Project Structure

```text
personal-portfolio/
│
├── public/
│   ├── images/
│   └── documents/
│
├── src/
│   ├── app/
│   │   ├── projects/
│   │   ├── experience/
│   │   ├── skills/
│   │   ├── education/
│   │   ├── certifications/
│   │   ├── code/
│   │   ├── learning/
│   │   ├── contact/
│   │   ├── admin/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   │
│   ├── components/
│   │   ├── layout/
│   │   ├── projects/
│   │   └── admin/
│   │
│   ├── lib/
│   │   ├── portfolio/
│   │   ├── supabase/
│   │   └── auth.ts
│   │
│   └── proxy.ts
│
├── scripts/
├── supabase/
├── .env.example
├── .gitignore
├── next.config.ts
├── package.json
├── tsconfig.json
└── README.md
```

---

## Getting Started

### Prerequisites

- A compatible Node.js installation
- npm
- Git
- A configured Supabase project

### 1. Clone the repository

For users with repository access:

```bash
git clone https://github.com/AliMuhammad78/personal-portfolio.git
cd personal-portfolio
```

### 2. Install dependencies

```bash
npm ci
```

### 3. Configure environment variables

```bash
cp .env.example .env.local
```

Configure the following variables using your own Supabase project:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

The repository does not include actual credentials, private migration exports, or personal data backups.

A fresh Supabase project also requires the database schema, publication functions, public privacy view, administrator allowlist, and storage policies. Environment variables alone do not initialize those resources.

### 4. Start the development server

```bash
npm run dev
```

Open `http://localhost:3000`.

### 5. Validate TypeScript

```bash
npx tsc --noEmit
```

### 6. Create a production build

```bash
npm run build
```

### 7. Start the production server

```bash
npm run start
```

---

## Deployment Architecture

The application is deployed on Vercel through its GitHub integration, while Supabase provides the PostgreSQL database, authentication, and storage backend.

```mermaid
flowchart LR
    LOCAL[Local Development] --> GIT[GitHub]
    GIT --> VERCEL[Vercel Deployment]
    VERCEL <--> SUPABASE[Supabase Cloud]

    classDef forest fill:#1D3328,stroke:#B7F34A,color:#F4F5EF;
    classDef lime fill:#B7F34A,stroke:#101C17,color:#101C17;

    class LOCAL,GIT,SUPABASE forest;
    class VERCEL lime;
```

Source code changes can trigger new deployments, while published content changes are managed independently through the administration interface.

### Production Environment

| Service | Role |
| --- | --- |
| GitHub | Version control and source code management |
| Vercel | Full-stack Next.js hosting and deployment |
| Supabase Auth | Administrator authentication |
| PostgreSQL | Portfolio content and publication states |
| Supabase Storage | Public media and private asset management |

**Live Website:** [personal-portfolio-eight-delta-i1boka6x0z.vercel.app](https://personal-portfolio-eight-delta-i1boka6x0z.vercel.app)

---

## Future Improvements

- Enhanced content analytics.
- Additional project case studies and demonstrations.
- Expanded educational content.
- Further accessibility and performance improvements.
- Extended media management.
- Improved content revision and backup workflows.
- Continued development in MLOps, agentic AI, and bioinformatics-related projects.

## Developer

<div align="center">

### Muhammad Ali Saagar

**AI/ML Engineer | Aspiring MLOps Engineer | Full-Stack Developer**

Final-year Computer Science student at the University of Gujrat, exploring intelligent systems, deep learning, computer vision, software engineering, and production AI.

[Live Portfolio](https://personal-portfolio-eight-delta-i1boka6x0z.vercel.app) ·
[GitHub](https://github.com/AliMuhammad78) ·
[LinkedIn](https://www.linkedin.com/in/muhammad-ali-saagar-91294a290) ·
[Kaggle](https://www.kaggle.com/ali98muhammad45) ·
[YouTube](https://www.youtube.com/@TechyBits20121)

---

*From mathematical foundations to intelligent systems.*

</div>
EOF

echo "SUCCESS: Live portfolio README updated."
