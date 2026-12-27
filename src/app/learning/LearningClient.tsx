"use client";

import { useRef, useState } from "react";
import Link from "next/link";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";

import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  BrainCircuit,
  ChartNoAxesCombined,
  Code2,
  GraduationCap,
  Layers3,
  Play,
  Search,
  Sigma,
  Video,
  X,
  type LucideIcon,
} from "lucide-react";

import Image from "next/image";

import type {
  PublicLearningPlaylist,
} from "@/lib/portfolio/public-data";

// ============================================================
// TYPES
// ============================================================

type LearningCategory = string;

type PlaylistInfo =
  Omit<PublicLearningPlaylist, "icon"> & {
    icon: LucideIcon;
  };

interface LearningClientProps {

  playlists: PublicLearningPlaylist[];

  channelUrl: string | null;
}

// ============================================================
// PLAYLIST UTILITIES
// ============================================================

function getYouTubeUrl(value: string) {
  try {
    const url = new URL(value);

    const allowedHosts = [
      "youtube.com",
      "www.youtube.com",
      "m.youtube.com",
      "youtu.be",
    ];

    if (
      url.protocol !== "https:" ||
      !allowedHosts.includes(url.hostname)
    ) {
      return null;
    }

    return url.href;
  } catch {
    return null;
  }
}

function getPlaylistId(value: string) {
  const safeUrl = getYouTubeUrl(value);

  if (!safeUrl) return null;

  const url = new URL(safeUrl);

  const id = url.searchParams.get("list");

  return id && /^[a-zA-Z0-9_-]+$/.test(id)
    ? id
    : null;
}

// ============================================================
// PLAYLIST CLASSIFICATION
// ============================================================

// ============================================================
// PLAYLIST ICON REGISTRY
// ============================================================

const learningIcons = new Map<string, LucideIcon>([
  ["bookopen", BookOpen],

  ["braincircuit", BrainCircuit],

  ["chartnoaxescombined", ChartNoAxesCombined],

  ["code2", Code2],

  ["graduationcap", GraduationCap],

  ["layers3", Layers3],

  ["sigma", Sigma],

  ["video", Video],

  ["play", Play],
]);

function resolveLearningIcon(
  name: string
): LucideIcon {

  const normalized = name
    .replace(/[^a-zA-Z0-9]/g, "")
    .toLowerCase();

  return (
    learningIcons.get(normalized) ??
    BookOpen
  );
}

// ============================================================
// PLAYLIST CARD
// ============================================================

