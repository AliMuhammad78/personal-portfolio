"use client";

import Link from "next/link";
import { useState } from "react";

import {
  ArrowUpRight,
  Briefcase,
  Brain,
  Store,
  Smartphone,
  ChevronDown,
  CircleCheck,
  Clock,
  Layers,
  Code,
  Handshake,
} from "lucide-react";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";

import type {
  PublicExperience,
  PublicProfessionalApproach,
  PublicExperienceStatistics,
} from "@/lib/portfolio/public-data";

import type {
  LucideIcon,
} from "lucide-react";

// ============================================================
// EXPERIENCE TYPES
// ============================================================

type ExperienceFilter = string;

interface ExperienceClientProps {
  experiences: PublicExperience[];

  professionalApproach:
    PublicProfessionalApproach[];

  statistics: PublicExperienceStatistics;

  linkedinUrl: string | null;
}

// ============================================================
// EXPERIENCE ICON REGISTRY
// ============================================================

const experienceIcons = new Map<string, LucideIcon>([
  ["briefcase", Briefcase],

  ["brain", Brain],

  ["store", Store],

  ["smartphone", Smartphone],

  ["layers", Layers],

  ["code", Code],

  ["handshake", Handshake],

  ["circlecheck", CircleCheck],

  ["clock", Clock],
]);

function resolveExperienceIcon(
  name: string
): LucideIcon {

  const normalized = name
    .replace(/[^a-zA-Z0-9]/g, "")
    .toLowerCase();

  return (
    experienceIcons.get(normalized) ??
    Briefcase
  );
}

// ============================================================
// ANIMATION CONFIGURATION
// ============================================================

const revealVariants = {
  hidden: {
    opacity: 0,
    y: 24,
  },

  visible: {
    opacity: 1,
    y: 0,
  },
};

// ============================================================
// PROFESSIONAL APPROACH
// ============================================================

