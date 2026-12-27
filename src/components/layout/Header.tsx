import { Suspense } from "react";

import { existsSync } from "node:fs";
import path from "node:path";

import HeaderClient from "./HeaderClient";

import type {
  HeaderDocumentLink,
} from "./HeaderClient";

import {
  getPublicProfile,
  getPublicSettings,
} from "@/lib/portfolio/public-data";

// ============================================================
// PUBLIC DOCUMENT AVAILABILITY
// ============================================================

function availableDocument(
  url: string | null | undefined
): string | null {

  if (!url) {
    return null;
  }

  // Remote URLs have already been normalized
  // by the public portfolio data layer.

  if (!url.startsWith("/")) {
    return url;
  }

  try {
    const decoded = decodeURIComponent(url);

    if (
      decoded.startsWith("//") ||
      decoded.includes("\\") ||
      decoded.split("/").includes("..") ||
      decoded.split("/").includes(".")
    ) {
      return null;
    }

    const documentPath = path.join(
      process.cwd(),
      "public",
      decoded.slice(1)
    );

    return existsSync(documentPath)
      ? url
      : null;

  } catch {
    return null;
  }
}

// ============================================================
// SERVER-SIDE HEADER DATA
// ============================================================

async function HeaderContent() {

  const [profile, settings] = await Promise.all([
    getPublicProfile(),
    getPublicSettings(),
  ]);

  // ----------------------------------------------------------
  // Professional Branding
  // ----------------------------------------------------------

  const brandName =
    profile?.name || "Portfolio";

  const brandSubtitle = (
    profile?.professionalTitles[0] ||
    profile?.title ||
    "Professional Portfolio"
  ).toUpperCase();

  // ----------------------------------------------------------
  // Contact Visibility
  // ----------------------------------------------------------

  const contactEnabled =
    settings?.contactEnabled === true;

  // ----------------------------------------------------------
  // Public Resume and Transcript
  // ----------------------------------------------------------

  const documents: HeaderDocumentLink[] = [];

  const resumeUrl =
    settings?.showResume === true
      ? availableDocument(profile?.resumeUrl)
      : null;

  const transcriptUrl =
    settings?.showTranscript === true
      ? availableDocument(profile?.transcriptUrl)
      : null;

  if (resumeUrl) {
    documents.push({
      label: "Résumé",
      href: resumeUrl,
      description:
        "Professional experience, skills and qualifications",
    });
  }

  if (transcriptUrl) {
    documents.push({
      label: "Academic Transcript",
      href: transcriptUrl,
      description:
        "University coursework and academic performance",
    });
  }

  // ----------------------------------------------------------
  // Interactive Header
  // ----------------------------------------------------------

  return (
    <HeaderClient
      brandName={brandName}
      brandSubtitle={brandSubtitle}
      contactEnabled={contactEnabled}
      documents={documents}
    />
  );
}

// ============================================================
// PUBLIC HEADER
// ============================================================

export default function Header() {
  return (
    <Suspense fallback={null}>
      <HeaderContent />
    </Suspense>
  );
}
