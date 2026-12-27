import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import {
  LayoutDashboard,
  FolderOpen,
  Award,
  GraduationCap,
  Briefcase,
  Code2,
  Play,
  UserRound,
  FileText,
  Settings2,
  ShieldCheck,
  LogOut,
  ArrowUpRight,
  ChevronDown,
  Menu,
  LoaderCircle,
  type LucideIcon,
} from "lucide-react";

import { requireAdmin } from "@/lib/auth";

import { createClient } from "@/lib/supabase/server";

// ============================================================
// TYPES
// ============================================================

type AdminLayoutProps = {
  children: ReactNode;
};

type NavigationItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

type NavigationGroup = {
  title: string;
  items: NavigationItem[];
};

// ============================================================
// ADMIN DASHBOARD NAVIGATION
// ============================================================

const navigationGroups: NavigationGroup[] = [
  {
    title: "Workspace",
    items: [
      {
        label: "Overview",
        href: "/admin",
        icon: LayoutDashboard,
      },
    ],
  },

  {
    title: "Content Management",
    items: [
      {
        label: "Projects",
        href: "/admin/projects",
        icon: FolderOpen,
      },
      {
        label: "Certifications",
        href: "/admin/certifications",
        icon: Award,
      },
      {
        label: "Skills & Technologies",
        href: "/admin/skills",
        icon: Code2,
      },
      {
        label: "Experience",
        href: "/admin/experience",
        icon: Briefcase,
      },
      {
        label: "Education",
        href: "/admin/education",
        icon: GraduationCap,
      },
      {
        label: "Learning Playlists",
        href: "/admin/playlists",
        icon: Play,
      },
    ],
  },

  {
    title: "Portfolio Settings",
    items: [
      {
        label: "Profile",
        href: "/admin/profile",
        icon: UserRound,
      },
      {
        label: "Documents",
        href: "/admin/documents",
        icon: FileText,
      },
      {
        label: "Settings",
        href: "/admin/settings",
        icon: Settings2,
      },
    ],
  },
];

// ============================================================
// SERVER-SIDE LOGOUT ACTION
// ============================================================

async function signOutAction() {
  "use server";

  const supabase = await createClient();

  await supabase.auth.signOut({
    scope: "local",
  });

  redirect("/admin/login");
}

// ============================================================
// SIDEBAR NAVIGATION
// ============================================================

