// ============================================================
// PORTFOLIO CONTENT MANAGEMENT SYSTEM
// Centralized Type Definitions
// ============================================================

// ============================================================
// 01. SUPPORTED COLLECTIONS
// ============================================================

export const PORTFOLIO_COLLECTIONS = [
  "profile",
  "projects",
  "certifications",
  "playlists",
  "skills",
  "education",
  "experience",
  "documents",
  "settings",
] as const;

export type PortfolioCollection =
  (typeof PORTFOLIO_COLLECTIONS)[number];

// ============================================================
// 02. PUBLICATION STATES
// ============================================================

export const PORTFOLIO_STATES = [
  "draft",
  "published",
] as const;

export type PortfolioState =
  (typeof PORTFOLIO_STATES)[number];

// ============================================================
// 03. JSON DATA TYPES
// ============================================================

// Compatible with PostgreSQL JSONB content.

export type JsonPrimitive =
  | string
  | number
  | boolean
  | null;

export type JsonValue =
  | JsonPrimitive
  | JsonObject
  | JsonValue[];

export type JsonObject = {
  [key: string]: JsonValue;
};

// ============================================================
// 04. DATABASE CONTENT RECORD
// ============================================================

// Represents a record in public.portfolio_content.

export interface PortfolioContentRow<
  TData extends JsonObject = JsonObject,
> {
  id: string;

  collection: PortfolioCollection;

  entry_key: string;

  state: PortfolioState;

  data: TData;

  sort_order: number;

  created_at: string;

  updated_at: string;

  published_at: string | null;
}

// ============================================================
// 05. DRAFT CREATION AND UPDATE INPUT
// ============================================================

export interface PortfolioDraftInput<
  TData extends JsonObject = JsonObject,
> {
  collection: PortfolioCollection;

  entry_key: string;

  data: TData;

  sort_order?: number;
}

// ============================================================
// 06. CONTENT IDENTIFIER
// ============================================================

export interface PortfolioContentIdentifier {
  collection: PortfolioCollection;

  entry_key: string;
}

// ============================================================
// 07. CONTENT VERSIONS
// ============================================================

// Draft and published versions of the same logical item.

export interface PortfolioContentItem<
  TData extends JsonObject = JsonObject,
> {
  collection: PortfolioCollection;

  entry_key: string;

  draft: PortfolioContentRow<TData> | null;

  published: PortfolioContentRow<TData> | null;
}

// ============================================================
// 08. CONTENT FILTERING
// ============================================================

export type PortfolioSortField =
  | "sort_order"
  | "created_at"
  | "updated_at"
  | "entry_key"
  | "published_at";

export type PortfolioSortDirection =
  | "asc"
  | "desc";

export interface PortfolioQueryOptions {
  collection?: PortfolioCollection;

  state?: PortfolioState;

  search?: string;

  limit?: number;

  offset?: number;

  sortBy?: PortfolioSortField;

  sortDirection?: PortfolioSortDirection;
}

// ============================================================
// 09. PAGINATED DATABASE RESPONSE
// ============================================================

export interface PaginatedPortfolioResult<
  TData extends JsonObject = JsonObject,
> {
  items: PortfolioContentRow<TData>[];

  total: number;

  limit: number;

  offset: number;

  hasMore: boolean;
}

// ============================================================
// 10. ADMINISTRATIVE OPERATION RESULTS
// ============================================================

export type OperationResult<T = null> =
  | {
      success: true;

      data: T;

      message?: string;
    }
  | {
      success: false;

      error: string;

      code?: string;
    };

// ============================================================
// 11. PROJECT PLACEMENT
// ============================================================

export const PROJECT_PLACEMENTS = [
  "featured",
  "other",
  "gallery",
] as const;

export type ProjectPlacement =
  (typeof PROJECT_PLACEMENTS)[number];

// ============================================================
// 12. PROJECT CASE STUDY CONTENT
// ============================================================

// All detailed case-study sections are optional.
//
// This allows projects without model training,
// evaluation metrics or demonstration videos
// to be displayed without fabricated information.

export type ProjectMetric = {
  name: string;

  value: string;

  description?: string;
};

export type ProjectMedia = {
  id: string;

  type: "image" | "video";

  url: string;

  caption?: string;

  alt?: string;
};

export interface ProjectCaseStudy {
  overview?: string;

  problemStatement?: string;

  proposedSolution?: string;

  architecture?: string;

  workflow?: string[];

  technologies?: string[];

  dataset?: string;

  preprocessing?: string;

  modelArchitecture?: string;

  trainingApproach?: string;

  evaluation?: string;

  metrics?: ProjectMetric[];

  screenshots?: ProjectMedia[];

  demoVideo?: string;

  futureImprovements?: string[];

  challenges?: string[];

  lessonsLearned?: string[];

  references?: string[];
}

// ============================================================
// 13. CERTIFICATE TYPES
// ============================================================

export type CertificateCourse = {
  id: string;

  title: string;

  issuer?: string;

  verifyUrl: string | null;

  preview: string | null;

  issueDate?: string | null;

  credentialId?: string | null;
};

