import Link from "next/link";

import {
  ArrowLeft,
  ArrowUpRight,
  ChevronRight,
  Plus,
  FolderOpen,
  Award,
  Code2,
  BriefcaseBusiness,
  GraduationCap,
  BookOpen,
  UserRound,
  FileText,
  Settings,
  Layers,
  CircleCheck,
  FilePenLine,
  Clock,
} from "lucide-react";

import type {
  LucideIcon,
} from "lucide-react";

import type {
  PortfolioCollection,
  CollectionStatistics,
} from "@/lib/portfolio/types";

// ============================================================
// 01. COLLECTION METADATA
// ============================================================

interface CollectionMetadata {
  title: string;

  singular: string;

  description: string;

  createLabel: string;

  publicHref?: string;

  icon: LucideIcon;
}

export const ADMIN_COLLECTION_META: Record<
  PortfolioCollection,
  CollectionMetadata
> = {
  projects: {
    title: "Projects",

    singular: "Project",

    description:
      "Manage featured projects, software applications, research prototypes, case studies and programming collections.",

    createLabel: "Add Project",

    publicHref: "/projects",

    icon: FolderOpen,
  },

  certifications: {
    title: "Certifications",

    singular: "Certification",

    description:
      "Organize professional credentials, specializations, individual courses and certificate verification links.",

    createLabel: "Add Certification",

    publicHref: "/certifications",

    icon: Award,
  },

  skills: {
    title: "Skills & Technologies",

    singular: "Skill Group",

    description:
      "Manage technical competencies, programming languages, frameworks and professional learning areas.",

    createLabel: "Add Skill Group",

    publicHref: "/skills",

    icon: Code2,
  },

  experience: {
    title: "Experience",

    singular: "Experience",

    description:
      "Manage professional experience, delivered applications, internships and technical contributions.",

    createLabel: "Add Experience",

    publicHref: "/experience",

    icon: BriefcaseBusiness,
  },

  education: {
    title: "Education",

    singular: "Education Record",

    description:
      "Maintain academic qualifications, university coursework, semester performance and educational achievements.",

    createLabel: "Add Education Record",

    publicHref: "/education",

    icon: GraduationCap,
  },

  playlists: {
    title: "Learning & Teaching",

    singular: "Playlist",

    description:
      "Manage educational playlists, YouTube content and technical learning resources.",

    createLabel: "Add Playlist",

    publicHref: "/learning",

    icon: BookOpen,
  },

  profile: {
    title: "Personal Profile",

    singular: "Profile",

    description:
      "Update professional information, biography, photographs, career interests and contact details.",

    createLabel: "Add Profile Record",

    publicHref: "/",

    icon: UserRound,
  },

  documents: {
    title: "Documents & Media",

    singular: "Document",

    description:
      "Manage resumes, approved transcripts, certificates, photographs and project demonstration media.",

    createLabel: "Add Document",

    icon: FileText,
  },

  settings: {
    title: "Website Settings",

    singular: "Settings Record",

    description:
      "Manage website preferences, visibility controls, social media links and portfolio configuration.",

    createLabel: "Add Settings Record",

    icon: Settings,
  },
};

// ============================================================
// 02. COMPONENT PROPERTIES
// ============================================================

interface CollectionHeaderProps {
  collection: PortfolioCollection;

  statistics?: CollectionStatistics;

  createHref?: string;

  createLabel?: string;

  showPublicLink?: boolean;
}

// ============================================================
// 03. STATISTIC CARD PROPERTIES
// ============================================================

interface HeaderStatisticProps {
  title: string;

  value: number;

  icon: LucideIcon;

  color: string;

  background: string;

  description: string;
}

// ============================================================
// 04. REUSABLE STATISTIC CARD
// ============================================================

