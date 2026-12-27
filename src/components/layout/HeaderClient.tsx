"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import {
  ArrowUpRight,
  ChevronDown,
  Menu,
  X,
  GraduationCap,
  Code2,
  Play,
  FileText,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useMotionValueEvent,
} from "motion/react";

// ============================================================
// Header Types
// ============================================================

export interface HeaderDocumentLink {
  label: string;
  href: string;
  description: string;
}

export interface HeaderClientProps {
  brandName: string;
  brandSubtitle: string;
  contactEnabled: boolean;
  documents?: HeaderDocumentLink[];
}

interface NavigationItem {
  label: string;
  href: string;
  document?: boolean;
}

interface MoreNavigationItem extends NavigationItem {
  description: string;
  icon: LucideIcon;
}

// ============================================================
// Navigation Configuration
// ============================================================

const primaryLinks: NavigationItem[] = [
  { label: "Home", href: "/" },
  { label: "Projects", href: "/projects" },
  { label: "Experience", href: "/experience" },
  { label: "Skills", href: "/skills" },
  { label: "Certifications", href: "/certifications" },
];

const defaultMoreLinks: MoreNavigationItem[] = [
  {
    label: "Education",
    href: "/education",
    description: "Academic background and performance",
    icon: GraduationCap,
  },
  {
    label: "Code Gallery",
    href: "/code",
    description: "Programming and technical implementations",
    icon: Code2,
  },
  {
    label: "Learning",
    href: "/learning",
    description: "Educational content and video playlists",
    icon: Play,
  },
];

// ============================================================
// Utility Functions
// ============================================================