function AdminNavigation() {
  return (
    <nav
      aria-label="Administration navigation"
      className="space-y-7"
    >
      {navigationGroups.map((group) => (
        <div key={group.title}>

          {/* Navigation Group Heading */}

          <p
            className="
              mb-3 px-3

              text-[10px] font-semibold
              uppercase tracking-[0.15em]

              text-[#A6ADA7]
            "
          >
            {group.title}
          </p>

          <ul className="space-y-1">

            {group.items.map((item) => {
              const Icon = item.icon;

              return (
                <li key={item.href}>

                  <Link
                    href={item.href}
                    prefetch={false}
                    className="
                      group flex items-center gap-3

                      rounded-xl
                      border border-transparent

                      px-3 py-3

                      text-[13px] font-medium
                      text-[#A6ADA7]

                      transition-all duration-300

                      hover:border-[#304238]
                      hover:bg-[#263E31]
                      hover:text-[#F4F5EF]

                      focus-visible:outline-2
                      focus-visible:outline-[#B7F34A]
                    "
                  >
                    <Icon
                      size={18}
                      strokeWidth={1.7}
                      aria-hidden="true"
                      className="
                        shrink-0
                        text-[#8D9C91]

                        transition-colors duration-300
                        group-hover:text-[#B7F34A]
                      "
                    />

                    <span className="min-w-0 flex-1">
                      {item.label}
                    </span>

                  </Link>

                </li>
              );
            })}

          </ul>
        </div>
      ))}
    </nav>
  );
}

// ============================================================
// ADMIN WORKSPACE BRAND
// ============================================================

function AdminBrand() {
  return (
    <Link
      href="/admin"
      prefetch={false}
      className="
        group flex items-center gap-3
        rounded-xl
      "
    >
      {/* Brand Icon */}

      <div
        className="
          flex h-12 w-12 shrink-0

          items-center justify-center

          rounded-xl
          border border-[#B7F34A]/25

          bg-[#101C17]
          text-[#B7F34A]

          transition-colors duration-300
          group-hover:border-[#B7F34A]/60
        "
      >
        <ShieldCheck
          size={25}
          strokeWidth={1.6}
          aria-hidden="true"
        />
      </div>

      {/* Brand Information */}

      <div className="min-w-0">

        <p
          className="
            font-display
            text-base font-semibold
            tracking-tight
            text-[#F4F5EF]
          "
        >
          Portfolio Studio

          <span className="text-[#B7F34A]">
            .
          </span>
        </p>

        <p
          className="
            mt-1 text-[10px]
            uppercase tracking-widest
            text-[#A6ADA7]
          "
        >
          Administration
        </p>

      </div>
    </Link>
  );
}

// ============================================================
// SIDEBAR BOTTOM ACTIONS
// ============================================================

function SidebarActions() {
  return (
    <div
      className="
        space-y-2
        border-t border-[#304238]
        pt-5
      "
    >
      {/* Public Portfolio Link */}

      <Link
        href="/"
        target="_blank"
        rel="noopener noreferrer"
        className="
          group flex items-center gap-3

          rounded-xl
          border border-[#304238]
          bg-[#101C17]/30

          px-3 py-3

          text-xs font-medium
          text-[#A6ADA7]

          transition-colors duration-300

          hover:border-[#B7F34A]/30
          hover:text-[#B7F34A]
        "
      >
        <ArrowUpRight
          size={17}
          aria-hidden="true"
        />

        <span>View Public Portfolio</span>
      </Link>

      {/* Logout Button */}

      <form action={signOutAction}>

        <button
          type="submit"
          className="
            flex w-full items-center gap-3

            rounded-xl
            border border-transparent

            px-3 py-3

            text-xs font-medium
            text-[#A6ADA7]

            transition-colors duration-300

            hover:border-red-400/15
            hover:bg-red-400/5
            hover:text-red-300
          "
        >
          <LogOut
            size={17}
            aria-hidden="true"
          />

          Sign Out
        </button>

      </form>

    </div>
  );
}

// ============================================================
// LOADING FALLBACK
// ============================================================

function AdminLoading() {
  return (
    <div
      className="
        theme-dark flex min-h-[70vh]
        items-center justify-center

        bg-[#101C17]
        px-5
      "
    >
      <div
        role="status"
        className="
          flex flex-col items-center
          gap-4 text-center
        "
      >
        <div
          className="
            flex h-16 w-16
            items-center justify-center

            rounded-2xl
            border border-[#304238]
            bg-[#1D3328]

            text-[#B7F34A]
          "
        >
          <LoaderCircle
            size={28}
            className="
              animate-spin
              motion-reduce:animate-none
            "
            aria-hidden="true"
          />
        </div>

        <p
          className="
            text-sm font-medium
            text-[#F4F5EF]
          "
        >
          Loading administration workspace
        </p>

        <p className="text-xs text-[#A6ADA7]">
          Checking your access...
        </p>

      </div>
    </div>
  );
}

// ============================================================
// PROTECTED ADMIN DASHBOARD SHELL
// ============================================================

async function ProtectedAdminShell({
  children,
}: AdminLayoutProps) {

    await connection();
  // ----------------------------------------------------------
  // Administrator Authorization
  // ----------------------------------------------------------

  const admin = await requireAdmin();

  // ==========================================================
  // DASHBOARD UI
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
          01. MOBILE ADMIN NAVIGATION
      ==================================================== */}

      <div
        className="
          border-b border-[#304238]
          bg-[#15261C]

          px-5 py-4

          lg:hidden
        "
      >

        <details className="group">

          <summary
            className="
              flex cursor-pointer list-none
              items-center justify-between gap-4
            "
          >
            {/* Mobile Brand */}

            <div className="flex items-center gap-3">

              <div
                className="
                  flex h-10 w-10
                  items-center justify-center

                  rounded-xl
                  bg-[#1D3328]
                  text-[#B7F34A]
                "
              >
                <Menu size={20} />
              </div>

              <div>

                <p
                  className="
                    font-display text-sm
                    font-semibold text-[#F4F5EF]
                  "
                >
                  Portfolio Studio
                </p>

                <p className="mt-0.5 text-[10px] text-[#A6ADA7]">
                  Administration Menu
                </p>

              </div>

            </div>

            <ChevronDown
              size={18}
              className="
                text-[#A6ADA7]
                transition-transform duration-300
                group-open:rotate-180
              "
            />

          </summary>

          {/* Expandable Mobile Menu */}

          <div
            className="
              mt-5 border-t border-[#304238]
              pt-5
            "
          >
            <AdminNavigation />

            <div className="mt-6">
              <SidebarActions />
            </div>
          </div>

        </details>

      </div>

      {/* ====================================================
          02. DESKTOP WORKSPACE GRID
      ==================================================== */}

      <div
        className="
          mx-auto max-w-[1800px]

          lg:grid
          lg:grid-cols-[255px_minmax(0,1fr)]
          xl:grid-cols-[280px_minmax(0,1fr)]
        "
      >

        {/* ================================================
            DESKTOP SIDEBAR
        ================================================ */}

        <aside
          className="
            hidden border-r border-[#304238]
            bg-[#15261C]

            lg:block
          "
        >
          <div
            className="
              sticky top-0

              flex min-h-screen flex-col

              px-4 py-7
              xl:px-5
            "
          >

            {/* Workspace Brand */}

            <div
              className="
                mb-7 border-b border-[#304238]
                px-1 pb-7
              "
            >
              <AdminBrand />
            </div>

            {/* Sidebar Navigation */}

            <div className="flex-1">

              <AdminNavigation />

            </div>

            {/* Sidebar Footer */}

            <div className="mt-8">

              <SidebarActions />

            </div>

          </div>

        </aside>

        {/* ==================================================
            03. MAIN DASHBOARD CONTENT
        ================================================== */}

        <div className="min-w-0">

          {/* ================================================
              ADMIN TOP BAR
          ================================================ */}

          <header
            className="
              flex flex-wrap
              items-center justify-between gap-4

              border-b border-[#304238]
              bg-[#15261C]/60

              px-5 py-5
              sm:px-8
              xl:px-10
            "
          >

            {/* Workspace Title */}

            <div>

              <div className="flex items-center gap-2">

                <span
                  aria-hidden="true"
                  className="
                    h-2 w-2 rounded-full
                    bg-[#B7F34A]

                    shadow-[0_0_8px_#B7F34A40]
                  "
                />

                <p
                  className="
                    text-xs font-medium
                    text-[#B7F34A]
                  "
                >
                  Administrator Workspace
                </p>

              </div>

              <p
                className="
                  mt-1 text-[11px]
                  text-[#A6ADA7]
                "
              >
                Manage your portfolio content
              </p>

            </div>

            {/* ==============================================
                AUTHENTICATED ADMIN IDENTITY
            ============================================== */}

            <div
              className="
                flex min-w-0
                items-center gap-3
              "
            >

              {/* Admin Avatar */}

              <div
                className="
                  flex h-10 w-10 shrink-0
                  items-center justify-center

                  rounded-xl
                  border border-[#B7F34A]/20
                  bg-[#1D3328]

                  font-display
                  text-xs font-bold
                  text-[#B7F34A]
                "
              >
                MAS
              </div>

              <div className="min-w-0">

                <p
                  className="
                    text-xs font-semibold
                    text-[#F4F5EF]
                  "
                >
                  Muhammad Ali Saagar
                </p>

                <p
                  className="
                    mt-1 max-w-[220px]
                    truncate text-[10px]

                    text-[#A6ADA7]
                  "
                >
                  {admin.email}
                </p>

              </div>

            </div>

          </header>

          {/* ================================================
              DYNAMIC PAGE CONTENT
          ================================================ */}

          <div
            className="
              min-h-[75vh]

              px-5 py-8

              sm:px-8 sm:py-10
              xl:px-10
            "
          >
            {children}
          </div>

          {/* Internal Dashboard Footer */}

          <div
            className="
              flex flex-wrap items-center
              justify-between gap-3

              border-t border-[#304238]

              px-5 py-5
              sm:px-8 xl:px-10
            "
          >

            <p className="text-[11px] text-[#A6ADA7]">
              Portfolio Studio · Private Administration
            </p>

            <div
              className="
                inline-flex items-center gap-2

                text-[11px] text-[#A6ADA7]
              "
            >
              <ShieldCheck
                size={14}
                className="text-[#B7F34A]"
                aria-hidden="true"
              />

              Authenticated administrator
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// MAIN PROTECTED ADMIN LAYOUT
// ============================================================

export default function AdminDashboardLayout({
  children,
}: AdminLayoutProps) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <ProtectedAdminShell>
        {children}
      </ProtectedAdminShell>
    </Suspense>
  );
}