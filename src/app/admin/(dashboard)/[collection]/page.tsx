import { Suspense } from "react";

import {
  notFound,
  unstable_rethrow,
} from "next/navigation";

import { connection } from "next/server";

import type {
  Metadata,
} from "next";

import {
  CircleAlert,
  RotateCcw,
  Info,
} from "lucide-react";

import { requireAdmin } from "@/lib/auth";

import {
  getAdminCollection,
} from "@/lib/portfolio/queries";

import {
  PORTFOLIO_COLLECTIONS,
  isPortfolioCollection,
} from "@/lib/portfolio/types";

import type {
  PortfolioCollection,
  PortfolioContentItem,
  PortfolioContentRow,
  CollectionStatistics,
} from "@/lib/portfolio/types";

import CollectionHeader, {
  ADMIN_COLLECTION_META,
} from "@/components/admin/CollectionHeader";

import CollectionTable from
  "@/components/admin/CollectionTable";

import {
  ContentStatusLegend,
} from "@/components/admin/ContentStatus";

// ============================================================
// 01. PAGE PROPERTIES
// ============================================================

interface CollectionPageProps {
  params: Promise<{
    collection: string;
  }>;
}

// ============================================================
// 02. STATIC ROUTE PARAMETERS
// ============================================================

// Generates route shells for all known administrative
// content collections.
//
// Actual administrative content is retrieved only
// after authorization at request time.

export function generateStaticParams() {
  return PORTFOLIO_COLLECTIONS.map(
    (collection) => ({
      collection,
    })
  );
}

// ============================================================
// 03. PAGE METADATA
// ============================================================

