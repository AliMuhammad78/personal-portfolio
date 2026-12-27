"use client";

import { useState } from "react";
import Link from "next/link";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";

import {
  GraduationCap,
  BookOpen,
  CalendarDays,
  Award,
  TrendingUp,
  ArrowUpRight,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Code2,
  Sigma,
  Dna,
  BrainCircuit,
  Layers3,
  CheckCircle2,
  Clock3,
} from "lucide-react";

import type {
  PublicEducation,
  PublicEducationStatistics,
} from "@/lib/portfolio/public-data";

import type {
  LucideIcon,
} from "lucide-react";

interface EducationClientProps {
  education: PublicEducation;

  statistics: PublicEducationStatistics;
}

// ============================================================
// SEMESTER COURSEWORK
// ============================================================

// ============================================================
// ACADEMIC FOUNDATION ICON REGISTRY
// ============================================================

const educationIcons = new Map<string, LucideIcon>([
  ["sigma", Sigma],

  ["code2", Code2],

  ["braincircuit", BrainCircuit],

  ["dna", Dna],

  ["bookopen", BookOpen],

  ["graduationcap", GraduationCap],

  ["layers3", Layers3],

  ["award", Award],
]);

function resolveEducationIcon(
  name: string
): LucideIcon {

  const normalized = name
    .replace(/[^a-zA-Z0-9]/g, "")
    .toLowerCase();

  return (
    educationIcons.get(normalized) ??
    BookOpen
  );
}

// ============================================================
// MAIN EDUCATION CLIENT
// ============================================================

