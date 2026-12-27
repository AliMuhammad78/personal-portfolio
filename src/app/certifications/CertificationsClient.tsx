"use client";

import { useId, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";

import {
  Award,
  GraduationCap,
  BookOpen,
  Search,
  ExternalLink,
  ChevronDown,
  ArrowRight,
  ArrowUpRight,
  Layers3,
  ShieldCheck,
  ImageIcon,
  FileCheck2,
  X,
  Clock3,
  Compass,
  Maximize2,
} from "lucide-react";

import type {
  PublicCertificateCourse,
  PublicCredentialGroup,
} from "@/lib/portfolio/public-data";

// ============================================================
// TYPES
// ============================================================

type Course = PublicCertificateCourse;

type CredentialGroup = PublicCredentialGroup;

interface CertificationsClientProps {
  groups: CredentialGroup[];
}

// ============================================================
// CERTIFICATION DATA
// ============================================================

// ============================================================
// UTILITIES
// ============================================================

function getVerificationUrl(
  url: string | null
): string | null {
  if (!url) return null;

  try {
    const parsedUrl = new URL(url);

    if (parsedUrl.protocol !== "https:") {
      return null;
    }

    return parsedUrl.href;
  } catch {
    return null;
  }
}

// ============================================================
// PUBLIC CERTIFICATE IMAGE REFERENCES
// ============================================================

function getPreviewPath(
  preview: string
): string | null {

  if (
    typeof preview !== "string" ||
    !preview.trim()
  ) {
    return null;
  }

  const candidate = preview.trim();

  // Existing public certificate images.

  if (
    candidate.startsWith("/") &&
    !candidate.startsWith("//")
  ) {

    try {

      const decoded =
        decodeURIComponent(candidate);

      if (
        decoded.startsWith("//") ||
        decoded.includes("..") ||
        decoded.includes("\\") ||
        decoded.includes("?") ||
        decoded.includes("#")
      ) {
        return null;
      }

      if (
        !decoded.startsWith("/images/certificates/") &&
        !decoded.startsWith("/documents/")
      ) {
        return null;
      }

      return /\.(jpe?g|png|webp|avif)$/i.test(
        decoded
      )
        ? candidate
        : null;

    } catch {
      return null;
    }
  }

  // Published Supabase certificate images.

  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (!supabaseUrl) {
    return null;
  }

  try {

    const asset = new URL(candidate);

    const configuredUrl =
      new URL(supabaseUrl);

    if (
      asset.origin !== configuredUrl.origin ||
      !asset.pathname.startsWith(
        "/storage/v1/object/public/portfolio-public/"
      ) ||
      asset.username ||
      asset.password
    ) {
      return null;
    }

    return /\.(jpe?g|png|webp|avif)$/i.test(
      asset.pathname
    )
      ? asset.href
      : null;

  } catch {
    return null;
  }
}

function getGroupKey(group: CredentialGroup) {
  return group.id;
}

// ============================================================
// STATUS BADGE
// ============================================================

function StatusBadge({
  status,
}: {
  status: string;
}) {
  const normalized = status.toLowerCase();

  const ongoing =
    normalized.includes("progress") ||
    normalized.includes("ongoing");

  const completed =
    normalized.includes("completed") &&
    !normalized.includes("not completed");

  return (
    <span
      className={`
        inline-flex w-fit items-center
        gap-1.5 rounded-full border
        px-3 py-1
        text-xs font-medium

        ${
          ongoing
            ? "border-amber-400/20 bg-amber-400/10 text-amber-300"
            : completed
              ? "border-[#B7F34A]/20 bg-[#B7F34A]/10 text-[#B7F34A]"
              : "border-[#304238] bg-[#101C17]/50 text-[#A6ADA7]"
        }
      `}
    >
      {ongoing ? (
        <Clock3 size={12} />
      ) : (
        <span
          className="
            h-1.5 w-1.5 rounded-full
            bg-current
          "
        />
      )}

      {status}
    </span>
  );
}

// ============================================================
// CERTIFICATE IMAGE COMPONENT
// ============================================================

function CertificateImage({
  course,
  isProgram = false,
  onPreview,
}: {
  course: Course;
  isProgram?: boolean;
  onPreview: (course: Course) => void;
}) {
  const previewPath = getPreviewPath(course.preview);

  const [failedPath, setFailedPath] =
    useState<string | null>(null);

  const imageAvailable =
    previewPath !== null &&
    previewPath !== failedPath;

  // ----------------------------------------------------------
  // Published PDF Certificate
  // ----------------------------------------------------------

  if (
    course.previewType === "pdf" &&
    course.preview
  ) {
    return (
      <a
        href={course.preview}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Open ${course.title} certificate PDF`}
        className="
          group/pdf relative flex
          aspect-[4/3]
          flex-col items-center justify-center
          gap-4 overflow-hidden
          bg-[#F4F5EF]
          px-6 py-8 text-center
          transition-colors duration-300
          hover:bg-[#E9EEE3]
        "
      >

        <div className="
          grid size-20 place-items-center
          rounded-2xl border border-[#CAD5C7]
          bg-[#1D3328]
          text-[#B7F34A]
          shadow-lg
          transition-transform duration-300
          group-hover/pdf:-translate-y-1
        ">

          <FileCheck2
            size={35}
            strokeWidth={1.5}
          />

        </div>

        <span className="
          rounded-md bg-[#1D3328]
          px-3 py-1
          text-[10px] font-semibold
          tracking-wider text-[#F4F5EF]
        ">
          PDF DOCUMENT
        </span>

        <p className="
          text-sm font-semibold
          text-[#101C17]
        ">
          View Certificate
        </p>

        <span className="
          inline-flex items-center gap-2
          text-xs text-[#536358]
        ">
          Open full document
          <ArrowUpRight size={15} />
        </span>

      </a>
    );
  }

  // ----------------------------------------------------------
  // Missing Certificate Image
  // ----------------------------------------------------------

  if (!imageAvailable || !previewPath) {
    return (
      <div
        className="
          relative flex aspect-[4/3]
          flex-col items-center justify-center

          overflow-hidden
          bg-[#15261C]
          px-5 py-8 text-center
        "
      >
        <div
          className="
            mb-4 flex h-16 w-16
            items-center justify-center
            rounded-2xl

            border border-[#304238]
            bg-[#1D3328]
            text-[#A6ADA7]
          "
        >
          {isProgram ? (
            <Award
              size={30}
              strokeWidth={1.4}
            />
          ) : (
            <ImageIcon
              size={28}
              strokeWidth={1.4}
            />
          )}
        </div>

        <p className="text-sm font-medium text-[#F4F5EF]">
          Certificate image unavailable
        </p>

        <p className="mt-2 max-w-xs text-xs text-[#A6ADA7]">
          A public certificate image has not been added
          for this credential.
        </p>
      </div>
    );
  }

  // ----------------------------------------------------------
  // Automatically Display Certificate Image
  // ----------------------------------------------------------

  return (
    <button
      type="button"
      aria-label={`Enlarge certificate: ${course.title}`}
      onClick={() => onPreview(course)}
      className="
        group/image relative block
        aspect-[4/3] w-full

        cursor-zoom-in overflow-hidden
        bg-[#F4F5EF]

        outline-none

        focus-visible:ring-2
        focus-visible:ring-inset
        focus-visible:ring-[#315A34]
      "
    >
      {/* Actual Certificate Image */}

      <Image
        src={previewPath}
        alt={`${course.title} certificate`}
        fill
        unoptimized
        loading="lazy"
        sizes={
          isProgram
            ? "(max-width: 768px) 100vw, 600px"
            : "(max-width: 640px) 100vw, (max-width: 1200px) 50vw, 33vw"
        }
        onError={() =>
          setFailedPath(previewPath)
        }
        className="
          object-contain
          p-3 sm:p-4

          transition-transform duration-500
          motion-safe:group-hover/image:scale-[1.025]
          motion-reduce:transition-none
        "
      />

      {/* Enlarge Image Control */}

      <span
        aria-hidden="true"
        className="
          absolute bottom-3 right-3
          inline-flex items-center gap-2

          rounded-lg
          border border-white/10
          bg-[#101C17]/90
          px-3 py-2

          text-[11px] font-medium
          text-[#F4F5EF]

          shadow-lg backdrop-blur-sm

          transition-colors duration-300
          group-hover/image:bg-[#1D3328]
          group-hover/image:text-[#B7F34A]
        "
      >
        <Maximize2 size={14} />

        Enlarge
      </span>
    </button>
  );
}

// ============================================================
// INDIVIDUAL CERTIFICATE CARD
// ============================================================

function CertificateCard({
  course,
  isProgram = false,
  onPreview,
}: {
  course: Course;
  isProgram?: boolean;
  onPreview: (course: Course) => void;
}) {
  const verificationUrl = getVerificationUrl(
    course.verifyUrl
  );

  return (
    <article
      className={`
        group/card overflow-hidden
        rounded-xl border

        transition-colors duration-300

        ${
          isProgram
            ? `
              grid bg-[#101C17]/40
              border-[#B7F34A]/25
              md:grid-cols-2
            `
            : `
              flex h-full flex-col
              border-[#304238]
              bg-[#101C17]/40
              hover:border-[#B7F34A]/30
            `
        }
      `}
    >
      {/* ==================================================
          AUTOMATIC CERTIFICATE IMAGE
      ================================================== */}

      <div
        className={`
          overflow-hidden

          ${
            isProgram
              ? "border-b border-[#304238] md:border-b-0 md:border-r"
              : "border-b border-[#304238]"
          }
        `}
      >
        <CertificateImage
          course={course}
          isProgram={isProgram}
          onPreview={onPreview}
        />
      </div>

      {/* ==================================================
          CERTIFICATE INFORMATION
      ================================================== */}

      <div
        className={`
          flex min-w-0 flex-1 flex-col
          ${
            isProgram
              ? "justify-center p-6 sm:p-8"
              : "p-5 sm:p-6"
          }
        `}
      >
        {/* Certificate Type */}

        <div
          className="
            mb-3 flex items-center gap-2
            text-[11px] font-medium
            text-[#B7F34A]
          "
        >
          {isProgram ? (
            <Award
              size={15}
              strokeWidth={1.7}
            />
          ) : (
            <BookOpen
              size={14}
              strokeWidth={1.7}
            />
          )}

          {isProgram
            ? "Program credential"
            : "Course certificate"}
        </div>

        {/* Certificate Title */}

        <h4
          className={`
            font-display font-semibold
            leading-snug tracking-tight
            text-[#F4F5EF]

            ${
              isProgram
                ? "text-xl sm:text-2xl"
                : "text-base"
            }
          `}
        >
          {course.title}
        </h4>

        {/* Spacer */}

        {!isProgram && (
          <div className="flex-1" />
        )}

        {/* ==================================================
            CERTIFICATE VERIFICATION
        ================================================== */}

        <div
          className="
            mt-5 flex flex-wrap items-center gap-3
            border-t border-[#304238]
            pt-4
          "
        >
          {verificationUrl ? (
            <a
              href={verificationUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Verify ${course.title}`}
              className="
                inline-flex items-center
                justify-center gap-2

                rounded-lg
                border border-[#B7F34A]/25
                bg-[#B7F34A]/8

                px-4 py-2.5

                text-xs font-semibold
                text-[#B7F34A]

                transition-colors duration-300

                hover:border-[#B7F34A]
                hover:bg-[#B7F34A]
                hover:text-[#101C17]
              "
            >
              <ShieldCheck size={15} />

              Verify Certificate

              <ExternalLink size={12} />
            </a>
          ) : (
            <span
              className="
                inline-flex items-center gap-2
                text-xs text-[#A6ADA7]
              "
            >
              <Clock3 size={14} />

              Verification link unavailable
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

// ============================================================
// CREDENTIAL GROUP CARD
// ============================================================

function CredentialCard({
  group,
  expanded,
  onToggle,
  onPreview,
}: {
  group: CredentialGroup;
  expanded: boolean;
  onToggle: () => void;
  onPreview: (course: Course) => void;
}) {
  const reduceMotion = useReducedMotion();

  const contentId = useId();

  const hasProgram = Boolean(group.credential);

  const groupRecords = Array.from(
    new Map(
      [
        ...(group.credential ? [group.credential] : []),
        ...group.courses,
      ].map((course) => [course.id, course])
    ).values()
  );

  const linkedRecords = groupRecords.filter(
    (course) => getVerificationUrl(course.verifyUrl)
  ).length;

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
      }}
      className={`
        relative overflow-hidden
        rounded-2xl border
        bg-[#1D3328]

        transition-colors duration-300

        ${
          expanded
            ? "border-[#B7F34A]/30"
            : "border-[#304238] hover:border-[#A6ADA7]/35"
        }
      `}
    >
      {/* ==================================================
          CREDENTIAL GROUP HEADER
      ================================================== */}

      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        aria-controls={contentId}
        className="
          w-full p-5 text-left
          outline-none

          focus-visible:ring-2
          focus-visible:ring-inset
          focus-visible:ring-[#B7F34A]

          sm:p-7
        "
      >
        <div className="flex items-start gap-4 sm:gap-5">

          {/* Group Icon */}

          <div
            className="
              flex h-12 w-12 shrink-0
              items-center justify-center

              rounded-xl
              border border-[#B7F34A]/15
              bg-[#B7F34A]/8
              text-[#B7F34A]

              sm:h-14 sm:w-14
            "
          >
            {hasProgram ? (
              <Award
                size={28}
                strokeWidth={1.5}
              />
            ) : (
              <Layers3
                size={26}
                strokeWidth={1.5}
              />
            )}
          </div>

          {/* Group Information */}

          <div className="min-w-0 flex-1">

            {/* Status and Credential Type */}

            <div className="flex flex-wrap items-center gap-2">

              <StatusBadge status={group.status} />

              {hasProgram && (
                <span
                  className="
                    rounded-full
                    border border-[#304238]
                    px-3 py-1
                    text-[10px]
                    text-[#A6ADA7]
                  "
                >
                  Program Credential
                </span>
              )}

            </div>

            {/* Group Title */}

            <h3
              className="
                mt-3 font-display
                text-xl font-semibold
                leading-snug tracking-tight
                text-[#F4F5EF]
                sm:text-2xl
              "
            >
              {group.title}
            </h3>

            {/* Issuer */}

            {group.issuer && (
              <p className="mt-2 text-sm text-[#A6ADA7]">
                {group.issuer}
              </p>
            )}

            {/* Group Statistics */}

            <div
              className="
                mt-4 flex flex-wrap
                gap-x-5 gap-y-2
                text-xs text-[#A6ADA7]
              "
            >
              <span className="inline-flex items-center gap-2">

                <BookOpen size={14} />

                {group.courses.length}{" "}

                {group.courses.length === 1
                  ? "course"
                  : "courses"}
              </span>

              {linkedRecords > 0 && (
                <span className="inline-flex items-center gap-2">

                  <FileCheck2
                    size={14}
                    className="text-[#B7F34A]"
                  />

                  {linkedRecords} verification{" "}

                  {linkedRecords === 1
                    ? "link"
                    : "links"}
                </span>
              )}

            </div>
          </div>

          {/* Expand and Collapse Icon */}

          <motion.div
            animate={{
              rotate: expanded ? 180 : 0,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.25,
            }}
            className="
              flex h-8 w-8 shrink-0
              items-center justify-center

              rounded-lg
              border border-[#304238]
              bg-[#101C17]/40
              text-[#A6ADA7]
            "
          >
            <ChevronDown size={17} />
          </motion.div>

        </div>
      </button>

      {/* ==================================================
          CERTIFICATE GALLERY — EXPANDED BY DEFAULT
      ================================================== */}

      <AnimatePresence initial={false}>

        {expanded && (
          <motion.div
            id={contentId}
            initial={
              reduceMotion
                ? false
                : { height: 0, opacity: 0 }
            }
            animate={{
              height: "auto",
              opacity: 1,
            }}
            exit={
              reduceMotion
                ? { opacity: 1 }
                : { height: 0, opacity: 0 }
            }
            transition={{
              duration: reduceMotion ? 0 : 0.3,
              ease: "easeInOut",
            }}
            className="overflow-hidden"
          >
            <div
              className="
                space-y-8
                border-t border-[#304238]
                p-5 sm:p-7
              "
            >
              {/* ==============================================
                  MAIN SPECIALIZATION CERTIFICATE
              ============================================== */}

              {group.credential && (
                <section>

                  <p
                    className="
                      mb-4 flex items-center gap-2
                      text-xs font-semibold
                      uppercase tracking-wider
                      text-[#B7F34A]
                    "
                  >
                    <GraduationCap size={17} />

                    Program Certificate
                  </p>

                  <CertificateCard
                    course={group.credential}
                    isProgram
                    onPreview={onPreview}
                  />

                </section>
              )}

              {/* ==============================================
                  INDIVIDUAL COURSE CERTIFICATES
              ============================================== */}

              {group.courses.length > 0 && (
                <section>

                  <div
                    className="
                      mb-5 flex flex-wrap
                      items-center justify-between gap-3
                    "
                  >
                    <p
                      className="
                        flex items-center gap-2
                        text-xs font-semibold
                        uppercase tracking-wider
                        text-[#F4F5EF]
                      "
                    >
                      <BookOpen
                        size={15}
                        className="text-[#B7F34A]"
                      />

                      Individual Courses
                    </p>

                    <span className="text-xs text-[#A6ADA7]">
                      {group.courses.length} records
                    </span>
                  </div>

                  {/* Responsive Certificate Image Grid */}

                  <div
                    className="
                      grid gap-5
                      sm:grid-cols-2
                      xl:grid-cols-3
                    "
                  >
                    {group.courses.map((course) => (
                      <CertificateCard
                        key={course.id}
                        course={course}
                        onPreview={onPreview}
                      />
                    ))}
                  </div>

                </section>
              )}

              {/* No Certificates Added Yet */}

              {!group.credential &&
                group.courses.length === 0 && (
                  <div
                    className="
                      rounded-xl
                      border border-dashed border-[#304238]
                      bg-[#101C17]/40
                      px-6 py-8 text-center
                    "
                  >
                    <Clock3
                      size={25}
                      className="mx-auto mb-3 text-[#A6ADA7]"
                    />

                    <p className="text-sm text-[#F4F5EF]">
                      No certificate records published yet
                    </p>

                    <p className="mt-2 text-xs text-[#A6ADA7]">
                      Certificate records can be added as they become available.
                    </p>

                  </div>
                )}

            </div>
          </motion.div>
        )}

      </AnimatePresence>
    </motion.article>
  );
}

// ============================================================
// MAIN CERTIFICATIONS PAGE
// ============================================================

export default function CertificationsClient({
  groups,
}: CertificationsClientProps) {

  // ==========================================================
  // Dynamic Certification Statistics
  // ==========================================================

  const categories = Array.from(
    new Set(groups.map((group) => group.category))
  ).sort();

  const statuses = Array.from(
    new Set(groups.map((group) => group.status))
  ).sort();

  const uniqueRecords = Array.from(
    new Map(
      groups
        .flatMap((group) => [
          ...(group.credential ? [group.credential] : []),
          ...group.courses,
        ])
        .map((course) => [course.id, course])
    ).values()
  );

  const programCount = groups.filter(
    (group) => group.credential !== null
  ).length;

  const uniqueCourseCount = new Set(
    groups.flatMap((group) =>
      group.courses.map((course) => course.id)
    )
  ).size;

  const verificationCount = uniqueRecords.filter(
    (course) =>
      getVerificationUrl(course.verifyUrl) !== null
  ).length;

  const reduceMotion = useReducedMotion();

  // ----------------------------------------------------------
  // Search and Filter State
  // ----------------------------------------------------------

  const [search, setSearch] = useState("");

  const [activeCategory, setActiveCategory] =
    useState("all");

  const [activeStatus, setActiveStatus] =
    useState("all");

  const [expandedGroups, setExpandedGroups] = useState<
    Record<string, boolean>
  >({});

  // ----------------------------------------------------------
  // Certificate Image Dialog
  // ----------------------------------------------------------

  const dialogRef = useRef<HTMLDialogElement>(null);

  const [selectedCertificate, setSelectedCertificate] =
    useState<Course | null>(null);

  const [previewState, setPreviewState] = useState<
    "loading" | "loaded" | "error"
  >("loading");

  // ----------------------------------------------------------
  // Search and Filter Logic
  // ----------------------------------------------------------

  const normalizedSearch = search.trim().toLowerCase();

  const filteredGroups = groups
    .filter(
      (group) =>
        activeCategory === "all" ||
        group.category === activeCategory
    )
    .filter(
      (group) =>
        activeStatus === "all" ||
        group.status === activeStatus
    )
    .flatMap((group): CredentialGroup[] => {
      if (!normalizedSearch) {
        return [group];
      }

      const groupMatches = [
        group.title,
        group.category,
        group.issuer ?? "",
        group.status,
      ].some((value) =>
        value.toLowerCase().includes(normalizedSearch)
      );

      if (groupMatches) {
        return [group];
      }

      const matchingCredential =
        group.credential?.title
          .toLowerCase()
          .includes(normalizedSearch)
          ? group.credential
          : null;

      const matchingCourses = group.courses.filter(
        (course) =>
          course.title
            .toLowerCase()
            .includes(normalizedSearch)
      );

      if (!matchingCredential && matchingCourses.length === 0) {
        return [];
      }

      return [
        {
          ...group,
          credential: matchingCredential,
          courses: matchingCourses,
        },
      ];
    });

  const visibleCategories = Array.from(
    new Set(
      filteredGroups.map((group) => group.category)
    )
  );

  const visibleRecordCount = new Set(
    filteredGroups.flatMap((group) => [
      ...(group.credential
        ? [group.credential.id]
        : []),
      ...group.courses.map((course) => course.id),
    ])
  ).size;

  const hasActiveFilters =
    normalizedSearch.length > 0 ||
    activeCategory !== "all" ||
    activeStatus !== "all";

  const previewPath = selectedCertificate
    ? getPreviewPath(selectedCertificate.preview)
    : null;

  const selectedVerificationUrl = selectedCertificate
    ? getVerificationUrl(selectedCertificate.verifyUrl)
    : null;

  // ----------------------------------------------------------
  // All Groups Expanded by Default
  // ----------------------------------------------------------

  function isExpanded(group: CredentialGroup) {
    return expandedGroups[getGroupKey(group)] ?? true;
  }

  function toggleGroup(group: CredentialGroup) {
    const key = getGroupKey(group);

    setExpandedGroups((previous) => ({
      ...previous,
      [key]: !(previous[key] ?? true),
    }));
  }

  function expandAll() {
    setExpandedGroups((previous) => ({
      ...previous,
      ...Object.fromEntries(
        filteredGroups.map((group) => [
          getGroupKey(group),
          true,
        ])
      ),
    }));
  }

  function collapseAll() {
    setExpandedGroups((previous) => ({
      ...previous,
      ...Object.fromEntries(
        filteredGroups.map((group) => [
          getGroupKey(group),
          false,
        ])
      ),
    }));
  }

  // ----------------------------------------------------------
  // Reset Search and Filters
  // ----------------------------------------------------------

  function resetFilters() {
    setSearch("");
    setActiveCategory("all");
    setActiveStatus("all");
    setExpandedGroups({});
  }

  // ----------------------------------------------------------
  // Open Full Certificate Image
  // ----------------------------------------------------------

  function openPreview(course: Course) {
    if (!getPreviewPath(course.preview)) return;

    setPreviewState("loading");

    setSelectedCertificate(course);

    if (!dialogRef.current?.open) {
      dialogRef.current?.showModal();
    }
  }

  function closePreview() {
    dialogRef.current?.close();
  }

  // ----------------------------------------------------------
  // Certification Statistics
  // ----------------------------------------------------------

  const stats = [
    {
      title: "Program Credentials",
      value: programCount,
      icon: Award,
    },
    {
      title: "Individual Course Records",
      value: uniqueCourseCount,
      icon: BookOpen,
    },
    {
      title: "Verification Links",
      value: verificationCount,
      icon: ShieldCheck,
    },
    {
      title: "Learning Categories",
      value: categories.length,
      icon: Layers3,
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
          01. HERO SECTION
      ==================================================== */}

      <section
        className="
          relative isolate overflow-hidden
          border-b border-[#304238]
        "
      >
        {/* Background Effects */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute inset-0 -z-10
            bg-[radial-gradient(ellipse_at_top_right,rgba(183,243,74,0.08),transparent_55%)]
          "
        />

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
            lg:grid-cols-[1fr_0.65fr]
            lg:py-24
          "
        >
          {/* Hero Content */}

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
              Professional Development
            </p>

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
              Certifications &

              <span className="block text-[#B7F34A]">
                Credentials.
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
              A collection of specializations, professional
              certificates and individual courses reflecting my
              continuous learning across artificial intelligence,
              data science, software engineering and computing.
            </p>

            {/* Hero Actions */}

            <div className="mt-8 flex flex-wrap gap-3">

              <a
                href="#credential-explorer"
                className="
                  button primary
                  inline-flex items-center gap-2
                "
              >
                Explore Credentials

                <ArrowRight size={17} />
              </a>

              <Link
                href="/skills"
                className="
                  button secondary
                  inline-flex items-center gap-2
                "
              >
                View Technical Skills

                <ArrowUpRight size={17} />
              </Link>

            </div>
          </motion.div>

          {/* ==================================================
              CREDENTIAL ILLUSTRATION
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
              delay: reduceMotion ? 0 : 0.15,
            }}
            className="relative mx-auto w-full max-w-sm"
          >
            <div
              aria-hidden="true"
              className="
                absolute inset-12
                rounded-full bg-[#B7F34A]/7
                blur-3xl
              "
            />

            <div
              aria-hidden="true"
              className="
                absolute inset-x-6 bottom-3 top-3
                rotate-6 rounded-3xl
                border border-[#304238]
                bg-[#15261C]
              "
            />

            <div
              aria-hidden="true"
              className="
                absolute inset-x-6 bottom-3 top-3
                -rotate-6 rounded-3xl
                border border-[#304238]
                bg-[#15261C]
              "
            />

            <div
              className="
                relative rounded-3xl
                border border-[#304238]
                bg-[#1D3328]
                px-8 py-12 text-center
              "
            >
              <div
                className="
                  mx-auto flex h-24 w-24
                  items-center justify-center

                  rounded-full
                  border border-[#B7F34A]/20
                  bg-[#B7F34A]/8
                "
              >
                <Award
                  size={52}
                  strokeWidth={1.2}
                  className="text-[#B7F34A]"
                />
              </div>

              <p
                className="
                  mt-7 font-display
                  text-5xl font-semibold
                  tracking-tight text-[#F4F5EF]
                "
              >
                {uniqueRecords.length}
              </p>

              <p className="mt-2 text-sm text-[#A6ADA7]">
                Unique credential records
              </p>

              <div
                className="
                  mt-7 flex items-center justify-center gap-2
                  border-t border-[#304238]
                  pt-6 text-xs text-[#B7F34A]
                "
              >
                <ShieldCheck size={17} />

                Issuer verification links
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ====================================================
          02. CREDENTIAL STATISTICS
      ==================================================== */}

      <section
        className="
          section-container mx-auto
          py-10 sm:py-14
        "
      >
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">

          {stats.map((stat, index) => {
            const Icon = stat.icon;

            return (
              <motion.article
                key={stat.title}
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
                className="
                  rounded-2xl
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

                <p
                  className="
                    font-display
                    text-3xl font-semibold
                    tracking-tight text-[#F4F5EF]
                    sm:text-4xl
                  "
                >
                  {stat.value}
                </p>

                <p
                  className="
                    mt-3 text-xs leading-relaxed
                    text-[#A6ADA7]
                    sm:text-sm
                  "
                >
                  {stat.title}
                </p>

              </motion.article>
            );
          })}
        </div>
      </section>

      {/* ====================================================
          03. CREDENTIAL EXPLORER
      ==================================================== */}

      <section
        id="credential-explorer"
        className="
          section-container mx-auto
          scroll-mt-28
          pb-16 pt-8 sm:pb-20
        "
      >
        {/* Section Heading */}

        <div className="mb-9">

          <p className="eyebrow">
            Credential Library
          </p>

          <h2
            className="
              mt-3 font-display text-3xl
              font-semibold tracking-tight
              text-[#F4F5EF]
              sm:text-4xl
            "
          >
            Explore my certifications

            <span className="text-[#B7F34A]">
              .
            </span>
          </h2>

          <p
            className="
              mt-4 max-w-2xl
              text-sm leading-relaxed
              text-[#A6ADA7]
              sm:text-base
            "
          >
            Browse program credentials and their individual
            course certificates. Select any certificate image
            to inspect it in full size or use its verification
            link to visit the issuer.
          </p>

        </div>

        {/* ==================================================
            SEARCH AND FILTERS
        ================================================== */}

        <div
          className="
            mb-7 rounded-2xl
            border border-[#304238]
            bg-[#15261C]
            p-5 sm:p-6
          "
        >
          <div className="grid gap-4 lg:grid-cols-[1fr_210px]">

            {/* Search Field */}

            <div className="relative">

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
                aria-label="Search certifications"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setExpandedGroups({});
                }}
                placeholder="Search courses, specializations, issuers..."
                className="
                  w-full rounded-xl
                  border border-[#304238]
                  bg-[#101C17]

                  py-3.5 pl-12 pr-11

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
                  aria-label="Clear certificate search"
                  onClick={() => {
                    setSearch("");
                    setExpandedGroups({});
                  }}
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

            {/* Status Filter */}

            <select
              aria-label="Filter certificate status"
              value={activeStatus}
              onChange={(event) => {
                setActiveStatus(event.target.value);
                setExpandedGroups({});
              }}
              className="
                w-full rounded-xl
                border border-[#304238]
                bg-[#101C17]
                px-4 py-3.5
                text-sm text-[#F4F5EF]
                outline-none
                focus:border-[#B7F34A]
              "
            >
              <option value="all">
                All Statuses
              </option>

              {statuses.map((status) => (
                <option
                  key={status}
                  value={status}
                >
                  {status}
                </option>
              ))}
            </select>

          </div>

          {/* Category Filters */}

          <div
            aria-label="Certificate category filters"
            className="
              mt-5 flex flex-wrap gap-2
              border-t border-[#304238]
              pt-5
            "
          >
            <button
              type="button"
              aria-pressed={activeCategory === "all"}
              onClick={() => {
                setActiveCategory("all");
                setExpandedGroups({});
              }}
              className={`
                rounded-lg border
                px-4 py-2.5
                text-xs font-medium
                transition-colors

                ${
                  activeCategory === "all"
                    ? "border-[#B7F34A]/30 bg-[#B7F34A]/10 text-[#B7F34A]"
                    : "border-[#304238] text-[#A6ADA7] hover:bg-[#263E31]"
                }
              `}
            >
              All Categories
            </button>

            {categories.map((category) => (
              <button
                key={category}
                type="button"
                aria-pressed={activeCategory === category}
                onClick={() => {
                  setActiveCategory(category);
                  setExpandedGroups({});
                }}
                className={`
                  rounded-lg border
                  px-4 py-2.5
                  text-xs font-medium
                  transition-colors

                  ${
                    activeCategory === category
                      ? "border-[#B7F34A]/30 bg-[#B7F34A]/10 text-[#B7F34A]"
                      : "border-[#304238] text-[#A6ADA7] hover:bg-[#263E31]"
                  }
                `}
              >
                {category}
              </button>
            ))}

          </div>
        </div>

        {/* ==================================================
            RESULTS TOOLBAR
        ================================================== */}

        <div
          className="
            mb-10 flex flex-wrap
            items-center justify-between gap-4
          "
        >
          <p
            aria-live="polite"
            className="text-sm text-[#A6ADA7]"
          >
            Showing{" "}

            <strong className="font-medium text-[#F4F5EF]">
              {visibleRecordCount}
            </strong>

            {" "}certificate records across{" "}

            <strong className="font-medium text-[#F4F5EF]">
              {filteredGroups.length}
            </strong>

            {" "}groups
          </p>

          <div className="flex flex-wrap items-center gap-4">

            {/* Reset Filters */}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="
                  inline-flex items-center gap-1.5
                  text-xs text-[#B7F34A]
                  hover:underline
                "
              >
                <X size={14} />

                Reset Filters
              </button>
            )}

            {/* Expand and Collapse Controls */}

            {filteredGroups.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={expandAll}
                  className="
                    rounded-lg border border-[#304238]
                    bg-[#15261C] px-3 py-2
                    text-xs text-[#A6ADA7]
                    transition-colors
                    hover:text-[#B7F34A]
                  "
                >
                  Expand All
                </button>

                <button
                  type="button"
                  onClick={collapseAll}
                  className="
                    rounded-lg border border-[#304238]
                    bg-[#15261C] px-3 py-2
                    text-xs text-[#A6ADA7]
                    transition-colors
                    hover:text-[#B7F34A]
                  "
                >
                  Collapse All
                </button>
              </>
            )}

          </div>
        </div>

        {/* ==================================================
            CATEGORIZED CERTIFICATE GALLERY
        ================================================== */}

        {filteredGroups.length > 0 ? (
          <div className="space-y-12">

            {visibleCategories.map((category) => {
              const categoryGroups =
                filteredGroups.filter(
                  (group) => group.category === category
                );

              return (
                <section key={category}>

                  {/* Category Heading */}

                  <div
                    className="
                      mb-5 flex items-center
                      justify-between gap-4
                    "
                  >
                    <div className="flex items-center gap-3">

                      <div
                        className="
                          h-6 w-1 rounded-full
                          bg-[#B7F34A]
                        "
                      />

                      <h2
                        className="
                          font-display text-xl
                          font-semibold tracking-tight
                          text-[#F4F5EF]
                          sm:text-2xl
                        "
                      >
                        {category}
                      </h2>

                    </div>

                    <span
                      className="
                        shrink-0 font-mono text-xs
                        text-[#A6ADA7]
                      "
                    >
                      {categoryGroups.length} groups
                    </span>

                  </div>

                  {/* Certification Groups */}

                  <div className="space-y-5">

                    <AnimatePresence>

                      {categoryGroups.map((group) => (
                        <CredentialCard
                          key={getGroupKey(group)}
                          group={group}
                          expanded={isExpanded(group)}
                          onToggle={() =>
                            toggleGroup(group)
                          }
                          onPreview={openPreview}
                        />
                      ))}

                    </AnimatePresence>
                  </div>
                </section>
              );
            })}

          </div>
        ) : (
          /* ================================================
              EMPTY SEARCH RESULTS
          ================================================ */

          <div
            className="
              rounded-2xl
              border border-dashed border-[#304238]
              bg-[#15261C]
              p-16 text-center
            "
          >
            <Search
              size={38}
              strokeWidth={1.3}
              className="mx-auto text-[#A6ADA7]"
            />

            <h3
              className="
                mt-5 font-display text-xl
                text-[#F4F5EF]
              "
            >
              No matching credentials
            </h3>

            <p className="mt-3 text-sm text-[#A6ADA7]">
              Try a different keyword or change the filters.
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
            VERIFICATION INFORMATION
        ================================================== */}

        <div
          className="
            mt-10 flex items-start gap-4
            rounded-xl
            border border-[#304238]
            bg-[#15261C] p-5
          "
        >
          <ShieldCheck
            size={23}
            className="mt-0.5 shrink-0 text-[#B7F34A]"
          />

          <div>

            <h3 className="text-sm font-medium text-[#F4F5EF]">
              Credential Verification
            </h3>

            <p
              className="
                mt-2 text-xs leading-relaxed
                text-[#A6ADA7]
                sm:text-sm
              "
            >
              Where available, verification buttons open the
              corresponding certificate verification page.
              Credentials without verification links are
              identified separately.
            </p>

          </div>
        </div>
      </section>

      {/* ====================================================
          04. CONTINUOUS LEARNING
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
          <div
            className="
              relative overflow-hidden
              rounded-2xl
              border border-[#304238]
              bg-[#1D3328]
              p-7 sm:p-10
            "
          >
            <div
              aria-hidden="true"
              className="
                pointer-events-none absolute inset-0
                bg-[radial-gradient(ellipse_at_top_right,rgba(183,243,74,0.06),transparent_60%)]
              "
            />

            <div
              className="
                relative grid items-center gap-8
                lg:grid-cols-[1fr_auto]
              "
            >
              <div>

                <Compass
                  size={32}
                  strokeWidth={1.5}
                  className="mb-6 text-[#B7F34A]"
                />

                <h2
                  className="
                    font-display text-3xl
                    font-semibold tracking-tight
                    text-[#F4F5EF]
                  "
                >
                  Learning beyond the classroom

                  <span className="text-[#B7F34A]">
                    .
                  </span>
                </h2>

                <p
                  className="
                    mt-4 max-w-2xl
                    text-sm leading-relaxed
                    text-[#A6ADA7]
                    sm:text-base
                  "
                >
                  My professional learning continues alongside
                  my university education, with a current focus
                  on advanced computer vision, agentic AI,
                  DevOps, MLOps and LLMOps.
                </p>

              </div>

              <div className="flex flex-wrap gap-3">

                <Link
                  href="/education"
                  className="
                    button secondary
                    inline-flex items-center gap-2
                  "
                >
                  Academic Journey

                  <ArrowUpRight size={16} />
                </Link>

                <Link
                  href="/projects"
                  className="
                    button primary
                    inline-flex items-center gap-2
                  "
                >
                  Practical Projects

                  <ArrowRight size={16} />
                </Link>

              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================
          05. FULL-SIZE CERTIFICATE IMAGE DIALOG
      ==================================================== */}

      <dialog
        ref={dialogRef}
        aria-labelledby="certificate-preview-title"
        onClose={() => {
          setSelectedCertificate(null);
          setPreviewState("loading");
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closePreview();
          }
        }}
        className="
          fixed inset-0 m-auto
          max-h-[94vh] w-[95vw] max-w-5xl

          overflow-y-auto rounded-2xl
          border border-[#304238]
          bg-[#101C17]
          p-0 text-[#F4F5EF]

          shadow-2xl

          backdrop:bg-black/80
          backdrop:backdrop-blur-md
        "
      >
        {/* ==================================================
            DIALOG HEADER
        ================================================== */}

        <div
          className="
            sticky top-0 z-10
            flex items-start justify-between gap-4

            border-b border-[#304238]
            bg-[#1D3328]

            p-5 sm:p-6
          "
        >
          <div>

            <p
              className="
                mb-2 text-xs font-medium
                uppercase tracking-wider
                text-[#B7F34A]
              "
            >
              Certificate Viewer
            </p>

            <h3
              id="certificate-preview-title"
              className="
                font-display text-lg font-semibold
                leading-snug sm:text-xl
              "
            >
              {selectedCertificate?.title ??
                "Certificate Viewer"}
            </h3>

          </div>

          {/* Close Dialog */}

          <button
            type="button"
            autoFocus
            aria-label="Close certificate viewer"
            onClick={closePreview}
            className="
              rounded-lg
              border border-[#304238]
              bg-[#101C17]
              p-2.5

              text-[#A6ADA7]
              transition-colors
              hover:text-[#F4F5EF]
            "
          >
            <X size={20} />
          </button>

        </div>

        {/* ==================================================
            FULL CERTIFICATE IMAGE
        ================================================== */}

        <div className="p-4 sm:p-6">

          {/* Loading Animation */}

          {previewState === "loading" && previewPath && (
            <div
              className="
                flex items-center justify-center
                gap-3 py-4 text-sm
                text-[#A6ADA7]
              "
            >
              <div
                role="status"
                aria-label="Loading certificate image"
                className="
                  h-6 w-6 animate-spin rounded-full
                  border-2 border-[#304238]
                  border-t-[#B7F34A]
                  motion-reduce:animate-none
                "
              />

              Loading certificate...
            </div>
          )}

          {/* Actual Image */}

          {previewPath && previewState !== "error" && (
            <div
              className="
                overflow-hidden rounded-xl
                border border-[#304238]
                bg-[#F4F5EF]
                p-2 sm:p-4
              "
            >
              <Image
                key={previewPath}
                src={previewPath}
                alt={
                  selectedCertificate?.title ??
                  "Certificate"
                }
                width={1200}
                height={850}
                unoptimized
                loading="eager"
                onLoad={() =>
                  setPreviewState("loaded")
                }
                onError={() =>
                  setPreviewState("error")
                }
                className="
                  mx-auto h-auto
                  max-h-[65vh]
                  w-auto max-w-full
                  object-contain
                "
              />
            </div>
          )}

          {/* Missing Certificate Fallback */}

          {(previewState === "error" || !previewPath) && (
            <div
              className="
                rounded-xl
                border border-dashed border-[#304238]
                bg-[#15261C]
                px-6 py-16 text-center
              "
            >
              <ImageIcon
                size={36}
                strokeWidth={1.4}
                className="mx-auto text-[#A6ADA7]"
              />

              <h4
                className="
                  mt-4 font-display text-lg
                  text-[#F4F5EF]
                "
              >
                Certificate image unavailable
              </h4>

              <p className="mt-3 text-sm text-[#A6ADA7]">
                A public preview image has not been added
                for this credential.
              </p>

            </div>
          )}
        </div>

        {/* ==================================================
            DIALOG FOOTER
        ================================================== */}

        <div
          className="
            flex flex-wrap items-center
            justify-between gap-4
            border-t border-[#304238]
            px-5 py-4 sm:px-6
          "
        >
          <div className="flex flex-wrap gap-3">

            {/* Open Original Image */}

            {previewState === "loaded" && previewPath && (
              <a
                href={previewPath}
                target="_blank"
                rel="noopener noreferrer"
                className="
                  button secondary
                  inline-flex items-center gap-2
                "
              >
                Open Full Image

                <ArrowUpRight size={16} />
              </a>
            )}

            {/* Verify Certificate */}

            {selectedVerificationUrl && (
              <a
                href={selectedVerificationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="
                  button primary
                  inline-flex items-center gap-2
                "
              >
                <ShieldCheck size={17} />

                Verify Certificate
              </a>
            )}

          </div>

          {/* Close Button */}

          <button
            type="button"
            onClick={closePreview}
            className="
              px-3 py-2 text-sm
              text-[#A6ADA7]
              hover:text-[#F4F5EF]
            "
          >
            Close
          </button>

        </div>
      </dialog>

    </div>
  );
}