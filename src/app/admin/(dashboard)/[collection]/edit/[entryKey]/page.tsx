import Link from "next/link";

import { Suspense } from "react";

import {
  notFound,
  unstable_rethrow,
} from "next/navigation";

import { connection } from "next/server";

import type { Metadata } from "next";

import {
  ArrowLeft,
  CircleAlert,
  RotateCcw,
  Lock,
  Globe,
} from "lucide-react";

import { requireAdmin } from "@/lib/auth";

import {
  isPortfolioCollection,
} from "@/lib/portfolio/types";

import type {
  PortfolioCollection,
  PortfolioContentItem,
} from "@/lib/portfolio/types";

import {
  entryKeySchema,
} from "@/lib/portfolio/validation";

import {
  getAdminContentItem,
} from "@/lib/portfolio/queries";

import {
  getEditorConfiguration,
} from "@/lib/portfolio/editor-config";

import {
  ADMIN_COLLECTION_META,
} from "@/components/admin/CollectionHeader";

import ContentEditor from
  "@/components/admin/ContentEditor";

import ContentStatus from
  "@/components/admin/ContentStatus";

// ============================================================
// 01. PAGE PROPERTIES
// ============================================================

interface EditContentPageProps {
  params: Promise<{
    collection: string;

    entryKey: string;
  }>;
}

// ============================================================
// 02. PAGE METADATA
// ============================================================

export const metadata: Metadata = {
  title: "Edit Content | Portfolio Administration",

  description:
    "Edit private portfolio content.",

  robots: {
    index: false,

    follow: false,
  },
};

// ============================================================
// 03. CONTENT TITLE UTILITY
// ============================================================

function getContentTitle(
  item: PortfolioContentItem
): string {
  const data =
    item.draft?.data ??
    item.published?.data;

  if (data) {
    const possibleTitles = [
      data.title,

      data.name,

      data.degree,

      data.siteTitle,
    ];

    for (const title of possibleTitles) {
      if (
        typeof title === "string" &&
        title.trim().length > 0
      ) {
        return title;
      }
    }
  }

  return item.entry_key
    .replace(/[-_]+/g, " ")
    .replace(
      /\b\w/g,

      (character) =>
        character.toUpperCase()
    );
}

// ============================================================
// 04. EDITOR LOADING STATE
// ============================================================

