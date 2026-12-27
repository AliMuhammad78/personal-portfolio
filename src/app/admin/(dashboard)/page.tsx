import { connection } from "next/server";

import Link from "next/link";

import { Suspense } from "react";

import type { Metadata } from "next";

import {
  ArrowRight,
  ArrowUpRight,
  LayoutDashboard,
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
  Clock,
  FilePenLine,
  Database,
  Activity,
  ShieldCheck,
  CircleAlert,
  Globe,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

// ============================================================
// PAGE METADATA
// ============================================================

export const metadata: Metadata = {
  title: "Portfolio Administration",

  description: "Private portfolio management dashboard.",

  robots: {
    index: false,
    follow: false,
  },
};

// ============================================================
// TYPES
// ============================================================

type Collection =
  | "projects"
  | "certifications"
  | "skills"
  | "experience"
  | "education"
  | "playlists"
  | "profile"
  | "documents"
  | "settings";

type ContentRecord = {
  collection: string;
  entry_key: string;
  state: "draft" | "published";
  updated_at: string;
  published_at: string | null;
};

type ManagementModule = {
  collection: Collection;
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
};

// ============================================================
// MANAGEMENT MODULES
// ============================================================

const managementModules: ManagementModule[] = [
  {
    collection: "projects",
    title: "Projects",
    description:
      "Manage featured projects, case studies, repositories, screenshots and code collections.",
    href: "/admin/projects",
    icon: FolderOpen,
  },

  {
    collection: "certifications",
    title: "Certifications",
    description:
      "Organize specializations, professional certificates, course credentials and verification links.",
    href: "/admin/certifications",
    icon: Award,
  },

  {
    collection: "skills",
    title: "Skills & Technologies",
    description:
      "Update technical skills, frameworks, programming languages and learning categories.",
    href: "/admin/skills",
    icon: Code2,
  },

  {
    collection: "experience",
    title: "Experience",
    description:
      "Manage professional experience, client applications, internships and contributions.",
    href: "/admin/experience",
    icon: BriefcaseBusiness,
  },

  {
    collection: "education",
    title: "Education",
    description:
      "Update academic qualifications, semester performance and university coursework.",
    href: "/admin/education",
    icon: GraduationCap,
  },

  {
    collection: "playlists",
    title: "Learning & Teaching",
    description:
      "Add educational playlists, YouTube resources and technical learning content.",
    href: "/admin/playlists",
    icon: BookOpen,
  },

  {
    collection: "profile",
    title: "Personal Profile",
    description:
      "Manage biography, professional titles, profile photograph and contact information.",
    href: "/admin/profile",
    icon: UserRound,
  },

  {
    collection: "documents",
    title: "Documents & Media",
    description:
      "Manage resumes, approved transcripts, certificate images and downloadable files.",
    href: "/admin/documents",
    icon: FileText,
  },

  {
    collection: "settings",
    title: "Website Settings",
    description:
      "Manage website configuration, social links and portfolio preferences.",
    href: "/admin/settings",
    icon: Settings,
  },
];

// ============================================================
// DATABASE ACCESS
// ============================================================

async function getDashboardRecords(): Promise<ContentRecord[]> {
  const supabase = await createClient();

  const records: ContentRecord[] = [];

  const pageSize = 100;

  let offset = 0;

  // Fetch metadata in batches.
  // This avoids depending on a single Supabase response limit.

  while (true) {
    const { data, error } = await supabase
      .from("portfolio_content")
      .select(
        "collection, entry_key, state, updated_at, published_at"
      )
      .order("collection", { ascending: true })
      .order("entry_key", { ascending: true })
      .order("state", { ascending: true })
      .range(offset, offset + pageSize - 1);

    if (error) {
      throw new Error("Unable to load portfolio content.");
    }

    if (!data || data.length === 0) {
      break;
    }

    records.push(...(data as ContentRecord[]));

    offset += data.length;
  }

  return records;
}

// ============================================================
// STATISTICS UTILITIES
// ============================================================

function getRecordKey(record: ContentRecord) {
  return JSON.stringify([
    record.collection,
    record.entry_key,
  ]);
}

function getStatistics(records: ContentRecord[]) {
  const published = records.filter(
    (record) => record.state === "published"
  );

  const drafts = records.filter(
    (record) => record.state === "draft"
  );

  const publishedKeys = new Set(
    published.map(getRecordKey)
  );

  const uniqueItems = new Set(
    records.map(getRecordKey)
  );

  const unpublished = drafts.filter(
    (record) => !publishedKeys.has(getRecordKey(record))
  );

  return {
    total: uniqueItems.size,
    published: published.length,
    drafts: drafts.length,
    unpublished: unpublished.length,
  };
}

// ============================================================
// DATE FORMATTING
// ============================================================

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Karachi",
  }).format(date);
}

