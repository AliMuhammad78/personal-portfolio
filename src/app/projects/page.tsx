import type { Metadata } from "next";
import { Suspense } from "react";

import Link from "next/link";

import {
  ArrowUpRight,
  ArrowRight,
  FolderOpen,
  Star,
  Code2,
  Layers,
  GraduationCap,
  Clock,
  Brain,
  Cpu,
  Database,
} from "lucide-react";

import * as motion from "motion/react-client";

import ProjectsExplorer from "@/components/projects/ProjectsExplorer";

import {
  getPublicProjects,
  getPublicProfile,
  getPublicProjectBySlug,
  getPublicProjectCoverImages,
} from "@/lib/portfolio/public-data";

import type {
  PublicProject,
} from "@/lib/portfolio/public-data";

// ============================================================
// PAGE METADATA
// ============================================================

export const metadata: Metadata = {
  title: "Projects",

  description:
    "Explore Muhammad Ali Saagar's projects in artificial intelligence, computer vision, machine learning, full-stack development, mobile applications, data science and parallel computing.",

  openGraph: {
    title: "Projects | Muhammad Ali Saagar",

    description:
      "A collection of intelligent systems, software applications, academic implementations and engineering experiments.",
  },
};

// ============================================================
// PAGE PROPS
// ============================================================

interface ProjectsPageProps {
  searchParams: Promise<{
    featured?: string | string[];
  }>;
}

// ============================================================
// THEME-AWARE PROJECT EXPLORER SKELETON
// ============================================================

function ProjectsExplorerSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="motion-safe:animate-pulse"
    >

      <span className="sr-only">

        Loading projects...

      </span>

      {/* Filter toolbar */}

      <div className="mb-7 rounded-2xl border border-line bg-surface-muted p-5 sm:p-6">

        <div className="grid gap-4 lg:grid-cols-[1fr_180px_180px]">

          <div className="h-12 rounded-xl bg-[var(--surface-raised)]" />

          <div className="h-12 rounded-xl bg-[var(--surface-raised)]" />

          <div className="h-12 rounded-xl bg-[var(--surface-raised)]" />

        </div>

        <div className="mt-5 flex flex-wrap gap-3 border-t border-line pt-5">

          {Array.from({ length: 5 }, (_, index) => (
            <div
              key={index}
              className="h-8 w-24 rounded-lg bg-[var(--surface-raised)]"
            />
          ))}

        </div>

      </div>

      {/* Results toolbar */}

      <div className="mb-6 flex items-center justify-between">

        <div className="h-4 w-36 rounded-md bg-[var(--surface-raised)]" />

        <div className="h-9 w-20 rounded-lg bg-[var(--surface-raised)]" />

      </div>

      {/* Project cards */}

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">

        {Array.from({ length: 6 }, (_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-2xl border border-line bg-surface"
          >

            <div className="aspect-[16/10] bg-[var(--surface-raised)]" />

            <div className="space-y-4 p-6">

              <div className="h-3 w-24 rounded bg-[var(--surface-raised)]" />

              <div className="h-6 w-3/4 rounded bg-[var(--surface-raised)]" />

              <div className="h-3 w-full rounded bg-[var(--surface-raised)]" />

              <div className="h-3 w-4/5 rounded bg-[var(--surface-raised)]" />

              <div className="flex gap-2 pt-2">

                <div className="h-8 w-20 rounded-lg bg-[var(--surface-raised)]" />

                <div className="h-8 w-24 rounded-lg bg-[var(--surface-raised)]" />

              </div>

            </div>

          </div>
        ))}

      </div>

    </div>
  );
}

// ============================================================
// DYNAMIC PROJECT EXPLORER
// ============================================================

// Preserve the Suspense solution for Next.js Cache Components.
// Request-dependent searchParams are accessed only here.

