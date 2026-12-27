import "server-only";

import {
  getAllPublishedCollection,
  getPublishedEntry,
} from "./queries";

import { entryKeySchema } from "./validation";

import type {
  PortfolioCollection,
  PortfolioContentRow,
} from "./types";

// ============================================================
// 01. PUBLIC DATA UTILITIES
// ============================================================

type DataObject = Record<string, unknown>;

function asObject(value: unknown): DataObject {
  if (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  ) {
    return value as DataObject;
  }

  return {};
}

function readText(
  value: unknown,
  fallback = ""
): string {
  return typeof value === "string" &&
    value.trim().length > 0
    ? value.trim()
    : fallback;
}

function readOptionalText(
  value: unknown
): string | null {
  return readText(value) || null;
}

function readTextList(
  value: unknown
): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return Array.from(
    new Set(
      value
        .filter(
          (item): item is string =>
            typeof item === "string"
        )
        .map((item) => item.trim())
        .filter(Boolean)
    )
  );
}

function readLines(value: unknown): string[] {
  if (Array.isArray(value)) {
    return readTextList(value);
  }

  if (typeof value === "string") {
    return value
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
  }

  return [];
}

function readDisplayValue(
  value: unknown
): string {
  if (
    typeof value === "number" &&
    Number.isFinite(value)
  ) {
    return String(value);
  }

  return readText(value);
}

// ============================================================
// 02. PUBLIC LINK SAFETY
// ============================================================

function readPublicUrl(
  value: unknown
): string | null {
  const text = readText(value);

  if (!text) {
    return null;
  }

  try {
    const url = new URL(text);

    if (
      url.protocol !== "https:" &&
      url.protocol !== "http:"
    ) {
      return null;
    }

    if (url.username || url.password) {
      return null;
    }

    // Prevent rendering recognized private or signed
    // Supabase Storage references.

    const pathname =
      decodeURIComponent(url.pathname)
        .toLowerCase();

    if (
      pathname.includes("/portfolio-private/") ||
      pathname.includes("/storage/v1/object/sign/") ||
      pathname.includes(
        "/storage/v1/render/image/sign/"
      )
    ) {
      return null;
    }

    return url.toString();
  } catch {
    return null;
  }
}

// ============================================================
// 03. PUBLIC ASSET REFERENCES
// ============================================================

function readPublicAsset(
  value: unknown
): string | null {
  const asset = readText(value);

  if (!asset) {
    return null;
  }

  // Local public-folder assets.

  if (
    asset.startsWith("/") &&
    !asset.startsWith("//")
  ) {
    try {
      const decoded = decodeURIComponent(asset);

      if (
        decoded.startsWith("//") ||
        decoded.includes("\\") ||
        decoded.includes("?") ||
        decoded.includes("#") ||
        decoded.split("/").includes("..") ||
        decoded.split("/").includes(".") ||
        decoded.toLowerCase().includes(
          "/portfolio-private/"
        )
      ) {
        return null;
      }

      return asset;
    } catch {
      return null;
    }
  }

  // Public external media references.

  return readPublicUrl(asset);
}

// ============================================================
// 04. NEXT.JS IMAGE COMPATIBILITY
// ============================================================

function readProjectCover(
  value: unknown
): string | null {
  const asset = readPublicAsset(value);

  if (!asset) {
    return null;
  }

  // Local assets are compatible with next/image.

  if (asset.startsWith("/")) {
    return asset;
  }

  // Only accept remote images from the configured
  // public Supabase Storage bucket for ProjectCard.

  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (!supabaseUrl) {
    return null;
  }

  try {
    const imageUrl = new URL(asset);

    const configuredUrl =
      new URL(supabaseUrl);

    if (
      imageUrl.origin !== configuredUrl.origin
    ) {
      return null;
    }

    if (
      !imageUrl.pathname.startsWith(
        "/storage/v1/object/public/portfolio-public/"
      )
    ) {
      return null;
    }

    return asset;
  } catch {
    return null;
  }
}

// ============================================================
// 05. GENERIC PUBLIC COLLECTION ACCESS
// ============================================================

export async function getPublicCollection(
  collection: PortfolioCollection
): Promise<PortfolioContentRow[]> {
  const records =
    await getAllPublishedCollection(
      collection
    );

  // Additional defensive filtering.

  return records.filter(
    (record) =>
      record.collection === collection &&
      record.state === "published"
  );
}

export async function getPublicEntry(
  collection: PortfolioCollection,
  entryKey: string
): Promise<PortfolioContentRow | null> {
  const validatedKey =
    entryKeySchema.safeParse(entryKey);

  if (!validatedKey.success) {
    return null;
  }

  const record = await getPublishedEntry(
    collection,
    validatedKey.data
  );

  if (
    !record ||
    record.state !== "published" ||
    record.collection !== collection
  ) {
    return null;
  }

  return record;
}

// ============================================================
// 06. PUBLIC PROJECT TYPES
// ============================================================

export type PublicProjectPlacement =
  | "featured"
  | "project"
  | "gallery";

export interface PublicProject {
  id: number | string;

  slug: string;

  title: string;

  category: string;

  placement: PublicProjectPlacement;

  status: string;

  description: string;

  github: string | null;

  plannedRepo: string | null;

  language: string | null;

  topics: string[];

  updated: string | null;

  coverImage: string | null;
}

// ============================================================
// 07. PROJECT CASE STUDY TYPES
// ============================================================

export interface PublicProjectMetric {
  label: string;

  value: string;

  description?: string;
}

export interface PublicWorkflowStep {
  title: string;

  description: string;
}

export interface PublicProjectMedia {
  id: string;

  type: string;

  url: string;

  caption: string;

  alt: string;
}

export interface PublicProjectCaseStudy {
  overview?: string;

  problem?: string;

  solution?: string;

  architecture?: PublicWorkflowStep[];

  workflow?: string[];

  technologies?: string[];

  dataset?: string;

  preprocessing?: string[];

  model?: string;

  training?: string;

  metrics?: PublicProjectMetric[];

  evaluationNote?: string;

  screenshots?: PublicProjectMedia[];

  demoVideo?: string;

  challenges?: string[];

  lessonsLearned?: string[];

  contributions?: string[];

  limitations?: string[];

  improvements?: string[];

  references?: string[];
}

export interface PublicProjectDetails
  extends PublicProject {
  caseStudy: PublicProjectCaseStudy | null;
}

// ============================================================
// 08. PROJECT PLACEMENT NORMALIZATION
// ============================================================

function normalizePlacement(
  value: unknown
): PublicProjectPlacement {
  switch (value) {
    case "featured":
      return "featured";

    case "gallery":
      return "gallery";

    case "other":
    case "project":
    default:
      return "project";
  }
}

// ============================================================
// 09. PROJECT ID NORMALIZATION
// ============================================================

function getProjectId(
  data: DataObject,
  record: PortfolioContentRow
): number | string {
  // Preserve existing numerical project IDs.

  if (
    typeof data.id === "number" &&
    Number.isSafeInteger(data.id)
  ) {
    return data.id;
  }

  // Newly created projects can use their permanent
  // database entry key instead of a numerical ID.

  return record.entry_key;
}

// ============================================================
// 10. PROJECT DATA TRANSFORMATION
// ============================================================

