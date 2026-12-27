"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import {
  ArrowUp,
  ArrowUpRight,
  Mail,
  Phone,
  MapPin,
  Copy,
  Check,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "motion/react";

// ============================================================
// PUBLIC FOOTER TYPES
// ============================================================

export interface FooterPublicProfile {
  name: string;
  title: string;
  description: string;
  email: string;
  phone: string;
  location: string;
  links: Record<string, string>;
}

export interface FooterClientProps {
  profile: FooterPublicProfile;
  contactEnabled: boolean;
}

// ============================================================
// FOOTER NAVIGATION CONFIGURATION
// ============================================================

const portfolioLinks = [
  { label: "Home", href: "/" },
  { label: "Projects", href: "/projects" },
  { label: "Experience", href: "/experience" },
  { label: "Skills & Technologies", href: "/skills" },
  { label: "Certifications", href: "/certifications" },
];

const defaultResourceLinks = [
  { label: "Education", href: "/education" },
  { label: "Code Gallery", href: "/code" },
  { label: "Learning Resources", href: "/learning" },
  { label: "Contact", href: "/contact" },
];

const professionalPlatformNames = [
  "GitHub",
  "LinkedIn",
  "Kaggle",
  "YouTube",
];

// ============================================================
// REUSABLE FOOTER NAVIGATION GROUP
// ============================================================

interface FooterLinksProps {
  title: string;
  links: {
    label: string;
    href: string;
  }[];
}

