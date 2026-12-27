"use client";

import Link from "next/link";

import { useRouter } from "next/navigation";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useTransition,
} from "react";

import {
  Search,
  Plus,
  FolderOpen,
  FilePenLine,
  Globe,
  Eye,
  EyeOff,
  Trash2,
  RotateCcw,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleAlert,
  LoaderCircle,
  X,
  Layers,
} from "lucide-react";

import ContentStatus, {
  getContentStatus,
} from "./ContentStatus";

import type {
  ContentStatusValue,
} from "./ContentStatus";

import {
  publishEntryAction,
  unpublishEntryAction,
  deleteDraftAction,
  restoreDraftAction,

  permanentlyDeleteEntryAction,

  permanentlyDeleteEntriesAction,
} from "@/lib/portfolio/actions";

import type {
  PortfolioCollection,
  PortfolioContentItem,
  PortfolioContentIdentifier,
} from "@/lib/portfolio/types";

// ============================================================
// 01. COMPONENT TYPES
// ============================================================

interface CollectionTableProps {
  collection: PortfolioCollection;

  items: PortfolioContentItem[];

  createHref?: string;

  createLabel?: string;
}

type StatusFilter =
  | "all"
  | ContentStatusValue;

type SortOption =
  | "updated-desc"
  | "updated-asc"
  | "title-asc"
  | "title-desc"
  | "display-order";

type SingleActionKind =
  | "publish"
  | "unpublish"
  | "delete"
  | "restore"
  | "permanent-delete";

type PendingAction =
  | {
      kind: SingleActionKind;

      item: PortfolioContentItem;

      title: string;
    }
  | {
      kind: "bulk-delete";

      entryKeys: string[];

      title: string;
    };

interface Notification {
  type: "success" | "error";

  message: string;
}

interface ContentTableRow {
  item: PortfolioContentItem;

  title: string;

  subtitle: string;

  updatedAt: string;

  sortOrder: number;

  status: ContentStatusValue;

  searchableText: string;
}

// ============================================================
// 02. CONFIGURATION
// ============================================================

const ITEMS_PER_PAGE = 12;

const ACTION_BUTTON_CLASS = `
  group inline-flex items-center justify-center
  gap-1.5 rounded-lg border

  px-3 py-2 text-xs font-medium

  transition-all duration-200

  disabled:cursor-not-allowed
  disabled:opacity-50

  focus-visible:outline-2
  focus-visible:outline-offset-2
  focus-visible:outline-[#B7F34A]
`;

const SELECT_CLASS = `
  w-full rounded-xl

  border border-[#415849]
  bg-[#101C17]

  px-4 py-3

  text-sm text-[#F4F5EF]

  outline-none

  transition-colors duration-200

  hover:border-[#648645]
  focus:border-[#B7F34A]
`;

// ============================================================
// 03. CONTENT DISPLAY UTILITIES
// ============================================================

function formatEntryKey(
  value: string
): string {
  return value
    .replace(/[-_]+/g, " ")
    .replace(
      /\b\w/g,

      (character) =>
        character.toUpperCase()
    );
}

function getContentTitle(
  item: PortfolioContentItem
): string {
  const data =
    item.draft?.data ??
    item.published?.data;

  if (data) {
    const candidates = [
      data.title,
      data.name,
      data.degree,
      data.siteTitle,
      data.headline,
    ];

    for (const candidate of candidates) {
      if (
        typeof candidate === "string" &&
        candidate.trim().length > 0
      ) {
        return candidate;
      }
    }
  }

  return formatEntryKey(
    item.entry_key
  );
}

function getContentSubtitle(
  item: PortfolioContentItem
): string {
  const data =
    item.draft?.data ??
    item.published?.data;

  if (!data) {
    return formatEntryKey(
      item.collection
    );
  }

  const candidates = [
    data.category,
    data.issuer,
    data.organization,
    data.university,
    data.type,
  ];

  return candidates
    .filter(
      (candidate): candidate is string =>
        typeof candidate === "string" &&
        candidate.trim().length > 0
    )
    .slice(0, 2)
    .join(" · ");
}

// ============================================================
// 04. DATE UTILITIES
// ============================================================

function getTimestamp(
  value: string
): number {
  const timestamp =
    Date.parse(value);

  return Number.isFinite(timestamp)
    ? timestamp
    : 0;
}

function getLatestUpdate(
  item: PortfolioContentItem
): string {
  const draftDate =
    item.draft?.updated_at ?? "";

  const publishedDate =
    item.published?.updated_at ?? "";

  return getTimestamp(draftDate) >=
    getTimestamp(publishedDate)
    ? draftDate
    : publishedDate;
}

function formatDate(
  value: string
): string {
  if (!value) {
    return "—";
  }

  const date =
    new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat(
    "en-GB",
    {
      day: "numeric",

      month: "short",

      year: "numeric",

      timeZone: "Asia/Karachi",
    }
  ).format(date);
}

// ============================================================
// 05. PREPARE CONTENT TABLE ROW
// ============================================================