function transformProject(
  record: PortfolioContentRow
): PublicProject {
  const data = asObject(record.data);

  return {
    id: getProjectId(data, record),

    // Entry key is the authoritative route identifier.

    slug: record.entry_key,

    title: readText(
      data.title,
      "Untitled Project"
    ),

    category: readText(
      data.category,
      "Software Development"
    ),

    placement: normalizePlacement(
      data.placement
    ),

    status: readText(
      data.status,
      "Published"
    ),

    description: readText(
      data.description
    ),

    github: readPublicUrl(
      data.github
    ),

    plannedRepo: readPublicUrl(
      data.plannedRepo
    ),

    language: readOptionalText(
      data.language
    ),

    topics: readTextList(
      data.topics
    ),

    updated: readOptionalText(
      data.updated
    ),

    coverImage: readProjectCover(
      data.coverImage
    ),
  };
}

// ============================================================
// 11. ARCHITECTURE AND WORKFLOW
// ============================================================

function transformArchitecture(
  value: unknown
): PublicWorkflowStep[] {

  // Support the original structured workflow format.

  if (Array.isArray(value)) {
    return value.flatMap((item) => {
      if (typeof item === "string") {
        const title = item.trim();

        return title
          ? [{ title, description: "" }]
          : [];
      }

      const step = asObject(item);

      const title = readText(
        step.title
      );

      const description = readText(
        step.description
      );

      if (!title && !description) {
        return [];
      }

      return [{
        title: title || "Workflow Step",
        description,
      }];
    });
  }

  // Support the new editable multiline format.

  return readLines(value).map((line) => {
    const separator = line.indexOf(":");

    if (separator === -1) {
      return {
        title: line,
        description: "",
      };
    }

    return {
      title:
        line.slice(0, separator).trim() ||
        "Workflow Step",

      description:
        line.slice(separator + 1).trim(),
    };
  });
}

// ============================================================
// 12. PROJECT EVALUATION METRICS
// ============================================================

function transformMetrics(
  value: unknown
): PublicProjectMetric[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.flatMap((item) => {
    const metric = asObject(item);

    const label = readText(
      metric.name,
      readText(metric.label)
    );

    const metricValue =
      readDisplayValue(metric.value);

    if (!label || !metricValue) {
      return [];
    }

    return [{
      label,

      value: metricValue,

      description:
        readText(metric.description) ||
        undefined,
    }];
  });
}

// ============================================================
// 13. PROJECT SCREENSHOTS AND MEDIA
// ============================================================

function transformProjectMedia(
  value: unknown
): PublicProjectMedia[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.flatMap((item, index) => {
    const media = asObject(item);

    const url = readPublicAsset(
      media.url
    );

    if (!url) {
      return [];
    }

    return [{
      id: readText(
        media.id,
        `media-${index + 1}`
      ),

      type: readText(
        media.type,
        "image"
      ),

      url,

      caption: readText(
        media.caption
      ),

      alt: readText(
        media.alt,
        readText(
          media.caption,
          "Project media"
        )
      ),
    }];
  });
}

// ============================================================
// 14. PROJECT CASE STUDY TRANSFORMATION
// ============================================================

function transformCaseStudy(
  value: unknown
): PublicProjectCaseStudy | null {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value)
  ) {
    return null;
  }

  const data = asObject(value);

  const architecture =
    transformArchitecture(
      data.architecture
    );

  const metrics = transformMetrics(
    data.metrics
  );

  const screenshots =
    transformProjectMedia(
      data.screenshots
    );

  const result: PublicProjectCaseStudy = {
    overview:
      readText(data.overview) ||
      undefined,

    problem:
      readText(
        data.problemStatement,
        readText(data.problem)
      ) || undefined,

    solution:
      readText(
        data.proposedSolution,
        readText(data.solution)
      ) || undefined,

    architecture,

    workflow: readLines(
      data.workflow
    ),

    technologies: readTextList(
      data.technologies
    ),

    dataset:
      readText(data.dataset) ||
      undefined,

    preprocessing: readLines(
      data.preprocessing
    ),

    model:
      readText(
        data.modelArchitecture,
        readText(data.model)
      ) || undefined,

    training:
      readText(
        data.trainingApproach,
        readText(data.training)
      ) || undefined,

    metrics,

    evaluationNote:
      readText(
        data.evaluation,
        readText(data.evaluationNote)
      ) || undefined,

    screenshots,

    demoVideo:
      readPublicAsset(data.demoVideo) ||
      undefined,

    challenges: readLines(
      data.challenges
    ),

    lessonsLearned: readLines(
      data.lessonsLearned
    ),

    contributions: readLines(
      data.contributions
    ),

    limitations: readLines(
      data.limitations
    ),

    improvements: readLines(
      data.futureImprovements ??
        data.improvements
    ),

    references: readTextList(
      data.references
    )
      .map(readPublicUrl)
      .filter(
        (url): url is string =>
          url !== null
      ),
  };

  // Do not display empty case study sections.

  const hasContent = Object.values(
    result
  ).some((item) =>
    Array.isArray(item)
      ? item.length > 0
      : Boolean(item)
  );

  return hasContent ? result : null;
}

// ============================================================
// 15. PUBLIC PROJECT COLLECTION
// ============================================================

export async function getPublicProjects():
  Promise<PublicProject[]> {

  const records = await getPublicCollection(
    "projects"
  );

  return records.map(
    transformProject
  );
}

// ============================================================
// 16. PUBLIC FEATURED PROJECTS
// ============================================================

export async function getPublicFeaturedProjects():
  Promise<PublicProject[]> {

  const projects =
    await getPublicProjects();

  return projects.filter(
    (project) =>
      project.placement === "featured"
  );
}

// ============================================================
// 17. PUBLIC CODE GALLERY
// ============================================================

export async function getPublicCodeCollections():
  Promise<PublicProject[]> {

  const projects =
    await getPublicProjects();

  return projects.filter(
    (project) =>
      project.placement === "gallery"
  );
}

// ============================================================
// 18. INDIVIDUAL PROJECT DETAILS
// ============================================================

export async function getPublicProjectBySlug(
  slug: string
): Promise<PublicProjectDetails | null> {
  const record = await getPublicEntry(
    "projects",
    slug
  );

  if (!record) {
    return null;
  }

  const data = asObject(record.data);

  return {
    ...transformProject(record),

    caseStudy: transformCaseStudy(
      data.caseStudy
    ),
  };
}

// ============================================================
// 19. PROJECT COVER IMAGE MAPPING
// ============================================================

export function getPublicProjectCoverImages(
  projects: PublicProject[]
): Record<string, string> {

  return Object.fromEntries(
    projects.flatMap(
      (project) =>
        project.coverImage
          ? [[
              project.slug,
              project.coverImage,
            ]]
          : []
    )
  );
}

// ============================================================
// 20. PUBLIC PROFILE TYPE
// ============================================================

export interface PublicProfile {
  name: string;

  title: string;

  professionalTitles: string[];

  headline: string;

  email: string;

  phone: string;

  location: string;

  links: Record<string, string>;

  photograph: string | null;

  resumeUrl: string | null;

  transcriptUrl: string | null;
}

// ============================================================
// 21. SOCIAL LINK NORMALIZATION
// ============================================================