function HeaderStatistic({
  title,
  value,
  icon: Icon,
  color,
  background,
  description,
}: HeaderStatisticProps) {
  return (
    <article
      className="
        group relative isolate overflow-hidden
        rounded-2xl border border-[#304238]
        bg-[#1D3328] p-5

        transition-all duration-300
        hover:border-[#B7F34A]/30
        hover:shadow-[0_10px_30px_#00000020]

        motion-safe:hover:-translate-y-1
        motion-reduce:transition-none
      "
    >
      {/* Statistic Header */}

      <div className="flex items-start justify-between gap-3">
        <p
          className="
            text-sm font-medium
            leading-relaxed text-[#A6ADA7]
          "
        >
          {title}
        </p>

        <div
          style={{
            color,
            backgroundColor: background,
          }}
          className="
            grid size-10 shrink-0
            place-items-center rounded-xl

            transition-transform duration-300
            motion-safe:group-hover:scale-110
            motion-reduce:transition-none
          "
        >
          <Icon
            size={20}
            strokeWidth={1.7}
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Statistic Value */}

      <div
        className="
          mt-5 text-4xl font-bold
          tracking-tight tabular-nums
          text-[#F4F5EF]
        "
      >
        {value}
      </div>

      <p
        className="
          mt-3 text-xs leading-relaxed
          text-[#A6ADA7]
        "
      >
        {description}
      </p>
    </article>
  );
}

// ============================================================
// 05. MAIN COLLECTION HEADER
// ============================================================

export default function CollectionHeader({
  collection,

  statistics,

  createHref,

  createLabel,

  showPublicLink = true,
}: CollectionHeaderProps) {
  const metadata =
    ADMIN_COLLECTION_META[collection];

  const Icon = metadata.icon;

  return (
    <header className="mb-10">

      {/* ====================================================
          01. BREADCRUMB NAVIGATION
      ==================================================== */}

      <nav
        aria-label="Breadcrumb"
        className="
          mb-6 flex flex-wrap
          items-center gap-2
          text-xs sm:text-sm
        "
      >
        <Link
          href="/admin"
          prefetch={false}
          className="
            text-[#A6ADA7]
            transition-colors duration-300
            hover:text-[#B7F34A]
          "
        >
          Dashboard
        </Link>

        <ChevronRight
          size={15}
          aria-hidden="true"
          className="text-[#687B6D]"
        />

        <span
          aria-current="page"
          className="
            font-medium text-[#F4F5EF]
          "
        >
          {metadata.title}
        </span>
      </nav>

      {/* ====================================================
          02. MAIN HEADER PANEL
      ==================================================== */}

      <div
        className="
          relative isolate overflow-hidden

          rounded-3xl
          border border-[#304238]

          bg-gradient-to-br
          from-[#1D3328]
          to-[#15261C]

          p-6 sm:p-8 lg:p-10
        "
      >
        {/* Ambient Lighting */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute -right-24 -top-24
            -z-10 size-72 rounded-full

            bg-[#B7F34A]/10
            blur-[100px]
          "
        />

        {/* Header Content */}

        <div
          className="
            flex flex-col gap-8
            xl:flex-row
            xl:items-start
            xl:justify-between
          "
        >
          <div className="max-w-3xl">

            {/* Collection Icon */}

            <div
              className="
                grid size-14 place-items-center

                rounded-2xl
                border border-[#B7F34A]/20

                bg-[#B7F34A]/10
                text-[#B7F34A]

                shadow-[0_0_30px_#B7F34A0A]
              "
            >
              <Icon
                size={28}
                strokeWidth={1.6}
                aria-hidden="true"
              />
            </div>

            {/* Heading */}

            <h1
              className="
                mt-6 text-3xl font-bold

                leading-tight
                tracking-tight

                text-[#F4F5EF]

                sm:text-4xl
                lg:text-5xl
              "
            >
              {metadata.title}

              <span className="text-[#B7F34A]">
                .
              </span>
            </h1>

            {/* Description */}

            <p
              className="
                mt-4 max-w-2xl
                text-sm leading-relaxed

                text-[#A6ADA7]

                sm:text-base
              "
            >
              {metadata.description}
            </p>
          </div>

          {/* ==================================================
              03. HEADER ACTIONS
          ================================================== */}

          <div
            className="
              flex flex-wrap
              items-center gap-3
              xl:justify-end
            "
          >
            {/* Public Website Link */}

            {showPublicLink &&
              metadata.publicHref && (
                <Link
                  href={metadata.publicHref}

                  target="_blank"

                  rel="noopener noreferrer"

                  className="
                    group inline-flex
                    items-center justify-center
                    gap-2

                    rounded-xl
                    border border-[#415849]
                    bg-[#101C17]/50

                    px-4 py-3

                    text-sm font-medium
                    text-[#F4F5EF]

                    transition-all duration-300

                    hover:border-[#B7F34A]/40
                    hover:text-[#B7F34A]

                    focus-visible:outline-2
                    focus-visible:outline-[#B7F34A]
                  "
                >
                  View Public Page

                  <ArrowUpRight
                    size={16}
                    aria-hidden="true"
                    className="
                      transition-transform
                      duration-300

                      motion-safe:group-hover:-translate-y-0.5
                      motion-safe:group-hover:translate-x-0.5

                      motion-reduce:transition-none
                    "
                  />
                </Link>
              )}

            {/* Create New Content */}

            {createHref && (
              <Link
                href={createHref}

                prefetch={false}

                className="
                  group inline-flex
                  items-center justify-center
                  gap-2

                  rounded-xl
                  bg-[#B7F34A]

                  px-5 py-3

                  text-sm font-semibold
                  text-[#101C17]

                  shadow-[0_4px_20px_#B7F34A15]

                  transition-all duration-300
                  hover:bg-[#A5DF35]

                  motion-safe:hover:-translate-y-0.5
                  motion-reduce:transition-none

                  focus-visible:outline-2
                  focus-visible:outline-offset-4
                  focus-visible:outline-[#B7F34A]
                "
              >
                <Plus
                  size={19}
                  strokeWidth={2}
                  aria-hidden="true"
                />

                {
                  createLabel ??
                  metadata.createLabel
                }
              </Link>
            )}
          </div>
        </div>

        {/* ====================================================
            04. HEADER FOOTER
        ==================================================== */}

        <div
          className="
            mt-8 flex flex-wrap
            items-center justify-between

            gap-3 border-t
            border-[#304238] pt-5
          "
        >
          <Link
            href="/admin"

            prefetch={false}

            className="
              group inline-flex
              items-center gap-2

              text-sm font-medium
              text-[#A6ADA7]

              transition-colors duration-300
              hover:text-[#B7F34A]
            "
          >
            <ArrowLeft
              size={16}
              aria-hidden="true"
              className="
                transition-transform
                duration-300

                motion-safe:group-hover:-translate-x-1
                motion-reduce:transition-none
              "
            />

            Back to Overview
          </Link>

          <div
            className="
              inline-flex items-center gap-2
              text-xs text-[#A6ADA7]
            "
          >
            <span
              aria-hidden="true"
              className="
                size-2 rounded-full
                bg-[#B7F34A]
              "
            />

            Administrator Workspace
          </div>
        </div>
      </div>

      {/* ======================================================
          05. COLLECTION STATISTICS
      ====================================================== */}

      {statistics && (
        <section
          aria-label={`${metadata.title} statistics`}

          className="
            mt-6 grid gap-4
            sm:grid-cols-2
            xl:grid-cols-4
          "
        >
          <HeaderStatistic
            title="Total Items"

            value={statistics.total}

            icon={Layers}

            color="#B7F34A"

            background="#B7F34A15"

            description="Unique content records"
          />

          <HeaderStatistic
            title="Published"

            value={statistics.published}

            icon={CircleCheck}

            color="#B7F34A"

            background="#B7F34A15"

            description="Approved for public access"
          />

          <HeaderStatistic
            title="Editable Drafts"

            value={statistics.drafts}

            icon={FilePenLine}

            color="#F5C66B"

            background="#F5C66B15"

            description="Private editable versions"
          />

          <HeaderStatistic
            title="Unpublished"

            value={statistics.unpublished}

            icon={Clock}

            color="#AACAF5"

            background="#AACAF515"

            description="Without a published version"
          />
        </section>
      )}
    </header>
  );
}