function prepareRow(
  item: PortfolioContentItem
): ContentTableRow {
  const data =
    item.draft?.data ??
    item.published?.data;

  const title =
    getContentTitle(item);

  const subtitle =
    getContentSubtitle(item);

  const searchableText = [
    title,

    subtitle,

    item.entry_key,

    item.collection,

    typeof data?.description === "string"
      ? data.description
      : "",

    typeof data?.status === "string"
      ? data.status
      : "",

    typeof data?.language === "string"
      ? data.language
      : "",
  ]
    .join(" ")
    .toLowerCase();

  return {
    item,

    title,

    subtitle,

    searchableText,

    updatedAt:
      getLatestUpdate(item),

    sortOrder:
      item.draft?.sort_order ??
      item.published?.sort_order ??
      0,

    status:
      getContentStatus(item),
  };
}

// ============================================================
// 06. ACTION CONFIGURATION
// ============================================================

function getActionConfiguration(
  action: PendingAction
) {
  switch (action.kind) {
    case "publish":
      return {
        title: "Publish Content",

        description:
          "The saved private draft will become publicly accessible. Any existing published version will be replaced.",

        buttonLabel: "Publish Content",

        icon: Globe,

        destructive: false,
      };

    case "unpublish":
      return {
        title: "Unpublish Content",

        description:
          "The public version will be removed. Your private draft will remain available for editing and future publication.",

        buttonLabel: "Unpublish Content",

        icon: EyeOff,

        destructive: true,
      };

    case "delete":
      return {
        title: "Delete Private Draft",

        description:
          action.item.published
            ? "The private version will be permanently deleted. The currently published version will remain available."
            : "This private draft will be permanently deleted. No published version exists, so this action cannot be undone through the dashboard.",

        buttonLabel: "Delete Draft",

        icon: Trash2,

        destructive: true,
      };

    case "permanent-delete":
      return {
        title: "Permanently Delete Content",

        description:
          "Both the private draft and published version will be permanently removed. This operation cannot be undone. Associated storage files will remain.",

        buttonLabel: "Delete Permanently",

        icon: Trash2,

        destructive: true,
      };

    case "bulk-delete":
      return {
        title: "Permanently Delete Selected Content",

        description:
          `You are about to permanently delete ${action.entryKeys.length} content item(s), including their private and published versions. This cannot be undone.`,

        buttonLabel: "Delete Selected Items",

        icon: Trash2,

        destructive: true,
      };

    case "restore":
      return {
        title: "Restore Editable Draft",

        description:
          "A new private editable draft will be created from the currently published content.",

        buttonLabel: "Restore Draft",

        icon: RotateCcw,

        destructive: false,
      };
  }
}

// ============================================================
// 07. MAIN COLLECTION TABLE
// ============================================================