function transformSocialLinks(
  value: unknown
): Record<string, string> {

  const links = asObject(value);

  const entries: [string, string][] = [];

  for (
    const [platform, address]
    of Object.entries(links)
  ) {
    const url = readPublicUrl(
      address
    );

    if (
      platform.trim() &&
      url
    ) {
      entries.push([
        platform.trim(),
        url,
      ]);
    }
  }

  return Object.fromEntries(entries);
}

// ============================================================
// 22. PUBLIC PROFILE DATA
// ============================================================

export async function getPublicProfile():
  Promise<PublicProfile | null> {

  const record = await getPublicEntry(
    "profile",
    "personal-profile"
  );

  if (!record) {
    return null;
  }

  const data = asObject(record.data);

  const professionalTitles =
    readTextList(
      data.professionalTitles
    );

  const title =
    professionalTitles.join(" · ") ||
    readText(
      data.title,
      readText(data.headline)
    );

  return {
    name: readText(data.name),

    title,

    professionalTitles,

    headline: readText(
      data.headline,
      title
    ),

    email: readText(data.email),

    phone: readText(data.phone),

    location: readText(data.location),

    links: transformSocialLinks(
      data.links
    ),

    photograph: readPublicAsset(
      data.photograph
    ),

    resumeUrl: readPublicAsset(
      data.resumeUrl
    ),

    transcriptUrl: readPublicAsset(
      data.transcriptUrl
    ),
  };
}

// ============================================================
// 23. PUBLIC WEBSITE SETTINGS
// ============================================================

export async function getPublicSettings():
  Promise<DataObject | null> {

  const record = await getPublicEntry(
    "settings",
    "site-settings"
  );

  return record
    ? asObject(record.data)
    : null;
}

// ============================================================
// 24. PUBLIC CERTIFICATION TYPES
// ============================================================

export type CertificatePreviewType =
  | "image"
  | "pdf"
  | "none";

export interface PublicCertificateCourse {
  id: string;

  title: string;

  verifyUrl: string | null;

  preview: string;

  previewType: CertificatePreviewType;
}

export interface PublicCredentialGroup {
  id: string;

  title: string;

  category: string;

  issuer: string | null;

  status: string;

  credential: PublicCertificateCourse | null;

  courses: PublicCertificateCourse[];
}

export interface PublicCertificationStatistics {
  groups: number;

  programs: number;

  individualCourses: number;

  uniqueCredentials: number;

  verificationLinks: number;

  availablePreviews: number;

  issuers: number;

  categories: number;

  inProgress: number;
}

// ============================================================
// 25. CERTIFICATE VERIFICATION LINKS
// ============================================================

function readCertificateVerificationUrl(
  value: unknown
): string | null {

  const url = readPublicUrl(value);

  if (!url) {
    return null;
  }

  try {
    const parsed = new URL(url);

    if (parsed.protocol !== "https:") {
      return null;
    }

    return parsed.href;
  } catch {
    return null;
  }
}

// ============================================================
// 26. CERTIFICATE PREVIEW VALIDATION
// ============================================================

function readCertificatePreview(
  value: unknown
): string {

  let candidate = readText(value);

  if (!candidate) {
    return "";
  }

  // Support legacy relative certificate references.

  if (
    candidate.startsWith("images/certificates/")
  ) {
    candidate = `/${candidate}`;
  }

  const asset = readPublicAsset(candidate);

  if (!asset) {
    return "";
  }

  // Existing local certificate files.

  if (asset.startsWith("/")) {

    if (
      !asset.startsWith("/images/certificates/") &&
      !asset.startsWith("/documents/")
    ) {
      return "";
    }

    return /\.(jpe?g|png|webp|avif|pdf)$/i.test(
      asset
    )
      ? asset
      : "";
  }

  // Newly uploaded public Supabase certificates.

  const publicStorageAsset =
    readProjectCover(asset);

  if (!publicStorageAsset) {
    return "";
  }

  try {
    const url = new URL(publicStorageAsset);

    if (
      !/\.(jpe?g|png|webp|avif|pdf)$/i.test(
        url.pathname
      )
    ) {
      return "";
    }

    return publicStorageAsset;
  } catch {
    return "";
  }
}

// ============================================================
// 27. CERTIFICATE PREVIEW TYPE
// ============================================================

function getCertificatePreviewType(
  preview: string
): CertificatePreviewType {

  if (!preview) {
    return "none";
  }

  let pathname = preview;

  if (!preview.startsWith("/")) {
    try {
      pathname = new URL(preview).pathname;
    } catch {
      return "none";
    }
  }

  if (/\.pdf$/i.test(pathname)) {
    return "pdf";
  }

  if (
    /\.(jpe?g|png|webp|avif)$/i.test(pathname)
  ) {
    return "image";
  }

  return "none";
}

// ============================================================
// 28. INDIVIDUAL CERTIFICATE TRANSFORMATION
// ============================================================

function transformCertificateCourse(
  value: unknown,
  fallbackId: string
): PublicCertificateCourse | null {

  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value)
  ) {
    return null;
  }

  const data = asObject(value);

  const title = readText(data.title);

  if (!title) {
    return null;
  }

  const preview = readCertificatePreview(
    data.preview
  );

  return {
    id: readText(
      data.id,
      fallbackId
    ),

    title,

    verifyUrl:
      readCertificateVerificationUrl(
        data.verifyUrl
      ),

    preview,

    previewType:
      getCertificatePreviewType(
        preview
      ),
  };
}

// ============================================================
// 29. CERTIFICATION GROUP TRANSFORMATION
// ============================================================

function transformCredentialGroup(
  record: PortfolioContentRow
): PublicCredentialGroup | null {

  const data = asObject(record.data);

  const title = readText(data.title);

  if (!title) {
    return null;
  }

  const credential =
    transformCertificateCourse(
      data.credential,
      `${record.entry_key}-program`
    );

  const rawCourses = Array.isArray(
    data.courses
  )
    ? data.courses
    : [];

  const courses = rawCourses
    .map((course, index) =>
      transformCertificateCourse(
        course,
        `${record.entry_key}-course-${index + 1}`
      )
    )
    .filter(
      (
        course
      ): course is PublicCertificateCourse =>
        course !== null
    );

  return {
    id: record.entry_key,

    title,

    category: readText(
      data.category,
      "Professional Learning"
    ),

    issuer: readOptionalText(
      data.issuer
    ),

    status: readText(
      data.status,
      "Credential records"
    ),

    credential,

    courses,
  };
}

// ============================================================
// 30. ALL PUBLISHED CERTIFICATIONS
// ============================================================

export async function getPublicCertifications():
  Promise<PublicCredentialGroup[]> {

  const records =
    await getPublicCollection(
      "certifications"
    );

  return records
    .map(transformCredentialGroup)
    .filter(
      (
        group
      ): group is PublicCredentialGroup =>
        group !== null
    );
}

// ============================================================
// 31. INDIVIDUAL CERTIFICATION GROUP
// ============================================================

export async function getPublicCertificationByKey(
  entryKey: string
): Promise<PublicCredentialGroup | null> {

  const record = await getPublicEntry(
    "certifications",
    entryKey
  );

  if (!record) {
    return null;
  }

  return transformCredentialGroup(
    record
  );
}

// ============================================================
// 32. UNIQUE CERTIFICATE RECORDS
// ============================================================