function PlaylistCard({
  playlist,
  index,
  onPlay,
}: {
  playlist: PlaylistInfo;
  index: number;
  onPlay: (playlist: PlaylistInfo) => void;
}) {
  const reduceMotion = useReducedMotion();

  const Icon = playlist.icon;

  const [failedThumbnail, setFailedThumbnail] =
    useState<string | null>(null);

  const hasThumbnail =
    Boolean(playlist.thumbnail) &&
    playlist.thumbnail !== failedThumbnail;

  const playlistId = getPlaylistId(playlist.url);

  const externalUrl = getYouTubeUrl(playlist.url);

  return (
    <motion.article
      layout={!reduceMotion}
      initial={
        reduceMotion
          ? false
          : { opacity: 0, y: 18 }
      }
      animate={{
        opacity: 1,
        y: 0,
      }}
      exit={{
        opacity: reduceMotion ? 1 : 0,
      }}
      transition={{
        duration: reduceMotion ? 0 : 0.35,
        delay: reduceMotion
          ? 0
          : Math.min(index * 0.06, 0.2),
      }}
      className="
        theme-dark group flex h-full flex-col
        overflow-hidden rounded-2xl
        border border-[#304238]
        bg-[#1D3328]
        text-[#F4F5EF]

        transition-colors duration-300
        hover:border-[#B7F34A]/35
      "
    >
      {/* ==================================================
          CUSTOM PLAYLIST VISUAL COVER
      ================================================== */}

      <div
        className="
          relative aspect-[16/9]
          overflow-hidden
          border-b border-[#304238]
          bg-[#0C1611]
        "
      >
        {/* Background Grid */}

        <div
          aria-hidden="true"
          className="
            subtle-grid pointer-events-none
            absolute inset-0 opacity-40
          "
        />

        {/* Soft Spotlight */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute inset-0
            bg-[radial-gradient(ellipse_at_center,rgba(183,243,74,0.09),transparent_65%)]
          "
        />

        {/* Decorative Outer Ring */}

        <div
          aria-hidden="true"
          className="
            absolute left-1/2 top-1/2
            h-48 w-48
            -translate-x-1/2 -translate-y-1/2
            rounded-full
            border border-[#304238]
          "
        />

        {/* Decorative Inner Ring */}

        <div
          aria-hidden="true"
          className="
            absolute left-1/2 top-1/2
            h-36 w-36
            -translate-x-1/2 -translate-y-1/2
            rounded-full border border-dashed
            border-[#B7F34A]/20
          "
        />

        {/* Main Category Icon */}

        <div
          aria-hidden="true"
          className="
            absolute left-1/2 top-1/2
            flex h-24 w-24
            -translate-x-1/2 -translate-y-1/2
            items-center justify-center

            rounded-3xl
            border border-[#B7F34A]/20
            bg-[#1D3328]
            text-[#B7F34A]

            transition-transform duration-500
            group-hover:rotate-6
            group-hover:scale-110
          "
        >
          <Icon
            size={43}
            strokeWidth={1.4}
          />
        </div>

        {/* Published Playlist Thumbnail */}

        {hasThumbnail && playlist.thumbnail && (

          <>

            <Image
              src={playlist.thumbnail}
              alt={`${playlist.title} playlist thumbnail`}
              fill
              unoptimized
              loading="lazy"
              sizes="(max-width: 640px) 100vw, (max-width: 1200px) 50vw, 33vw"

              onError={() =>
                setFailedThumbnail(
                  playlist.thumbnail
                )
              }

              className="
                object-cover
                transition-transform duration-700
                motion-safe:group-hover:scale-[1.04]
                motion-reduce:transition-none
              "
            />

            <div
              aria-hidden="true"
              className="
                pointer-events-none
                absolute inset-0
                bg-gradient-to-t
                from-black/35 via-transparent
                to-black/15
              "
            />

          </>

        )}

        {/* Preview Button */}

        {playlistId && (
          <button
            type="button"
            aria-label={`Play ${playlist.title}`}
            onClick={() => onPlay(playlist)}
            className="
              absolute bottom-4 right-4
              flex h-12 w-12
              items-center justify-center

              rounded-full
              bg-[#B7F34A]
              text-[#101C17]
              shadow-lg

              transition-transform duration-300
              hover:scale-110
              hover:bg-[#A5DF35]

              focus-visible:outline-2
              focus-visible:outline-offset-4
              focus-visible:outline-[#B7F34A]
            "
          >
            <Play
              size={20}
              fill="currentColor"
              className="ml-0.5"
            />
          </button>
        )}

        {/* YouTube Badge */}

        <div
          className="
            absolute left-4 top-4
            inline-flex items-center gap-2

            rounded-lg
            border border-[#304238]
            bg-[#101C17]/90

            px-3 py-1.5
            text-[10px] font-medium
            text-[#A6ADA7]
          "
        >
          <Video
            size={13}
            className="text-[#B7F34A]"
          />

          YouTube Playlist
        </div>

      </div>

      {/* ==================================================
          PLAYLIST INFORMATION
      ================================================== */}

      <div className="flex flex-1 flex-col p-6 sm:p-7">

        {/* Category */}

        <span
          className="
            text-xs font-medium
            text-[#B7F34A]
          "
        >
          {playlist.category}
        </span>

        {/* Playlist Title */}

        <h3
          className="
            mt-3 font-display
            text-xl font-semibold
            leading-snug tracking-tight
            text-[#F4F5EF]
            sm:text-2xl
          "
        >
          {playlist.title}
        </h3>

        {/* Playlist Description */}

        <p
          className="
            mb-6 mt-3
            text-sm leading-relaxed
            text-[#A6ADA7]
          "
        >
          {playlist.description}
        </p>

        {/* ==================================================
            PLAYLIST ACTIONS
        ================================================== */}

        <div
          className="
            mt-auto flex flex-wrap
            items-center gap-3
            border-t border-[#304238]
            pt-5
          "
        >
          {/* Embedded Playlist Player */}

          {playlistId && (
            <button
              type="button"
              onClick={() => onPlay(playlist)}
              className="
                inline-flex items-center gap-2

                rounded-lg
                bg-[#B7F34A]
                px-4 py-2.5

                text-xs font-semibold
                text-[#101C17]

                transition-colors
                hover:bg-[#A5DF35]
              "
            >
              <Play
                size={14}
                fill="currentColor"
              />

              Watch Playlist
            </button>
          )}

          {/* External YouTube Link */}

          {externalUrl && (
            <a
              href={externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="
                inline-flex items-center gap-2

                rounded-lg
                border border-[#304238]
                px-4 py-2.5

                text-xs font-medium
                text-[#A6ADA7]

                transition-colors
                hover:border-[#B7F34A]/30
                hover:text-[#F4F5EF]
              "
            >
              YouTube

              <ArrowUpRight size={14} />
            </a>
          )}

          {!externalUrl && (
            <span className="text-xs text-[#A6ADA7]">
              Playlist link unavailable
            </span>
          )}

        </div>
      </div>
    </motion.article>
  );
}

// ============================================================
// MAIN LEARNING PAGE
// ============================================================

export default function LearningClient({
  playlists: publishedPlaylists,

  channelUrl,
}: LearningClientProps) {

  const reduceMotion = useReducedMotion();

  const learningPlaylists: PlaylistInfo[] =
    publishedPlaylists.map((playlist) => ({
      ...playlist,

      icon: resolveLearningIcon(
        playlist.icon
      ),
    }));

  const categories = Array.from(
    new Set(
      learningPlaylists.map(
        (playlist) => playlist.category
      )
    )
  );

  const [search, setSearch] = useState("");

  const [activeCategory, setActiveCategory] =
    useState<LearningCategory | "all">("all");

  const [selectedPlaylist, setSelectedPlaylist] =
    useState<PlaylistInfo | null>(null);

  const playerRef = useRef<HTMLDialogElement>(null);

  // ----------------------------------------------------------
  // Search and Filtering
  // ----------------------------------------------------------

  const normalizedSearch = search.trim().toLowerCase();

  const filteredPlaylists = learningPlaylists.filter(
    (playlist) => {
      const matchesCategory =
        activeCategory === "all" ||
        playlist.category === activeCategory;

      const matchesSearch = [
        playlist.title,
        playlist.category,
        playlist.description,
      ].some((value) =>
        value.toLowerCase().includes(normalizedSearch)
      );

      return matchesCategory && matchesSearch;
    }
  );

  // ----------------------------------------------------------
  // Selected Playlist
  // ----------------------------------------------------------

  const selectedPlaylistId = selectedPlaylist
    ? getPlaylistId(selectedPlaylist.url)
    : null;

  const selectedPlaylistUrl = selectedPlaylist
    ? getYouTubeUrl(selectedPlaylist.url)
    : null;

  const hasActiveFilters =
    normalizedSearch.length > 0 ||
    activeCategory !== "all";

  // ----------------------------------------------------------
  // Reset Filters
  // ----------------------------------------------------------

  function resetFilters() {
    setSearch("");
    setActiveCategory("all");
  }

  // ----------------------------------------------------------
  // Open Playlist Player
  // ----------------------------------------------------------

  function openPlaylist(playlist: PlaylistInfo) {
    if (!getPlaylistId(playlist.url)) return;

    setSelectedPlaylist(playlist);

    if (!playerRef.current?.open) {
      playerRef.current?.showModal();
    }
  }

  // ----------------------------------------------------------
  // Close Playlist Player
  // ----------------------------------------------------------

  function closePlaylist() {
    playerRef.current?.close();
  }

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
        {/* Background Effects */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute inset-0 -z-10
            bg-[radial-gradient(ellipse_at_top_right,rgba(183,243,74,0.08),transparent_55%)]
          "
        />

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
            lg:grid-cols-[1.1fr_0.9fr]
            lg:py-24
          "
        >
          {/* Hero Information */}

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
              Knowledge Sharing
            </p>

            <h1
              className="
                font-display
                text-5xl font-semibold
                leading-[1.08] tracking-[-0.04em]
                text-[#F4F5EF]
                sm:text-6xl lg:text-7xl
              "
            >
              Learning &

              <span className="block text-[#B7F34A]">
                Teaching.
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
              Sharing what I learn through educational content
              on computer science, artificial intelligence,
              mathematics and data science.

              My goal is to make complex technical concepts
              easier to understand through structured learning.
            </p>

            {/* Hero Actions */}

            <div className="mt-8 flex flex-wrap gap-3">

              <a
                href="#playlist-explorer"
                className="
                  button primary
                  inline-flex items-center gap-2
                "
              >
                Explore Playlists

                <ArrowRight size={17} />
              </a>

              {channelUrl && (
                <a
                  href={channelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="
                    button secondary
                    inline-flex items-center gap-2
                  "
                >
                  <Video size={18} />

                  Visit YouTube

                  <ArrowUpRight size={16} />
                </a>
              )}

            </div>
          </motion.div>

          {/* ==================================================
              TECHYBITS CHANNEL CARD
          ================================================== */}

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
              delay: reduceMotion ? 0 : 0.15,
            }}
            className="
              relative overflow-hidden rounded-3xl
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
                bg-[radial-gradient(ellipse_at_top_right,rgba(183,243,74,0.07),transparent_65%)]
              "
            />

            <div className="relative">

              {/* Channel Identity */}

              <div className="flex items-center gap-5">

                <div
                  className="
                    flex h-20 w-20 shrink-0
                    items-center justify-center

                    rounded-2xl
                    border border-[#B7F34A]/20
                    bg-[#101C17]
                    text-[#B7F34A]
                  "
                >
                  <Play
                    size={34}
                    strokeWidth={1.6}
                    fill="currentColor"
                  />
                </div>

                <div>

                  <p
                    className="
                      text-xs uppercase
                      tracking-widest
                      text-[#A6ADA7]
                    "
                  >
                    YouTube Channel
                  </p>

                  <h2
                    className="
                      mt-2 font-display
                      text-3xl font-semibold
                      tracking-tight text-[#F4F5EF]
                    "
                  >
                    TechyBits

                    <span className="text-[#B7F34A]">
                      .
                    </span>
                  </h2>

                  <p className="mt-2 text-xs text-[#A6ADA7]">
                    Created by Muhammad Ali Saagar
                  </p>

                </div>
              </div>

              {/* Channel Statistics */}

              <div
                className="
                  mt-8 grid grid-cols-2
                  divide-x divide-[#304238]
                  rounded-xl border border-[#304238]
                  bg-[#101C17]/50
                "
              >
                <div className="p-5">

                  <p
                    className="
                      font-display
                      text-3xl font-semibold
                      text-[#B7F34A]
                    "
                  >
                    {learningPlaylists.length}
                  </p>

                  <p className="mt-2 text-xs text-[#A6ADA7]">
                    Listed Playlists
                  </p>

                </div>

                <div className="p-5">

                  <p
                    className="
                      font-display
                      text-3xl font-semibold
                      text-[#B7F34A]
                    "
                  >
                    {categories.length}
                  </p>

                  <p className="mt-2 text-xs text-[#A6ADA7]">
                    Subject Areas
                  </p>

                </div>
              </div>

              {/* Channel Link */}

              {channelUrl && (
                <a
                  href={channelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="
                    mt-6 flex w-full
                    items-center justify-between gap-3

                    rounded-xl
                    border border-[#304238]
                    px-5 py-4

                    text-sm font-medium
                    text-[#F4F5EF]

                    transition-colors
                    hover:border-[#B7F34A]/30
                    hover:text-[#B7F34A]
                  "
                >
                  Explore TechyBits on YouTube

                  <ArrowUpRight size={18} />
                </a>
              )}

            </div>
          </motion.div>
        </div>
      </section>

      {/* ====================================================
          02. PLAYLIST EXPLORER — IVORY BACKGROUND
      ==================================================== */}

      <section
        id="playlist-explorer"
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
            py-16 sm:py-20
          "
        >
          {/* ==================================================
              IVORY SECTION HEADING
          ================================================== */}

          <div className="mb-9">

            <p className="eyebrow text-[#315A34]">
              Educational Library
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
              Browse learning playlists

              <span className="text-[#315A34]">
                .
              </span>
            </h2>

            <p
              className="
                mt-4 max-w-2xl
                text-sm leading-relaxed
                text-[#52645A]
                sm:text-base
              "
            >
              Explore educational content across technical and
              mathematical subjects.
            </p>

          </div>

          {/* ==================================================
              SEARCH AND FILTERS — DARK PANEL
          ================================================== */}

          <div
            className="
              theme-dark mb-7
              rounded-2xl
              border border-[#304238]
              bg-[#15261C]
              p-5 sm:p-6
            "
          >
            {/* Search Input */}

            <div className="relative">

              <Search
                size={19}
                className="
                  pointer-events-none absolute
                  left-4 top-1/2
                  -translate-y-1/2
                  text-[#A6ADA7]
                "
              />

              <input
                type="search"
                aria-label="Search educational playlists"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search algorithms, mathematics, AI..."
                className="
                  w-full rounded-xl

                  border border-[#304238]
                  bg-[#101C17]

                  py-3.5 pl-12 pr-10

                  text-sm text-[#F4F5EF]
                  outline-none

                  transition-colors
                  placeholder:text-[#A6ADA7]/60
                  focus:border-[#B7F34A]

                  [&::-webkit-search-cancel-button]:hidden
                "
              />

              {/* Clear Search */}

              {search && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearch("")}
                  className="
                    absolute right-3 top-1/2
                    -translate-y-1/2 p-1
                    text-[#A6ADA7]
                    hover:text-[#F4F5EF]
                  "
                >
                  <X size={17} />
                </button>
              )}

            </div>

            {/* Category Filters */}

            <div
              aria-label="Playlist category filters"
              className="
                mt-5 flex flex-wrap gap-2
                border-t border-[#304238]
                pt-5
              "
            >
              {/* All Playlists */}

              <button
                type="button"
                aria-pressed={activeCategory === "all"}
                onClick={() => setActiveCategory("all")}
                className={`
                  rounded-lg border
                  px-4 py-2.5
                  text-xs font-medium
                  transition-colors

                  ${
                    activeCategory === "all"
                      ? "border-[#B7F34A]/30 bg-[#B7F34A]/10 text-[#B7F34A]"
                      : "border-[#304238] text-[#A6ADA7] hover:bg-[#263E31]"
                  }
                `}
              >
                All Playlists
              </button>

              {/* Individual Categories */}

              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  aria-pressed={activeCategory === category}
                  onClick={() =>
                    setActiveCategory(category)
                  }
                  className={`
                    rounded-lg border
                    px-4 py-2.5
                    text-xs font-medium
                    transition-colors

                    ${
                      activeCategory === category
                        ? "border-[#B7F34A]/30 bg-[#B7F34A]/10 text-[#B7F34A]"
                        : "border-[#304238] text-[#A6ADA7] hover:bg-[#263E31]"
                    }
                  `}
                >
                  {category}
                </button>
              ))}

            </div>
          </div>

          {/* ==================================================
              FILTER RESULTS — IVORY CONTRAST
          ================================================== */}

          <div
            className="
              mb-6 flex flex-wrap
              items-center justify-between gap-3
            "
          >
            <p
              aria-live="polite"
              className="text-sm text-[#52645A]"
            >
              Showing{" "}

              <span className="font-semibold text-[#101C17]">
                {filteredPlaylists.length}
              </span>

              {" "}playlists
            </p>

            {/* Reset Filters */}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="
                  inline-flex items-center gap-2
                  text-xs font-semibold
                  text-[#315A34]
                  transition-colors
                  hover:text-[#101C17]
                  hover:underline
                "
              >
                <X size={14} />

                Reset Filters
              </button>
            )}

          </div>

          {/* ==================================================
              PLAYLIST CARDS — ORIGINAL DARK THEME
          ================================================== */}

          {filteredPlaylists.length > 0 ? (
            <div
              className="
                grid gap-6
                md:grid-cols-2
                xl:grid-cols-3
              "
            >
              <AnimatePresence mode="popLayout">

                {filteredPlaylists.map(
                  (playlist, index) => (
                    <PlaylistCard
                      key={playlist.id}
                      playlist={playlist}
                      index={index}
                      onPlay={openPlaylist}
                    />
                  )
                )}

              </AnimatePresence>
            </div>
          ) : (
            /* ================================================
                EMPTY SEARCH RESULTS
            ================================================ */

            <div
              className="
                theme-dark rounded-2xl
                border border-dashed border-[#304238]
                bg-[#15261C]
                p-16 text-center
              "
            >
              <Search
                size={36}
                strokeWidth={1.5}
                className="mx-auto text-[#A6ADA7]"
              />

              <h3
                className="
                  mt-5 font-display
                  text-xl text-[#F4F5EF]
                "
              >
                No matching playlists
              </h3>

              <p className="mt-2 text-sm text-[#A6ADA7]">
                Try another keyword or change the selected category.
              </p>

              <button
                type="button"
                onClick={resetFilters}
                className="
                  button secondary
                  mx-auto mt-6
                "
              >
                Clear Filters
              </button>

            </div>
          )}

        </div>
      </section>

      {/* ====================================================
          03. LEARNING APPROACH — DARK
      ==================================================== */}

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
              Learning Philosophy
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
              Learn, implement and share

              <span className="text-[#B7F34A]">
                .
              </span>
            </h2>

          </div>

          {/* Learning Philosophy Cards */}

          <div className="grid gap-5 md:grid-cols-3">

            {[
              {
                icon: BookOpen,
                title: "Understand the Foundations",
                description:
                  "Build a strong understanding of the mathematics, theory and concepts behind technical systems.",
              },
              {
                icon: Code2,
                title: "Apply Through Projects",
                description:
                  "Translate theoretical knowledge into practical implementations, experiments and working applications.",
              },
              {
                icon: GraduationCap,
                title: "Share the Knowledge",
                description:
                  "Strengthen understanding by explaining concepts and creating educational content for others.",
              },
            ].map((item, index) => {
              const Icon = item.icon;

              return (
                <motion.article
                  key={item.title}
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
                    delay: reduceMotion
                      ? 0
                      : index * 0.1,
                  }}
                  className="
                    group rounded-2xl
                    border border-[#304238]
                    bg-[#1D3328]
                    p-7
                    transition-colors
                    hover:border-[#B7F34A]/30
                  "
                >
                  {/* Card Icon */}

                  <div
                    className="
                      mb-6 flex h-13 w-13
                      items-center justify-center

                      rounded-xl
                      border border-[#B7F34A]/15
                      bg-[#B7F34A]/8
                      text-[#B7F34A]
                    "
                  >
                    <Icon
                      size={26}
                      strokeWidth={1.6}
                    />
                  </div>

                  {/* Card Heading */}

                  <h3
                    className="
                      font-display text-xl
                      font-semibold
                      text-[#F4F5EF]
                    "
                  >
                    {item.title}
                  </h3>

                  {/* Card Description */}

                  <p
                    className="
                      mt-4 text-sm
                      leading-relaxed
                      text-[#A6ADA7]
                    "
                  >
                    {item.description}
                  </p>

                </motion.article>
              );
            })}

          </div>
        </div>
      </section>

      {/* ====================================================
          04. RELATED RESOURCES — DARK
      ==================================================== */}

      <section
        className="
          section-container mx-auto
          py-16 sm:py-20
        "
      >
        {/* Section Heading */}

        <div className="mb-8">

          <p className="eyebrow">
            Explore Further
          </p>

          <h2
            className="
              mt-3 font-display
              text-3xl font-semibold
              tracking-tight
              text-[#F4F5EF]
            "
          >
            More learning resources

            <span className="text-[#B7F34A]">
              .
            </span>
          </h2>

        </div>

        {/* Related Resource Cards */}

        <div className="grid gap-5 md:grid-cols-3">

          {[
            {
              title: "Code Gallery",
              description:
                "Explore programming implementations, algorithms and practical technical collections.",
              href: "/code",
              icon: Code2,
            },
            {
              title: "Academic Coursework",
              description:
                "Discover the subjects and foundational concepts covered during my computer science degree.",
              href: "/education",
              icon: GraduationCap,
            },
            {
              title: "Professional Certifications",
              description:
                "Browse structured courses, specializations and professional learning credentials.",
              href: "/certifications",
              icon: BookOpen,
            },
          ].map((resource) => {
            const Icon = resource.icon;

            return (
              <Link
                key={resource.href}
                href={resource.href}
                className="
                  group flex flex-col
                  rounded-2xl
                  border border-[#304238]
                  bg-[#1D3328]
                  p-6

                  transition-all duration-300

                  hover:-translate-y-1
                  hover:border-[#B7F34A]/35
                  hover:bg-[#263E31]
                "
              >
                {/* Resource Icon and Arrow */}

                <div className="flex items-center justify-between">

                  <div
                    className="
                      flex h-11 w-11
                      items-center justify-center
                      rounded-xl bg-[#B7F34A]/10
                      text-[#B7F34A]
                    "
                  >
                    <Icon
                      size={22}
                      strokeWidth={1.6}
                    />
                  </div>

                  <ArrowUpRight
                    size={19}
                    className="
                      text-[#A6ADA7]
                      transition-transform
                      group-hover:-translate-y-0.5
                      group-hover:translate-x-0.5
                      group-hover:text-[#B7F34A]
                    "
                  />

                </div>

                <h3
                  className="
                    mt-5 font-display
                    text-xl font-semibold
                    text-[#F4F5EF]
                  "
                >
                  {resource.title}
                </h3>

                <p
                  className="
                    mt-3 text-sm
                    leading-relaxed
                    text-[#A6ADA7]
                  "
                >
                  {resource.description}
                </p>

              </Link>
            );
          })}

        </div>
      </section>

      {/* ====================================================
          05. YOUTUBE CHANNEL CTA — DARK
      ==================================================== */}

      {channelUrl && (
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
              {/* Channel CTA Text */}

              <div>

                <p className="eyebrow">
                  TechyBits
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
                  Let&apos;s keep learning.
                </h2>

                <p
                  className="
                    mt-4 max-w-2xl
                    text-sm leading-relaxed
                    text-[#A6ADA7]
                    sm:text-base
                  "
                >
                  Visit my YouTube channel to explore additional
                  educational content and future learning playlists.
                </p>

              </div>

              {/* Channel CTA Button */}

              <a
                href={channelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="
                  button primary
                  inline-flex shrink-0
                  items-center gap-3
                "
              >
                <Play
                  size={17}
                  fill="currentColor"
                />

                Visit TechyBits

                <ArrowUpRight size={16} />
              </a>

            </div>
          </div>
        </section>
      )}

      {/* ====================================================
          06. EMBEDDED YOUTUBE PLAYLIST PLAYER
      ==================================================== */}

      <dialog
        ref={playerRef}
        aria-labelledby="playlist-player-title"
        onClose={() => setSelectedPlaylist(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closePlaylist();
          }
        }}
        className="
          fixed inset-0 m-auto
          max-h-[92vh] w-[95vw] max-w-5xl
          overflow-y-auto rounded-2xl

          border border-[#304238]
          bg-[#101C17]
          p-0 text-[#F4F5EF]
          shadow-2xl

          backdrop:bg-black/85
          backdrop:backdrop-blur-md
        "
      >
        {/* Player Header */}

        <div
          className="
            flex items-start justify-between gap-5
            border-b border-[#304238]
            bg-[#1D3328]
            p-5 sm:p-6
          "
        >
          <div>

            <p
              className="
                mb-2 flex items-center gap-2
                text-xs font-medium
                text-[#B7F34A]
              "
            >
              <Video size={15} />

              TechyBits Learning Playlist
            </p>

            <h3
              id="playlist-player-title"
              className="
                font-display text-lg
                font-semibold leading-snug
                sm:text-xl
              "
            >
              {selectedPlaylist?.title ??
                "Playlist Player"}
            </h3>

          </div>

          {/* Close Player Button */}

          <button
            type="button"
            autoFocus
            aria-label="Close playlist player"
            onClick={closePlaylist}
            className="
              rounded-lg border border-[#304238]
              bg-[#101C17] p-2.5
              text-[#A6ADA7]
              transition-colors
              hover:text-[#F4F5EF]
            "
          >
            <X size={20} />
          </button>

        </div>

        {/* Embedded Video */}

        <div className="bg-black">

          {selectedPlaylistId && (
            <iframe
              key={selectedPlaylistId}
              src={`https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(
                selectedPlaylistId
              )}`}
              title={`${selectedPlaylist?.title} playlist player`}
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              className="aspect-video w-full border-0"
            />
          )}

        </div>

        {/* Player Footer */}

        <div
          className="
            flex flex-wrap items-center
            justify-between gap-4
            border-t border-[#304238]
            p-5 sm:p-6
          "
        >
          <p
            className="
              max-w-lg text-xs
              leading-relaxed
              text-[#A6ADA7]
            "
          >
            If playback is unavailable inside the portfolio,
            open the original playlist directly on YouTube.
          </p>

          {selectedPlaylistUrl && (
            <a
              href={selectedPlaylistUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="
                button primary
                inline-flex items-center gap-2
              "
            >
              Open on YouTube

              <ArrowUpRight size={16} />
            </a>
          )}

        </div>
      </dialog>

    </div>
  );
}