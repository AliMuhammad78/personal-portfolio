import type { Metadata } from "next";

import { Suspense } from "react";

import {
  getPublicLearningPageData,
} from "@/lib/portfolio/public-data";

import LearningClient from "./LearningClient";

// ============================================================
// 01. PAGE METADATA
// ============================================================

export const metadata: Metadata = {
  title: "Learning & Teaching",

  description:
    "Explore Muhammad Ali Saagar's educational content, YouTube playlists and learning resources covering artificial intelligence, mathematics, computer science and data science.",

  openGraph: {
    title:
      "Learning & Teaching | Muhammad Ali Saagar",

    description:
      "Educational playlists, technical knowledge sharing and learning resources from TechyBits.",
  },
};

// ============================================================
// 02. LEARNING PAGE LOADING SKELETON
// ============================================================

function LearningPageLoading() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading educational resources"
      className="theme-dark min-h-screen bg-[#101C17]"
    >

      <span className="sr-only">
        Loading published learning playlists...
      </span>

      {/* Hero Skeleton */}

      <div className="
        section-container py-16 sm:py-24
        motion-safe:animate-pulse
      ">

        <div className="
          grid items-center gap-12
          lg:grid-cols-2
        ">

          <div className="space-y-5">

            <div className="
              h-7 w-44 rounded-full
              bg-[#1D3328]
            " />

            <div className="
              h-20 w-full max-w-lg
              rounded-xl bg-[#1D3328]
            " />

            <div className="
              h-10 w-3/4 rounded-lg
              bg-[#1D3328]
            " />

            <div className="space-y-3">

              <div className="
                h-4 w-full rounded
                bg-[#1D3328]
              " />

              <div className="
                h-4 w-5/6 rounded
                bg-[#1D3328]
              " />

              <div className="
                h-4 w-2/3 rounded
                bg-[#1D3328]
              " />

            </div>

            <div className="
              flex flex-wrap gap-3 pt-4
            ">

              <div className="
                h-12 w-40 rounded-xl
                bg-[#1D3328]
              " />

              <div className="
                h-12 w-36 rounded-xl
                bg-[#1D3328]
              " />

            </div>

          </div>

          {/* Channel Overview Skeleton */}

          <div className="
            rounded-2xl border
            border-[#304238]
            bg-[#1D3328] p-7
          ">

            <div className="
              mb-7 flex items-center gap-4
            ">

              <div className="
                size-16 shrink-0 rounded-2xl
                bg-[#304238]
              " />

              <div className="flex-1 space-y-3">

                <div className="
                  h-7 w-40 max-w-full
                  rounded bg-[#304238]
                " />

                <div className="
                  h-4 w-28 rounded
                  bg-[#304238]
                " />

              </div>

            </div>

            <div className="grid grid-cols-2 gap-4">

              {Array.from(
                { length: 2 },
                (_, index) => (

                  <div
                    key={index}
                    className="
                      h-28 rounded-xl
                      border border-[#304238]
                      bg-[#101C17]/60
                    "
                  />

                )
              )}

            </div>

            <div className="
              mt-6 h-12 rounded-xl
              bg-[#304238]
            " />

          </div>

        </div>

      </div>

      {/* Ivory Learning Library */}

      <section className="theme-light bg-[#F4F5EF]">

        <div className="
          section-container py-16
          motion-safe:animate-pulse
        ">

          <div className="
            mb-8 h-10 w-80 max-w-full
            rounded-lg bg-[#DCE3D9]
          " />

          {/* Search and Category Filters */}

          <div className="
            rounded-2xl border
            border-[#304238]
            bg-[#1D3328] p-5
          ">

            <div className="
              h-12 rounded-xl
              bg-[#304238]
            " />

            <div className="
              mt-5 flex flex-wrap gap-3
            ">

              {Array.from(
                { length: 5 },
                (_, index) => (

                  <div
                    key={index}
                    className="
                      h-9 w-28 rounded-lg
                      bg-[#304238]
                    "
                  />

                )
              )}

            </div>

          </div>

          {/* Playlist Cards */}

          <div className="
            mt-8 grid gap-6
            sm:grid-cols-2 xl:grid-cols-3
          ">

            {Array.from(
              { length: 6 },
              (_, index) => (

                <div
                  key={index}
                  className="
                    overflow-hidden rounded-2xl
                    border border-[#304238]
                    bg-[#1D3328]
                  "
                >

                  <div className="
                    aspect-video
                    bg-[#304238]
                  " />

                  <div className="space-y-4 p-6">

                    <div className="
                      h-4 w-28 rounded
                      bg-[#304238]
                    " />

                    <div className="
                      h-6 w-3/4 rounded
                      bg-[#304238]
                    " />

                    <div className="
                      h-4 w-full rounded
                      bg-[#304238]
                    " />

                    <div className="
                      h-4 w-4/5 rounded
                      bg-[#304238]
                    " />

                    <div className="
                      flex gap-3
                      border-t border-[#304238]
                      pt-5
                    ">

                      <div className="
                        h-10 flex-1 rounded-lg
                        bg-[#304238]
                      " />

                      <div className="
                        h-10 flex-1 rounded-lg
                        bg-[#304238]
                      " />

                    </div>

                  </div>

                </div>

              )
            )}

          </div>

        </div>

      </section>

    </section>
  );
}

// ============================================================
// 03. DYNAMIC PUBLIC LEARNING CONTENT
// ============================================================

async function LearningPageContent() {

  const {
    playlists,
    channelUrl,
  } = await getPublicLearningPageData();

  return (
    <LearningClient
      playlists={playlists}
      channelUrl={channelUrl}
    />
  );
}

// ============================================================
// 04. MAIN LEARNING PAGE
// ============================================================

export default function LearningPage() {

  return (
    <Suspense
      fallback={<LearningPageLoading />}
    >

      <LearningPageContent />

    </Suspense>
  );
}
