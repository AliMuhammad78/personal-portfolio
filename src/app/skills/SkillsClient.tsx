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
  BrainCircuit,
  CheckCircle2,
  Code2,
  Compass,
  Cpu,
  Database,
  Dna,
  Eye,
  Globe,
  Layers3,
  MessageSquare,
  Search,
  Sigma,
  Smartphone,
  Terminal,
  X,
  type LucideIcon,
} from "lucide-react";

import type {
  PublicSkillStage,
  PublicSkillDomain,
  PublicCurrentLearning,
} from "@/lib/portfolio/public-data";

// ============================================================
// TYPES
// ============================================================

type SkillStage = PublicSkillStage;

type SkillDomain =
  Omit<PublicSkillDomain, "icon"> & {
    icon: LucideIcon;
  };

interface SkillsClientProps {
  domains: PublicSkillDomain[];

  currentLearning: PublicCurrentLearning[];
}

// ============================================================
// DYNAMIC ICON REGISTRY
// ============================================================

// Database icons are stored as strings.
// Convert approved identifiers into local Lucide components.

const skillIconRegistry = new Map<string, LucideIcon>([
  ["braincircuit", BrainCircuit],

  ["layers3", Layers3],

  ["eye", Eye],

  ["messagesquare", MessageSquare],

  ["globe", Globe],

  ["smartphone", Smartphone],

  ["database", Database],

  ["code2", Code2],

  ["sigma", Sigma],

  ["terminal", Terminal],

  ["dna", Dna],

  ["cpu", Cpu],

  ["compass", Compass],

  ["bookopen", BookOpen],

  ["checkcircle2", CheckCircle2],
]);

function resolveSkillIcon(
  name: string
): LucideIcon {

  const normalized = name
    .replace(/[^a-zA-Z0-9]/g, "")
    .toLowerCase();

  return (
    skillIconRegistry.get(normalized) ??
    Compass
  );
}

// ============================================================
// LEARNING STAGES
// ============================================================

const stages: {
  id: SkillStage;
  title: string;
  icon: LucideIcon;
  textColor: string;
  dotColor: string;
  cardTextColor: string;
}[] = [
  {
    id: "applied",
    title: "Applied",
    icon: CheckCircle2,
    textColor: "text-[#B7F34A]",
    dotColor: "bg-[#B7F34A]",
    cardTextColor: "text-[#315A34]",
  },

  {
    id: "academic",
    title: "Studied",
    icon: BookOpen,
    textColor: "text-sky-300",
    dotColor: "bg-sky-300",
    cardTextColor: "text-[#075985]",
  },

  {
    id: "exploring",
    title: "Exploring",
    icon: Compass,
    textColor: "text-amber-300",
    dotColor: "bg-amber-300",
    cardTextColor: "text-[#92400E]",
  },
];

// ============================================================
// CURRENT LEARNING
// ============================================================

// ============================================================
// IVORY SKILL DOMAIN CARD
// ============================================================