export async function generateMetadata({
  params,
}: CollectionPageProps): Promise<Metadata> {
  const { collection } =
    await params;

  if (!isPortfolioCollection(collection)) {
    return {
      title: "Collection Not Found",

      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const metadata =
    ADMIN_COLLECTION_META[collection];

  return {
    title: `${metadata.title} | Portfolio Administration`,

    description:
      `Manage portfolio ${metadata.title.toLowerCase()}.`,

    robots: {
      index: false,
      follow: false,
    },
  };
}

// ============================================================
// 04. DATABASE PAGINATION CONFIGURATION
// ============================================================

const DATABASE_PAGE_SIZE = 100;

const MAX_DATABASE_OFFSET = 1000000;

// ============================================================
// 05. RETRIEVE ALL COLLECTION RECORDS
// ============================================================

// Retrieves draft and published records through our
// protected database query layer.
//
// Pagination ensures that larger collections are
// not silently truncated.

async function getAllCollectionRecords(
  collection: PortfolioCollection
): Promise<PortfolioContentRow[]> {
  const records:
    PortfolioContentRow[] = [];

  let offset = 0;

  while (true) {
    const result =
      await getAdminCollection(
        collection,
        {
          limit: DATABASE_PAGE_SIZE,

          offset,

          sortBy: "entry_key",

          sortDirection: "asc",
        }
      );

    records.push(
      ...result.items
    );

    if (!result.hasMore) {
      break;
    }

    if (
      result.items.length === 0
    ) {
      throw new Error(
        "Unable to retrieve the remaining collection records."
      );
    }

    offset +=
      result.items.length;

    if (
      offset > MAX_DATABASE_OFFSET
    ) {
      throw new Error(
        "The collection exceeds the supported query range."
      );
    }
  }

  return records;
}

// ============================================================
// 06. GROUP DRAFT AND PUBLISHED VERSIONS
// ============================================================

// The database stores draft and published versions
// as separate records.
//
// The administration interface combines those
// records into one logical content item.

function groupCollectionRecords(
  collection: PortfolioCollection,

  records: PortfolioContentRow[]
): PortfolioContentItem[] {
  const groupedItems = new Map<
    string,
    PortfolioContentItem
  >();

  for (const record of records) {
    if (
      record.collection !== collection
    ) {
      continue;
    }

    let item =
      groupedItems.get(
        record.entry_key
      );

    if (!item) {
      item = {
        collection,

        entry_key:
          record.entry_key,

        draft: null,

        published: null,
      };

      groupedItems.set(
        record.entry_key,

        item
      );
    }

    if (
      record.state === "draft"
    ) {
      item.draft = record;
    }

    if (
      record.state === "published"
    ) {
      item.published = record;
    }
  }

  return Array.from(
    groupedItems.values()
  );
}

// ============================================================
// 07. COLLECTION STATISTICS
// ============================================================

function calculateCollectionStatistics(
  collection: PortfolioCollection,

  items: PortfolioContentItem[]
): CollectionStatistics {
  return {
    collection,

    total:
      items.length,

    drafts:
      items.filter(
        (item) => item.draft !== null
      ).length,

    published:
      items.filter(
        (item) => item.published !== null
      ).length,

    unpublished:
      items.filter(
        (item) =>
          item.draft !== null &&
          item.published === null
      ).length,
  };
}

// ============================================================
// 08. COLLECTION LOADING SKELETON
// ============================================================

function CollectionLoading() {
  return (
    <div
      role="status"

      aria-label="Loading content collection"

      className="
        mx-auto max-w-[1500px]

        px-4 py-8
        sm:px-6
        lg:px-10
      "
    >
      <div
        aria-hidden="true"

        className="
          animate-pulse
          motion-reduce:animate-none
        "
      >

        {/* Breadcrumb Skeleton */}

        <div
          className="
            mb-6 h-4 w-48
            rounded bg-[#304238]
          "
        />

        {/* Collection Header Skeleton */}

        <div
          className="
            rounded-3xl
            border border-[#304238]
            bg-[#1D3328]

            p-6 sm:p-10
          "
        >
          <div
            className="
              size-14 rounded-2xl
              bg-[#304238]
            "
          />

          <div
            className="
              mt-6 h-10
              w-full max-w-sm

              rounded-lg
              bg-[#304238]
            "
          />

          <div
            className="
              mt-4 h-4
              w-full max-w-xl

              rounded
              bg-[#304238]
            "
          />

          <div
            className="
              mt-3 h-4
              w-full max-w-md

              rounded
              bg-[#304238]
            "
          />

          <div
            className="
              mt-10 border-t
              border-[#304238] pt-5
            "
          >
            <div
              className="
                h-4 w-36
                rounded bg-[#304238]
              "
            />
          </div>
        </div>

        {/* Statistics Skeleton */}

        <div
          className="
            mt-6 grid gap-4

            sm:grid-cols-2
            xl:grid-cols-4
          "
        >
          {Array.from({
            length: 4,
          }).map((_, index) => (
            <div
              key={index}

              className="
                h-40 rounded-2xl
                border border-[#304238]

                bg-[#1D3328] p-5
              "
            >
              <div
                className="
                  h-4 w-28
                  rounded bg-[#304238]
                "
              />

              <div
                className="
                  mt-6 h-8 w-16
                  rounded bg-[#304238]
                "
              />

              <div
                className="
                  mt-4 h-3 w-32
                  rounded bg-[#304238]
                "
              />
            </div>
          ))}
        </div>

        {/* Management Table Skeleton */}

        <div
          className="
            mt-10 overflow-hidden

            rounded-3xl
            border border-[#304238]

            bg-[#1D3328]
          "
        >
          <div
            className="
              border-b border-[#304238]
              p-6
            "
          >
            <div
              className="
                h-6 w-44
                rounded bg-[#304238]
              "
            />

            <div
              className="
                mt-6 grid gap-4
                md:grid-cols-3
              "
            >
              {Array.from({
                length: 3,
              }).map((_, index) => (
                <div
                  key={index}

                  className="
                    h-12 rounded-xl
                    bg-[#304238]
                  "
                />
              ))}
            </div>
          </div>

          {Array.from({
            length: 5,
          }).map((_, index) => (
            <div
              key={index}

              className="
                flex items-center gap-4
                border-b border-[#304238]

                p-6
              "
            >
              <div
                className="
                  size-11 shrink-0
                  rounded-xl bg-[#304238]
                "
              />

              <div className="flex-1">
                <div
                  className="
                    h-4 w-full max-w-xs
                    rounded bg-[#304238]
                  "
                />

                <div
                  className="
                    mt-3 h-3 w-32
                    rounded bg-[#304238]
                  "
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// 09. DATABASE ERROR STATE
// ============================================================

function CollectionLoadError({
  collection,
}: {
  collection: PortfolioCollection;
}) {
  const metadata =
    ADMIN_COLLECTION_META[collection];

  return (
    <div
      className="
        mx-auto max-w-[1500px]

        px-4 py-8
        sm:px-6 lg:px-10
      "
    >
      <CollectionHeader
        collection={collection}
      />

      <section
        role="alert"

        className="
          rounded-3xl
          border border-[#F28B82]/25

          bg-[#1D3328]

          px-6 py-12
          sm:px-10
        "
      >

        {/* Error Icon */}

        <div
          className="
            grid size-14 place-items-center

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

        <h2
          className="
            mt-6 text-2xl
            font-bold text-[#F4F5EF]
          "
        >
          Unable to load {metadata.title}
        </h2>

        <p
          className="
            mt-3 max-w-xl

            text-sm leading-relaxed
            text-[#A6ADA7]
          "
        >
          The requested content could not be
          retrieved from the portfolio database.
          Verify your internet connection and
          database configuration, then try again.
        </p>

        <a
          href={`/admin/${collection}`}

          className="
            mt-7 inline-flex
            items-center gap-2

            rounded-xl
            bg-[#B7F34A]

            px-5 py-3

            text-sm font-semibold
            text-[#101C17]

            transition-colors
            hover:bg-[#A5DF35]
          "
        >
          <RotateCcw
            size={17}
            aria-hidden="true"
          />

          Reload Collection
        </a>
      </section>
    </div>
  );
}

// ============================================================
// 10. PROTECTED COLLECTION CONTENT
// ============================================================

async function CollectionContent({
  params,
}: CollectionPageProps) {
  const { collection } =
    await params;

  // Validate the requested collection.

  if (!isPortfolioCollection(collection)) {
    notFound();
  }

  // These operations must happen at request time,
  // not during static prerendering.

  await connection();

  // Independently verify administrator authorization.

  await requireAdmin();

  let records:
    PortfolioContentRow[];

  try {
    records =
      await getAllCollectionRecords(
        collection
      );
  } catch (error) {
    // Preserve Next.js framework errors such as
    // redirects and request-time control signals.

    unstable_rethrow(error);

    return (
      <CollectionLoadError
        collection={collection}
      />
    );
  }

  const items =
    groupCollectionRecords(
      collection,

      records
    );

  const statistics =
    calculateCollectionStatistics(
      collection,

      items
    );

  const metadata =
    ADMIN_COLLECTION_META[collection];

  // ==========================================================
  // 11. COLLECTION PAGE UI
  // ==========================================================

  return (
    <div
      className="
        mx-auto max-w-[1500px]

        px-4 py-8

        sm:px-6
        lg:px-10 lg:py-10
      "
    >

      {/* ======================================================
          01. PROFESSIONAL COLLECTION HEADER
      ====================================================== */}

      <CollectionHeader
        collection={collection}

        statistics={statistics}
      />

      {/* ======================================================
          02. DATABASE MIGRATION INFORMATION
      ====================================================== */}

      {items.length === 0 && (
        <div
          className="
            mb-6 flex items-start gap-3

            rounded-2xl
            border border-[#AACAF5]/20

            bg-[#AACAF5]/5

            p-5
          "
        >
          <Info
            size={20}

            className="
              mt-0.5 shrink-0
              text-[#AACAF5]
            "

            aria-hidden="true"
          />

          <div>
            <h2
              className="
                text-sm font-semibold
                text-[#F4F5EF]
              "
            >
              This collection is empty
            </h2>

            <p
              className="
                mt-2 text-xs
                leading-relaxed
                text-[#A6ADA7]
              "
            >
              You can manage newly created content
              here. Existing local JSON content
              must be imported into Supabase
              before it appears in this collection.
            </p>
          </div>
        </div>
      )}

      {/* ======================================================
          03. INTERACTIVE MANAGEMENT TABLE
      ====================================================== */}

      <CollectionTable
        collection={collection}

        items={items}

        createHref={`/admin/${collection}/new`}

        createLabel={metadata.createLabel}
      />

      {/* ======================================================
          04. PUBLICATION STATUS GUIDE
      ====================================================== */}

      <div className="mt-8">
        <ContentStatusLegend />
      </div>
    </div>
  );
}

// ============================================================
// 12. PAGE EXPORT
// ============================================================

export default function CollectionPage({
  params,
}: CollectionPageProps) {
  return (
    <Suspense fallback={<CollectionLoading />}>
      <CollectionContent params={params} />
    </Suspense>
  );
}

// ============================================================
// END OF ADMINISTRATIVE COLLECTION PAGE
// ============================================================