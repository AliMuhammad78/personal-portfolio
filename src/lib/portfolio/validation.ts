import { z } from "zod";

import {
  PORTFOLIO_COLLECTIONS,
  PORTFOLIO_STATES,
  PROJECT_PLACEMENTS,
  SKILL_LEVELS,
  DOCUMENT_CATEGORIES,
} from "./types";

import type {
  JsonValue,
  JsonObject,
  PortfolioCollection,
  PortfolioDraftInput,
  PortfolioContentIdentifier,
  OperationResult,
} from "./types";

// ============================================================
// 01. GENERAL VALIDATION CONSTANTS
// ============================================================

const MAX_TITLE_LENGTH = 200;

const MAX_DESCRIPTION_LENGTH = 10000;

const MAX_URL_LENGTH = 2048;

const MAX_ENTRY_KEY_LENGTH = 160;

// ============================================================
// 02. BASIC TEXT VALIDATION
// ============================================================

export const requiredTextSchema = z
  .string()
  .trim()
  .min(1, "This field is required.")
  .max(MAX_TITLE_LENGTH);

export const descriptionSchema = z
  .string()
  .trim()
  .max(MAX_DESCRIPTION_LENGTH);

export const optionalDescriptionSchema =
  descriptionSchema.optional();

export const optionalTextSchema = z
  .string()
  .trim()
  .max(MAX_TITLE_LENGTH)
  .optional();

export const textListSchema = z.array(
  requiredTextSchema
).max(200);

// ============================================================
// 03. SAFE URL VALIDATION
// ============================================================

// Only HTTP and HTTPS links are accepted.
// Scripts and unsupported URL protocols are rejected.

export const httpUrlSchema = z
  .string()
  .trim()
  .max(MAX_URL_LENGTH)
  .url("Enter a valid URL.")
  .refine(
    (value) => {
      try {
        const url = new URL(value);

        return (
          ["http:", "https:"].includes(url.protocol) &&
          !url.username &&
          !url.password
        );
      } catch {
        return false;
      }
    },
    {
      message: "Only valid HTTP and HTTPS URLs are allowed.",
    }
  );

export const optionalUrlSchema =
  httpUrlSchema.nullable().optional();

// ============================================================
// 04. PUBLIC MEDIA AND LOCAL ASSET REFERENCES
// ============================================================

// Supports both:
// /images/projects/project-cover.webp
// https://example.com/image.webp

export const localAssetSchema = z
  .string()
  .trim()
  .max(MAX_URL_LENGTH)
  .refine(
    (value) => {
      try {
        const decoded = decodeURIComponent(value);

        return (
          decoded.startsWith("/") &&
          !decoded.startsWith("//") &&
          !decoded.includes("\\") &&
          !decoded.split("/").includes("..") &&
          !/[\u0000-\u001F\u007F]/.test(decoded)
        );
      } catch {
        return false;
      }
    },
    {
      message: "Enter a valid local asset path.",
    }
  );

export const mediaReferenceSchema = z.union([
  httpUrlSchema,
  localAssetSchema,
]);

export const optionalMediaSchema =
  mediaReferenceSchema.nullable().optional();

// ============================================================
// 05. CONTENT COLLECTION AND STATE
// ============================================================

export const collectionSchema = z.enum(
  PORTFOLIO_COLLECTIONS
);

export const portfolioStateSchema = z.enum(
  PORTFOLIO_STATES
);

// ============================================================
// 06. ENTRY KEY VALIDATION
// ============================================================

// Examples:
// roadvision-ai
// railguard-ai
// personal-profile
// semester-1

export const entryKeySchema = z
  .string()
  .min(1)
  .max(MAX_ENTRY_KEY_LENGTH)
  .regex(
    /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/,
    "Use lowercase letters, numbers, hyphens or underscores."
  );

// ============================================================
// 07. JSON VALIDATION
// ============================================================

// Only valid JSON-compatible values may be saved
// in the PostgreSQL JSONB column.

export const jsonValueSchema: z.ZodType<JsonValue> =
  z.lazy(() =>
    z.union([
      z.string(),

      z.number().finite(),

      z.boolean(),

      z.null(),

      z.array(jsonValueSchema),

      z.record(
        z.string(),
        jsonValueSchema
      ),
    ])
  );

export const jsonObjectSchema = z.record(
  z.string(),
  jsonValueSchema
);

// Catchall JSON validation in the collection schemas
// preserves additional JSON-compatible fields.

// ============================================================
// 08. CONTENT OPERATION VALIDATION
// ============================================================

export const contentIdentifierSchema = z
  .object({
    collection: collectionSchema,

    entry_key: entryKeySchema,
  })
  .strict();

