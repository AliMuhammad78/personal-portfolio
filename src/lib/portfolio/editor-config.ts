import "server-only";

import { randomUUID } from "node:crypto";

import type {
  EditorField,
  EditorSection,
  EditorOption,
} from "@/components/admin/ContentEditor";

import type {
  JsonObject,
  PortfolioCollection,
} from "./types";

// ============================================================
// 01. EDITOR CONFIGURATION TYPES
// ============================================================

export interface EditorConfiguration {
  entryKeySource: string;

  defaultEntryKey?: string;

  initialData: JsonObject;

  sections: EditorSection[];
}

type FieldOptions = Omit<
  Partial<EditorField>,
  "key" | "label" | "type"
>;

// ============================================================
// 02. FIELD GENERATION UTILITIES
// ============================================================

function field(
  type: EditorField["type"],

  key: string,

  label: string,

  options: FieldOptions = {}
): EditorField {
  return {
    key,

    label,

    type,

    ...options,
  };
}

function section(
  id: string,

  title: string,

  fields: EditorField[],

  description?: string
): EditorSection {
  return {
    id,

    title,

    description,

    fields,
  };
}

function option(
  value: string,

  label: string
): EditorOption {
  return {
    value,

    label,
  };
}

// ============================================================
// 03. PROJECT PLACEMENT OPTIONS
// ============================================================

const PROJECT_PLACEMENT_OPTIONS = [
  option(
    "featured",
    "Featured Project"
  ),

  option(
    "other",
    "Other Project"
  ),

  option(
    "gallery",
    "Code Gallery"
  ),
];

// ============================================================
// 04. SKILL CLASSIFICATION OPTIONS
// ============================================================

const SKILL_LEVEL_OPTIONS = [
  option(
    "applied",
    "Applied in Projects"
  ),

  option(
    "studied",
    "Studied"
  ),

  option(
    "learning",
    "Currently Learning"
  ),
];

// ============================================================
// 05. DOCUMENT CATEGORY OPTIONS
// ============================================================

const DOCUMENT_CATEGORY_OPTIONS = [
  option("resume", "Resume"),

  option("transcript", "Academic Transcript"),

  option("certificate", "Certificate"),

  option("project-image", "Project Screenshot"),

  option("project-video", "Project Video"),

  option("profile-image", "Professional Photograph"),

  option("other", "Other Document"),
];

// ============================================================
// 06. PROJECT METRIC FIELDS
// ============================================================

const PROJECT_METRIC_FIELDS: EditorField[] = [
  field(
    "text",
    "name",
    "Metric Name",
    {
      required: true,

      placeholder:
        "e.g. Validation Accuracy, F1 Score, GPU Speedup",
    }
  ),

  field(
    "text",
    "value",
    "Metric Value",
    {
      required: true,

      placeholder:
        "e.g. 99.06%, 0.9905, 4.2x",
    }
  ),

  field(
    "textarea",
    "description",
    "Additional Context",
    {
      rows: 3,

      placeholder:
        "Explain what was measured and under which conditions.",
    }
  ),
];

// ============================================================
// 07. PROJECT MEDIA FIELDS
// ============================================================

const PROJECT_MEDIA_FIELDS: EditorField[] = [
  field(
    "select",
    "type",
    "Media Type",
    {
      required: true,

      options: [
        option("image", "Image"),

        option("video", "Video"),
      ],
    }
  ),

  field(
    "media",
    "url",
    "Media URL or Public Asset Path",
    {
      mediaCategory: "project-image",
      mediaCategorySource: "type",
      mediaCategoryByValue: {
        image: "project-image",
        video: "project-video",
      },

      required: true,

      placeholder:
        "/images/projects/project-preview.webp",

      description:
        "Use an approved public media URL or an existing local website asset.",
    }
  ),

  field(
    "text",
    "caption",
    "Media Caption"
  ),

  field(
    "text",
    "alt",
    "Alternative Text",
    {
      description:
        "Describe the image for accessibility.",
    }
  ),
];

