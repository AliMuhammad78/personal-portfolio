"use client";

import { useState } from "react";
import Link from "next/link";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";

import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Braces,
  CalendarDays,
  Check,
  Code2,
  Copy,
  FileCode2,
  GitBranch,
  Layers3,
  LayoutGrid,
  List,
  Search,
  Terminal,
  X,
} from "lucide-react";

import type {
  PortfolioProject as BasePortfolioProject,
} from "@/components/projects/ProjectCard";

type PortfolioProject =
  BasePortfolioProject<number | string>;

interface CodeGalleryClientProps {
  codeCollections: PortfolioProject[];

  githubUrl: string | null;
}

// =======================================================
// TYPES
// =======================================================

type ViewMode = "grid" | "list";

type SortOption =
  | "latest"
  | "name"
  | "language";

// =======================================================
// GALLERY DATA
// =======================================================

// =======================================================
// LANGUAGE COLORS
// =======================================================

const languageColors: Record<string, string> = {
  Python: "#3776AB",
  "C++": "#659AD2",
  C: "#A8B9CC",
  JavaScript: "#F7DF1E",
  TypeScript: "#3178C6",
  "C#": "#9B6AC8",
  Dart: "#00B4AB",
  HTML: "#E34F26",
  CSS: "#7952B3",
  SQL: "#E38C00",
  "Jupyter Notebook": "#F37626",
  Shell: "#89E051",
};

// =======================================================
// UTILITIES
// =======================================================

function getLanguageColor(
  language?: string | null,
) {
  if (!language) {
    return "#A6ADA7";
  }

  return languageColors[language] ?? "#B7F34A";
}

function getRepositoryUrl(
  value?: string | null,
) {
  if (!value) return null;

  try {
    const url = new URL(value);

    if (
      url.protocol !== "https:" ||
      !["github.com", "www.github.com"].includes(
        url.hostname,
      )
    ) {
      return null;
    }

    return url.href;
  } catch {
    return null;
  }
}

function getUpdatedTime(
  value?: string | null,
) {
  if (!value) return 0;

  const time = Date.parse(value);

  return Number.isNaN(time) ? 0 : time;
}

function formatDate(
  value?: string | null,
) {
  const time = getUpdatedTime(value);

  if (!time) return null;

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(time));
}

// =======================================================
// REPOSITORY CARD
// =======================================================

