import type { Metadata } from "next";

import { Suspense } from "react";

import Link from "next/link";

import {
  Mail,
  ArrowRight,
} from "lucide-react";

import {
  getPublicProfile,
  getPublicSettings,
  getPublicEntry,
} from "@/lib/portfolio/public-data";

import ContactClient from "./ContactClient";

import type {
  ContactSocialMetadata,
} from "./ContactClient";

// ============================================================
// 01. PAGE METADATA
// ============================================================

export const metadata: Metadata = {
  title: "Contact",

  description:
    "Connect with Muhammad Ali Saagar for artificial intelligence, machine learning, software engineering, professional opportunities and project collaboration.",

  openGraph: {
    title:
      "Contact | Muhammad Ali Saagar",

    description:
      "Professional connections, collaboration opportunities and technical discussions.",
  },
};

// ============================================================
// 02. PUBLIC INQUIRY TOPICS
// ============================================================

function normalizeInquiryTopics(
  value: unknown
): string[] {

  if (!Array.isArray(value)) {
    return [];
  }

  return Array.from(
    new Set(
      value
        .filter(
          (topic): topic is string =>
            typeof topic === "string"
        )
        .map((topic) =>
          topic.trim()
        )
        .filter(Boolean)
    )
  );
}

// ============================================================
// 03. PUBLIC SOCIAL METADATA
// ============================================================

function normalizeSocialMetadata(
  value: unknown
): Record<string, ContactSocialMetadata> {

  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value)
  ) {
    return {};
  }

  const entries: [
    string,
    ContactSocialMetadata
  ][] = [];

  for (const [platform, item] of Object.entries(value)) {

    if (
      typeof item !== "object" ||
      item === null ||
      Array.isArray(item)
    ) {
      continue;
    }

    const data = item as Record<
      string,
      unknown
    >;

    const metadata: ContactSocialMetadata = {};

    if (typeof data.description === "string") {
      metadata.description =
        data.description.trim();
    }

    if (typeof data.icon === "string") {
      metadata.icon = data.icon;
    }

    if (typeof data.professional === "boolean") {
      metadata.professional =
        data.professional;
    }

    entries.push([
      platform.toLowerCase(),
      metadata,
    ]);
  }

  return Object.fromEntries(entries);
}

// ============================================================
// 04. EMAIL ADDRESS VALIDATION
// ============================================================

function normalizeEmail(
  email: string
): string {

  const value = email.trim();

  return /^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(
    value
  )
    ? value
    : "";
}

// ============================================================
// 05. CONTACT PAGE LOADING SKELETON
// ============================================================