// ============================================================
// 08. DETAILED PROJECT CASE STUDY
// ============================================================

const PROJECT_CASE_STUDY_FIELDS: EditorField[] = [
  field(
    "textarea",
    "overview",
    "Project Overview",
    {
      rows: 5,

      placeholder:
        "Introduce the project, its purpose and intended users.",
    }
  ),

  field(
    "textarea",
    "problemStatement",
    "Problem Statement",
    {
      rows: 6,

      placeholder:
        "Describe the real-world problem addressed by this project.",
    }
  ),

  field(
    "textarea",
    "proposedSolution",
    "Proposed Solution",
    {
      rows: 6,

      placeholder:
        "Explain the system's approach to solving the problem.",
    }
  ),

  field(
    "textarea",
    "architecture",
    "System Architecture",
    {
      rows: 7,

      placeholder:
        "Describe the frontend, backend, database, AI models and communication between components.",
    }
  ),

  field(
    "list",
    "workflow",
    "System Workflow",
    {
      addLabel: "Add Workflow Step",

      itemLabel: "workflow step",

      placeholder:
        "e.g. Receive input video and preprocess frames",
    }
  ),

  field(
    "list",
    "technologies",
    "Case Study Technologies",
    {
      addLabel: "Add Technology",

      placeholder:
        "e.g. PyTorch, OpenCV, FastAPI",
    }
  ),

  field(
    "textarea",
    "dataset",
    "Dataset Information",
    {
      rows: 5,

      placeholder:
        "Describe the dataset source, sample count, classes and data splits.",
    }
  ),

  field(
    "textarea",
    "preprocessing",
    "Data Preprocessing",
    {
      rows: 5,

      placeholder:
        "Describe normalization, resizing, cleaning, augmentation or feature engineering.",
    }
  ),

  field(
    "textarea",
    "modelArchitecture",
    "Model Architecture",
    {
      rows: 6,

      placeholder:
        "Describe the neural network, model layers or ML algorithm used.",
    }
  ),

  field(
    "textarea",
    "trainingApproach",
    "Training Approach",
    {
      rows: 6,

      placeholder:
        "Describe training settings, optimizer, loss function, hyperparameters and training environment.",
    }
  ),

  field(
    "textarea",
    "evaluation",
    "Evaluation & Results",
    {
      rows: 6,

      placeholder:
        "Discuss measured performance, test results, comparisons and limitations.",
    }
  ),

  field(
    "repeat",
    "metrics",
    "Evaluation Metrics",
    {
      itemLabel: "Metric",

      addLabel: "Add Evaluation Metric",

      fields: PROJECT_METRIC_FIELDS,

      defaultItem: {
        name: "",

        value: "",
      },
    }
  ),

  field(
    "repeat",
    "screenshots",
    "Screenshots & Visual Results",
    {
      itemLabel: "Media",

      addLabel: "Add Screenshot or Video",

      generateId: true,

      fields: PROJECT_MEDIA_FIELDS,

      defaultItem: {
        type: "image",

        url: "",
      },
    }
  ),

  field(
    "media",
    "demoVideo",
    "Demonstration Video",
    {
      mediaCategory: "project-video",

      nullable: true,

      description:
        "Use an approved video URL, YouTube link or public asset path.",
    }
  ),

  field(
    "list",
    "challenges",
    "Technical Challenges",
    {
      addLabel: "Add Challenge",

      placeholder:
        "e.g. Small-object detection in low-resolution frames",
    }
  ),

  field(
    "list",
    "lessonsLearned",
    "Lessons Learned",
    {
      addLabel: "Add Lesson",
    }
  ),

  field(
    "list",
    "futureImprovements",
    "Future Improvements",
    {
      addLabel: "Add Improvement",
    }
  ),

  field(
    "list",
    "references",
    "References & Resources",
    {
      itemInputType: "url",

      addLabel: "Add Reference URL",

      placeholder:
        "https://example.com/resource",
    }
  ),
];