export default function EducationClient({
  education,
  statistics,
}: EducationClientProps) {

  const reduceMotion = useReducedMotion();

  const semesters = education.semesters;

  const foundations =
    education.foundations.map((foundation) => ({
      ...foundation,

      icon: resolveEducationIcon(
        foundation.icon
      ),
    }));

  const {
    firstGpa,
    latestGpa,
    highestGpa,
    gpaImprovement,
  } = statistics;

  // Select the most recent graded semester initially.

  const [requestedSemester, setActiveSemester] =
    useState(() =>
      semesters.reduce(
        (latestIndex, semester, index) =>
          semester.gpa !== null
            ? index
            : latestIndex,
        0
      )
    );

  const activeSemester = Math.min(
    requestedSemester,
    Math.max(0, semesters.length - 1)
  );

  const selectedSemester =
    semesters[activeSemester];

  // ----------------------------------------------------------
  // Academic Statistics
  // ----------------------------------------------------------

  const academicStats = [
    {
      label: "Cumulative GPA",
      value: education.cgpa?.toFixed(2) ?? "—",
      suffix: "/ 4.00",
      icon: GraduationCap,
    },
    {
      label: "Completed Credits",
      value: education.completedCredits !== null
        ? String(education.completedCredits)
        : "—",
      suffix: "",
      icon: BookOpen,
    },
    {
      label: "Highest Semester GPA",
      value: highestGpa?.toFixed(2) ?? "—",
      suffix: "/ 4.00",
      icon: Award,
    },
    {
      label: "GPA Improvement",
      value:
        gpaImprovement === null
          ? "—"
          : `${gpaImprovement >= 0 ? "+" : ""}${gpaImprovement.toFixed(2)}`,
      suffix: "",
      icon: TrendingUp,
    },
  ];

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
          01. HERO SECTION — DARK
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
            lg:grid-cols-[1.1fr_0.9fr]
            lg:py-24
          "
        >
          {/* Hero Text */}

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
              Academic Journey
            </p>

            <h1
              className="
                font-display
                text-5xl font-semibold
                leading-[1.08] tracking-[-0.04em]
                text-[#F4F5EF]
                sm:text-6xl lg:text-7xl
              "
            >
              Education &

              <span className="block text-[#B7F34A]">
                Foundations.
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
              From pre-medical studies to computer science, my
              academic journey reflects a growing interest in
              mathematics, computational thinking, artificial
              intelligence and scientific problem-solving.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">

              <a
                href="#academic-performance"
                className="
                  button primary
                  inline-flex items-center gap-2
                "
              >
                Academic Performance

                <ArrowRight size={17} />
              </a>

              <Link
                href="/certifications"
                className="
                  button secondary
                  inline-flex items-center gap-2
                "
              >
                Professional Learning

                <ArrowUpRight size={17} />
              </Link>

            </div>
          </motion.div>

          {/* ==================================================
              UNIVERSITY CARD
          ================================================== */}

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
            className="
              relative overflow-hidden rounded-3xl
              border border-[#304238]
              bg-[#1D3328]
              p-7 sm:p-9
            "
          >
            {/* Decorative Background Icon */}

            <div
              aria-hidden="true"
              className="
                pointer-events-none absolute
                -right-8 -top-8
                text-[#B7F34A]/5
              "
            >
              <GraduationCap
                size={190}
                strokeWidth={1}
              />
            </div>

            <div className="relative">

              {/* University Icon and Status */}

              <div className="flex items-start justify-between gap-4">

                <div
                  className="
                    flex h-14 w-14
                    items-center justify-center
                    rounded-2xl
                    border border-[#B7F34A]/20
                    bg-[#B7F34A]/10
                    text-[#B7F34A]
                  "
                >
                  <GraduationCap
                    size={28}
                    strokeWidth={1.6}
                  />
                </div>

                <span
                  className="
                    inline-flex items-center gap-2
                    rounded-full
                    border border-[#B7F34A]/20
                    bg-[#B7F34A]/8
                    px-3 py-1.5
                    text-xs text-[#B7F34A]
                  "
                >
                  <span
                    className="
                      h-1.5 w-1.5 rounded-full
                      bg-[#B7F34A]
                      motion-safe:animate-pulse
                    "
                  />

                  {statistics.currentSemester !== null
                    ? `Semester ${statistics.currentSemester}`
                    : "Academic Journey"}
                </span>

              </div>

              {/* Degree */}

              <h2
                className="
                  mt-7 font-display
                  text-3xl font-semibold
                  leading-tight text-[#F4F5EF]
                "
              >
                {education.degree}
              </h2>

              <p className="mt-3 text-base text-[#A6ADA7]">
                {education.university}
              </p>

              <div
                className="
                  mt-4 flex items-center gap-2
                  text-sm text-[#A6ADA7]
                "
              >
                <CalendarDays size={16} />

                {education.session}
              </div>

              {/* CGPA */}

              <div className="mt-8 border-t border-[#304238] pt-7">

                <p
                  className="
                    text-xs font-medium
                    uppercase tracking-widest
                    text-[#A6ADA7]
                  "
                >
                  Cumulative Grade Point Average
                </p>

                <div className="mt-3 flex items-baseline gap-3">

                  <span
                    className="
                      font-display
                      text-6xl font-semibold
                      tracking-tight
                      text-[#B7F34A]
                    "
                  >
                    {education.cgpa?.toFixed(2) ?? "—"}
                  </span>

                  <span className="text-xl text-[#A6ADA7]">
                    / 4.00
                  </span>

                </div>

                {/* CGPA Progress Bar */}

                <div
                  role="progressbar"
                  aria-label="Cumulative grade point average"
                  aria-valuemin={0}
                  aria-valuemax={4}
                  aria-valuenow={education.cgpa ?? undefined}
                  className="
                    mt-5 h-2 overflow-hidden
                    rounded-full bg-[#101C17]
                  "
                >
                  <motion.div
                    initial={
                      reduceMotion
                        ? false
                        : { width: 0 }
                    }
                    animate={{
                      width: `${Math.min(
                        ((education.cgpa ?? 0) / 4) * 100,
                        100
                      )}%`,
                    }}
                    transition={{
                      duration: reduceMotion ? 0 : 1,
                      delay: reduceMotion ? 0 : 0.25,
                    }}
                    className="
                      h-full rounded-full
                      bg-[#B7F34A]
                    "
                  />
                </div>

                <p className="mt-4 text-xs text-[#A6ADA7]">
                  Based on the available academic transcript.
                </p>

              </div>
            </div>
          </motion.article>
        </div>
      </section>

      {/* ====================================================
          02. ACADEMIC PERFORMANCE — IVORY BACKGROUND
      ==================================================== */}

      <section
        id="academic-performance"
        className="
          theme-light
          scroll-mt-28
          bg-[#F4F5EF]
          text-[#101C17]
        "
      >
        <div
          className="
            section-container mx-auto
            py-16 sm:py-20
          "
        >
          {/* Section Heading */}

          <div className="mb-8">

            <p
              className="
                eyebrow
                text-[#315A34]
              "
            >
              Academic Performance
            </p>

            <h2
              className="
                mt-3 font-display
                text-3xl font-semibold
                tracking-tight
                text-[#101C17]
                sm:text-4xl
              "
            >
              Progress through semesters

              <span className="text-[#315A34]">
                .
              </span>
            </h2>

          </div>

          {/* ==================================================
              ACADEMIC STATISTIC CARDS — DARK
          ================================================== */}

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">

            {academicStats.map((stat, index) => {
              const Icon = stat.icon;

              return (
                <motion.article
                  key={stat.label}
                  initial={
                    reduceMotion
                      ? false
                      : { opacity: 0, y: 15 }
                  }
                  whileInView={{
                    opacity: 1,
                    y: 0,
                  }}
                  viewport={{ once: true }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.4,
                    delay: reduceMotion ? 0 : index * 0.08,
                  }}
                  className="
                    theme-dark group rounded-2xl
                    border border-[#304238]
                    bg-[#1D3328]
                    p-5 sm:p-6
                    transition-colors
                    hover:border-[#B7F34A]/30
                  "
                >
                  <Icon
                    size={23}
                    strokeWidth={1.6}
                    className="mb-5 text-[#B7F34A]"
                  />

                  <div className="flex flex-wrap items-baseline gap-1.5">

                    <span
                      className="
                        font-display
                        text-3xl font-semibold
                        tracking-tight text-[#F4F5EF]
                        sm:text-4xl
                      "
                    >
                      {stat.value}
                    </span>

                    {stat.suffix && (
                      <span className="text-xs text-[#A6ADA7]">
                        {stat.suffix}
                      </span>
                    )}

                  </div>

                  <p
                    className="
                      mt-3 text-xs
                      text-[#A6ADA7]
                      sm:text-sm
                    "
                  >
                    {stat.label}
                  </p>

                </motion.article>
              );
            })}
          </div>

          {/* ==================================================
              INTERACTIVE GPA CHART AND SEMESTER DETAILS
          ================================================== */}

          {selectedSemester ? (
          <div
            className="
              mt-8 grid items-start gap-6
              xl:grid-cols-[1.2fr_0.8fr]
            "
          >
            {/* ================================================
                GPA CHART — DARK CARD
            ================================================ */}

            <article
              className="
                theme-dark rounded-2xl
                border border-[#304238]
                bg-[#1D3328]
                p-4 sm:p-7
              "
            >
              {/* Chart Heading */}

              <div
                className="
                  flex flex-wrap items-start
                  justify-between gap-3
                "
              >
                <div>

                  <h3
                    className="
                      font-display text-xl
                      font-semibold text-[#F4F5EF]
                    "
                  >
                    Semester GPA
                  </h3>

                  <p className="mt-2 text-xs text-[#A6ADA7]">
                    Select a semester to explore its coursework.
                  </p>

                </div>

                <span
                  className="
                    rounded-lg border border-[#304238]
                    bg-[#101C17]
                    px-3 py-1.5
                    font-mono text-xs text-[#A6ADA7]
                  "
                >
                  Scale: 0–4.00
                </span>

              </div>

              {/* ==============================================
                  GPA CHART
              ============================================== */}

              <div className="mt-10 flex gap-3 sm:gap-5">

                {/* Y Axis */}

                <div
                  aria-hidden="true"
                  className="
                    mt-8 flex h-44 shrink-0
                    flex-col justify-between
                    text-[10px] text-[#A6ADA7]
                    sm:h-60 sm:text-xs
                  "
                >
                  <span>4.0</span>
                  <span>3.0</span>
                  <span>2.0</span>
                  <span>1.0</span>
                  <span>0.0</span>
                </div>

                <div className="relative flex-1">

                  {/* Chart Grid Lines */}

                  <div
                    aria-hidden="true"
                    className="
                      pointer-events-none absolute
                      inset-x-0 top-8 flex h-44
                      flex-col justify-between
                      sm:h-60
                    "
                  >
                    {[0, 1, 2, 3, 4].map((line) => (
                      <div
                        key={line}
                        className="h-px w-full bg-[#304238]"
                      />
                    ))}
                  </div>

                  {/* Semester Bars */}

                  <div
                    style={{
                      gridTemplateColumns:
                        `repeat(${Math.max(1, semesters.length)}, minmax(0, 1fr))`,
                    }}
                    className="
                      relative grid
                      gap-1.5 sm:gap-4
                    "
                  >
                    {semesters.map((semester, index) => {
                      const isSelected =
                        activeSemester === index;

                      const isPending =
                        semester.gpa === null;

                      return (
                        <button
                          key={semester.semester}
                          type="button"
                          aria-pressed={isSelected}
                          aria-label={`Semester ${semester.semester}, ${
                            isPending
                              ? "GPA pending"
                              : `GPA ${semester.gpa!.toFixed(2)}`
                          }`}
                          onClick={() =>
                            setActiveSemester(index)
                          }
                          className="
                            group min-w-0 rounded-lg
                            outline-none
                            focus-visible:ring-2
                            focus-visible:ring-[#B7F34A]
                          "
                        >
                          {/* GPA Value */}

                          <div
                            className={`
                              flex h-8 items-center
                              justify-center
                              font-mono text-[10px]
                              font-medium sm:text-sm

                              ${
                                isSelected
                                  ? "text-[#B7F34A]"
                                  : "text-[#A6ADA7]"
                              }
                            `}
                          >
                            {isPending
                              ? "—"
                              : semester.gpa!.toFixed(2)}
                          </div>

                          {/* Bar Container */}

                          <div
                            className="
                              relative mx-auto flex
                              h-44 w-full max-w-14
                              items-end rounded-t-md
                              sm:h-60
                            "
                          >
                            {isPending ? (
                              <div
                                className={`
                                  flex h-full w-full
                                  items-center justify-center
                                  rounded-t-md border border-dashed
                                  transition-colors

                                  ${
                                    isSelected
                                      ? "border-[#B7F34A]/60 bg-[#B7F34A]/5"
                                      : "border-[#A6ADA7]/25 bg-[#101C17]/20"
                                  }
                                `}
                              >
                                <Clock3
                                  size={17}
                                  className="text-[#A6ADA7]"
                                />
                              </div>
                            ) : (
                              <motion.div
                                initial={
                                  reduceMotion
                                    ? false
                                    : { height: 0 }
                                }
                                whileInView={{
                                  height: `${(semester.gpa! / 4) * 100}%`,
                                }}
                                viewport={{ once: true }}
                                transition={{
                                  duration: reduceMotion ? 0 : 0.8,
                                  delay: reduceMotion ? 0 : index * 0.08,
                                  ease: "easeOut",
                                }}
                                className={`
                                  w-full rounded-t-md
                                  transition-colors duration-300

                                  ${
                                    isSelected
                                      ? "bg-[#B7F34A]"
                                      : "bg-[#B7F34A]/30 group-hover:bg-[#B7F34A]/60"
                                  }
                                `}
                              />
                            )}
                          </div>

                          {/* Semester Label */}

                          <div
                            className={`
                              mt-3 rounded-md px-1 py-2
                              text-center text-[10px]
                              font-medium transition-colors
                              sm:text-xs

                              ${
                                isSelected
                                  ? "bg-[#B7F34A]/10 text-[#B7F34A]"
                                  : "text-[#A6ADA7]"
                              }
                            `}
                          >
                            <span className="hidden sm:inline">
                              Sem{" "}
                            </span>

                            {semester.semester}
                          </div>

                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* GPA Interpretation */}

              <div
                className="
                  mt-7 flex items-start gap-3
                  rounded-xl
                  border border-[#304238]
                  bg-[#101C17]/50 p-4
                "
              >
                <TrendingUp
                  size={19}
                  className="mt-0.5 shrink-0 text-[#B7F34A]"
                />

                <p
                  className="
                    text-xs leading-relaxed
                    text-[#A6ADA7]
                    sm:text-sm
                  "
                >
                  {firstGpa !== null &&
                  latestGpa !== null &&
                  statistics.gradedSemesters >= 2 ? (

                    <>

                      My semester GPA changed from{" "}

                      <strong className="font-medium text-[#F4F5EF]">
                        {firstGpa.toFixed(2)}
                      </strong>

                      {" "}in the first recorded semester to{" "}

                      <strong className="font-medium text-[#B7F34A]">
                        {latestGpa.toFixed(2)}
                      </strong>

                      {" "}in the latest graded semester.

                    </>

                  ) : (

                    "Semester performance comparisons will appear when sufficient grades are published."

                  )}
                </p>

              </div>
            </article>

            {/* ================================================
                SELECTED SEMESTER DETAILS — DARK CARD
            ================================================ */}

            <article
              className="
                theme-dark rounded-2xl
                border border-[#304238]
                bg-[#1D3328]
                p-6 sm:p-7
              "
            >
              {/* Semester Navigation */}

              <div className="mb-6 flex items-center justify-between">

                <span
                  className="
                    text-xs font-semibold
                    uppercase tracking-widest
                    text-[#B7F34A]
                  "
                >
                  Semester Details
                </span>

                <div className="flex items-center gap-2">

                  {/* Previous Semester */}

                  <button
                    type="button"
                    aria-label="Previous semester"
                    disabled={activeSemester === 0}
                    onClick={() =>
                      setActiveSemester((current) =>
                        Math.max(0, current - 1)
                      )
                    }
                    className="
                      rounded-lg border border-[#304238]
                      bg-[#101C17] p-2
                      text-[#A6ADA7]
                      transition-colors
                      hover:text-[#B7F34A]
                      disabled:opacity-30
                    "
                  >
                    <ChevronLeft size={16} />
                  </button>

                  {/* Next Semester */}

                  <button
                    type="button"
                    aria-label="Next semester"
                    disabled={
                      activeSemester === semesters.length - 1
                    }
                    onClick={() =>
                      setActiveSemester((current) =>
                        Math.min(
                          semesters.length - 1,
                          current + 1
                        )
                      )
                    }
                    className="
                      rounded-lg border border-[#304238]
                      bg-[#101C17] p-2
                      text-[#A6ADA7]
                      transition-colors
                      hover:text-[#B7F34A]
                      disabled:opacity-30
                    "
                  >
                    <ChevronRight size={16} />
                  </button>

                </div>
              </div>

              {/* Animated Semester Contents */}

              <AnimatePresence mode="wait">

                <motion.div
                  key={selectedSemester.semester}
                  initial={
                    reduceMotion
                      ? false
                      : { opacity: 0, y: 8 }
                  }
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  exit={
                    reduceMotion
                      ? { opacity: 1 }
                      : { opacity: 0, y: -8 }
                  }
                  transition={{
                    duration: reduceMotion ? 0 : 0.2,
                  }}
                  aria-live="polite"
                >
                  {/* Semester Term and GPA */}

                  <div className="flex flex-wrap items-center gap-2">

                    <span
                      className="
                        rounded-lg bg-[#101C17]
                        px-3 py-2 text-xs
                        text-[#A6ADA7]
                      "
                    >
                      {selectedSemester.term}
                    </span>

                    <span
                      className={`
                        rounded-lg px-3 py-2 text-xs

                        ${
                          selectedSemester.gpa === null
                            ? "bg-amber-400/10 text-amber-300"
                            : "bg-[#B7F34A]/10 text-[#B7F34A]"
                        }
                      `}
                    >
                      {selectedSemester.gpa === null
                        ? selectedSemester.status
                        : `GPA ${selectedSemester.gpa.toFixed(2)}`}
                    </span>

                  </div>

                  {/* Semester Title */}

                  <h3
                    className="
                      mt-5 font-display text-2xl font-semibold
                      leading-snug text-[#F4F5EF]
                    "
                  >
                    {selectedSemester.title}
                  </h3>

                  <p
                    className="
                      mt-3 text-sm leading-relaxed
                      text-[#A6ADA7]
                    "
                  >
                    {selectedSemester.description}
                  </p>

                  {/* Coursework */}

                  <div className="mt-6 border-t border-[#304238] pt-5">

                    <h4
                      className="
                        mb-4 text-sm font-medium
                        text-[#F4F5EF]
                      "
                    >
                      Selected Coursework
                    </h4>

                    <ul className="space-y-3">

                      {selectedSemester.subjects.map((subject) => (
                        <li
                          key={subject}
                          className="
                            flex items-start gap-3
                            text-sm text-[#A6ADA7]
                          "
                        >
                          <BookOpen
                            size={15}
                            className="
                              mt-0.5 shrink-0
                              text-[#B7F34A]
                            "
                          />

                          {subject}
                        </li>
                      ))}

                    </ul>
                  </div>

                  {/* Learning Highlights */}

                  <div className="mt-6 border-t border-[#304238] pt-5">

                    <h4
                      className="
                        mb-3 text-sm font-medium
                        text-[#F4F5EF]
                      "
                    >
                      Key Learning Areas
                    </h4>

                    <div className="flex flex-wrap gap-2">

                      {selectedSemester.highlights.map((highlight) => (
                        <span
                          key={highlight}
                          className="
                            rounded-lg border border-[#304238]
                            bg-[#101C17]/50
                            px-3 py-2
                            text-xs text-[#A6ADA7]
                          "
                        >
                          {highlight}
                        </span>
                      ))}

                    </div>
                  </div>

                </motion.div>
              </AnimatePresence>
            </article>
          </div>

          ) : (

            <div className="
              mt-8 rounded-2xl
              border border-[#304238]
              bg-[#1D3328]
              p-10 text-center
              text-[#F4F5EF]
            ">

              <BookOpen
                size={32}
                strokeWidth={1.5}
                className="mx-auto mb-4 text-[#B7F34A]"
              />

              <h3 className="font-semibold">
                Semester coursework unavailable
              </h3>

              <p className="
                mt-3 text-sm text-[#A6ADA7]
              ">
                Published semester records will appear here.
              </p>

            </div>

          )}

        </div>
      </section>

      {/* ====================================================
          03. ACADEMIC JOURNEY TIMELINE — DARK
      ==================================================== */}

      <section
        className="
          border-y border-[#304238]
          bg-[#15261C]
        "
      >
        <div className="section-container mx-auto py-16 sm:py-20">

          {/* Section Heading */}

          <div className="mb-12">

            <p className="eyebrow">
              Undergraduate Journey
            </p>

            <h2
              className="
                mt-3 font-display text-3xl
                font-semibold tracking-tight
                text-[#F4F5EF]
                sm:text-4xl
              "
            >
              Semester by semester

              <span className="text-[#B7F34A]">
                .
              </span>
            </h2>

          </div>

          {/* Timeline */}

          <div className="relative space-y-6">

            {/* Vertical Timeline Connector */}

            <div
              aria-hidden="true"
              className="
                absolute bottom-0 left-4 top-0 w-px
                bg-gradient-to-b
                from-[#B7F34A]/60
                via-[#304238]
                to-[#304238]
                sm:left-5
              "
            />

            {semesters.map((semester) => (
              <motion.div
                key={semester.semester}
                initial={
                  reduceMotion
                    ? false
                    : { opacity: 0, y: 18 }
                }
                whileInView={{
                  opacity: 1,
                  y: 0,
                }}
                viewport={{ once: true }}
                transition={{
                  duration: reduceMotion ? 0 : 0.4,
                }}
                className="
                  relative flex items-start
                  gap-4 sm:gap-6
                "
              >
                {/* Semester Number */}

                <div
                  className={`
                    z-10 flex h-8 w-8 shrink-0
                    items-center justify-center
                    rounded-full border
                    font-mono text-xs
                    sm:h-10 sm:w-10

                    ${
                      semester.gpa !== null
                        ? "border-[#B7F34A]/30 bg-[#1D3328] text-[#B7F34A]"
                        : "border-amber-400/30 bg-[#1D3328] text-amber-300"
                    }
                  `}
                >
                  {String(semester.semester).padStart(2, "0")}
                </div>

                {/* Expandable Semester Card */}

                <details
                  className="
                    group min-w-0 flex-1
                    rounded-2xl border border-[#304238]
                    bg-[#1D3328] p-5
                    transition-colors duration-300
                    open:border-[#B7F34A]/30
                    sm:p-7
                  "
                >
                  <summary
                    className="
                      flex cursor-pointer list-none
                      items-start justify-between gap-4
                    "
                  >
                    <div>

                      <div className="flex flex-wrap items-center gap-3">

                        <span className="font-mono text-xs text-[#B7F34A]">
                          {semester.term}
                        </span>

                        <span className="text-xs text-[#A6ADA7]">
                          {semester.gpa === null
                            ? semester.status
                            : `GPA ${semester.gpa.toFixed(2)}`}
                        </span>

                      </div>

                      <h3
                        className="
                          mt-3 font-display
                          text-xl font-medium
                          text-[#F4F5EF]
                        "
                      >
                        {semester.title}
                      </h3>

                      <p
                        className="
                          mt-2 text-sm leading-relaxed
                          text-[#A6ADA7]
                        "
                      >
                        {semester.description}
                      </p>

                    </div>

                    <ChevronRight
                      size={20}
                      className="
                        mt-1 shrink-0 text-[#A6ADA7]
                        transition-transform
                        group-open:rotate-90
                        group-open:text-[#B7F34A]
                      "
                    />

                  </summary>

                  {/* Expanded Courses */}

                  <div className="mt-6 border-t border-[#304238] pt-6">

                    <div className="grid gap-3 sm:grid-cols-2">

                      {semester.subjects.map((subject) => (
                        <div
                          key={subject}
                          className="
                            flex items-start gap-3
                            rounded-lg border border-[#304238]
                            bg-[#101C17]/50
                            p-4 text-sm text-[#A6ADA7]
                          "
                        >
                          <CheckCircle2
                            size={16}
                            className="
                              mt-0.5 shrink-0
                              text-[#B7F34A]
                            "
                          />

                          {subject}
                        </div>
                      ))}

                    </div>
                  </div>
                </details>
              </motion.div>
            ))}

          </div>
        </div>
      </section>

      {/* ====================================================
          04. PREVIOUS EDUCATION — IVORY BACKGROUND
      ==================================================== */}

      <section
        className="
          theme-light
          bg-[#F4F5EF]
          text-[#101C17]
        "
      >
        <div className="section-container mx-auto py-16 sm:py-20">

          {/* Section Heading */}

          <div className="mb-10">

            <p className="eyebrow text-[#315A34]">
              Early Academic Background
            </p>

            <h2
              className="
                mt-3 font-display
                text-3xl font-semibold
                tracking-tight
                text-[#101C17]
                sm:text-4xl
              "
            >
              Before computer science

              <span className="text-[#315A34]">
                .
              </span>
            </h2>

          </div>

          {/* Previous Education Cards */}

          <div className="grid gap-5 md:grid-cols-2">

            {/* ================================================
                MATRICULATION — DARK CARD
            ================================================ */}

            <article
              className="
                theme-dark relative
                overflow-hidden rounded-2xl
                border border-[#304238]
                bg-[#1D3328]
                p-7 sm:p-9
              "
            >
              <Award
                size={29}
                strokeWidth={1.5}
                className="text-[#B7F34A]"
              />

              <h3
                className="
                  mt-6 font-display
                  text-2xl font-semibold
                  text-[#F4F5EF]
                "
              >
                Matriculation
              </h3>

              <div className="mt-6 flex flex-wrap items-baseline gap-2">

                <span
                  className="
                    font-display text-5xl
                    font-semibold tracking-tight
                    text-[#B7F34A]
                  "
                >
                  {education.matricScore.obtained ??
                    (education.matric || "—")}
                </span>

                {education.matricScore.total !== null && (

                  <span className="text-xl text-[#A6ADA7]">
                    / {education.matricScore.total}
                  </span>

                )}

              </div>

              <p className="mt-3 text-sm text-[#A6ADA7]">
                Obtained marks
              </p>

            </article>

            {/* ================================================
                INTERMEDIATE — DARK CARD
            ================================================ */}

            <article
              className="
                theme-dark relative
                overflow-hidden rounded-2xl
                border border-[#304238]
                bg-[#1D3328]
                p-7 sm:p-9
              "
            >
              <Dna
                size={29}
                strokeWidth={1.5}
                className="text-[#B7F34A]"
              />

              <h3
                className="
                  mt-6 font-display
                  text-2xl font-semibold
                  text-[#F4F5EF]
                "
              >
                Intermediate — Pre-Medical
              </h3>

              <div className="mt-6 flex flex-wrap items-baseline gap-2">

                <span
                  className="
                    font-display text-5xl
                    font-semibold tracking-tight
                    text-[#B7F34A]
                  "
                >
                  {education.intermediateScore.obtained ??
                    (education.intermediate || "—")}
                </span>

                {education.intermediateScore.total !== null && (

                  <span className="text-xl text-[#A6ADA7]">
                    / {education.intermediateScore.total}
                  </span>

                )}

              </div>

              <p className="mt-3 text-sm text-[#A6ADA7]">
                Obtained marks
              </p>

            </article>
          </div>
        </div>
      </section>

      {/* ====================================================
          05. ACADEMIC FOUNDATIONS — DARK
      ==================================================== */}

      <section
        className="
          border-y border-[#304238]
          bg-[#15261C]
        "
      >
        <div className="section-container mx-auto py-16 sm:py-20">

          {/* Section Heading */}

          <div className="mb-10">

            <p className="eyebrow">
              Areas of Knowledge
            </p>

            <h2
              className="
                mt-3 font-display text-3xl
                font-semibold tracking-tight
                text-[#F4F5EF]
                sm:text-4xl
              "
            >
              Foundations that shape my work

              <span className="text-[#B7F34A]">
                .
              </span>
            </h2>

          </div>

          {/* Foundation Cards */}

          <div
            className="
              grid gap-5
              sm:grid-cols-2
              xl:grid-cols-4
            "
          >
            {foundations.map((foundation, index) => {
              const Icon = foundation.icon;

              return (
                <motion.article
                  key={foundation.id}
                  initial={
                    reduceMotion
                      ? false
                      : { opacity: 0, y: 15 }
                  }
                  whileInView={{
                    opacity: 1,
                    y: 0,
                  }}
                  viewport={{ once: true }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.4,
                    delay: reduceMotion ? 0 : index * 0.08,
                  }}
                  className="
                    group rounded-2xl
                    border border-[#304238]
                    bg-[#1D3328] p-6
                    transition-colors
                    hover:border-[#B7F34A]/30
                  "
                >
                  {/* Foundation Icon */}

                  <div
                    className="
                      mb-5 flex h-12 w-12
                      items-center justify-center
                      rounded-xl bg-[#B7F34A]/10
                      text-[#B7F34A]
                    "
                  >
                    <Icon
                      size={24}
                      strokeWidth={1.6}
                    />
                  </div>

                  {/* Foundation Name */}

                  <h3
                    className="
                      font-display text-xl
                      font-semibold text-[#F4F5EF]
                    "
                  >
                    {foundation.title}
                  </h3>

                  {/* Description */}

                  <p
                    className="
                      mt-3 text-sm leading-relaxed
                      text-[#A6ADA7]
                    "
                  >
                    {foundation.description}
                  </p>

                  {/* Related Topics */}

                  <ul className="mt-6 space-y-3">

                    {foundation.topics.map((topic) => (
                      <li
                        key={topic}
                        className="
                          flex items-center gap-2
                          text-xs text-[#A6ADA7]
                        "
                      >
                        <span
                          className="
                            h-1.5 w-1.5 shrink-0
                            rounded-full
                            bg-[#B7F34A]/70
                          "
                        />

                        {topic}
                      </li>
                    ))}

                  </ul>
                </motion.article>
              );
            })}

          </div>
        </div>
      </section>

      {/* ====================================================
          06. CONTINUE EXPLORING — DARK
      ==================================================== */}

      <section className="section-container mx-auto py-16">

        <div
          className="
            flex flex-col items-start
            justify-between gap-7
            rounded-2xl
            border border-[#304238]
            bg-[#1D3328]
            p-7 sm:p-9
            lg:flex-row lg:items-center
          "
        >
          <div className="flex items-start gap-4">

            {/* CTA Icon */}

            <div
              className="
                hidden h-12 w-12 shrink-0
                items-center justify-center
                rounded-xl bg-[#B7F34A]/10
                text-[#B7F34A]
                sm:flex
              "
            >
              <Layers3 size={24} />
            </div>

            {/* CTA Text */}

            <div>

              <h2
                className="
                  font-display text-2xl
                  font-semibold text-[#F4F5EF]
                "
              >
                From theory to implementation.
              </h2>

              <p
                className="
                  mt-3 max-w-2xl
                  text-sm leading-relaxed
                  text-[#A6ADA7]
                "
              >
                Explore how I apply my academic knowledge through
                software development, machine learning projects
                and continuous professional education.
              </p>

            </div>
          </div>

          {/* CTA Buttons */}

          <div className="flex shrink-0 flex-wrap gap-3">

            <Link
              href="/projects"
              className="
                button primary
                inline-flex items-center gap-2
              "
            >
              View Projects

              <ArrowUpRight size={16} />
            </Link>

            <Link
              href="/skills"
              className="
                button secondary
                inline-flex items-center gap-2
              "
            >
              Explore Skills

              <ArrowRight size={16} />
            </Link>

          </div>
        </div>
      </section>

    </div>
  );
}