export default function CollectionTable({
  collection,

  items,

  createHref =
    `/admin/${collection}/new`,

  createLabel =
    "Add New Item",
}: CollectionTableProps) {
  const router =
    useRouter();

  const dialogRef =
    useRef<HTMLDialogElement>(null);

  const dialogTitleId =
    useId();

  const dialogDescriptionId =
    useId();

  const [search, setSearch] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("all");

  const [sortOption, setSortOption] =
    useState<SortOption>("updated-desc");

  const [page, setPage] =
    useState(1);

  const [selectedKeys, setSelectedKeys] =
    useState<string[]>([]);

  const [notification, setNotification] =
    useState<Notification | null>(null);

  const [pendingAction, setPendingAction] =
    useState<PendingAction | null>(null);

  const [dialogError, setDialogError] =
    useState<string | null>(null);

  const [
    publicationConfirmed,
    setPublicationConfirmed,
  ] = useState(false);

  const [
    deletionConfirmation,
    setDeletionConfirmation,
  ] = useState("");

  const [isPending, startTransition] =
    useTransition();

  // ==========================================================
  // 08. PREPARE ROWS
  // ==========================================================

  const rows = useMemo(
    () => items.map(prepareRow),

    [items]
  );

  // ==========================================================
  // 09. SEARCH, FILTER AND SORT
  // ==========================================================

  const filteredRows = useMemo(() => {
    const query =
      search.trim().toLowerCase();

    const result = rows.filter((row) => {
      const matchesSearch =
        !query ||
        query
          .split(/\s+/)
          .every((word) =>
            row.searchableText.includes(word)
          );

      const matchesStatus =
        statusFilter === "all" ||
        row.status === statusFilter;

      return (
        matchesSearch &&
        matchesStatus
      );
    });

    result.sort((first, second) => {
      let comparison = 0;

      switch (sortOption) {
        case "updated-desc":
          comparison =
            getTimestamp(second.updatedAt) -
            getTimestamp(first.updatedAt);

          break;

        case "updated-asc":
          comparison =
            getTimestamp(first.updatedAt) -
            getTimestamp(second.updatedAt);

          break;

        case "title-asc":
          comparison =
            first.title.localeCompare(
              second.title,
              "en"
            );

          break;

        case "title-desc":
          comparison =
            second.title.localeCompare(
              first.title,
              "en"
            );

          break;

        case "display-order":
          comparison =
            first.sortOrder -
            second.sortOrder;

          break;
      }

      return (
        comparison ||
        first.item.entry_key.localeCompare(
          second.item.entry_key,
          "en"
        )
      );
    });

    return result;
  }, [
    rows,
    search,
    statusFilter,
    sortOption,
  ]);

  // ==========================================================
  // 10. PAGINATION
  // ==========================================================

  const totalPages = Math.max(
    1,

    Math.ceil(
      filteredRows.length /
      ITEMS_PER_PAGE
    )
  );

  const currentPage =
    Math.min(
      page,
      totalPages
    );

  const startIndex =
    (currentPage - 1) *
    ITEMS_PER_PAGE;

  const visibleRows =
    filteredRows.slice(
      startIndex,

      startIndex + ITEMS_PER_PAGE
    );

  // ==========================================================
  // BULK SELECTION
  // ==========================================================

  const existingKeySet = new Set(
    rows.map(
      (row) => row.item.entry_key
    )
  );

  const selectedKeySet = new Set(
    selectedKeys.filter(
      (key) => existingKeySet.has(key)
    )
  );

  const selectedCount =
    selectedKeySet.size;

  const visibleKeys =
    visibleRows.map(
      (row) => row.item.entry_key
    );

  const allVisibleSelected =
    visibleKeys.length > 0 &&
    visibleKeys.every(
      (key) => selectedKeySet.has(key)
    );

  const additionalVisibleCount =
    visibleKeys.filter(
      (key) => !selectedKeySet.has(key)
    ).length;

  function toggleSelection(
    entryKey: string
  ) {
    setSelectedKeys((current) => {
      const next = new Set(
        current.filter(
          (key) => existingKeySet.has(key)
        )
      );

      if (next.has(entryKey)) {
        next.delete(entryKey);
      } else if (next.size < 50) {
        next.add(entryKey);
      }

      return Array.from(next);
    });
  }

  function toggleVisibleSelection() {
    setSelectedKeys((current) => {
      const next = new Set(
        current.filter(
          (key) => existingKeySet.has(key)
        )
      );

      const allSelected =
        visibleKeys.every(
          (key) => next.has(key)
        );

      if (allSelected) {
        for (const key of visibleKeys) {
          next.delete(key);
        }
      } else {
        for (const key of visibleKeys) {
          next.add(key);
        }
      }

      if (next.size > 50) {
        return current;
      }

      return Array.from(next);
    });
  }

  // ==========================================================
  // 11. NATIVE CONFIRMATION DIALOG
  // ==========================================================

  useEffect(() => {
    const dialog =
      dialogRef.current;

    if (!dialog) {
      return;
    }

    if (
      pendingAction &&
      !dialog.open
    ) {
      dialog.showModal();
    }

    if (
      !pendingAction &&
      dialog.open
    ) {
      dialog.close();
    }
  }, [pendingAction]);

  function openAction(
    kind: SingleActionKind,

    row: ContentTableRow
  ) {
    setDialogError(null);

    setNotification(null);

    setPublicationConfirmed(false);

    setDeletionConfirmation("");

    setPendingAction({
      kind,

      item: row.item,

      title: row.title,
    });
  }

  function openBulkAction() {
    if (
      selectedCount === 0 ||
      isPending
    ) {
      return;
    }

    setDialogError(null);

    setNotification(null);

    setPublicationConfirmed(false);

    setDeletionConfirmation("");

    setPendingAction({
      kind: "bulk-delete",

      entryKeys:
        Array.from(selectedKeySet),

      title:
        `${selectedCount} selected content item(s)`,
    });
  }

  function closeAction() {
    if (!isPending) {
      setPendingAction(null);

      setDialogError(null);
    }
  }

  // ==========================================================
  // 12. EXECUTE SERVER ACTION
  // ==========================================================

  function executeAction() {
    if (
      !pendingAction ||
      isPending
    ) {
      return;
    }

    const action =
      pendingAction;

    if (
      action.kind === "publish" &&
      !publicationConfirmed
    ) {
      return;
    }

    const permanentDeletion =
      action.kind === "permanent-delete" ||
      action.kind === "bulk-delete";

    if (
      permanentDeletion &&
      deletionConfirmation !== "DELETE"
    ) {
      return;
    }

    setDialogError(null);

    startTransition(async () => {
      try {
        const result = await (async () => {
          if (
            action.kind === "bulk-delete"
          ) {
            return permanentlyDeleteEntriesAction(
              {
                collection,

                entry_keys:
                  action.entryKeys,
              },

              true
            );
          }

          const identifier: PortfolioContentIdentifier = {
            collection:
              action.item.collection,

            entry_key:
              action.item.entry_key,
          };

          return action.kind === "publish"
            ? await publishEntryAction(
                identifier,
                publicationConfirmed
              )
            : action.kind === "unpublish"
              ? await unpublishEntryAction(
                  identifier,
                  true
                )
              : action.kind === "delete"
                ? await deleteDraftAction(
                    identifier,
                    true
                  )
                : action.kind === "permanent-delete"
                  ? await permanentlyDeleteEntryAction(
                      identifier,
                      true
                    )
                  : await restoreDraftAction(
                      identifier
                    );
        })();

        if (!result.success) {
          setDialogError(
            result.error
          );

          return;
        }

        setNotification({
          type: "success",

          message:
            result.message ??
            "Operation completed successfully.",
        });

        setPendingAction(null);

        if (permanentDeletion) {
          setSelectedKeys([]);
        }

        router.refresh();
      } catch {
        setDialogError(
          "The operation could not be completed. Please try again."
        );
      }
    });
  }

  // ==========================================================
  // 13. RESET FILTERS
  // ==========================================================

  function resetFilters() {
    setSearch("");

    setStatusFilter("all");

    setSortOption("updated-desc");

    setPage(1);
    setSelectedKeys([]);
  }

  const actionConfiguration =
    pendingAction
      ? getActionConfiguration(
          pendingAction
        )
      : null;

  // ==========================================================
  // 14. COLLECTION TABLE UI
  // ==========================================================

  return (
    <section
      className="
        overflow-hidden
        rounded-3xl

        border border-[#304238]
        bg-[#1D3328]
      "
    >

      {/* ======================================================
          01. COLLECTION HEADER
      ====================================================== */}

      <div
        className="
          flex flex-wrap items-center
          justify-between gap-4

          border-b border-[#304238]

          p-5 sm:p-6
        "
      >
        <div className="flex items-center gap-3">
          <div
            className="
              grid size-11
              place-items-center

              rounded-xl
              bg-[#B7F34A]/10

              text-[#B7F34A]
            "
          >
            <Layers
              size={22}
              strokeWidth={1.7}
              aria-hidden="true"
            />
          </div>

          <div>
            <h2
              className="
                text-lg font-bold
                text-[#F4F5EF]
              "
            >
              Manage Content
            </h2>

            <p
              className="
                mt-1 text-xs
                text-[#A6ADA7]
              "
            >
              {items.length} content items
            </p>
          </div>
        </div>

        <Link
          href={createHref}

          prefetch={false}

          className="
            inline-flex items-center gap-2

            rounded-xl
            bg-[#B7F34A]

            px-4 py-3

            text-sm font-semibold
            text-[#101C17]

            transition-colors
            hover:bg-[#A5DF35]

            focus-visible:outline-2
            focus-visible:outline-offset-2
            focus-visible:outline-[#B7F34A]
          "
        >
          <Plus
            size={17}
            aria-hidden="true"
          />

          {createLabel}
        </Link>
      </div>

      {/* ======================================================
          02. SUCCESS NOTIFICATION
      ====================================================== */}

      {notification && (
        <div
          role="status"

          className="
            mx-5 mt-5
            flex items-start gap-3

            rounded-xl
            border border-[#B7F34A]/25
            bg-[#B7F34A]/10

            p-4 text-sm
            text-[#B7F34A]

            sm:mx-6
          "
        >
          <CircleCheck
            size={19}
            className="shrink-0"
            aria-hidden="true"
          />

          <p className="flex-1">
            {notification.message}
          </p>

          <button
            type="button"

            aria-label="Dismiss notification"

            onClick={() =>
              setNotification(null)
            }
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* ======================================================
          03. SEARCH AND FILTER CONTROLS
      ====================================================== */}

      <div
        className="
          grid gap-4
          border-b border-[#304238]

          p-5 sm:p-6

          lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)]
        "
      >

        {/* Search Input */}

        <div>
          <label
            htmlFor={`${dialogTitleId}-search`}

            className="
              mb-2 block text-xs
              font-medium text-[#A6ADA7]
            "
          >
            Search Content
          </label>

          <div className="relative">
            <Search
              size={18}

              aria-hidden="true"

              className="
                pointer-events-none
                absolute left-4 top-1/2
                -translate-y-1/2

                text-[#A6ADA7]
              "
            />

            <input
              id={`${dialogTitleId}-search`}

              type="search"

              value={search}

              placeholder="Search by title or keyword..."

              onChange={(event) => {
                setSearch(
                  event.target.value
                );

                setPage(1);
                setSelectedKeys([]);
              }}

              className="
                w-full min-w-0

                rounded-xl
                border border-[#415849]
                bg-[#101C17]

                py-3 pl-11 pr-4

                text-sm text-[#F4F5EF]

                placeholder:text-[#788A7D]

                outline-none
                focus:border-[#B7F34A]
              "
            />
          </div>
        </div>

        {/* Publication Status */}

        <div>
          <label
            htmlFor={`${dialogTitleId}-status`}

            className="
              mb-2 block text-xs
              font-medium text-[#A6ADA7]
            "
          >
            Publication Status
          </label>

          <select
            id={`${dialogTitleId}-status`}

            value={statusFilter}

            onChange={(event) => {
              setStatusFilter(
                event.target.value as StatusFilter
              );

              setPage(1);
              setSelectedKeys([]);
            }}

            className={SELECT_CLASS}
          >
            <option value="all">
              All Statuses
            </option>

            <option value="draft">
              Private Drafts
            </option>

            <option value="published">
              Published
            </option>

            <option value="unpublished-changes">
              Unpublished Changes
            </option>

            <option value="published-only">
              Published Without Draft
            </option>
          </select>
        </div>

        {/* Sorting */}

        <div>
          <label
            htmlFor={`${dialogTitleId}-sort`}

            className="
              mb-2 block text-xs
              font-medium text-[#A6ADA7]
            "
          >
            Sort By
          </label>

          <select
            id={`${dialogTitleId}-sort`}

            value={sortOption}

            onChange={(event) => {
              setSortOption(
                event.target.value as SortOption
              );

              setPage(1);
              setSelectedKeys([]);
            }}

            className={SELECT_CLASS}
          >
            <option value="updated-desc">
              Recently Updated
            </option>

            <option value="updated-asc">
              Oldest Updated
            </option>

            <option value="title-asc">
              Title: A–Z
            </option>

            <option value="title-desc">
              Title: Z–A
            </option>

            <option value="display-order">
              Display Order
            </option>
          </select>
        </div>
      </div>

      {/* ======================================================
          04. RESULTS INFORMATION
      ====================================================== */}

      <div
        className="
          flex flex-wrap
          items-center justify-between
          gap-3 px-5 py-4

          text-xs text-[#A6ADA7]

          sm:px-6
        "
      >
        <p aria-live="polite">
          {filteredRows.length} matching items
        </p>

        {(
          search ||
          statusFilter !== "all" ||
          sortOption !== "updated-desc"
        ) && (
          <button
            type="button"

            onClick={resetFilters}

            className="
              inline-flex items-center
              gap-1.5 font-medium
              text-[#B7F34A]
              hover:underline
            "
          >
            <RotateCcw size={13} />

            Reset Filters
          </button>
        )}
      </div>

      {/* ======================================================
          BULK MANAGEMENT TOOLBAR
      ====================================================== */}

      {visibleRows.length > 0 && (
        <div
          className="
            flex flex-wrap items-center
            justify-between gap-4

            border-y border-[#304238]
            bg-[#101C17]/40

            px-5 py-4 sm:px-6
          "
        >

          {/* Select Current Page */}

          <label
            className="
              inline-flex cursor-pointer
              items-center gap-2

              text-xs font-medium
              text-[#F4F5EF]
            "
          >
            <input
              type="checkbox"

              checked={allVisibleSelected}

              disabled={
                isPending ||
                (
                  !allVisibleSelected &&
                  selectedCount +
                    additionalVisibleCount > 50
                )
              }

              onChange={
                toggleVisibleSelection
              }

              className="
                size-4 rounded

                accent-[#B7F34A]

                disabled:opacity-40
              "
            />

            Select page
          </label>

          {/* Selection Information */}

          <div
            className="
              flex flex-wrap items-center
              gap-3
            "
          >
            <span
              aria-live="polite"

              className="
                text-xs font-medium
                text-[#A6ADA7]
              "
            >
              {selectedCount} selected
              across pages

              {" / 50"}
            </span>

            {selectedCount > 0 && (
              <>
                <button
                  type="button"

                  disabled={isPending}

                  onClick={() =>
                    setSelectedKeys([])
                  }

                  className="
                    text-xs font-medium
                    text-[#A6ADA7]

                    hover:text-[#F4F5EF]
                  "
                >
                  Clear Selection
                </button>

                <button
                  type="button"

                  disabled={isPending}

                  onClick={openBulkAction}

                  className={`
                    ${ACTION_BUTTON_CLASS}

                    border-[#F28B82]/30
                    bg-[#F28B82]/10
                    text-[#F28B82]

                    hover:bg-[#F28B82]/20
                  `}
                >
                  <Trash2 size={15} />

                  Delete Selected
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* ======================================================
          05. EMPTY STATE
      ====================================================== */}

      {visibleRows.length === 0 ? (
        <div
          className="
            flex flex-col items-center
            px-6 py-16 text-center
          "
        >
          <div
            className="
              grid size-20
              place-items-center

              rounded-3xl
              border border-[#415849]

              bg-[#101C17]
              text-[#A6ADA7]
            "
          >
            <FolderOpen
              size={34}
              strokeWidth={1.4}
              aria-hidden="true"
            />
          </div>

          <h3
            className="
              mt-6 text-xl font-bold
              text-[#F4F5EF]
            "
          >
            {
              items.length === 0
                ? "No content available yet"
                : "No matching content"
            }
          </h3>

          <p
            className="
              mt-3 max-w-sm
              text-sm leading-relaxed
              text-[#A6ADA7]
            "
          >
            {
              items.length === 0
                ? "Create your first content item to begin managing this collection."
                : "Try another search term or reset your filters."
            }
          </p>

          {items.length === 0 ? (
            <Link
              href={createHref}

              prefetch={false}

              className="
                mt-6 inline-flex
                items-center gap-2

                rounded-xl
                bg-[#B7F34A]

                px-5 py-3
                text-sm font-semibold
                text-[#101C17]

                hover:bg-[#A5DF35]
              "
            >
              <Plus size={17} />

              {createLabel}
            </Link>
          ) : (
            <button
              type="button"

              onClick={resetFilters}

              className="
                mt-6 rounded-xl
                border border-[#415849]

                px-5 py-3
                text-sm font-medium
                text-[#B7F34A]

                hover:border-[#B7F34A]
              "
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <>

          {/* ==================================================
              06. DESKTOP COLUMN HEADINGS
          ================================================== */}

          <div
            aria-hidden="true"

            className="
              hidden gap-5

              border-y border-[#304238]
              bg-[#101C17]/50

              px-6 py-4

              text-xs font-medium
              text-[#A6ADA7]

              xl:grid
              xl:grid-cols-[minmax(0,1.25fr)_minmax(0,0.8fr)_minmax(0,0.65fr)_minmax(0,1.4fr)]
            "
          >
            <span>Content</span>

            <span>Status</span>

            <span>Last Updated</span>

            <span>Actions</span>
          </div>

          {/* ==================================================
              07. RESPONSIVE CONTENT ROWS
          ================================================== */}

          <ul className="divide-y divide-[#304238]">
            {visibleRows.map((row) => {
              const { item } = row;

              const editHref =
                `/admin/${collection}/edit/${encodeURIComponent(
                  item.entry_key
                )}`;

              const canPublish =
                row.status === "draft" ||
                row.status === "unpublished-changes";

              const canUnpublish =
                Boolean(
                  item.draft &&
                  item.published
                );

              return (
                <li
                  key={item.entry_key}

                  className="
                    flex flex-col gap-4
                    p-5

                    transition-colors
                    duration-200

                    hover:bg-[#263E31]

                    sm:p-6

                    xl:grid
                    xl:items-center
                    xl:gap-5

                    xl:grid-cols-[minmax(0,1.25fr)_minmax(0,0.8fr)_minmax(0,0.65fr)_minmax(0,1.4fr)]
                  "
                >

                  {/* Content Information */}

                  <div className="flex min-w-0 items-start gap-3">

                    <input
                      type="checkbox"

                      aria-label={`Select ${row.title}`}

                      checked={
                        selectedKeySet.has(
                          item.entry_key
                        )
                      }

                      disabled={
                        isPending ||
                        (
                          selectedCount >= 50 &&
                          !selectedKeySet.has(
                            item.entry_key
                          )
                        )
                      }

                      onChange={() =>
                        toggleSelection(
                          item.entry_key
                        )
                      }

                      className="
                        mt-3 size-4 shrink-0

                        accent-[#B7F34A]

                        disabled:opacity-40
                      "
                    />

                    <div
                      className="
                        grid size-11 shrink-0
                        place-items-center

                        rounded-xl
                        border border-[#415849]

                        bg-[#101C17]
                        text-[#B7F34A]
                      "
                    >
                      <FilePenLine
                        size={20}
                        strokeWidth={1.6}
                        aria-hidden="true"
                      />
                    </div>

                    <div className="min-w-0">
                      {item.draft ? (
                        <Link
                          href={editHref}

                          prefetch={false}

                          className="
                            break-words
                            text-sm font-semibold
                            text-[#F4F5EF]

                            hover:text-[#B7F34A]
                          "
                        >
                          {row.title}
                        </Link>
                      ) : (
                        <p
                          className="
                            break-words
                            text-sm font-semibold
                            text-[#F4F5EF]
                          "
                        >
                          {row.title}
                        </p>
                      )}

                      {row.subtitle && (
                        <p
                          className="
                            mt-1 break-words
                            text-xs text-[#A6ADA7]
                          "
                        >
                          {row.subtitle}
                        </p>
                      )}

                      <p
                        className="
                          mt-2 break-all
                          font-mono text-[10px]
                          text-[#84958A]
                        "
                      >
                        {item.entry_key}
                      </p>
                    </div>
                  </div>

                  {/* Publication Status */}

                  <ContentStatus item={item} />

                  {/* Last Updated */}

                  <div
                    className="
                      text-xs
                      text-[#A6ADA7]
                    "
                  >
                    <span className="mr-2 xl:hidden">
                      Updated:
                    </span>

                    {formatDate(
                      row.updatedAt
                    )}

                    <p className="mt-1 text-[10px]">
                      Order: {row.sortOrder}
                    </p>
                  </div>

                  {/* Content Actions */}

                  <div
                    className="
                      flex flex-wrap
                      items-center gap-2
                    "
                  >

                    {/* Edit Draft */}

                    {item.draft && (
                      <Link
                        href={editHref}

                        prefetch={false}

                        className={`
                          ${ACTION_BUTTON_CLASS}

                          border-[#415849]
                          bg-[#101C17]
                          text-[#F4F5EF]

                          hover:border-[#B7F34A]/40
                          hover:text-[#B7F34A]
                        `}
                      >
                        <FilePenLine size={14} />

                        Edit
                      </Link>
                    )}

                    {/* Publish Content */}

                    {canPublish && (
                      <button
                        type="button"

                        disabled={isPending}

                        onClick={() =>
                          openAction(
                            "publish",
                            row
                          )
                        }

                        className={`
                          ${ACTION_BUTTON_CLASS}

                          border-[#B7F34A]/25
                          bg-[#B7F34A]/10
                          text-[#B7F34A]

                          hover:bg-[#B7F34A]
                          hover:text-[#101C17]
                        `}
                      >
                        <Globe size={14} />

                        Publish
                      </button>
                    )}

                    {/* Restore Draft */}

                    {!item.draft &&
                      item.published && (
                        <button
                          type="button"

                          disabled={isPending}

                          onClick={() =>
                            openAction(
                              "restore",
                              row
                            )
                          }

                          className={`
                            ${ACTION_BUTTON_CLASS}

                            border-[#AACAF5]/25
                            bg-[#AACAF5]/10
                            text-[#AACAF5]
                          `}
                        >
                          <RotateCcw size={14} />

                          Restore Draft
                        </button>
                      )}

                    {/* Public Project Page */}

                    {collection === "projects" &&
                      item.published && (
                        <Link
                          href={`/projects/${item.entry_key}`}

                          target="_blank"

                          rel="noopener noreferrer"

                          className={`
                            ${ACTION_BUTTON_CLASS}

                            border-[#415849]
                            text-[#A6ADA7]

                            hover:text-[#F4F5EF]
                          `}
                        >
                          <Eye size={14} />

                          View

                          <ArrowUpRight size={12} />
                        </Link>
                      )}

                    {/* Unpublish Current Version */}

                    {canUnpublish && (
                      <button
                        type="button"

                        disabled={isPending}

                        onClick={() =>
                          openAction(
                            "unpublish",
                            row
                          )
                        }

                        className={`
                          ${ACTION_BUTTON_CLASS}

                          border-[#F5C66B]/20
                          text-[#F5C66B]

                          hover:bg-[#F5C66B]/10
                        `}
                      >
                        <EyeOff size={14} />

                        Unpublish
                      </button>
                    )}

                    {/* Delete Private Draft */}

                    {item.draft && (
                      <button
                        type="button"

                        disabled={isPending}

                        onClick={() =>
                          openAction(
                            "delete",
                            row
                          )
                        }

                        className={`
                          ${ACTION_BUTTON_CLASS}

                          border-[#F28B82]/20
                          text-[#F28B82]

                          hover:bg-[#F28B82]/10
                        `}
                      >
                        <Trash2 size={14} />

                        Delete Draft
                      </button>
                    )}

                    {/* Permanently Delete Content */}

                    <button
                      type="button"

                      disabled={isPending}

                      onClick={() =>
                        openAction(
                          "permanent-delete",
                          row
                        )
                      }

                      className={`
                        ${ACTION_BUTTON_CLASS}

                        border-[#F28B82]/30
                        bg-[#F28B82]/5
                        text-[#F28B82]

                        hover:bg-[#F28B82]/15
                      `}
                    >
                      <Trash2 size={14} />

                      Delete Permanently
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* ==================================================
              08. PAGINATION FOOTER
          ================================================== */}

          <div
            className="
              flex flex-wrap items-center
              justify-between

              gap-4 border-t
              border-[#304238]

              px-5 py-5 sm:px-6
            "
          >
            <p
              className="
                text-xs
                text-[#A6ADA7]
              "
            >
              Showing {startIndex + 1}–

              {Math.min(
                startIndex + ITEMS_PER_PAGE,
                filteredRows.length
              )}

              {" of "}

              {filteredRows.length} items
            </p>

            <div
              className="
                flex items-center gap-3
              "
            >
              <button
                type="button"

                aria-label="Previous page"

                disabled={
                  currentPage <= 1
                }

                onClick={() =>
                  setPage(
                    currentPage - 1
                  )
                }

                className="
                  grid size-9
                  place-items-center

                  rounded-lg
                  border border-[#415849]

                  text-[#F4F5EF]

                  hover:border-[#B7F34A]

                  disabled:cursor-not-allowed
                  disabled:opacity-30
                "
              >
                <ChevronLeft size={18} />
              </button>

              <span
                className="
                  text-xs font-medium
                  tabular-nums
                  text-[#F4F5EF]
                "
              >
                {currentPage} / {totalPages}
              </span>

              <button
                type="button"

                aria-label="Next page"

                disabled={
                  currentPage >= totalPages
                }

                onClick={() =>
                  setPage(
                    currentPage + 1
                  )
                }

                className="
                  grid size-9
                  place-items-center

                  rounded-lg
                  border border-[#415849]

                  text-[#F4F5EF]

                  hover:border-[#B7F34A]

                  disabled:cursor-not-allowed
                  disabled:opacity-30
                "
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </>
      )}

      {/* ======================================================
          09. ACTION CONFIRMATION DIALOG
      ====================================================== */}

      <dialog
        ref={dialogRef}

        aria-labelledby={dialogTitleId}

        aria-describedby={dialogDescriptionId}

        onCancel={(event) => {
          event.preventDefault();

          closeAction();
        }}

        className="
          fixed inset-0 m-auto

          max-h-[90vh]
          w-[92vw] max-w-lg

          overflow-y-auto

          rounded-3xl
          border border-[#415849]

          bg-[#1D3328]

          p-0 text-[#F4F5EF]

          shadow-[0_30px_100px_#00000080]

          backdrop:bg-[#060E09]/80
          backdrop:backdrop-blur-sm
        "
      >
        {pendingAction &&
          actionConfiguration && (
            <div className="p-6 sm:p-8">

              {/* Dialog Icon */}

              <div
                className={`
                  grid size-14
                  place-items-center

                  rounded-2xl border

                  ${
                    actionConfiguration.destructive
                      ? "border-[#F28B82]/25 bg-[#F28B82]/10 text-[#F28B82]"
                      : "border-[#B7F34A]/25 bg-[#B7F34A]/10 text-[#B7F34A]"
                  }
                `}
              >
                <actionConfiguration.icon
                  size={28}
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
              </div>

              {/* Dialog Heading */}

              <h2
                id={dialogTitleId}

                className="
                  mt-5 text-2xl font-bold
                  tracking-tight
                  text-[#F4F5EF]
                "
              >
                {actionConfiguration.title}
              </h2>

              <p
                id={dialogDescriptionId}

                className="
                  mt-3 text-sm
                  leading-relaxed
                  text-[#A6ADA7]
                "
              >
                {actionConfiguration.description}
              </p>

              {/* Selected Content */}

              <div
                className="
                  mt-5 rounded-xl
                  border border-[#304238]
                  bg-[#101C17]

                  p-4
                "
              >
                <p
                  className="
                    break-words
                    text-sm font-semibold
                    text-[#F4F5EF]
                  "
                >
                  {pendingAction.title}
                </p>

                {pendingAction.kind === "bulk-delete" ? (
                  <ul
                    className="
                      mt-3 max-h-40
                      space-y-2 overflow-y-auto

                      text-xs text-[#A6ADA7]
                    "
                  >
                    {pendingAction.entryKeys.map(
                      (key) => (
                        <li
                          key={key}

                          className="
                            break-all
                            rounded-lg

                            border border-[#304238]

                            px-3 py-2

                            font-mono
                          "
                        >
                          {key}
                        </li>
                      )
                    )}
                  </ul>
                ) : (
                  <p
                    className="
                      mt-2 break-all
                      font-mono text-xs
                      text-[#A6ADA7]
                    "
                  >
                    {pendingAction.item.entry_key}
                  </p>
                )}
              </div>

              {/* Publication Approval */}

              {pendingAction.kind === "publish" && (
                <label
                  className="
                    mt-5 flex cursor-pointer
                    items-start gap-3

                    rounded-xl
                    border border-[#B7F34A]/20
                    bg-[#B7F34A]/5

                    p-4
                  "
                >
                  <input
                    type="checkbox"

                    checked={
                      publicationConfirmed
                    }

                    disabled={isPending}

                    onChange={(event) =>
                      setPublicationConfirmed(
                        event.target.checked
                      )
                    }

                    className="
                      mt-1 size-4 shrink-0
                      accent-[#B7F34A]
                    "
                  />

                  <span
                    className="
                      text-xs leading-relaxed
                      text-[#D0DAD2]
                    "
                  >
                    I have reviewed the saved draft
                    and confirm that its information
                    and associated files are safe for
                    public access.
                  </span>
                </label>
              )}

              {/* Permanent Deletion Confirmation */}

              {(
                pendingAction.kind === "permanent-delete" ||
                pendingAction.kind === "bulk-delete"
              ) && (
                <div
                  className="
                    mt-5 rounded-xl

                    border border-[#F28B82]/25
                    bg-[#F28B82]/5

                    p-4
                  "
                >
                  <label
                    className="
                      block text-sm
                      font-medium text-[#F28B82]
                    "
                  >
                    Type DELETE to confirm

                    <input
                      type="text"

                      autoComplete="off"

                      placeholder="DELETE"

                      value={deletionConfirmation}

                      disabled={isPending}

                      onChange={(event) =>
                        setDeletionConfirmation(
                          event.target.value
                        )
                      }

                      className="
                        mt-3 w-full

                        rounded-lg

                        border border-[#F28B82]/25

                        bg-[#101C17]

                        px-4 py-3

                        font-mono text-sm
                        text-[#F4F5EF]

                        outline-none

                        focus:border-[#F28B82]
                      "
                    />
                  </label>

                  <p
                    className="
                      mt-3 text-xs
                      leading-relaxed

                      text-[#A6ADA7]
                    "
                  >
                    Both publication versions will be
                    permanently removed. Stored media
                    must be managed separately.
                  </p>
                </div>
              )}

              {/* Action Error */}

              {dialogError && (
                <div
                  role="alert"

                  className="
                    mt-5 flex items-start gap-2

                    rounded-xl
                    border border-[#F28B82]/25
                    bg-[#F28B82]/10

                    p-4 text-xs
                    leading-relaxed
                    text-[#F28B82]
                  "
                >
                  <CircleAlert
                    size={17}
                    className="shrink-0"
                  />

                  {dialogError}
                </div>
              )}

              {/* Dialog Buttons */}

              <div
                className="
                  mt-7 flex flex-wrap
                  justify-end gap-3
                "
              >
                <button
                  type="button"

                  disabled={isPending}

                  onClick={closeAction}

                  className="
                    rounded-xl
                    border border-[#415849]

                    px-5 py-3

                    text-sm font-medium
                    text-[#F4F5EF]

                    hover:bg-[#263E31]

                    disabled:opacity-50
                  "
                >
                  Cancel
                </button>

                <button
                  type="button"

                  onClick={executeAction}

                  disabled={
                    isPending ||
                    (
                      pendingAction.kind === "publish" &&
                      !publicationConfirmed
                    ) ||
                    (
                      (
                        pendingAction.kind === "permanent-delete" ||
                        pendingAction.kind === "bulk-delete"
                      ) &&
                      deletionConfirmation !== "DELETE"
                    )
                  }

                  className={`
                    inline-flex items-center
                    justify-center gap-2

                    rounded-xl
                    px-5 py-3

                    text-sm font-semibold

                    transition-colors
                    duration-200

                    disabled:cursor-not-allowed
                    disabled:opacity-40

                    ${
                      actionConfiguration.destructive
                        ? "bg-[#F28B82] text-[#381714] hover:bg-[#E57970]"
                        : "bg-[#B7F34A] text-[#101C17] hover:bg-[#A5DF35]"
                    }
                  `}
                >
                  {isPending ? (
                    <>
                      <LoaderCircle
                        size={17}

                        className="
                          animate-spin
                          motion-reduce:animate-none
                        "
                      />

                      Processing...
                    </>
                  ) : (
                    actionConfiguration.buttonLabel
                  )}
                </button>
              </div>
            </div>
          )}
      </dialog>
    </section>
  );
}