function formatEntryName(value: string) {
  return value
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (character) =>
      character.toUpperCase()
    );
}

// ============================================================
// STATISTIC CARD
// ============================================================

interface StatisticCardProps {
  title: string;
  value: number;
  description: string;
  icon: LucideIcon;
  accent: string;
  background: string;
}

function StatisticCard({
  title,
  value,
  description,
  icon: Icon,
  accent,
  background,
}: StatisticCardProps) {
  return (
    <article
      className="
        group relative overflow-hidden
        rounded-2xl border border-[#304238]
        bg-[#1D3328] p-5 sm:p-6

        transition-all duration-300
        hover:border-[#B7F34A]/40
        motion-safe:hover:-translate-y-1
        motion-reduce:transition-none
      "
    >
      <div
        className="
          flex items-start
          justify-between gap-4
        "
      >
        <p className="text-sm font-medium text-[#A6ADA7]">
          {title}
        </p>

        <div
          className="
            grid size-11 shrink-0
            place-items-center rounded-xl
          "
          style={{
            color: accent,
            backgroundColor: background,
          }}
        >
          <Icon
            size={21}
            strokeWidth={1.7}
            aria-hidden="true"
          />
        </div>
      </div>

      <p
        className="
          mt-5 text-4xl font-bold
          tracking-tight text-[#F4F5EF]
          tabular-nums
        "
      >
        {value}
      </p>

      <p className="mt-3 text-xs leading-relaxed text-[#A6ADA7]">
        {description}
      </p>
    </article>
  );
}

// ============================================================
// MANAGEMENT MODULE CARD
// ============================================================

function ModuleCard({
  module,
  records,
}: {
  module: ManagementModule;
  records: ContentRecord[];
}) {
  const Icon = module.icon;

  const collectionRecords = records.filter(
    (record) => record.collection === module.collection
  );

  const statistics = getStatistics(collectionRecords);

  return (
    <Link
      href={module.href}
      prefetch={false}
      className="
        group relative flex h-full
        flex-col overflow-hidden

        rounded-2xl border border-[#D5DED2]
        bg-[#F4F5EF] p-6

        transition-all duration-300
        hover:border-[#648645]
        hover:shadow-[0_12px_30px_#00000015]

        motion-safe:hover:-translate-y-1
        motion-reduce:transition-none

        focus-visible:outline-2
        focus-visible:outline-offset-4
        focus-visible:outline-[#B7F34A]
      "
    >
      {/* Icon and Navigation */}

      <div className="flex items-start justify-between">
        <div
          className="
            grid size-12 place-items-center
            rounded-xl border border-[#D0DDC5]
            bg-[#E5EDD9] text-[#36572D]

            transition-colors duration-300
            group-hover:bg-[#B7F34A]
            group-hover:text-[#101C17]
          "
        >
          <Icon
            size={24}
            strokeWidth={1.7}
            aria-hidden="true"
          />
        </div>

        <ArrowUpRight
          size={20}
          aria-hidden="true"
          className="
            text-[#70816D]
            transition-all duration-300
            group-hover:text-[#101C17]
            motion-safe:group-hover:translate-x-0.5
            motion-safe:group-hover:-translate-y-0.5
            motion-reduce:transition-none
          "
        />
      </div>

      {/* Content */}

      <h3
        className="
          mt-6 text-lg font-bold
          tracking-tight text-[#101C17]
        "
      >
        {module.title}
      </h3>

      <p
        className="
          mt-2 flex-1 text-sm
          leading-relaxed text-[#536257]
        "
      >
        {module.description}
      </p>

      {/* Publication Statistics */}

      <div
        className="
          mt-6 flex flex-wrap
          items-center gap-x-4 gap-y-2
          border-t border-[#D5DED2] pt-4
        "
      >
        <span
          className="
            flex items-center gap-1.5
            text-xs font-medium text-[#36572D]
          "
        >
          <CircleCheck size={14} aria-hidden="true" />

          {statistics.published} published
        </span>

        <span
          className="
            flex items-center gap-1.5
            text-xs font-medium text-[#78601F]
          "
        >
          <FilePenLine size={14} aria-hidden="true" />

          {statistics.drafts} drafts
        </span>

        <ArrowRight
          size={17}
          aria-hidden="true"
          className="
            ml-auto text-[#36572D]
            transition-transform duration-300
            motion-safe:group-hover:translate-x-1
            motion-reduce:transition-none
          "
        />
      </div>
    </Link>
  );
}

// ============================================================
// RECENT CONTENT ACTIVITY
// ============================================================

function RecentActivity({
  records,
}: {
  records: ContentRecord[];
}) {
  const recentRecords = [...records]
    .sort(
      (first, second) =>
        Date.parse(second.updated_at) -
        Date.parse(first.updated_at)
    )
    .slice(0, 6);

  return (
    <section
      className="
        overflow-hidden rounded-2xl
        border border-[#304238]
        bg-[#1D3328]
      "
    >
      {/* Section Header */}

      <div
        className="
          flex items-center gap-3
          border-b border-[#304238]
          p-5 sm:p-6
        "
      >
        <div
          className="
            grid size-10 place-items-center
            rounded-xl bg-[#B7F34A]/10
            text-[#B7F34A]
          "
        >
          <Activity size={20} aria-hidden="true" />
        </div>

        <div>
          <h2 className="text-lg font-bold text-[#F4F5EF]">
            Recent Updates
          </h2>

          <p className="mt-1 text-xs text-[#A6ADA7]">
            Latest changes to saved content
          </p>
        </div>
      </div>

      {/* Empty State */}

      {recentRecords.length === 0 ? (
        <div
          className="
            flex flex-col items-center
            px-6 py-14 text-center
          "
        >
          <div
            className="
              grid size-16 place-items-center
              rounded-2xl border border-[#304238]
              bg-[#101C17]
            "
          >
            <Clock
              size={27}
              className="text-[#A6ADA7]"
              aria-hidden="true"
            />
          </div>

          <h3 className="mt-5 font-semibold text-[#F4F5EF]">
            No content updates yet
          </h3>

          <p
            className="
              mt-2 max-w-sm text-sm
              leading-relaxed text-[#A6ADA7]
            "
          >
            Your latest saved content updates will appear
            here after portfolio records are imported or
            created.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[#304238]">
          {recentRecords.map((record) => {
            const isPublished = record.state === "published";

            const module = managementModules.find(
              (item) => item.collection === record.collection
            );

            return (
              <div
                key={`${getRecordKey(record)}-${record.state}`}
                className="
                  flex flex-wrap items-center
                  gap-4 px-5 py-5 sm:px-6

                  transition-colors
                  hover:bg-[#263E31]
                "
              >
                <div
                  className={`
                    grid size-10 shrink-0
                    place-items-center rounded-xl

                    ${
                      isPublished
                        ? "bg-[#B7F34A]/10 text-[#B7F34A]"
                        : "bg-[#F5C66B]/10 text-[#F5C66B]"
                    }
                  `}
                >
                  {isPublished ? (
                    <CircleCheck size={18} aria-hidden="true" />
                  ) : (
                    <FilePenLine size={18} aria-hidden="true" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p
                    className="
                      break-words text-sm
                      font-semibold text-[#F4F5EF]
                    "
                  >
                    {formatEntryName(record.entry_key)}
                  </p>

                  <p className="mt-1 text-xs text-[#A6ADA7]">
                    {module?.title ?? record.collection}
                  </p>
                </div>

                <div className="text-right">
                  <span
                    className={`
                      text-xs font-medium

                      ${
                        isPublished
                          ? "text-[#B7F34A]"
                          : "text-[#F5C66B]"
                      }
                    `}
                  >
                    {isPublished ? "Published" : "Draft"}
                  </span>

                  <p className="mt-1 text-[11px] text-[#A6ADA7]">
                    {formatDate(record.updated_at)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

// ============================================================
// PUBLICATION WORKFLOW
// ============================================================

function PublicationWorkflow() {
  return (
    <section
      className="
        rounded-2xl border border-[#304238]
        bg-[#1D3328] p-6
      "
    >
      <div className="flex items-center gap-3">
        <div
          className="
            grid size-10 place-items-center
            rounded-xl bg-[#B7F34A]/10
            text-[#B7F34A]
          "
        >
          <ShieldCheck size={21} aria-hidden="true" />
        </div>

        <h2 className="text-lg font-bold text-[#F4F5EF]">
          Publication Workflow
        </h2>
      </div>

      <p
        className="
          mt-4 text-sm leading-relaxed
          text-[#A6ADA7]
        "
      >
        Draft content can remain private while the approved
        version continues to be available to visitors.
      </p>

      <div className="mt-7 space-y-3">
        {[
          {
            icon: FilePenLine,
            title: "Create or edit",
            description: "Prepare your content privately.",
            color: "#F5C66B",
          },
          {
            icon: BookOpen,
            title: "Review",
            description: "Check the details before publication.",
            color: "#A6ADA7",
          },
          {
            icon: Globe,
            title: "Publish",
            description: "Make approved content publicly available.",
            color: "#B7F34A",
          },
        ].map((step, index) => {
          const Icon = step.icon;

          return (
            <div key={step.title}>
              <div
                className="
                  flex items-center gap-4
                  rounded-xl border border-[#304238]
                  bg-[#101C17]/60 p-4
                "
              >
                <Icon
                  size={22}
                  strokeWidth={1.7}
                  style={{ color: step.color }}
                  aria-hidden="true"
                />

                <div>
                  <p className="text-sm font-semibold text-[#F4F5EF]">
                    {step.title}
                  </p>

                  <p className="mt-1 text-xs text-[#A6ADA7]">
                    {step.description}
                  </p>
                </div>
              </div>

              {index < 2 && (
                <div
                  aria-hidden="true"
                  className="
                    ml-[26px] mt-2 h-4
                    w-px bg-[#415849]
                  "
                />
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

// ============================================================
// DASHBOARD LOADING STATE
// ============================================================

function DashboardLoading() {
  return (
    <div
      role="status"
      aria-label="Loading portfolio dashboard"
      className="
        mx-auto max-w-[1500px]
        px-4 py-8 sm:px-6 lg:px-10
      "
    >
      <div className="animate-pulse motion-reduce:animate-none">
        <div className="h-5 w-32 rounded bg-[#304238]" />

        <div className="mt-5 h-10 w-64 rounded bg-[#304238]" />

        <div className="mt-4 h-4 w-full max-w-lg rounded bg-[#304238]" />

        <div
          className="
            mt-10 grid gap-4 sm:grid-cols-2
            xl:grid-cols-4
          "
        >
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="
                h-44 rounded-2xl
                border border-[#304238]
                bg-[#1D3328]
              "
            />
          ))}
        </div>

        <div
          className="
            mt-10 grid gap-5 sm:grid-cols-2
            xl:grid-cols-3
          "
        >
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="
                h-56 rounded-2xl
                border border-[#304238]
                bg-[#1D3328]
              "
            />
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// DATABASE ERROR STATE
// ============================================================

function DashboardError() {
  return (
    <div className="mx-auto max-w-[1500px] px-6 py-10">
      <div
        role="alert"
        className="
          rounded-2xl border border-[#F5C66B]/30
          bg-[#1D3328] p-8
        "
      >
        <CircleAlert
          size={30}
          className="text-[#F5C66B]"
          aria-hidden="true"
        />

        <h1 className="mt-5 text-2xl font-bold text-[#F4F5EF]">
          Unable to load dashboard
        </h1>

        <p
          className="
            mt-3 max-w-xl text-sm
            leading-relaxed text-[#A6ADA7]
          "
        >
          The portfolio database could not be accessed.
          Check the Supabase configuration and database
          permissions, then try again.
        </p>

        <a
          href="/admin"
          className="
            mt-6 inline-flex items-center gap-2
            rounded-xl bg-[#B7F34A] px-5 py-3
            text-sm font-semibold text-[#101C17]
            transition-colors hover:bg-[#A5DF35]
          "
        >
          Reload Dashboard

          <ArrowRight size={17} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}

// ============================================================
// MAIN DASHBOARD CONTENT
// ============================================================

async function DashboardContent() {

  await connection();

  // Validate administrator authorization on the server.
  await requireAdmin();

  let records: ContentRecord[];

  try {
    records = await getDashboardRecords();
  } catch {
    return <DashboardError />;
  }

  const statistics = getStatistics(records);

  return (
    <div
      className="
        mx-auto max-w-[1500px]
        px-4 py-8 sm:px-6 lg:px-10 lg:py-10
      "
    >
      {/* ======================================================
          01. DASHBOARD HEADER
      ====================================================== */}

      <section>
        <div
          className="
            flex flex-wrap items-center
            justify-between gap-5
          "
        >
          <div>
            <div
              className="
                inline-flex items-center gap-2
                text-xs font-medium text-[#B7F34A]
              "
            >
              <LayoutDashboard size={15} aria-hidden="true" />

              Administration
            </div>

            <h1
              className="
                mt-4 text-3xl font-bold
                tracking-tight text-[#F4F5EF]
                sm:text-4xl lg:text-5xl
              "
            >
              Portfolio Overview
              <span className="text-[#B7F34A]">.</span>
            </h1>

            <p
              className="
                mt-4 max-w-2xl text-sm
                leading-relaxed text-[#A6ADA7]
                sm:text-base
              "
            >
              Welcome back, Muhammad Ali Saagar. Manage your
              professional portfolio, organize your content
              and control what visitors can see.
            </p>
          </div>

          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="
              inline-flex items-center gap-2
              rounded-xl bg-[#B7F34A]
              px-5 py-3 text-sm font-semibold
              text-[#101C17]

              transition-colors duration-300
              hover:bg-[#A5DF35]
            "
          >
            <Globe size={18} aria-hidden="true" />

            View Website

            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>

        {/* Database Connection Status */}

        <div
          className="
            mt-6 inline-flex items-center gap-2
            rounded-full border border-[#304238]
            bg-[#1D3328] px-3 py-2
            text-xs text-[#A6ADA7]
          "
        >
          <span className="size-2 rounded-full bg-[#B7F34A]" />

          Database connected

          <span className="text-[#536257]">|</span>

          Administrator access
        </div>
      </section>

      {/* ======================================================
          02. CONTENT STATISTICS
      ====================================================== */}

      <section
        aria-label="Content statistics"
        className="
          mt-9 grid gap-4
          sm:grid-cols-2 xl:grid-cols-4
        "
      >
        <StatisticCard
          title="Content Items"
          value={statistics.total}
          description="Unique records across all collections"
          icon={Layers}
          accent="#B7F34A"
          background="#B7F34A15"
        />

        <StatisticCard
          title="Published"
          value={statistics.published}
          description="Records approved for public access"
          icon={CircleCheck}
          accent="#B7F34A"
          background="#B7F34A15"
        />

        <StatisticCard
          title="Editable Drafts"
          value={statistics.drafts}
          description="Private editable versions of your content"
          icon={FilePenLine}
          accent="#F5C66B"
          background="#F5C66B15"
        />

        <StatisticCard
          title="Unpublished Items"
          value={statistics.unpublished}
          description="Draft items without a published version"
          icon={Clock}
          accent="#AACAF5"
          background="#AACAF515"
        />
      </section>

      {/* ======================================================
          03. DATABASE INITIALIZATION NOTICE
      ====================================================== */}

      {records.length === 0 && (
        <section
          className="
            mt-7 flex flex-col gap-4
            rounded-2xl border border-[#B7F34A]/20
            bg-[#B7F34A]/5 p-5 sm:flex-row
            sm:items-start sm:p-6
          "
        >
          <div
            className="
              grid size-12 shrink-0
              place-items-center rounded-xl
              bg-[#B7F34A]/10 text-[#B7F34A]
            "
          >
            <Database size={24} aria-hidden="true" />
          </div>

          <div>
            <h2 className="font-semibold text-[#F4F5EF]">
              Your content database is ready
            </h2>

            <p
              className="
                mt-2 max-w-3xl text-sm
                leading-relaxed text-[#A6ADA7]
              "
            >
              No portfolio content has been imported yet.
              Your existing website can continue using its
              local JSON files while we migrate the content
              into the database.
            </p>
          </div>
        </section>
      )}

      {/* ======================================================
          04. CONTENT MANAGEMENT
      ====================================================== */}

      <section className="mt-12">
        <div
          className="
            flex flex-wrap items-end
            justify-between gap-3
          "
        >
          <div>
            <h2
              className="
                text-2xl font-bold
                tracking-tight text-[#F4F5EF]
                sm:text-3xl
              "
            >
              Content Management
            </h2>

            <p
              className="
                mt-2 text-sm
                leading-relaxed text-[#A6ADA7]
              "
            >
              Select a collection to manage its content.
            </p>
          </div>

          <span className="text-xs text-[#A6ADA7]">
            {managementModules.length} collections
          </span>
        </div>

        <div
          className="
            mt-6 grid gap-5
            sm:grid-cols-2 xl:grid-cols-3
          "
        >
          {managementModules.map((module) => (
            <ModuleCard
              key={module.collection}
              module={module}
              records={records}
            />
          ))}
        </div>
      </section>

      {/* ======================================================
          05. ACTIVITY AND PUBLICATION
      ====================================================== */}

      <div
        className="
          mt-12 grid items-start gap-6
          xl:grid-cols-[1.5fr_1fr]
        "
      >
        <RecentActivity records={records} />

        <PublicationWorkflow />
      </div>

      {/* ======================================================
          06. PRIVACY INFORMATION
      ====================================================== */}

      <div
        className="
          mt-10 flex items-start gap-3
          border-t border-[#304238] pt-6
        "
      >
        <ShieldCheck
          size={19}
          className="mt-0.5 shrink-0 text-[#B7F34A]"
          aria-hidden="true"
        />

        <p
          className="
            text-xs leading-relaxed
            text-[#A6ADA7]
          "
        >
          This dashboard is restricted to authorized
          administrators. Database access policies protect
          private drafts and administrative operations.
        </p>
      </div>
    </div>
  );
}

// ============================================================
// PAGE EXPORT
// ============================================================

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <DashboardContent />
    </Suspense>
  );
}