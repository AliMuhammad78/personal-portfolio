"use client";

import {
  useDeferredValue,
  useId,
  useMemo,
  useState,
} from "react";

import {
  Search,
  SlidersHorizontal,
  LayoutGrid,
  List,
  Star,
  X,
  RotateCcw,
  FolderOpen,
  ChevronDown,
} from "lucide-react";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";

import ProjectCard from "./ProjectCard";

import type {
  PortfolioProject as BasePortfolioProject,
  ProjectViewMode,
} from "./ProjectCard";

// Compatible with existing and dynamically created projects.
type PortfolioProject = BasePortfolioProject<number | string>;

// ============================================================
// Explorer Types
// ============================================================

type SortOption =
  | "default"
  | "recent"
  | "oldest"
  | "name-asc"
  | "name-desc";

interface ProjectsExplorerProps {
  projects: PortfolioProject[];
  coverImages?: Record<string, string>;
  gallery?: boolean;
  initialFeatured?: boolean;
}

interface FilterSelectProps {
  label: string;
  value: string;

  options: {
    value: string;
    label: string;
  }[];

  onChange: (value: string) => void;
}

// ============================================================
// Search & Filter Utilities
// ============================================================

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getTechnologies(
  project: PortfolioProject
): string[] {
  return Array.from(
    new Set(
      [
        project.language,
        ...(project.topics ?? []),
      ].filter(
        (item): item is string =>
          typeof item === "string" &&
          item.trim().length > 0
      )
    )
  );
}

function getUpdatedTimestamp(
  project: PortfolioProject
): number | null {
  if (!project.updated) return null;

  const timestamp = Date.parse(project.updated);

  return Number.isNaN(timestamp)
    ? null
    : timestamp;
}

function getUpdatedYear(
  project: PortfolioProject
): string | null {
  const timestamp = getUpdatedTimestamp(project);

  if (timestamp === null) return null;

  return String(
    new Date(timestamp).getUTCFullYear()
  );
}