function FooterLinks({
  title,
  links,
}: FooterLinksProps) {
  return (
    <div>
      <h3
        className="
          mb-5 text-sm font-semibold
          tracking-wide text-[#F4F5EF]
        "
      >
        {title}
      </h3>

      <ul className="space-y-3">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="
                group inline-flex items-center gap-1.5
                text-[13px] text-[#A6ADA7]
                transition-colors duration-300
                hover:text-[#B7F34A]
                motion-reduce:transition-none
              "
            >
              {link.label}

              <ArrowUpRight
                size={12}
                aria-hidden="true"
                className="
                  -translate-x-1 opacity-0
                  transition-all duration-300
                  group-hover:translate-x-0
                  group-hover:opacity-100
                  motion-reduce:transform-none
                  motion-reduce:transition-none
                "
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ============================================================
// MAIN FOOTER COMPONENT
// ============================================================

export default function FooterClient({
  profile,
  contactEnabled,
}: FooterClientProps) {

  const pathname = usePathname() ?? "/";

  const reduceMotion = useReducedMotion();

  const name = profile.name.trim() || "Portfolio";

  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  // ----------------------------------------------------------
  // Conditional Contact Details
  // ----------------------------------------------------------

  const hasEmail =
    contactEnabled && Boolean(profile.email.trim());

  const hasPhone =
    contactEnabled && Boolean(profile.phone.trim());

  const hasLocation =
    contactEnabled && Boolean(profile.location.trim());

  const hasContactDetails =
    hasEmail || hasPhone || hasLocation;

  // ----------------------------------------------------------
  // Dynamic Navigation
  // ----------------------------------------------------------

  const resourceLinks = defaultResourceLinks.filter(
    (link) =>
      link.href !== "/contact" ||
      contactEnabled
  );

  // ----------------------------------------------------------
  // Dynamic Professional and Social Platforms
  // ----------------------------------------------------------

  const publishedLinks = Object.entries(
    profile.links
  )
    .filter(
      ([label, href]) =>
        label.trim().length > 0 &&
        typeof href === "string" &&
        href.trim().length > 0
    )
    .map(([label, href]) => ({
      label,
      href,
    }));

  const professionalLinks =
    professionalPlatformNames.flatMap((platform) => {
      const item = publishedLinks.find(
        (link) =>
          link.label.toLowerCase() ===
          platform.toLowerCase()
      );

      return item ? [item] : [];
    });

  const professionalNames = new Set(
    professionalPlatformNames.map(
      (platform) => platform.toLowerCase()
    )
  );

  const socialLinks = publishedLinks.filter(
    (link) =>
      !professionalNames.has(
        link.label.toLowerCase()
      )
  );

  const [copyStatus, setCopyStatus] = useState<
    "idle" | "copied" | "error"
  >("idle");

  // ----------------------------------------------------------
  // Prerender-safe Copyright Year
  // ----------------------------------------------------------

  const [currentYear, setCurrentYear] = useState(2026);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  // ----------------------------------------------------------
  // Copy Email Functionality
  // ----------------------------------------------------------

  async function copyEmail() {

    if (!hasEmail) {
      return;
    }

    try {
      await navigator.clipboard.writeText(profile.email);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }
  }

  useEffect(() => {
    if (copyStatus === "idle") return;

    const timeout = window.setTimeout(() => {
      setCopyStatus("idle");
    }, 2500);

    return () => window.clearTimeout(timeout);
  }, [copyStatus]);

  // ----------------------------------------------------------
  // Back to Top
  // ----------------------------------------------------------

  function scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }

  // Do not display public footer content on
  // private administration screens.

  if (
    pathname === "/admin" ||
    pathname.startsWith("/admin/")
  ) {
    return null;
  }

  // ==========================================================
  // COMPONENT UI
  // ==========================================================

  return (
    <>
      {/* ====================================================
          01. IVORY CONTACT CTA SECTION
      ==================================================== */}

      {contactEnabled && (
      <section
        aria-labelledby="footer-cta-heading"
        className="
          theme-light relative isolate
          overflow-hidden
          border-t border-[#DCE3D9]
          bg-[#F4F5EF]
          text-[#101C17]
        "
      >
        {/* Subtle Decorative Background */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute
            -right-32 -top-40 -z-10
            size-[480px] rounded-full
            bg-[#315A34]/[0.04]
            blur-[90px]
          "
        />

        {/* Decorative Outer Ring */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute
            -right-32 -bottom-44 -z-10
            hidden size-[460px] rounded-full
            border border-[#315A34]/[0.08]
            lg:block
          "
        />

        {/* Decorative Inner Ring */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute
            -right-20 -bottom-32 -z-10
            hidden size-[350px] rounded-full
            border border-[#315A34]/[0.08]
            lg:block
          "
        />

        {/* CTA Content Container */}

        <div
          className="
            mx-auto max-w-[1440px]
            px-5 py-16
            sm:px-8 sm:py-20
            lg:px-12 lg:py-24
          "
        >
          <motion.div
            initial={
              reduceMotion
                ? false
                : {
                    y: 16,
                    opacity: 0.8,
                  }
            }
            whileInView={{
              y: 0,
              opacity: 1,
            }}
            viewport={{
              once: true,
              amount: 0.15,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.5,
              ease: "easeOut",
            }}
            className="
              relative flex flex-col
              items-start justify-between
              gap-8
              lg:flex-row lg:items-center
            "
          >
            {/* CTA Text */}

            <div className="relative max-w-3xl">

              <div
                className="
                  mb-4 flex items-center gap-2
                  text-xs font-semibold
                  uppercase tracking-[0.16em]
                  text-[#315A34]
                "
              >
                <span
                  aria-hidden="true"
                  className="
                    size-2 rounded-full
                    bg-[#315A34]
                    ring-4 ring-[#315A34]/10
                  "
                />

                Let&apos;s collaborate
              </div>

              <h2
                id="footer-cta-heading"
                className="
                  text-3xl font-bold
                  leading-[1.15]
                  tracking-tight
                  text-[#101C17]
                  sm:text-4xl
                  lg:text-5xl
                "
              >
                Have something interesting in mind?

                <span
                  className="
                    mt-2 block
                    text-[#315A34]
                  "
                >
                  Let&apos;s connect.
                </span>
              </h2>

              <p
                className="
                  mt-5 max-w-xl
                  text-sm leading-relaxed
                  text-[#52645A]
                  sm:text-base sm:leading-7
                "
              >
                Open to professional opportunities, AI projects,
                software engineering and meaningful technical
                collaboration.
              </p>

            </div>

            {/* Contact CTA Button */}

            <Link
              href="/contact"
              className="
                group relative inline-flex shrink-0
                items-center justify-center gap-4
                rounded-xl
                border border-[#A5DF35]
                bg-[#B7F34A]
                px-7 py-4

                text-sm font-bold
                text-[#101C17]

                shadow-[0_4px_14px_#101C1710]
                transition-all duration-300

                hover:bg-[#A5DF35]
                hover:shadow-[0_10px_25px_#101C1720]

                motion-safe:hover:-translate-y-1
                motion-reduce:transition-none

                focus-visible:outline-2
                focus-visible:outline-offset-4
                focus-visible:outline-[#315A34]
              "
            >
              Get In Touch

              <ArrowUpRight
                size={19}
                strokeWidth={2}
                aria-hidden="true"
                className="
                  transition-transform duration-300
                  motion-safe:group-hover:-translate-y-0.5
                  motion-safe:group-hover:translate-x-0.5
                  motion-reduce:transition-none
                "
              />
            </Link>

          </motion.div>
        </div>
      </section>
      )}

      {/* ====================================================
          02. MAIN DARK FOOTER
      ==================================================== */}

      <footer
        className="
          theme-dark relative isolate
          overflow-hidden
          border-t border-[#304238]
          bg-[#101C17]
          text-[#F4F5EF]
        "
        style={{ padding: 0 }}
      >
        {/* ==================================================
            SUBTLE BACKGROUND EFFECTS
        ================================================== */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute
            inset-x-0 top-0 -z-10 h-px
            bg-gradient-to-r
            from-transparent
            via-[#B7F34A]/35
            to-transparent
          "
        />

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute
            -right-40 -top-40 -z-10
            size-[420px] rounded-full
            bg-[#B7F34A]/[0.025]
            blur-[100px]
          "
        />

        {/* ==================================================
            FOOTER CONTENT CONTAINER
        ================================================== */}

        <div
          className="
            mx-auto max-w-[1440px]
            px-5 sm:px-8 lg:px-12
          "
        >
          {/* ================================================
              MAIN FOOTER GRID
          ================================================ */}

          <div
            className="
              grid gap-10
              border-b border-[#304238]
              pb-12 pt-14

              sm:grid-cols-2

              lg:grid-cols-[1.5fr_0.85fr_0.85fr_1.15fr]
              lg:gap-8
              lg:pt-16
            "
          >
            {/* ==============================================
                PROFESSIONAL IDENTITY
            ============================================== */}

            <div className="max-w-sm">

              {/* Brand Logo */}

              <Link
                href="/"
                aria-label={`${name} — Home`}
                className="
                  group inline-flex items-center gap-3
                "
              >
                <div
                  className="
                    grid size-12 place-items-center

                    rounded-xl
                    border border-[#B7F34A]/25
                    bg-[#1D3328]

                    transition-colors duration-300

                    group-hover:border-[#B7F34A]/70

                    motion-reduce:transition-none
                  "
                >
                  <span
                    className="
                      text-[23px] font-extrabold
                      tracking-[-0.12em]
                      text-[#F4F5EF]
                    "
                  >
                    {initials}
                    <span className="text-[#B7F34A]">
                      .
                    </span>
                  </span>
                </div>

                <div>
                  <span
                    className="
                      block text-[15px]
                      font-bold text-[#F4F5EF]
                    "
                  >
                    {name}
                  </span>

                  <span
                    className="
                      mt-0.5 block
                      text-[11px]
                      tracking-wide
                      text-[#A6ADA7]
                    "
                  >
                    PERSONAL PORTFOLIO
                  </span>
                </div>
              </Link>

              {/* Professional Title */}

              <p
                className="
                  mt-5 text-sm font-medium
                  leading-relaxed
                  text-[#B7F34A]
                "
              >
                {profile.title}
              </p>

              {/* Professional Description */}

              <p
                className="
                  mt-3 text-[13px]
                  leading-7 text-[#A6ADA7]
                "
              >
                {profile.description}
              </p>

              {/* Professional Platforms */}

              <div
                className="
                  mt-6 flex flex-wrap gap-2
                "
              >
                {professionalLinks.map((platform) => (
                  <a
                    key={platform.label}
                    href={platform.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="
                      inline-flex items-center gap-1.5
                      rounded-md
                      border border-[#304238]
                      bg-[#1D3328]/60
                      px-3 py-2

                      text-xs font-medium
                      text-[#A6ADA7]

                      transition-all duration-300

                      hover:border-[#B7F34A]/40
                      hover:bg-[#263E31]
                      hover:text-[#B7F34A]

                      motion-reduce:transition-none
                    "
                  >
                    {platform.label}

                    <ArrowUpRight
                      size={11}
                      aria-hidden="true"
                    />
                  </a>
                ))}
              </div>

            </div>

            {/* ==============================================
                PORTFOLIO NAVIGATION
            ============================================== */}

            <FooterLinks
              title="Portfolio"
              links={portfolioLinks}
            />

            {/* ==============================================
                LEARNING AND RESOURCES
            ============================================== */}

            <FooterLinks
              title="Explore"
              links={resourceLinks}
            />

            {/* ==============================================
                CONTACT INFORMATION
            ============================================== */}

            <div>
              {hasContactDetails && (<>
              <h3
                className="
                  mb-5 text-sm font-semibold
                  tracking-wide text-[#F4F5EF]
                "
              >
                Contact
              </h3>

              <div className="space-y-5">

                {hasEmail && (<>
                {/* ==========================================
                    EMAIL ADDRESS
                ========================================== */}

                <div className="flex items-start gap-3">

                  <Mail
                    size={17}
                    strokeWidth={1.7}
                    aria-hidden="true"
                    className="
                      mt-0.5 shrink-0
                      text-[#B7F34A]
                    "
                  />

                  <div className="min-w-0 flex-1">

                    <span
                      className="
                        block text-[11px]
                        text-[#A6ADA7]
                      "
                    >
                      Email
                    </span>

                    <a
                      href={`mailto:${profile.email}`}
                      className="
                        mt-1 block break-all
                        text-[13px]
                        text-[#F4F5EF]

                        transition-colors
                        hover:text-[#B7F34A]
                      "
                    >
                      {profile.email}
                    </a>

                  </div>

                  {/* Copy Email Button */}

                  <button
                    type="button"
                    onClick={copyEmail}
                    aria-label="Copy email address"
                    title="Copy email address"
                    className="
                      grid size-8 shrink-0
                      cursor-pointer place-items-center
                      rounded-lg
                      border border-[#304238]
                      bg-[#1D3328]
                      text-[#A6ADA7]

                      transition-colors duration-300

                      hover:border-[#B7F34A]/40
                      hover:text-[#B7F34A]

                      motion-reduce:transition-none
                    "
                  >
                    {copyStatus === "copied" ? (
                      <Check
                        size={15}
                        aria-hidden="true"
                        className="text-[#B7F34A]"
                      />
                    ) : (
                      <Copy
                        size={14}
                        aria-hidden="true"
                      />
                    )}
                  </button>

                </div>

                {/* Clipboard Feedback */}

                <div
                  aria-live="polite"
                  className={
                    copyStatus === "idle"
                      ? "sr-only"
                      : "text-xs text-[#A6ADA7]"
                  }
                >
                  {copyStatus === "copied"
                    ? "Email address copied."
                    : copyStatus === "error"
                      ? "Unable to copy. You can select the email address manually."
                      : ""}
                </div>
                </>)}

                {hasPhone && (<>
                {/* ==========================================
                    PHONE NUMBER
                ========================================== */}

                <div className="flex items-start gap-3">

                  <Phone
                    size={17}
                    strokeWidth={1.7}
                    aria-hidden="true"
                    className="
                      mt-0.5 shrink-0
                      text-[#B7F34A]
                    "
                  />

                  <div>
                    <span
                      className="
                        block text-[11px]
                        text-[#A6ADA7]
                      "
                    >
                      Phone
                    </span>

                    <a
                      href={`tel:${profile.phone.replace(
                        /\s/g,
                        ""
                      )}`}
                      className="
                        mt-1 block text-[13px]
                        text-[#F4F5EF]

                        transition-colors
                        hover:text-[#B7F34A]
                      "
                    >
                      {profile.phone}
                    </a>
                  </div>

                </div>
                </>)}

                {hasLocation && (<>
                {/* ==========================================
                    LOCATION
                ========================================== */}

                <div className="flex items-start gap-3">

                  <MapPin
                    size={17}
                    strokeWidth={1.7}
                    aria-hidden="true"
                    className="
                      mt-0.5 shrink-0
                      text-[#B7F34A]
                    "
                  />

                  <div>
                    <span
                      className="
                        block text-[11px]
                        text-[#A6ADA7]
                      "
                    >
                      Location
                    </span>

                    <span
                      className="
                        mt-1 block
                        text-[13px]
                        text-[#F4F5EF]
                      "
                    >
                      {profile.location}
                    </span>
                  </div>

                </div>
                </>)}

              </div>
              </>)}

              {socialLinks.length > 0 && (<>
              {/* ============================================
                  ADDITIONAL SOCIAL PLATFORMS
              ============================================ */}

              <div className="mt-7">

                <h4
                  className="
                    mb-3 text-xs font-medium
                    text-[#A6ADA7]
                  "
                >
                  Social profiles
                </h4>

                <div
                  className="
                    flex flex-wrap
                    gap-x-4 gap-y-2
                  "
                >
                  {socialLinks.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="
                        group inline-flex
                        items-center gap-1

                        text-xs text-[#A6ADA7]

                        transition-colors duration-300
                        hover:text-[#B7F34A]

                        motion-reduce:transition-none
                      "
                    >
                      {social.label}

                      <ArrowUpRight
                        size={11}
                        aria-hidden="true"
                      />
                    </a>
                  ))}
                </div>

              </div>
              </>)}

            </div>

          </div>

          {/* ==================================================
              03. COPYRIGHT AND BACK TO TOP
          ================================================== */}

          <div
            className="
              flex flex-col items-center
              justify-between gap-5
              py-6 text-center

              sm:flex-row sm:text-left
            "
          >
            {/* Copyright */}

            <div
              className="
                text-[12px] leading-relaxed
                text-[#A6ADA7]
              "
            >
              © {currentYear} {name}.
              All rights reserved.
            </div>

            {/* Back to Top Button */}

            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Scroll back to top"
              className="
                group inline-flex
                cursor-pointer
                items-center gap-3
                rounded-lg

                border border-[#304238]
                bg-[#1D3328]/60

                px-4 py-2.5

                text-xs font-medium
                text-[#A6ADA7]

                transition-all duration-300

                hover:border-[#B7F34A]/40
                hover:bg-[#263E31]
                hover:text-[#B7F34A]

                motion-reduce:transition-none
              "
            >
              Back to top

              <ArrowUp
                size={15}
                aria-hidden="true"
                className="
                  transition-transform duration-300
                  motion-safe:group-hover:-translate-y-0.5
                  motion-reduce:transition-none
                "
              />
            </button>

          </div>

        </div>
      </footer>
    </>
  );
}