function EditContentLoading() {
  return (
    <div
      role="status"

      aria-label="Loading existing content"

      className="
        mx-auto max-w-[1200px]

        px-4 py-8

        sm:px-6 lg:px-10
      "
    >
      <div
        aria-hidden="true"

        className="
          space-y-7

          animate-pulse
          motion-reduce:animate-none
        "
      >

        {/* Header Placeholder */}

        <div
          className="
            rounded-3xl
            border border-[#304238]

            bg-[#1D3328]

            p-6 sm:p-8
          "
        >
          <div
            className="
              h-4 w-36
              rounded bg-[#304238]
            "
          />

          <div
            className="
              mt-6 h-10
              w-full max-w-md

              rounded-lg
              bg-[#304238]
            "
          />

          <div
            className="
              mt-4 h-4
              w-full max-w-lg

              rounded bg-[#304238]
            "
          />
        </div>

        {/* Identification Placeholder */}

        <div
          className="
            rounded-2xl
            border border-[#D5DED2]

            bg-[#F4F5EF]

            p-6
          "
        >
          <div
            className="
              h-6 w-48
              rounded bg-[#D5DED2]
            "
          />

          <div
            className="
              mt-6 grid gap-4
              sm:grid-cols-2
            "
          >
            <div
              className="
                h-12 rounded-xl
                bg-[#E3E8DF]
              "
            />

            <div
              className="
                h-12 rounded-xl
                bg-[#E3E8DF]
              "
            />
          </div>
        </div>

        {/* Form Placeholders */}

        {Array.from({
          length: 3,
        }).map((_, index) => (
          <div
            key={index}

            className="
              rounded-2xl
              border border-[#304238]

              bg-[#1D3328]

              p-6 sm:p-8
            "
          >
            <div
              className="
                h-6 w-48
                rounded bg-[#304238]
              "
            />

            <div className="mt-6 space-y-5">

              {Array.from({
                length: 3,
              }).map((_, fieldIndex) => (
                <div key={fieldIndex}>

                  <div
                    className="
                      mb-2 h-4 w-28
                      rounded bg-[#304238]
                    "
                  />

                  <div
                    className="
                      h-12 rounded-xl
                      bg-[#304238]
                    "
                  />
                </div>
              ))}
            </div>
          </div>
        ))}

      </div>
    </div>
  );
}

// ============================================================
// 05. DATABASE ERROR COMPONENT
// ============================================================

function EditContentError({
  collection,

  entryKey,
}: {
  collection: PortfolioCollection;

  entryKey: string;
}) {
  return (
    <div
      className="
        mx-auto max-w-[1200px]

        px-4 py-8

        sm:px-6 lg:px-10
      "
    >
      <section
        role="alert"

        className="
          rounded-3xl
          border border-[#F28B82]/25

          bg-[#1D3328]

          p-6 sm:p-10
        "
      >
        <div
          className="
            grid size-14
            place-items-center

            rounded-2xl
            bg-[#F28B82]/10

            text-[#F28B82]
          "
        >
          <CircleAlert
            size={28}
            strokeWidth={1.7}
            aria-hidden="true"
          />
        </div>

        <h1
          className="
            mt-6 text-2xl
            font-bold text-[#F4F5EF]
          "
        >
          Unable to load content
        </h1>

        <p
          className="
            mt-3 max-w-xl

            text-sm leading-relaxed
            text-[#A6ADA7]
          "
        >
          The requested content could not be
          retrieved from Supabase. Check your
          connection and database configuration,
          then try again.
        </p>

        <div
          className="
            mt-6 flex flex-wrap gap-3
          "
        >
          <Link
            href={`/admin/${collection}`}

            prefetch={false}

            className="
              inline-flex items-center gap-2

              rounded-xl
              border border-[#415849]

              px-4 py-3

              text-sm font-medium
              text-[#F4F5EF]

              hover:border-[#B7F34A]/40
            "
          >
            <ArrowLeft size={16} />

            Back to Collection
          </Link>

          <a
            href={`/admin/${collection}/edit/${encodeURIComponent(entryKey)}`}

            className="
              inline-flex items-center gap-2

              rounded-xl
              bg-[#B7F34A]

              px-4 py-3

              text-sm font-semibold
              text-[#101C17]

              hover:bg-[#A5DF35]
            "
          >
            <RotateCcw size={16} />

            Try Again
          </a>
        </div>
      </section>
    </div>
  );
}

// ============================================================
// 06. PUBLISHED-ONLY CONTENT STATE
// ============================================================

// A published record may exist without a corresponding
// editable draft.
//
// We do not automatically recreate or overwrite it.

function NoEditableDraft({
  item,
}: {
  item: PortfolioContentItem;
}) {
  return (
    <div
      className="
        mx-auto max-w-[1200px]

        px-4 py-8

        sm:px-6 lg:px-10
      "
    >
      <section
        className="
          rounded-3xl
          border border-[#304238]

          bg-[#1D3328]

          p-6 sm:p-10
        "
      >
        <div
          className="
            grid size-14
            place-items-center

            rounded-2xl
            bg-[#B7F34A]/10

            text-[#B7F34A]
          "
        >
          <Globe
            size={28}
            strokeWidth={1.7}
            aria-hidden="true"
          />
        </div>

        <h1
          className="
            mt-6 text-2xl font-bold
            text-[#F4F5EF]
          "
        >
          {getContentTitle(item)}
        </h1>

        <div className="mt-4">
          <ContentStatus
            item={item}

            size="md"
          />
        </div>

        <p
          className="
            mt-5 max-w-xl

            text-sm leading-relaxed
            text-[#A6ADA7]
          "
        >
          This item has a published version,
          but no editable private draft.
          Restore a draft from the collection
          management page before making changes.
        </p>

        <Link
          href={`/admin/${item.collection}`}

          prefetch={false}

          className="
            mt-6 inline-flex
            items-center gap-2

            rounded-xl
            bg-[#B7F34A]

            px-5 py-3

            text-sm font-semibold
            text-[#101C17]

            hover:bg-[#A5DF35]
          "
        >
          <ArrowLeft size={17} />

          Return to Collection
        </Link>
      </section>
    </div>
  );
}

// ============================================================
// 07. PROTECTED CONTENT EDITING PAGE
// ============================================================

async function EditContent({
  params,
}: EditContentPageProps) {
  // Administrative content and authentication must
  // be evaluated during an actual incoming request.

  await connection();

  await requireAdmin();

  // Retrieve dynamic route parameters.

  const {
    collection,
    entryKey,
  } = await params;

  // Validate the requested collection.

  if (!isPortfolioCollection(collection)) {
    notFound();
  }

  // Validate the unique content identifier.

  const validatedEntryKey =
    entryKeySchema.safeParse(entryKey);

  if (!validatedEntryKey.success) {
    notFound();
  }

  // ==========================================================
  // 08. RETRIEVE SAVED CONTENT
  // ==========================================================

  let item:
    PortfolioContentItem | null;

  try {
    item =
      await getAdminContentItem(
        collection,

        validatedEntryKey.data
      );
  } catch (error) {
    // Do not intercept Next.js authentication redirects
    // or framework request-time control signals.

    unstable_rethrow(error);

    return (
      <EditContentError
        collection={collection}

        entryKey={entryKey}
      />
    );
  }

  // Return the not-found page if the database
  // does not contain the requested content item.

  if (!item) {
    notFound();
  }

  // Prevent editing a published record directly.

  if (!item.draft) {
    return (
      <NoEditableDraft
        item={item}
      />
    );
  }

  // Retrieve the saved private draft.

  const draft =
    item.draft;

  const configuration =
    getEditorConfiguration(
      collection
    );

  const collectionMetadata =
    ADMIN_COLLECTION_META[collection];

  const contentTitle =
    getContentTitle(item);

  // ==========================================================
  // 09. MAIN EDITING INTERFACE
  // ==========================================================

  return (
    <div
      className="
        mx-auto max-w-[1200px]

        px-4 py-8

        sm:px-6
        lg:px-10 lg:py-10
      "
    >

      {/* ======================================================
          01. CURRENT PUBLICATION STATUS
      ====================================================== */}

      <div
        className="
          mb-6 flex flex-wrap
          items-center justify-between gap-4

          rounded-2xl
          border border-[#304238]

          bg-[#1D3328]

          p-5
        "
      >
        <div
          className="
            flex min-w-0
            items-start gap-3
          "
        >
          <div
            className="
              grid size-11 shrink-0
              place-items-center

              rounded-xl
              bg-[#B7F34A]/10

              text-[#B7F34A]
            "
          >
            <Lock
              size={21}
              strokeWidth={1.7}
              aria-hidden="true"
            />
          </div>

          <div className="min-w-0">
            <p
              className="
                text-xs
                text-[#A6ADA7]
              "
            >
              Editing saved draft
            </p>

            <h2
              className="
                mt-1 break-words

                text-sm font-semibold
                text-[#F4F5EF]
              "
            >
              {contentTitle}
            </h2>
          </div>
        </div>

        <ContentStatus
          item={item}

          size="md"
        />
      </div>

      {/* ======================================================
          02. REUSABLE CONTENT EDITOR
      ====================================================== */}

      <ContentEditor
        key={`${collection}:${draft.entry_key}`}

        collection={collection}

        mode="edit"

        title={
          `Edit ${collectionMetadata.singular}`
        }

        description={
          `Update the private draft of ${contentTitle}. Your published content will remain unchanged until you explicitly publish the updated draft.`
        }

        sections={
          configuration.sections
        }

        initialData={
          draft.data
        }

        initialEntryKey={
          draft.entry_key
        }

        initialSortOrder={
          draft.sort_order
        }

        entryKeySource={
          configuration.entryKeySource
        }
      />
    </div>
  );
}

// ============================================================
// 10. PAGE EXPORT
// ============================================================

export default function EditContentPage({
  params,
}: EditContentPageProps) {
  return (
    <Suspense fallback={<EditContentLoading />}>
      <EditContent params={params} />
    </Suspense>
  );
}

// ============================================================
// END OF PROTECTED CONTENT EDITING PAGE
// ============================================================