export default function ExperienceClient({
  experiences: publishedExperiences,

  professionalApproach: publishedApproach,

  statistics,

  linkedinUrl,
}: ExperienceClientProps) {
  const reduceMotion = useReducedMotion();

  const [filter, setFilter] =
    useState<ExperienceFilter>("All");

  const [expandedItems, setExpandedItems] =
    useState<string[]>([]);

  // ==========================================================
  // EXPERIENCE DATA
  // ==========================================================

  const experiences = publishedExperiences.map(
    (item) => ({
      ...item,

      details: {
        role: item.role,

        category: item.category,

        icon: resolveExperienceIcon(
          item.icon
        ),

        technologies: item.technologies,

        overview: item.overview,

        responsibilities: item.responsibilities,
      },
    })
  );

  const professionalApproach =
    publishedApproach.map((item) => ({
      ...item,

      Icon: resolveExperienceIcon(
        item.icon
      ),
    }));

  const deliveredCount =
    statistics.delivered;

  const inProgressCount =
    statistics.inProgress;

  const filteredExperiences =
    experiences.filter(
      (item) =>
        filter === "All" ||
        item.status === filter
    );

  const availableStatuses = Array.from(
    new Set(
      experiences.map(
        (item) => item.status
      )
    )
  ).filter(
    (status) => status !== "All"
  );

  const filters: {
    label: ExperienceFilter;

    count: number;
  }[] = [
    {
      label: "All",

      count: experiences.length,
    },

    ...availableStatuses.map(
      (status) => ({
        label: status,

        count: experiences.filter(
          (item) => item.status === status
        ).length,
      })
    ),
  ];

  // ==========================================================
  // EXPAND / COLLAPSE EXPERIENCE
  // ==========================================================

  function toggleExperience(name: string) {
    setExpandedItems((previous) =>
      previous.includes(name)
        ? previous.filter((item) => item !== name)
        : [...previous, name],
    );
  }

  // ==========================================================
  // PAGE UI
  // ==========================================================

  return (
    <div className="relative isolate overflow-hidden">

      {/* ======================================================
          01. HERO SECTION - DARK
      ====================================================== */}

      <section className="theme-dark relative isolate overflow-hidden">

        {/* Background grid */}

        <div
          aria-hidden="true"
          className="subtle-grid pointer-events-none absolute inset-0 -z-20 opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent)]"
        />

        {/* Ambient background glow */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 -top-40 -z-10 size-[550px] rounded-full bg-[#B7F34A]/[0.035] blur-[130px]"
        />

        <div className="section-container py-20 sm:py-24 lg:py-28">

          <div className="grid items-center gap-12 lg:grid-cols-[1.25fr_0.75fr] lg:gap-20">

            {/* Professional introduction */}

            <motion.div
              variants={revealVariants}
              initial={reduceMotion ? false : "hidden"}
              animate="visible"
              transition={{
                duration: reduceMotion ? 0 : 0.65,
                ease: "easeOut",
              }}
            >

              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-medium text-accent-ink">

                <Briefcase
                  size={14}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />

                Professional Experience

              </div>

              <h1 className="text-[clamp(3rem,6vw,5.8rem)] font-bold leading-[1.04] tracking-[-0.065em] text-ink">

                Building beyond

                <span className="mt-1 block text-accent-ink">

                  the classroom.

                </span>

              </h1>

              <p className="mt-6 max-w-[620px] text-[15px] leading-[1.9] text-ink-muted sm:text-base">

                Applying technical knowledge to real client
                requirements, developing practical software
                solutions, and continuously building professional
                experience in artificial intelligence and
                engineering.

              </p>

              <div className="mt-8 flex flex-wrap gap-3">

                <a
                  href="#professional-work"
                  className="button primary"
                >

                  Explore Experience

                  <ArrowUpRight
                    size={17}
                    aria-hidden="true"
                  />

                </a>

                <Link
                  href="/projects"
                  className="button secondary"
                >

                  View Projects

                </Link>

              </div>

            </motion.div>

            {/* ================================================
                EXPERIENCE SUMMARY
            ================================================ */}

            <motion.div
              initial={
                reduceMotion
                  ? false
                  : {
                      opacity: 0,
                      y: 25,
                      scale: 0.98,
                    }
              }
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
              }}
              transition={{
                duration: reduceMotion ? 0 : 0.55,
                delay: reduceMotion ? 0 : 0.15,
              }}
              className="relative overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-[#1D3328] to-[#15261C] p-6 shadow-xl shadow-black/15 sm:p-8"
            >

              <div
                aria-hidden="true"
                className="absolute -right-16 -top-16 size-40 rounded-full bg-[#B7F34A]/5 blur-[50px]"
              />

              <div className="relative mb-7 flex items-center gap-3">

                <div className="grid size-11 place-items-center rounded-xl border border-line bg-page text-accent-ink">

                  <Briefcase
                    size={20}
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />

                </div>

                <div>

                  <h2 className="text-lg font-semibold text-ink">

                    Experience Snapshot

                  </h2>

                  <p className="mt-1 text-xs text-ink-muted">

                    Professional and client work

                  </p>

                </div>

              </div>

              <div className="grid grid-cols-2 gap-3">

                {/* Delivered applications */}

                <div className="rounded-xl border border-line bg-[#101C17]/65 p-5">

                  <CircleCheck
                    size={18}
                    strokeWidth={1.7}
                    aria-hidden="true"
                    className="mb-4 text-accent-ink"
                  />

                  <motion.div
                    initial={
                      reduceMotion
                        ? false
                        : { opacity: 0 }
                    }
                    animate={{ opacity: 1 }}
                    transition={{
                      delay: reduceMotion ? 0 : 0.3,
                    }}
                    className="font-display text-4xl font-bold leading-none text-ink tabular-nums"
                  >

                    {String(deliveredCount).padStart(2, "0")}

                  </motion.div>

                  <p className="mt-3 text-xs leading-relaxed text-ink-muted">

                    Delivered applications

                  </p>

                </div>

                {/* Ongoing experience */}

                <div className="rounded-xl border border-line bg-[#101C17]/65 p-5">

                  <Clock
                    size={18}
                    strokeWidth={1.7}
                    aria-hidden="true"
                    className="mb-4 text-[#F5C66B]"
                  />

                  <motion.div
                    initial={
                      reduceMotion
                        ? false
                        : { opacity: 0 }
                    }
                    animate={{ opacity: 1 }}
                    transition={{
                      delay: reduceMotion ? 0 : 0.4,
                    }}
                    className="font-display text-4xl font-bold leading-none text-ink tabular-nums"
                  >

                    {String(inProgressCount).padStart(2, "0")}

                  </motion.div>

                  <p className="mt-3 text-xs leading-relaxed text-ink-muted">

                    Ongoing experiences

                  </p>

                </div>

              </div>

              <div className="mt-5 flex items-start gap-3 rounded-xl border border-line bg-[#263E31]/40 p-4">

                <Layers
                  size={17}
                  strokeWidth={1.7}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-accent-ink"
                />

                <p className="text-xs leading-relaxed text-ink-muted">

                  Experience spanning mobile development,
                  business management applications, and
                  agentic artificial intelligence.

                </p>

              </div>

            </motion.div>

          </div>

        </div>

      </section>

      {/* ======================================================
          02. EXPERIENCE & CONTRIBUTIONS - IVORY BACKGROUND
      ====================================================== */}

      <section
        id="professional-work"
        className="theme-light scroll-mt-28"
      >

        <div className="section-container section-padding">

          {/* Section heading */}

          <div className="mb-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">

            <div>

              <div className="eyebrow mb-3">

                <span className="dot" />

                Professional Work

              </div>

              <h2 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">

                Experience & Contributions

              </h2>

              <p className="mt-3 max-w-xl text-sm text-ink-muted">

                Selected professional experiences, completed
                client work and ongoing industry learning.

              </p>

            </div>

            {/* Dark filter controls on ivory background */}

            <div
              aria-label="Filter professional experience"
              className="theme-dark flex flex-wrap items-center gap-1 self-start rounded-xl border border-line p-1.5 lg:self-auto"
            >

              {filters.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  aria-pressed={filter === item.label}
                  onClick={() => setFilter(item.label)}
                  className={`
                    relative isolate flex items-center
                    gap-2 rounded-lg px-3.5 py-2.5
                    text-xs font-medium transition-colors

                    ${
                      filter === item.label
                        ? "text-accent-ink"
                        : "text-ink-muted hover:text-ink"
                    }
                  `}
                >

                  {filter === item.label && (
                    <motion.span
                      layoutId="experience-filter"
                      className="absolute inset-0 -z-10 rounded-lg border border-[#B7F34A]/15 bg-surface-hover"
                      transition={{
                        duration: reduceMotion ? 0 : 0.25,
                      }}
                    />
                  )}

                  {item.label}

                  <span className="rounded-md bg-[#101C17]/60 px-1.5 py-0.5 text-[10px]">

                    {item.count}

                  </span>

                </button>
              ))}

            </div>

          </div>

          {/* Filter result count */}

          <div
            aria-live="polite"
            className="mb-5 font-mono text-xs text-ink-muted"
          >

            Showing {filteredExperiences.length} of{" "}
            {experiences.length} experiences

          </div>

          {/* ==================================================
              ANIMATED DARK EXPERIENCE CARDS
          ================================================== */}

          <motion.div
            layout={!reduceMotion}
            className="space-y-5"
          >

            <AnimatePresence initial={false}>

              {filteredExperiences.map((experience) => {
                const Icon = experience.details.icon;

                const delivered =
                  experience.status === "Delivered";

                const expanded = expandedItems.includes(
                  experience.id,
                );

                const detailsId =
                  `experience-${experience.id}`;

                return (
                  <motion.article
                    key={experience.id}
                    layout={!reduceMotion}
                    initial={
                      reduceMotion
                        ? false
                        : {
                            opacity: 0,
                            y: 12,
                          }
                    }
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    exit={{
                      opacity: 0,
                      y: reduceMotion ? 0 : -8,
                    }}
                    transition={{
                      duration: reduceMotion ? 0 : 0.28,
                    }}
                    className="theme-dark group relative isolate overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-[#1D3328] to-[#192C22] shadow-lg shadow-black/5 transition-colors duration-300 hover:border-[#B7F34A]/30"
                  >

                    {/* Card accent line */}

                    <div
                      aria-hidden="true"
                      className={`
                        absolute inset-y-0 left-0 w-[3px]

                        ${
                          delivered
                            ? "bg-[#B7F34A]"
                            : "bg-[#F5C66B]"
                        }
                      `}
                    />

                    <div className="p-6 sm:p-8">

                      {/* Main card layout */}

                      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">

                        {/* Company icon */}

                        <div className="grid size-16 shrink-0 place-items-center rounded-2xl border border-line bg-page text-accent-ink transition-all duration-300 group-hover:border-[#B7F34A]/35 motion-reduce:transition-none">

                          <Icon
                            size={28}
                            strokeWidth={1.6}
                            aria-hidden="true"
                          />

                        </div>

                        {/* Main information */}

                        <div className="min-w-0 flex-1">

                          <div className="mb-3 flex flex-wrap items-center gap-2">

                            <span className="rounded-md border border-line bg-[#101C17]/50 px-2.5 py-1 text-[11px] text-ink-muted">

                              {experience.details.category}

                            </span>

                            <span
                              className={`
                                inline-flex items-center gap-1.5
                                rounded-md px-2.5 py-1
                                text-[11px] font-medium

                                ${
                                  delivered
                                    ? "bg-[#B7F34A]/10 text-[#B7F34A]"
                                    : "bg-[#F5C66B]/10 text-[#F5C66B]"
                                }
                              `}
                            >

                              {delivered ? (
                                <CircleCheck
                                  size={12}
                                  aria-hidden="true"
                                />
                              ) : (
                                <Clock
                                  size={12}
                                  aria-hidden="true"
                                />
                              )}

                              {experience.status}

                            </span>

                          </div>

                          <h3 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">

                            {experience.name}

                          </h3>

                          <p className="mt-2 text-sm font-medium text-accent-ink">

                            {experience.details.role}

                          </p>

                          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-ink-muted">

                            {experience.details.overview}

                          </p>

                          {/* Additional professional information */}

                          {(experience.organization ||
                            experience.location ||
                            experience.startDate ||
                            experience.endDate) && (

                            <div className="
                              mt-4 flex flex-wrap
                              items-center gap-x-4
                              gap-y-2 text-xs
                              text-ink-muted
                            ">

                              {experience.organization &&
                                experience.organization !== experience.name && (

                                  <span>
                                    {experience.organization}
                                  </span>

                              )}

                              {experience.location && (

                                <span>
                                  {experience.location}
                                </span>

                              )}

                              {experience.startDate && (

                                <span>
                                  {experience.startDate}

                                  {experience.endDate
                                    ? ` – ${experience.endDate}`
                                    : ""}
                                </span>

                              )}

                            </div>

                          )}

                          {/* Technology tags */}

                          <div className="mt-5 flex flex-wrap gap-2">

                            {experience.details.technologies.map(
                              (technology) => (
                                <span
                                  key={technology}
                                  className="tag"
                                >

                                  {technology}

                                </span>
                              ),
                            )}

                          </div>

                        </div>

                      </div>

                      {/* Card action */}

                      <div className="mt-6 flex items-center justify-end border-t border-line pt-5">

                        <button
                          type="button"
                          aria-expanded={expanded}
                          aria-controls={
                            expanded ? detailsId : undefined
                          }
                          onClick={() =>
                            toggleExperience(experience.id)
                          }
                          className="group/button inline-flex items-center gap-2 rounded-lg border border-line bg-[#101C17]/50 px-4 py-2.5 text-xs font-semibold text-ink transition-all duration-300 hover:border-[#B7F34A]/30 hover:text-accent-ink"
                        >

                          {expanded
                            ? "Hide Details"
                            : "View Experience Details"}

                          <motion.span
                            animate={{
                              rotate: expanded ? 180 : 0,
                            }}
                            transition={{
                              duration: reduceMotion ? 0 : 0.2,
                            }}
                          >

                            <ChevronDown
                              size={15}
                              aria-hidden="true"
                            />

                          </motion.span>

                        </button>

                      </div>

                    </div>

                    {/* ========================================
                        EXPANDABLE EXPERIENCE DETAILS
                    ======================================== */}

                    <AnimatePresence initial={false}>

                      {expanded && (
                        <motion.div
                          id={detailsId}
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
                            duration: reduceMotion ? 0 : 0.3,
                            ease: "easeInOut",
                          }}
                          className="overflow-hidden"
                        >

                          <div className="border-t border-line bg-[#101C17]/40 p-6 sm:p-8">

                            <h4 className="mb-5 flex items-center gap-2 text-base font-semibold text-ink">

                              <Code
                                size={18}
                                strokeWidth={1.7}
                                aria-hidden="true"
                                className="text-accent-ink"
                              />

                              {delivered
                                ? "Scope & Responsibilities"
                                : "Learning & Responsibilities"}

                            </h4>

                            <div className="grid gap-3 md:grid-cols-2">

                              {experience.details.responsibilities.map(
                                (responsibility, index) => (
                                  <motion.div
                                    key={responsibility}
                                    initial={
                                      reduceMotion
                                        ? false
                                        : {
                                            opacity: 0,
                                            x: -8,
                                          }
                                    }
                                    animate={{
                                      opacity: 1,
                                      x: 0,
                                    }}
                                    transition={{
                                      duration: reduceMotion
                                        ? 0
                                        : 0.2,

                                      delay: reduceMotion
                                        ? 0
                                        : index * 0.05,
                                    }}
                                    className="flex items-start gap-3 rounded-xl border border-line bg-[#1D3328]/50 p-4"
                                  >

                                    {delivered ? (
                                      <CircleCheck
                                        size={16}
                                        aria-hidden="true"
                                        className="mt-0.5 shrink-0 text-accent-ink"
                                      />
                                    ) : (
                                      <span
                                        aria-hidden="true"
                                        className="mt-2 size-1.5 shrink-0 rounded-full bg-[#F5C66B]"
                                      />
                                    )}

                                    <p className="text-[13px] leading-relaxed text-ink-secondary">

                                      {responsibility}

                                    </p>

                                  </motion.div>
                                ),
                              )}

                            </div>

                            {/* Published achievements */}

                            {!!experience.achievements.length && (

                              <div className="
                                mt-6 border-t
                                border-line pt-6
                              ">

                                <h4 className="
                                  mb-4 text-base
                                  font-semibold text-ink
                                ">
                                  Key Achievements
                                </h4>

                                <div className="space-y-3">

                                  {experience.achievements.map(
                                    (achievement, index) => (

                                      <div
                                        key={`${achievement}-${index}`}
                                        className="
                                          flex items-start gap-3
                                          rounded-xl border border-line
                                          bg-[#1D3328]/50 p-4
                                        "
                                      >

                                        <CircleCheck
                                          size={17}
                                          className="
                                            mt-0.5 shrink-0
                                            text-accent-ink
                                          "
                                        />

                                        <p className="
                                          text-sm leading-relaxed
                                          text-ink-secondary
                                        ">
                                          {achievement}
                                        </p>

                                      </div>

                                    )
                                  )}

                                </div>

                              </div>

                            )}

                            {/* Public professional website */}

                            {experience.website && (

                              <a
                                href={experience.website}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="
                                  button secondary
                                  mt-6 inline-flex
                                  items-center gap-2
                                "
                              >
                                Visit Website

                                <ArrowUpRight size={16} />

                              </a>

                            )}

                            {/* Client privacy note */}

                            {delivered && (
                              <p className="mt-5 text-xs leading-relaxed text-ink-muted">

                                Client source code and confidential
                                business information are not
                                publicly shared.

                              </p>
                            )}

                          </div>

                        </motion.div>
                      )}

                    </AnimatePresence>

                  </motion.article>
                );
              })}

            </AnimatePresence>

          </motion.div>

          {/* Empty filter result */}

          {!filteredExperiences.length && (
            <div className="rounded-2xl border border-dashed border-line bg-surface-muted p-12 text-center">

              <Briefcase
                size={30}
                strokeWidth={1.5}
                className="mx-auto text-accent-ink"
              />

              <h3 className="mt-4 text-lg font-semibold text-ink">

                No matching experiences

              </h3>

              <button
                type="button"
                onClick={() => setFilter("All")}
                className="button secondary mt-5"
              >

                Show All Experiences

              </button>

            </div>
          )}

        </div>

      </section>

      {/* ======================================================
          03. PROFESSIONAL DEVELOPMENT - DARK
      ====================================================== */}

      <section className="theme-dark">

        <div className="section-container py-16 lg:py-24">

          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">

            <motion.div
              variants={revealVariants}
              initial={reduceMotion ? false : "hidden"}
              whileInView="visible"
              viewport={{
                once: true,
                amount: 0.2,
              }}
              transition={{
                duration: reduceMotion ? 0 : 0.5,
              }}
            >

              <div className="eyebrow mb-4">

                My Approach

              </div>

              <h2 className="text-3xl font-bold leading-tight text-ink sm:text-4xl">

                Learning through

                <span className="block text-accent-ink">

                  real applications.

                </span>

              </h2>

              <p className="mt-5 text-sm leading-relaxed text-ink-muted">

                My experience with client applications and
                university projects has helped me connect
                technical foundations with practical
                requirements and software development.

              </p>

            </motion.div>

            <div className="grid gap-4 sm:grid-cols-2">

              {professionalApproach.map((item, index) => {
                const Icon = item.Icon;

                return (
                  <motion.div
                    key={item.id}
                    initial={
                      reduceMotion
                        ? false
                        : {
                            opacity: 0,
                            y: 15,
                          }
                    }
                    whileInView={{
                      opacity: 1,
                      y: 0,
                    }}
                    viewport={{
                      once: true,
                      amount: 0.2,
                    }}
                    transition={{
                      duration: reduceMotion ? 0 : 0.4,
                      delay: reduceMotion ? 0 : index * 0.08,
                    }}
                    className="interactive-card panel"
                  >

                    <div className="mb-5 grid size-11 place-items-center rounded-xl border border-line bg-page text-accent-ink">

                      <Icon
                        size={21}
                        strokeWidth={1.7}
                        aria-hidden="true"
                      />

                    </div>

                    <h3 className="mb-3 text-lg font-semibold text-ink">

                      {item.title}

                    </h3>

                    <p className="text-sm leading-relaxed text-ink-muted">

                      {item.description}

                    </p>

                  </motion.div>
                );
              })}

            </div>

          </div>

        </div>

      </section>

      {/* ======================================================
          04. PROFESSIONAL PROFILE LINK - DARK
      ====================================================== */}

      {linkedinUrl && (
      <section className="theme-dark">

        <div className="section-container pb-16 lg:pb-24">

          <div className="flex flex-col items-start justify-between gap-5 rounded-2xl border border-line bg-surface p-7 sm:flex-row sm:items-center sm:p-9">

            <div>

              <h2 className="text-2xl font-bold text-ink">

                Connect professionally.

              </h2>

              <p className="mt-2 text-sm text-ink-muted">

                Follow my engineering journey and professional
                updates on LinkedIn.

              </p>

            </div>

            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="button primary shrink-0"
            >

              View LinkedIn

              <ArrowUpRight
                size={17}
                aria-hidden="true"
              />

            </a>

          </div>

        </div>

      </section>
      )}

    </div>
  );
}