function RepositoryCard({
  project,
  view,
  index,
}: {
  project: PortfolioProject;
  view: ViewMode;
  index: number;
}) {
  const reduceMotion = useReducedMotion();

  const [copyStatus, setCopyStatus] = useState<
    "idle" | "copied" | "error"
  >("idle");

  const repositoryUrl = getRepositoryUrl(
    project.github,
  );

  const updatedDate = formatDate(project.updated);

  const topics = Array.from(
    new Set(project.topics ?? []),
  );

  async function copyRepositoryLink() {
    if (!repositoryUrl) return;

    try {
      await navigator.clipboard.writeText(
        repositoryUrl,
      );

      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }
  }

  return (
    <motion.article
      layout={!reduceMotion}
      initial={
        reduceMotion
          ? false
          : { opacity: 0, y: 12 }
      }
      animate={{
        opacity: 1,
        y: 0,
      }}
      exit={{
        opacity: reduceMotion ? 1 : 0,
      }}
      transition={{
        duration: reduceMotion ? 0 : 0.3,
        delay: reduceMotion
          ? 0
          : Math.min(index * 0.025, 0.15),
      }}
      className={`group relative flex overflow-hidden rounded-2xl border border-[#304238] bg-[#1D3328] transition-colors duration-300 hover:border-[#B7F34A]/35 ${
        view === "list"
          ? "flex-col gap-5 p-5 md:flex-row md:items-center md:justify-between sm:p-6"
          : "h-full flex-col p-6"
      }`}
    >

      {/* Accent line */}

      <div className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-gradient-to-r from-[#B7F34A] to-transparent transition-transform duration-500 group-hover:scale-x-100" />

      {/* Main repository information */}

      <div
        className={`min-w-0 ${
          view === "list" ? "flex-1" : ""
        }`}
      >

        <div className="flex items-start gap-4">

          {/* Repository icon */}

          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#304238] bg-[#101C17] text-[#B7F34A] transition-transform duration-300 group-hover:-translate-y-0.5">

            <FileCode2
              size={24}
              strokeWidth={1.6}
            />

          </div>

          <div className="min-w-0 flex-1">

            <p className="text-xs text-[#A6ADA7]">

              {project.category}

            </p>

            <Link
              href={`/projects/${project.slug}`}
              className="mt-2 inline-block break-words font-display text-lg font-semibold leading-snug text-[#F4F5EF] transition-colors hover:text-[#B7F34A] sm:text-xl"
            >

              {project.title}

            </Link>

          </div>

          {view === "grid" && (
            <Link
              href={`/projects/${project.slug}`}
              aria-label={`View ${project.title} details`}
              className="shrink-0 text-[#A6ADA7] transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#B7F34A]"
            >

              <ArrowUpRight size={19} />

            </Link>
          )}

        </div>

        {/* Description */}

        <p
          className={`mt-5 text-sm leading-relaxed text-[#A6ADA7] ${
            view === "grid"
              ? "line-clamp-3"
              : "line-clamp-2"
          }`}
        >

          {project.description ||
            "Programming repository and technical implementation."}

        </p>

        {/* Topics */}

        {topics.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">

            {topics
              .slice(0, view === "grid" ? 4 : 5)
              .map((topic) => (
                <span
                  key={topic}
                  className="rounded-md border border-[#304238] bg-[#101C17]/40 px-2.5 py-1.5 text-[10px] text-[#A6ADA7]"
                >

                  {topic}

                </span>
              ))}

            {topics.length >
              (view === "grid" ? 4 : 5) && (
              <span className="text-[10px] text-[#A6ADA7]">

                +{topics.length -
                  (view === "grid" ? 4 : 5)}

              </span>
            )}

          </div>
        )}

        {/* Language and repository update date */}

        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#A6ADA7]">

          <span className="inline-flex items-center gap-2">

            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{
                backgroundColor: getLanguageColor(
                  project.language,
                ),
              }}
            />

            {project.language || "Not specified"}

          </span>

          {updatedDate && (
            <span className="inline-flex items-center gap-2">

              <CalendarDays size={13} />

              Updated {updatedDate}

            </span>
          )}

        </div>

      </div>

      {/* Repository actions */}

      <div
        className={
          view === "grid"
            ? "mt-auto pt-6"
            : "shrink-0"
        }
      >

        <div
          className={`flex flex-wrap items-center gap-2 ${
            view === "grid"
              ? "border-t border-[#304238] pt-5"
              : ""
          }`}
        >

          {repositoryUrl && (
            <a
              href={repositoryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#B7F34A] px-3.5 py-2.5 text-xs font-semibold text-[#101C17] transition-colors hover:bg-[#A5DF35]"
            >

              <GitBranch size={15} />

              View Code

              <ArrowUpRight size={13} />

            </a>
          )}

          <Link
            href={`/projects/${project.slug}`}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#304238] px-3.5 py-2.5 text-xs font-medium text-[#A6ADA7] transition-colors hover:border-[#B7F34A]/30 hover:text-[#F4F5EF]"
          >

            Details

            <ArrowRight size={13} />

          </Link>

          {repositoryUrl && (
            <button
              type="button"
              onClick={copyRepositoryLink}
              aria-label={`Copy repository link for ${project.title}`}
              title={
                copyStatus === "copied"
                  ? "Link copied"
                  : "Copy repository link"
              }
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#304238] bg-[#101C17]/30 text-[#A6ADA7] transition-colors hover:border-[#B7F34A]/30 hover:text-[#B7F34A]"
            >

              {copyStatus === "copied" ? (
                <Check
                  size={15}
                  className="text-[#B7F34A]"
                />
              ) : (
                <Copy size={15} />
              )}

            </button>
          )}

        </div>

        <p
          aria-live="polite"
          className={`mt-2 text-xs ${
            copyStatus === "error"
              ? "text-amber-300"
              : "text-[#B7F34A]"
          }`}
        >

          {copyStatus === "copied" &&
            "Repository link copied."}

          {copyStatus === "error" &&
            "Unable to copy. Open the repository instead."}

        </p>

      </div>

    </motion.article>
  );
}

