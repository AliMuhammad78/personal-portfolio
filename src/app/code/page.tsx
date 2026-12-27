import type { Metadata } from "next";

import { Suspense } from "react";

import {
  getPublicCodeCollections,
  getPublicProfile,
} from "@/lib/portfolio/public-data";

import CodeGalleryClient from "./CodeGalleryClient";

// ============================================================
// PAGE METADATA
// ============================================================

export const metadata: Metadata = {
  title: "Code Gallery",

  description:
    "Explore Muhammad Ali Saagar's programming implementations, data structures, algorithms, academic coursework, artificial intelligence and software development repositories.",

  openGraph: {
    title: "Code Gallery | Muhammad Ali Saagar",

    description:
      "A collection of programming implementations, technical experiments and computer science resources.",
  },
};

// ============================================================
// LOADING SKELETON
// ============================================================

function CodeGalleryLoading() {
  return (
    <section
      className="min-h-screen bg-[#101C17]"
      aria-busy="true"
      aria-label="Loading code collections"
    >
      <div className="section-container py-16 sm:py-24">

        <div className="motion-safe:animate-pulse">

          {/* Hero */}

          <div className="grid items-center gap-10 lg:grid-cols-2">

            <div className="space-y-5">

              <div className="h-7 w-40 rounded-full bg-[#1D3328]" />

              <div className="h-20 w-80 max-w-full rounded-xl bg-[#1D3328]" />

              <div className="h-5 w-full rounded-md bg-[#1D3328]" />

              <div className="h-5 w-3/4 rounded-md bg-[#1D3328]" />

              <div className="flex gap-3">

                <div className="h-12 w-36 rounded-xl bg-[#1D3328]" />

                <div className="h-12 w-36 rounded-xl bg-[#1D3328]" />

              </div>

            </div>

            <div className="min-h-[280px] rounded-2xl border border-[#304238] bg-[#1D3328]" />

          </div>

          {/* Statistics */}

          <div className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4">

            {Array.from({ length: 4 }, (_, index) => (

              <div
                key={index}
                className="h-24 rounded-xl border border-[#304238] bg-[#1D3328]"
              />

            ))}

          </div>

          {/* Search and Filters */}

          <div className="mt-16 space-y-5">

            <div className="h-10 w-64 max-w-full rounded-lg bg-[#1D3328]" />

            <div className="grid gap-4 md:grid-cols-3">

              {Array.from({ length: 3 }, (_, index) => (

                <div
                  key={index}
                  className="h-12 rounded-xl bg-[#1D3328]"
                />

              ))}

            </div>

          </div>

          {/* Repository Cards */}

          <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">

            {Array.from({ length: 6 }, (_, index) => (

              <div
                key={index}
                className="rounded-2xl border border-[#304238] bg-[#1D3328] p-6"
              >

                <div className="mb-5 flex items-center gap-4">

                  <div className="size-12 rounded-xl bg-[#304238]" />

                  <div className="flex-1 space-y-2">

                    <div className="h-3 w-24 rounded bg-[#304238]" />

                    <div className="h-5 w-3/4 rounded bg-[#304238]" />

                  </div>

                </div>

                <div className="space-y-3">

                  <div className="h-4 rounded bg-[#304238]" />

                  <div className="h-4 w-4/5 rounded bg-[#304238]" />

                </div>

                <div className="mt-6 flex gap-3">

                  <div className="h-9 w-24 rounded-lg bg-[#304238]" />

                  <div className="h-9 w-24 rounded-lg bg-[#304238]" />

                </div>

              </div>

            ))}

          </div>

        </div>

      </div>
    </section>
  );
}

// ============================================================
// DYNAMIC SERVER-SIDE CONTENT
// ============================================================

async function CodeGalleryContent() {

  const [
    codeCollections,
    profile,
  ] = await Promise.all([
    getPublicCodeCollections(),
    getPublicProfile(),
  ]);

  return (
    <CodeGalleryClient
      codeCollections={codeCollections}
      githubUrl={profile?.links.GitHub ?? null}
    />
  );
}

// ============================================================
// MAIN PAGE
// ============================================================

export default function CodeGalleryPage() {
  return (
    <Suspense fallback={<CodeGalleryLoading />}>

      <CodeGalleryContent />

    </Suspense>
  );
}