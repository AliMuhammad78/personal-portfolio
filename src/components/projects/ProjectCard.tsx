"use client";

import Link from "next/link";
import Image from "next/image";

import { useId, useState } from "react";

import {
  ArrowUpRight,
  ArrowRight,
  Brain,
  Eye,
  Cpu,
  Code2,
  Database,
  Smartphone,
  Monitor,
  Layers,
  FolderOpen,
  ChartColumn,
  BookOpen,
  Star,
  Clock,
  CalendarDays,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "motion/react";

// ============================================================
// Project Types
// ============================================================

export interface PortfolioProject<Id extends number | string = number> {
  id: Id;
  slug: string;
  title: string;
  category: string;
  placement: string;
  status: string;
  description: string;

  github?: string | null;
  plannedRepo?: string | null;

  language?: string | null;
  topics?: string[];

  updated?: string | null;
}

export type ProjectViewMode = "grid" | "list";

interface ProjectCardProps {
  project: PortfolioProject<number | string>;
  coverImage?: string | null;
  viewMode?: ProjectViewMode;

  index?: number;
  priority?: boolean;
  showFeaturedBadge?: boolean;
}

// ============================================================
// Category-based Project Icons
// ============================================================

function getProjectIcon(
  category: string
): LucideIcon {
  const name = category.toLowerCase();

  if (name.includes("computer vision")) {
    return Eye;
  }

  if (
    name.includes("machine learning") ||
    name.includes("deep learning") ||
    name.includes("generative ai") ||
    name.includes("artificial intelligence")
  ) {
    return Brain;
  }

  if (
    name.includes("parallel") ||
    name.includes("gpu")
  ) {
    return Cpu;
  }

  if (
    name.includes("visualization") ||
    name.includes("analytics")
  ) {
    return ChartColumn;
  }

  if (
    name.includes("data science") ||
    name.includes("database")
  ) {
    return Database;
  }

  if (name.includes("mobile")) {
    return Smartphone;
  }

  if (name.includes("desktop")) {
    return Monitor;
  }

  if (
    name.includes("full-stack") ||
    name.includes("frontend") ||
    name.includes("software") ||
    name.includes("python")
  ) {
    return Code2;
  }

  if (name.includes("final year")) {
    return Layers;
  }

  if (name.includes("computer science")) {
    return BookOpen;
  }

  return FolderOpen;
}

// ============================================================
// Repository Date Formatting
// ============================================================

function formatUpdatedDate(
  value?: string | null
): string | null {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

// ============================================================
// Project Status Styling
// ============================================================

function getStatusStyle(status: string): string {
  switch (status.toLowerCase()) {
    case "completed":
    case "delivered":
      return `
        border-[#B7F34A]/20
        bg-[#B7F34A]/10
        text-[#B7F34A]
      `;

    case "in progress":
    case "repository pending":
      return `
        border-[#F5C66B]/20
        bg-[#F5C66B]/10
        text-[#F5C66B]
      `;

    default:
      return `
        border-[#304238]
        bg-[#101C17]/75
        text-[#A6ADA7]
      `;
  }
}

// ============================================================
// Advanced Reusable Project Card
// ============================================================

export default function ProjectCard({
  project,
  coverImage = null,
  viewMode = "grid",

  index = 0,
  priority = false,
  showFeaturedBadge = true,
}: ProjectCardProps) {
  const reduceMotion = useReducedMotion();

  const titleId = useId();

  const [failedImage, setFailedImage] =
    useState<string | null>(null);

  // ----------------------------------------------------------
  // Derived Project Information
  // ----------------------------------------------------------

  const Icon = getProjectIcon(project.category);

  const isList = viewMode === "list";

  const isFeatured =
    project.placement === "featured";

  const isGallery =
    project.placement === "gallery";

  const isInProgress =
    project.status === "In progress";

  const showStatus =
    project.status !== "Published repository";

  const hasImage =
    Boolean(coverImage) &&
    failedImage !== coverImage;

  const updatedDate =
    formatUpdatedDate(project.updated);

  const technologies = Array.from(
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

  const visibleTechnologies =
    technologies.slice(0, isList ? 5 : 4);

  const remainingTechnologies =
    technologies.length -
    visibleTechnologies.length;

  // ==========================================================
  // Project Card UI
  // ==========================================================

  return (
    <motion.article
      aria-labelledby={titleId}

      initial={
        reduceMotion
          ? false
          : {
              opacity: 0.85,
              y: 10,
            }
      }

      whileInView={{
        opacity: 1,
        y: 0,
      }}

      viewport={{
        once: true,
        amount: 0.08,
      }}

      transition={{
        duration: reduceMotion ? 0 : 0.35,
        delay: reduceMotion
          ? 0
          : Math.min(index % 4, 3) * 0.06,
        ease: "easeOut",
      }}

      className={`
        group relative isolate flex
        min-w-0 overflow-hidden
        rounded-2xl border border-[#304238]
        bg-gradient-to-br
        from-[#1D3328] to-[#192C22]

        transition-[border-color,box-shadow,transform]
        duration-300

        hover:border-[#B7F34A]/35
        hover:shadow-[0_16px_45px_#00000025]

        motion-safe:hover:-translate-y-1
        motion-reduce:transition-none

        ${
          isList
            ? "flex-col md:flex-row"
            : "h-full flex-col"
        }
      `}
    >
      {/* ======================================================
          01. PROJECT MEDIA
      ====================================================== */}

      <div
        className={`
          relative isolate shrink-0
          overflow-hidden bg-[#15261C]

          ${
            isList
              ? `
                aspect-[16/9]
                border-b border-[#304238]
                md:aspect-auto
                md:w-[35%]
                md:min-h-[250px]
                md:border-b-0
                md:border-r
              `
              : `
                aspect-[16/10]
                border-b border-[#304238]
              `
          }
        `}
      >
        {/* Actual Project Screenshot */}

        {hasImage && coverImage ? (
          <>
            <Image
              src={coverImage}
              alt={`${project.title} project preview`}
              fill
              priority={priority}

              sizes={
                isList
                  ? `
                    (max-width: 768px) 100vw,
                    35vw
                  `
                  : `
                    (max-width: 640px) 100vw,
                    (max-width: 1200px) 50vw,
                    33vw
                  `
              }

              onError={() =>
                setFailedImage(coverImage)
              }

              className="
                object-cover object-center
                transition-transform duration-700
                motion-safe:group-hover:scale-[1.045]
                motion-reduce:transition-none
              "
            />

            <div
              aria-hidden="true"
              className="
                pointer-events-none
                absolute inset-0
                bg-gradient-to-t
                from-[#101C17]/55
                via-transparent
                to-[#101C17]/20
              "
            />
          </>
        ) : (
          /* --------------------------------------------------
             Technical Artwork Placeholder

             This is intentionally an abstract category graphic,
             not a fabricated project screenshot.
          -------------------------------------------------- */

          <div
            className="
              subtle-grid relative isolate
              grid h-full min-h-[210px]
              place-items-center overflow-hidden
            "
          >
            {/* Ambient Light */}

            <div
              aria-hidden="true"
              className="
                pointer-events-none absolute
                inset-0 -z-10
                bg-[radial-gradient(ellipse_at_center,#55793B35,transparent_70%)]
              "
            />

            {/* Technical Rings */}

            <div
              aria-hidden="true"
              className="
                absolute aspect-square
                w-[56%] max-w-[230px]
                rounded-full border
                border-[#B7F34A]/10
                transition-transform duration-700
                motion-safe:group-hover:scale-110
              "
            />

            <div
              aria-hidden="true"
              className="
                absolute aspect-square
                w-[42%] max-w-[180px]
                rounded-full border border-dashed
                border-[#B7F34A]/15
                animate-[slow-rotate_35s_linear_infinite]
                motion-reduce:animate-none
              "
            />

            {/* Category Icon */}

            <div
              className="
                relative z-10 grid size-20
                place-items-center rounded-2xl
                border border-[#B7F34A]/25
                bg-[#101C17]/85
                text-[#B7F34A]
                shadow-[0_0_35px_#B7F34A0D]
                transition-all duration-300
                group-hover:border-[#B7F34A]/50
                group-hover:shadow-[0_0_45px_#B7F34A18]
              "
            >
              <Icon
                size={37}
                strokeWidth={1.4}
                aria-hidden="true"
              />
            </div>
          </div>
        )}

        {/* Project Category and Featured Badge */}

        <div
          className="
            absolute inset-x-4 top-4
            flex flex-wrap items-start
            justify-between gap-2
          "
        >
          <span
            className="
              max-w-full rounded-md
              border border-[#304238]
              bg-[#101C17]/90
              px-2.5 py-1.5

              text-[10px] font-medium
              leading-relaxed text-[#F4F5EF]

              backdrop-blur-md
            "
          >
            {project.category}
          </span>

          {isFeatured && showFeaturedBadge && (
            <span
              className="
                inline-flex items-center gap-1.5
                rounded-md
                border border-[#B7F34A]/25
                bg-[#101C17]/90
                px-2.5 py-1.5

                text-[10px] font-medium
                text-[#B7F34A]

                backdrop-blur-md
              "
            >
              <Star
                size={11}
                strokeWidth={1.8}
                aria-hidden="true"
              />

              Featured
            </span>
          )}
        </div>

        {/* Project completion status */}

        {showStatus && (
          <div className="absolute bottom-4 left-4">
            <span
              className={`
                inline-flex items-center gap-1.5
                rounded-md border
                px-2.5 py-1.5 text-[10px]
                font-medium backdrop-blur-md
                ${getStatusStyle(project.status)}
              `}
            >
              {isInProgress ? (
                <Clock
                  size={12}
                  aria-hidden="true"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="
                    size-1.5 rounded-full
                    bg-current
                  "
                />
              )}

              {project.status}
            </span>
          </div>
        )}
      </div>

      {/* ======================================================
          02. PROJECT CONTENT
      ====================================================== */}

      <div
        className={`
          flex min-w-0 flex-1 flex-col
          ${
            isList
              ? "p-6 sm:p-7"
              : "p-5 sm:p-6"
          }
        `}
      >
        {/* Project Title and Main Navigation */}

        <div
          className="
            flex items-start
            justify-between gap-4
          "
        >
          <div className="min-w-0">

            {isGallery && (
              <span
                className="
                  mb-2 block font-mono
                  text-[10px] uppercase
                  tracking-wide text-[#B7F34A]
                "
              >
                Code Collection
              </span>
            )}

            <h3
              id={titleId}
              className={`
                break-words font-bold
                tracking-tight text-[#F4F5EF]

                ${
                  isList
                    ? "text-xl sm:text-2xl"
                    : "text-xl"
                }
              `}
            >
              <Link
                href={`/projects/${project.slug}`}
                className="
                  transition-colors duration-300
                  hover:text-[#B7F34A]
                "
              >
                {project.title}
              </Link>
            </h3>
          </div>

          {/* Quick Navigation Button */}

          <Link
            href={`/projects/${project.slug}`}
            aria-label={`Open ${project.title} details`}
            className="
              grid size-10 shrink-0
              place-items-center
              rounded-xl border border-[#304238]
              bg-[#101C17]/60
              text-[#B7F34A]

              transition-all duration-300
              hover:border-[#B7F34A]
              hover:bg-[#B7F34A]
              hover:text-[#101C17]
              motion-safe:hover:scale-105
            "
          >
            <ArrowUpRight
              size={18}
              strokeWidth={1.8}
              aria-hidden="true"
            />
          </Link>
        </div>

        {/* Project Description */}

        <p
          className={`
            mt-4 text-[13px] leading-[1.8]
            text-[#A6ADA7]

            ${
              isList
                ? "line-clamp-4"
                : "line-clamp-3"
            }
          `}
        >
          {project.description}
        </p>

        {/* Technology Stack */}

        {visibleTechnologies.length > 0 && (
          <div
            className="
              mt-5 flex flex-wrap
              items-center gap-2
            "
          >
            {visibleTechnologies.map((technology) => (
              <span
                key={technology}
                className="
                  inline-flex max-w-full
                  items-center rounded-md
                  border border-[#415849]
                  bg-[#101C17]/30
                  px-2.5 py-1

                  font-mono text-[10px]
                  leading-relaxed
                  text-[#C1CBC3]

                  break-all
                "
              >
                {technology}
              </span>
            ))}

            {remainingTechnologies > 0 && (
              <span
                title={technologies
                  .slice(visibleTechnologies.length)
                  .join(", ")}
                className="
                  rounded-md
                  border border-[#304238]
                  bg-[#101C17]/45
                  px-2.5 py-1

                  font-mono text-[10px]
                  text-[#B7F34A]
                "
              >
                +{remainingTechnologies}
              </span>
            )}
          </div>
        )}

        {/* ====================================================
            03. PROJECT METADATA
        ==================================================== */}

        {updatedDate && (
          <div
            className="
              mt-5 inline-flex items-center gap-2
              text-[11px] text-[#A6ADA7]
            "
          >
            <CalendarDays
              size={13}
              strokeWidth={1.7}
              aria-hidden="true"
              className="text-[#8D9C91]"
            />

            Repository updated {updatedDate}
          </div>
        )}

        {/* Spacer for consistent card heights */}
        <div className="flex-1" />

        {/* ====================================================
            04. PROJECT ACTION BUTTONS
        ==================================================== */}

        <div
          className="
            mt-6 flex flex-wrap
            items-center justify-between
            gap-3 border-t border-[#304238]
            pt-5
          "
        >
          {/* GitHub Repository Link */}

          {project.github ? (
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`View ${project.title} on GitHub`}
              className="
                group/repository inline-flex
                items-center gap-2
                rounded-lg border
                border-[#304238]
                bg-[#101C17]/40
                px-3 py-2

                text-xs font-medium
                text-[#A6ADA7]

                transition-colors duration-300
                hover:border-[#B7F34A]/30
                hover:text-[#B7F34A]
              "
            >
              <Code2
                size={15}
                strokeWidth={1.8}
                aria-hidden="true"
              />

              GitHub

              <ArrowUpRight
                size={12}
                aria-hidden="true"
                className="
                  transition-transform duration-300
                  group-hover/repository:-translate-y-0.5
                  group-hover/repository:translate-x-0.5
                  motion-reduce:transition-none
                "
              />
            </a>
          ) : (
            <span
              className="
                text-[11px] text-[#8D9C91]
              "
            >
              {project.status === "Repository pending"
                ? "Repository pending"
                : "Repository not published"}
            </span>
          )}

          {/* Full Project Case Study */}

          <Link
            href={`/projects/${project.slug}`}
            className="
              group/details ml-auto inline-flex
              items-center justify-center gap-2
              rounded-lg border
              border-[#B7F34A]/25
              bg-[#B7F34A]/8
              px-3.5 py-2

              text-xs font-semibold
              text-[#B7F34A]

              transition-colors duration-300
              hover:border-[#B7F34A]
              hover:bg-[#B7F34A]
              hover:text-[#101C17]
            "
          >
            {isGallery
              ? "View Implementation"
              : "View Details"}

            <ArrowRight
              size={15}
              strokeWidth={1.8}
              aria-hidden="true"
              className="
                transition-transform duration-300
                group-hover/details:translate-x-0.5
                motion-reduce:transition-none
              "
            />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}