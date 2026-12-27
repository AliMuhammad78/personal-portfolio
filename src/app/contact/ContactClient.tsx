"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

import {
  motion,
  useReducedMotion,
} from "motion/react";

import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Camera,
  ChartNoAxesCombined,
  Check,
  Code2,
  Copy,
  Globe,
  Mail,
  MapPin,
  MessageSquare,
  Music2,
  Phone,
  Play,
  Send,
  Users,
  type LucideIcon,
} from "lucide-react";

import type {
  PublicProfile,
} from "@/lib/portfolio/public-data";

export interface ContactSocialMetadata {
  description?: string;
  icon?: string;
  professional?: boolean;
}

interface ContactClientProps {
  profile: Pick<
    PublicProfile,
    | "name"
    | "title"
    | "email"
    | "phone"
    | "location"
    | "links"
  >;

  inquiryTopics: string[];

  socialMetadata?: Record<
    string,
    ContactSocialMetadata
  >;
}

// ============================================================
// TYPES
// ============================================================

type ContactFormData = {
  name: string;
  email: string;
  topic: string;
  message: string;
};

type SocialPlatform = {
  description: string;
  icon: LucideIcon;
  professional: boolean;
};

// ============================================================
// CONTACT DATA
// ============================================================

const initialForm: ContactFormData = {
  name: "",
  email: "",
  topic: "",
  message: "",
};

// ============================================================
// SOCIAL PLATFORM CONFIGURATION
// ============================================================

const socialPlatforms: Record<
  string,
  SocialPlatform
> = {
  github: {
    description:
      "Source code, repositories and development projects.",
    icon: Code2,
    professional: true,
  },

  linkedin: {
    description:
      "Professional connections, achievements and career updates.",
    icon: Briefcase,
    professional: true,
  },

  kaggle: {
    description:
      "Data science, machine learning and analytical exploration.",
    icon: ChartNoAxesCombined,
    professional: true,
  },

  youtube: {
    description:
      "Technical education and knowledge sharing through TechyBits.",
    icon: Play,
    professional: true,
  },

  instagram: {
    description:
      "Personal updates and moments beyond technology.",
    icon: Camera,
    professional: false,
  },

  facebook: {
    description:
      "Connect through my personal social profile.",
    icon: Users,
    professional: false,
  },

  tiktok: {
    description:
      "Short-form content and social updates.",
    icon: Music2,
    professional: false,
  },
};

// ============================================================
// UTILITIES
// ============================================================

function getSafeUrl(value: unknown) {
  if (typeof value !== "string") {
    return null;
  }

  try {
    const url = new URL(value);

    return url.protocol === "https:"
      ? url.href
      : null;
  } catch {
    return null;
  }
}

const socialIconRegistry =
  new Map<string, LucideIcon>([
    ["briefcase", Briefcase],
    ["camera", Camera],
    ["chartnoaxescombined", ChartNoAxesCombined],
    ["code2", Code2],
    ["globe", Globe],
    ["mail", Mail],
    ["music2", Music2],
    ["phone", Phone],
    ["play", Play],
    ["users", Users],
    ["messagesquare", MessageSquare],
  ]);

function resolveSocialIcon(
  name: string | undefined,
  fallback: LucideIcon
): LucideIcon {

  if (!name) return fallback;

  const normalized = name
    .replace(/[^a-zA-Z0-9]/g, "")
    .toLowerCase();

  return socialIconRegistry.get(
    normalized
  ) ?? fallback;
}

// ============================================================
// COPY BUTTON
// ============================================================