export function getUniquePublicCredentials(
  groups: PublicCredentialGroup[]
): PublicCertificateCourse[] {

  const uniqueRecords = new Map<
    string,
    PublicCertificateCourse
  >();

  for (const group of groups) {

    const records = [
      ...(group.credential
        ? [group.credential]
        : []),

      ...group.courses,
    ];

    for (const credential of records) {

      const existing = uniqueRecords.get(
        credential.id
      );

      if (!existing) {

        uniqueRecords.set(
          credential.id,
          credential
        );

        continue;
      }

      // Prefer available information when the same
      // certificate appears in multiple programs.

      const preview =
        existing.preview ||
        credential.preview;

      uniqueRecords.set(
        credential.id,
        {
          ...existing,

          verifyUrl:
            existing.verifyUrl ||
            credential.verifyUrl,

          preview,

          previewType:
            getCertificatePreviewType(
              preview
            ),
        }
      );
    }
  }

  return Array.from(
    uniqueRecords.values()
  );
}

// ============================================================
// 33. CERTIFICATION STATISTICS
// ============================================================

export function calculateCertificationStatistics(
  groups: PublicCredentialGroup[]
): PublicCertificationStatistics {

  const credentials =
    getUniquePublicCredentials(groups);

  const uniqueCourseIds = new Set(
    groups.flatMap((group) =>
      group.courses.map(
        (course) => course.id
      )
    )
  );

  const issuers = new Set(
    groups
      .map((group) => group.issuer)
      .filter(
        (issuer): issuer is string =>
          issuer !== null
      )
  );

  const categories = new Set(
    groups.map(
      (group) => group.category
    )
  );

  return {
    groups: groups.length,

    programs: groups.filter(
      (group) => group.credential !== null
    ).length,

    individualCourses:
      uniqueCourseIds.size,

    uniqueCredentials:
      credentials.length,

    verificationLinks:
      credentials.filter(
        (credential) =>
          credential.verifyUrl !== null
      ).length,

    availablePreviews:
      credentials.filter(
        (credential) =>
          credential.previewType !== "none"
      ).length,

    issuers:
      issuers.size,

    categories:
      categories.size,

    inProgress:
      groups.filter((group) =>
        /progress|ongoing|learning/i.test(
          group.status
        )
      ).length,
  };
}

// ============================================================
// 34. PUBLIC CERTIFICATION STATISTICS QUERY
// ============================================================

export async function getPublicCertificationStatistics():
  Promise<PublicCertificationStatistics> {

  const groups =
    await getPublicCertifications();

  return calculateCertificationStatistics(
    groups
  );
}

// ============================================================
// 35. SELECTED PUBLIC CREDENTIAL GROUPS
// ============================================================

export async function getSelectedPublicCredentials(
  selectedTitles: string[]
): Promise<PublicCredentialGroup[]> {

  const groups =
    await getPublicCertifications();

  const groupsByTitle = new Map(
    groups.map((group) => [
      group.title.trim().toLowerCase(),
      group,
    ])
  );

  const selected: PublicCredentialGroup[] = [];

  const selectedIds = new Set<string>();

  for (const title of selectedTitles) {

    if (typeof title !== "string") {
      continue;
    }

    const group = groupsByTitle.get(
      title.trim().toLowerCase()
    );

    if (
      group &&
      !selectedIds.has(group.id)
    ) {

      selected.push(group);

      selectedIds.add(group.id);
    }
  }

  return selected;
}

// ============================================================
// 36. PUBLIC SKILL TYPES
// ============================================================

// Database levels:
// applied, studied, learning
//
// Frontend stages:
// applied, academic, exploring

export type PublicSkillLevel =
  | "applied"
  | "studied"
  | "learning";

export type PublicSkillStage =
  | "applied"
  | "academic"
  | "exploring";

export interface PublicSkill {
  id: string;

  name: string;

  level: PublicSkillLevel;

  stage: PublicSkillStage;
}

export interface PublicSkillDomain {
  id: string;

  title: string;

  shortTitle: string;

  description: string;

  icon: string;

  skills: PublicSkill[];
}

export interface PublicCurrentLearning {
  id: string;

  title: string;

  provider: string;

  description: string;

  icon: string;
}

export interface PublicSkillStatistics {
  domains: number;

  uniqueSkills: number;

  skillEntries: number;

  applied: number;

  studied: number;

  exploring: number;

  currentLearning: number;
}

// ============================================================
// 37. SKILL LEVEL NORMALIZATION
// ============================================================

function normalizeSkillLevel(
  value: unknown
): PublicSkillLevel | null {

  const level = readText(
    value
  ).toLowerCase();

  switch (level) {

    case "applied":
      return "applied";

    case "studied":
    case "academic":
      return "studied";

    case "learning":
    case "exploring":
      return "learning";

    default:
      return null;
  }
}

// ============================================================
// 38. FRONTEND SKILL STAGE MAPPING
// ============================================================

function getSkillStage(
  level: PublicSkillLevel
): PublicSkillStage {

  switch (level) {

    case "applied":
      return "applied";

    case "studied":
      return "academic";

    case "learning":
      return "exploring";
  }
}

// ============================================================
// 39. ICON IDENTIFIER NORMALIZATION
// ============================================================

function readIconIdentifier(
  value: unknown,
  fallback = "Compass"
): string {

  const name = readText(value);

  if (
    !name ||
    !/^[a-zA-Z][a-zA-Z0-9-]{0,79}$/.test(
      name
    )
  ) {
    return fallback;
  }

  return name;
}

// ============================================================
// 40. INDIVIDUAL SKILL TRANSFORMATION
// ============================================================

function transformSkill(
  value: unknown,
  fallbackId: string
): PublicSkill | null {

  const data = asObject(value);

  const name = readText(
    data.name
  );

  const level =
    normalizeSkillLevel(
      data.level ?? data.stage
    );

  // Do not assign an unsupported proficiency level.

  if (!name || !level) {
    return null;
  }

  return {
    id: readText(
      data.id,
      fallbackId
    ),

    name,

    level,

    stage: getSkillStage(level),
  };
}

// ============================================================
// 41. TECHNICAL DOMAIN TRANSFORMATION
// ============================================================

function transformSkillDomain(
  record: PortfolioContentRow
): PublicSkillDomain | null {

  const data = asObject(
    record.data
  );

  const title = readText(
    data.title
  );

  if (!title) {
    return null;
  }

  const rawSkills = Array.isArray(
    data.skills
  )
    ? data.skills
    : [];

  const skills = rawSkills
    .map((skill, index) =>
      transformSkill(
        skill,
        `${record.entry_key}-skill-${index + 1}`
      )
    )
    .filter(
      (
        skill
      ): skill is PublicSkill =>
        skill !== null
    );

  return {

    // Permanent database entry key.

    id: record.entry_key,

    title,

    shortTitle: readText(
      data.shortTitle,
      title
    ),

    description: readText(
      data.description
    ),

    icon: readIconIdentifier(
      data.icon
    ),

    skills,
  };
}

// ============================================================
// 42. ALL PUBLISHED TECHNICAL DOMAINS
// ============================================================

export async function getPublicSkillDomains():
  Promise<PublicSkillDomain[]> {

  const records =
    await getPublicCollection(
      "skills"
    );

  return records
    .map(transformSkillDomain)
    .filter(
      (
        domain
      ): domain is PublicSkillDomain =>
        domain !== null
    );
}