export type CertificateGroup = {
  title: string;

  category: string;

  issuer?: string;

  status: string;

  description?: string;

  credential?: CertificateCourse | null;

  courses: CertificateCourse[];
};

// ============================================================
// 14. SKILL CLASSIFICATION
// ============================================================

export const SKILL_LEVELS = [
  "applied",
  "studied",
  "learning",
] as const;

export type SkillLevel =
  (typeof SKILL_LEVELS)[number];

export interface PortfolioSkill {
  id: string;

  name: string;

  level: SkillLevel;

  description?: string;
}

export interface PortfolioSkillGroup {
  id: string;

  title: string;

  description?: string;

  icon?: string;

  skills: PortfolioSkill[];
}

// ============================================================
// 15. EXPERIENCE TYPES
// ============================================================

export interface PortfolioExperience {
  id: string;

  title: string;

  organization: string;

  type: string;

  status: string;

  description: string;

  startDate?: string | null;

  endDate?: string | null;

  location?: string;

  technologies?: string[];

  responsibilities?: string[];

  achievements?: string[];

  verificationUrl?: string | null;
}

// ============================================================
// 16. EDUCATION TYPES
// ============================================================

export interface PortfolioSubject {
  id: string;

  name: string;

  description?: string;

  topics?: string[];

  grade?: string | null;

  creditHours?: number | null;
}

export interface PortfolioSemester {
  number: number;

  term: string;

  gpa: number | null;

  status: "completed" | "in-progress" | "upcoming";

  subjects: PortfolioSubject[];
}

export interface PortfolioEducation {
  degree: string;

  university: string;

  session: string;

  cgpa: number | null;

  completedCredits: number;

  semesters: PortfolioSemester[];
}

// ============================================================
// 17. YOUTUBE AND LEARNING RESOURCES
// ============================================================

export interface PortfolioPlaylist {
  id: string;

  title: string;

  description?: string;

  category?: string;

  url: string;

  thumbnail?: string | null;

  videoCount?: number | null;
}

// ============================================================
// 18. PERSONAL PROFILE
// ============================================================

export interface PortfolioProfile {
  name: string;

  professionalTitles: string[];

  headline?: string;

  biography?: string;

  shortBiography?: string;

  photograph?: string | null;

  email?: string;

  phone?: string;

  location?: string;

  links?: Record<string, string>;

  interests?: string[];

  careerGoals?: string[];

  resumeUrl?: string | null;

  transcriptUrl?: string | null;
}

// ============================================================
// 19. DOCUMENT TYPES
// ============================================================

export const DOCUMENT_CATEGORIES = [
  "resume",
  "transcript",
  "certificate",
  "project-image",
  "project-video",
  "profile-image",
  "other",
] as const;

export type DocumentCategory =
  (typeof DOCUMENT_CATEGORIES)[number];

export interface PortfolioDocument {
  id: string;

  title: string;

  category: DocumentCategory;

  description?: string;

  fileName: string;

  mimeType?: string;

  fileSize?: number;

  storagePath: string;

  publicUrl?: string | null;

  downloadable: boolean;
}

// ============================================================
// 20. STORAGE BUCKETS
// ============================================================

export const PORTFOLIO_STORAGE = {
  private: "portfolio-private",

  public: "portfolio-public",
} as const;

export type PortfolioStorageBucket =
  (typeof PORTFOLIO_STORAGE)[keyof typeof PORTFOLIO_STORAGE];

// ============================================================
// 21. MEDIA UPLOAD RESULT
// ============================================================

export interface MediaUploadResult {
  bucket: PortfolioStorageBucket;

  path: string;

  fileName: string;

  mimeType: string;

  size: number;

  publicUrl: string | null;
}

// ============================================================
// 22. WEBSITE SETTINGS
// ============================================================

export interface PortfolioSettings {
  siteTitle: string;

  siteDescription?: string;

  contactEnabled?: boolean;

  showPhoneNumber?: boolean;

  showResume?: boolean;

  showTranscript?: boolean;

  showAvailability?: boolean;

  availabilityMessage?: string;

  socialLinks?: Record<string, string>;
}

// ============================================================
// 23. COLLECTION STATISTICS
// ============================================================

export interface CollectionStatistics {
  collection: PortfolioCollection;

  total: number;

  drafts: number;

  published: number;

  unpublished: number;
}

export interface PortfolioStatistics {
  total: number;

  drafts: number;

  published: number;

  unpublished: number;

  collections: CollectionStatistics[];
}

// ============================================================
// 24. TYPE GUARDS
// ============================================================

export function isPortfolioCollection(
  value: unknown
): value is PortfolioCollection {
  return (
    typeof value === "string" &&
    PORTFOLIO_COLLECTIONS.some(
      (collection) => collection === value
    )
  );
}

export function isPortfolioState(
  value: unknown
): value is PortfolioState {
  return (
    typeof value === "string" &&
    PORTFOLIO_STATES.some(
      (state) => state === value
    )
  );
}

export function isProjectPlacement(
  value: unknown
): value is ProjectPlacement {
  return (
    typeof value === "string" &&
    PROJECT_PLACEMENTS.some(
      (placement) => placement === value
    )
  );
}

// ============================================================
// END OF PORTFOLIO TYPE DEFINITIONS
// ============================================================