// ============================================================
// 09. PROJECT EDITOR CONFIGURATION
// ============================================================

const PROJECT_EDITOR: EditorConfiguration = {
  entryKeySource: "title",

  initialData: {
    title: "",

    category: "",

    placement: "other",

    status: "Completed",

    description: "",

    github: null,

    plannedRepo: null,

    language: null,

    topics: [],

    technologies: [],

    coverImage: null,

    caseStudy: {},
  },

  sections: [
    section(
      "project-information",

      "Project Information",

      [
        field(
          "text",
          "title",
          "Project Title",
          {
            required: true,

            placeholder:
              "e.g. RoadVision AI",
          }
        ),

        field(
          "text",
          "category",
          "Project Category",
          {
            required: true,

            placeholder:
              "e.g. Computer Vision, Full-Stack Development",
          }
        ),

        field(
          "select",
          "placement",
          "Portfolio Placement",
          {
            required: true,

            options:
              PROJECT_PLACEMENT_OPTIONS,
          }
        ),

        field(
          "text",
          "status",
          "Project Status",
          {
            required: true,

            placeholder:
              "Completed, In progress, Delivered",
          }
        ),

        field(
          "textarea",
          "description",
          "Short Project Description",
          {
            rows: 5,

            placeholder:
              "Write the description displayed on the project card.",
          }
        ),
      ],

      "Manage the information displayed in your project listings."
    ),

    section(
      "project-technologies",

      "Technologies & Repository",

      [
        field(
          "text",
          "language",
          "Primary Programming Language",
          {
            nullable: true,

            placeholder:
              "Python, C++, JavaScript, Dart",
          }
        ),

        field(
          "list",
          "technologies",
          "Technology Stack",
          {
            addLabel: "Add Technology",
          }
        ),

        field(
          "list",
          "topics",
          "Repository Topics",
          {
            addLabel: "Add Topic",
          }
        ),

        field(
          "url",
          "github",
          "GitHub Repository",
          {
            nullable: true,
          }
        ),

        field(
          "url",
          "plannedRepo",
          "Planned Repository URL",
          {
            nullable: true,

            description:
              "Only use this when the repository has not been published yet.",
          }
        ),

        field(
          "text",
          "updated",
          "Repository Last Updated",
          {
            nullable: true,

            placeholder:
              "2026-12-27",
          }
        ),
      ]
    ),

    section(
      "project-cover",

      "Project Cover Image",

      [
        field(
          "media",
          "coverImage",
          "Cover Image Path or URL",
          {
            mediaCategory: "project-image",

            nullable: true,

            placeholder:
              "/images/projects/roadvision-ai.webp",
          }
        ),
      ]
    ),

    section(
      "project-case-study",

      "Detailed Project Case Study",

      [
        field(
          "object",
          "caseStudy",
          "Case Study Content",
          {
            fields:
              PROJECT_CASE_STUDY_FIELDS,
          }
        ),
      ],

      "Complete only the sections relevant to the actual project. Do not invent datasets, training results, evaluation metrics or demos."
    ),
  ],
};

// ============================================================
// 10. CERTIFICATE COURSE FIELDS
// ============================================================

const CERTIFICATE_COURSE_FIELDS: EditorField[] = [
  field(
    "text",
    "title",
    "Course or Credential Title",
    {
      required: true,
    }
  ),

  field(
    "text",
    "issuer",
    "Issuing Organization",
    {
      placeholder:
        "DeepLearning.AI, IBM, Google, Cisco",
    }
  ),

  field(
    "url",
    "verifyUrl",
    "Verification URL",
    {
      nullable: true,
    }
  ),

  field(
    "media",
    "preview",
    "Certificate Image or File Path",
    {
      mediaCategory: "certificate",

      nullable: true,

      placeholder:
        "/certificates/example.webp",
    }
  ),

  field(
    "text",
    "issueDate",
    "Issue Date",
    {
      nullable: true,

      placeholder:
        "December 2026",
    }
  ),

  field(
    "text",
    "credentialId",
    "Credential ID",
    {
      nullable: true,
    }
  ),
];