// ============================================================
// 43. INDIVIDUAL TECHNICAL DOMAIN
// ============================================================

export async function getPublicSkillDomainByKey(
  entryKey: string
): Promise<PublicSkillDomain | null> {

  const record = await getPublicEntry(
    "skills",
    entryKey
  );

  if (!record) {
    return null;
  }

  return transformSkillDomain(
    record
  );
}

// ============================================================
// 44. CURRENT LEARNING TRANSFORMATION
// ============================================================

function transformCurrentLearning(
  value: unknown,
  index: number
): PublicCurrentLearning | null {

  const data = asObject(value);

  const title = readText(
    data.title
  );

  if (!title) {
    return null;
  }

  return {
    id: readText(
      data.id,
      `current-learning-${index + 1}`
    ),

    title,

    provider: readText(
      data.provider
    ),

    description: readText(
      data.description
    ),

    icon: readIconIdentifier(
      data.icon
    ),
  };
}

// ============================================================
// 45. PUBLISHED CURRENT LEARNING
// ============================================================

export async function getPublicCurrentLearning():
  Promise<PublicCurrentLearning[]> {

  const record = await getPublicEntry(
    "profile",
    "personal-profile"
  );

  if (!record) {
    return [];
  }

  const data = asObject(record.data);

  if (!Array.isArray(data.currentLearning)) {
    return [];
  }

  return data.currentLearning
    .map(transformCurrentLearning)
    .filter(
      (
        item
      ): item is PublicCurrentLearning =>
        item !== null
    );
}

// ============================================================
// 46. SKILL STATISTICS
// ============================================================

export function calculatePublicSkillStatistics(
  domains: PublicSkillDomain[],
  currentLearning: PublicCurrentLearning[] = []
): PublicSkillStatistics {

  const allSkills = domains.flatMap(
    (domain) => domain.skills
  );

  const uniqueNames = new Set(
    allSkills.map(
      (skill) =>
        skill.name.trim().toLowerCase()
    )
  );

  function countUniqueLevel(
    level: PublicSkillLevel
  ) {

    return new Set(
      allSkills
        .filter((skill) =>
          skill.level === level
        )
        .map((skill) =>
          skill.name.trim().toLowerCase()
        )
    ).size;
  }

  return {
    domains: domains.length,

    uniqueSkills: uniqueNames.size,

    skillEntries: allSkills.length,

    applied:
      countUniqueLevel("applied"),

    studied:
      countUniqueLevel("studied"),

    exploring:
      countUniqueLevel("learning"),

    currentLearning:
      currentLearning.length,
  };
}

// ============================================================
// 47. PUBLIC SKILL STATISTICS QUERY
// ============================================================

export async function getPublicSkillStatistics():
  Promise<PublicSkillStatistics> {

  const [
    domains,
    currentLearning,
  ] = await Promise.all([
    getPublicSkillDomains(),
    getPublicCurrentLearning(),
  ]);

  return calculatePublicSkillStatistics(
    domains,
    currentLearning
  );
}

// ============================================================
// 48. PUBLIC SKILLS PAGE DATA
// ============================================================

export interface PublicSkillsPageData {
  domains: PublicSkillDomain[];

  currentLearning: PublicCurrentLearning[];

  statistics: PublicSkillStatistics;
}

export async function getPublicSkillsPageData():
  Promise<PublicSkillsPageData> {

  const [
    domains,
    currentLearning,
  ] = await Promise.all([
    getPublicSkillDomains(),
    getPublicCurrentLearning(),
  ]);

  return {
    domains,

    currentLearning,

    statistics:
      calculatePublicSkillStatistics(
        domains,
        currentLearning
      ),
  };
}

// ============================================================
// 49. PUBLIC EDUCATION TYPES
// ============================================================

export interface PublicSemester {
  id: string;

  semester: number;

  term: string;

  title: string;

  description: string;

  gpa: number | null;

  status: string;

  subjects: string[];

  highlights: string[];
}

export interface PublicAcademicFoundation {
  id: string;

  title: string;

  description: string;

  icon: string;

  topics: string[];
}

export interface PublicAcademicScore {
  display: string;

  obtained: number | null;

  total: number | null;

  percentage: number | null;
}

export interface PublicEducation {
  id: string;

  degree: string;

  university: string;

  session: string;

  cgpa: number | null;

  completedCredits: number | null;

  matric: string;

  intermediate: string;

  matricScore: PublicAcademicScore;

  intermediateScore: PublicAcademicScore;

  semesters: PublicSemester[];

  semesterGpa: (number | null)[];

  foundations: PublicAcademicFoundation[];
}

export interface PublicEducationStatistics {
  completedSemesters: number;

  gradedSemesters: number;

  totalSemesters: number;

  currentSemester: number | null;

  firstGpa: number | null;

  latestGpa: number | null;

  highestGpa: number | null;

  gpaImprovement: number | null;
}

// ============================================================
// 50. SAFE ACADEMIC NUMBER VALIDATION
// ============================================================

function readAcademicNumber(
  value: unknown,
  minimum: number,
  maximum: number
): number | null {

  let candidate: number;

  if (typeof value === "number") {

    candidate = value;

  } else if (
    typeof value === "string" &&
    value.trim() !== "" &&
    /^\d+(?:\.\d+)?$/.test(
      value.trim()
    )
  ) {

    candidate = Number(value);

  } else {

    return null;
  }

  if (
    !Number.isFinite(candidate) ||
    candidate < minimum ||
    candidate > maximum
  ) {
    return null;
  }

  return candidate;
}

// ============================================================
// 51. GPA VALIDATION
// ============================================================

function readAcademicGpa(
  value: unknown
): number | null {

  return readAcademicNumber(
    value,
    0,
    4
  );
}

// ============================================================
// 52. SEMESTER COURSEWORK TRANSFORMATION
// ============================================================

function transformSemesterSubjects(
  value: unknown
): string[] {

  if (!Array.isArray(value)) {
    return [];
  }

  const subjects = value.flatMap(
    (subject) => {

      // Support the original plain-text format.

      if (typeof subject === "string") {

        const name = subject.trim();

        return name ? [name] : [];
      }

      // Support editable subject records.

      const data = asObject(
        subject
      );

      const name = readText(
        data.name,
        readText(data.title)
      );

      return name ? [name] : [];
    }
  );

  return Array.from(
    new Set(subjects)
  );
}

// ============================================================
// 53. SEMESTER TRANSFORMATION
// ============================================================

function transformSemester(
  value: unknown
): PublicSemester | null {

  const data = asObject(value);

  const semester =
    readAcademicNumber(
      data.number ?? data.semester,
      1,
      100
    );

  if (
    semester === null ||
    !Number.isInteger(semester)
  ) {
    return null;
  }

  const gpa = readAcademicGpa(
    data.gpa
  );

  return {
    id: readText(
      data.id,
      `semester-${semester}`
    ),

    semester,

    term: readText(
      data.term
    ),

    title: readText(
      data.title,
      `Semester ${semester}`
    ),

    description: readText(
      data.description
    ),

    gpa,

    status: readText(
      data.status,
      gpa === null
        ? "Not graded"
        : "Completed"
    ),

    subjects:
      transformSemesterSubjects(
        data.subjects
      ),

    highlights:
      readTextList(
        data.highlights
      ),
  };
}

