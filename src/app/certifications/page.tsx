import type { Metadata } from "next";

import { Suspense } from "react";

import {
  getPublicCertifications,
} from "@/lib/portfolio/public-data";

import CertificationsClient from "./CertificationsClient";

// ============================================================
// 01. PAGE METADATA
// ============================================================

export const metadata: Metadata = {
  title: "Certifications",

  description:
    "Explore Muhammad Ali Saagar's professional certifications, specializations and verified credentials in artificial intelligence, machine learning, deep learning, data science and software engineering.",

  openGraph: {
    title:
      "Certifications | Muhammad Ali Saagar",

    description:
      "Professional certifications, specializations and continuous learning achievements.",
  },
};

// ============================================================
// 02. CERTIFICATIONS LOADING SKELETON
// ============================================================

function CertificationsLoading() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading certifications"
      className="
        theme-dark min-h-screen
        bg-[#101C17]
      "
    >
      <div className="section-container py-16 sm:py-24">

        <span className="sr-only">
          Loading published certifications...
        </span>

        <div className="motion-safe:animate-pulse">

          {/* ==================================================
              HERO SECTION
          ================================================== */}

          <div className="
            grid items-center gap-10
            lg:grid-cols-[1.1fr_0.9fr]
          ">

            {/* Hero Text */}

            <div className="space-y-5">

              <div className="
                h-7 w-44 rounded-full
                bg-[#1D3328]
              " />

              <div className="
                h-20 w-96 max-w-full
                rounded-xl bg-[#1D3328]
              " />

              <div className="
                h-7 w-3/4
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

            {/* Hero Overview Card */}

            <div className="
              min-h-[300px] rounded-2xl
              border border-[#304238]
              bg-[#1D3328] p-7
            ">

              <div className="
                mb-7 flex items-center gap-4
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

              <div className="
                grid grid-cols-2 gap-4
              ">

                {Array.from(
                  { length: 4 },
                  (_, index) => (

                    <div
                      key={index}
                      className="
                        h-24 rounded-xl
                        border border-[#304238]
                        bg-[#101C17]/50
                      "
                    />

                  )
                )}

              </div>

            </div>

          </div>

          {/* ==================================================
              CERTIFICATION STATISTICS
          ================================================== */}

          <div className="
            mt-12 grid grid-cols-2 gap-4
            lg:grid-cols-4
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
                      h-7 w-12 rounded
                      bg-[#304238]
                    " />

                    <div className="
                      h-3 w-full rounded
                      bg-[#304238]
                    " />

                  </div>

                </div>

              )
            )}

          </div>

          {/* ==================================================
              SEARCH AND FILTERS
          ================================================== */}

          <div className="mt-16">

            <div className="
              mb-6 h-10 w-72 max-w-full
              rounded-lg bg-[#1D3328]
            " />

            <div className="
              rounded-2xl border
              border-[#304238]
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

            </div>

          </div>

          {/* ==================================================
              CERTIFICATION CARDS
          ================================================== */}

          <div className="
            mt-8 space-y-8
          ">

            {Array.from(
              { length: 2 },
              (_, groupIndex) => (

                <div
                  key={groupIndex}
                  className="
                    overflow-hidden rounded-2xl
                    border border-[#304238]
                    bg-[#1D3328]
                  "
                >

                  {/* Specialization Heading */}

                  <div className="
                    flex items-center gap-4
                    border-b border-[#304238]
                    p-6
                  ">

                    <div className="
                      size-14 shrink-0
                      rounded-xl bg-[#304238]
                    " />

                    <div className="
                      flex-1 space-y-3
                    ">

                      <div className="
                        h-5 w-3/4 rounded
                        bg-[#304238]
                      " />

                      <div className="
                        h-3 w-1/2 rounded
                        bg-[#304238]
                      " />

                    </div>

                  </div>

                  {/* Individual Certificate Previews */}

                  <div className="
                    grid gap-5 p-5
                    sm:grid-cols-2
                    xl:grid-cols-3
                  ">

                    {Array.from(
                      { length: 3 },
                      (_, courseIndex) => (

                        <div
                          key={courseIndex}
                          className="
                            overflow-hidden
                            rounded-xl border
                            border-[#304238]
                            bg-[#101C17]/50
                          "
                        >

                          <div className="
                            aspect-[4/3]
                            bg-[#304238]
                          " />

                          <div className="
                            space-y-3 p-5
                          ">

                            <div className="
                              h-3 w-28 rounded
                              bg-[#304238]
                            " />

                            <div className="
                              h-5 w-full rounded
                              bg-[#304238]
                            " />

                            <div className="
                              h-4 w-3/4 rounded
                              bg-[#304238]
                            " />

                            <div className="
                              mt-5 h-10 w-36
                              rounded-lg
                              bg-[#304238]
                            " />

                          </div>

                        </div>

                      )
                    )}

                  </div>

                </div>

              )
            )}

          </div>

        </div>

      </div>

    </section>
  );
}

// ============================================================
// 03. PUBLISHED CERTIFICATION DATA
// ============================================================

async function CertificationsContent() {

  const groups =
    await getPublicCertifications();

  return (
    <CertificationsClient
      groups={groups}
    />
  );
}

// ============================================================
// 04. MAIN CERTIFICATIONS PAGE
// ============================================================

export default function CertificationsPage() {

  return (
    <Suspense
      fallback={<CertificationsLoading />}
    >

      <CertificationsContent />

    </Suspense>
  );
}