// ============================================================
// 11. CERTIFICATION EDITOR CONFIGURATION
// ============================================================

const CERTIFICATION_EDITOR: EditorConfiguration = {
  entryKeySource: "title",

  initialData: {
    title: "",

    category: "",

    issuer: "",

    status: "Completed",

    credential: null,

    courses: [],
  },

  sections: [
    section(
      "certification-information",

      "Certification Information",

      [
        field(
          "text",
          "title",
          "Certification or Specialization Title",
          {
            required: true,
          }
        ),

        field(
          "text",
          "category",
          "Category",
          {
            required: true,

            placeholder:
              "Machine Learning, Deep Learning, Data Science",
          }
        ),

        field(
          "text",
          "issuer",
          "Issuing Organization"
        ),

        field(
          "text",
          "status",
          "Completion Status",
          {
            required: true,

            placeholder:
              "Completed or In progress",
          }
        ),

        field(
          "textarea",
          "description",
          "Program Description"
        ),
      ]
    ),

    section(
      "program-credential",

      "Main Program Credential",

      [
        field(
          "object",
          "credential",
          "Specialization Certificate",
          {
            nullable: true,

            fields:
              CERTIFICATE_COURSE_FIELDS,

            defaultItem: {
              id: "program-credential",

              title: "",

              verifyUrl: null,

              preview: null,
            },
          }
        ),
      ],

      "Add the main specialization or professional certificate if one has been awarded."
    ),

    section(
      "individual-courses",

      "Individual Courses",

      [
        field(
          "repeat",
          "courses",
          "Course Certificates",
          {
            itemLabel: "Course",

            addLabel: "Add Course",

            generateId: true,

            fields:
              CERTIFICATE_COURSE_FIELDS,

            defaultItem: {
              title: "",

              verifyUrl: null,

              preview: null,
            },
          }
        ),
      ],

      "Add each individual course belonging to the specialization or certification group."
    ),
  ],
};

// ============================================================
// 12. SKILL FIELDS
// ============================================================

const SKILL_FIELDS: EditorField[] = [
  field(
    "text",
    "name",
    "Skill Name",
    {
      required: true,

      placeholder:
        "e.g. PyTorch, React, Linear Algebra",
    }
  ),

  field(
    "select",
    "level",
    "Experience Classification",
    {
      required: true,

      options: SKILL_LEVEL_OPTIONS,
    }
  ),

  field(
    "textarea",
    "description",
    "Additional Information",
    {
      rows: 3,
    }
  ),
];

// ============================================================
// 13. SKILLS EDITOR CONFIGURATION
// ============================================================

const SKILLS_EDITOR: EditorConfiguration = {
  entryKeySource: "title",

  initialData: {
    title: "",

    description: "",

    icon: "",

    skills: [],
  },

  sections: [
    section(
      "skill-group",

      "Skill Group Information",

      [
        field(
          "text",
          "title",
          "Skill Group Title",
          {
            required: true,

            placeholder:
              "e.g. Computer Vision & Deep Learning",
          }
        ),

        field(
          "textarea",
          "description",
          "Group Description"
        ),

        field(
          "text",
          "icon",
          "Icon Identifier",
          {
            placeholder:
              "brain, database, code",

            description:
              "Optional icon name for the future public skill card.",
          }
        ),
      ]
    ),

    section(
      "skills-list",

      "Skills & Technologies",

      [
        field(
          "repeat",
          "skills",
          "Individual Skills",
          {
            itemLabel: "Skill",

            addLabel: "Add Skill",

            generateId: true,

            fields: SKILL_FIELDS,

            defaultItem: {
              name: "",

              level: "studied",
            },
          }
        ),
      ],

      "Distinguish practical experience from studied topics and current learning."
    ),
  ],
};

