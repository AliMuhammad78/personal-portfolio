import { Suspense } from "react";

import FooterClient from "./FooterClient";

import type {
  FooterPublicProfile,
} from "./FooterClient";

import {
  getPublicProfile,
  getPublicSettings,
  getPublicEducation,
} from "@/lib/portfolio/public-data";

// ============================================================
// SERVER-SIDE FOOTER CONTENT
// ============================================================

async function FooterContent() {

  const [
    profile,
    settings,
    education,
  ] = await Promise.all([
    getPublicProfile(),
    getPublicSettings(),
    getPublicEducation(),
  ]);

  // ----------------------------------------------------------
  // Professional Identity
  // ----------------------------------------------------------

  const name =
    profile?.name || "Portfolio";

  const title =
    profile?.professionalTitles.join(" · ") ||
    profile?.title ||
    "";

  // ----------------------------------------------------------
  // Academic and Professional Description
  // ----------------------------------------------------------

  const academicDescription =
    education?.degree && education.university
      ? `${education.degree} student at ${education.university}, exploring intelligent systems, data science, software engineering and production AI.`
      : "Exploring intelligent systems, data science, software engineering and production AI.";

  const description =
    profile?.headline &&
    profile.headline !== profile.title
      ? profile.headline
      : academicDescription;

  // ----------------------------------------------------------
  // Contact Visibility
  // ----------------------------------------------------------

  const contactEnabled =
    Boolean(profile) &&
    settings?.contactEnabled === true;

  const showPhoneNumber =
    settings?.showPhoneNumber === true;

  // ----------------------------------------------------------
  // Public Email
  // ----------------------------------------------------------

  const emailValue =
    profile?.email.trim() || "";

  const email =
    contactEnabled &&
    /^[^\s@?#]+@[^\s@?#]+\.[^\s@?#]+$/.test(emailValue)
      ? emailValue
      : "";

  // ----------------------------------------------------------
  // Public Phone Number
  // ----------------------------------------------------------

  const phoneValue =
    profile?.phone.trim() || "";

  const phone =
    contactEnabled &&
    showPhoneNumber &&
    /^\+?[0-9\s().-]+$/.test(phoneValue) &&
    phoneValue.replace(/\D/g, "").length >= 7
      ? phoneValue
      : "";

  // ----------------------------------------------------------
  // Public Location
  // ----------------------------------------------------------

  const location =
    contactEnabled
      ? profile?.location || ""
      : "";

  // ----------------------------------------------------------
  // Public Social Links
  // ----------------------------------------------------------

  const links =
    profile?.links || {};

  // ----------------------------------------------------------
  // Safe Client Properties
  // ----------------------------------------------------------

  const publicProfile: FooterPublicProfile = {
    name,
    title,
    description,
    email,
    phone,
    location,
    links,
  };

  return (
    <FooterClient
      profile={publicProfile}
      contactEnabled={contactEnabled}
    />
  );
}

// ============================================================
// PUBLIC FOOTER COMPONENT
// ============================================================

export default function Footer() {

  return (
    <Suspense fallback={null}>
      <FooterContent />
    </Suspense>
  );
}
