import type { Metadata } from "next";

import { Suspense } from "react";

import {
  getPublicSkillsPageData,
} from "@/lib/portfolio/public-data";

import SkillsClient from "./SkillsClient";

// ============================================================
// 01. PAGE METADATA
// ============================================================

export const metadata: Metadata = {
  title: "Skills & Technologies",

  description:
    "Explore Muhammad Ali Saagar's technical skills in artificial intelligence, machine learning, deep learning, computer vision, full-stack development, data science, mathematics and computing.",

  openGraph: {
    title:
      "Skills & Technologies | Muhammad Ali Saagar",

    description:
      "Technical expertise, applied skills, academic foundations and continuous professional learning.",
  },
};

// ============================================================
// 02. SKILLS PAGE LOADING SKELETON
// ============================================================

function SkillsPageLoading() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading skills and technologies"
      className="
        theme-dark min-h-screen
        bg-[#101C17]
      "
    >

      <div className="section-container py-16 sm:py-24">

        <span className="sr-only">
          Loading published technical skills...
        </span>

        <div className="motion-safe:animate-pulse">

          {/* ==================================================
              HERO SECTION
          ================================================== */}

          <div className="
            grid items-center gap-12
            lg:grid-cols-[1.2fr_0.8fr]
          ">

            {/* Hero Text */}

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
                h-8 w-3/4
                rounded-lg bg-[#1D3328]
              " />

              <div className="space-y-3">

                <div className="
                  h-4 w-full
                  rounded bg-[#1D3328]
                " />

                <div className="
                  h-4 w-5/6
                  rounded bg-[#1D3328]
                " />

                <div className="
                  h-4 w-2/3
                  rounded bg-[#1D3328]
                " />

              </div>

              <div className="
                flex flex-wrap gap-3 pt-4
              ">

                <div className="
                  h-12 w-40
                  rounded-xl bg-[#1D3328]
                " />

                <div className="
                  h-12 w-36
                  rounded-xl bg-[#1D3328]
                " />

              </div>

            </div>

            {/* Technical Overview Card */}

            <div className="
              rounded-2xl border
              border-[#304238]
              bg-[#1D3328] p-7
            ">

              <div className="
                mb-8 flex items-center gap-4
              ">

                <div className="
                  size-14 rounded-xl
                  bg-[#304238]
                " />

                <div className="
                  flex-1 space-y-3
                ">

                  <div className="
                    h-5 w-40 max-w-full
                    rounded bg-[#304238]
                  " />

                  <div className="
                    h-3 w-28
                    rounded bg-[#304238]
                  " />

                </div>

              </div>

              <div className="space-y-5">

                {Array.from(
                  { length: 4 },
                  (_, index) => (

                    <div
                      key={index}
                      className="space-y-3"
                    >

                      <div className="
                        flex items-center
                        justify-between
                      ">

                        <div className="
                          h-4 w-32 rounded
                          bg-[#304238]
                        " />

                        <div className="
                          h-4 w-8 rounded
                          bg-[#304238]
                        " />

                      </div>

                      <div className="
                        h-2 rounded-full
                        bg-[#304238]
                      " />

                    </div>

                  )
                )}

              </div>

            </div>

          </div>

          {/* ==================================================
              TECHNICAL STATISTICS
          ================================================== */}

          <div className="
            mt-12 grid grid-cols-2
            gap-4 lg:grid-cols-4
          ">

            {Array.from(
              { length: 4 },
              (_, index) => (

                <div
                  key={index}
                  className="
                    flex items-center gap-4
                    rounded-xl border
                    border-[#304238]
                    bg-[#1D3328] p-5
                  "
                >

                  <div className="
                    size-12 shrink-0
                    rounded-xl bg-[#304238]
                  " />

                  <div className="
                    flex-1 space-y-3
                  ">

                    <div className="
                      h-7 w-12
                      rounded bg-[#304238]
                    " />

                    <div className="
                      h-3 w-full
                      rounded bg-[#304238]
                    " />

                  </div>

                </div>

              )
            )}

          </div>

          {/* ==================================================
              SEARCH AND FILTER CONTROLS
          ================================================== */}

          <div className="
            mt-16 rounded-2xl
            border border-[#304238]
            bg-[#1D3328] p-5
          ">

            <div className="
              grid gap-4 md:grid-cols-3
            ">

              {Array.from(
                { length: 3 },
                (_, index) => (

                  <div
                    key={index}
                    className="
                      h-12 rounded-xl
                      bg-[#304238]
                    "
                  />

                )
              )}

            </div>

            <div className="
              mt-5 flex flex-wrap gap-3
              border-t border-[#304238]
              pt-5
            ">

              {Array.from(
                { length: 6 },
                (_, index) => (

                  <div
                    key={index}
                    className="
                      h-8 w-24 rounded-lg
                      bg-[#304238]
                    "
                  />

                )
              )}

            </div>

          </div>

          {/* ==================================================
              IVORY SKILL CARDS
          ================================================== */}

          <div className="
            mt-8 grid gap-6
            lg:grid-cols-2
          ">

            {Array.from(
              { length: 4 },
              (_, index) => (

                <div
                  key={index}
                  className="
                    rounded-2xl border
                    border-[#DCE3D9]
                    bg-[#F4F5EF]
                    p-6 sm:p-8
                  "
                >

                  <div className="
                    mb-6 flex items-center
                    justify-between
                  ">

                    <div className="
                      size-14 rounded-xl
                      bg-[#DCE3D9]
                    " />

                    <div className="
                      h-4 w-16 rounded
                      bg-[#DCE3D9]
                    " />

                  </div>

                  <div className="
                    mb-4 h-8 w-3/4
                    rounded bg-[#DCE3D9]
                  " />

                  <div className="space-y-3">

                    <div className="
                      h-4 w-full rounded
                      bg-[#DCE3D9]
                    " />

                    <div className="
                      h-4 w-5/6 rounded
                      bg-[#DCE3D9]
                    " />

                  </div>

                  {/* Skill Tag Groups */}

                  {Array.from(
                    { length: 2 },
                    (_, stageIndex) => (

                      <div
                        key={stageIndex}
                        className="mt-7"
                      >

                        <div className="
                          mb-3 h-4 w-20
                          rounded bg-[#DCE3D9]
                        " />

                        <div className="
                          flex flex-wrap gap-3
                        ">

                          {Array.from(
                            { length: 6 },
                            (_, skillIndex) => (

                              <div
                                key={skillIndex}
                                className="
                                  h-9 rounded-lg
                                  bg-[#1D3328]/80
                                "
                                style={{
                                  width:
                                    70 +
                                    (skillIndex % 3) *
                                      22,
                                }}
                              />

                            )
                          )}

                        </div>

                      </div>

                    )
                  )}

                </div>

              )
            )}

          </div>

          {/* ==================================================
              CURRENT LEARNING CARDS
          ================================================== */}

          <div className="mt-16">

            <div className="
              mb-7 h-9 w-72 max-w-full
              rounded-lg bg-[#1D3328]
            " />

            <div className="
              grid gap-5
              sm:grid-cols-2 xl:grid-cols-4
            ">

              {Array.from(
                { length: 4 },
                (_, index) => (

                  <div
                    key={index}
                    className="
                      rounded-2xl border
                      border-[#304238]
                      bg-[#1D3328] p-6
                    "
                  >

                    <div className="
                      mb-6 size-12 rounded-xl
                      bg-[#304238]
                    " />

                    <div className="
                      mb-3 h-6 w-3/4
                      rounded bg-[#304238]
                    " />

                    <div className="
                      mb-5 h-3 w-1/2
                      rounded bg-[#304238]
                    " />

                    <div className="space-y-3">

                      <div className="
                        h-3 rounded
                        bg-[#304238]
                      " />

                      <div className="
                        h-3 rounded
                        bg-[#304238]
                      " />

                      <div className="
                        h-3 w-4/5 rounded
                        bg-[#304238]
                      " />

                    </div>

                  </div>

                )
              )}

            </div>

          </div>

        </div>

      </div>

    </section>
  );
}

// ============================================================
// 03. PUBLISHED SKILLS DATA
// ============================================================

async function SkillsPageContent() {

  const {
    domains,
    currentLearning,
  } = await getPublicSkillsPageData();

  return (
    <SkillsClient
      domains={domains}
      currentLearning={currentLearning}
    />
  );
}

// ============================================================
// 04. MAIN SKILLS PAGE
// ============================================================

export default function SkillsPage() {

  return (
    <Suspense fallback={<SkillsPageLoading />}>

      <SkillsPageContent />

    </Suspense>
  );
}