function SkillDomainCard({
  domain,
  index,
}: {
  domain: SkillDomain;
  index: number;
}) {
  const Icon = domain.icon;

  const reduceMotion = useReducedMotion();

  return (
    <motion.article
      layout={!reduceMotion}
      initial={
        reduceMotion
          ? false
          : {
              opacity: 0,
              y: 16,
            }
      }
      animate={{
        opacity: 1,
        y: 0,
      }}
      exit={
        reduceMotion
          ? { opacity: 1 }
          : {
              opacity: 0,
              scale: 0.98,
            }
      }
      transition={{
        duration: reduceMotion ? 0 : 0.3,
        delay: reduceMotion
          ? 0
          : Math.min(index * 0.035, 0.2),
      }}
      className="
        theme-light group relative
        flex h-full flex-col overflow-hidden
        rounded-2xl

        border border-[#DCE3D9]
        bg-[#F4F5EF]
        text-[#101C17]

        shadow-[0_4px_16px_#00000008]

        transition-[border-color,box-shadow]
        duration-300

        hover:border-[#8CA18A]
        hover:shadow-[0_12px_35px_#00000020]

        motion-reduce:transition-none
      "
    >
      {/* Subtle Accent Line */}

      <div
        aria-hidden="true"
        className="
          absolute inset-x-0 top-0 h-0.5
          origin-left scale-x-0

          bg-gradient-to-r
          from-[#315A34]
          via-[#B7F34A]
          to-transparent

          transition-transform duration-500
          group-hover:scale-x-100

          motion-reduce:transition-none
        "
      />

      <div className="p-6 sm:p-7">

        {/* ================================================
            DOMAIN ICON AND SKILL COUNT
        ================================================ */}

        <div
          className="
            mb-6 flex items-start
            justify-between gap-4
          "
        >
          {/* Dark Forest Icon Container */}

          <div
            className="
              flex h-13 w-13
              items-center justify-center

              rounded-xl
              border border-[#304238]
              bg-[#1D3328]
              text-[#B7F34A]

              shadow-[0_4px_10px_#101C1710]

              transition-transform duration-300
              motion-safe:group-hover:-translate-y-1

              motion-reduce:transition-none
            "
          >
            <Icon
              size={25}
              strokeWidth={1.7}
              aria-hidden="true"
            />
          </div>

          {/* Skill Count */}

          <span
            className="
              font-mono text-xs font-medium
              text-[#52645A]
            "
          >
            {domain.skills.length} skills
          </span>
        </div>

        {/* ================================================
            DOMAIN TITLE
        ================================================ */}

        <h2
          className="
            font-display
            text-xl font-semibold
            leading-snug tracking-tight
            text-[#101C17]
            sm:text-2xl
          "
        >
          {domain.title}
        </h2>

        {/* Domain Description */}

        <p
          className="
            mt-3 text-sm leading-relaxed
            text-[#52645A]
          "
        >
          {domain.description}
        </p>

        {/* ================================================
            SKILLS BY LEARNING STAGE
        ================================================ */}

        <div className="mt-7 space-y-6">

          {stages.map((stage) => {
            const StageIcon = stage.icon;

            const skills = domain.skills.filter(
              (skill) => skill.stage === stage.id
            );

            if (!skills.length) return null;

            return (
              <div key={stage.id}>

                {/* Learning Stage Heading */}

                <div
                  className={`
                    mb-3 flex items-center gap-2
                    text-xs font-semibold
                    ${stage.cardTextColor}
                  `}
                >
                  <StageIcon
                    size={15}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />

                  {stage.title}
                </div>

                {/* ==========================================
                    DARK FOREST SKILL TAGS
                ========================================== */}

                <div className="flex flex-wrap gap-2">

                  {skills.map((skill) => (
                    <span
                      key={skill.id}
                      className="
                        rounded-lg

                        border border-[#304238]
                        bg-[#1D3328]

                        px-3 py-2
                        text-xs font-medium
                        leading-relaxed
                        text-[#F4F5EF]

                        transition-colors duration-200

                        hover:border-[#526B4B]
                        hover:bg-[#263E31]
                        hover:text-[#B7F34A]

                        motion-reduce:transition-none
                      "
                    >
                      {skill.name}
                    </span>
                  ))}

                </div>
              </div>
            );
          })}

        </div>
      </div>
    </motion.article>
  );
}

// ============================================================
// MAIN SKILLS PAGE
// ============================================================

export default function SkillsClient({
  domains: publishedDomains,

  currentLearning: publishedCurrentLearning,
}: SkillsClientProps) {

  // Convert serializable database icon identifiers into
  // frontend icon components.

  const domains: SkillDomain[] =
    publishedDomains.map((domain) => ({
      ...domain,

      icon: resolveSkillIcon(
        domain.icon
      ),
    }));

  const currentLearning =
    publishedCurrentLearning.map((item) => ({
      ...item,

      icon: resolveSkillIcon(
        item.icon
      ),
    }));


  const [search, setSearch] = useState("");

  const [activeDomain, setActiveDomain] =
    useState<string>("all");

  const [activeStage, setActiveStage] =
    useState<SkillStage | "all">("all");

  const reduceMotion = useReducedMotion();

  // ----------------------------------------------------------
  // Search and Filtering
  // ----------------------------------------------------------

  const normalizedSearch = search.trim().toLowerCase();

  const filteredDomains = domains
    .filter(
      (domain) =>
        activeDomain === "all" ||
        domain.id === activeDomain
    )
    .map((domain) => {
      const matchesDomain =
        domain.title.toLowerCase().includes(normalizedSearch) ||
        domain.shortTitle.toLowerCase().includes(normalizedSearch);

      return {
        ...domain,

        skills: domain.skills.filter((skill) => {
          const matchesStage =
            activeStage === "all" ||
            skill.stage === activeStage;

          const matchesSearch =
            !normalizedSearch ||
            matchesDomain ||
            skill.name.toLowerCase().includes(normalizedSearch);

          return matchesStage && matchesSearch;
        }),
      };
    })
    .filter((domain) => domain.skills.length > 0);

  // ----------------------------------------------------------
  // Statistics
  // ----------------------------------------------------------

  const totalSkills = new Set(
    domains.flatMap((domain) =>
      domain.skills.map(
        (skill) =>
          skill.name.trim().toLowerCase()
      )
    )
  ).size;

  const visibleSkills = filteredDomains.reduce(
    (total, domain) => total + domain.skills.length,
    0
  );

  const hasActiveFilters =
    search.trim().length > 0 ||
    activeDomain !== "all" ||
    activeStage !== "all";

  function resetFilters() {
    setSearch("");
    setActiveDomain("all");
    setActiveStage("all");
  }

  // ==========================================================
  // PAGE UI
  // ==========================================================

  return (
    <div
      className="
        theme-dark min-h-screen
        bg-[#101C17]
        text-[#F4F5EF]
      "
    >

      {/* ====================================================
          01. HERO SECTION
      ==================================================== */}

      <section
        className="
          relative isolate overflow-hidden
          border-b border-[#304238]
        "
      >
        {/* Background Glow */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute inset-0 -z-10
            bg-[radial-gradient(ellipse_at_top_right,rgba(183,243,74,0.08),transparent_55%)]
          "
        />

        {/* Technical Grid */}

        <div
          aria-hidden="true"
          className="
            subtle-grid pointer-events-none
            absolute inset-0 -z-10 opacity-30
          "
        />

        <div
          className="
            section-container mx-auto
            grid items-center gap-12
            py-16 sm:py-20

            lg:grid-cols-[1.2fr_0.8fr]
            lg:py-24
          "
        >
          {/* Hero Text */}

          <motion.div
            initial={
              reduceMotion
                ? false
                : { opacity: 0, y: 18 }
            }
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.6,
            }}
          >
            <div className="eyebrow mb-5">
              Technical Expertise
            </div>

            <h1
              className="
                font-display
                text-5xl font-semibold
                leading-[1.08]
                tracking-[-0.04em]
                text-[#F4F5EF]

                sm:text-6xl lg:text-7xl
              "
            >
              Skills &

              <span className="block text-[#B7F34A]">
                Technologies.
              </span>
            </h1>

            <p
              className="
                mt-6 max-w-2xl
                text-base leading-relaxed
                text-[#A6ADA7]
                sm:text-lg
              "
            >
              My technical foundation spans artificial intelligence,
              software engineering, data science, mathematical
              computing, and the technologies behind intelligent
              systems.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">

              <a
                href="#skill-explorer"
                className="
                  button primary
                  inline-flex items-center gap-2
                "
              >
                Explore Skills

                <ArrowRight size={17} />
              </a>

              <Link
                href="/projects"
                className="
                  button secondary
                  inline-flex items-center gap-2
                "
              >
                View Applied Projects

                <ArrowUpRight size={17} />
              </Link>

            </div>
          </motion.div>

          {/* ==================================================
              TECHNICAL PROFILE PANEL
          ================================================== */}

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
              delay: reduceMotion ? 0 : 0.12,
            }}
            className="
              overflow-hidden rounded-2xl
              border border-[#304238]
              bg-[#0C1611]
              shadow-xl
            "
          >
            {/* Terminal Header */}

            <div
              className="
                flex items-center justify-between

                border-b border-[#304238]
                bg-[#15261C]

                px-5 py-4
              "
            >
              <div className="flex gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#A6ADA7]/40" />
                <span className="h-2 w-2 rounded-full bg-[#A6ADA7]/40" />
                <span className="h-2 w-2 rounded-full bg-[#B7F34A]" />
              </div>

              <span
                className="
                  font-mono text-xs
                  text-[#A6ADA7]
                "
              >
                technical-profile.ts
              </span>
            </div>

            {/* Terminal Content */}

            <div
              className="
                overflow-x-auto
                p-6 font-mono
                text-xs leading-8
                sm:p-8 sm:text-sm
              "
            >
              <p className="text-[#A6ADA7]">
                {"// Technical profile"}
              </p>

              <p>
                <span className="text-sky-300">
                  const
                </span>

                <span className="text-[#F4F5EF]">
                  {" engineer = {"}
                </span>
              </p>

              <p className="pl-5">
                <span className="text-[#A6ADA7]">
                  name:
                </span>

                <span className="text-[#B7F34A]">
                  {' "Muhammad Ali Saagar",'}
                </span>
              </p>

              <p className="pl-5">
                <span className="text-[#A6ADA7]">
                  focus:
                </span>

                <span className="text-[#B7F34A]">
                  {' "AI & Machine Learning",'}
                </span>
              </p>

              <p className="pl-5">
                <span className="text-[#A6ADA7]">
                  background:
                </span>

                <span className="text-[#B7F34A]">
                  {' "Computer Science",'}
                </span>
              </p>

              <p className="pl-5">
                <span className="text-[#A6ADA7]">
                  exploring:
                </span>

                <span className="text-[#B7F34A]">
                  {' ["MLOps", "LLMs"],'}
                </span>
              </p>

              <p className="pl-5">
                <span className="text-[#A6ADA7]">
                  learning:
                </span>

                <span className="text-amber-300">
                  {" true"}
                </span>
              </p>

              <p className="text-[#F4F5EF]">
                {"};"}
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ====================================================
          02. TECHNICAL PROFILE SUMMARY
      ==================================================== */}

      <section className="border-b border-[#304238]">

        <div
          className="
            section-container mx-auto
            grid grid-cols-2

            divide-x divide-[#304238]
            py-8 lg:grid-cols-4
          "
        >
          {[
            {
              value: String(domains.length),
              label: "Technical Domains",
            },
            {
              value: `${totalSkills}+`,
              label: "Skills & Topics",
            },
            {
              value: "MERN",
              label: "Full-Stack Background",
            },
            {
              value: "AI / ML",
              label: "Primary Focus",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="px-4 py-5 text-center sm:px-6"
            >
              <p
                className="
                  font-display
                  text-2xl font-semibold
                  tracking-tight
                  text-[#B7F34A]
                  sm:text-3xl
                "
              >
                {stat.value}
              </p>

              <p
                className="
                  mt-2 text-xs
                  text-[#A6ADA7]
                  sm:text-sm
                "
              >
                {stat.label}
              </p>
            </div>
          ))}
        </div>

      </section>

      {/* ====================================================
          03. SKILL EXPLORER
      ==================================================== */}

      <section
        id="skill-explorer"
        className="
          section-container mx-auto
          scroll-mt-28
          py-16 sm:py-20
        "
      >
        {/* Section Heading */}

        <div className="mb-10">

          <p className="eyebrow">
            Technical Knowledge
          </p>

          <h2
            className="
              mt-3 font-display
              text-3xl font-semibold
              tracking-tight text-[#F4F5EF]
              sm:text-4xl
            "
          >
            Explore my skill set

            <span className="text-[#B7F34A]">
              .
            </span>
          </h2>

          <p
            className="
              mt-4 max-w-2xl
              leading-relaxed text-[#A6ADA7]
            "
          >
            Discover technologies I have applied in projects,
            concepts I have studied, and areas I am actively
            exploring.
          </p>

        </div>

        {/* ==================================================
            SEARCH AND FILTER PANEL
        ================================================== */}

        <div
          className="
            mb-8 rounded-2xl
            border border-[#304238]
            bg-[#15261C]
            p-5 sm:p-6
          "
        >
          <div
            className="
              flex flex-col gap-4
              lg:flex-row lg:items-center
            "
          >
            {/* Search Input */}

            <div className="relative flex-1">

              <Search
                size={19}
                className="
                  pointer-events-none absolute
                  left-4 top-1/2 -translate-y-1/2
                  text-[#A6ADA7]
                "
              />

              <input
                type="search"
                aria-label="Search skills and technologies"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search Python, PyTorch, Docker..."
                className="
                  w-full rounded-xl
                  border border-[#304238]
                  bg-[#101C17]

                  py-3.5 pl-12 pr-10

                  text-sm text-[#F4F5EF]
                  outline-none

                  transition-colors
                  placeholder:text-[#A6ADA7]/60
                  focus:border-[#B7F34A]

                  [&::-webkit-search-cancel-button]:hidden
                "
              />

              {search && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearch("")}
                  className="
                    absolute right-3 top-1/2
                    -translate-y-1/2 p-1
                    text-[#A6ADA7]
                    hover:text-[#F4F5EF]
                  "
                >
                  <X size={17} />
                </button>
              )}
            </div>

            {/* Learning Stage Filters */}

            <div
              aria-label="Filter by learning stage"
              className="
                flex flex-wrap items-center gap-1
                rounded-xl border border-[#304238]
                bg-[#101C17] p-1
              "
            >
              <button
                type="button"
                aria-pressed={activeStage === "all"}
                onClick={() => setActiveStage("all")}
                className={`
                  rounded-lg px-4 py-2.5
                  text-xs font-medium
                  transition-colors
                  ${
                    activeStage === "all"
                      ? "bg-[#B7F34A] text-[#101C17]"
                      : "text-[#A6ADA7] hover:bg-[#1D3328]"
                  }
                `}
              >
                All Skills
              </button>

              {stages.map((stage) => (
                <button
                  key={stage.id}
                  type="button"
                  aria-pressed={activeStage === stage.id}
                  onClick={() => setActiveStage(stage.id)}
                  className={`
                    rounded-lg px-4 py-2.5
                    text-xs font-medium
                    transition-colors
                    ${
                      activeStage === stage.id
                        ? "bg-[#B7F34A] text-[#101C17]"
                        : "text-[#A6ADA7] hover:bg-[#1D3328]"
                    }
                  `}
                >
                  {stage.title}
                </button>
              ))}

            </div>
          </div>

          {/* ==================================================
              DOMAIN FILTERS
          ================================================== */}

          <div
            aria-label="Filter by technical domain"
            className="
              mt-5 flex flex-wrap gap-2
              border-t border-[#304238]
              pt-5
            "
          >
            <button
              type="button"
              aria-pressed={activeDomain === "all"}
              onClick={() => setActiveDomain("all")}
              className={`
                rounded-lg border
                px-3.5 py-2

                text-xs font-medium
                transition-all
                ${
                  activeDomain === "all"
                    ? "border-[#B7F34A]/30 bg-[#B7F34A]/10 text-[#B7F34A]"
                    : "border-[#304238] text-[#A6ADA7] hover:bg-[#263E31]"
                }
              `}
            >
              All Domains
            </button>

            {domains.map((domain) => {
              const Icon = domain.icon;

              return (
                <button
                  key={domain.id}
                  type="button"
                  aria-pressed={activeDomain === domain.id}
                  onClick={() => setActiveDomain(domain.id)}
                  className={`
                    inline-flex items-center gap-2
                    rounded-lg border
                    px-3.5 py-2

                    text-xs font-medium
                    transition-all
                    ${
                      activeDomain === domain.id
                        ? "border-[#B7F34A]/30 bg-[#B7F34A]/10 text-[#B7F34A]"
                        : "border-[#304238] text-[#A6ADA7] hover:bg-[#263E31]"
                    }
                  `}
                >
                  <Icon size={14} />

                  {domain.shortTitle}
                </button>
              );
            })}
          </div>
        </div>

        {/* ==================================================
            SEARCH RESULTS AND RESET FILTERS
        ================================================== */}

        <div
          className="
            mb-6 flex flex-wrap
            items-center justify-between gap-4
          "
        >
          <p
            aria-live="polite"
            className="text-sm text-[#A6ADA7]"
          >
            Showing{" "}

            <span className="font-medium text-[#F4F5EF]">
              {visibleSkills}
            </span>

            {" "}skill entries across{" "}

            <span className="font-medium text-[#F4F5EF]">
              {filteredDomains.length}
            </span>

            {" "}domains
          </p>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="
                inline-flex items-center gap-2
                text-sm text-[#B7F34A]
                hover:underline
              "
            >
              <X size={15} />

              Reset Filters
            </button>
          )}
        </div>

        {/* ==================================================
            IVORY SKILLS CARD GRID
        ================================================== */}

        {filteredDomains.length > 0 ? (
          <div className="grid gap-5 lg:grid-cols-2">

            <AnimatePresence mode="popLayout">

              {filteredDomains.map((domain, index) => (
                <SkillDomainCard
                  key={domain.id}
                  domain={domain}
                  index={index}
                />
              ))}

            </AnimatePresence>

          </div>
        ) : (
          /* No Search Results */

          <div
            className="
              rounded-2xl
              border border-dashed border-[#304238]

              bg-[#15261C]
              px-6 py-20
              text-center
            "
          >
            <Search
              size={38}
              strokeWidth={1.4}
              className="mx-auto text-[#A6ADA7]"
            />

            <h3
              className="
                mt-5 font-display
                text-xl text-[#F4F5EF]
              "
            >
              No matching skills
            </h3>

            <p className="mt-2 text-sm text-[#A6ADA7]">
              Try another search term or adjust the filters.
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

        {/* ==================================================
            LEARNING STAGE EXPLANATION
        ================================================== */}

        <div
          className="
            mt-8 grid gap-3 rounded-xl

            border border-[#304238]
            bg-[#15261C]

            p-5 sm:grid-cols-3
          "
        >
          {[
            {
              title: "Applied",
              color: "bg-[#B7F34A]",
              description:
                "Used in projects or practical exercises.",
            },
            {
              title: "Studied",
              color: "bg-sky-300",
              description:
                "Covered through coursework or structured learning.",
            },
            {
              title: "Exploring",
              color: "bg-amber-300",
              description:
                "Current or prospective learning areas.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="flex items-start gap-3"
            >
              <span
                className={`
                  mt-1.5 h-2 w-2 shrink-0
                  rounded-full ${item.color}
                `}
              />

              <div>
                <p className="text-xs font-medium text-[#F4F5EF]">
                  {item.title}
                </p>

                <p
                  className="
                    mt-1 text-xs
                    leading-relaxed text-[#A6ADA7]
                  "
                >
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ====================================================
          04. CURRENT LEARNING
      ==================================================== */}

      <section
        className="
          border-y border-[#304238]
          bg-[#15261C]
        "
      >
        <div
          className="
            section-container mx-auto
            py-16 sm:py-20
          "
        >
          {/* Section Heading */}

          <div
            className="
              mb-10 flex flex-wrap
              items-end justify-between gap-6
            "
          >
            <div>
              <p className="eyebrow">
                Continuous Learning
              </p>

              <h2
                className="
                  mt-3 font-display
                  text-3xl font-semibold
                  tracking-tight text-[#F4F5EF]
                  sm:text-4xl
                "
              >
                What I&apos;m exploring next

                <span className="text-[#B7F34A]">
                  .
                </span>
              </h2>
            </div>

            <Link
              href="/certifications"
              className="
                inline-flex items-center gap-2
                text-sm font-medium text-[#B7F34A]
              "
            >
              View Certifications

              <ArrowRight size={17} />
            </Link>
          </div>

          {/* Current Learning Cards */}

          <div
            className="
              grid gap-5
              sm:grid-cols-2 xl:grid-cols-4
            "
          >
            {currentLearning.length === 0 && (

              <div className="
                col-span-full rounded-2xl
                border border-[#304238]
                bg-[#1D3328]
                p-8 text-center
              ">

                <Compass
                  size={30}
                  strokeWidth={1.5}
                  className="mx-auto mb-4 text-[#B7F34A]"
                />

                <h3 className="
                  font-semibold text-[#F4F5EF]
                ">
                  Current learning updates
                </h3>

                <p className="
                  mt-2 text-sm text-[#A6ADA7]
                ">
                  New learning directions will appear here
                  when published.
                </p>

              </div>

            )}

            {currentLearning.map((item, index) => {
              const Icon = item.icon;

              const isFuture =
                item.provider === "Future Learning Direction";

              return (
                <motion.article
                  key={item.id}
                  initial={
                    reduceMotion
                      ? false
                      : {
                          opacity: 0,
                          y: 20,
                        }
                  }
                  whileInView={{
                    opacity: 1,
                    y: 0,
                  }}
                  viewport={{
                    once: true,
                  }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.45,
                    delay: reduceMotion ? 0 : index * 0.08,
                  }}
                  className="
                    group flex flex-col rounded-2xl

                    border border-[#304238]
                    bg-[#1D3328]

                    p-6

                    transition-colors
                    hover:border-[#B7F34A]/30
                  "
                >
                  {/* Icon and Status */}

                  <div
                    className="
                      mb-6 flex items-center
                      justify-between
                    "
                  >
                    <div
                      className="
                        flex h-11 w-11
                        items-center justify-center

                        rounded-xl
                        bg-[#B7F34A]/10
                        text-[#B7F34A]
                      "
                    >
                      <Icon
                        size={22}
                        strokeWidth={1.7}
                      />
                    </div>

                    <span
                      className="
                        flex items-center gap-2
                        text-xs text-[#A6ADA7]
                      "
                    >
                      <span
                        className={`
                          h-1.5 w-1.5 rounded-full
                          ${
                            isFuture
                              ? "bg-amber-300"
                              : "bg-[#B7F34A] motion-safe:animate-pulse"
                          }
                        `}
                      />

                      {isFuture
                        ? "Future Direction"
                        : "In Progress"}
                    </span>
                  </div>

                  {/* Title */}

                  <h3
                    className="
                      font-display
                      text-xl font-semibold
                      leading-snug text-[#F4F5EF]
                    "
                  >
                    {item.title}
                  </h3>

                  {/* Provider */}

                  <p
                    className="
                      mt-2 text-xs font-medium
                      text-[#B7F34A]
                    "
                  >
                    {item.provider}
                  </p>

                  {/* Description */}

                  <p
                    className="
                      mt-4 text-sm leading-relaxed
                      text-[#A6ADA7]
                    "
                  >
                    {item.description}
                  </p>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ====================================================
          05. INTERDISCIPLINARY BACKGROUND
      ==================================================== */}

      <section
        className="
          section-container mx-auto
          py-16 sm:py-20
        "
      >
        <div
          className="
            relative isolate overflow-hidden
            rounded-3xl

            border border-[#304238]
            bg-[#1D3328]

            p-7 sm:p-10 lg:p-14
          "
        >
          {/* Decorative Glow */}

          <div
            aria-hidden="true"
            className="
              absolute inset-0 -z-10
              bg-[radial-gradient(ellipse_at_top_right,rgba(183,243,74,0.08),transparent_65%)]
            "
          />

          <div
            className="
              grid items-center gap-8
              lg:grid-cols-[1fr_260px]
            "
          >
            {/* Interdisciplinary Description */}

            <div>
              <p className="eyebrow">
                Interdisciplinary Background
              </p>

              <h2
                className="
                  mt-4 font-display
                  text-3xl font-semibold
                  tracking-tight text-[#F4F5EF]
                  sm:text-4xl
                "
              >
                From biology to

                <span className="text-[#B7F34A]">
                  {" "}intelligent systems.
                </span>
              </h2>

              <p
                className="
                  mt-5 max-w-2xl
                  leading-relaxed text-[#A6ADA7]
                "
              >
                My academic journey began with pre-medical education,
                where I developed foundations in biological sciences,
                cell biology, genetics and inheritance. Later, I chose
                computer science and developed an interest in data,
                mathematics and machine learning.
              </p>

              <p
                className="
                  mt-4 max-w-2xl
                  leading-relaxed text-[#A6ADA7]
                "
              >
                This combination motivates my future interest in
                bioinformatics and the application of computational
                techniques to biological problems.
              </p>

              <Link
                href="/education"
                className="
                  button secondary mt-7
                  inline-flex items-center gap-2
                "
              >
                Explore My Academic Journey

                <ArrowUpRight size={17} />
              </Link>
            </div>

            {/* Interdisciplinary Visual */}

            <div
              className="
                flex items-center justify-center
                gap-5 lg:flex-col
              "
            >
              {/* Biology Icon */}

              <div
                className="
                  flex h-24 w-24
                  items-center justify-center
                  rounded-2xl

                  border border-[#304238]
                  bg-[#101C17]
                "
              >
                <Dna
                  size={40}
                  strokeWidth={1.3}
                  className="text-[#B7F34A]"
                />
              </div>

              {/* Direction Arrow */}

              <div className="text-[#A6ADA7]">

                <ArrowRight
                  size={22}
                  className="lg:rotate-90"
                />

              </div>

              {/* Artificial Intelligence Icon */}

              <div
                className="
                  flex h-24 w-24
                  items-center justify-center
                  rounded-2xl

                  border border-[#304238]
                  bg-[#101C17]
                "
              >
                <BrainCircuit
                  size={40}
                  strokeWidth={1.3}
                  className="text-[#B7F34A]"
                />
              </div>

            </div>
          </div>
        </div>
      </section>
    </div>
  );
}