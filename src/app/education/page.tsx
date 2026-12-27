import type { Metadata } from "next";

import { Suspense } from "react";

import Link from "next/link";

import {
  GraduationCap,
  ArrowRight,
} from "lucide-react";

import {
  getPublicEducationPageData,
} from "@/lib/portfolio/public-data";

import EducationClient from "./EducationClient";

// ============================================================
// 01. PAGE METADATA
// ============================================================

export const metadata: Metadata = {
  title: "Education & Academic Journey",

  description:
    "Explore Muhammad Ali Saagar's academic journey, computer science education, mathematics, pre-medical foundations, semester performance and university coursework.",

  openGraph: {
    title:
      "Education & Academic Journey | Muhammad Ali Saagar",

    description:
      "Academic achievements, semester-wise coursework and interdisciplinary educational foundations.",
  },
};

// ============================================================
// 02. LOADING SKELETON
// ============================================================

function EducationPageLoading() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading academic information"
      className="theme-dark min-h-screen bg-[#101C17]"
    >
      <span className="sr-only">
        Loading published academic records...
      </span>

      <div className="section-container py-16 sm:py-24">

        <div className="
          grid items-center gap-12
          motion-safe:animate-pulse
          lg:grid-cols-2
        ">

          {/* Hero Information */}

          <div className="space-y-5">

            <div className="
              h-7 w-40 rounded-full
              bg-[#1D3328]
            " />

            <div className="
              h-20 w-full max-w-md
              rounded-xl bg-[#1D3328]
            " />

            <div className="
              h-12 w-3/4
              rounded-lg bg-[#1D3328]
            " />

            <div className="space-y-3">

              <div className="
                h-4 rounded bg-[#1D3328]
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

            <div className="flex flex-wrap gap-3 pt-4">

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

          {/* University Card */}

          <div className="
            rounded-3xl border border-[#304238]
            bg-[#1D3328] p-7 sm:p-9
          ">

            <div className="
              mb-7 flex items-center justify-between
            ">

              <div className="
                size-14 rounded-2xl
                bg-[#304238]
              " />

              <div className="
                h-8 w-28 rounded-full
                bg-[#304238]
              " />

            </div>

            <div className="space-y-4">

              <div className="
                h-8 w-3/4 rounded
                bg-[#304238]
              " />

              <div className="
                h-5 w-1/2 rounded
                bg-[#304238]
              " />

              <div className="
                h-4 w-32 rounded
                bg-[#304238]
              " />

            </div>

            <div className="
              mt-8 space-y-5
              border-t border-[#304238]
              pt-7
            ">

              <div className="
                h-4 w-44 rounded
                bg-[#304238]
              " />

              <div className="
                h-16 w-32 rounded-xl
                bg-[#304238]
              " />

              <div className="
                h-2 rounded-full
                bg-[#304238]
              " />

            </div>

          </div>

        </div>

      </div>

      {/* ======================================================
          IVORY ACADEMIC PERFORMANCE SKELETON
      ====================================================== */}

      <section className="theme-light bg-[#F4F5EF]">

        <div className="
          section-container py-16
          motion-safe:animate-pulse
        ">

          <div className="
            mb-7 h-10 w-72 max-w-full
            rounded-lg bg-[#DCE3D9]
          " />

          {/* Academic Statistics */}

          <div className="
            grid grid-cols-2 gap-4
            lg:grid-cols-4
          ">

            {Array.from(
              { length: 4 },
              (_, index) => (

                <div
                  key={index}
                  className="
                    rounded-2xl border
                    border-[#304238]
                    bg-[#1D3328] p-5
                  "
                >

                  <div className="
                    mb-5 size-9 rounded-lg
                    bg-[#304238]
                  " />

                  <div className="
                    mb-4 h-8 w-24 rounded
                    bg-[#304238]
                  " />

                  <div className="
                    h-3 w-3/4 rounded
                    bg-[#304238]
                  " />

                </div>

              )
            )}

          </div>

          {/* GPA Chart and Semester Details */}

          <div className="
            mt-8 grid gap-6
            xl:grid-cols-[1.2fr_0.8fr]
          ">

            <div className="
              rounded-2xl border
              border-[#304238]
              bg-[#1D3328] p-7
            ">

              <div className="
                mb-8 h-6 w-40 rounded
                bg-[#304238]
              " />

              <div className="
                grid h-60 grid-cols-7
                items-end gap-3
              ">

                {[
                  64,
                  78,
                  72,
                  90,
                  84,
                  95,
                  70,
                ].map((height, index) => (

                  <div
                    key={index}
                    className="
                      w-full rounded-t-lg
                      bg-[#304238]
                    "
                    style={{
                      height: `${height}%`,
                    }}
                  />

                ))}

              </div>

            </div>

            <div className="
              rounded-2xl border
              border-[#304238]
              bg-[#1D3328] p-7
            ">

              <div className="
                mb-6 h-6 w-40 rounded
                bg-[#304238]
              " />

              <div className="space-y-4">

                {Array.from(
                  { length: 7 },
                  (_, index) => (

                    <div
                      key={index}
                      className="
                        h-5 rounded
                        bg-[#304238]
                      "
                    />

                  )
                )}

              </div>

            </div>

          </div>

        </div>

      </section>

      {/* ======================================================
          ACADEMIC TIMELINE SKELETON
      ====================================================== */}

      <section className="bg-[#15261C]">

        <div className="
          section-container py-16
          motion-safe:animate-pulse
        ">

          <div className="
            mb-8 h-10 w-64 max-w-full
            rounded-lg bg-[#304238]
          " />

          <div className="space-y-5">

            {Array.from(
              { length: 3 },
              (_, index) => (

                <div
                  key={index}
                  className="flex items-start gap-5"
                >

                  <div className="
                    size-10 shrink-0 rounded-full
                    bg-[#304238]
                  " />

                  <div className="
                    flex-1 rounded-2xl
                    border border-[#304238]
                    bg-[#1D3328] p-6
                  ">

                    <div className="
                      mb-4 h-4 w-28 rounded
                      bg-[#304238]
                    " />

                    <div className="
                      mb-4 h-6 w-3/4 rounded
                      bg-[#304238]
                    " />

                    <div className="
                      h-4 w-full rounded
                      bg-[#304238]
                    " />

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
// 03. UNPUBLISHED EDUCATION EMPTY STATE
// ============================================================

function EducationEmptyState() {
  return (
    <section className="
      theme-dark min-h-[70vh]
      bg-[#101C17]
    ">

      <div className="
        section-container flex
        min-h-[70vh] items-center
        justify-center py-20
      ">

        <div className="
          w-full max-w-xl rounded-3xl
          border border-[#304238]
          bg-[#1D3328]
          p-8 text-center sm:p-12
        ">

          <div className="
            mx-auto mb-6 grid size-20
            place-items-center rounded-2xl
            bg-[#B7F34A]/10 text-[#B7F34A]
          ">

            <GraduationCap
              size={38}
              strokeWidth={1.5}
            />

          </div>

          <h1 className="
            font-display text-3xl font-semibold
            text-[#F4F5EF]
          ">
            Academic Journey
          </h1>

          <p className="
            mt-4 text-sm leading-relaxed
            text-[#A6ADA7]
          ">
            Academic information is currently unavailable.
          </p>

          <Link
            href="/skills"
            className="
              button primary mt-7
              inline-flex items-center gap-2
            "
          >
            Explore Skills

            <ArrowRight size={17} />
          </Link>

        </div>

      </div>

    </section>
  );
}

// ============================================================
// 04. DYNAMIC PUBLISHED EDUCATION DATA
// ============================================================

async function EducationPageContent() {

  const {
    education,
    statistics,
  } = await getPublicEducationPageData();

  if (!education || !statistics) {
    return <EducationEmptyState />;
  }

  return (
    <EducationClient
      education={education}
      statistics={statistics}
    />
  );
}

// ============================================================
// 05. MAIN EDUCATION PAGE
// ============================================================

export default function EducationPage() {

  return (
    <Suspense
      fallback={<EducationPageLoading />}
    >

      <EducationPageContent />

    </Suspense>
  );
}