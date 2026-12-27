import {
  CircleCheck,
  FilePenLine,
  Clock,
  Globe,
  CircleAlert,
} from "lucide-react";

import type {
  LucideIcon,
} from "lucide-react";

import type {
  JsonValue,
  PortfolioContentItem,
} from "@/lib/portfolio/types";

// ============================================================
// 01. CONTENT STATUS TYPES
// ============================================================

export type ContentStatusValue =
  | "draft"
  | "published"
  | "unpublished-changes"
  | "published-only"
  | "empty";

type ContentVersions = Pick<
  PortfolioContentItem,
  "draft" | "published"
>;

// ============================================================
// 02. STATUS CONFIGURATION
// ============================================================

interface StatusConfiguration {
  label: string;

  description: string;

  icon: LucideIcon;

  className: string;
}

const STATUS_CONFIG: Record<
  ContentStatusValue,
  StatusConfiguration
> = {
  draft: {
    label: "Private Draft",

    description:
      "This content has been saved privately and is not publicly available.",

    icon: FilePenLine,

    className: `
      border-[#F5C66B]/25
      bg-[#F5C66B]/10
      text-[#F5C66B]
    `,
  },

  published: {
    label: "Published",

    description:
      "The latest saved content matches the currently published version.",

    icon: CircleCheck,

    className: `
      border-[#B7F34A]/25
      bg-[#B7F34A]/10
      text-[#B7F34A]
    `,
  },

  "unpublished-changes": {
    label: "Unpublished Changes",

    description:
      "The private draft contains changes that are not yet visible on the public website.",

    icon: Clock,

    className: `
      border-[#AACAF5]/25
      bg-[#AACAF5]/10
      text-[#AACAF5]
    `,
  },

  "published-only": {
    label: "Published · No Draft",

    description:
      "A published version exists, but there is no editable private draft.",

    icon: Globe,

    className: `
      border-[#B7F34A]/25
      bg-[#B7F34A]/10
      text-[#B7F34A]
    `,
  },

  empty: {
    label: "No Content",

    description:
      "Neither a private draft nor a published version exists.",

    icon: CircleAlert,

    className: `
      border-[#304238]
      bg-[#101C17]
      text-[#A6ADA7]
    `,
  },
};

// ============================================================
// 03. DEEP JSON COMPARISON
// ============================================================

// Compares actual content rather than timestamps.
//
// Object key ordering does not affect the result.
// Array ordering remains significant.

function areJsonValuesEqual(
  first: JsonValue,

  second: JsonValue
): boolean {
  // Identical primitive values.

  if (first === second) {
    return true;
  }

  // Different primitive values or incompatible types.

  if (
    first === null ||
    second === null ||
    typeof first !== "object" ||
    typeof second !== "object"
  ) {
    return false;
  }

  // Compare arrays.

  if (
    Array.isArray(first) ||
    Array.isArray(second)
  ) {
    if (
      !Array.isArray(first) ||
      !Array.isArray(second)
    ) {
      return false;
    }

    if (
      first.length !== second.length
    ) {
      return false;
    }

    return first.every(
      (value, index) =>
        areJsonValuesEqual(
          value,

          second[index]
        )
    );
  }

  // Compare JSON objects.

  const firstKeys =
    Object.keys(first);

  const secondKeys =
    Object.keys(second);

  if (
    firstKeys.length !==
    secondKeys.length
  ) {
    return false;
  }

  return firstKeys.every((key) => {
    const exists =
      Object.prototype.hasOwnProperty.call(
        second,
        key
      );

    if (!exists) {
      return false;
    }

    return areJsonValuesEqual(
      first[key],

      second[key]
    );
  });
}

// ============================================================
// 04. DETERMINE ACTUAL CONTENT STATUS
// ============================================================

