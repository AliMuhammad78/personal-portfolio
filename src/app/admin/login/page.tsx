"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

import {
  motion,
  useReducedMotion,
} from "motion/react";

import {
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";

// ============================================================
// FIELD STYLING
// ============================================================

const inputClassName = `
  w-full rounded-xl
  border border-[#304238]
  bg-[#101C17]

  py-3.5 pl-12 pr-12

  text-sm text-[#F4F5EF]
  outline-none

  placeholder:text-[#A6ADA7]/55

  transition-all duration-300

  focus:border-[#B7F34A]
  focus:ring-4
  focus:ring-[#B7F34A]/10

  disabled:cursor-not-allowed
  disabled:opacity-60
`;

// ============================================================
// ADMIN LOGIN PAGE
// ============================================================

export default function AdminLoginPage() {
  const reduceMotion = useReducedMotion();

  // ----------------------------------------------------------
  // Login Form State
  // ----------------------------------------------------------

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [isLoading, setIsLoading] =
    useState(false);

  const [errorMessage, setErrorMessage] =
    useState<string | null>(null);

  // ----------------------------------------------------------
  // Authentication Handler
  // ----------------------------------------------------------

  async function handleLogin(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (isLoading) return;

    setErrorMessage(null);
    setIsLoading(true);

    try {
      const supabase = createClient();

      // ------------------------------------------------------
      // Sign In Using Email and Password
      // ------------------------------------------------------

      const {
        data,
        error: authError,
      } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError || !data.user) {
        setErrorMessage(
          "Unable to sign in. Please check your credentials and try again."
        );

        return;
      }

      // ------------------------------------------------------
      // Check Administrator Authorization
      // ------------------------------------------------------

      const {
        data: isAdmin,
        error: adminError,
      } = await supabase.rpc("is_portfolio_admin");

      if (adminError || isAdmin !== true) {
        await supabase.auth.signOut({
          scope: "local",
        });

        setErrorMessage(
          "This account is not authorized to access the administration dashboard."
        );

        return;
      }

      // ------------------------------------------------------
      // Clear Password and Open Dashboard
      // ------------------------------------------------------

      setPassword("");

      // Use a fresh navigation so the protected server page
      // receives the newly created authentication cookies.

      window.location.replace("/admin");

    } catch {
      setErrorMessage(
        "Something went wrong while signing in. Please try again."
      );

    } finally {
      setIsLoading(false);
    }
  }

  // ==========================================================
  // PAGE UI
  // ==========================================================

  return (
    <section
      className="
        theme-dark relative isolate

        flex min-h-[85vh]
        items-center justify-center

        overflow-hidden
        bg-[#101C17]

        px-5 py-14
        sm:py-20
      "
    >

      {/* ====================================================
          01. DECORATIVE BACKGROUND
      ==================================================== */}

      {/* Technical Grid */}

      <div
        aria-hidden="true"
        className="
          subtle-grid pointer-events-none
          absolute inset-0 -z-10
          opacity-20
        "
      />

      {/* Central Ambient Glow */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute
          left-1/2 top-1/2 -z-10

          h-[500px] w-[500px]
          -translate-x-1/2 -translate-y-1/2

          rounded-full
          bg-[#B7F34A]/[0.035]
          blur-[120px]
        "
      />

      {/* Outer Decorative Ring */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute
          left-1/2 top-1/2 -z-10

          hidden h-[720px] w-[720px]
          -translate-x-1/2 -translate-y-1/2

          rounded-full
          border border-[#B7F34A]/[0.035]

          lg:block
        "
      />

      {/* Inner Decorative Ring */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute
          left-1/2 top-1/2 -z-10

          hidden h-[600px] w-[600px]
          -translate-x-1/2 -translate-y-1/2

          rounded-full
          border border-[#B7F34A]/[0.05]

          lg:block
        "
      />

      {/* ====================================================
          02. LOGIN CONTAINER
      ==================================================== */}

      <motion.div
        initial={
          reduceMotion
            ? false
            : {
                opacity: 0,
                y: 18,
              }
        }
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: reduceMotion ? 0 : 0.5,
          ease: "easeOut",
        }}
        className="w-full max-w-[470px]"
      >

        {/* Back to Portfolio */}

        <Link
          href="/"
          className="
            group mb-6 inline-flex
            items-center gap-2

            text-xs font-medium
            text-[#A6ADA7]

            transition-colors duration-300
            hover:text-[#B7F34A]
          "
        >
          <ArrowLeft
            size={15}
            className="
              transition-transform duration-300
              motion-safe:group-hover:-translate-x-1
            "
          />

          Back to Portfolio
        </Link>

        {/* ==================================================
            MAIN LOGIN CARD
        ================================================== */}

        <div
          className="
            relative overflow-hidden

            rounded-3xl
            border border-[#304238]
            bg-[#1D3328]

            p-7 sm:p-10

            shadow-[0_24px_80px_#00000030]
          "
        >

          {/* Top Accent Line */}

          <div
            aria-hidden="true"
            className="
              absolute inset-x-0 top-0 h-px

              bg-gradient-to-r
              from-transparent
              via-[#B7F34A]/60
              to-transparent
            "
          />

          {/* Decorative Card Glow */}

          <div
            aria-hidden="true"
            className="
              pointer-events-none absolute
              -right-24 -top-24

              h-72 w-72 rounded-full

              bg-[#B7F34A]/[0.035]
              blur-[70px]
            "
          />

          <div className="relative">

            {/* =================================================
                03. BRAND AND SECURITY ICON
            ================================================= */}

            <div className="mb-8 text-center">

              <div
                className="
                  mx-auto mb-6 flex
                  h-17 w-17

                  items-center justify-center

                  rounded-2xl
                  border border-[#B7F34A]/25

                  bg-[#101C17]
                  text-[#B7F34A]

                  shadow-[0_0_25px_#B7F34A08]
                "
              >
                <ShieldCheck
                  size={32}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </div>

              <h1
                className="
                  font-display
                  text-3xl font-semibold
                  tracking-tight
                  text-[#F4F5EF]
                  sm:text-4xl
                "
              >
                Admin Access

                <span className="text-[#B7F34A]">
                  .
                </span>
              </h1>

              <p
                className="
                  mx-auto mt-3 max-w-xs

                  text-sm leading-relaxed
                  text-[#A6ADA7]
                "
              >
                Sign in to manage your portfolio,
                projects and professional content.
              </p>

            </div>

            {/* =================================================
                04. LOGIN FORM
            ================================================= */}

            <form
              onSubmit={handleLogin}
              aria-busy={isLoading}
              className="space-y-5"
            >

              {/* Email Address */}

              <div>

                <label
                  htmlFor="admin-email"
                  className="
                    mb-2.5 block

                    text-sm font-medium
                    text-[#F4F5EF]
                  "
                >
                  Email Address
                </label>

                <div className="relative">

                  <Mail
                    size={18}
                    aria-hidden="true"
                    className="
                      pointer-events-none absolute
                      left-4 top-1/2
                      -translate-y-1/2

                      text-[#A6ADA7]
                    "
                  />

                  <input
                    id="admin-email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    required
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setErrorMessage(null);
                    }}
                    disabled={isLoading}
                    placeholder="Enter your email address"
                    className={inputClassName}
                  />

                </div>

              </div>

              {/* ==============================================
                  PASSWORD FIELD
              ============================================== */}

              <div>

                <label
                  htmlFor="admin-password"
                  className="
                    mb-2.5 block
                    text-sm font-medium
                    text-[#F4F5EF]
                  "
                >
                  Password
                </label>

                <div className="relative">

                  <LockKeyhole
                    size={18}
                    aria-hidden="true"
                    className="
                      pointer-events-none absolute
                      left-4 top-1/2
                      -translate-y-1/2

                      text-[#A6ADA7]
                    "
                  />

                  <input
                    id="admin-password"
                    name="password"
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      setErrorMessage(null);
                    }}
                    disabled={isLoading}
                    placeholder="Enter your password"
                    className={inputClassName}
                  />

                  {/* Password Visibility Toggle */}

                  <button
                    type="button"
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                    aria-pressed={showPassword}
                    onClick={() =>
                      setShowPassword((previous) => !previous)
                    }
                    disabled={isLoading}
                    className="
                      absolute right-3 top-1/2
                      -translate-y-1/2

                      rounded-lg p-2

                      text-[#A6ADA7]
                      transition-colors duration-300

                      hover:bg-[#1D3328]
                      hover:text-[#B7F34A]

                      disabled:opacity-50
                    "
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>

                </div>
              </div>

              {/* ==============================================
                  ERROR FEEDBACK
              ============================================== */}

              {errorMessage && (
                <motion.div
                  role="alert"
                  initial={
                    reduceMotion
                      ? false
                      : {
                          opacity: 0,
                          y: -5,
                        }
                  }
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  className="
                    flex items-start gap-3

                    rounded-xl
                    border border-red-400/20
                    bg-red-400/[0.07]

                    p-4

                    text-xs leading-relaxed
                    text-red-300
                  "
                >
                  <AlertCircle
                    size={17}
                    className="mt-0.5 shrink-0"
                    aria-hidden="true"
                  />

                  {errorMessage}
                </motion.div>
              )}

              {/* ==============================================
                  SIGN IN BUTTON
              ============================================== */}

              <button
                type="submit"
                disabled={
                  isLoading ||
                  !email.trim() ||
                  !password
                }
                className="
                  group flex w-full

                  items-center justify-center
                  gap-3

                  rounded-xl
                  bg-[#B7F34A]

                  px-5 py-4

                  text-sm font-bold
                  text-[#101C17]

                  transition-all duration-300

                  hover:bg-[#A5DF35]
                  hover:shadow-[0_8px_25px_#B7F34A15]

                  focus-visible:outline-2
                  focus-visible:outline-offset-4
                  focus-visible:outline-[#B7F34A]

                  disabled:cursor-not-allowed
                  disabled:opacity-50
                  disabled:shadow-none
                "
              >
                {isLoading ? (
                  <>
                    <LoaderCircle
                      size={18}
                      aria-hidden="true"
                      className="
                        animate-spin
                        motion-reduce:animate-none
                      "
                    />

                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In

                    <ArrowRight
                      size={18}
                      aria-hidden="true"
                      className="
                        transition-transform duration-300
                        motion-safe:group-hover:translate-x-1
                      "
                    />
                  </>
                )}
              </button>

            </form>

            {/* =================================================
                05. SECURITY INFORMATION
            ================================================= */}

            <div
              className="
                mt-7 flex items-start gap-3

                rounded-xl
                border border-[#304238]
                bg-[#101C17]/50

                p-4
              "
            >
              <LockKeyhole
                size={17}
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-[#B7F34A]"
              />

              <div>

                <p
                  className="
                    text-xs font-semibold
                    text-[#F4F5EF]
                  "
                >
                  Restricted Administrator Access
                </p>

                <p
                  className="
                    mt-1.5 text-[11px]
                    leading-relaxed
                    text-[#A6ADA7]
                  "
                >
                  This administration area is available only
                  to authorized portfolio administrators.
                  Public account registration is disabled.
                </p>

              </div>
            </div>

          </div>
        </div>

        {/* ==================================================
            06. LOGIN FOOTER
        ================================================== */}

        <div className="mt-7 text-center">

          <p
            className="
              text-xs font-medium
              text-[#F4F5EF]
            "
          >
            Muhammad Ali Saagar
          </p>

          <p className="mt-1 text-[11px] text-[#A6ADA7]">
            Portfolio Administration
          </p>

        </div>

      </motion.div>
    </section>
  );
}