// ============================================================
// 14. EXPERIENCE EDITOR CONFIGURATION
// ============================================================

const EXPERIENCE_EDITOR: EditorConfiguration = {
  entryKeySource: "title",

  initialData: {
    title: "",

    organization: "",

    type: "",

    status: "In progress",

    description: "",

    startDate: null,

    endDate: null,

    technologies: [],

    responsibilities: [],

    achievements: [],
  },

  sections: [
    section(
      "experience-information",

      "Professional Experience",

      [
        field(
          "text",
          "title",
          "Experience Title",
          {
            required: true,

            placeholder:
              "e.g. Inventory Management Application",
          }
        ),

        field(
          "text",
          "organization",
          "Organization or Client",
          {
            required: true,
          }
        ),

        field(
          "text",
          "type",
          "Experience Type",
          {
            required: true,

            placeholder:
              "Internship, Client Project, Freelance",
          }
        ),

        field(
          "text",
          "status",
          "Current Status",
          {
            required: true,

            placeholder:
              "Delivered, Completed, In progress",
          }
        ),

        field(
          "text",
          "startDate",
          "Start Date",
          {
            nullable: true,
          }
        ),

        field(
          "text",
          "endDate",
          "End Date",
          {
            nullable: true,
          }
        ),

        field(
          "text",
          "location",
          "Location"
        ),

        field(
          "textarea",
          "description",
          "Experience Description",
          {
            rows: 6,
          }
        ),
      ]
    ),

    section(
      "experience-details",

      "Technical Responsibilities & Achievements",

      [
        field(
          "list",
          "technologies",
          "Technologies Used",
          {
            addLabel: "Add Technology",
          }
        ),

        field(
          "list",
          "responsibilities",
          "Responsibilities",
          {
            addLabel: "Add Responsibility",
          }
        ),

        field(
          "list",
          "achievements",
          "Achievements",
          {
            addLabel: "Add Achievement",
          }
        ),

        field(
          "url",
          "verificationUrl",
          "Verification or Reference Link",
          {
            nullable: true,
          }
        ),
      ]
    ),
  ],
};

// ============================================================
// 15. UNIVERSITY SUBJECT FIELDS
// ============================================================

const SUBJECT_FIELDS: EditorField[] = [
  field(
    "text",
    "name",
    "Subject Name",
    {
      required: true,
    }
  ),

  field(
    "textarea",
    "description",
    "Subject Overview",
    {
      rows: 3,
    }
  ),

  field(
    "list",
    "topics",
    "Topics Covered",
    {
      addLabel: "Add Topic",
    }
  ),

  field(
    "number",
    "creditHours",
    "Credit Hours",
    {
      nullable: true,

      min: 0,

      max: 30,

      step: 0.5,
    }
  ),
];

// ============================================================
// 16. SEMESTER FIELDS
// ============================================================

const SEMESTER_FIELDS: EditorField[] = [
  field(
    "number",
    "number",
    "Semester Number",
    {
      required: true,

      min: 1,

      max: 30,

      step: 1,
    }
  ),

  field(
    "text",
    "term",
    "Semester Term",
    {
      required: true,

      placeholder:
        "Fall 2026",
    }
  ),

  field(
    "number",
    "gpa",
    "Semester GPA",
    {
      nullable: true,

      min: 0,

      max: 4,

      step: 0.01,
    }
  ),

  field(
    "select",
    "status",
    "Semester Status",
    {
      required: true,

      options: [
        option(
          "completed",
          "Completed"
        ),

        option(
          "in-progress",
          "In Progress"
        ),

        option(
          "upcoming",
          "Upcoming"
        ),
      ],
    }
  ),

  field(
    "repeat",
    "subjects",
    "University Coursework",
    {
      generateId: true,

      itemLabel: "Subject",

      addLabel: "Add Subject",

      fields: SUBJECT_FIELDS,

      defaultItem: {
        name: "",

        topics: [],
      },
    }
  ),
];