// ============================================================
// 54. ACADEMIC SCORE TRANSFORMATION
// ============================================================

function transformAcademicScore(
  value: unknown
): PublicAcademicScore {

  const display = readText(value);

  const pattern =
    /^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/;

  const match = display.match(
    pattern
  );

  if (!match) {
    return {
      display,

      obtained: null,

      total: null,

      percentage: null,
    };
  }

  const obtained = Number(
    match[1]
  );

  const total = Number(
    match[2]
  );

  if (
    !Number.isFinite(obtained) ||
    !Number.isFinite(total) ||
    obtained < 0 ||
    total <= 0 ||
    obtained > total
  ) {

    return {
      display,

      obtained: null,

      total: null,

      percentage: null,
    };
  }

  return {
    display,

    obtained,

    total,

    percentage: Math.round(
      (obtained / total) * 10000
    ) / 100,
  };
}

// ============================================================
// 55. ACADEMIC FOUNDATION TRANSFORMATION
// ============================================================

function transformAcademicFoundation(
  value: unknown,
  index: number
): PublicAcademicFoundation | null {

  const data = asObject(value);

  const title = readText(
    data.title
  );

  if (!title) {
    return null;
  }

  return {
    id: readText(
      data.id,
      `academic-foundation-${index + 1}`
    ),

    title,

    description: readText(
      data.description
    ),

    icon: readIconIdentifier(
      data.icon,
      "BookOpen"
    ),

    topics: readTextList(
      data.topics
    ),
  };
}

// ============================================================
// 56. EDUCATION RECORD TRANSFORMATION
// ============================================================

function transformEducation(
  record: PortfolioContentRow
): PublicEducation {

  const data = asObject(
    record.data
  );

  // Semester records are maintained individually
  // inside the published academic journey.

  const rawSemesters = Array.isArray(
    data.semesters
  )
    ? data.semesters
    : [];

  const semesters = rawSemesters
    .map(transformSemester)
    .filter(
      (
        semester
      ): semester is PublicSemester =>
        semester !== null
    )
    .sort(
      (a, b) =>
        a.semester - b.semester
    );

  const rawFoundations = Array.isArray(
    data.foundations
  )
    ? data.foundations
    : [];

  const foundations = rawFoundations
    .map(transformAcademicFoundation)
    .filter(
      (
        foundation
      ): foundation is PublicAcademicFoundation =>
        foundation !== null
    );

  const matricScore =
    transformAcademicScore(
      data.matric
    );

  const intermediateScore =
    transformAcademicScore(
      data.intermediate
    );

  const completedCredits =
    readAcademicNumber(
      data.completedCredits,
      0,
      1000
    );

  return {
    id: record.entry_key,

    degree: readText(
      data.degree
    ),

    university: readText(
      data.university
    ),

    session: readText(
      data.session
    ),

    cgpa: readAcademicGpa(
      data.cgpa
    ),

    completedCredits,

    matric: matricScore.display,

    intermediate:
      intermediateScore.display,

    matricScore,

    intermediateScore,

    semesters,

    semesterGpa: semesters.map(
      (semester) => semester.gpa
    ),

    foundations,
  };
}

// ============================================================
// 57. PUBLISHED EDUCATION RECORD
// ============================================================

export async function getPublicEducation():
  Promise<PublicEducation | null> {

  const record = await getPublicEntry(
    "education",
    "academic-journey"
  );

  if (!record) {
    return null;
  }

  return transformEducation(
    record
  );
}

// ============================================================
// 58. COMPLETED SEMESTER STATUS
// ============================================================

function isCompletedSemester(
  semester: PublicSemester
): boolean {

  const status = semester.status
    .trim()
    .toLowerCase();

  return [
    "completed",
    "complete",
    "finished",
  ].includes(status);
}

// ============================================================
// 59. CURRENT SEMESTER STATUS
// ============================================================

function isCurrentSemester(
  semester: PublicSemester
): boolean {

  const status = semester.status
    .trim()
    .toLowerCase();

  return [
    "in progress",
    "ongoing",
    "current",
    "enrolled",
  ].includes(status);
}

// ============================================================
// 60. DYNAMIC ACADEMIC STATISTICS
// ============================================================

export function calculateEducationStatistics(
  education: PublicEducation
): PublicEducationStatistics {

  const orderedSemesters = [
    ...education.semesters,
  ].sort(
    (a, b) =>
      a.semester - b.semester
  );

  const completedSemesters =
    orderedSemesters.filter(
      isCompletedSemester
    );

  const gradedSemesters =
    orderedSemesters.filter(
      (semester) =>
        semester.gpa !== null
    );

  const gpas = gradedSemesters
    .map(
      (semester) => semester.gpa
    )
    .filter(
      (gpa): gpa is number =>
        gpa !== null
    );

  const firstGpa =
    gpas[0] ?? null;

  const latestGpa =
    gpas[gpas.length - 1] ?? null;

  const highestGpa =
    gpas.length > 0
      ? Math.max(...gpas)
      : null;

  const gpaImprovement =
    gpas.length >= 2 &&
    firstGpa !== null &&
    latestGpa !== null
      ? Math.round(
          (latestGpa - firstGpa) * 100
        ) / 100
      : null;

  const activeSemesters =
    orderedSemesters.filter(
      isCurrentSemester
    );

  const currentSemester =
    activeSemesters[
      activeSemesters.length - 1
    ]?.semester ?? null;

  return {
    completedSemesters:
      completedSemesters.length,

    gradedSemesters:
      gradedSemesters.length,

    totalSemesters:
      orderedSemesters.length,

    currentSemester,

    firstGpa,

    latestGpa,

    highestGpa,

    gpaImprovement,
  };
}

// ============================================================
// 61. EDUCATION PAGE DATA
// ============================================================

export interface PublicEducationPageData {

  education: PublicEducation | null;

  statistics: PublicEducationStatistics | null;
}

export async function getPublicEducationPageData():
  Promise<PublicEducationPageData> {

  const education =
    await getPublicEducation();

  return {
    education,

    statistics: education
      ? calculateEducationStatistics(
          education
        )
      : null,
  };
}

// ============================================================
// 62. PUBLIC ACADEMIC STATISTICS QUERY
// ============================================================

export async function getPublicEducationStatistics():
  Promise<PublicEducationStatistics | null> {

  const education =
    await getPublicEducation();

  return education
    ? calculateEducationStatistics(
        education
      )
    : null;
}

// ============================================================
// 63. PUBLIC EXPERIENCE TYPES
// ============================================================

export interface PublicExperience {
  id: string;

  title: string;

  name: string;

  organization: string;

  type: string;

  category: string;

  role: string;

  status: string;

  description: string;

  overview: string;

  icon: string;

  technologies: string[];

  responsibilities: string[];

  achievements: string[];

  startDate: string | null;

  endDate: string | null;

  location: string | null;

  website: string | null;
}

export interface PublicProfessionalApproach {
  id: string;

  title: string;

  description: string;

  icon: string;
}

export interface PublicExperienceStatistics {
  total: number;

  delivered: number;

  completed: number;

  inProgress: number;

  internships: number;

  organizations: number;
}

// ============================================================
// 64. EXPERIENCE STATUS NORMALIZATION
// ============================================================