export const draftInputSchema = z
  .object({
    collection: collectionSchema,

    entry_key: entryKeySchema,

    data: jsonObjectSchema,

    sort_order: z
      .number()
      .int()
      .min(0)
      .max(2147483647)
      .optional(),
  })
  .strict();

export const publishInputSchema =
  contentIdentifierSchema;

export const unpublishInputSchema =
  contentIdentifierSchema;

export const deleteInputSchema =
  contentIdentifierSchema;

// ============================================================
// 09. PROJECT METRICS
// ============================================================

export const projectMetricSchema = z.object({
  name: requiredTextSchema,

  value: requiredTextSchema,

  description: optionalDescriptionSchema,
}).catchall(jsonValueSchema);

// ============================================================
// 10. PROJECT MEDIA
// ============================================================

export const projectMediaSchema = z.object({
  id: requiredTextSchema,

  type: z.enum([
    "image",
    "video",
  ]),

  url: mediaReferenceSchema,

  caption: optionalDescriptionSchema,

  alt: optionalTextSchema,
}).catchall(jsonValueSchema);

// ============================================================
// 11. PROJECT CASE STUDY
// ============================================================

// All sections remain optional, because not every
// project has datasets, model training or evaluation.

export const projectCaseStudySchema = z.object({
  overview: optionalDescriptionSchema,

  problemStatement: optionalDescriptionSchema,

  proposedSolution: optionalDescriptionSchema,

  architecture: optionalDescriptionSchema,

  workflow: textListSchema.optional(),

  technologies: textListSchema.optional(),

  dataset: optionalDescriptionSchema,

  preprocessing: optionalDescriptionSchema,

  modelArchitecture: optionalDescriptionSchema,

  trainingApproach: optionalDescriptionSchema,

  evaluation: optionalDescriptionSchema,

  metrics: z
    .array(projectMetricSchema)
    .max(100)
    .optional(),

  screenshots: z
    .array(projectMediaSchema)
    .max(100)
    .optional(),

  demoVideo: optionalMediaSchema,

  futureImprovements: textListSchema.optional(),

  challenges: textListSchema.optional(),

  lessonsLearned: textListSchema.optional(),

  references: z
    .array(httpUrlSchema)
    .max(100)
    .optional(),
}).catchall(jsonValueSchema);

// ============================================================
// 12. PROJECT VALIDATION
// ============================================================

export const projectSchema = z.object({
  id: z
    .number()
    .int()
    .positive()
    .optional(),

  slug: entryKeySchema,

  title: requiredTextSchema,

  category: requiredTextSchema,

  placement: z.enum(PROJECT_PLACEMENTS),

  status: requiredTextSchema,

  description: descriptionSchema,

  github: optionalUrlSchema,

  plannedRepo: optionalUrlSchema,

  language: z
    .string()
    .max(100)
    .nullable()
    .optional(),

  topics: textListSchema.optional(),

  technologies: textListSchema.optional(),

  updated: z
    .string()
    .max(100)
    .nullable()
    .optional(),

  coverImage: optionalMediaSchema,

  caseStudy: projectCaseStudySchema.optional(),
}).catchall(jsonValueSchema);

// ============================================================
// 13. INDIVIDUAL CERTIFICATE VALIDATION
// ============================================================

export const certificateCourseSchema = z.object({
  id: requiredTextSchema,

  title: requiredTextSchema,

  issuer: optionalTextSchema,

  verifyUrl: optionalUrlSchema,

  preview: optionalMediaSchema,

  issueDate: z
    .string()
    .max(100)
    .nullable()
    .optional(),

  credentialId: z
    .string()
    .max(200)
    .nullable()
    .optional(),
}).catchall(jsonValueSchema);

// ============================================================
// 14. CERTIFICATE GROUP VALIDATION
// ============================================================

// Supports specializations, professional certificates,
// individual courses and grouped credentials.

export const certificateGroupSchema = z.object({
  title: requiredTextSchema,

  category: requiredTextSchema,

  issuer: optionalTextSchema,

  status: requiredTextSchema,

  description: optionalDescriptionSchema,

  credential: certificateCourseSchema
    .nullable()
    .optional(),

  courses: z
    .array(certificateCourseSchema)
    .max(200),
}).catchall(jsonValueSchema);

// ============================================================
// 15. SKILL VALIDATION
// ============================================================

export const skillSchema = z.object({
  id: requiredTextSchema,

  name: requiredTextSchema,

  level: z.enum(SKILL_LEVELS),

  description: optionalDescriptionSchema,
}).catchall(jsonValueSchema);