function ContactPageLoading() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading contact information"
      className="theme-dark min-h-screen bg-[#101C17]"
    >

      <span className="sr-only">
        Loading published contact information...
      </span>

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
              h-7 w-40 rounded-full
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

            <div className="flex gap-3 pt-4">

              <div className="
                h-12 w-36 rounded-xl
                bg-[#1D3328]
              " />

              <div className="
                h-12 w-36 rounded-xl
                bg-[#1D3328]
              " />

            </div>

          </div>

          {/* Professional Identity Card */}

          <div className="
            rounded-3xl border border-[#304238]
            bg-[#1D3328] p-8
          ">

            <div className="flex items-center gap-4">

              <div className="
                size-16 rounded-2xl
                bg-[#304238]
              " />

              <div className="flex-1 space-y-3">

                <div className="
                  h-4 w-28 rounded
                  bg-[#304238]
                " />

                <div className="
                  h-7 w-3/4 rounded
                  bg-[#304238]
                " />

              </div>

            </div>

            <div className="mt-7 space-y-4">

              <div className="
                h-4 w-full rounded
                bg-[#304238]
              " />

              <div className="
                h-4 w-2/3 rounded
                bg-[#304238]
              " />

              <div className="
                h-12 rounded-xl
                bg-[#304238]
              " />

            </div>

          </div>

        </div>

      </div>

      {/* Ivory Contact Section */}

      <section className="theme-light bg-[#F4F5EF]">

        <div className="
          section-container py-12
          motion-safe:animate-pulse
        ">

          <div className="
            grid gap-5 md:grid-cols-3
          ">

            {Array.from(
              { length: 3 },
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
                    mb-4 h-6 w-24 rounded
                    bg-[#304238]
                  " />

                  <div className="
                    mb-5 h-4 w-3/4 rounded
                    bg-[#304238]
                  " />

                  <div className="
                    h-4 w-24 rounded
                    bg-[#304238]
                  " />

                </div>

              )
            )}

          </div>

          {/* Form Skeleton */}

          <div className="
            mt-12 grid gap-10
            lg:grid-cols-[0.7fr_1.3fr]
          ">

            <div className="space-y-5">

              <div className="
                h-10 w-3/4 rounded-lg
                bg-[#DCE3D9]
              " />

              <div className="
                h-4 w-full rounded
                bg-[#DCE3D9]
              " />

              <div className="
                h-4 w-4/5 rounded
                bg-[#DCE3D9]
              " />

              {Array.from(
                { length: 3 },
                (_, index) => (

                  <div
                    key={index}
                    className="
                      h-20 rounded-xl
                      bg-[#DCE3D9]
                    "
                  />

                )
              )}

            </div>

            <div className="
              rounded-3xl border
              border-[#304238]
              bg-[#1D3328] p-8
            ">

              <div className="
                mb-7 h-7 w-48 rounded
                bg-[#304238]
              " />

              <div className="
                grid gap-5 sm:grid-cols-2
              ">

                <div className="
                  h-12 rounded-xl bg-[#304238]
                " />

                <div className="
                  h-12 rounded-xl bg-[#304238]
                " />

              </div>

              <div className="
                mt-5 h-12 rounded-xl
                bg-[#304238]
              " />

              <div className="
                mt-5 h-40 rounded-xl
                bg-[#304238]
              " />

              <div className="
                mt-5 h-12 rounded-xl
                bg-[#304238]
              " />

            </div>

          </div>

        </div>

      </section>

    </section>
  );
}

// ============================================================
// 06. CONTACT UNAVAILABLE STATE
// ============================================================

function ContactUnavailable() {

  return (
    <section className="
      theme-dark min-h-[70vh]
      bg-[#101C17]
    ">

      <div className="
        section-container flex
        min-h-[70vh] items-center
        justify-center py-16
      ">

        <div className="
          w-full max-w-xl rounded-3xl
          border border-[#304238]
          bg-[#1D3328] p-10
          text-center
        ">

          <div className="
            mx-auto mb-6 grid size-20
            place-items-center rounded-2xl
            bg-[#B7F34A]/10
            text-[#B7F34A]
          ">

            <Mail
              size={32}
              strokeWidth={1.5}
            />

          </div>

          <h1 className="
            font-display text-3xl
            font-semibold text-[#F4F5EF]
          ">
            Contact
          </h1>

          <p className="
            mt-4 text-sm leading-relaxed
            text-[#A6ADA7]
          ">
            Contact information is currently unavailable.
          </p>

          <Link
            href="/projects"
            className="
              button primary mt-7
              inline-flex items-center gap-2
            "
          >
            Explore Projects

            <ArrowRight size={17} />
          </Link>

        </div>

      </div>

    </section>
  );
}

// ============================================================
// 07. DYNAMIC PUBLIC CONTACT DATA
// ============================================================

async function ContactPageContent() {

  const [
    profile,
    settings,
    profileRecord,
  ] = await Promise.all([
    getPublicProfile(),

    getPublicSettings(),

    getPublicEntry(
      "profile",
      "personal-profile"
    ),
  ]);

  // Contact visibility is managed through published settings.

  if (
    !profile ||
    settings?.contactEnabled !== true
  ) {
    return <ContactUnavailable />;
  }

  const inquiryTopics =
    normalizeInquiryTopics(
      settings.inquiryTopics
    );

  const socialMetadata =
    normalizeSocialMetadata(
      profileRecord?.data.socialPlatforms
    );

  // Pass only information required by the Contact page.

  const publicContactProfile = {
    name: profile.name,

    title: profile.title,

    email: normalizeEmail(
      profile.email
    ),

    phone:
      settings.showPhoneNumber === true
        ? profile.phone
        : "",

    location: profile.location,

    links: profile.links,
  };

  return (
    <ContactClient
      profile={publicContactProfile}
      inquiryTopics={inquiryTopics}
      socialMetadata={socialMetadata}
    />
  );
}

// ============================================================
// 08. MAIN CONTACT PAGE
// ============================================================

export default function ContactPage() {

  return (
    <Suspense
      fallback={<ContactPageLoading />}
    >

      <ContactPageContent />

    </Suspense>
  );
}
