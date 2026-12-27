import { Suspense } from "react";

import { notFound } from "next/navigation";

import { connection } from "next/server";

import type { Metadata } from "next";

import { requireAdmin } from "@/lib/auth";

import {
  PORTFOLIO_COLLECTIONS,
  isPortfolioCollection,
} from "@/lib/portfolio/types";

import {
  getEditorConfiguration,
  createInitialEditorData,
} from "@/lib/portfolio/editor-config";

import {
  ADMIN_COLLECTION_META,
} from "@/components/admin/CollectionHeader";

import ContentEditor from
  "@/components/admin/ContentEditor";

// ============================================================
// 01. PAGE PROPERTIES
// ============================================================

interface NewContentPageProps {
  params: Promise<{
    collection: string;
  }>;
}

// ============================================================
// 02. STATIC ROUTE PARAMETERS
// ============================================================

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
}: NewContentPageProps): Promise<Metadata> {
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
    title: `${metadata.createLabel} | Portfolio Administration`,

    description:
      `Create a new private ${metadata.singular.toLowerCase()} draft.`,

    robots: {
      index: false,

      follow: false,
    },
  };
}

// ============================================================
// 04. EDITOR LOADING STATE
// ============================================================

function NewContentLoading() {
  return (
    <div
      role="status"

      aria-label="Loading content editor"

      className="
        mx-auto max-w-[1200px]

        px-4 py-8
        sm:px-6
        lg:px-10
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

        {/* ====================================================
            HEADER SKELETON
        ==================================================== */}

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
              w-full max-w-sm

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

        {/* ====================================================
            IDENTIFICATION SKELETON
        ==================================================== */}

        <div
          className="
            rounded-2xl
            border border-[#D5DED2]

            bg-[#F4F5EF]

            p-6 sm:p-7
          "
        >
          <div
            className="
              h-6 w-52
              rounded bg-[#D5DED2]
            "
          />

          <div
            className="
              mt-5 grid gap-5
              sm:grid-cols-2
            "
          >
            {Array.from({
              length: 2,
            }).map((_, index) => (
              <div key={index}>
                <div
                  className="
                    h-4 w-24

                    rounded
                    bg-[#D5DED2]
                  "
                />

                <div
                  className="
                    mt-3 h-12

                    rounded-xl
                    bg-[#E3E8DF]
                  "
                />
              </div>
            ))}
          </div>
        </div>

        {/* ====================================================
            FORM SECTIONS SKELETON
        ==================================================== */}

        {Array.from({
          length: 3,
        }).map((_, sectionIndex) => (
          <div
            key={sectionIndex}

            className="
              rounded-2xl
              border border-[#304238]

              bg-[#1D3328]

              p-6 sm:p-8
            "
          >
            <div
              className="
                flex items-center gap-3

                border-b
                border-[#304238]

                pb-5
              "
            >
              <div
                className="
                  size-10 rounded-xl

                  bg-[#304238]
                "
              />

              <div
                className="
                  h-5 w-40

                  rounded
                  bg-[#304238]
                "
              />
            </div>

            <div className="mt-6 space-y-5">
              {Array.from({
                length: 3,
              }).map((_, fieldIndex) => (
                <div key={fieldIndex}>
                  <div
                    className="
                      mb-2 h-4 w-32

                      rounded
                      bg-[#304238]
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
// 05. PROTECTED CONTENT CREATION PAGE
// ============================================================

async function NewContent({
  params,
}: NewContentPageProps) {
  const { collection } =
    await params;

  // Validate the requested collection.

  if (!isPortfolioCollection(collection)) {
    notFound();
  }

  // Administrator authentication and generated IDs
  // must be evaluated during an actual request.

  await connection();

  // Independently verify administrator access.

  await requireAdmin();

  // Retrieve collection-specific configuration.

  const configuration =
    getEditorConfiguration(
      collection
    );

  const metadata =
    ADMIN_COLLECTION_META[collection];

  // Initialize a fresh content object.
  //
  // Unique internal identifiers are generated when
  // required by the selected collection.

  const initialData =
    createInitialEditorData(
      collection
    );

  // ==========================================================
  // 06. CONTENT CREATION INTERFACE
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
      <ContentEditor
        collection={collection}

        mode="create"

        title={metadata.createLabel}

        description={
          `Create a new ${metadata.singular.toLowerCase()} and save it privately before reviewing and publishing it to your portfolio.`
        }

        sections={
          configuration.sections
        }

        initialData={
          initialData
        }

        initialEntryKey={
          configuration.defaultEntryKey ?? ""
        }

        initialSortOrder={0}

        entryKeySource={
          configuration.entryKeySource
        }
      />
    </div>
  );
}

// ============================================================
// 07. PAGE EXPORT
// ============================================================

export default function NewContentPage({
  params,
}: NewContentPageProps) {
  return (
    <Suspense fallback={<NewContentLoading />}>
      <NewContent params={params} />
    </Suspense>
  );
}

// ============================================================
// END OF PROTECTED CONTENT CREATION PAGE
// ============================================================