// =======================================================
// MAIN CODE GALLERY PAGE
// =======================================================

export default function CodeGalleryClient({
  codeCollections,
  githubUrl,
}: CodeGalleryClientProps) {

  // Validate the published GitHub profile link.

  const profileUrl = getRepositoryUrl(
    githubUrl
  );

  const profilePath = profileUrl
    ? new URL(profileUrl).pathname.replace(/\/+$/, "")
    : "";

  // Dynamic collection analytics.

  const categories = Array.from(
    new Set(
      codeCollections.map(
        (project) => project.category,
      ),
    ),
  ).sort();

  const languages = Array.from(
    new Set(
      codeCollections
        .map((project) => project.language)
        .filter(
          (language): language is string =>
            typeof language === "string" &&
            language.trim().length > 0,
        ),
    ),
  ).sort();

  const linkedRepositories = codeCollections.filter(
    (project) => getRepositoryUrl(project.github),
  ).length;

  // =======================================================
  // LANGUAGE PROPORTIONS
  // =======================================================

  const languageDistribution = languages
    .map((language) => ({
      language,

      count: codeCollections.filter(
        (project) => project.language === language,
      ).length,

      color: getLanguageColor(language),
    }))
    .sort((a, b) => b.count - a.count);

  const unspecifiedLanguageCount =
    codeCollections.length -
    languageDistribution.reduce(
      (total, item) => total + item.count,
      0,
    );

  const distribution = [
    ...languageDistribution,

    ...(unspecifiedLanguageCount > 0
      ? [
          {
            language: "Not specified",
            count: unspecifiedLanguageCount,
            color: "#A6ADA7",
          },
        ]
      : []),
  ];

  const reduceMotion = useReducedMotion();

  const [search, setSearch] = useState("");

  const [activeLanguage, setActiveLanguage] =
    useState("all");

  const [activeCategory, setActiveCategory] =
    useState("all");

  const [sortBy, setSortBy] =
    useState<SortOption>("latest");

  const [view, setView] =
    useState<ViewMode>("grid");

  const normalizedSearch = search.trim().toLowerCase();

  // =====================================================
  // SEARCH, FILTER AND SORT
  // =====================================================

  const filteredProjects = codeCollections
    .filter((project) => {
      const matchesLanguage =
        activeLanguage === "all" ||
        project.language === activeLanguage;

      const matchesCategory =
        activeCategory === "all" ||
        project.category === activeCategory;

      const searchableText = [
        project.title,
        project.description,
        project.language,
        project.category,
        ...(project.topics ?? []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        searchableText.includes(normalizedSearch);

      return (
        matchesLanguage &&
        matchesCategory &&
        matchesSearch
      );
    })
    .sort((a, b) => {
      if (sortBy === "name") {
        return a.title.localeCompare(b.title);
      }

      if (sortBy === "language") {
        return (a.language ?? "").localeCompare(
          b.language ?? "",
        );
      }

      return (
        getUpdatedTime(b.updated) -
        getUpdatedTime(a.updated)
      );
    });

  const hasActiveFilters =
    normalizedSearch.length > 0 ||
    activeLanguage !== "all" ||
    activeCategory !== "all" ||
    sortBy !== "latest";

  function resetFilters() {
    setSearch("");
    setActiveLanguage("all");
    setActiveCategory("all");
    setSortBy("latest");
  }

  const statistics = [
    {
      value: codeCollections.length,
      label: "Code Collections",
      icon: Code2,
    },

    {
      value: languages.length,
      label: "Primary Languages",
      icon: Braces,
    },

    {
      value: categories.length,
      label: "Technical Categories",
      icon: Layers3,
    },

    {
      value: linkedRepositories,
      label: "Repository Links",
      icon: GitBranch,
    },
  ];

  return (
    <div className="min-h-screen bg-[#101C17]">

      {/* ================================================
          HERO
      ================================================ */}

      <section className="relative isolate overflow-hidden border-b border-[#304238]">

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(183,243,74,0.08),transparent_55%)]"
        />

        <div
          aria-hidden="true"
          className="subtle-grid pointer-events-none absolute inset-0 -z-10 opacity-30"
        />

        <div className="section-container mx-auto grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">

          <motion.div
            initial={
              reduceMotion
                ? false
                : { opacity: 0, y: 20 }
            }
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.6,
            }}
          >

            <p className="eyebrow mb-5">

              Developer Library

            </p>

            <h1 className="font-display text-5xl font-semibold leading-[1.08] tracking-[-0.04em] text-[#F4F5EF] sm:text-6xl lg:text-7xl">

              Code

              <span className="block text-[#B7F34A]">

                Gallery.

              </span>

            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#A6ADA7] sm:text-lg">

              A curated collection of programming implementations,
              academic coursework, data structures, algorithms,
              machine learning experiments and technical
              explorations from my computing journey.

            </p>

            <div className="mt-8 flex flex-wrap gap-3">

              <a
                href="#repository-explorer"
                className="button primary inline-flex items-center gap-2"
              >

                Explore Repositories

                <ArrowRight size={17} />

              </a>

              {profileUrl && (
              <a
                href={profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="button secondary inline-flex items-center gap-2"
              >

                <GitBranch size={18} />

                GitHub Profile

                <ArrowUpRight size={16} />

              </a>
              )}

            </div>

          </motion.div>

          {/* Repository language distribution */}

          <motion.article
            initial={
              reduceMotion
                ? false
                : { opacity: 0, y: 20 }
            }
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.6,
              delay: reduceMotion ? 0 : 0.15,
            }}
            className="overflow-hidden rounded-2xl border border-[#304238] bg-[#0C1611] shadow-xl"
          >

            {/* Terminal-style heading */}

            <div className="flex items-center justify-between border-b border-[#304238] bg-[#15261C] px-5 py-4">

              <div className="flex items-center gap-2 text-xs text-[#A6ADA7]">

                <Terminal
                  size={15}
                  className="text-[#B7F34A]"
                />

                repository-overview

              </div>

              <div className="flex gap-1.5">

                <span className="h-2 w-2 rounded-full bg-[#A6ADA7]/40" />

                <span className="h-2 w-2 rounded-full bg-[#A6ADA7]/40" />

                <span className="h-2 w-2 rounded-full bg-[#B7F34A]" />

              </div>

            </div>

            <div className="p-6 sm:p-8">

              <p className="font-mono text-xs text-[#A6ADA7]">

                Repository collection

              </p>

              <div className="mt-4 flex items-baseline gap-3">

                <span className="font-display text-5xl font-semibold tracking-tight text-[#B7F34A]">

                  {codeCollections.length}

                </span>

                <span className="text-sm text-[#A6ADA7]">

                  repositories

                </span>

              </div>

              <div className="mt-8">

                <h2 className="mb-4 text-sm font-medium text-[#F4F5EF]">

                  Repository Languages

                </h2>

                {/* Distribution bar */}

                <div
                  aria-label="Distribution of repositories by primary language"
                  className="flex h-3 overflow-hidden rounded-full bg-[#304238]"
                >

                  {distribution.map((item) => (
                    <motion.div
                      key={item.language}
                      initial={
                        reduceMotion
                          ? false
                          : { width: 0 }
                      }
                      animate={{
                        width: `${
                          codeCollections.length
                            ? (item.count /
                                codeCollections.length) *
                              100
                            : 0
                        }%`,
                      }}
                      transition={{
                        duration: reduceMotion ? 0 : 0.9,
                      }}
                      style={{
                        backgroundColor: item.color,
                      }}
                      title={`${item.language}: ${item.count} repositories`}
                      className="h-full"
                    />
                  ))}

                </div>

                {/* Language legend */}

                <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-4">

                  {distribution.map((item) => (
                    <div
                      key={item.language}
                      className="flex min-w-0 items-center justify-between gap-2"
                    >

                      <div className="flex min-w-0 items-center gap-2">

                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{
                            backgroundColor: item.color,
                          }}
                        />

                        <span className="truncate text-xs text-[#A6ADA7]">

                          {item.language}

                        </span>

                      </div>

                      <span className="font-mono text-xs text-[#F4F5EF]">

                        {item.count}

                      </span>

                    </div>
                  ))}

                </div>

                <p className="mt-6 border-t border-[#304238] pt-4 text-[10px] leading-relaxed text-[#A6ADA7]">

                  Distribution is based on each repository&apos;s
                  recorded primary language, not total lines of code.

                </p>

              </div>

            </div>

          </motion.article>

        </div>

      </section>

      {/* ================================================
          COLLECTION STATISTICS
      ================================================ */}

      <section className="section-container mx-auto py-10 sm:py-14">

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">

          {statistics.map((stat, index) => {
            const Icon = stat.icon;

            return (
              <motion.article
                key={stat.label}
                initial={
                  reduceMotion
                    ? false
                    : { opacity: 0, y: 12 }
                }
                whileInView={{
                  opacity: 1,
                  y: 0,
                }}
                viewport={{ once: true }}
                transition={{
                  duration: reduceMotion ? 0 : 0.4,
                  delay: reduceMotion ? 0 : index * 0.07,
                }}
                className="rounded-2xl border border-[#304238] bg-[#1D3328] p-5 transition-colors hover:border-[#B7F34A]/30 sm:p-6"
              >

                <Icon
                  size={23}
                  strokeWidth={1.6}
                  className="mb-5 text-[#B7F34A]"
                />

                <p className="font-display text-3xl font-semibold tracking-tight text-[#F4F5EF] sm:text-4xl">

                  {stat.value}

                </p>

                <p className="mt-3 text-xs text-[#A6ADA7] sm:text-sm">

                  {stat.label}

                </p>

              </motion.article>
            );
          })}

        </div>

      </section>

      {/* ================================================
          REPOSITORY EXPLORER
      ================================================ */}

      <section
        id="repository-explorer"
        className="section-container mx-auto scroll-mt-28 pb-16 pt-8 sm:pb-20"
      >

        <div className="mb-9">

          <p className="eyebrow">

            Source Code Library

          </p>

          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#F4F5EF] sm:text-4xl">

            Explore my repositories

            <span className="text-[#B7F34A]">.</span>

          </h2>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#A6ADA7] sm:text-base">

            Search and browse code collections by programming
            language, technical domain and repository information.

          </p>

        </div>

        {/* ==============================================
            SEARCH AND FILTER TOOLBAR
        ============================================== */}

        <div className="mb-7 rounded-2xl border border-[#304238] bg-[#15261C] p-5 sm:p-6">

          <div className="grid gap-4 lg:grid-cols-[1fr_190px_190px]">

            {/* Search */}

            <div className="relative">

              <Search
                size={19}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#A6ADA7]"
              />

              <input
                type="search"
                aria-label="Search code repositories"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search C++, Python, DSA, machine learning..."
                className="w-full rounded-xl border border-[#304238] bg-[#101C17] py-3.5 pl-12 pr-10 text-sm text-[#F4F5EF] outline-none transition-colors placeholder:text-[#A6ADA7]/60 focus:border-[#B7F34A] [&::-webkit-search-cancel-button]:hidden"
              />

              {search && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#A6ADA7] hover:text-[#F4F5EF]"
                >

                  <X size={17} />

                </button>
              )}

            </div>

            {/* Category selector */}

            <select
              aria-label="Filter by repository category"
              value={activeCategory}
              onChange={(event) =>
                setActiveCategory(event.target.value)
              }
              className="min-w-0 rounded-xl border border-[#304238] bg-[#101C17] px-4 py-3.5 text-sm text-[#F4F5EF] outline-none focus:border-[#B7F34A]"
            >

              <option value="all">

                All Categories

              </option>

              {categories.map((category) => (
                <option
                  key={category}
                  value={category}
                >

                  {category}

                </option>
              ))}

            </select>

            {/* Sort selector */}

            <select
              aria-label="Sort repositories"
              value={sortBy}
              onChange={(event) =>
                setSortBy(
                  event.target.value as SortOption,
                )
              }
              className="rounded-xl border border-[#304238] bg-[#101C17] px-4 py-3.5 text-sm text-[#F4F5EF] outline-none focus:border-[#B7F34A]"
            >

              <option value="latest">

                Recently Updated

              </option>

              <option value="name">

                Name: A–Z

              </option>

              <option value="language">

                Programming Language

              </option>

            </select>

          </div>

          {/* Language filters */}

          <div
            aria-label="Programming language filters"
            className="mt-5 flex flex-wrap gap-2 border-t border-[#304238] pt-5"
          >

            <button
              type="button"
              aria-pressed={activeLanguage === "all"}
              onClick={() =>
                setActiveLanguage("all")
              }
              className={`rounded-lg border px-4 py-2.5 text-xs font-medium transition-colors ${
                activeLanguage === "all"
                  ? "border-[#B7F34A]/30 bg-[#B7F34A]/10 text-[#B7F34A]"
                  : "border-[#304238] text-[#A6ADA7] hover:bg-[#263E31]"
              }`}
            >

              All Languages

            </button>

            {languages.map((language) => (
              <button
                key={language}
                type="button"
                aria-pressed={
                  activeLanguage === language
                }
                onClick={() =>
                  setActiveLanguage(language)
                }
                className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-medium transition-colors ${
                  activeLanguage === language
                    ? "border-[#B7F34A]/30 bg-[#B7F34A]/10 text-[#B7F34A]"
                    : "border-[#304238] text-[#A6ADA7] hover:bg-[#263E31]"
                }`}
              >

                <span
                  className="h-2 w-2 rounded-full"
                  style={{
                    backgroundColor:
                      getLanguageColor(language),
                  }}
                />

                {language}

              </button>
            ))}

          </div>

        </div>

        {/* ==============================================
            RESULTS TOOLBAR
        ============================================== */}

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

          <p
            aria-live="polite"
            className="text-sm text-[#A6ADA7]"
          >

            Showing{" "}

            <span className="font-medium text-[#F4F5EF]">

              {filteredProjects.length}

            </span>

            {" "}of{" "}

            <span className="font-medium text-[#F4F5EF]">

              {codeCollections.length}

            </span>

            {" "}repositories

          </p>

          <div className="flex items-center gap-4">

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-2 text-xs text-[#B7F34A] hover:underline"
              >

                <X size={14} />

                Reset Filters

              </button>
            )}

            {/* View mode switcher */}

            <div
              aria-label="Repository display mode"
              className="flex items-center gap-1 rounded-lg border border-[#304238] bg-[#15261C] p-1"
            >

              <button
                type="button"
                aria-label="Grid view"
                aria-pressed={view === "grid"}
                title="Grid view"
                onClick={() => setView("grid")}
                className={`rounded-md p-2 transition-colors ${
                  view === "grid"
                    ? "bg-[#B7F34A] text-[#101C17]"
                    : "text-[#A6ADA7] hover:text-[#F4F5EF]"
                }`}
              >

                <LayoutGrid size={17} />

              </button>

              <button
                type="button"
                aria-label="List view"
                aria-pressed={view === "list"}
                title="List view"
                onClick={() => setView("list")}
                className={`rounded-md p-2 transition-colors ${
                  view === "list"
                    ? "bg-[#B7F34A] text-[#101C17]"
                    : "text-[#A6ADA7] hover:text-[#F4F5EF]"
                }`}
              >

                <List size={18} />

              </button>

            </div>

          </div>

        </div>

        {/* ==============================================
            REPOSITORY CARDS
        ============================================== */}

        {filteredProjects.length > 0 ? (
          <div
            className={
              view === "grid"
                ? "grid gap-5 md:grid-cols-2 xl:grid-cols-3"
                : "flex flex-col gap-4"
            }
          >

            <AnimatePresence mode="popLayout">

              {filteredProjects.map(
                (project, index) => (
                  <RepositoryCard
                    key={project.slug}
                    project={project}
                    index={index}
                    view={view}
                  />
                ),
              )}

            </AnimatePresence>

          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#304238] bg-[#15261C] px-6 py-20 text-center">

            <Search
              size={38}
              strokeWidth={1.4}
              className="mx-auto text-[#A6ADA7]"
            />

            <h3 className="mt-5 font-display text-xl text-[#F4F5EF]">

              No matching repositories

            </h3>

            <p className="mt-3 text-sm text-[#A6ADA7]">

              Try another keyword, programming language
              or technical category.

            </p>

            <button
              type="button"
              onClick={resetFilters}
              className="button secondary mx-auto mt-6"
            >

              Clear Filters

            </button>

          </div>
        )}

      </section>

      {/* ================================================
          PROJECTS VS CODE COLLECTIONS
      ================================================ */}

      <section className="border-y border-[#304238] bg-[#15261C]">

        <div className="section-container mx-auto py-16 sm:py-20">

          <div className="grid gap-5 md:grid-cols-2">

            {/* Applied projects */}

            <Link
              href="/projects"
              className="group flex flex-col rounded-2xl border border-[#304238] bg-[#1D3328] p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[#B7F34A]/35 sm:p-9"
            >

              <div className="flex items-center justify-between">

                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#B7F34A]/10 text-[#B7F34A]">

                  <Layers3 size={25} />

                </div>

                <ArrowUpRight
                  size={22}
                  className="text-[#A6ADA7] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#B7F34A]"
                />

              </div>

              <h2 className="mt-6 font-display text-2xl font-semibold text-[#F4F5EF]">

                Looking for applied projects?

              </h2>

              <p className="mt-4 text-sm leading-relaxed text-[#A6ADA7] sm:text-base">

                Explore complete project case studies,
                architecture, implementation approaches,
                evaluation results and available demonstrations.

              </p>

              <span className="mt-7 inline-flex items-center gap-2 text-sm font-medium text-[#B7F34A]">

                Explore Projects

                <ArrowRight size={16} />

              </span>

            </Link>

            {/* Learning resources */}

            <Link
              href="/learning"
              className="group flex flex-col rounded-2xl border border-[#304238] bg-[#1D3328] p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[#B7F34A]/35 sm:p-9"
            >

              <div className="flex items-center justify-between">

                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#B7F34A]/10 text-[#B7F34A]">

                  <BookOpen size={25} />

                </div>

                <ArrowUpRight
                  size={22}
                  className="text-[#A6ADA7] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#B7F34A]"
                />

              </div>

              <h2 className="mt-6 font-display text-2xl font-semibold text-[#F4F5EF]">

                Explore educational content

              </h2>

              <p className="mt-4 text-sm leading-relaxed text-[#A6ADA7] sm:text-base">

                Discover my educational playlists covering
                computer science, mathematics, generative AI
                and data visualization.

              </p>

              <span className="mt-7 inline-flex items-center gap-2 text-sm font-medium text-[#B7F34A]">

                Learning & Teaching

                <ArrowRight size={16} />

              </span>

            </Link>

          </div>

        </div>

      </section>

      {/* ================================================
          GITHUB CTA
      ================================================ */}

      {profileUrl && (
      <section className="section-container mx-auto py-16">

        <div className="relative isolate overflow-hidden rounded-2xl border border-[#304238] bg-[#1D3328] p-7 sm:p-10">

          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(183,243,74,0.08),transparent_65%)]"
          />

          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">

            <div>

              <div className="mb-5 flex items-center gap-3">

                <GitBranch
                  size={24}
                  className="text-[#B7F34A]"
                />

                <span className="font-mono text-sm text-[#A6ADA7]">

                  {profilePath}

                </span>

              </div>

              <h2 className="font-display text-3xl font-semibold tracking-tight text-[#F4F5EF]">

                Explore my GitHub.

              </h2>

              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#A6ADA7]">

                Visit my GitHub profile for additional
                repositories, source code and ongoing
                development work.

              </p>

            </div>

            <a
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="button primary inline-flex shrink-0 items-center gap-2"
            >

              Visit GitHub Profile

              <ArrowUpRight size={17} />

            </a>

          </div>

        </div>

      </section>
      )}

    </div>
  );
}