// ============================================================
// 17. EDUCATION EDITOR CONFIGURATION
// ============================================================

const EDUCATION_EDITOR: EditorConfiguration = {
  entryKeySource: "degree",

  defaultEntryKey:
    "academic-journey",

  initialData: {
    degree: "",

    university: "",

    session: "",

    cgpa: null,

    completedCredits: 0,

    semesters: [],
  },

  sections: [
    section(
      "degree-information",

      "University Education",

      [
        field(
          "text",
          "degree",
          "Degree Program",
          {
            required: true,
          }
        ),

        field(
          "text",
          "university",
          "University",
          {
            required: true,
          }
        ),

        field(
          "text",
          "session",
          "Academic Session",
          {
            required: true,

            placeholder:
              "2023–2027",
          }
        ),

        field(
          "number",
          "cgpa",
          "Current CGPA",
          {
            nullable: true,

            min: 0,

            max: 4,

            step: 0.01,
          }
        ),

        field(
          "number",
          "completedCredits",
          "Completed Credit Hours",
          {
            required: true,

            min: 0,

            max: 1000,

            step: 1,
          }
        ),
      ]
    ),

    section(
      "previous-education",

      "Before Computer Science",

      [
        field(
          "text",
          "matric",
          "Matriculation Marks",
          {
            placeholder:
              "1059 / 1100",
          }
        ),

        field(
          "text",
          "intermediate",
          "Intermediate Marks",
          {
            placeholder:
              "1065 / 1100",
          }
        ),

        field(
          "textarea",
          "preMedicalBackground",
          "Pre-Medical Background",
          {
            rows: 5,

            description:
              "Describe foundational biology, inheritance, genetics and your transition toward computer science.",
          }
        ),
      ]
    ),

    section(
      "semester-performance",

      "Semester Performance & Coursework",

      [
        field(
          "repeat",
          "semesters",
          "Academic Semesters",
          {
            itemLabel: "Semester",

            addLabel: "Add Semester",

            fields:
              SEMESTER_FIELDS,

            defaultItem: {
              term: "",

              gpa: null,

              status: "in-progress",

              subjects: [],
            },
          }
        ),
      ],

      "Manage selected coursework and semester-wise academic results without adding private transcript identifiers."
    ),
  ],
};

// ============================================================
// 18. YOUTUBE PLAYLIST EDITOR
// ============================================================

const PLAYLIST_EDITOR: EditorConfiguration = {
  entryKeySource: "title",

  initialData: {
    title: "",

    description: "",

    category: "",

    url: "",

    thumbnail: null,

    videoCount: null,
  },

  sections: [
    section(
      "playlist-information",

      "Educational Playlist",

      [
        field(
          "text",
          "title",
          "Playlist Title",
          {
            required: true,

            placeholder:
              "Theory of Automata and Formal Languages",
          }
        ),

        field(
          "text",
          "category",
          "Subject Category",
          {
            placeholder:
              "Computer Science, AI, Mathematics",
          }
        ),

        field(
          "textarea",
          "description",
          "Playlist Description"
        ),

        field(
          "url",
          "url",
          "YouTube Playlist URL",
          {
            required: true,
          }
        ),

        field(
          "media",
          "thumbnail",
          "Thumbnail URL or Asset Path",
          {
            mediaCategory: "project-image",

            nullable: true,
          }
        ),

        field(
          "number",
          "videoCount",
          "Number of Videos",
          {
            nullable: true,

            min: 0,

            step: 1,
          }
        ),
      ]
    ),
  ],
};

// ============================================================
// 19. PROFILE EDITOR CONFIGURATION
// ============================================================