export const skillGroupSchema = z.object({
  id: requiredTextSchema,

  title: requiredTextSchema,

  description: optionalDescriptionSchema,

  icon: optionalTextSchema,

  skills: z
    .array(skillSchema)
    .max(200),
}).catchall(jsonValueSchema);

// ============================================================
// 16. EXPERIENCE VALIDATION
// ============================================================

export const experienceSchema = z.object({
  id: requiredTextSchema,

  title: requiredTextSchema,

  organization: requiredTextSchema,

  type: requiredTextSchema,

  status: requiredTextSchema,

  description: descriptionSchema,

  startDate: z
    .string()
    .max(100)
    .nullable()
    .optional(),

  endDate: z
    .string()
    .max(100)
    .nullable()
    .optional(),

  location: optionalTextSchema,

  technologies: textListSchema.optional(),

  responsibilities: textListSchema.optional(),

  achievements: textListSchema.optional(),

  verificationUrl: optionalUrlSchema,
}).catchall(jsonValueSchema);

// ============================================================
// 17. EDUCATION SUBJECT VALIDATION
// ============================================================

export const subjectSchema = z.object({
  id: requiredTextSchema,

  name: requiredTextSchema,

  description: optionalDescriptionSchema,

  topics: textListSchema.optional(),

  grade: z
    .string()
    .max(20)
    .nullable()
    .optional(),

  creditHours: z
    .number()
    .min(0)
    .max(30)
    .nullable()
    .optional(),
}).catchall(jsonValueSchema);

// ============================================================
// 18. SEMESTER VALIDATION
// ============================================================

export const semesterSchema = z.object({
  number: z
    .number()
    .int()
    .min(1)
    .max(30),

  term: requiredTextSchema,

  gpa: z
    .number()
    .min(0)
    .max(4)
    .nullable(),

  status: z.enum([
    "completed",
    "in-progress",
    "upcoming",
  ]),

  subjects: z
    .array(subjectSchema)
    .max(50),
}).catchall(jsonValueSchema);

// ============================================================
// 19. EDUCATION VALIDATION
// ============================================================

export const educationSchema = z.object({
  degree: requiredTextSchema,

  university: requiredTextSchema,

  session: requiredTextSchema,

  cgpa: z
    .number()
    .min(0)
    .max(4)
    .nullable(),

  completedCredits: z
    .number()
    .int()
    .min(0)
    .max(1000),

  semesters: z
    .array(semesterSchema)
    .max(30),
}).catchall(jsonValueSchema);

// ============================================================
// 20. YOUTUBE PLAYLIST VALIDATION
// ============================================================

export const playlistSchema = z.object({
  id: optionalTextSchema,

  title: requiredTextSchema,

  description: optionalDescriptionSchema,

  category: optionalTextSchema,

  url: httpUrlSchema,

  thumbnail: optionalMediaSchema,

  videoCount: z
    .number()
    .int()
    .min(0)
    .nullable()
    .optional(),
}).catchall(jsonValueSchema);

// ============================================================
// 21. CONTACT DETAILS VALIDATION
// ============================================================

export const emailSchema = z
  .string()
  .trim()
  .max(254)
  .email("Enter a valid email address.");

export const phoneSchema = z
  .string()
  .trim()
  .min(7)
  .max(30)
  .regex(
    /^\+?[0-9\s().-]+$/,
    "Enter a valid phone number."
  );

export const socialLinksSchema = z.record(
  z.string().min(1).max(100),
  httpUrlSchema
);

// ============================================================
// 22. PROFILE VALIDATION
// ============================================================

export const profileSchema = z.object({
  name: requiredTextSchema,

  professionalTitles: z
    .array(requiredTextSchema)
    .min(1)
    .max(20),

  headline: optionalTextSchema,

  biography: optionalDescriptionSchema,

  shortBiography: optionalDescriptionSchema,

  photograph: optionalMediaSchema,

  email: emailSchema.optional(),

  phone: phoneSchema.optional(),

  location: optionalTextSchema,

  links: socialLinksSchema.optional(),

  interests: textListSchema.optional(),

  careerGoals: textListSchema.optional(),

  resumeUrl: optionalMediaSchema,

  transcriptUrl: optionalMediaSchema,
}).catchall(jsonValueSchema);

// ============================================================
// 23. STORAGE PATH VALIDATION
// ============================================================

export const storagePathSchema = z
  .string()
  .min(1)
  .max(1024)
  .refine(
    (value) => {
      return (
        !value.startsWith("/") &&
        !value.includes("\\") &&
        !value.includes("..") &&
        !/[\u0000-\u001F\u007F]/.test(value)
      );
    },
    {
      message: "Invalid storage path.",
    }
  );

// ============================================================
// 24. DOCUMENT VALIDATION
// ============================================================