// ============================================================
// Reusable Filter Dropdown
// ============================================================

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: FilterSelectProps) {
  const id = useId();

  return (
    <div className="min-w-0">
      <label
        htmlFor={id}
        className="
          mb-2 block text-xs
          font-medium text-[#A6ADA7]
        "
      >
        {label}
      </label>

      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(event) =>
            onChange(event.target.value)
          }
          className="
            w-full cursor-pointer
            appearance-none rounded-xl
            border border-[#304238]
            bg-[#101C17]
            py-3 pl-3.5 pr-9

            text-xs font-medium
            text-[#F4F5EF]

            transition-colors duration-300
            hover:border-[#B7F34A]/30
            focus:border-[#B7F34A]
            focus:outline-none
            focus:ring-2
            focus:ring-[#B7F34A]/10
          "
        >
          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
              className="bg-[#101C17]"
            >
              {option.label}
            </option>
          ))}
        </select>

        <ChevronDown
          size={14}
          aria-hidden="true"
          className="
            pointer-events-none absolute
            right-3 top-1/2
            -translate-y-1/2
            text-[#A6ADA7]
          "
        />
      </div>
    </div>
  );
}

// ============================================================
// Projects Explorer Component
// ============================================================

export default function ProjectsExplorer({
  projects,
  coverImages = {},
  gallery = false,
  initialFeatured = false,
}: ProjectsExplorerProps) {
  const reduceMotion = useReducedMotion();

  // ----------------------------------------------------------
  // Explorer State
  // ----------------------------------------------------------

  const [query, setQuery] = useState("");

  const [category, setCategory] =
    useState("All");

  const [technology, setTechnology] =
    useState("All");

  const [status, setStatus] =
    useState("All");

  const [year, setYear] =
    useState("All");

  const [featuredOnly, setFeaturedOnly] =
    useState(!gallery && initialFeatured);

  const [sortBy, setSortBy] =
    useState<SortOption>("default");

  const [viewMode, setViewMode] =
    useState<ProjectViewMode>("grid");

  const [advancedOpen, setAdvancedOpen] =
    useState(false);

  const deferredQuery =
    useDeferredValue(query);

  // ----------------------------------------------------------
  // Available Project Categories
  // ----------------------------------------------------------

  const categories = useMemo(() => {
    const values = Array.from(
      new Set(
        projects.map(
          (project) => project.category
        )
      )
    ).sort((a, b) => a.localeCompare(b));

    return [
      {
        label: "All",
        count: projects.length,
      },

      ...values.map((value) => ({
        label: value,

        count: projects.filter(
          (project) => project.category === value
        ).length,
      })),
    ];
  }, [projects]);

  // ----------------------------------------------------------
  // Available Technologies
  // ----------------------------------------------------------

  const technologies = useMemo(() => {
    const values = new Map<string, string>();

    projects.forEach((project) => {
      getTechnologies(project).forEach((technology) => {
        const key = normalizeText(technology);

        if (!values.has(key)) {
          values.set(key, technology);
        }
      });
    });

    return Array.from(
      values,
      ([value, label]) => ({
        value,
        label,
      })
    ).sort((a, b) =>
      a.label.localeCompare(b.label)
    );
  }, [projects]);

  // ----------------------------------------------------------
  // Available Statuses
  // ----------------------------------------------------------

  const statuses = useMemo(() => {
    return Array.from(
      new Set(
        projects.map(
          (project) => project.status
        )
      )
    ).sort((a, b) => a.localeCompare(b));
  }, [projects]);

  // ----------------------------------------------------------
  // Available Repository Update Years
  // ----------------------------------------------------------

  const years = useMemo(() => {
    const values = projects
      .map(getUpdatedYear)
      .filter(
        (item): item is string =>
          item !== null
      );

    return Array.from(
      new Set(values)
    ).sort(
      (a, b) => Number(b) - Number(a)
    );
  }, [projects]);

  // ==========================================================
  // FILTERING & SORTING ENGINE
  // ==========================================================

  const filteredProjects = useMemo(() => {

    // Normalize search into separate searchable terms
    const searchTerms =
      normalizeText(deferredQuery)
        .split(" ")
        .filter(Boolean);

    // Apply all filters

    const items = projects.filter((project) => {
      const projectTechnologies =
        getTechnologies(project);

      const searchableText = normalizeText(
        [
          project.title,
          project.description,
          project.category,
          project.status,
          project.slug,
          ...projectTechnologies,
        ].join(" ")
      );

      const matchesSearch =
        searchTerms.every((term) =>
          searchableText.includes(term)
        );

      const matchesCategory =
        category === "All" ||
        project.category === category;

      const matchesTechnology =
        technology === "All" ||
        projectTechnologies.some(
          (item) =>
            normalizeText(item) === technology
        );

      const matchesStatus =
        status === "All" ||
        project.status === status;

      const matchesYear =
        year === "All" ||
        getUpdatedYear(project) === year;

      const matchesFeatured =
        !featuredOnly ||
        project.placement === "featured";

      return (
        matchesSearch &&
        matchesCategory &&
        matchesTechnology &&
        matchesStatus &&
        matchesYear &&
        matchesFeatured
      );
    });

    // Sort without modifying the original project array

    return [...items].sort((a, b) => {
      switch (sortBy) {
        case "recent": {
          const dateA = getUpdatedTimestamp(a);
          const dateB = getUpdatedTimestamp(b);

          if (dateA === null && dateB === null) return 0;
          if (dateA === null) return 1;
          if (dateB === null) return -1;

          return dateB - dateA;
        }

        case "oldest": {
          const dateA = getUpdatedTimestamp(a);
          const dateB = getUpdatedTimestamp(b);

          if (dateA === null && dateB === null) return 0;
          if (dateA === null) return 1;
          if (dateB === null) return -1;

          return dateA - dateB;
        }

        case "name-asc":
          return a.title.localeCompare(b.title);

        case "name-desc":
          return b.title.localeCompare(a.title);

        default: {
          if (gallery) {
            return String(a.id).localeCompare(String(b.id), "en", { numeric: true });
          }

          const featuredA =
            a.placement === "featured" ? 1 : 0;

          const featuredB =
            b.placement === "featured" ? 1 : 0;

          return (
            featuredB - featuredA ||
            String(a.id).localeCompare(String(b.id), "en", { numeric: true })
          );
        }
      }
    });
  }, [
    projects,
    deferredQuery,
    category,
    technology,
    status,
    year,
    featuredOnly,
    sortBy,
    gallery,
  ]);

  // ----------------------------------------------------------
  // Active Filters
  // ----------------------------------------------------------

  const advancedFilterCount = [
    technology !== "All",
    status !== "All",
    year !== "All",
  ].filter(Boolean).length;

  const hasActiveFilters =
    query.trim().length > 0 ||
    category !== "All" ||
    technology !== "All" ||
    status !== "All" ||
    year !== "All" ||
    featuredOnly ||
    sortBy !== "default";

  // ----------------------------------------------------------
  // Reset Explorer
  // ----------------------------------------------------------

  function resetFilters() {
    setQuery("");
    setCategory("All");
    setTechnology("All");
    setStatus("All");
    setYear("All");
    setFeaturedOnly(false);
    setSortBy("default");
  }

  const sortOptions = [
    {
      value: "default",
      label: gallery
        ? "Default order"
        : "Featured first",
    },
    {
      value: "recent",
      label: "Recently updated",
    },
    {
      value: "oldest",
      label: "Oldest update",
    },
    {
      value: "name-asc",
      label: "Name: A to Z",
    },
    {
      value: "name-desc",
      label: "Name: Z to A",
    },
  ];

  const selectedTechnology =
    technologies.find(
      (item) => item.value === technology
    )?.label;

  const shouldShowTags =
    category !== "All" ||
    technology !== "All" ||
    status !== "All" ||
    year !== "All" ||
    featuredOnly;

  // ==========================================================
  // EXPLORER UI
  // ==========================================================

  return (
    <div className="w-full min-w-0">

      {/* ======================================================
          01. SEARCH & CONTROL PANEL
      ====================================================== */}

      <div
        className="
          overflow-hidden rounded-2xl
          border border-[#304238]
          bg-gradient-to-br
          from-[#1D3328] to-[#192C22]
          shadow-lg shadow-black/10
        "
      >
        <div className="p-4 sm:p-5">

          {/* Search, Filters and View Controls */}

          <div
            className="
              flex flex-col gap-3
              lg:flex-row lg:items-center
            "
          >
            {/* Live Search Input */}

            <div
              className="
                relative min-w-0 flex-1
              "
            >
              <Search
                size={19}
                strokeWidth={1.7}
                aria-hidden="true"
                className="
                  pointer-events-none absolute
                  left-4 top-1/2
                  -translate-y-1/2
                  text-[#8D9C91]
                "
              />

              <input
                type="search"
                aria-label={
                  gallery
                    ? "Search code collections"
                    : "Search projects"
                }
                value={query}
                onChange={(event) =>
                  setQuery(event.target.value)
                }
                placeholder={
                  gallery
                    ? "Search implementations, languages, technologies..."
                    : "Search projects, technologies, categories..."
                }
                className="
                  min-h-[48px] w-full
                  appearance-none rounded-xl
                  border border-[#304238]
                  bg-[#101C17]
                  py-3 pl-12 pr-12

                  text-sm text-[#F4F5EF]
                  placeholder:text-[#8D9C91]

                  transition-all duration-300
                  focus:border-[#B7F34A]
                  focus:outline-none
                  focus:ring-2
                  focus:ring-[#B7F34A]/10

                  [&::-webkit-search-cancel-button]:hidden
                "
              />

              <AnimatePresence>
                {query.length > 0 && (
                  <motion.button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setQuery("")}

                    initial={
                      reduceMotion
                        ? false
                        : { opacity: 0, scale: 0.85 }
                    }

                    animate={{
                      opacity: 1,
                      scale: 1,
                    }}

                    exit={{
                      opacity: 0,
                      scale: reduceMotion ? 1 : 0.85,
                    }}

                    transition={{
                      duration: reduceMotion ? 0 : 0.15,
                    }}

                    className="
                      absolute right-3 top-1/2
                      grid size-7 -translate-y-1/2
                      place-items-center rounded-md
                      text-[#A6ADA7]

                      hover:bg-[#263E31]
                      hover:text-[#F4F5EF]
                    "
                  >
                    <X
                      size={16}
                      aria-hidden="true"
                    />
                  </motion.button>
                )}
              </AnimatePresence>
            </div>

            {/* Secondary Controls */}

            <div className="flex flex-wrap items-center gap-3">

              {/* Featured Only */}

              {!gallery && (
                <button
                  type="button"
                  aria-pressed={featuredOnly}
                  onClick={() =>
                    setFeaturedOnly((previous) => !previous)
                  }
                  className={`
                    inline-flex min-h-[48px]
                    items-center gap-2
                    rounded-xl border px-3.5
                    text-xs font-medium
                    transition-colors duration-300

                    ${
                      featuredOnly
                        ? `
                          border-[#B7F34A]/35
                          bg-[#B7F34A]/10
                          text-[#B7F34A]
                        `
                        : `
                          border-[#304238]
                          bg-[#101C17]
                          text-[#A6ADA7]
                          hover:text-[#F4F5EF]
                        `
                    }
                  `}
                >
                  <Star
                    size={16}
                    strokeWidth={1.7}
                    fill={
                      featuredOnly
                        ? "currentColor"
                        : "none"
                    }
                    aria-hidden="true"
                  />

                  Featured
                </button>
              )}

              {/* Advanced Filters */}

              <button
                type="button"
                aria-expanded={advancedOpen}
                aria-controls={
                  advancedOpen
                    ? "advanced-project-filters"
                    : undefined
                }
                onClick={() =>
                  setAdvancedOpen((previous) => !previous)
                }
                className={`
                  inline-flex min-h-[48px]
                  items-center gap-2
                  rounded-xl border px-3.5
                  text-xs font-medium
                  transition-colors duration-300

                  ${
                    advancedOpen ||
                    advancedFilterCount > 0
                      ? `
                        border-[#B7F34A]/30
                        bg-[#263E31]
                        text-[#B7F34A]
                      `
                      : `
                        border-[#304238]
                        bg-[#101C17]
                        text-[#A6ADA7]
                        hover:text-[#F4F5EF]
                      `
                  }
                `}
              >
                <SlidersHorizontal
                  size={16}
                  strokeWidth={1.7}
                  aria-hidden="true"
                />

                Filters

                {advancedFilterCount > 0 && (
                  <span
                    className="
                      grid size-5 place-items-center
                      rounded-full bg-[#B7F34A]
                      text-[10px] font-bold
                      text-[#101C17]
                    "
                  >
                    {advancedFilterCount}
                  </span>
                )}

                <ChevronDown
                  size={13}
                  aria-hidden="true"
                  className={`
                    transition-transform duration-300
                    motion-reduce:transition-none

                    ${
                      advancedOpen
                        ? "rotate-180"
                        : ""
                    }
                  `}
                />
              </button>

              {/* Grid / List View Toggle */}

              <div
                role="group"
                aria-label="Project display layout"
                className="
                  flex min-h-[48px]
                  items-center gap-1
                  rounded-xl border
                  border-[#304238]
                  bg-[#101C17] p-1
                "
              >
                {[
                  {
                    mode: "grid" as const,
                    icon: LayoutGrid,
                    label: "Grid view",
                  },
                  {
                    mode: "list" as const,
                    icon: List,
                    label: "List view",
                  },
                ].map((item) => {
                  const Icon = item.icon;

                  const active =
                    viewMode === item.mode;

                  return (
                    <button
                      key={item.mode}
                      type="button"
                      title={item.label}
                      aria-label={item.label}
                      aria-pressed={active}
                      onClick={() =>
                        setViewMode(item.mode)
                      }
                      className={`
                        relative isolate grid
                        size-9 place-items-center
                        rounded-lg
                        transition-colors duration-300

                        ${
                          active
                            ? "text-[#B7F34A]"
                            : "text-[#A6ADA7] hover:text-[#F4F5EF]"
                        }
                      `}
                    >
                      {active && (
                        <motion.span
                          layoutId={
                            gallery
                              ? "gallery-active-layout"
                              : "project-active-layout"
                          }
                          transition={{
                            duration: reduceMotion ? 0 : 0.2,
                          }}
                          aria-hidden="true"
                          className="
                            absolute inset-0 -z-10
                            rounded-lg
                            border border-[#B7F34A]/15
                            bg-[#263E31]
                          "
                        />
                      )}

                      <Icon
                        size={18}
                        strokeWidth={1.8}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ==================================================
              CATEGORY FILTERS
          ================================================== */}

          <div
            className="
              mt-5 flex flex-wrap
              items-center gap-2
              border-t border-[#304238]
              pt-5
            "
            aria-label="Project categories"
          >
            {categories.map((item) => {
              const active =
                category === item.label;

              return (
                <button
                  key={item.label}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    setCategory(item.label)
                  }
                  className={`
                    group relative isolate
                    inline-flex items-center gap-2
                    rounded-lg border
                    px-3 py-2

                    text-[11px] font-medium

                    transition-all duration-300
                    motion-reduce:transition-none

                    ${
                      active
                        ? `
                          border-[#B7F34A]/30
                          text-[#B7F34A]
                        `
                        : `
                          border-[#304238]
                          bg-[#101C17]/50
                          text-[#A6ADA7]
                          hover:border-[#B7F34A]/20
                          hover:text-[#F4F5EF]
                        `
                    }
                  `}
                >
                  {active && (
                    <motion.span
                      layoutId={
                        gallery
                          ? "gallery-active-category"
                          : "project-active-category"
                      }
                      transition={{
                        duration: reduceMotion ? 0 : 0.25,
                      }}
                      className="
                        absolute inset-0 -z-10
                        rounded-lg bg-[#B7F34A]/8
                      "
                    />
                  )}

                  {item.label}

                  <span
                    className={`
                      rounded px-1.5 py-0.5
                      font-mono text-[9px]
                      ${
                        active
                          ? "bg-[#B7F34A]/10 text-[#B7F34A]"
                          : "bg-[#304238] text-[#A6ADA7]"
                      }
                    `}
                  >
                    {item.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ====================================================
            02. EXPANDABLE ADVANCED FILTERS
        ==================================================== */}

        <AnimatePresence initial={false}>
          {advancedOpen && (
            <motion.div
              id="advanced-project-filters"

              initial={
                reduceMotion
                  ? false
                  : {
                      height: 0,
                      opacity: 0,
                    }
              }

              animate={{
                height: "auto",
                opacity: 1,
              }}

              exit={{
                height: 0,
                opacity: 0,
              }}

              transition={{
                duration: reduceMotion ? 0 : 0.25,
                ease: "easeInOut",
              }}

              className="overflow-hidden"
            >
              <div
                className="
                  grid gap-4
                  border-t border-[#304238]
                  bg-[#101C17]/35
                  p-4 sm:grid-cols-2 sm:p-5
                  xl:grid-cols-3
                "
              >
                <FilterSelect
                  label="Technology"
                  value={technology}
                  onChange={setTechnology}
                  options={[
                    {
                      value: "All",
                      label: "All technologies",
                    },
                    ...technologies,
                  ]}
                />

                <FilterSelect
                  label="Project Status"
                  value={status}
                  onChange={setStatus}
                  options={[
                    {
                      value: "All",
                      label: "All statuses",
                    },
                    ...statuses.map((item) => ({
                      value: item,
                      label: item,
                    })),
                  ]}
                />

                <FilterSelect
                  label="Repository Update Year"
                  value={year}
                  onChange={setYear}
                  options={[
                    {
                      value: "All",
                      label: "All years",
                    },
                    ...years.map((item) => ({
                      value: item,
                      label: item,
                    })),
                  ]}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ======================================================
          03. ACTIVE FILTER TAGS
      ====================================================== */}

      <AnimatePresence initial={false}>
        {shouldShowTags && (
          <motion.div
            initial={
              reduceMotion
                ? false
                : {
                    opacity: 0,
                    y: -5,
                  }
            }

            animate={{
              opacity: 1,
              y: 0,
            }}

            exit={{ opacity: 0 }}

            transition={{
              duration: reduceMotion ? 0 : 0.2,
            }}

            className="
              mt-4 flex flex-wrap
              items-center gap-2
            "
          >
            <span className="mr-1 text-xs text-[#A6ADA7]">
              Active filters:
            </span>

            {[
              category !== "All"
                ? {
                    label: category,
                    remove: () => setCategory("All"),
                  }
                : null,

              technology !== "All"
                ? {
                    label:
                      selectedTechnology ?? technology,
                    remove: () => setTechnology("All"),
                  }
                : null,

              status !== "All"
                ? {
                    label: status,
                    remove: () => setStatus("All"),
                  }
                : null,

              year !== "All"
                ? {
                    label: `Updated ${year}`,
                    remove: () => setYear("All"),
                  }
                : null,

              featuredOnly
                ? {
                    label: "Featured",
                    remove: () => setFeaturedOnly(false),
                  }
                : null,
            ]
              .filter(
                (
                  item
                ): item is {
                  label: string;
                  remove: () => void;
                } => item !== null
              )
              .map((item) => (
                <button
                  key={item.label}
                  type="button"
                  aria-label={`Remove ${item.label} filter`}
                  onClick={item.remove}
                  className="
                    group inline-flex items-center
                    gap-2 rounded-md
                    border border-[#B7F34A]/15
                    bg-[#B7F34A]/5
                    px-2.5 py-1.5
                    text-[11px] text-[#B7F34A]

                    transition-colors
                    hover:bg-[#B7F34A]/10
                  "
                >
                  {item.label}

                  <X
                    size={12}
                    aria-hidden="true"
                    className="
                      opacity-70
                      group-hover:opacity-100
                    "
                  />
                </button>
              ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ======================================================
          04. RESULTS COUNT & SORTING
      ====================================================== */}

      <div
        className="
          my-6 flex flex-col
          justify-between gap-4
          sm:flex-row sm:items-center
        "
      >
        <div>
          <p
            aria-live="polite"
            className="text-sm text-[#A6ADA7]"
          >
            Showing{" "}

            <span className="font-semibold text-[#F4F5EF]">
              {filteredProjects.length}
            </span>

            {" "}of {projects.length}{" "}

            {gallery
              ? "code collections"
              : "projects"}
          </p>

          {query !== deferredQuery && (
            <span
              role="status"
              className="
                text-[11px] text-[#B7F34A]
              "
            >
              Updating results...
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">

          {/* Reset Filters */}

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="
                group inline-flex
                items-center gap-2
                rounded-lg px-3 py-2
                text-xs font-medium
                text-[#A6ADA7]

                transition-colors
                hover:bg-[#1D3328]
                hover:text-[#B7F34A]
              "
            >
              <RotateCcw
                size={14}
                aria-hidden="true"
                className="
                  transition-transform duration-300
                  motion-safe:group-hover:-rotate-45
                "
              />

              Reset
            </button>
          )}

          {/* Sorting */}

          <div
            className="
              relative flex items-center gap-2
              rounded-lg border border-[#304238]
              bg-[#1D3328] px-3
            "
          >
            <label
              htmlFor="projects-sort"
              className="
                shrink-0 text-xs text-[#A6ADA7]
              "
            >
              Sort by:
            </label>

            <select
              id="projects-sort"
              value={sortBy}
              onChange={(event) =>
                setSortBy(
                  event.target.value as SortOption
                )
              }
              className="
                min-h-[40px] cursor-pointer
                bg-transparent pr-1
                text-xs font-medium
                text-[#F4F5EF]
                outline-none
              "
            >
              {sortOptions.map((option) => (
                <option
                  key={option.value}
                  value={option.value}
                  className="bg-[#101C17]"
                >
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* ======================================================
          05. ANIMATED PROJECT RESULTS
      ====================================================== */}

      {filteredProjects.length > 0 ? (
        <motion.div
          layout={!reduceMotion}
          className={`
            relative grid items-stretch gap-5

            ${
              viewMode === "grid"
                ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3"
                : "grid-cols-1"
            }
          `}
        >
          <AnimatePresence
            initial={false}
            mode={reduceMotion ? "sync" : "popLayout"}
          >
            {filteredProjects.map((project, index) => (
              <motion.div
                key={project.id}
                layout={!reduceMotion}

                initial={
                  reduceMotion
                    ? false
                    : {
                        opacity: 0,
                        scale: 0.98,
                      }
                }

                animate={{
                  opacity: 1,
                  scale: 1,
                }}

                exit={{
                  opacity: 0,
                  scale: reduceMotion ? 1 : 0.98,
                }}

                transition={{
                  duration: reduceMotion ? 0 : 0.25,
                }}

                className="min-w-0"
              >
                <ProjectCard
                  project={project}
                  viewMode={viewMode}
                  coverImage={
                    coverImages[project.slug] ?? null
                  }
                  index={index}
                  priority={index === 0}
                  showFeaturedBadge={!gallery}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (

        /* ====================================================
            06. EMPTY RESULTS STATE
        ==================================================== */

        <motion.div
          initial={
            reduceMotion
              ? false
              : {
                  opacity: 0,
                  y: 10,
                }
          }

          animate={{
            opacity: 1,
            y: 0,
          }}

          transition={{
            duration: reduceMotion ? 0 : 0.3,
          }}

          className="
            relative isolate flex flex-col
            items-center overflow-hidden
            rounded-2xl border
            border-dashed border-[#304238]
            bg-[#15261C]/60
            px-6 py-16 text-center
            sm:py-24
          "
        >
          <div
            aria-hidden="true"
            className="
              pointer-events-none absolute
              inset-0 -z-10
              bg-[radial-gradient(ellipse_at_center,#B7F34A06,transparent_65%)]
            "
          />

          <div
            className="
              mb-6 grid size-20
              place-items-center rounded-2xl
              border border-[#304238]
              bg-[#101C17]
              text-[#B7F34A]
            "
          >
            <FolderOpen
              size={35}
              strokeWidth={1.4}
              aria-hidden="true"
            />
          </div>

          <h3 className="text-2xl font-bold">
            No matching {gallery ? "collections" : "projects"}
          </h3>

          <p
            className="
              mt-3 max-w-md
              text-sm leading-relaxed
              text-[#A6ADA7]
            "
          >
            Try a different search term or remove some
            filters to explore more results.
          </p>

          <button
            type="button"
            onClick={resetFilters}
            className="button primary mt-7"
          >
            <RotateCcw
              size={15}
              aria-hidden="true"
            />

            Clear All Filters
          </button>
        </motion.div>
      )}
    </div>
  );
}