function CopyButton({
  value,
  label,
}: {
  value: string;
  label: string;
}) {
  const [status, setStatus] = useState<
    "idle" | "copied" | "error"
  >("idle");

  async function copyValue() {
    try {
      await navigator.clipboard.writeText(value);

      setStatus("copied");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="shrink-0">

      <button
        type="button"
        onClick={copyValue}
        aria-label={`Copy ${label}`}
        title={
          status === "copied"
            ? "Copied"
            : `Copy ${label}`
        }
        className="
          flex h-10 w-10
          items-center justify-center

          rounded-lg
          border border-[#304238]
          bg-[#101C17]/50

          text-[#A6ADA7]

          transition-colors
          hover:border-[#B7F34A]/40
          hover:text-[#B7F34A]
        "
      >
        {status === "copied" ? (
          <Check
            size={17}
            className="text-[#B7F34A]"
          />
        ) : (
          <Copy size={16} />
        )}
      </button>

      <p
        aria-live="polite"
        className="
          mt-1 text-center text-[10px]
          text-[#A6ADA7]
        "
      >
        {status === "copied" && "Copied"}
        {status === "error" && "Copy failed"}
      </p>

    </div>
  );
}

// ============================================================
// SOCIAL PROFILE CARD
// ============================================================

function SocialCard({
  name,
  url,
  description,
  icon: Icon,
  index,
}: {
  name: string;
  url: string | null;
  description: string;
  icon: LucideIcon;
  index: number;
}) {
  const reduceMotion = useReducedMotion();

  if (!url) return null;

  return (
    <motion.a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      initial={
        reduceMotion
          ? false
          : { opacity: 0, y: 14 }
      }
      whileInView={{
        opacity: 1,
        y: 0,
      }}
      viewport={{ once: true }}
      transition={{
        duration: reduceMotion ? 0 : 0.4,
        delay: reduceMotion
          ? 0
          : Math.min(index * 0.07, 0.2),
      }}
      className="
        group relative flex flex-col
        overflow-hidden rounded-2xl

        border border-[#304238]
        bg-[#1D3328]
        p-6

        transition-colors duration-300
        hover:border-[#B7F34A]/35
        hover:bg-[#263E31]
      "
    >
      {/* Accent Line */}

      <div
        aria-hidden="true"
        className="
          absolute inset-x-0 top-0 h-px
          origin-left scale-x-0

          bg-gradient-to-r
          from-[#B7F34A]
          to-transparent

          transition-transform duration-500
          group-hover:scale-x-100
        "
      />

      {/* Platform Icon and Arrow */}

      <div className="mb-6 flex items-center justify-between">

        <div
          className="
            flex h-12 w-12
            items-center justify-center

            rounded-xl
            border border-[#B7F34A]/15
            bg-[#B7F34A]/8
            text-[#B7F34A]

            transition-transform duration-300
            group-hover:-translate-y-1
          "
        >
          <Icon
            size={24}
            strokeWidth={1.6}
          />
        </div>

        <ArrowUpRight
          size={20}
          className="
            text-[#A6ADA7]
            transition-all duration-300

            group-hover:-translate-y-0.5
            group-hover:translate-x-0.5
            group-hover:text-[#B7F34A]
          "
        />

      </div>

      <h3
        className="
          font-display text-xl
          font-semibold text-[#F4F5EF]
        "
      >
        {name}
      </h3>

      <p
        className="
          mt-3 text-sm leading-relaxed
          text-[#A6ADA7]
        "
      >
        {description}
      </p>

    </motion.a>
  );
}

// ============================================================
// CONTACT FORM FIELD STYLING
// ============================================================

const fieldClassName = `
  w-full rounded-xl
  border border-[#304238]
  bg-[#101C17]

  px-4 py-3.5

  text-sm text-[#F4F5EF]
  outline-none

  transition-colors

  placeholder:text-[#A6ADA7]/55

  focus:border-[#B7F34A]
  focus:ring-2
  focus:ring-[#B7F34A]/10
`;

// ============================================================
// MAIN CONTACT PAGE
// ============================================================

export default function ContactClient({
  profile,
  inquiryTopics,
  socialMetadata = {},
}: ContactClientProps) {

  const reduceMotion = useReducedMotion();

  const canSendEmail =
    /^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(
      profile.email
    );

  const formattedPhone =
    (profile.phone.trim().startsWith("+")
      ? "+"
      : "") +
    profile.phone.replace(/\D/g, "");

  const hasPhone =
    /^\+?\d{7,15}$/.test(
      formattedPhone
    );

  const hasLocation =
    profile.location.trim().length > 0;

  const formEnabled =
    canSendEmail &&
    inquiryTopics.length > 0;

  const initials = profile.name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3)
    .map((part) =>
      part.charAt(0).toUpperCase()
    )
    .join("");

  const socialLinks = Object.entries(
    profile.links
  )
    .map(([name, value]) => {

      const key = name.toLowerCase();

      const platform =
        Object.prototype.hasOwnProperty.call(
          socialPlatforms,
          key
        )
          ? socialPlatforms[key]
          : {
              description: "Connect with me online.",
              icon: Globe,
              professional: false,
            };

      const custom =
        Object.prototype.hasOwnProperty.call(
          socialMetadata,
          key
        )
          ? socialMetadata[key]
          : undefined;

      return {
        name,

        url: getSafeUrl(value),

        description:
          custom?.description ??
          platform.description,

        icon: resolveSocialIcon(
          custom?.icon,
          platform.icon
        ),

        professional:
          custom?.professional ??
          platform.professional,
      };
    })
    .filter((link) =>
      link.url !== null
    );

  const professionalLinks =
    socialLinks.filter(
      (link) => link.professional
    );

  const personalLinks =
    socialLinks.filter(
      (link) => !link.professional
    );

  const contactCardCount =
    Number(canSendEmail) +
    Number(hasPhone) +
    Number(hasLocation);

  const [form, setForm] =
    useState<ContactFormData>(initialForm);

  const [formStatus, setFormStatus] = useState<
    "idle" | "prepared" | "copied" | "error"
  >("idle");

  // ----------------------------------------------------------
  // Update Form Field
  // ----------------------------------------------------------

  function updateField(
    field: keyof ContactFormData,
    value: string
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setFormStatus("idle");
  }

  // ----------------------------------------------------------
  // Prepare Email Message
  // ----------------------------------------------------------

  function getMessageBody() {
    return [
      profile.name
        ? `Hello ${profile.name},`
        : "Hello,",
      "",
      form.message.trim(),
      "",
      `From: ${form.name.trim()}`,
      `Email: ${form.email.trim()}`,
      `Inquiry: ${form.topic}`,
      "",
      "Prepared through the portfolio contact form.",
    ].join("\n");
  }

  // ----------------------------------------------------------
  // Handle Form Submission
  // ----------------------------------------------------------

  function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!formReady) return;

    const subject = `Portfolio Inquiry: ${form.topic}`;

    const mailtoUrl =
      `mailto:${profile.email}` +
      `?subject=${encodeURIComponent(subject)}` +
      `&body=${encodeURIComponent(getMessageBody())}`;

    try {
      window.location.href = mailtoUrl;

      setFormStatus("prepared");
    } catch {
      setFormStatus("error");
    }
  }

  // ----------------------------------------------------------
  // Copy Prepared Message
  // ----------------------------------------------------------

  async function copyMessage() {

    if (!formReady) return;

    try {
      await navigator.clipboard.writeText(
        [
          `To: ${profile.email}`,
          `Subject: Portfolio Inquiry: ${form.topic}`,
          "",
          getMessageBody(),
        ].join("\n")
      );

      setFormStatus("copied");
    } catch {
      setFormStatus("error");
    }
  }

  // ----------------------------------------------------------
  // Form Validation
  // ----------------------------------------------------------

  const formReady =
    formEnabled &&

    form.name.trim().length > 0 &&

    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      form.email.trim()
    ) &&

    inquiryTopics.includes(
      form.topic
    ) &&

    form.message.trim().length > 0;

  // ==========================================================
  // PAGE UI
  // ==========================================================

  return (
    <div
      className="
        theme-dark min-h-screen
        bg-[#101C17]
        text-[#F4F5EF]
      "
    >

      {/* ====================================================
          01. HERO SECTION — DARK
      ==================================================== */}

      <section
        className="
          relative isolate overflow-hidden
          border-b border-[#304238]
        "
      >
        {/* Background Glow */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute inset-0 -z-10
            bg-[radial-gradient(ellipse_at_top_right,rgba(183,243,74,0.08),transparent_55%)]
          "
        />

        {/* Technical Grid */}

        <div
          aria-hidden="true"
          className="
            subtle-grid pointer-events-none
            absolute inset-0 -z-10 opacity-30
          "
        />

        <div
          className="
            section-container mx-auto
            grid items-center gap-12

            py-16 sm:py-20

            lg:grid-cols-[1.2fr_0.8fr]
            lg:py-24
          "
        >
          {/* Hero Content */}

          <motion.div
            initial={
              reduceMotion
                ? false
                : { opacity: 0, y: 20 }
            }
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.6,
            }}
          >
            <p className="eyebrow mb-5">
              Professional Connections
            </p>

            <h1
              className="
                font-display
                text-5xl font-semibold
                leading-[1.08]
                tracking-[-0.04em]
                text-[#F4F5EF]

                sm:text-6xl lg:text-7xl
              "
            >
              Let&apos;s start a

              <span className="block text-[#B7F34A]">
                conversation.
              </span>
            </h1>

            <p
              className="
                mt-6 max-w-2xl
                text-base leading-relaxed
                text-[#A6ADA7]
                sm:text-lg
              "
            >
              Have an interesting project, a professional
              opportunity or an idea worth exploring?

              I would be glad to connect and discuss how we
              can work together.
            </p>

            {/* Hero Actions */}

            <div className="mt-8 flex flex-wrap gap-3">

              {formEnabled && (
<a
                href="#contact-form"
                className="
                  button primary
                  inline-flex items-center gap-2
                "
              >
                <MessageSquare size={17} />

                Get in Touch

                <ArrowRight size={17} />
              </a>
)}

              {canSendEmail && (
<a
                href={`mailto:${profile.email}`}
                className="
                  button secondary
                  inline-flex items-center gap-2
                "
              >
                <Mail size={17} />

                Send an Email
              </a>
)}

            </div>
          </motion.div>

          {/* ==================================================
              PROFESSIONAL IDENTITY CARD
          ================================================== */}

          <motion.article
            initial={
              reduceMotion
                ? false
                : { opacity: 0, y: 20 }
            }
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.6,
              delay: reduceMotion ? 0 : 0.15,
            }}
            className="
              relative overflow-hidden
              rounded-3xl

              border border-[#304238]
              bg-[#1D3328]

              p-7 sm:p-9
            "
          >
            {/* Decorative Glow */}

            <div
              aria-hidden="true"
              className="
                pointer-events-none absolute inset-0
                bg-[radial-gradient(ellipse_at_top_right,rgba(183,243,74,0.08),transparent_65%)]
              "
            />

            <div className="relative">

              {/* Professional Identity */}

              <div className="flex items-center gap-4">

                {/* Initials Until Professional Photo Added */}

                <div
                  className="
                    flex h-16 w-16 shrink-0
                    items-center justify-center

                    rounded-2xl
                    border border-[#B7F34A]/20
                    bg-[#101C17]

                    font-display text-xl
                    font-semibold
                    text-[#B7F34A]
                  "
                >
                  {initials || "•"}
                </div>

                <div>

                  <p className="text-xs text-[#A6ADA7]">
                    Connect with
                  </p>

                  <h2
                    className="
                      mt-1 font-display text-xl
                      font-semibold leading-snug
                      text-[#F4F5EF]
                      sm:text-2xl
                    "
                  >
                    {profile.name}
                  </h2>

                </div>
              </div>

              {/* Professional Title */}

              <p
                className="
                  mt-6 text-sm leading-relaxed
                  text-[#A6ADA7]
                "
              >
                {profile.title}
              </p>

              {hasLocation && (
                <>
              {/* Location */}

              <div
                className="
                  mt-6 border-t border-[#304238]
                  pt-6
                "
              >
                <div className="flex items-center gap-3">

                  <MapPin
                    size={18}
                    className="shrink-0 text-[#B7F34A]"
                  />

                  <span className="text-sm text-[#F4F5EF]">
                    {profile.location}
                  </span>

                </div>
              </div>

                </>
              )}

              {/* Professional Interests */}

              <div className="mt-6 flex flex-wrap gap-2">

                {[
                  "AI & Machine Learning",
                  "Software Development",
                  "Collaboration",
                ].map((topic) => (
                  <span
                    key={topic}
                    className="
                      rounded-lg
                      border border-[#304238]
                      bg-[#101C17]/40
                      px-3 py-2
                      text-xs text-[#A6ADA7]
                    "
                  >
                    {topic}
                  </span>
                ))}

              </div>
            </div>
          </motion.article>
        </div>
      </section>

      {/* ====================================================
          02. DIRECT CONTACT METHODS — IVORY BACKGROUND
      ==================================================== */}

      {contactCardCount > 0 && (
<section
        className="
          theme-light
          bg-[#F4F5EF]
          text-[#101C17]
        "
      >
        <div
          className="
            section-container mx-auto
            py-12 sm:py-16
          "
        >
          <div
            className={`
              grid gap-5

              ${
                contactCardCount === 3
                  ? "md:grid-cols-3"
                  : contactCardCount === 2
                    ? "md:grid-cols-2"
                    : "md:grid-cols-1"
              }
            `}
          >

            {/* ================================================
                EMAIL CARD — DARK
            ================================================ */}

            {canSendEmail && (
<motion.article
              initial={
                reduceMotion
                  ? false
                  : { opacity: 0, y: 15 }
              }
              whileInView={{
                opacity: 1,
                y: 0,
              }}
              viewport={{ once: true }}
              transition={{
                duration: reduceMotion ? 0 : 0.4,
              }}
              className="
                theme-dark rounded-2xl

                border border-[#304238]
                bg-[#1D3328]

                p-6
                transition-colors

                hover:border-[#B7F34A]/30
              "
            >
              {/* Email Icon and Copy Button */}

              <div className="mb-6 flex items-center justify-between">

                <div
                  className="
                    flex h-12 w-12
                    items-center justify-center
                    rounded-xl bg-[#B7F34A]/10
                    text-[#B7F34A]
                  "
                >
                  <Mail
                    size={23}
                    strokeWidth={1.6}
                  />
                </div>

                <CopyButton
                  value={profile.email}
                  label="email address"
                />

              </div>

              <h3
                className="
                  font-display text-xl font-semibold
                  text-[#F4F5EF]
                "
              >
                Email
              </h3>

              <a
                href={`mailto:${profile.email}`}
                className="
                  mt-3 block break-all
                  text-sm text-[#A6ADA7]
                  transition-colors
                  hover:text-[#B7F34A]
                "
              >
                {profile.email}
              </a>

              <a
                href={`mailto:${profile.email}`}
                className="
                  mt-6 inline-flex items-center gap-2
                  text-xs font-medium
                  text-[#B7F34A]
                "
              >
                Send Email

                <ArrowUpRight size={14} />
              </a>

            </motion.article>
)}

            {/* ================================================
                PHONE CARD — DARK
            ================================================ */}

            {hasPhone && (
<motion.article
              initial={
                reduceMotion
                  ? false
                  : { opacity: 0, y: 15 }
              }
              whileInView={{
                opacity: 1,
                y: 0,
              }}
              viewport={{ once: true }}
              transition={{
                duration: reduceMotion ? 0 : 0.4,
                delay: reduceMotion ? 0 : 0.08,
              }}
              className="
                theme-dark rounded-2xl

                border border-[#304238]
                bg-[#1D3328]

                p-6 transition-colors
                hover:border-[#B7F34A]/30
              "
            >
              {/* Phone Icon and Copy Button */}

              <div className="mb-6 flex items-center justify-between">

                <div
                  className="
                    flex h-12 w-12
                    items-center justify-center
                    rounded-xl bg-[#B7F34A]/10
                    text-[#B7F34A]
                  "
                >
                  <Phone
                    size={23}
                    strokeWidth={1.6}
                  />
                </div>

                <CopyButton
                  value={profile.phone}
                  label="phone number"
                />

              </div>

              <h3
                className="
                  font-display text-xl
                  font-semibold text-[#F4F5EF]
                "
              >
                Phone
              </h3>

              <a
                href={`tel:${formattedPhone}`}
                className="
                  mt-3 block
                  text-sm text-[#A6ADA7]
                  transition-colors
                  hover:text-[#B7F34A]
                "
              >
                {profile.phone}
              </a>

              <a
                href={`tel:${formattedPhone}`}
                className="
                  mt-6 inline-flex items-center gap-2
                  text-xs font-medium
                  text-[#B7F34A]
                "
              >
                Call Me

                <ArrowUpRight size={14} />
              </a>

            </motion.article>
)}

            {/* ================================================
                LOCATION CARD — DARK
            ================================================ */}

            {hasLocation && (
<motion.article
              initial={
                reduceMotion
                  ? false
                  : { opacity: 0, y: 15 }
              }
              whileInView={{
                opacity: 1,
                y: 0,
              }}
              viewport={{ once: true }}
              transition={{
                duration: reduceMotion ? 0 : 0.4,
                delay: reduceMotion ? 0 : 0.16,
              }}
              className="
                theme-dark rounded-2xl

                border border-[#304238]
                bg-[#1D3328]

                p-6 transition-colors
                hover:border-[#B7F34A]/30
              "
            >
              {/* Location Icon */}

              <div
                className="
                  mb-6 flex h-12 w-12
                  items-center justify-center
                  rounded-xl bg-[#B7F34A]/10
                  text-[#B7F34A]
                "
              >
                <MapPin
                  size={23}
                  strokeWidth={1.6}
                />
              </div>

              <h3
                className="
                  font-display text-xl
                  font-semibold text-[#F4F5EF]
                "
              >
                Location
              </h3>

              <p className="mt-3 text-sm text-[#A6ADA7]">
                {profile.location}
              </p>

              <div
                className="
                  mt-6 inline-flex items-center gap-2
                  text-xs text-[#A6ADA7]
                "
              >
                <Globe
                  size={15}
                  className="text-[#B7F34A]"
                />

                Connect from anywhere
              </div>

            </motion.article>
)}
          </div>
        </div>
      </section>
)}

      {/* ====================================================
          03. CONTACT FORM SECTION — IVORY BACKGROUND
      ==================================================== */}

      {formEnabled && (
<section
        id="contact-form"
        className="
          theme-light
          scroll-mt-28
          bg-[#F4F5EF]
          text-[#101C17]
        "
      >
        <div
          className="
            section-container mx-auto
            pb-16 pt-5 sm:pb-20
          "
        >
          <div
            className="
              grid items-start gap-10
              lg:grid-cols-[0.7fr_1.3fr]
              lg:gap-16
            "
          >
            {/* ================================================
                CONTACT INTRODUCTION — IVORY
            ================================================ */}

            <div>

              <p className="eyebrow text-[#315A34]">
                Start a Conversation
              </p>

              <h2
                className="
                  mt-3 font-display
                  text-3xl font-semibold
                  tracking-tight
                  text-[#101C17]
                  sm:text-4xl
                "
              >
                What can we work on

                <span className="text-[#315A34]">
                  {" "}together?
                </span>
              </h2>

              <p
                className="
                  mt-5 text-sm leading-relaxed
                  text-[#52645A]
                  sm:text-base
                "
              >
                I welcome conversations around intelligent
                systems, software development, professional
                opportunities and collaborative learning.
              </p>

              {/* ==============================================
                  COLLABORATION AREAS
              ============================================== */}

              <div className="mt-8 space-y-5">

                {[
                  {
                    icon: Briefcase,
                    title: "Professional Opportunities",
                    description:
                      "AI/ML, software engineering, internships and career-related discussions.",
                  },
                  {
                    icon: Code2,
                    title: "Project Collaboration",
                    description:
                      "Practical applications, intelligent systems and full-stack development.",
                  },
                  {
                    icon: MessageSquare,
                    title: "Technical Discussions",
                    description:
                      "Machine learning, computer science, research ideas and knowledge sharing.",
                  },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.title}
                      className="flex items-start gap-4"
                    >
                      {/* Dark Forest Icon Container */}

                      <div
                        className="
                          flex h-10 w-10 shrink-0
                          items-center justify-center

                          rounded-lg
                          border border-[#304238]
                          bg-[#1D3328]
                          text-[#B7F34A]
                        "
                      >
                        <Icon size={19} />
                      </div>

                      {/* Collaboration Information */}

                      <div>

                        <h3
                          className="
                            text-sm font-semibold
                            text-[#101C17]
                          "
                        >
                          {item.title}
                        </h3>

                        <p
                          className="
                            mt-1.5 text-xs
                            leading-relaxed
                            text-[#52645A]
                            sm:text-sm
                          "
                        >
                          {item.description}
                        </p>

                      </div>
                    </div>
                  );
                })}

              </div>
            </div>

            {/* ================================================
                CONTACT FORM CARD — DARK
            ================================================ */}

            <motion.div
              initial={
                reduceMotion
                  ? false
                  : { opacity: 0, y: 18 }
              }
              whileInView={{
                opacity: 1,
                y: 0,
              }}
              viewport={{ once: true }}
              transition={{
                duration: reduceMotion ? 0 : 0.5,
              }}
              className="
                theme-dark rounded-3xl

                border border-[#304238]
                bg-[#1D3328]
                text-[#F4F5EF]

                p-6 sm:p-8 lg:p-10

                shadow-[0_12px_40px_#101C1710]
              "
            >
              {/* Form Heading */}

              <div className="mb-8">

                <h3
                  className="
                    font-display text-2xl
                    font-semibold tracking-tight
                    text-[#F4F5EF]
                  "
                >
                  Send me a message
                </h3>

                <p
                  className="
                    mt-3 text-sm leading-relaxed
                    text-[#A6ADA7]
                  "
                >
                  Tell me a little about yourself and your inquiry.
                </p>

              </div>

              {/* =================================================
                  CONTACT FORM
              ================================================= */}

              <form
                onSubmit={handleSubmit}
                className="space-y-6"
              >
                {/* Name and Email */}

                <div className="grid gap-5 sm:grid-cols-2">

                  {/* Full Name */}

                  <div>

                    <label
                      htmlFor="contact-name"
                      className="
                        mb-2.5 block
                        text-sm font-medium
                        text-[#F4F5EF]
                      "
                    >
                      Full Name

                      <span className="ml-1 text-[#B7F34A]">
                        *
                      </span>
                    </label>

                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      required
                      maxLength={100}
                      value={form.name}
                      onChange={(event) =>
                        updateField(
                          "name",
                          event.target.value
                        )
                      }
                      placeholder="Your name"
                      className={fieldClassName}
                    />

                  </div>

                  {/* Email Address */}

                  <div>

                    <label
                      htmlFor="contact-email"
                      className="
                        mb-2.5 block
                        text-sm font-medium
                        text-[#F4F5EF]
                      "
                    >
                      Email Address

                      <span className="ml-1 text-[#B7F34A]">
                        *
                      </span>
                    </label>

                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      maxLength={150}
                      value={form.email}
                      onChange={(event) =>
                        updateField(
                          "email",
                          event.target.value
                        )
                      }
                      placeholder="you@example.com"
                      className={fieldClassName}
                    />

                  </div>
                </div>

                {/* ==============================================
                    INQUIRY TOPIC
                ============================================== */}

                <div>

                  <label
                    htmlFor="contact-topic"
                    className="
                      mb-2.5 block
                      text-sm font-medium
                      text-[#F4F5EF]
                    "
                  >
                    Inquiry Type

                    <span className="ml-1 text-[#B7F34A]">
                      *
                    </span>
                  </label>

                  <select
                    id="contact-topic"
                    name="topic"
                    required
                    value={form.topic}
                    onChange={(event) =>
                      updateField(
                        "topic",
                        event.target.value
                      )
                    }
                    className={fieldClassName}
                  >
                    <option value="" disabled>
                      Select your inquiry type
                    </option>

                    {inquiryTopics.map((topic) => (
                      <option
                        key={topic}
                        value={topic}
                      >
                        {topic}
                      </option>
                    ))}
                  </select>

                </div>

                {/* ==============================================
                    MESSAGE FIELD
                ============================================== */}

                <div>

                  <label
                    htmlFor="contact-message"
                    className="
                      mb-2.5 block
                      text-sm font-medium
                      text-[#F4F5EF]
                    "
                  >
                    Your Message

                    <span className="ml-1 text-[#B7F34A]">
                      *
                    </span>
                  </label>

                  <textarea
                    id="contact-message"
                    name="message"
                    required
                    minLength={10}
                    maxLength={1200}
                    rows={6}
                    value={form.message}
                    onChange={(event) =>
                      updateField(
                        "message",
                        event.target.value
                      )
                    }
                    placeholder="Tell me about your project, opportunity or idea..."
                    className={`
                      ${fieldClassName}
                      min-h-40 resize-y leading-relaxed
                    `}
                  />

                  {/* Character Counter */}

                  <div
                    className="
                      mt-2 flex items-center
                      justify-between gap-3
                      text-xs text-[#A6ADA7]
                    "
                  >
                    <span>
                      Please include relevant details.
                    </span>

                    <span className="font-mono">
                      {form.message.length}/1200
                    </span>
                  </div>

                </div>

                {/* ==============================================
                    SUBMISSION BUTTONS
                ============================================== */}

                <div className="flex flex-wrap gap-3">

                  {/* Prepare Email Button */}

                  <button
                    type="submit"
                    disabled={!formReady}
                    className="
                      button primary
                      inline-flex items-center gap-2
                      disabled:cursor-not-allowed
                      disabled:opacity-40
                    "
                  >
                    <Send size={17} />

                    Prepare Email

                    <ArrowRight size={16} />
                  </button>

                  {/* Copy Message Button */}

                  <button
                    type="button"
                    disabled={!formReady}
                    onClick={copyMessage}
                    className="
                      button secondary
                      inline-flex items-center gap-2
                      disabled:cursor-not-allowed
                      disabled:opacity-40
                    "
                  >
                    <Copy size={16} />

                    Copy Message
                  </button>

                </div>

                {/* ==============================================
                    FORM INFORMATION AND FEEDBACK
                ============================================== */}

                <div
                  aria-live="polite"
                  className="
                    rounded-xl
                    border border-[#304238]
                    bg-[#101C17]/40
                    p-4

                    text-xs leading-relaxed
                    text-[#A6ADA7]
                  "
                >
                  {formStatus === "idle" && (
                    <>
                      This form prepares a message in your
                      email application. No information is
                      submitted or stored on this website.
                    </>
                  )}

                  {formStatus === "prepared" && (
                    <span className="text-[#B7F34A]">
                      Your email application should open with
                      your prepared message. Please send the
                      message from your email application.
                    </span>
                  )}

                  {formStatus === "copied" && (
                    <span className="text-[#B7F34A]">
                      Your message has been copied. You can
                      paste it into your preferred email
                      application.
                    </span>
                  )}

                  {formStatus === "error" && (
                    <span className="text-amber-300">
                      The action could not be completed.
                      Please contact me directly using the
                      email address above.
                    </span>
                  )}

                </div>
              </form>
            </motion.div>
          </div>
        </div>
      </section>
)}

      {/* ====================================================
          04. PROFESSIONAL SOCIAL PROFILES — DARK
      ==================================================== */}

      {professionalLinks.length > 0 && (
        <section
          className="
            border-y border-[#304238]
            bg-[#15261C]
          "
        >
          <div
            className="
              section-container mx-auto
              py-16 sm:py-20
            "
          >
            {/* Section Heading */}

            <div className="mb-10">

              <p className="eyebrow">
                Professional Network
              </p>

              <h2
                className="
                  mt-3 font-display
                  text-3xl font-semibold
                  tracking-tight
                  text-[#F4F5EF]
                  sm:text-4xl
                "
              >
                Connect professionally

                <span className="text-[#B7F34A]">
                  .
                </span>
              </h2>

              <p
                className="
                  mt-4 max-w-2xl
                  text-sm leading-relaxed
                  text-[#A6ADA7]
                  sm:text-base
                "
              >
                Explore my development work, technical learning
                and professional activities across these platforms.
              </p>

            </div>

            {/* Professional Profiles Grid */}

            <div
              className="
                grid gap-5
                sm:grid-cols-2
                xl:grid-cols-4
              "
            >
              {professionalLinks.map((link, index) => (
                <SocialCard
                  key={link.name}
                  name={link.name}
                  url={link.url}
                  description={link.description}
                  icon={link.icon}
                  index={index}
                />
              ))}

            </div>
          </div>
        </section>
      )}

      {/* ====================================================
          05. PERSONAL SOCIAL PROFILES — DARK
      ==================================================== */}

      {personalLinks.length > 0 && (
        <section
          className="
            section-container mx-auto
            py-16 sm:py-20
          "
        >
          {/* Section Heading */}

          <div className="mb-10">

            <p className="eyebrow">
              Beyond Technology
            </p>

            <h2
              className="
                mt-3 font-display
                text-3xl font-semibold
                tracking-tight
                text-[#F4F5EF]
                sm:text-4xl
              "
            >
              Find me elsewhere

              <span className="text-[#B7F34A]">
                .
              </span>
            </h2>

          </div>

          {/* Personal Profiles Grid */}

          <div className="grid gap-5 md:grid-cols-3">

            {personalLinks.map((link, index) => (
              <SocialCard
                key={link.name}
                name={link.name}
                url={link.url}
                description={link.description}
                icon={link.icon}
                index={index}
              />
            ))}

          </div>
        </section>
      )}

      {/* ====================================================
          06. FINAL CTA — DARK
      ==================================================== */}

      <section
        className="
          section-container mx-auto
          pb-16 sm:pb-20
        "
      >
        <div
          className="
            relative isolate overflow-hidden
            rounded-3xl
            border border-[#304238]
            bg-[#1D3328]
            p-7 sm:p-10 lg:p-12
          "
        >
          {/* Decorative Glow */}

          <div
            aria-hidden="true"
            className="
              absolute inset-0 -z-10
              bg-[radial-gradient(ellipse_at_top_right,rgba(183,243,74,0.08),transparent_65%)]
            "
          />

          <div
            className="
              flex flex-col items-start
              justify-between gap-8
              lg:flex-row lg:items-center
            "
          >
            {/* Final CTA Content */}

            <div>

              <h2
                className="
                  font-display text-3xl
                  font-semibold tracking-tight
                  text-[#F4F5EF]
                  sm:text-4xl
                "
              >
                Good ideas begin with

                <span className="block text-[#B7F34A]">
                  a conversation.
                </span>
              </h2>

              <p
                className="
                  mt-4 max-w-2xl
                  text-sm leading-relaxed
                  text-[#A6ADA7]
                  sm:text-base
                "
              >
                Explore my work, learn about my journey,
                or reach out to discuss your next idea.
              </p>

            </div>

            {/* Final CTA Buttons */}

            <div className="flex flex-wrap gap-3">

              <Link
                href="/projects"
                className="
                  button secondary
                  inline-flex items-center gap-2
                "
              >
                Explore My Work

                <ArrowUpRight size={16} />
              </Link>

              {canSendEmail && (
<a
                href={`mailto:${profile.email}`}
                className="
                  button primary
                  inline-flex items-center gap-2
                "
              >
                <Mail size={17} />

                Let&apos;s Connect

                <ArrowRight size={16} />
              </a>
)}

            </div>
          </div>
        </div>
      </section>

    </div>
  );
}