function normalizeExperienceStatus(
  value: unknown
): string {

  const status = readText(value);

  switch (status.toLowerCase()) {

    case "delivered":
      return "Delivered";

    case "completed":
    case "complete":
      return "Completed";

    case "in progress":
    case "in-progress":
    case "ongoing":
      return "In progress";

    case "active":
      return "Active";

    case "planned":
      return "Planned";

    default:
      return status || "Status not specified";
  }
}

// ============================================================
// 65. EXPERIENCE CATEGORY NORMALIZATION
// ============================================================

function normalizeExperienceCategory(
  value: unknown
): string {

  const category = readText(
    value
  );

  switch (category.toLowerCase()) {

    case "client":
    case "client application":
    case "client-application":
    case "client project":
    case "client-project":
      return "Client Application";

    case "internship":
      return "Internship";

    case "freelance":
      return "Freelance";

    case "employment":
      return "Employment";

    case "research":
      return "Research";

    case "volunteer":
      return "Volunteer Experience";

    default:

      return category ||
        "Professional Experience";
  }
}

// ============================================================
// 66. EXPERIENCE RECORD TRANSFORMATION
// ============================================================

function transformExperience(
  record: PortfolioContentRow
): PublicExperience | null {

  const data = asObject(
    record.data
  );

  const title = readText(
    data.title,
    readText(data.name)
  );

  if (!title) {
    return null;
  }

  const category =
    normalizeExperienceCategory(
      data.type ?? data.category
    );

  const description = readText(
    data.description
  );

  return {

    id: record.entry_key,

    title,

    // Compatibility with the previous frontend.

    name: title,

    organization: readText(
      data.organization
    ),

    type: category,

    category,

    role: readText(
      data.role
    ),

    status:
      normalizeExperienceStatus(
        data.status
      ),

    description,

    overview: readText(
      data.overview,
      description
    ),

    icon: readIconIdentifier(
      data.icon,
      "Briefcase"
    ),

    technologies:
      readTextList(
        data.technologies
      ),

    responsibilities:
      readLines(
        data.responsibilities
      ),

    achievements:
      readLines(
        data.achievements
      ),

    startDate:
      readOptionalText(
        data.startDate
      ),

    endDate:
      readOptionalText(
        data.endDate
      ),

    location:
      readOptionalText(
        data.location
      ),

    website:
      readPublicUrl(
        data.website ?? data.url
      ),
  };
}

// ============================================================
// 67. ALL PUBLISHED EXPERIENCE RECORDS
// ============================================================

export async function getPublicExperience():
  Promise<PublicExperience[]> {

  const records =
    await getPublicCollection(
      "experience"
    );

  return records
    .map(transformExperience)
    .filter(
      (
        experience
      ): experience is PublicExperience =>
        experience !== null
    );
}

// ============================================================
// 68. INDIVIDUAL EXPERIENCE RECORD
// ============================================================

export async function getPublicExperienceByKey(
  entryKey: string
): Promise<PublicExperience | null> {

  const record = await getPublicEntry(
    "experience",
    entryKey
  );

  if (!record) {
    return null;
  }

  return transformExperience(
    record
  );
}

// ============================================================
// 69. PROFESSIONAL APPROACH TRANSFORMATION
// ============================================================

function transformProfessionalApproach(
  value: unknown,
  index: number
): PublicProfessionalApproach | null {

  const data = asObject(value);

  const title = readText(
    data.title
  );

  if (!title) {
    return null;
  }

  return {
    id: readText(
      data.id,
      `professional-approach-${index + 1}`
    ),

    title,

    description: readText(
      data.description
    ),

    // Support both migrated and new icon fields.

    icon: readIconIdentifier(
      data.icon ?? data.Icon,
      "Briefcase"
    ),
  };
}

// ============================================================
// 70. PUBLISHED PROFESSIONAL APPROACH
// ============================================================

export async function getPublicProfessionalApproach():
  Promise<PublicProfessionalApproach[]> {

  const record = await getPublicEntry(
    "profile",
    "personal-profile"
  );

  if (!record) {
    return [];
  }

  const data = asObject(
    record.data
  );

  if (
    !Array.isArray(
      data.professionalApproach
    )
  ) {
    return [];
  }

  return data.professionalApproach
    .map(transformProfessionalApproach)
    .filter(
      (
        item
      ): item is PublicProfessionalApproach =>
        item !== null
    );
}

// ============================================================
// 71. DYNAMIC EXPERIENCE STATISTICS
// ============================================================

export function calculateExperienceStatistics(
  experiences: PublicExperience[]
): PublicExperienceStatistics {

  const organizations = new Set(
    experiences
      .map((experience) =>
        experience.organization
          .trim()
          .toLowerCase()
      )
      .filter(Boolean)
  );

  return {

    total:
      experiences.length,

    delivered:
      experiences.filter(
        (experience) =>
          experience.status === "Delivered"
      ).length,

    completed:
      experiences.filter(
        (experience) =>
          experience.status === "Completed"
      ).length,

    inProgress:
      experiences.filter(
        (experience) =>
          experience.status === "In progress" ||
          experience.status === "Active"
      ).length,

    internships:
      experiences.filter(
        (experience) =>
          experience.category === "Internship"
      ).length,

    organizations:
      organizations.size,
  };
}

// ============================================================
// 72. EXPERIENCE PAGE DATA
// ============================================================

export interface PublicExperiencePageData {

  experiences: PublicExperience[];

  professionalApproach:
    PublicProfessionalApproach[];

  statistics:
    PublicExperienceStatistics;
}

export async function getPublicExperiencePageData():
  Promise<PublicExperiencePageData> {

  const [
    experiences,
    professionalApproach,
  ] = await Promise.all([
    getPublicExperience(),
    getPublicProfessionalApproach(),
  ]);

  return {
    experiences,

    professionalApproach,

    statistics:
      calculateExperienceStatistics(
        experiences
      ),
  };
}

// ============================================================
// 73. PUBLIC EXPERIENCE STATISTICS QUERY
// ============================================================

export async function getPublicExperienceStatistics():
  Promise<PublicExperienceStatistics> {

  const experiences =
    await getPublicExperience();

  return calculateExperienceStatistics(
    experiences
  );
}

// ============================================================
// 74. PUBLIC LEARNING TYPES
// ============================================================

export interface PublicLearningPlaylist {
  id: string;

  title: string;

  url: string;

  playlistId: string | null;

  category: string;

  description: string;

  icon: string;

  thumbnail: string | null;
}

export interface PublicLearningStatistics {
  playlists: number;

  categories: number;

  playablePlaylists: number;

  customThumbnails: number;
}

export interface PublicLearningPageData {
  playlists: PublicLearningPlaylist[];

  channelUrl: string | null;

  statistics: PublicLearningStatistics;
}

// ============================================================
// 75. SAFE YOUTUBE URL VALIDATION
// ============================================================

function readYouTubeUrl(
  value: unknown
): string | null {

  const safeUrl = readPublicUrl(
    value
  );

  if (!safeUrl) {
    return null;
  }

  try {

    const url = new URL(
      safeUrl
    );

    const allowedHosts = [
      "youtube.com",

      "www.youtube.com",

      "m.youtube.com",

      "youtu.be",
    ];

    if (
      url.protocol !== "https:" ||
      !allowedHosts.includes(
        url.hostname
      ) ||
      url.port
    ) {
      return null;
    }

    return url.href;

  } catch {
    return null;
  }
}