export function getContentStatus({
  draft,

  published,
}: ContentVersions): ContentStatusValue {
  // Neither version exists.

  if (
    !draft &&
    !published
  ) {
    return "empty";
  }

  // Only a private draft exists.

  if (
    draft &&
    !published
  ) {
    return "draft";
  }

  // Only a published version exists.

  if (
    !draft &&
    published
  ) {
    return "published-only";
  }

  // Compare both versions.

  if (
    draft &&
    published
  ) {
    const sameContent =
      areJsonValuesEqual(
        draft.data,

        published.data
      );

    const sameDisplayOrder =
      draft.sort_order ===
      published.sort_order;

    if (
      sameContent &&
      sameDisplayOrder
    ) {
      return "published";
    }

    return "unpublished-changes";
  }

  return "empty";
}

// ============================================================
// 05. STATUS LABEL UTILITY
// ============================================================

export function getContentStatusLabel(
  status: ContentStatusValue
): string {
  return STATUS_CONFIG[status].label;
}

// ============================================================
// 06. COMPONENT PROPERTIES
// ============================================================

interface ContentStatusProps {
  item: ContentVersions;

  showDescription?: boolean;

  size?: "sm" | "md";

  className?: string;
}

// ============================================================
// 07. MAIN CONTENT STATUS COMPONENT
// ============================================================

export default function ContentStatus({
  item,

  showDescription = false,

  size = "sm",

  className = "",
}: ContentStatusProps) {
  const status =
    getContentStatus(item);

  const configuration =
    STATUS_CONFIG[status];

  const Icon =
    configuration.icon;

  return (
    <div
      className={`
        min-w-0
        ${className}
      `}
    >
      {/* ======================================================
          STATUS BADGE
      ====================================================== */}

      <span
        title={configuration.description}

        className={`
          inline-flex max-w-full
          items-center gap-1.5

          rounded-lg border
          font-medium

          transition-colors duration-300

          ${
            size === "md"
              ? "px-3 py-2 text-xs"
              : "px-2.5 py-1.5 text-[11px]"
          }

          ${configuration.className}
        `}
      >
        <Icon
          size={
            size === "md"
              ? 15
              : 13
          }

          strokeWidth={1.8}

          aria-hidden="true"

          className="shrink-0"
        />

        <span className="leading-relaxed">
          {configuration.label}
        </span>
      </span>

      {/* ======================================================
          OPTIONAL STATUS DESCRIPTION
      ====================================================== */}

      {showDescription && (
        <p
          className="
            mt-2 max-w-md

            text-xs leading-relaxed

            text-[#A6ADA7]
          "
        >
          {configuration.description}
        </p>
      )}
    </div>
  );
}

// ============================================================
// 08. STATUS LEGEND
// ============================================================

// Useful inside administrative collection pages
// when explaining the publication workflow.

export function ContentStatusLegend() {
  const statuses: ContentStatusValue[] = [
    "draft",
    "published",
    "unpublished-changes",
    "published-only",
  ];

  return (
    <section
      aria-label="Publication status guide"

      className="
        rounded-2xl
        border border-[#304238]

        bg-[#1D3328]

        p-5 sm:p-6
      "
    >
      <h2
        className="
          text-sm font-semibold
          text-[#F4F5EF]
        "
      >
        Publication Status
      </h2>

      <div
        className="
          mt-5 grid gap-x-6
          gap-y-5

          sm:grid-cols-2
          xl:grid-cols-4
        "
      >
        {statuses.map((status) => {
          const configuration =
            STATUS_CONFIG[status];

          const Icon =
            configuration.icon;

          return (
            <div key={status}>

              <span
                className={`
                  inline-flex
                  items-center gap-1.5

                  rounded-lg border
                  px-2.5 py-1.5

                  text-[11px]
                  font-medium

                  ${configuration.className}
                `}
              >
                <Icon
                  size={13}

                  aria-hidden="true"
                />

                {configuration.label}
              </span>

              <p
                className="
                  mt-3 text-xs
                  leading-relaxed
                  text-[#A6ADA7]
                "
              >
                {configuration.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

// ============================================================
// END OF CONTENT STATUS COMPONENT
// ============================================================