const PROFILE_EDITOR: EditorConfiguration = {
  entryKeySource: "name",

  defaultEntryKey:
    "personal-profile",

  initialData: {
    name: "",

    professionalTitles: [],

    headline: "",

    biography: "",

    shortBiography: "",

    photograph: null,

    links: {},

    interests: [],

    careerGoals: [],

    resumeUrl: null,

    transcriptUrl: null,
  },

  sections: [
    section(
      "personal-information",

      "Personal & Professional Information",

      [
        field(
          "text",
          "name",
          "Professional Name",
          {
            required: true,

            placeholder:
              "Muhammad Ali Saagar",
          }
        ),

        field(
          "list",
          "professionalTitles",
          "Professional Titles",
          {
            addLabel: "Add Professional Title",

            placeholder:
              "AI/ML Engineer",
          }
        ),

        field(
          "text",
          "headline",
          "Professional Headline"
        ),

        field(
          "textarea",
          "shortBiography",
          "Short Biography",
          {
            rows: 4,
          }
        ),

        field(
          "textarea",
          "biography",
          "Complete Professional Biography",
          {
            rows: 8,
          }
        ),

        field(
          "media",
          "photograph",
          "Professional Photograph",
          {
            mediaCategory: "profile-image",

            nullable: true,

            placeholder:
              "/images/profile.webp",
          }
        ),
      ]
    ),

    section(
      "contact-information",

      "Contact Information",

      [
        field(
          "email",
          "email",
          "Public Email Address"
        ),

        field(
          "tel",
          "phone",
          "Public Phone Number"
        ),

        field(
          "text",
          "location",
          "Public Location",
          {
            placeholder:
              "Gujrat, Pakistan",
          }
        ),

        field(
          "map",
          "links",
          "Social & Professional Links",
          {
            itemInputType: "url",

            description:
              "Add GitHub, Kaggle, LinkedIn, YouTube and other professional platforms.",
          }
        ),
      ]
    ),

    section(
      "career-information",

      "Career Interests & Goals",

      [
        field(
          "list",
          "interests",
          "Areas of Interest",
          {
            addLabel: "Add Interest",
          }
        ),

        field(
          "list",
          "careerGoals",
          "Career Goals",
          {
            addLabel: "Add Career Goal",
          }
        ),
      ]
    ),

    section(
      "profile-documents",

      "Professional Documents",

      [
        field(
          "media",
          "resumeUrl",
          "Approved Resume URL",
          {
            mediaCategory: "resume",

            nullable: true,
          }
        ),

        field(
          "media",
          "transcriptUrl",
          "Approved Transcript URL",
          {
            mediaCategory: "transcript",

            nullable: true,

            description:
              "Only use a redacted transcript with unnecessary personal identifiers removed.",
          }
        ),
      ]
    ),
  ],
};

// ============================================================
// 20. DOCUMENT EDITOR CONFIGURATION
// ============================================================

const DOCUMENT_EDITOR: EditorConfiguration = {
  entryKeySource: "title",

  initialData: {
    title: "",

    category: "other",

    description: "",

    fileName: "",

    storagePath: "",

    publicUrl: null,

    downloadable: false,
  },

  sections: [
    section(
      "document-information",

      "Document Information",

      [
        field(
          "text",
          "title",
          "Document Title",
          {
            required: true,
          }
        ),

        field(
          "select",
          "category",
          "Document Category",
          {
            required: true,

            options:
              DOCUMENT_CATEGORY_OPTIONS,
          }
        ),

        field(
          "textarea",
          "description",
          "Document Description"
        ),
      ]
    ),

    section(
      "document-storage",

      "Storage & File Information",

      [
        field(
          "text",
          "fileName",
          "Stored File Name",
          {
            required: true,
          }
        ),

        field(
          "text",
          "storagePath",
          "Storage Object Path",
          {
            required: true,

            description:
              "Use the object path returned by the media upload system, not a local Windows or WSL file path.",
          }
        ),

        field(
          "text",
          "mimeType",
          "File MIME Type",
          {
            placeholder:
              "application/pdf",
          }
        ),

        field(
          "number",
          "fileSize",
          "File Size in Bytes",
          {
            min: 0,

            step: 1,
          }
        ),

        field(
          "url",
          "publicUrl",
          "Approved Public URL",
          {
            nullable: true,
          }
        ),

        field(
          "checkbox",
          "downloadable",
          "Allow Download Button",
          {
            description:
              "Controls the future download button. It does not make a public storage URL private.",
          }
        ),
      ]
    ),
  ],
};

