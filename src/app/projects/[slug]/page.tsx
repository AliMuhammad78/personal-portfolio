import type { Metadata } from "next";
import { cache, Suspense, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  BrainCircuit,
  CalendarDays,
  Camera,
  ChartNoAxesCombined,
  CheckCircle2,
  ChevronDown,
  Code2,
  Database,
  FileCode2,
  GitBranch,
  Layers3,
  Lightbulb,
  Play,
  Target,
  Workflow,
} from "lucide-react";

import {
  getPublicProjects,
  getPublicProjectBySlug,
} from "@/lib/portfolio/public-data";

import type {
  PublicProjectCaseStudy,
} from "@/lib/portfolio/public-data";

type PageProps = {
  params: Promise<{
    slug: string;
  }>;
};

type ProjectSection = {
  id: string;
  title: string;
};

// Reuse the same project data within a server render.

const readProject = cache(
  getPublicProjectBySlug
);

// =======================================================
// PROJECT UTILITIES
// =======================================================

function formatDate(value?: string | null) {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

// =======================================================
// STATIC ROUTES AND SEO
// =======================================================

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;

  const project = await readProject(slug);

  if (!project) {
    return {
      title: "Project Not Found",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  return {
    title: project.title,

    description:
      project.caseStudy?.overview || project.description,

    openGraph: {
      title: project.title,
      description:
        project.caseStudy?.overview || project.description,
      type: "article",
    },
  };
}

// =======================================================
// REUSABLE COMPONENTS
// =======================================================

function ContentSection({
  id,
  title,
  icon,
  children,
}: {
  id: string;
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className="scroll-mt-32 border-b border-[#304238] pb-12 last:border-b-0"
    >
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#304238] bg-[#1D3328] text-[#B7F34A]">
          {icon}
        </div>

        <h2 className="font-display text-2xl font-semibold tracking-tight text-[#F4F5EF] sm:text-3xl">
          {title}
        </h2>
      </div>

      <div className="leading-relaxed text-[#A6ADA7]">
        {children}
      </div>
    </section>
  );
}

function DetailList({
  items,
}: {
  items: string[];
}) {
  return (
    <ul className="space-y-4">
      {items.map((item) => (
        <li
          key={item}
          className="flex items-start gap-3"
        >
          <CheckCircle2
            size={17}
            className="mt-1 shrink-0 text-[#B7F34A]"
          />

          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function StatusBadge({
  status,
}: {
  status: string;
}) {
  const isProgress = status.toLowerCase().includes("progress");

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${
        isProgress
          ? "border-amber-400/20 bg-amber-400/10 text-amber-300"
          : "border-[#B7F34A]/20 bg-[#B7F34A]/10 text-[#B7F34A]"
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />

      {status}
    </span>
  );
}

// =======================================================
// MAIN PROJECT PAGE
// =======================================================

function ProjectDetailsLoading() {
  return (
    <section
      className="min-h-screen bg-[#101C17]"
      aria-busy="true"
      aria-label="Loading project details"
    >
      <div className="section-container py-16 sm:py-24">

        <div className="motion-safe:animate-pulse">

          <div className="mb-10 h-5 w-32 rounded bg-[#1D3328]" />

          <div className="grid gap-10 lg:grid-cols-2">

            <div className="space-y-5">
              <div className="h-7 w-40 rounded-full bg-[#1D3328]" />
              <div className="h-20 w-full rounded-xl bg-[#1D3328]" />
              <div className="h-5 w-full rounded bg-[#1D3328]" />
              <div className="h-5 w-3/4 rounded bg-[#1D3328]" />
            </div>

            <div className="aspect-[16/10] rounded-2xl border border-[#304238] bg-[#1D3328]" />

          </div>

          <div className="mt-16 grid gap-6 lg:grid-cols-[240px_1fr]">

            <div className="h-64 rounded-2xl bg-[#1D3328]" />

            <div className="space-y-6">
              <div className="h-40 rounded-2xl bg-[#1D3328]" />
              <div className="h-64 rounded-2xl bg-[#1D3328]" />
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}

export default function ProjectDetailsPage(
  props: PageProps
) {
  return (
    <Suspense fallback={<ProjectDetailsLoading />}>
      <ProjectDetailsContent {...props} />
    </Suspense>
  );
}

async function ProjectDetailsContent({
  params,
}: PageProps) {
  const { slug } = await params;

  const project = await readProject(slug);

  if (!project) {
    notFound();
  }

  const details: PublicProjectCaseStudy =
    project.caseStudy ?? {};

  const allProjects =
    await getPublicProjects();

  const assets = {
    cover: project.coverImage ?? undefined,

    screenshots:
      details.screenshots ?? [],

    video:
      details.demoVideo ?? undefined,
  };

  const isGallery = project.placement === "gallery";

  const isFeatured = project.placement === "featured";

  const updatedDate = formatDate(project.updated);

  const technologies = Array.from(
    new Set(
      [
        ...(details.technologies ?? []),
        project.language,
        ...(project.topics ?? []),
      ].filter(
        (item): item is string =>
          typeof item === "string" && item.trim().length > 0,
      ),
    ),
  );

  // Only show sections whose information is available.

  const sections: ProjectSection[] = [
    {
      id: "overview",
      title: "Project Overview",
    },

    ...(details.problem
      ? [{ id: "problem", title: "Problem Statement" }]
      : []),

    ...(details.solution
      ? [{ id: "solution", title: "Proposed Solution" }]
      : []),

    ...(details.architecture?.length
      ? [{ id: "architecture", title: "Architecture & Workflow" }]
      : []),

    ...(details.workflow?.length
      ? [{ id: "workflow", title: "Workflow Steps" }]
      : []),

    ...(technologies.length
      ? [{ id: "technologies", title: "Technologies Used" }]
      : []),

    ...(details.dataset || details.preprocessing?.length
      ? [{ id: "dataset", title: "Dataset & Preprocessing" }]
      : []),

    ...(details.model || details.training
      ? [{ id: "model", title: "Model & Training" }]
      : []),

    ...(details.metrics?.length || details.evaluationNote
      ? [{ id: "evaluation", title: "Evaluation & Results" }]
      : []),

    ...(details.contributions?.length
      ? [{ id: "contributions", title: "My Contributions" }]
      : []),

    ...(assets.screenshots.length
      ? [{ id: "screenshots", title: "Project Screenshots" }]
      : []),

    ...(assets.video
      ? [{ id: "demo", title: "Demo Video" }]
      : []),

    ...(details.limitations?.length
      ? [{ id: "limitations", title: "Limitations" }]
      : []),

    ...(details.improvements?.length
      ? [{ id: "improvements", title: "Future Improvements" }]
      : []),

    ...(details.challenges?.length
      ? [{ id: "challenges", title: "Challenges Faced" }]
      : []),

    ...(details.lessonsLearned?.length
      ? [{ id: "lessons", title: "Lessons Learned" }]
      : []),

    ...(details.references?.length
      ? [{ id: "references", title: "References" }]
      : []),

    ...(project.github || project.plannedRepo
      ? [{ id: "repository", title: "Source Code" }]
      : []),
  ];

  const relatedProjects = allProjects
    .filter(
      (item) =>
        item.slug !== project.slug &&
        item.category === project.category &&
        (item.placement === "gallery") === isGallery,
    )
    .sort(
      (a, b) =>
        Number(b.placement === "featured") -
        Number(a.placement === "featured"),
    )
    .slice(0, 3);

  return (
    <main className="min-h-screen overflow-clip bg-[#101C17]">

      {/* ================================================
          PROJECT HERO
      ================================================ */}

      <header className="relative isolate border-b border-[#304238]">

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(183,243,74,0.08),transparent_55%)]"
        />

        <div
          aria-hidden="true"
          className="subtle-grid pointer-events-none absolute inset-0 -z-10 opacity-30"
        />

        <div className="section-container mx-auto py-12 sm:py-16 lg:py-20">

          <Link
            href={isGallery ? "/code" : "/projects"}
            className="group mb-10 inline-flex items-center gap-2 text-sm text-[#A6ADA7] transition-colors hover:text-[#B7F34A]"
          >
            <ArrowLeft
              size={16}
              className="transition-transform group-hover:-translate-x-1"
            />

            {isGallery ? "Back to Code Gallery" : "Back to Projects"}
          </Link>

          <div
            className={`grid items-center gap-12 ${
              assets.cover
                ? "lg:grid-cols-[1fr_0.85fr]"
                : "max-w-5xl"
            }`}
          >

            <div className="animate-fade-up">

              <div className="mb-6 flex flex-wrap items-center gap-3">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B7F34A]">
                  {project.category}
                </span>

                <StatusBadge status={project.status} />

                {isFeatured && (
                  <span className="rounded-full border border-[#304238] px-3 py-1 text-xs text-[#A6ADA7]">
                    Featured Project
                  </span>
                )}
              </div>

              <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-[-0.04em] text-[#F4F5EF] sm:text-5xl lg:text-6xl xl:text-7xl">
                {project.title}
                <span className="text-[#B7F34A]">.</span>
              </h1>

              <p className="mt-6 max-w-3xl text-base leading-relaxed text-[#A6ADA7] sm:text-lg">
                {details.overview || project.description}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-[#A6ADA7]">

                {project.language && (
                  <span className="inline-flex items-center gap-2">
                    <Code2 size={16} className="text-[#B7F34A]" />
                    {project.language}
                  </span>
                )}

                {updatedDate && (
                  <span className="inline-flex items-center gap-2">
                    <CalendarDays size={16} />

                    Repository updated {updatedDate}
                  </span>
                )}

              </div>

              <div className="mt-8 flex flex-wrap gap-3">

                {project.github && (
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="button primary inline-flex items-center gap-2"
                  >
                    <GitBranch size={18} />
                    View Repository
                    <ArrowUpRight size={16} />
                  </a>
                )}

                {assets.video && (
                  <a
                    href="#demo"
                    className="button secondary inline-flex items-center gap-2"
                  >
                    <Play size={16} />
                    Watch Demo
                  </a>
                )}

                <a
                  href="#overview"
                  className="button secondary inline-flex items-center gap-2"
                >
                  <BookOpen size={17} />

                  {isGallery ? "Explore Code" : "Explore Case Study"}

                  <ChevronDown size={16} />
                </a>

              </div>
            </div>

            {/* Actual project cover */}

            {assets.cover && (
              <div className="group relative overflow-hidden rounded-2xl border border-[#304238] bg-[#0C1611] p-2 shadow-2xl">

                <div className="flex items-center gap-1.5 px-3 py-3">
                  <div className="h-2 w-2 rounded-full bg-[#A6ADA7]/40" />
                  <div className="h-2 w-2 rounded-full bg-[#A6ADA7]/40" />
                  <div className="h-2 w-2 rounded-full bg-[#B7F34A]/70" />
                </div>

                <div className="relative aspect-[16/10] overflow-hidden rounded-xl">

                  <Image
                    src={assets.cover}
                    alt={`${project.title} project preview`}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 45vw"
                    className="object-contain transition-transform duration-700 group-hover:scale-[1.025]"
                  />

                </div>

              </div>
            )}

          </div>

        </div>
      </header>

      {/* ================================================
          MAIN CONTENT LAYOUT
      ================================================ */}

      <div className="section-container mx-auto grid items-start gap-12 py-14 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-16 lg:py-20">

        {/* DESKTOP SIDEBAR */}

        <aside className="hidden lg:sticky lg:top-28 lg:block">

          <div className="rounded-2xl border border-[#304238] bg-[#15261C] p-5">

            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.18em] text-[#F4F5EF]">
              On This Page
            </p>

            <nav
              aria-label="Project contents"
              className="flex flex-col gap-1"
            >
              {sections.map((section) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className="rounded-lg border-l-2 border-transparent px-3 py-2 text-sm leading-relaxed text-[#A6ADA7] transition-all hover:border-[#B7F34A] hover:bg-[#1D3328] hover:text-[#B7F34A]"
                >
                  {section.title}
                </a>
              ))}
            </nav>

            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 flex items-center justify-between gap-2 border-t border-[#304238] pt-5 text-sm font-medium text-[#B7F34A]"
              >
                Source Code
                <ArrowUpRight size={16} />
              </a>
            )}

          </div>

          <Link
            href={isGallery ? "/code" : "/projects"}
            className="mt-6 inline-flex items-center gap-2 text-sm text-[#A6ADA7] transition-colors hover:text-[#F4F5EF]"
          >
            <ArrowLeft size={15} />

            Browse {isGallery ? "code collections" : "all projects"}
          </Link>

        </aside>

        {/* MOBILE TABLE OF CONTENTS */}

        <details className="group rounded-xl border border-[#304238] bg-[#1D3328] p-4 lg:hidden">

          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-medium text-[#F4F5EF]">

            <span className="flex items-center gap-2">
              <BookOpen size={18} className="text-[#B7F34A]" />
              Table of Contents
            </span>

            <ChevronDown
              size={18}
              className="transition-transform group-open:rotate-180"
            />

          </summary>

          <nav
            aria-label="Mobile project contents"
            className="mt-5 grid gap-3"
          >
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="text-sm text-[#A6ADA7] hover:text-[#B7F34A]"
              >
                {section.title}
              </a>
            ))}
          </nav>

        </details>

        {/* ================================================
            CASE STUDY CONTENT
        ================================================ */}

        <article className="min-w-0 space-y-12">

          {/* OVERVIEW */}

          <ContentSection
            id="overview"
            title="Project Overview"
            icon={<BookOpen size={21} />}
          >
            <p className="text-base sm:text-lg">
              {details.overview || project.description}
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">

              <div className="rounded-xl border border-[#304238] bg-[#1D3328] p-5">
                <span className="text-xs uppercase tracking-wider">
                  Category
                </span>

                <p className="mt-2 font-medium text-[#F4F5EF]">
                  {project.category}
                </p>
              </div>

              <div className="rounded-xl border border-[#304238] bg-[#1D3328] p-5">
                <span className="text-xs uppercase tracking-wider">
                  Project Status
                </span>

                <p className="mt-2 font-medium text-[#F4F5EF]">
                  {project.status}
                </p>
              </div>

              <div className="rounded-xl border border-[#304238] bg-[#1D3328] p-5">
                <span className="text-xs uppercase tracking-wider">
                  Collection
                </span>

                <p className="mt-2 font-medium text-[#F4F5EF]">
                  {isGallery
                    ? "Code Gallery"
                    : isFeatured
                      ? "Featured Projects"
                      : "Other Projects"}
                </p>
              </div>

            </div>
          </ContentSection>

          {/* PROBLEM */}

          {details.problem && (
            <ContentSection
              id="problem"
              title="Problem Statement"
              icon={<Target size={21} />}
            >
              <p>{details.problem}</p>
            </ContentSection>
          )}

          {/* SOLUTION */}

          {details.solution && (
            <ContentSection
              id="solution"
              title="Proposed Solution"
              icon={<Lightbulb size={21} />}
            >
              <div className="rounded-r-xl border-l-2 border-[#B7F34A] bg-[#B7F34A]/5 p-6">
                <p>{details.solution}</p>
              </div>
            </ContentSection>
          )}

          {/* ARCHITECTURE */}

          {!!details.architecture?.length && (
            <ContentSection
              id="architecture"
              title="Architecture & Workflow"
              icon={<Workflow size={21} />}
            >

              <div className="relative overflow-hidden rounded-2xl border border-[#304238] bg-[#0C1611] p-5 sm:p-8">

                <div
                  aria-hidden="true"
                  className="subtle-grid pointer-events-none absolute inset-0 opacity-30"
                />

                <div className="relative">

                  {project.slug === "sharehub" &&
                    project.status.toLowerCase().includes("progress") && (
                    <p className="mb-6 text-xs font-medium text-amber-300">
                      Proposed system architecture
                    </p>
                  )}

                  {details.architecture.map((step, index) => (
                    <div key={step.title}>

                      <div className="group flex items-start gap-4 rounded-xl border border-[#304238] bg-[#1D3328] p-5 transition-all duration-300 hover:border-[#B7F34A]/40 hover:bg-[#263E31]">

                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#B7F34A]/10 font-mono text-sm font-semibold text-[#B7F34A]">
                          {String(index + 1).padStart(2, "0")}
                        </div>

                        <div>
                          <h3 className="font-display text-lg font-medium text-[#F4F5EF]">
                            {step.title}
                          </h3>

                          <p className="mt-1 text-sm">
                            {step.description}
                          </p>
                        </div>

                      </div>

                      {index <
                        details.architecture!.length - 1 && (
                        <div className="flex h-8 items-center pl-9">
                          <div className="relative h-full w-px bg-[#B7F34A]/40">
                            <div className="absolute -bottom-0.5 -left-[3px] h-2 w-2 rotate-45 border-b border-r border-[#B7F34A]/60" />
                          </div>
                        </div>
                      )}

                    </div>
                  ))}

                </div>

              </div>

            </ContentSection>
          )}

          {/* WORKFLOW STEPS */}

          {!!details.workflow?.length && (
            <ContentSection
              id="workflow"
              title="Workflow Steps"
              icon={<Workflow size={21} />}
            >
              <DetailList items={details.workflow} />
            </ContentSection>
          )}

          {/* TECHNOLOGY STACK */}

          {!!technologies.length && (
            <ContentSection
              id="technologies"
              title="Technologies Used"
              icon={<Layers3 size={21} />}
            >

              <div className="flex flex-wrap gap-3">

                {technologies.map((technology) => (
                  <span
                    key={technology}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#304238] bg-[#1D3328] px-4 py-3 text-sm font-medium text-[#F4F5EF] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#B7F34A]/40 hover:bg-[#263E31]"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#B7F34A]" />

                    {technology}
                  </span>
                ))}

              </div>

            </ContentSection>
          )}

          {/* DATASET */}

          {(details.dataset ||
            !!details.preprocessing?.length) && (
            <ContentSection
              id="dataset"
              title="Dataset & Preprocessing"
              icon={<Database size={21} />}
            >

              {details.dataset && (
                <p>{details.dataset}</p>
              )}

              {!!details.preprocessing?.length && (
                <div className="mt-6 rounded-xl border border-[#304238] bg-[#1D3328] p-6">

                  <h3 className="mb-4 font-medium text-[#F4F5EF]">
                    Preprocessing Pipeline
                  </h3>

                  <DetailList items={details.preprocessing} />

                </div>
              )}

            </ContentSection>
          )}

          {/* MODEL */}

          {(details.model || details.training) && (
            <ContentSection
              id="model"
              title="Model & Training Approach"
              icon={<BrainCircuit size={21} />}
            >

              <div className="space-y-4">

                {details.model && (
                  <div className="rounded-xl border border-[#304238] bg-[#1D3328] p-6">
                    <h3 className="mb-3 font-medium text-[#F4F5EF]">
                      Model Approach
                    </h3>

                    <p>{details.model}</p>
                  </div>
                )}

                {details.training && (
                  <div className="rounded-xl border border-[#304238] bg-[#1D3328] p-6">
                    <h3 className="mb-3 font-medium text-[#F4F5EF]">
                      Training Strategy
                    </h3>

                    <p>{details.training}</p>
                  </div>
                )}

              </div>

            </ContentSection>
          )}

          {/* EVALUATION */}

          {(!!details.metrics?.length ||
            !!details.evaluationNote) && (
            <ContentSection
              id="evaluation"
              title="Evaluation & Results"
              icon={<ChartNoAxesCombined size={21} />}
            >

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

                {(details.metrics ?? []).map((metric) => (
                  <div
                    key={metric.label}
                    className="group relative overflow-hidden rounded-xl border border-[#304238] bg-[#1D3328] p-6 transition-colors hover:border-[#B7F34A]/40"
                  >

                    <span className="text-sm">{metric.label}</span>

                    <div className="my-3 font-display text-3xl font-semibold tracking-tight text-[#B7F34A]">
                      {metric.value}
                    </div>

                    {metric.description && (
                      <p className="text-xs leading-relaxed">
                        {metric.description}
                      </p>
                    )}

                    <div className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-[#B7F34A] transition-transform duration-500 group-hover:scale-x-100" />

                  </div>
                ))}

              </div>

              {details.evaluationNote && (
                <div className="mt-6 rounded-xl border border-[#304238] bg-[#15261C] p-5 text-sm">
                  <span className="mb-2 block font-medium text-[#F4F5EF]">
                    Interpretation
                  </span>

                  {details.evaluationNote}
                </div>
              )}

            </ContentSection>
          )}

          {/* PERSONAL CONTRIBUTIONS */}

          {!!details.contributions?.length && (
            <ContentSection
              id="contributions"
              title="My Contributions"
              icon={<CheckCircle2 size={21} />}
            >
              <DetailList items={details.contributions} />
            </ContentSection>
          )}

          {/* SCREENSHOTS */}

          {!!assets.screenshots.length && (
            <ContentSection
              id="screenshots"
              title="Project Screenshots"
              icon={<Camera size={21} />}
            >

              <div className="grid gap-5 sm:grid-cols-2">

                {assets.screenshots.map((media, index) => {

                  const isImage =
                    /^(image|screenshot|diagram|photo)$/i.test(
                      media.type
                    ) ||
                    /\.(png|jpe?g|webp|gif|avif)(?:[?#]|$)/i.test(
                      media.url
                    );

                  return (
                    <a
                      key={`${media.id}-${index}`}
                      href={media.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group overflow-hidden rounded-xl border border-[#304238] bg-[#0C1611] transition-all duration-300 hover:border-[#B7F34A]/40"
                    >

                      <div className="relative aspect-video overflow-hidden">

                        {isImage ? (

                          <img
                            src={media.url}
                            alt={media.alt}
                            loading="lazy"
                            decoding="async"
                            className="absolute inset-0 h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
                          />

                        ) : (

                          <div className="flex h-full flex-col items-center justify-center gap-3 text-[#B7F34A]">
                            <FileCode2 size={35} />
                            <span className="text-sm">
                              Open attachment
                            </span>
                          </div>

                        )}

                        <div className="absolute right-3 top-3 rounded-lg border border-[#304238] bg-[#101C17]/90 p-2 text-[#B7F34A] opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                          <ArrowUpRight size={18} />
                        </div>

                      </div>

                      <div className="flex items-center justify-between gap-3 border-t border-[#304238] px-4 py-3 text-xs">

                        <span>
                          {media.caption ||
                            `Project media ${index + 1}`}
                        </span>

                        <ArrowUpRight size={14} />

                      </div>

                    </a>
                  );
                })}

              </div>

            </ContentSection>
          )}

          {/* VIDEO */}

          {assets.video && (
            <ContentSection
              id="demo"
              title="Project Demonstration"
              icon={<Play size={21} />}
            >

              {/\.(mp4|webm|ogg)(?:[?#]|$)/i.test(
                assets.video
              ) ? (

                <div className="overflow-hidden rounded-2xl border border-[#304238] bg-black">

                  <video
                    controls
                    playsInline
                    preload="metadata"
                    poster={assets.cover}
                    src={assets.video}
                    className="aspect-video w-full"
                  >
                    Your browser does not support video playback.
                  </video>

                </div>

              ) : (

                <a
                  href={assets.video}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-5 rounded-2xl border border-[#304238] bg-[#1D3328] p-6 transition-colors hover:border-[#B7F34A]/40"
                >

                  <div className="flex items-center gap-4">

                    <div className="grid size-14 shrink-0 place-items-center rounded-xl bg-[#B7F34A]/10 text-[#B7F34A]">
                      <Play size={26} />
                    </div>

                    <div>
                      <h3 className="font-semibold text-[#F4F5EF]">
                        Watch Project Demonstration
                      </h3>

                      <p className="mt-1 text-xs text-[#A6ADA7]">
                        Open the published demonstration video.
                      </p>
                    </div>

                  </div>

                  <ArrowUpRight
                    size={22}
                    className="shrink-0 text-[#B7F34A]"
                  />

                </a>

              )}

            </ContentSection>
          )}

          {/* LIMITATIONS */}

          {!!details.limitations?.length && (
            <ContentSection
              id="limitations"
              title="Limitations & Challenges"
              icon={<Target size={21} />}
            >

              <ul className="space-y-4">

                {details.limitations.map((limitation) => (
                  <li
                    key={limitation}
                    className="flex items-start gap-3"
                  >
                    <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-amber-400/80" />

                    <span>{limitation}</span>
                  </li>
                ))}

              </ul>

            </ContentSection>
          )}

          {/* FUTURE IMPROVEMENTS */}

          {!!details.improvements?.length && (
            <ContentSection
              id="improvements"
              title="Future Improvements"
              icon={<Lightbulb size={21} />}
            >

              <div className="grid gap-3 sm:grid-cols-2">

                {details.improvements.map((improvement) => (
                  <div
                    key={improvement}
                    className="flex items-start gap-3 rounded-xl border border-[#304238] bg-[#15261C] p-5 transition-colors hover:bg-[#1D3328]"
                  >

                    <ArrowRight
                      size={17}
                      className="mt-1 shrink-0 text-[#B7F34A]"
                    />

                    <p className="text-sm leading-relaxed">
                      {improvement}
                    </p>

                  </div>
                ))}

              </div>

            </ContentSection>
          )}

          {/* CHALLENGES */}

          {!!details.challenges?.length && (
            <ContentSection
              id="challenges"
              title="Challenges Faced"
              icon={<Target size={21} />}
            >
              <DetailList items={details.challenges} />
            </ContentSection>
          )}

          {/* LESSONS LEARNED */}

          {!!details.lessonsLearned?.length && (
            <ContentSection
              id="lessons"
              title="Lessons Learned"
              icon={<Lightbulb size={21} />}
            >
              <DetailList items={details.lessonsLearned} />
            </ContentSection>
          )}

          {/* REFERENCES */}

          {!!details.references?.length && (
            <ContentSection
              id="references"
              title="References & Resources"
              icon={<BookOpen size={21} />}
            >

              <div className="space-y-3">

                {details.references.map((reference) => (
                  <a
                    key={reference}
                    href={reference}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-4 rounded-xl border border-[#304238] bg-[#1D3328] p-4 text-sm transition-colors hover:border-[#B7F34A]/40 hover:text-[#B7F34A]"
                  >
                    <span className="min-w-0 break-all">
                      {reference}
                    </span>

                    <ArrowUpRight
                      size={18}
                      className="shrink-0"
                    />
                  </a>
                ))}

              </div>

            </ContentSection>
          )}

          {/* REPOSITORY */}

          {(project.github || project.plannedRepo) && (
            <ContentSection
              id="repository"
              title="Source Code & Documentation"
              icon={<FileCode2 size={21} />}
            >

              <div className="relative overflow-hidden rounded-2xl border border-[#304238] bg-[#1D3328] p-6 sm:p-8">

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(183,243,74,0.07),transparent_65%)]"
                />

                <div className="relative">

                  <GitBranch
                    size={32}
                    strokeWidth={1.5}
                    className="mb-5 text-[#B7F34A]"
                  />

                  <h3 className="font-display text-xl font-semibold text-[#F4F5EF]">
                    {project.title}
                  </h3>

                  {project.github ? (
                    <>
                      <p className="mb-6 mt-3 text-sm">
                        Explore the source code and available
                        documentation on GitHub.
                      </p>

                      <a
                        href={project.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="button primary inline-flex items-center gap-2"
                      >
                        Explore Repository
                        <ArrowUpRight size={17} />
                      </a>
                    </>
                  ) : (
                    <>
                      <p className="mt-3 text-sm">
                        The repository is awaiting publication.
                      </p>

                      <p className="mt-4 break-all font-mono text-xs">
                        {project.plannedRepo}
                      </p>
                    </>
                  )}

                </div>

              </div>

            </ContentSection>
          )}

        </article>

      </div>

      {/* ================================================
          RELATED PROJECTS
      ================================================ */}

      {!!relatedProjects.length && (
        <section className="border-t border-[#304238] bg-[#15261C]">

          <div className="section-container mx-auto py-16 sm:py-20">

            <div className="mb-8 flex flex-wrap items-end justify-between gap-5">

              <div>
                <p className="eyebrow">
                  Continue Exploring
                </p>

                <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#F4F5EF]">
                  Related {isGallery ? "Code Collections" : "Projects"}
                  <span className="text-[#B7F34A]">.</span>
                </h2>
              </div>

              <Link
                href={isGallery ? "/code" : "/projects"}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#B7F34A]"
              >
                View All
                <ArrowRight size={16} />
              </Link>

            </div>

            <div className="grid gap-5 md:grid-cols-3">

              {relatedProjects.map((item) => (
                <Link
                  key={item.slug}
                  href={`/projects/${item.slug}`}
                  className="group flex flex-col rounded-2xl border border-[#304238] bg-[#1D3328] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#B7F34A]/40 hover:bg-[#263E31]"
                >

                  <div className="mb-6 flex items-center justify-between">

                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#B7F34A]/10 text-[#B7F34A]">
                      <Code2 size={23} />
                    </div>

                    <ArrowUpRight
                      size={20}
                      className="text-[#A6ADA7] transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#B7F34A]"
                    />

                  </div>

                  <span className="mb-2 text-xs text-[#B7F34A]">
                    {item.category}
                  </span>

                  <h3 className="font-display text-xl font-medium text-[#F4F5EF]">
                    {item.title}
                  </h3>

                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#A6ADA7]">
                    {item.description}
                  </p>

                  <span className="mt-auto flex items-center gap-2 pt-6 text-sm text-[#B7F34A]">
                    Explore Project
                    <ArrowRight size={15} />
                  </span>

                </Link>
              ))}

            </div>

          </div>

        </section>
      )}

    </main>
  );
}