export const documentSchema = z.object({
  id: requiredTextSchema,

  title: requiredTextSchema,

  category: z.enum(DOCUMENT_CATEGORIES),

  description: optionalDescriptionSchema,

  fileName: z
    .string()
    .min(1)
    .max(255),

  mimeType: optionalTextSchema,

  fileSize: z
    .number()
    .int()
    .min(0)
    .optional(),

  storagePath: storagePathSchema,

  publicUrl: optionalUrlSchema,

  downloadable: z.boolean(),
}).catchall(jsonValueSchema);

// ============================================================
// 25. WEBSITE SETTINGS VALIDATION
// ============================================================

export const settingsSchema = z.object({
  siteTitle: requiredTextSchema,

  siteDescription: optionalDescriptionSchema,

  contactEnabled: z.boolean().optional(),

  showPhoneNumber: z.boolean().optional(),

  showResume: z.boolean().optional(),

  showTranscript: z.boolean().optional(),

  showAvailability: z.boolean().optional(),

  availabilityMessage: optionalTextSchema,

  socialLinks: socialLinksSchema.optional(),
}).catchall(jsonValueSchema);

// ============================================================
// 26. COLLECTION SCHEMA REGISTRY
// ============================================================

// Central registry makes adding new content
// collections easier in the future.

export const collectionSchemas = {
  profile: profileSchema,

  projects: projectSchema,

  certifications: certificateGroupSchema,

  playlists: playlistSchema,

  skills: skillGroupSchema,

  education: educationSchema,

  experience: experienceSchema,

  documents: documentSchema,

  settings: settingsSchema,
} satisfies Record<
  PortfolioCollection,
  z.ZodType
>;

// ============================================================
// 27. VALIDATION ERROR FORMATTING
// ============================================================

export function formatValidationError(
  error: z.ZodError
): string {
  return error.issues
    .slice(0, 5)
    .map((issue) => {
      const field = issue.path
        .map(String)
        .join(".");

      return field
        ? `${field}: ${issue.message}`
        : issue.message;
    })
    .join(" | ");
}

// ============================================================
// 28. GENERIC DRAFT VALIDATION
// ============================================================

// Validates the database record structure.
//
// Useful for preparing and inspecting existing
// JSON data during migration.

export function validateDraftInput(
  input: unknown
): OperationResult<PortfolioDraftInput> {
  const result = draftInputSchema.safeParse(input);

  if (!result.success) {
    return {
      success: false,

      error: formatValidationError(result.error),

      code: "INVALID_DRAFT",
    };
  }

  return {
    success: true,

    data: result.data,
  };
}

// ============================================================
// 29. COLLECTION-SPECIFIC CONTENT VALIDATION
// ============================================================

// Validates the normalized content structures
// used by the future administrative editors.

export function validateCollectionData(
  collection: PortfolioCollection,
  input: unknown
): OperationResult<JsonObject> {
  const schema = collectionSchemas[collection];

  const result = schema.safeParse(input);

  if (!result.success) {
    return {
      success: false,

      error: formatValidationError(result.error),

      code: "INVALID_COLLECTION_DATA",
    };
  }

  const jsonResult = jsonObjectSchema.safeParse(
    result.data
  );

  if (!jsonResult.success) {
    return {
      success: false,

      error: formatValidationError(jsonResult.error),

      code: "INVALID_JSON_DATA",
    };
  }

  return {
    success: true,

    data: jsonResult.data,
  };
}

// ============================================================
// 30. COMPLETE EDITOR DRAFT VALIDATION
// ============================================================

// Validates both the database record and its
// collection-specific content.

export function validateEditorDraft(
  input: unknown
): OperationResult<PortfolioDraftInput> {
  const draftResult = validateDraftInput(input);

  if (!draftResult.success) {
    return draftResult;
  }

  const contentResult = validateCollectionData(
    draftResult.data.collection,
    draftResult.data.data
  );

  if (!contentResult.success) {
    return contentResult;
  }

  return {
    success: true,

    data: {
      ...draftResult.data,

      data: contentResult.data,
    },
  };
}

// ============================================================
// 31. CONTENT IDENTIFIER VALIDATION
// ============================================================

export function validateContentIdentifier(
  input: unknown
): OperationResult<PortfolioContentIdentifier> {
  const result =
    contentIdentifierSchema.safeParse(input);

  if (!result.success) {
    return {
      success: false,

      error: formatValidationError(result.error),

      code: "INVALID_CONTENT_IDENTIFIER",
    };
  }

  return {
    success: true,

    data: result.data,
  };
}

// ============================================================
// END OF VALIDATION MODULE
// ============================================================