async function ProjectLibrary({
  searchParams,
  projects,
}: ProjectsPageProps & {
  projects: PublicProject[];
}) {
  const params = await searchParams;

  const featuredParam = Array.isArray(params.featured)
    ? params.featured[0]
    : params.featured;

  const initialFeatured =
    featuredParam === "true" ||
    featuredParam === "1";

  const coverImages =
    getPublicProjectCoverImages(projects);

  return (
    <ProjectsExplorer
      key={initialFeatured ? "featured" : "all"}
      projects={projects}
      coverImages={coverImages}
      initialFeatured={initialFeatured}
    />
  );
}

// ============================================================
// MAIN PROJECTS PAGE
// ============================================================

function ProjectsPageLoading() {
  return (
    <section
      className="theme-dark min-h-screen"
      aria-busy="true"
      aria-label="Loading portfolio projects"
    >
      <div className="section-container py-16 sm:py-24">

        <div className="mb-10 motion-safe:animate-pulse">
          <div className="mb-5 h-7 w-40 rounded-full bg-surface" />

          <div className="h-20 w-64 max-w-full rounded-xl bg-surface" />

          <div className="mt-6 h-5 w-96 max-w-full rounded-md bg-surface" />

          <div className="mt-3 h-5 w-72 max-w-full rounded-md bg-surface" />
        </div>

        <ProjectsExplorerSkeleton />

      </div>
    </section>
  );
}

export default function ProjectsPage(
  props: ProjectsPageProps
) {
  return (
    <Suspense fallback={<ProjectsPageLoading />}>
      <ProjectsPageContent {...props} />
    </Suspense>
  );
}