// ============================================================
// 21. WEBSITE SETTINGS EDITOR
// ============================================================

const SETTINGS_EDITOR: EditorConfiguration = {
  entryKeySource: "siteTitle",

  defaultEntryKey:
    "site-settings",

  initialData: {
    siteTitle: "",

    siteDescription: "",

    contactEnabled: true,

    showPhoneNumber: true,

    showResume: true,

    showTranscript: false,

    showAvailability: false,

    availabilityMessage: "",

    socialLinks: {},
  },

  sections: [
    section(
      "website-information",

      "Website Information",

      [
        field(
          "text",
          "siteTitle",
          "Website Title",
          {
            required: true,

            placeholder:
              "Muhammad Ali Saagar | Portfolio",
          }
        ),

        field(
          "textarea",
          "siteDescription",
          "Website Description",
          {
            rows: 4,
          }
        ),
      ]
    ),

    section(
      "visibility-settings",

      "Content Visibility",

      [
        field(
          "checkbox",
          "contactEnabled",
          "Enable Contact Information"
        ),

        field(
          "checkbox",
          "showPhoneNumber",
          "Display Phone Number"
        ),

        field(
          "checkbox",
          "showResume",
          "Display Resume Download Button"
        ),

        field(
          "checkbox",
          "showTranscript",
          "Display Transcript Download Button"
        ),

        field(
          "checkbox",
          "showAvailability",
          "Display Professional Availability"
        ),

        field(
          "text",
          "availabilityMessage",
          "Availability Message",
          {
            placeholder:
              "Open to AI/ML and software engineering opportunities.",
          }
        ),
      ],

      "These settings will control public interface visibility after the website is connected to Supabase."
    ),

    section(
      "social-settings",

      "Additional Social Links",

      [
        field(
          "map",
          "socialLinks",
          "Social Media Links",
          {
            itemInputType: "url",
          }
        ),
      ]
    ),
  ],
};

// ============================================================
// 22. CENTRAL EDITOR REGISTRY
// ============================================================

export const EDITOR_CONFIG: Record<
  PortfolioCollection,
  EditorConfiguration
> = {
  projects:
    PROJECT_EDITOR,

  certifications:
    CERTIFICATION_EDITOR,

  skills:
    SKILLS_EDITOR,

  experience:
    EXPERIENCE_EDITOR,

  education:
    EDUCATION_EDITOR,

  playlists:
    PLAYLIST_EDITOR,

  profile:
    PROFILE_EDITOR,

  documents:
    DOCUMENT_EDITOR,

  settings:
    SETTINGS_EDITOR,
};

// ============================================================
// 23. RETRIEVE EDITOR CONFIGURATION
// ============================================================

export function getEditorConfiguration(
  collection: PortfolioCollection
): EditorConfiguration {
  return EDITOR_CONFIG[collection];
}

// ============================================================
// 24. INITIALIZE NEW CONTENT DATA
// ============================================================

// Called at request time by the protected creation page.
//
// Generates unique internal identifiers where required
// without requiring you to enter them manually.

export function createInitialEditorData(
  collection: PortfolioCollection
): JsonObject {
  const initialData = structuredClone(
    EDITOR_CONFIG[collection].initialData
  );

  if (
    [
      "skills",
      "experience",
      "playlists",
      "documents",
    ].includes(collection)
  ) {
    initialData.id =
      randomUUID();
  }

  return initialData;
}

// ============================================================
// END OF COLLECTION EDITOR CONFIGURATIONS
// ============================================================