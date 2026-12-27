import type { Metadata, Viewport } from "next";

import {
  Inter,
  Space_Grotesk,
  JetBrains_Mono,
} from "next/font/google";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

import "./globals.css";

// ============================================================
// Professional Typography
// ============================================================

// Primary font for descriptions, navigation and interface text
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

// Display font for headings and prominent website sections
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

// Monospace font for code, metrics and technical content
const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  preload: false,
});

// ============================================================
// Portfolio Metadata & SEO
// ============================================================

export const metadata: Metadata = {
  applicationName: "Muhammad Ali Saagar | Portfolio",

  title: {
    default:
      "Muhammad Ali Saagar — AI/ML Engineer & Full-Stack Developer",

    template: "%s | Muhammad Ali Saagar",
  },

  description:
    "Professional portfolio of Muhammad Ali Saagar, AI/ML Engineer, Aspiring MLOps Engineer and Full-Stack Developer. Explore artificial intelligence, computer vision, deep learning, data science, software engineering, technical projects and professional certifications.",

  authors: [
    {
      name: "Muhammad Ali Saagar",
      url: "https://github.com/AliMuhammad78",
    },
  ],

  creator: "Muhammad Ali Saagar",

  publisher: "Muhammad Ali Saagar",

  keywords: [
    "Muhammad Ali Saagar",
    "AI Engineer",
    "Machine Learning Engineer",
    "MLOps",
    "Full Stack Developer",
    "Artificial Intelligence",
    "Machine Learning",
    "Deep Learning",
    "Computer Vision",
    "Data Science",
    "Natural Language Processing",
    "Large Language Models",
    "Agentic AI",
    "Python",
    "PyTorch",
    "TensorFlow",
    "React",
    "Next.js",
    "Flutter",
    "University of Gujrat",
    "Pakistan",
  ],

  // Social media sharing information
  openGraph: {
    title:
      "Muhammad Ali Saagar — AI/ML Engineer & Full-Stack Developer",

    description:
      "Explore my engineering journey, AI projects, software applications, technical knowledge and professional achievements.",

    type: "website",

    locale: "en_PK",

    siteName: "Muhammad Ali Saagar Portfolio",
  },

  // Social sharing previews
  twitter: {
    card: "summary",

    title: "Muhammad Ali Saagar | Professional Portfolio",

    description:
      "AI/ML Engineer, Aspiring MLOps Engineer and Full-Stack Developer.",
  },

  // Public website indexing
  robots: {
    index: true,
    follow: true,
  },

  formatDetection: {
    telephone: false,
    email: false,
    address: false,
  },
};

// ============================================================
// Browser Theme & Responsive Viewport
// ============================================================

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#101C17",
  colorScheme: "dark",
};

// ============================================================
// Root Layout
// ============================================================

interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({
  children,
}: Readonly<RootLayoutProps>) {
  return (
    <html
      lang="en"
      className={`
        ${inter.variable}
        ${spaceGrotesk.variable}
        ${jetBrainsMono.variable}
      `}
    >
      <body
        className={`
          ${inter.className}

          relative min-h-dvh
          flex flex-col
          overflow-x-clip

          bg-[#101C17]
          text-[#F4F5EF]

          antialiased

          selection:bg-[#B7F34A]
          selection:text-[#101C17]
        `}
      >
        {/* ====================================================
            ACCESSIBILITY — SKIP NAVIGATION
        ==================================================== */}

        <a
          href="#main"
          className="
            sr-only
            focus:not-sr-only
            focus:fixed
            focus:left-4
            focus:top-4
            focus:z-[100]
            focus:rounded-lg
            focus:bg-[#B7F34A]
            focus:px-5
            focus:py-3
            focus:font-semibold
            focus:text-[#101C17]
          "
        >
          Skip to main content
        </a>

        {/* ====================================================
            PROFESSIONAL HEADER
        ==================================================== */}

        <Header />

        {/* ====================================================
            DYNAMIC PAGE CONTENT
        ==================================================== */}

        <main
          id="main"
          tabIndex={-1}
          className="
            relative
            isolate
            flex-1
            min-w-0
            w-full
            focus:outline-none
          "
        >
          {children}
        </main>

        {/* ====================================================
            PROFESSIONAL FOOTER
        ==================================================== */}

        <Footer />
      </body>
    </html>
  );
}