async function ProjectsPageContent({
  searchParams,
}: ProjectsPageProps) {

  // Published data is retrieved on the server.

  const [
    allProjects,
    profile,
    shareHubDetails,
  ] = await Promise.all([
    getPublicProjects(),
    getPublicProfile(),
    getPublicProjectBySlug("sharehub"),
  ]);

  // Separate project portfolios from code collections.

  const projects = allProjects.filter(
    (project) =>
      project.placement !== "gallery"
  );

  const featuredProjects = projects.filter(
    (project) =>
      project.placement === "featured"
  );

  const repositoryProjects = projects.filter(
    (project) =>
      Boolean(project.github)
  );

  const codeCollections = allProjects.filter(
    (project) =>
      project.placement === "gallery"
  );

  // ShareHub appears only while its record is published.

  const shareHub = projects.find(
    (project) =>
      project.slug === "sharehub"
  );

  const caseStudyTechnologies =
    shareHubDetails?.caseStudy?.technologies ?? [];

  const shareHubTechnologies =
    caseStudyTechnologies.length > 0
      ? caseStudyTechnologies
      : shareHub?.topics ?? [];

  // Dynamic technical category analytics.

  const categoryMap = new Map<string, number>();

  for (const project of projects) {
    categoryMap.set(
      project.category,
      (categoryMap.get(project.category) ?? 0) + 1
    );
  }

  const categoryCounts = Array.from(
    categoryMap.entries()
  ).sort((a, b) =>
    b[1] - a[1] ||
    a[0].localeCompare(b[0])
  );

  const highestCategoryCount = Math.max(
    1,
    ...categoryCounts.map(
      ([, count]) => count
    )
  );

  const topCategories =
    categoryCounts.slice(0, 4);

  const statistics = [
    {
      label: "Project Entries",
      value: projects.length,
      icon: FolderOpen,
    },

    {
      label: "Featured Projects",
      value: featuredProjects.length,
      icon: Star,
    },

    {
      label: "GitHub Repositories",
      value: repositoryProjects.length,
      icon: Code2,
    },

    {
      label: "Technical Categories",
      value: categoryCounts.length,
      icon: Layers,
    },
  ];

  return (
    <div className="relative isolate overflow-hidden">

      {/* ======================================================
          01. PROJECTS HERO - DARK
      ====================================================== */}

      <section className="theme-dark relative isolate overflow-hidden">

        {/* Technical background */}

        <div
          aria-hidden="true"
          className="subtle-grid pointer-events-none absolute inset-0 -z-20 opacity-30 [mask-image:linear-gradient(to_bottom,black,transparent)]"
        />

        {/* Ambient lighting */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 -top-48 -z-10 size-[650px] rounded-full bg-[#B7F34A]/[0.035] blur-[130px]"
        />

        <div className="section-container grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[1.15fr_0.85fr] lg:gap-20">

          {/* Projects introduction */}

          <motion.div
            initial={{ opacity: 0.8 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >

            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-[11px] font-medium text-accent-ink">

              <FolderOpen
                size={14}
                strokeWidth={1.7}
                aria-hidden="true"
              />

              Engineering Portfolio

            </div>

            <h1 className="text-[clamp(3.5rem,7vw,7rem)] font-bold leading-[0.98] tracking-[-0.07em] text-ink">

              Projects

              <span className="text-accent-ink">

                .

              </span>

            </h1>

            <h2 className="mt-6 max-w-2xl font-display text-2xl font-semibold leading-tight tracking-tight text-ink-secondary sm:text-3xl">

              Real problems. Practical engineering.

            </h2>

            <p className="mt-5 max-w-2xl text-[15px] leading-[1.95] text-ink-muted sm:text-base">

              Explore a diverse collection of intelligent
              systems, machine learning applications,
              computer vision prototypes, full-stack software,
              mobile applications, and computing experiments
              developed throughout my technical journey.

            </p>

            {/* Hero actions */}

            <div className="mt-8 flex flex-wrap items-center gap-3">

              <a
                href="#project-library"
                className="button primary"
              >

                Browse Projects

                <ArrowRight
                  size={17}
                  aria-hidden="true"
                />

              </a>

              {profile?.links.GitHub && (
              <a
                href={profile.links.GitHub}
                target="_blank"
                rel="noopener noreferrer"
                className="button secondary"
              >

                <Code2
                  size={17}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />

                View GitHub

                <ArrowUpRight
                  size={15}
                  aria-hidden="true"
                />

              </a>
              )}

            </div>

          </motion.div>

          {/* ================================================
              PROJECT DOMAIN ANALYTICS
          ================================================ */}

          <motion.div
            initial={{ opacity: 0.8 }}
            animate={{ opacity: 1 }}
            transition={{
              duration: 0.55,
              delay: 0.12,
            }}
            className="relative isolate overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-[#1D3328] to-[#15261C] p-6 shadow-xl shadow-black/15 sm:p-8"
          >

            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-24 -z-10 size-[250px] rounded-full bg-[#B7F34A]/5 blur-[70px]"
            />

            {/* Analytics heading */}

            <div className="mb-7 flex items-center justify-between gap-4">

              <div>

                <p className="eyebrow mb-2">

                  Portfolio Overview

                </p>

                <h3 className="text-xl font-bold text-ink">

                  Technical Distribution

                </h3>

                <p className="mt-2 text-xs text-ink-muted">

                  Most represented project categories

                </p>

              </div>

              <div className="grid size-12 shrink-0 place-items-center rounded-xl border border-line bg-page text-accent-ink">

                <Layers
                  size={23}
                  strokeWidth={1.6}
                  aria-hidden="true"
                />

              </div>

            </div>

            {/* Dynamic category chart */}

            <div className="space-y-5">

              {topCategories.length === 0 && (
                <p className="text-sm text-ink-muted">
                  No published project categories are available yet.
                </p>
              )}

              {topCategories.map(
                ([category, count], index) => (
                  <div key={category}>

                    <div className="mb-2.5 flex items-center justify-between gap-3 text-xs">

                      <span className="text-ink-secondary">

                        {category}

                      </span>

                      <span className="font-mono font-medium text-accent-ink">

                        {String(count).padStart(2, "0")}

                      </span>

                    </div>

                    <div
                      role="meter"
                      aria-label={`${category} project count`}
                      aria-valuemin={0}
                      aria-valuemax={highestCategoryCount}
                      aria-valuenow={count}
                      className="h-2 overflow-hidden rounded-full bg-page"
                    >

                      <motion.div
                        initial={{ opacity: 0.5 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{
                          duration: 0.35,
                          delay: index * 0.08,
                        }}
                        style={{
                          width: `${
                            (count /
                              highestCategoryCount) *
                            100
                          }%`,
                        }}
                        className="h-full rounded-full bg-gradient-to-r from-[#75A83E] to-[#B7F34A]"
                      />

                    </div>

                  </div>
                ),
              )}

            </div>

            {/* Total categories */}

            <div className="mt-7 flex items-center justify-between gap-3 border-t border-line pt-5">

              <span className="text-xs text-ink-muted">

                Total technical categories

              </span>

              <span className="font-display text-xl font-bold tabular-nums text-ink">

                {categoryCounts.length}

              </span>

            </div>

          </motion.div>

        </div>

      </section>

      {/* ======================================================
          02. PORTFOLIO STATISTICS - LIGHT
      ====================================================== */}

      <section
        aria-label="Project statistics"
        className="theme-light border-b border-line"
      >

        <div className="section-container grid grid-cols-2 gap-5 py-9 lg:grid-cols-4">

          {statistics.map((statistic) => {
            const Icon = statistic.icon;

            return (
              <div
                key={statistic.label}
                className="flex min-w-0 flex-col gap-3 border-line py-2 sm:flex-row sm:items-center lg:border-r lg:pr-5 lg:last:border-r-0"
              >

                <div className="grid size-12 shrink-0 place-items-center rounded-xl border border-line bg-surface text-accent-ink">

                  <Icon
                    size={22}
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />

                </div>

                <div className="min-w-0">

                  <span className="block font-display text-3xl font-bold leading-none tracking-tight tabular-nums text-ink">

                    {statistic.value}

                  </span>

                  <p className="mt-2 text-xs text-ink-muted">

                    {statistic.label}

                  </p>

                </div>

              </div>
            );
          })}

        </div>

      </section>

      {/* ======================================================
          03. FINAL YEAR PROJECT
          DARK FEATURE CARD ON LIGHT BACKGROUND
      ====================================================== */}

      {shareHub && (
        <section className="theme-light">

          <div className="section-container pt-12 lg:pt-16">

            <div className="theme-dark relative isolate overflow-hidden rounded-2xl border border-[#B7F34A]/15 bg-gradient-to-br from-[#1D3328] to-[#192C22] p-6 shadow-lg shadow-black/10 sm:p-8">

              {/* Ambient lighting */}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-20 -top-20 -z-10 size-[260px] rounded-full bg-[#B7F34A]/5 blur-[70px]"
              />

              <div className="grid items-center gap-7 lg:grid-cols-[1fr_auto]">

                <div className="min-w-0">

                  {/* Project status */}

                  <div className="mb-4 flex flex-wrap gap-2">

                    <span className="inline-flex items-center gap-1.5 rounded-md border border-[#B7F34A]/20 bg-[#B7F34A]/5 px-2.5 py-1.5 text-[10px] font-medium text-accent-ink">

                      <GraduationCap
                        size={14}
                        strokeWidth={1.7}
                        aria-hidden="true"
                      />

                      Final Year Project

                    </span>

                    <span
                      className={`
                        inline-flex items-center gap-1.5
                        rounded-md px-2.5 py-1.5
                        text-[10px] font-medium
                        ${
                          ["completed", "delivered"].includes(
                            shareHub.status.toLowerCase()
                          )
                            ? "bg-[#B7F34A]/10 text-[#B7F34A]"
                            : "bg-[#F5C66B]/10 text-[#F5C66B]"
                        }
                      `}
                    >

                      <Clock
                        size={12}
                        aria-hidden="true"
                      />

                      {shareHub.status}

                    </span>

                  </div>

                  <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">

                    {shareHub.title}

                    <span className="text-accent-ink">

                      .

                    </span>

                  </h2>

                  <p className="mt-2 text-sm font-medium text-ink-secondary">

                    {shareHub.category}

                  </p>

                  <p className="mt-4 max-w-3xl text-sm leading-relaxed text-ink-muted">

                    {shareHub.description}

                  </p>

                  {/* Proposed technologies */}

                  <div className="mt-5 flex flex-wrap gap-2">

                    {shareHubTechnologies.map((technology) => (
                      <span
                        key={technology}
                        className="tag"
                      >

                        {technology}

                      </span>
                    ))}

                  </div>

                </div>

                {/* ShareHub action */}

                <div className="flex flex-col items-center gap-5 lg:border-l lg:border-line lg:pl-8">

                  <div
                    aria-hidden="true"
                    className="hidden items-center justify-center gap-3 lg:flex"
                  >

                    {[Brain, Cpu, Database].map(
                      (Icon, index) => (
                        <div
                          key={index}
                          className="grid size-12 place-items-center rounded-xl border border-line bg-page text-accent-ink"
                        >

                          <Icon
                            size={21}
                            strokeWidth={1.6}
                          />

                        </div>
                      ),
                    )}

                  </div>

                  <Link
                    href={`/projects/${shareHub.slug}`}
                    className="button primary w-full"
                  >

                    Explore Project

                    <ArrowUpRight
                      size={17}
                      aria-hidden="true"
                    />

                  </Link>

                </div>

              </div>

            </div>

          </div>

        </section>
      )}

      {/* ======================================================
          04. INTERACTIVE PROJECT LIBRARY - LIGHT
      ====================================================== */}

      <section
        id="project-library"
        className="theme-light scroll-mt-28"
      >

        <div className="section-container py-16 lg:py-20">

          {/* Section introduction */}

          <div className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">

            <div>

              <div className="eyebrow mb-3">

                <span className="dot" />

                Project Library

              </div>

              <h2 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl">

                Explore my work.

              </h2>

              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">

                Browse projects by their technical domain,
                technologies, repository status and update
                year. Open any project to explore its
                details and implementation.

              </p>

            </div>

            {/* Project collection links */}

            <Link
              href="/code"
              className="button secondary self-start lg:self-auto"
            >

              <Code2 size={17} />

              Code Gallery

              <ArrowUpRight size={15} />

            </Link>

          </div>

          {/*
            Temporary dark compatibility surface.

            ProjectsExplorer and ProjectCard still contain
            their previous hardcoded dark-theme styles.

            After updating those two files, remove the
            theme-dark class from this wrapper.
          */}

          <div className="theme-dark rounded-2xl p-4 sm:p-6">

            {/* Preserve the required Suspense boundary */}

            <Suspense
              fallback={<ProjectsExplorerSkeleton />}
            >

              <ProjectLibrary
                searchParams={searchParams}
                projects={projects}
              />

            </Suspense>

          </div>

        </div>

      </section>

      {/* ======================================================
          05. CODE GALLERY DISCOVERY - DARK
      ====================================================== */}

      <section className="theme-dark border-t border-line bg-surface-muted py-14 lg:py-20">

        <div className="section-container">

          <div className="relative isolate flex flex-col justify-between gap-7 overflow-hidden rounded-2xl border border-line bg-surface p-6 sm:p-8 lg:flex-row lg:items-center">

            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 -z-10 size-[260px] rounded-full bg-[#B7F34A]/5 blur-[80px]"
            />

            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">

              <div className="grid size-14 shrink-0 place-items-center rounded-xl border border-line bg-page text-accent-ink">

                <Code2
                  size={27}
                  strokeWidth={1.6}
                  aria-hidden="true"
                />

              </div>

              <div className="min-w-0">

                <h3 className="text-xl font-bold text-ink sm:text-2xl">

                  Looking for technical implementations?

                </h3>

                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-muted">

                  Explore {codeCollections.length} dedicated
                  code collections covering programming,
                  data structures and algorithms, software
                  development, computer science, data analysis
                  and artificial intelligence.

                </p>

              </div>

            </div>

            <Link
              href="/code"
              className="button primary shrink-0"
            >

              Explore Code Gallery

              <ArrowUpRight
                size={17}
                aria-hidden="true"
              />

            </Link>

          </div>

        </div>

      </section>

    </div>
  );
}