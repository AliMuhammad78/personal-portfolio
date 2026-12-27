import { existsSync } from "node:fs";
import path from "node:path";

import { Suspense, Fragment } from "react";

import Link from "next/link";
import Image from "next/image";

import * as motion from "motion/react-client";

import {
  ArrowUpRight,
  ArrowRight,
  Download,
  MapPin,
  Brain,
  Eye,
  Cpu,
  Database,
  Code2,
  Layers,
  Briefcase,
  GraduationCap,
  BookOpen,
  CircleCheck,
  Clock,
  Play,
  FolderOpen,
  Award,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

import {
  getPublicProfile,
  getPublicSettings,
  getPublicEntry,
  getPublicProjects,
  getPublicCertifications,
  getPublicEducation,
  getPublicExperience,
  getPublicLearningPlaylists,
} from "@/lib/portfolio/public-data";

import type {
  PublicProject,
} from "@/lib/portfolio/public-data";

// ============================================================
// HOMEPAGE TYPES
// ============================================================

type Project = PublicProject;

type DataObject = Record<string, unknown>;

interface TechnicalDomain {
  icon: LucideIcon;
  title: string;
  description: string;
  technologies: string[];
  learning: boolean;
}

interface JourneyStage {
  title: string;
  description: string;
}

// ============================================================
// SAFE DATA UTILITIES
// ============================================================

function asObject(value: unknown): DataObject {
  return value !== null &&
    typeof value === "object" &&
    !Array.isArray(value)
    ? value as DataObject
    : {};
}

function readText(value: unknown): string {
  return typeof value === "string"
    ? value.trim()
    : "";
}

function readTextList(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return Array.from(
    new Set(
      value
        .map(readText)
        .filter(Boolean)
    )
  );
}

// ============================================================
// PUBLIC ASSET UTILITIES
// ============================================================

function availableAsset(
  asset: string | null | undefined
): string | null {
  if (!asset) {
    return null;
  }

  // Remote references have already been normalized
  // by the public portfolio data layer.

  if (!asset.startsWith("/")) {
    return asset;
  }

  try {
    const decoded = decodeURIComponent(asset);

    if (
      decoded.startsWith("//") ||
      decoded.includes("\\") ||
      decoded.split("/").includes("..") ||
      decoded.split("/").includes(".")
    ) {
      return null;
    }

    const assetPath = path.join(
      process.cwd(),
      "public",
      decoded.slice(1)
    );

    return existsSync(assetPath)
      ? asset
      : null;

  } catch {
    return null;
  }
}

// ============================================================
// ICON REGISTRY
// ============================================================

const homeIcons: Record<string, LucideIcon> = {
  Brain,
  Eye,
  Cpu,
  Database,
  Code2,
  Layers,
  Briefcase,
  GraduationCap,
  BookOpen,
  FolderOpen,
  Award,
};

function getProjectIcon(
  project: Project
): LucideIcon {
  const category = project.category.toLowerCase();

  if (category.includes("vision")) {
    return Eye;
  }

  if (
    category.includes("parallel") ||
    category.includes("gpu")
  ) {
    return Cpu;
  }

  if (
    category.includes("machine learning") ||
    category.includes("deep learning") ||
    category.includes("artificial intelligence")
  ) {
    return Brain;
  }

  if (
    category.includes("data") ||
    category.includes("analytics")
  ) {
    return Database;
  }

  if (category.includes("final year")) {
    return Layers;
  }

  if (
    category.includes("software") ||
    category.includes("web") ||
    category.includes("mobile")
  ) {
    return Code2;
  }

  return FolderOpen;
}

// ============================================================
// DYNAMIC TECHNICAL DOMAINS
// ============================================================

function transformTechnicalDomains(
  value: unknown
): TechnicalDomain[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.flatMap((item) => {
    const domain = asObject(item);

    const title = readText(domain.title);

    if (!title) {
      return [];
    }

    const iconName = readText(domain.icon);

    return [{
      title,
      description: readText(domain.description),
      technologies: readTextList(domain.technologies),
      learning: domain.learning === true,
      icon: Object.prototype.hasOwnProperty.call(
        homeIcons,
        iconName
      )
        ? homeIcons[iconName]
        : Layers,
    }];
  });
}

// ============================================================
// DYNAMIC JOURNEY
// ============================================================

function transformJourneyStages(
  value: unknown
): JourneyStage[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.flatMap((item) => {
    const stage = asObject(item);

    const title = readText(stage.title);

    if (!title) {
      return [];
    }

    return [{
      title,
      description: readText(stage.description),
    }];
  });
}

// ============================================================
// REUSABLE THEME-AWARE SECTION HEADING
// ============================================================

interface SectionHeadingProps {
  label: string;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
}

function SectionHeading({
  label,
  title,
  description,
  href,
  linkLabel,
}: SectionHeadingProps) {
  return (
    <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">

      <div>

        <div className="eyebrow mb-3">

          <span className="dot" />

          {label}

        </div>

        <h2 className="text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl lg:text-5xl">

          {title}

        </h2>

        {description && (
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">

            {description}

          </p>
        )}

      </div>

      {href && linkLabel && (
        <Link
          href={href}
          className="group inline-flex shrink-0 items-center gap-2 self-start text-sm font-semibold text-accent-ink sm:self-auto"
        >

          {linkLabel}

          <ArrowUpRight
            size={17}
            aria-hidden="true"
            className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none"
          />

        </Link>
      )}

    </div>
  );
}

// ============================================================
// FEATURED PROJECT CARD
// ============================================================

function FeaturedProjectCard({
  project,
  index,
}: {
  project: Project;
  index: number;
}) {
  const image = availableAsset(project.coverImage);

  const Icon = getProjectIcon(project);

  const tags = Array.from(
    new Set(
      [
        project.language,
        ...(project.topics ?? []),
      ].filter(Boolean),
    ),
  ).slice(0, 3);

  const specialStatus =
    project.status !== "Published repository";

  return (
    <motion.article
      initial={{ opacity: 0.85 }}
      whileInView={{ opacity: 1 }}
      viewport={{
        once: true,
        amount: 0.1,
      }}
      transition={{
        duration: 0.35,
        delay: (index % 3) * 0.06,
      }}
      className="interactive-card surface-card group relative isolate flex min-w-0 flex-col overflow-hidden rounded-2xl"
    >

      {/* Dark media cover for visual contrast */}

      <div className="theme-dark relative isolate aspect-[16/9] overflow-hidden border-b border-line bg-surface-muted">

        {image ? (
          <>

            <Image
              src={image}
              unoptimized={!image.startsWith("/")}
              alt={`${project.title} project preview`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-700 motion-safe:group-hover:scale-105 motion-reduce:transition-none"
            />

            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#101C17]/40 to-transparent"
            />

          </>
        ) : (
          <div className="subtle-grid relative grid h-full place-items-center">

            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,#304F2E55,transparent_70%)]"
            />

            <div className="relative grid size-20 place-items-center rounded-2xl border border-[#B7F34A]/20 bg-[#101C17]/70 text-[#B7F34A] shadow-[0_0_35px_#B7F34A0D]">

              <Icon
                size={37}
                strokeWidth={1.4}
                aria-hidden="true"
              />

            </div>

          </div>
        )}

        {/* Project category */}

        <div className="absolute left-4 top-4">

          <span className="inline-flex rounded-md border border-[#304238] bg-[#101C17]/90 px-2.5 py-1.5 text-[10px] font-medium text-[#F4F5EF] backdrop-blur-md">

            {project.category}

          </span>

        </div>

        {specialStatus && (
          <div className="absolute bottom-4 right-4">

            <span className="rounded-md border border-[#F5C66B]/25 bg-[#101C17]/95 px-2.5 py-1 text-[10px] font-medium text-[#F5C66B]">

              {project.status}

            </span>

          </div>
        )}

      </div>

      {/* Theme-aware project content */}

      <div className="flex flex-1 flex-col p-6">

        <div className="mb-3 flex items-start justify-between gap-3">

          <h3 className="text-xl font-bold tracking-tight text-ink">

            {project.title}

          </h3>

          <Link
            href={`/projects/${project.slug}`}
            aria-label={`View ${project.title} details`}
            className="grid size-9 shrink-0 place-items-center rounded-lg border border-line bg-page text-accent-ink transition-colors duration-300 hover:bg-[#B7F34A] hover:text-[#101C17]"
          >

            <ArrowUpRight
              size={18}
              aria-hidden="true"
            />

          </Link>

        </div>

        <p className="mb-5 line-clamp-3 text-[13px] leading-relaxed text-ink-muted">

          {project.description}

        </p>

        <div className="mb-6 mt-auto flex flex-wrap gap-2">

          {tags.map((tag) => (
            <span
              key={tag}
              className="tag"
            >

              {tag}

            </span>
          ))}

        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">

          {project.github && (
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted transition-colors hover:text-accent-ink"
            >

              <Code2
                size={14}
                aria-hidden="true"
              />

              Repository

            </a>
          )}

          <Link
            href={`/projects/${project.slug}`}
            className="group/details ml-auto inline-flex items-center gap-2 text-xs font-semibold text-accent-ink"
          >

            View Details

            <ArrowRight
              size={14}
              aria-hidden="true"
              className="transition-transform duration-300 group-hover/details:translate-x-1 motion-reduce:transition-none"
            />

          </Link>

        </div>

      </div>

    </motion.article>
  );
}

// ============================================================
// MAIN HOMEPAGE
// ============================================================

async function HomePageContent() {

  const [
    profile,
    settings,
    profileRecord,
    projects,
    credentials,
    education,
    experiences,
    playlists,
  ] = await Promise.all([
    getPublicProfile(),
    getPublicSettings(),
    getPublicEntry(
      "profile",
      "personal-profile"
    ),
    getPublicProjects(),
    getPublicCertifications(),
    getPublicEducation(),
    getPublicExperience(),
    getPublicLearningPlaylists(),
  ]);

  if (!profile || !profile.name.trim()) {
    return (
      <section className="theme-dark section-padding">
        <div className="section-container text-center">
          <h1 className="text-3xl font-bold text-ink">
            Portfolio
          </h1>

          <p className="mt-4 text-ink-muted">
            Profile information is currently unavailable.
          </p>

          <Link
            href="/projects"
            className="button primary mt-7"
          >
            Explore Projects
          </Link>
        </div>
      </section>
    );
  }

  const profileData = asObject(
    profileRecord?.data
  );

  const profileImage = availableAsset(
    profile.photograph
  );

  const resumeUrl =
    settings?.showResume === true
      ? availableAsset(profile.resumeUrl)
      : null;

  const contactEnabled =
    settings?.contactEnabled === true;

  const nameParts = profile.name
    .trim()
    .split(/\s+/);

  const lastName =
    nameParts.length > 1
      ? nameParts[nameParts.length - 1]
      : "";

  const firstNames =
    nameParts.length > 1
      ? nameParts.slice(0, -1).join(" ")
      : profile.name;

  const initials = nameParts
    .slice(0, 2)
    .map((name) => name.charAt(0).toUpperCase())
    .join("");

  const professionalTitles =
    profile.professionalTitles.length > 0
      ? profile.professionalTitles
      : profile.title
        ? [profile.title]
        : [];

  const featuredProjects = projects.filter(
    (project) => project.placement === "featured"
  );

  // Preserve the existing homepage selection where
  // those projects remain published and featured.

  const preferredIds = ["1", "2", "3", "4", "5", "67"];

  const preferredProjects = preferredIds
    .map((id) =>
      featuredProjects.find(
        (project) => String(project.id) === id
      )
    )
    .filter(
      (project): project is Project =>
        project !== undefined
    );

  const preferredSlugs = new Set(
    preferredProjects.map(
      (project) => project.slug
    )
  );

  const selectedProjects = [
    ...preferredProjects,

    ...featuredProjects.filter(
      (project) =>
        !preferredSlugs.has(project.slug)
    ),
  ].slice(0, 6);

  const projectCount = projects.filter(
    (project) => project.placement !== "gallery"
  ).length;

  const codeCount = projects.filter(
    (project) => project.placement === "gallery"
  ).length;

  const programCount = credentials.filter(
    (group) => group.credential !== null
  ).length;

  const technicalDomains = transformTechnicalDomains(
    profileData.technicalDomains
  );

  const journeyStages = transformJourneyStages(
    profileData.journeyStages
  );

  const selectedCredentialNames = readTextList(
    profileData.selectedCredentialNames
  );

  const selectedCredentials =
    Array.isArray(profileData.selectedCredentialNames)
      ? selectedCredentialNames.flatMap((name) => {
          const credential = credentials.find(
            (group) =>
              group.title.toLowerCase() ===
              name.toLowerCase()
          );

          return credential ? [credential] : [];
        })
      : credentials
          .filter((group) => group.credential !== null)
          .slice(0, 4);

  const professionalPlatforms = [
    "GitHub",
    "LinkedIn",
    "Kaggle",
    "YouTube",
  ].flatMap((name) => {
    const href = profile.links[name];

    return href
      ? [{ name, href }]
      : [];
  });

  const statistics = [
    {
      value: projectCount,
      label: "Project entries",
      icon: FolderOpen,
    },

    {
      value: codeCount,
      label: "Code collections",
      icon: Code2,
    },

    {
      value: programCount,
      label: "Program credential groups",
      icon: Award,
    },

    {
      value: education?.cgpa?.toFixed(2) ?? "—",
      label: "University CGPA",
      icon: GraduationCap,
    },
  ];

  return (
    <div className="relative isolate overflow-hidden">

      {/* ======================================================
          01. HERO SECTION - DARK
      ====================================================== */}

      <section className="theme-dark relative isolate overflow-hidden">

        {/* Technical background grid */}

        <div
          aria-hidden="true"
          className="subtle-grid pointer-events-none absolute inset-0 -z-20 opacity-30 [mask-image:linear-gradient(to_bottom,black,transparent)]"
        />

        {/* Ambient lighting */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 -top-40 -z-10 size-[650px] rounded-full bg-[#B7F34A]/[0.035] blur-[140px]"
        />

        <div className="section-container relative grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[1.2fr_0.8fr] lg:gap-20 lg:py-28">

          {/* Personal introduction */}

          <div className="animate-fade-up">

            <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-[11px] text-accent-ink">

              <span className="dot" />

              {education?.degree || "Professional Portfolio"}

            </div>

            <h1 className="mt-6 text-[clamp(3rem,6vw,6rem)] font-bold leading-[1.02] tracking-[-0.065em] text-ink">

              {firstNames}

              {lastName && (
                <span className="block text-accent-ink">
                  {lastName}.
                </span>
              )}

            </h1>

            <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 font-display text-base font-semibold sm:text-lg">

              {professionalTitles.map(
                (title, index) => (
                  <Fragment key={`${title}-${index}`}>

                    {index > 0 && (
                      <span
                        aria-hidden="true"
                        className="size-1 rounded-full bg-accent-fill"
                      />
                    )}

                    <span
                      className={
                        index === 0
                          ? "text-ink"
                          : "text-ink-secondary"
                      }
                    >
                      {title}
                    </span>

                  </Fragment>
                )
              )}

            </div>

            <p className="mt-6 max-w-[600px] text-[15px] leading-[1.95] text-ink-muted sm:text-base">

              {profile.headline &&
              profile.headline !== profile.title
                ? profile.headline
                : "Combining mathematical foundations, artificial intelligence and software engineering to build intelligent systems for real-world problems. Currently exploring the intersection of model development, production AI and reliable software systems."}

            </p>

            {/* Location */}

            {profile.location && (
            <div className="mt-5 flex items-center gap-2 text-xs text-ink-muted">

              <MapPin
                size={15}
                aria-hidden="true"
                className="text-accent-ink"
              />

              {profile.location}

            </div>
            )}

            {/* Primary actions */}

            <div className="mt-8 flex flex-wrap items-center gap-3">

              <Link
                href="/projects"
                className="button primary"
              >

                Explore My Work

                <ArrowUpRight
                  size={17}
                  aria-hidden="true"
                />

              </Link>

              {resumeUrl ? (
                <a
                  href={resumeUrl}
                  download={resumeUrl.startsWith("/")}
                  target={
                    resumeUrl.startsWith("/")
                      ? undefined
                      : "_blank"
                  }
                  rel="noopener noreferrer"
                  className="button secondary"
                >

                  {resumeUrl.startsWith("/")
                    ? "Download Résumé"
                    : "View Résumé"}

                  <Download
                    size={16}
                    aria-hidden="true"
                  />

                </a>
              ) : contactEnabled ? (
                <Link
                  href="/contact"
                  className="button secondary"
                >

                  Let&apos;s Connect

                  <ArrowUpRight
                    size={16}
                    aria-hidden="true"
                  />

                </Link>
              ) : null}

            </div>

            {/* Professional links */}

            <div className="mt-7 flex flex-wrap gap-5">

              {professionalPlatforms.map((platform) => (
                <a
                  key={platform.name}
                  href={platform.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted transition-colors hover:text-accent-ink"
                >

                  {platform.name}

                  <ArrowUpRight
                    size={12}
                    aria-hidden="true"
                  />

                </a>
              ))}

            </div>

          </div>

          {/* ================================================
              PROFESSIONAL PORTRAIT
          ================================================ */}

          <motion.div
            initial={{ opacity: 0.8 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="relative mx-auto w-full max-w-[520px]"
          >

            <div className="relative isolate overflow-hidden rounded-[28px] border border-line bg-gradient-to-br from-[#263E31] to-[#101C17] shadow-2xl shadow-black/25">

              <div className="relative isolate aspect-[4/4.6] overflow-hidden">

                {profileImage ? (
                  <>

                    <Image
                      src={profileImage}
                      unoptimized={!profileImage.startsWith("/")}
                      alt={profile.name}
                      fill
                      priority
                      sizes="(max-width: 1024px) 90vw, 38vw"
                      className="object-cover object-center"
                    />

                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#101C17]/80 via-transparent to-transparent"
                    />

                  </>
                ) : (
                  <div className="subtle-grid relative grid h-full place-items-center">

                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,#3C5B3560,transparent_70%)]"
                    />

                    <div
                      aria-hidden="true"
                      className="absolute aspect-square w-[80%] rounded-full border border-[#B7F34A]/15"
                    />

                    <div
                      aria-hidden="true"
                      className="absolute aspect-square w-[65%] animate-[slow-rotate_40s_linear_infinite] rounded-full border border-dashed border-[#B7F34A]/25 motion-reduce:animate-none"
                    />

                    <div className="relative z-10 font-display text-[clamp(5rem,11vw,9rem)] font-bold tracking-[-0.13em] text-ink">

                      {initials}

                      <span className="text-accent-ink">
                        .
                      </span>

                    </div>

                    <span className="absolute right-[8%] top-[15%] rounded-md border border-line bg-[#101C17]/90 px-3 py-2 font-mono text-[10px] text-ink-muted">

                      AI / ML

                    </span>

                    <span className="absolute bottom-[17%] left-[8%] rounded-md border border-line bg-[#101C17]/90 px-3 py-2 font-mono text-[10px] text-ink-muted">

                      SOFTWARE ENGINEERING

                    </span>

                  </div>
                )}

              </div>

              {/* Profile caption */}

              <div className="flex items-center justify-between gap-4 border-t border-line bg-[#101C17]/70 p-5">

                <div>

                  <p className="text-sm font-semibold text-ink">

                    {profile.name}

                  </p>

                  <p className="mt-1 text-[11px] text-ink-muted">

                    {education?.university || profile.title}

                  </p>

                </div>

                <div className="grid size-11 shrink-0 place-items-center rounded-xl border border-[#B7F34A]/20 bg-[#B7F34A]/5 text-accent-ink">

                  <GraduationCap
                    size={22}
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />

                </div>

              </div>

            </div>

          </motion.div>

        </div>

      </section>

      {/* ======================================================
          02. PORTFOLIO STATISTICS - LIGHT
      ====================================================== */}

      <section
        aria-label="Portfolio statistics"
        className="theme-light border-b border-line"
      >

        <div className="section-container grid grid-cols-2 gap-y-5 py-9 lg:grid-cols-4 lg:divide-x lg:divide-line">

          {statistics.map((stat) => (
            <div
              key={stat.label}
              className="flex min-w-0 flex-col gap-3 px-4 py-3 sm:px-7 lg:flex-row lg:items-center"
            >

              <div className="grid size-11 shrink-0 place-items-center rounded-xl border border-line bg-surface text-accent-ink">

                <stat.icon
                  size={21}
                  strokeWidth={1.7}
                  aria-hidden="true"
                />

              </div>

              <div>

                <p className="font-display text-3xl font-bold leading-none tracking-tight text-ink tabular-nums">

                  {stat.value}

                </p>

                <p className="mt-2 text-xs text-ink-muted">

                  {stat.label}

                </p>

              </div>

            </div>
          ))}

        </div>

      </section>

      {/* ======================================================
          03. FEATURED PROJECTS - LIGHT
      ====================================================== */}

      {selectedProjects.length > 0 && (
      <section className="theme-light">

        <div className="section-container section-padding">

          <SectionHeading
            label="Selected Work"
            title="Engineering in practice."
            description="A selection of my work in artificial intelligence, computer vision, GPU computing and software engineering."
            href="/projects"
            linkLabel="Explore all projects"
          />

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

            {selectedProjects.map((project, index) => (
              <FeaturedProjectCard
                key={project.id}
                project={project}
                index={index}
              />
            ))}

          </div>

          <div className="mt-10 flex justify-center">

            <Link
              href="/projects?featured=true"
              className="button secondary"
            >

              View All {featuredProjects.length} Featured Projects

              <ArrowRight
                size={17}
                aria-hidden="true"
              />

            </Link>

          </div>

        </div>

      </section>
      )}

      {/* ======================================================
          04. TECHNICAL EXPERTISE - DARK
      ====================================================== */}

      {technicalDomains.length > 0 && (
      <section className="theme-dark border-y border-line bg-surface-muted py-16 lg:py-24">

        <div className="section-container">

          <SectionHeading
            label="Technical Expertise"
            title="From foundations to solutions."
            description="My capabilities span computing fundamentals, intelligent systems, data analytics and application development."
            href="/skills"
            linkLabel="All skills & technologies"
          />

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

            {technicalDomains.map((domain, index) => (
              <motion.article
                key={domain.title}
                initial={{ opacity: 0.85 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.35,
                  delay: (index % 3) * 0.07,
                }}
                className="interactive-card panel flex flex-col"
              >

                <div className="mb-5 flex items-start justify-between gap-3">

                  <div className="grid size-12 place-items-center rounded-xl border border-line bg-page text-accent-ink">

                    <domain.icon
                      size={24}
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />

                  </div>

                  {domain.learning && (
                    <span className="rounded-md bg-[#F5C66B]/10 px-2.5 py-1 text-[10px] text-[#F5C66B]">

                      Currently Learning

                    </span>
                  )}

                </div>

                <h3 className="text-lg font-bold text-ink">

                  {domain.title}

                </h3>

                <p className="mb-6 mt-3 flex-1 text-[13px] leading-relaxed text-ink-muted">

                  {domain.description}

                </p>

                <div className="mt-auto flex flex-wrap gap-2">

                  {domain.technologies.map((technology) => (
                    <span
                      key={technology}
                      className="tag"
                    >

                      {technology}

                    </span>
                  ))}

                </div>

              </motion.article>
            ))}

          </div>

        </div>

      </section>
      )}

      {/* ======================================================
          05. PROFESSIONAL EXPERIENCE - LIGHT
      ====================================================== */}

      {experiences.length > 0 && (
      <section className="theme-light">

        <div className="section-container section-padding">

          <SectionHeading
            label="Professional Experience"
            title="Beyond academic projects."
            description="Applying my skills to client requirements, practical software development and ongoing professional learning."
            href="/experience"
            linkLabel="View full experience"
          />

          <div className="grid gap-5 md:grid-cols-3">

            {experiences.map((item) => {
              const delivered =
                item.status.toLowerCase() === "delivered";

              return (
                <article
                  key={item.id}
                  className="interactive-card panel flex flex-col"
                >

                  <div className="mb-5 flex items-center justify-between gap-3">

                    <div className="grid size-11 place-items-center rounded-xl border border-line bg-page text-accent-ink">

                      <Briefcase
                        size={21}
                        strokeWidth={1.7}
                        aria-hidden="true"
                      />

                    </div>

                    {/* Theme-appropriate status colors */}

                    <span
                      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium ${
                        delivered
                          ? "bg-[#E4EFE1] text-[#27643B]"
                          : "bg-[#F8ECD6] text-[#8C580D]"
                      }`}
                    >

                      {delivered ? (
                        <CircleCheck
                          size={13}
                          aria-hidden="true"
                        />
                      ) : (
                        <Clock
                          size={13}
                          aria-hidden="true"
                        />
                      )}

                      {item.status}

                    </span>

                  </div>

                  <h3 className="text-xl font-bold text-ink">

                    {item.name}

                  </h3>

                  <p className="mb-6 mt-3 flex-1 text-sm leading-relaxed text-ink-muted">

                    {item.description}

                  </p>

                  <Link
                    href="/experience"
                    className="mt-auto inline-flex items-center gap-2 text-xs font-semibold text-accent-ink"
                  >

                    Explore experience

                    <ArrowRight
                      size={14}
                      aria-hidden="true"
                    />

                  </Link>

                </article>
              );
            })}

          </div>

        </div>

      </section>
      )}

      {/* ======================================================
          06. PERSONAL & ACADEMIC JOURNEY - DARK
      ====================================================== */}

      {journeyStages.length > 0 && (
      <section className="theme-dark relative isolate overflow-hidden border-y border-line py-16 lg:py-24">

        <div
          aria-hidden="true"
          className="subtle-grid pointer-events-none absolute inset-0 -z-10 opacity-15"
        />

        <div className="section-container grid items-start gap-12 lg:grid-cols-2 lg:gap-20">

          {/* Personal story */}

          <div>

            <div className="eyebrow mb-4">

              <span className="dot" />

              My Journey

            </div>

            <h2 className="text-3xl font-bold leading-tight text-ink sm:text-4xl lg:text-5xl">

              From medical sciences to

              <span className="mt-1 block text-accent-ink">

                intelligent systems.

              </span>

            </h2>

            <div className="mt-6 space-y-4 text-sm leading-[1.95] text-ink-muted sm:text-base">

              <p>

                My academic journey began in the medical
                field, where I developed foundational
                knowledge of biology, genetics and
                inheritance.

              </p>

              <p>

                An interest in numbers and mathematical
                intuition led me towards computing,
                data science and machine learning.
                Neural networks introduced me to deep
                learning, computer vision and natural
                language processing.

              </p>

              <p>

                Today, I am working towards understanding
                how intelligent systems operate beyond
                experimentation, with a growing interest
                in MLOps, agentic AI and future applications
                in bioinformatics.

              </p>

            </div>

            <Link
              href="/education"
              className="button secondary mt-7"
            >

              Explore Academic Journey

              <ArrowUpRight
                size={16}
                aria-hidden="true"
              />

            </Link>

          </div>

          {/* Visual learning timeline */}

          <div className="rounded-2xl border border-line bg-surface-muted p-6 sm:p-8">

            {journeyStages.map((stage, index) => (
              <div
                key={stage.title}
                className="relative flex gap-5 last:pb-0"
              >

                {index !== journeyStages.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="absolute bottom-0 left-[17px] top-9 w-px bg-line"
                  />
                )}

                <div
                  className={`relative z-10 grid size-9 shrink-0 place-items-center rounded-full border font-mono text-xs ${
                    index === journeyStages.length - 1
                      ? "border-[#B7F34A]/50 bg-[#B7F34A]/10 text-accent-ink"
                      : "border-line bg-surface text-ink-muted"
                  }`}
                >

                  {String(index + 1).padStart(2, "0")}

                </div>

                <div
                  className={`pt-1 ${
                    index === journeyStages.length - 1
                      ? "pb-0"
                      : "pb-8"
                  }`}
                >

                  <h3 className="text-base font-semibold text-ink">

                    {stage.title}

                  </h3>

                  <p className="mt-2 text-[13px] leading-relaxed text-ink-muted">

                    {stage.description}

                  </p>

                </div>

              </div>
            ))}

          </div>

        </div>

      </section>
      )}

      {/* ======================================================
          07. SELECTED CERTIFICATIONS - LIGHT
      ====================================================== */}

      {selectedCredentials.length > 0 && (
      <section className="theme-light">

        <div className="section-container section-padding">

          <SectionHeading
            label="Professional Learning"
            title="Knowledge backed by credentials."
            description="Selected specializations and professional learning programs supporting my technical journey."
            href="/certifications"
            linkLabel="All certifications"
          />

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            {selectedCredentials.map((group) => {
              const credential = group.credential;

              const certificateImage =
                credential?.previewType === "image"
                  ? availableAsset(credential.preview)
                  : null;

              return (
                <article
                  key={group.title}
                  className="interactive-card surface-card flex flex-col overflow-hidden rounded-2xl"
                >

                  {certificateImage ? (
                    <div className="relative aspect-[1.4] overflow-hidden border-b border-line bg-surface-muted">

                      <Image
                        src={certificateImage}
                        unoptimized={!certificateImage.startsWith("/")}
                        alt={`${group.title} certificate`}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                        className="object-contain p-3"
                      />

                    </div>
                  ) : (
                    <div className="grid aspect-[2/1] place-items-center border-b border-line bg-surface-muted">

                      <Award
                        size={42}
                        strokeWidth={1.3}
                        aria-hidden="true"
                        className="text-accent-ink"
                      />

                    </div>
                  )}

                  <div className="flex flex-1 flex-col p-5">

                    {group.issuer && (
                      <p className="mb-2 font-mono text-[10px] uppercase tracking-wide text-accent-ink">

                        {group.issuer}

                      </p>
                    )}

                    <h3 className="text-base font-bold text-ink">

                      {group.title}

                    </h3>

                    <p className="mb-5 mt-3 text-xs text-ink-muted">

                      {group.courses.length} associated
                      course records

                    </p>

                    <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4">

                      <Link
                        href="/certifications"
                        className="text-xs font-medium text-ink-muted transition-colors hover:text-accent-ink"
                      >

                        View courses

                      </Link>

                      {credential?.verifyUrl && (
                        <a
                          href={credential.verifyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-accent-ink"
                        >

                          Verify

                          <ArrowUpRight
                            size={13}
                            aria-hidden="true"
                          />

                        </a>
                      )}

                    </div>

                  </div>

                </article>
              );
            })}

          </div>

        </div>

      </section>
      )}

      {/* ======================================================
          08. EDUCATIONAL CONTENT - DARK
      ====================================================== */}

      {playlists.length > 0 && (
      <section className="theme-dark border-t border-line bg-surface-muted py-16 lg:py-24">

        <div className="section-container">

          <SectionHeading
            label="Learning & Teaching"
            title="Sharing what I learn."
            description="Explore my educational video playlists covering Computer Science, mathematics, data visualization and artificial intelligence."
            href="/learning"
            linkLabel="All learning resources"
          />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

            {playlists.slice(0, 3).map((playlist) => (
              <a
                key={playlist.url}
                href={playlist.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group interactive-card panel flex items-center gap-4"
              >

                <div className="grid size-12 shrink-0 place-items-center rounded-xl border border-line bg-page text-accent-ink transition-colors duration-300 group-hover:bg-[#B7F34A] group-hover:text-[#101C17]">

                  <Play
                    size={21}
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />

                </div>

                <div className="min-w-0 flex-1">

                  <h3 className="text-sm font-semibold leading-relaxed text-ink">

                    {playlist.title}

                  </h3>

                  <p className="mt-1 text-xs text-ink-muted">

                    YouTube Playlist

                  </p>

                </div>

                <ArrowUpRight
                  size={17}
                  aria-hidden="true"
                  className="shrink-0 text-accent-ink transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />

              </a>
            ))}

          </div>

          {profile.links.YouTube && (
          <div className="mt-8 flex justify-center">

            <a
              href={profile.links.YouTube}
              target="_blank"
              rel="noopener noreferrer"
              className="button secondary"
            >

              <BookOpen
                size={17}
                aria-hidden="true"
              />

              Visit My YouTube Channel

              <ArrowUpRight
                size={15}
                aria-hidden="true"
              />

            </a>

          </div>
          )}

        </div>

      </section>
      )}

    </div>
  );
}

// ============================================================
// HOMEPAGE LOADING STATE
// ============================================================

function HomePageLoading() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading portfolio"
      className="theme-dark min-h-[75vh]"
    >
      <div className="section-container grid items-center gap-12 py-20 lg:grid-cols-[1.2fr_0.8fr]">

        <div className="animate-pulse space-y-6 motion-reduce:animate-none">

          <div className="h-7 w-56 rounded-full bg-surface" />

          <div className="h-16 max-w-md rounded-xl bg-surface" />

          <div className="h-16 max-w-xs rounded-xl bg-surface" />

          <div className="h-5 max-w-lg rounded bg-surface" />

          <div className="h-5 max-w-md rounded bg-surface" />

          <div className="flex gap-3 pt-4">

            <div className="h-12 w-40 rounded-lg bg-surface" />

            <div className="h-12 w-36 rounded-lg bg-surface" />

          </div>

        </div>

        <div className="mx-auto aspect-[4/4.6] w-full max-w-[520px] animate-pulse rounded-[28px] border border-line bg-surface motion-reduce:animate-none" />

      </div>
    </section>
  );
}

// ============================================================
// PUBLIC HOMEPAGE ROUTE
// ============================================================

export default function HomePage() {
  return (
    <Suspense fallback={<HomePageLoading />}>
      <HomePageContent />
    </Suspense>
  );
}