// ============================================================
// 76. YOUTUBE PLAYLIST IDENTIFIER
// ============================================================

function readYouTubePlaylistId(
  value: unknown
): string | null {

  const playlistUrl =
    readYouTubeUrl(value);

  if (!playlistUrl) {
    return null;
  }

  try {

    const url = new URL(
      playlistUrl
    );

    const playlistId =
      url.searchParams.get("list");

    if (
      !playlistId ||
      !/^[a-zA-Z0-9_-]{1,128}$/.test(
        playlistId
      )
    ) {
      return null;
    }

    return playlistId;

  } catch {
    return null;
  }
}

// ============================================================
// 77. LEARNING CATEGORY FALLBACKS
// ============================================================

// Preserve the original playlist categorization
// for migrated records without custom metadata.

function inferLearningMetadata(
  title: string
): {
  category: string;

  description: string;

  icon: string;
} {

  const normalized =
    title.toLowerCase();

  if (
    normalized.includes("generative") ||
    normalized.includes("genai")
  ) {

    return {
      category: "Artificial Intelligence",

      description:
        "Explore the foundations of generative artificial intelligence and the concepts behind modern AI systems.",

      icon: "BrainCircuit",
    };
  }

  if (
    normalized.includes("visualization") ||
    normalized.includes("data science") ||
    normalized.includes("data analytics")
  ) {

    return {
      category: "Data Science",

      description:
        "Explore data analysis, visualization and the transformation of data into meaningful insights.",

      icon: "ChartNoAxesCombined",
    };
  }

  if (
    normalized.includes("linear algebra") ||
    normalized.includes("calculus") ||
    normalized.includes("probability") ||
    normalized.includes("statistics")
  ) {

    return {
      category: "Mathematics",

      description:
        "Study mathematical foundations supporting computational problem-solving and intelligent systems.",

      icon: "Sigma",
    };
  }

  if (
    normalized.includes("automata")
  ) {

    return {
      category: "Computer Science",

      description:
        "Explore formal languages, computational models and the theoretical foundations of computer science.",

      icon: "Layers3",
    };
  }

  if (
    normalized.includes("compiler")
  ) {

    return {
      category: "Computer Science",

      description:
        "Understand compiler construction and the transformation of programming languages.",

      icon: "Code2",
    };
  }

  if (
    normalized.includes("algorithm") ||
    normalized.includes("data structures") ||
    normalized.includes("programming")
  ) {

    return {
      category: "Computer Science",

      description:
        "Explore algorithmic thinking, computational efficiency and technical problem-solving approaches.",

      icon: "Code2",
    };
  }

  if (
    normalized.includes("machine learning") ||
    normalized.includes("deep learning") ||
    normalized.includes("computer vision") ||
    normalized.includes("agentic ai")
  ) {

    return {
      category: "Artificial Intelligence",

      description:
        "Explore concepts and practical applications in artificial intelligence and intelligent systems.",

      icon: "BrainCircuit",
    };
  }

  return {

    category: "Other",

    description:
      "Educational content from my technical learning and knowledge-sharing journey.",

    icon: "BookOpen",
  };
}

// ============================================================
// 78. LEARNING THUMBNAIL VALIDATION
// ============================================================

function readLearningThumbnail(
  value: unknown
): string | null {

  const thumbnail =
    readProjectCover(value);

  if (!thumbnail) {
    return null;
  }

  try {

    const pathname = thumbnail.startsWith("/")
      ? thumbnail
      : new URL(thumbnail).pathname;

    if (
      !/\.(jpe?g|png|webp|avif|gif)$/i.test(
        pathname
      )
    ) {
      return null;
    }

    return thumbnail;

  } catch {
    return null;
  }
}

// ============================================================
// 79. PLAYLIST TRANSFORMATION
// ============================================================

function transformLearningPlaylist(
  record: PortfolioContentRow
): PublicLearningPlaylist | null {

  const data = asObject(
    record.data
  );

  const title = readText(
    data.title
  );

  const url = readYouTubeUrl(
    data.url
  );

  // Only expose valid published YouTube records.

  if (!title || !url) {
    return null;
  }

  const inferred =
    inferLearningMetadata(title);

  return {

    id: record.entry_key,

    title,

    url,

    playlistId:
      readYouTubePlaylistId(url),

    // Explicit database metadata takes precedence.

    category: readText(
      data.category,
      inferred.category
    ),

    description: readText(
      data.description,
      inferred.description
    ),

    icon: readIconIdentifier(
      data.icon,
      inferred.icon
    ),

    thumbnail:
      readLearningThumbnail(
        data.thumbnail ??
        data.thumbnailUrl ??
        data.coverImage
      ),
  };
}

// ============================================================
// 80. ALL PUBLISHED LEARNING PLAYLISTS
// ============================================================

export async function getPublicLearningPlaylists():
  Promise<PublicLearningPlaylist[]> {

  const records =
    await getPublicCollection(
      "playlists"
    );

  return records
    .map(transformLearningPlaylist)
    .filter(
      (
        playlist
      ): playlist is PublicLearningPlaylist =>
        playlist !== null
    );
}

// ============================================================
// 81. INDIVIDUAL LEARNING PLAYLIST
// ============================================================

export async function getPublicLearningPlaylistByKey(
  entryKey: string
): Promise<PublicLearningPlaylist | null> {

  const record = await getPublicEntry(
    "playlists",
    entryKey
  );

  if (!record) {
    return null;
  }

  return transformLearningPlaylist(
    record
  );
}

// ============================================================
// 82. PUBLIC YOUTUBE CHANNEL LINK
// ============================================================

export async function getPublicYouTubeChannel():
  Promise<string | null> {

  const profile =
    await getPublicProfile();

  if (!profile) {
    return null;
  }

  return readYouTubeUrl(
    profile.links.YouTube
  );
}

// ============================================================
// 83. LEARNING STATISTICS
// ============================================================

export function calculateLearningStatistics(
  playlists: PublicLearningPlaylist[]
): PublicLearningStatistics {

  const categories = new Set(
    playlists.map(
      (playlist) =>
        playlist.category
          .trim()
          .toLowerCase()
    )
  );

  return {

    playlists:
      playlists.length,

    categories:
      categories.size,

    playablePlaylists:
      playlists.filter(
        (playlist) =>
          playlist.playlistId !== null
      ).length,

    customThumbnails:
      playlists.filter(
        (playlist) =>
          playlist.thumbnail !== null
      ).length,
  };
}

// ============================================================
// 84. LEARNING PAGE DATA
// ============================================================

export async function getPublicLearningPageData():
  Promise<PublicLearningPageData> {

  const [
    playlists,
    channelUrl,
  ] = await Promise.all([
    getPublicLearningPlaylists(),
    getPublicYouTubeChannel(),
  ]);

  return {

    playlists,

    channelUrl,

    statistics:
      calculateLearningStatistics(
        playlists
      ),
  };
}

// ============================================================
// 85. PUBLIC LEARNING STATISTICS QUERY
// ============================================================

export async function getPublicLearningStatistics():
  Promise<PublicLearningStatistics> {

  const playlists =
    await getPublicLearningPlaylists();

  return calculateLearningStatistics(
    playlists
  );
}

// ============================================================
// END OF PUBLIC PORTFOLIO DATA LAYER
// ============================================================