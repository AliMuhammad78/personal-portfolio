import type { Metadata } from "next";

import { Suspense } from "react";

import {
  getPublicExperiencePageData,
  getPublicProfile,
} from "@/lib/portfolio/public-data";

import ExperienceClient from "./ExperienceClient";

// ============================================================
// 01. PAGE METADATA
// ============================================================

export const metadata: Metadata = {
  title: "Professional Experience",

  description:
    "Explore Muhammad Ali Saagar's professional experience, delivered client applications, software development contributions and artificial intelligence internship journey.",

  openGraph: {
    title:
      "Professional Experience | Muhammad Ali Saagar",

    description:
      "Practical engineering experience, client applications and continuous professional development.",
  },
};

// ============================================================
// 02. EXPERIENCE PAGE LOADING STATE
// ============================================================

function ExperiencePageLoading() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading professional experience"
      className="theme-dark min-h-screen bg-[#101C17]"
    >

      <span className="sr-only">
        Loading published experience records...
      </span>

      {/* Hero Skeleton */}

      <div className="
        section-container py-16 sm:py-24
        motion-safe:animate-pulse
      ">

        <div className="
          grid items-center gap-12
          lg:grid-cols-[1.1fr_0.9fr]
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
              h-12 w-3/4 rounded-lg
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

          {/* Experience Summary Skeleton */}

          <div className="
            rounded-2xl border
            border-[#304238]
            bg-[#1D3328] p-7
          ">

            <div className="
              mb-7 flex items-center gap-4
            ">

              <div className="
                size-12 rounded-xl
                bg-[#304238]
              " />

              <div className="
                flex-1 space-y-3
              ">

                <div className="
                  h-6 w-40 max-w-full
                  rounded bg-[#304238]
                " />

                <div className="
                  h-3 w-28 rounded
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
                      h-32 rounded-xl
                      border border-[#304238]
                      bg-[#101C17]/60
                    "
                  />

                )
              )}

            </div>

            <div className="
              mt-5 h-20 rounded-xl
              bg-[#304238]
            " />

          </div>

        </div>

      </div>

      {/* Ivory Experience and Contributions Section */}

      <section className="theme-light bg-[#F4F5EF]">

        <div className="
          section-container py-16
          motion-safe:animate-pulse
        ">

          <div className="
            mb-8 h-10 w-80 max-w-full
            rounded-lg bg-[#DCE3D9]
          " />

          {/* Filter Controls */}

          <div className="mb-8 flex flex-wrap gap-3">

            {Array.from(
              { length: 3 },
              (_, index) => (

                <div
                  key={index}
                  className="
                    h-10 w-28 rounded-lg
                    bg-[#1D3328]
                  "
                />

              )
            )}

          </div>

          {/* Experience Cards */}

          <div className="space-y-5">

            {Array.from(
              { length: 3 },
              (_, index) => (

                <div
                  key={index}
                  className="
                    rounded-2xl border
                    border-[#304238]
                    bg-[#1D3328]
                    p-6 sm:p-8
                  "
                >

                  <div className="
                    flex flex-col gap-5
                    sm:flex-row
                  ">

                    <div className="
                      size-16 shrink-0
                      rounded-2xl bg-[#304238]
                    " />

                    <div className="
                      flex-1 space-y-4
                    ">

                      <div className="
                        h-5 w-28 rounded
                        bg-[#304238]
                      " />

                      <div className="
                        h-8 w-3/4 rounded
                        bg-[#304238]
                      " />

                      <div className="
                        h-4 w-1/2 rounded
                        bg-[#304238]
                      " />

                      <div className="
                        h-4 w-full rounded
                        bg-[#304238]
                      " />

                      <div className="
                        flex flex-wrap gap-3
                      ">

                        {Array.from(
                          { length: 4 },
                          (_, tagIndex) => (

                            <div
                              key={tagIndex}
                              className="
                                h-7 w-20 rounded-lg
                                bg-[#304238]
                              "
                            />

                          )
                        )}

                      </div>

                    </div>

                  </div>

                  <div className="
                    mt-6 flex justify-end
                    border-t border-[#304238]
                    pt-5
                  ">

                    <div className="
                      h-10 w-40 rounded-lg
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
// 03. DYNAMIC EXPERIENCE DATA
// ============================================================

async function ExperiencePageContent() {

  const [
    experienceData,
    profile,
  ] = await Promise.all([
    getPublicExperiencePageData(),
    getPublicProfile(),
  ]);

  return (
    <ExperienceClient
      experiences={experienceData.experiences}
      professionalApproach={
        experienceData.professionalApproach
      }
      statistics={experienceData.statistics}
      linkedinUrl={
        profile?.links.LinkedIn ?? null
      }
    />
  );
}

// ============================================================
// 04. MAIN EXPERIENCE PAGE
// ============================================================

export default function ExperiencePage() {

  return (
    <Suspense
      fallback={<ExperiencePageLoading />}
    >

      <ExperiencePageContent />

    </Suspense>
  );
}