function isActive(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

// ============================================================
// Header Component
// ============================================================

export default function HeaderClient({
  brandName,
  brandSubtitle,
  contactEnabled,
  documents = [],
}: HeaderClientProps) {

  const pathname = usePathname() ?? "/";

  const name = brandName.trim() || "Portfolio";

  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  const moreLinks: MoreNavigationItem[] = [
    ...defaultMoreLinks,

    ...documents.map((document) => ({
      label: document.label,
      href: document.href,
      description: document.description,
      icon: FileText,
      document: true,
    })),
  ];
  const reduceMotion = useReducedMotion();

  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const dropdownButtonRef = useRef<HTMLButtonElement>(null);
  const mobileButtonRef = useRef<HTMLButtonElement>(null);

  const { scrollY } = useScroll();

  // ----------------------------------------------------------
  // Dynamic Header on Scroll
  // ----------------------------------------------------------

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 24);
  });

  const moreActive = moreLinks.some(
    (item) =>
      !item.document &&
      isActive(pathname, item.href)
  );

  const closeMenus = () => {
    setMoreOpen(false);
    setMobileOpen(false);
  };

  // ----------------------------------------------------------
  // Outside Click and Keyboard Accessibility
  // ----------------------------------------------------------

  useEffect(() => {
    function handleOutsideClick(event: PointerEvent) {
      if (!(event.target instanceof Node)) return;

      if (!dropdownRef.current?.contains(event.target)) {
        setMoreOpen(false);
      }

      if (!headerRef.current?.contains(event.target)) {
        setMobileOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;

      if (moreOpen) {
        setMoreOpen(false);
        dropdownButtonRef.current?.focus();
      }

      if (mobileOpen) {
        setMobileOpen(false);
        mobileButtonRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [moreOpen, mobileOpen]);

  // Public navigation is not needed within
  // the private administration interface.

  if (
    pathname === "/admin" ||
    pathname.startsWith("/admin/")
  ) {
    return null;
  }

  // ==========================================================
  // UI
  // ==========================================================

  return (
    <header
      ref={headerRef}
      className={`
        sticky top-0 z-50 w-full
        border-b border-[#304238]/80
        transition-all duration-500
        motion-reduce:transition-none
        ${
          scrolled
            ? "bg-[#101C17]/95 shadow-lg shadow-black/20 backdrop-blur-2xl"
            : "bg-[#101C17]/80 backdrop-blur-xl"
        }
      `}
    >
      {/* Subtle Header Accent */}
      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-x-0 top-0 h-px
          bg-gradient-to-r
          from-transparent
          via-[#B7F34A]/35
          to-transparent
        "
      />

      {/* Main Navigation Container */}
      <div
        className="
          mx-auto flex min-h-[84px]
          max-w-[1600px] items-center justify-between
          gap-4 px-5 sm:px-8 xl:px-12
        "
      >
        {/* ====================================================
            PERSONAL BRAND
        ==================================================== */}

        <Link
          href="/"
          onClick={closeMenus}
          aria-label={`${name} — Home`}
          className="group flex shrink-0 items-center gap-3.5"
        >
          {/* Brand Mark */}
          <div
            className="
              relative isolate grid size-12 place-items-center
              overflow-hidden rounded-xl
              border border-[#B7F34A]/25
              bg-[#1D3328]
              transition-all duration-300
              group-hover:border-[#B7F34A]/70
              group-hover:shadow-[0_0_20px_#B7F34A15]
              motion-reduce:transition-none
            "
          >
            <div
              aria-hidden="true"
              className="
                absolute inset-0 -z-10
                bg-gradient-to-br
                from-[#B7F34A]/10
                to-transparent
                opacity-0 transition-opacity duration-300
                group-hover:opacity-100
                motion-reduce:transition-none
              "
            />

            <span
              className="
                text-[22px] font-extrabold
                tracking-[-0.12em] text-[#F4F5EF]
              "
            >
              {initials}<span className="text-[#B7F34A]">.</span>
            </span>
          </div>

          {/* Full Professional Name */}
          <div className="hidden leading-tight sm:block lg:hidden 2xl:block">
            <span
              className="
                block text-[14px] font-bold
                tracking-tight text-[#F4F5EF]
                transition-colors duration-300
                group-hover:text-[#B7F34A]
                motion-reduce:transition-none
              "
            >
              {name}
            </span>

            <span
              className="
                mt-1 block max-w-[200px] truncate text-[10px]
                font-medium tracking-wide text-[#A6ADA7]
              "
            >
              {brandSubtitle}
            </span>
          </div>
        </Link>

        {/* ====================================================
            DESKTOP NAVIGATION
        ==================================================== */}

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {primaryLinks.map((item) => {
            const active = isActive(pathname, item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMenus}
                aria-current={active ? "page" : undefined}
                className={`
                  group relative isolate whitespace-nowrap
                  rounded-lg px-3 py-3
                  text-[13px] font-medium
                  transition-colors duration-300
                  motion-reduce:transition-none
                  ${
                    active
                      ? "text-[#B7F34A]"
                      : "text-[#A6ADA7] hover:text-[#F4F5EF]"
                  }
                `}
              >
                {/* Animated Active Navigation Background */}
                {active && (
                  <motion.span
                    layoutId="desktop-active-navigation"
                    transition={{
                      type: reduceMotion ? "tween" : "spring",
                      stiffness: 380,
                      damping: 32,
                      duration: reduceMotion ? 0 : undefined,
                    }}
                    aria-hidden="true"
                    className="
                      absolute inset-0 -z-10
                      rounded-lg border border-[#B7F34A]/15
                      bg-[#B7F34A]/8
                    "
                  />
                )}

                <span className="relative z-10">
                  {item.label}
                </span>

                {/* Hover Underline */}
                <span
                  aria-hidden="true"
                  className={`
                    absolute inset-x-3 bottom-1 h-px
                    origin-center rounded-full bg-[#B7F34A]
                    transition-transform duration-300
                    motion-reduce:transition-none
                    ${
                      active
                        ? "scale-x-100"
                        : "scale-x-0 group-hover:scale-x-100"
                    }
                  `}
                />
              </Link>
            );
          })}

          {/* ==================================================
              MORE DROPDOWN
          ================================================== */}

          <div
            ref={dropdownRef}
            className="relative"
            onBlur={(event) => {
              if (
                !event.currentTarget.contains(
                  event.relatedTarget
                )
              ) {
                setMoreOpen(false);
              }
            }}
          >
            <button
              ref={dropdownButtonRef}
              type="button"
              aria-expanded={moreOpen}
              aria-controls={
                moreOpen ? "desktop-more-navigation" : undefined
              }
              onClick={() => setMoreOpen((open) => !open)}
              className={`
                flex cursor-pointer items-center gap-1.5
                rounded-lg px-3 py-3 text-[13px] font-medium
                transition-colors duration-300
                motion-reduce:transition-none
                ${
                  moreOpen || moreActive
                    ? "bg-[#1D3328] text-[#B7F34A]"
                    : "text-[#A6ADA7] hover:bg-[#1D3328] hover:text-[#F4F5EF]"
                }
              `}
            >
              More

              <motion.span
                animate={{ rotate: moreOpen ? 180 : 0 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.2,
                }}
              >
                <ChevronDown
                  size={14}
                  aria-hidden="true"
                />
              </motion.span>
            </button>

            <AnimatePresence>
              {moreOpen && (
                <motion.div
                  id="desktop-more-navigation"
                  initial={
                    reduceMotion
                      ? false
                      : {
                          opacity: 0,
                          y: -8,
                          scale: 0.97,
                        }
                  }
                  animate={{
                    opacity: 1,
                    y: 0,
                    scale: 1,
                  }}
                  exit={{
                    opacity: 0,
                    y: reduceMotion ? 0 : -6,
                    scale: reduceMotion ? 1 : 0.98,
                  }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.2,
                    ease: "easeOut",
                  }}
                  className="
                    absolute right-0 top-full mt-4
                    w-[350px] origin-top-right
                    overflow-hidden rounded-2xl
                    border border-[#304238]
                    bg-[#1D3328] p-2.5
                    shadow-2xl shadow-black/40
                  "
                >
                  {moreLinks.map((item) => {
                    const Icon = item.icon;

                    const active =
                      !item.document &&
                      isActive(pathname, item.href);

                    const NavigationLink =
                      item.document ? "a" : Link;

                    const externalDocument =
                      item.document &&
                      !item.href.startsWith("/");

                    return (
                      <NavigationLink
                        key={`${item.label}-${item.href}`}
                        href={item.href}
                        target={
                          externalDocument
                            ? "_blank"
                            : undefined
                        }
                        rel={
                          externalDocument
                            ? "noopener noreferrer"
                            : undefined
                        }
                        download={
                          item.document &&
                          item.href.startsWith("/")
                            ? true
                            : undefined
                        }
                        onClick={closeMenus}
                        aria-current={
                          active ? "page" : undefined
                        }
                        className={`
                          group flex items-center gap-3
                          rounded-xl p-3
                          transition-colors duration-300
                          motion-reduce:transition-none
                          ${
                            active
                              ? "bg-[#263E31]"
                              : "hover:bg-[#263E31]"
                          }
                        `}
                      >
                        <div
                          className="
                            grid size-10 shrink-0
                            place-items-center rounded-lg
                            border border-[#304238]
                            bg-[#101C17]
                            text-[#B7F34A]
                            transition-colors duration-300
                            group-hover:border-[#B7F34A]/35
                            motion-reduce:transition-none
                          "
                        >
                          <Icon
                            size={18}
                            strokeWidth={1.7}
                            aria-hidden="true"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <span
                            className="
                              block text-sm font-semibold
                              text-[#F4F5EF]
                              group-hover:text-[#B7F34A]
                            "
                          >
                            {item.label}
                          </span>

                          <span
                            className="
                              mt-1 block text-[11px]
                              leading-relaxed text-[#A6ADA7]
                            "
                          >
                            {item.description}
                          </span>
                        </div>

                        <ArrowUpRight
                          size={16}
                          aria-hidden="true"
                          className="
                            shrink-0 text-[#B7F34A]
                            transition-transform duration-300
                            group-hover:-translate-y-0.5
                            group-hover:translate-x-0.5
                            motion-reduce:transition-none
                          "
                        />
                      </NavigationLink>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </nav>

        {/* ====================================================
            CONTACT CTA & MOBILE MENU BUTTON
        ==================================================== */}

        <div className="flex shrink-0 items-center gap-3">
          {/* Desktop Contact Button */}
          {contactEnabled && (
          <Link
            href="/contact"
            onClick={closeMenus}
            aria-current={
              pathname === "/contact" ? "page" : undefined
            }
            className="
              group relative isolate hidden
              items-center gap-2.5 overflow-hidden
              whitespace-nowrap rounded-xl
              bg-[#B7F34A] px-5 py-3
              text-[13px] font-bold text-[#101C17]
              transition-all duration-300
              hover:-translate-y-0.5
              hover:bg-[#A5DF35]
              hover:shadow-[0_6px_24px_#B7F34A25]
              motion-reduce:transform-none
              motion-reduce:transition-none
              lg:inline-flex
            "
          >
            <span
              aria-hidden="true"
              className="
                absolute inset-y-0 -left-full -z-10
                w-1/2 skew-x-[-20deg] bg-white/25
                transition-all duration-700
                group-hover:left-[150%]
                motion-reduce:hidden
              "
            />

            Let&apos;s Connect

            <ArrowUpRight
              size={16}
              strokeWidth={2.2}
              aria-hidden="true"
              className="
                transition-transform duration-300
                group-hover:-translate-y-0.5
                group-hover:translate-x-0.5
                motion-reduce:transition-none
              "
            />
          </Link>
          )}

          {/* Mobile Menu Toggle */}
          <button
            ref={mobileButtonRef}
            type="button"
            aria-label={
              mobileOpen
                ? "Close navigation"
                : "Open navigation"
            }
            aria-expanded={mobileOpen}
            aria-controls={
              mobileOpen ? "mobile-navigation" : undefined
            }
            onClick={() => {
              setMoreOpen(false);
              setMobileOpen((open) => !open);
            }}
            className="
              relative grid size-12 cursor-pointer
              place-items-center overflow-hidden rounded-xl
              border border-[#304238] bg-[#1D3328]
              text-[#F4F5EF]
              transition-colors duration-300
              hover:border-[#B7F34A]/60
              hover:text-[#B7F34A]
              motion-reduce:transition-none
              lg:hidden
            "
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={mobileOpen ? "close" : "menu"}
                initial={
                  reduceMotion
                    ? false
                    : {
                        opacity: 0,
                        rotate: -45,
                        scale: 0.8,
                      }
                }
                animate={{
                  opacity: 1,
                  rotate: 0,
                  scale: 1,
                }}
                exit={{
                  opacity: 0,
                  rotate: reduceMotion ? 0 : 45,
                  scale: reduceMotion ? 1 : 0.8,
                }}
                transition={{
                  duration: reduceMotion ? 0 : 0.15,
                }}
              >
                {mobileOpen ? (
                  <X size={22} aria-hidden="true" />
                ) : (
                  <Menu size={22} aria-hidden="true" />
                )}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </div>

      {/* ======================================================
          MOBILE NAVIGATION
      ====================================================== */}

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            initial={
              reduceMotion
                ? false
                : {
                    opacity: 0,
                    y: -12,
                  }
            }
            animate={{
              opacity: 1,
              y: 0,
            }}
            exit={{
              opacity: 0,
              y: reduceMotion ? 0 : -12,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.25,
            }}
            className="
              max-h-[calc(100dvh-84px)]
              overflow-y-auto border-t border-[#304238]
              bg-[#101C17] px-5 pb-6 pt-4
              shadow-xl shadow-black/20 lg:hidden
            "
          >
            <div className="space-y-1">
              {[...primaryLinks, ...moreLinks].map(
                (item, index) => {
                  const active =
                    !item.document &&
                    isActive(pathname, item.href);

                  const NavigationLink =
                    item.document ? "a" : Link;

                  const externalDocument =
                    item.document &&
                    !item.href.startsWith("/");

                  return (
                    <motion.div
                      key={`${item.label}-${item.href}`}
                      initial={
                        reduceMotion
                          ? false
                          : {
                              opacity: 0,
                              x: -12,
                            }
                      }
                      animate={{
                        opacity: 1,
                        x: 0,
                      }}
                      transition={{
                        duration: reduceMotion ? 0 : 0.2,
                        delay: reduceMotion
                          ? 0
                          : index * 0.035,
                      }}
                    >
                      <NavigationLink
                        href={item.href}
                        target={
                          externalDocument
                            ? "_blank"
                            : undefined
                        }
                        rel={
                          externalDocument
                            ? "noopener noreferrer"
                            : undefined
                        }
                        download={
                          item.document &&
                          item.href.startsWith("/")
                            ? true
                            : undefined
                        }
                        onClick={closeMenus}
                        aria-current={
                          active ? "page" : undefined
                        }
                        className={`
                          group flex items-center
                          justify-between rounded-xl
                          px-4 py-3.5 text-sm font-medium
                          transition-colors duration-300
                          motion-reduce:transition-none
                          ${
                            active
                              ? "border border-[#B7F34A]/15 bg-[#1D3328] text-[#B7F34A]"
                              : "border border-transparent text-[#A6ADA7] hover:bg-[#1D3328] hover:text-[#F4F5EF]"
                          }
                        `}
                      >
                        <span>{item.label}</span>

                        <ArrowUpRight
                          size={17}
                          aria-hidden="true"
                          className={`
                            transition-all duration-300
                            motion-reduce:transition-none
                            ${
                              active
                                ? "text-[#B7F34A]"
                                : "text-[#A6ADA7] group-hover:text-[#B7F34A]"
                            }
                          `}
                        />
                      </NavigationLink>
                    </motion.div>
                  );
                }
              )}
            </div>

            {/* Mobile Contact CTA */}
            {contactEnabled && (
            <div className="mt-5 border-t border-[#304238] pt-5">
              <Link
                href="/contact"
                onClick={closeMenus}
                aria-current={
                  pathname === "/contact" ? "page" : undefined
                }
                className="
                  flex items-center justify-between
                  rounded-xl bg-[#B7F34A] px-5 py-3.5
                  text-sm font-bold text-[#101C17]
                  transition-colors duration-300
                  hover:bg-[#A5DF35]
                  motion-reduce:transition-none
                "
              >
                Let&apos;s Connect

                <ArrowUpRight
                  size={18}
                  aria-hidden="true"
                />
              </Link>
            </div>
            )}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}