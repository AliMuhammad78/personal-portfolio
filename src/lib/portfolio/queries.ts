import "server-only";

import { connection } from "next/server";

import {
  createClient as createSupabaseClient,
} from "@supabase/supabase-js";

import {
  createClient as createSessionClient,
} from "@/lib/supabase/server";

import { requireAdmin } from "@/lib/auth";

import {
  collectionSchema,
  entryKeySchema,
} from "./validation";

import type {
  PortfolioCollection,
  PortfolioContentRow,
  PortfolioContentItem,
  PortfolioQueryOptions,
  PortfolioSortField,
  PaginatedPortfolioResult,
  CollectionStatistics,
  PortfolioStatistics,
} from "./types";

// ============================================================
// 01. DATABASE CONFIGURATION
// ============================================================

// Private administrative table.
const TABLE_NAME = "portfolio_content";

// Filtered, read-only public database view.
const PUBLIC_TABLE_NAME = "portfolio_public_content";

type QuerySource = "public" | "admin";

const DEFAULT_PAGE_SIZE = 25;

const MAX_PAGE_SIZE = 100;

const MAX_OFFSET = 1000000;

const CONTENT_COLUMNS =
  "id,collection,entry_key,state,data,sort_order,created_at,updated_at,published_at";

// ============================================================
// 02. DATABASE CLIENT TYPE
// ============================================================

type DatabaseClient = Awaited<
  ReturnType<typeof createSessionClient>
>;

// ============================================================
// 03. PUBLIC DATABASE CLIENT
// ============================================================

// Public visitors use only the publishable key.
//
// This client does not inherit an administrator's
// browser session or authentication cookies.

async function createPublicClient() {
  await connection();

  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL;

  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      "Supabase environment variables are missing."
    );
  }

  return createSupabaseClient(
    supabaseUrl,
    supabaseKey,
    {
      auth: {
        persistSession: false,

        autoRefreshToken: false,

        detectSessionInUrl: false,
      },

      global: {
        fetch: (input, init) =>
          fetch(input, {
            ...init,
            cache: "no-store",
          }),
      },
    }
  );
}

// ============================================================
// 04. PROTECTED ADMINISTRATOR CLIENT
// ============================================================

// Every administrative query independently verifies
// administrator authorization on the server.

async function createAdminClient() {
  await connection();

  await requireAdmin();

  return createSessionClient();
}

// ============================================================
// 05. QUERY OPTION NORMALIZATION
// ============================================================

const ALLOWED_SORT_FIELDS: PortfolioSortField[] = [
  "sort_order",
  "created_at",
  "updated_at",
  "entry_key",
  "published_at",
];

function normalizeQueryOptions(
  options: PortfolioQueryOptions
) {
  const requestedLimit =
    typeof options.limit === "number" &&
    Number.isFinite(options.limit)
      ? Math.trunc(options.limit)
      : DEFAULT_PAGE_SIZE;

  const requestedOffset =
    typeof options.offset === "number" &&
    Number.isFinite(options.offset)
      ? Math.trunc(options.offset)
      : 0;

  const limit = Math.max(
    1,
    Math.min(requestedLimit, MAX_PAGE_SIZE)
  );

  const offset = Math.max(
    0,
    Math.min(requestedOffset, MAX_OFFSET)
  );

  const sortBy =
    options.sortBy &&
    ALLOWED_SORT_FIELDS.includes(options.sortBy)
      ? options.sortBy
      : "sort_order";

  const ascending =
    options.sortDirection !== "desc";

  return {
    limit,

    offset,

    sortBy,

    ascending,
  };
}

// ============================================================
// 06. SEARCH UTILITIES
// ============================================================

// Converts ordinary search text into an entry-key
// search without introducing raw filter expressions.

function normalizeSearch(value: string) {
  return value
    .trim()
    .toLowerCase()
    .slice(0, 160)
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9_-]/g, "")
    .replace(/_/g, "\\_");
}

// ============================================================
// 07. INTERNAL PAGINATED QUERY
// ============================================================

// This utility is intentionally not exported.
//
// Public and administrative access must go through
// their respective authorized functions.

async function readContentList(
  supabase: DatabaseClient,
  source: QuerySource,
  options: PortfolioQueryOptions = {}
): Promise<PaginatedPortfolioResult> {
  const {
    limit,
    offset,
    sortBy,
    ascending,
  } = normalizeQueryOptions(options);

  const databaseSource =
    source === "public"
      ? PUBLIC_TABLE_NAME
      : TABLE_NAME;

  let query = supabase
    .from(databaseSource)
    .select(CONTENT_COLUMNS, {
      count: "exact",
    });

  // Collection filter

  if (options.collection) {
    query = query.eq(
      "collection",
      options.collection
    );
  }

  // Publication state filter

  if (options.state) {
    query = query.eq(
      "state",
      options.state
    );
  }

  // Entry-key search

  if (options.search?.trim()) {
    const search = normalizeSearch(
      options.search
    );

    if (!search) {
      return {
        items: [],
        total: 0,
        limit,
        offset,
        hasMore: false,
      };
    }

    query = query.ilike(
      "entry_key",
      `%${search}%`
    );
  }

  // Sorting and pagination

  const { data, error, count } = await query
    .order(sortBy, {
      ascending,
      nullsFirst: false,
    })
    .order("id", {
      ascending: true,
    })
    .range(
      offset,
      offset + limit - 1
    );

  if (error || count === null) {
    throw new Error(
      "Unable to retrieve portfolio content."
    );
  }

  const items =
    (data ?? []) as PortfolioContentRow[];

  return {
    items,

    total: count,

    limit,

    offset,

    hasMore:
      offset + items.length < count,
  };
}

// ============================================================
// 08. PUBLIC CONTENT LIST
// ============================================================

// Public queries always enforce the published state,
// regardless of the supplied query options.

export async function getPublishedContent(
  options: Omit<
    PortfolioQueryOptions,
    "state"
  > = {}
): Promise<PaginatedPortfolioResult> {
  const supabase = await createPublicClient();

  return readContentList(
    supabase,
    "public",
    {
      ...options,

      state: "published",
    }
  );
}

// ============================================================
// 09. PUBLIC CONTENT BY COLLECTION
// ============================================================

// Example:
// getPublishedCollection("projects")
// getPublishedCollection("certifications")

export async function getPublishedCollection(
  collection: PortfolioCollection,

  options: Omit<
    PortfolioQueryOptions,
    "collection" | "state"
  > = {}
): Promise<PaginatedPortfolioResult> {
  const validatedCollection =
    collectionSchema.parse(collection);

  return getPublishedContent({
    ...options,

    collection: validatedCollection,
  });
}

// ============================================================
// 10. ALL PUBLISHED ITEMS IN A COLLECTION
// ============================================================

// Retrieves large collections through pagination.
//
// Useful for complete public pages containing
// certifications, projects or learning resources.

export async function getAllPublishedCollection(
  collection: PortfolioCollection
): Promise<PortfolioContentRow[]> {
  const validatedCollection =
    collectionSchema.parse(collection);

  const supabase = await createPublicClient();

  const records: PortfolioContentRow[] = [];

  let offset = 0;

  while (true) {
    const result = await readContentList(
      supabase,
      "public",
      {
        collection: validatedCollection,

        state: "published",

        limit: MAX_PAGE_SIZE,

        offset,

        sortBy: "sort_order",

        sortDirection: "asc",
      }
    );

    records.push(...result.items);

    if (
      !result.hasMore ||
      result.items.length === 0
    ) {
      break;
    }

    offset += result.items.length;

    if (offset > MAX_OFFSET) {
      throw new Error(
        "Portfolio collection exceeds the supported query range."
      );
    }
  }

  return records;
}

// ============================================================
// 11. INDIVIDUAL PUBLISHED RECORD
// ============================================================

// Example:
// getPublishedEntry("projects", "roadvision-ai")

export async function getPublishedEntry(
  collection: PortfolioCollection,

  entryKey: string
): Promise<PortfolioContentRow | null> {
  const validatedCollection =
    collectionSchema.parse(collection);

  const validatedEntryKey =
    entryKeySchema.parse(entryKey);

  const supabase = await createPublicClient();

  const { data, error } = await supabase
    .from(PUBLIC_TABLE_NAME)
    .select(CONTENT_COLUMNS)
    .eq(
      "collection",
      validatedCollection
    )
    .eq(
      "entry_key",
      validatedEntryKey
    )
    .eq("state", "published")
    .maybeSingle();

  if (error) {
    throw new Error(
      "Unable to retrieve the published record."
    );
  }

  return data
    ? (data as PortfolioContentRow)
    : null;
}

// ============================================================
// 12. ADMINISTRATIVE CONTENT LIST
// ============================================================

// Only authorized administrators can access this
// function and retrieve private draft records.

export async function getAdminContent(
  options: PortfolioQueryOptions = {}
): Promise<PaginatedPortfolioResult> {
  const supabase = await createAdminClient();

  return readContentList(
    supabase,
    "admin",
    options
  );
}

// ============================================================
// 13. ADMINISTRATIVE COLLECTION
// ============================================================

export async function getAdminCollection(
  collection: PortfolioCollection,

  options: Omit<
    PortfolioQueryOptions,
    "collection"
  > = {}
): Promise<PaginatedPortfolioResult> {
  const validatedCollection =
    collectionSchema.parse(collection);

  return getAdminContent({
    ...options,

    collection: validatedCollection,
  });
}

// ============================================================
// 14. PRIVATE DRAFT RECORD
// ============================================================

export async function getAdminDraft(
  collection: PortfolioCollection,

  entryKey: string
): Promise<PortfolioContentRow | null> {
  const validatedCollection =
    collectionSchema.parse(collection);

  const validatedEntryKey =
    entryKeySchema.parse(entryKey);

  const supabase = await createAdminClient();

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select(CONTENT_COLUMNS)
    .eq(
      "collection",
      validatedCollection
    )
    .eq(
      "entry_key",
      validatedEntryKey
    )
    .eq("state", "draft")
    .maybeSingle();

  if (error) {
    throw new Error(
      "Unable to retrieve the draft record."
    );
  }

  return data
    ? (data as PortfolioContentRow)
    : null;
}

// ============================================================
// 15. COMPLETE ADMINISTRATIVE CONTENT ITEM
// ============================================================

// Returns both the editable draft and the currently
// published version of the same content item.

export async function getAdminContentItem(
  collection: PortfolioCollection,

  entryKey: string
): Promise<PortfolioContentItem | null> {
  const validatedCollection =
    collectionSchema.parse(collection);

  const validatedEntryKey =
    entryKeySchema.parse(entryKey);

  const supabase = await createAdminClient();

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select(CONTENT_COLUMNS)
    .eq(
      "collection",
      validatedCollection
    )
    .eq(
      "entry_key",
      validatedEntryKey
    );

  if (error) {
    throw new Error(
      "Unable to retrieve the content versions."
    );
  }

  const records =
    (data ?? []) as PortfolioContentRow[];

  if (records.length === 0) {
    return null;
  }

  return {
    collection: validatedCollection,

    entry_key: validatedEntryKey,

    draft:
      records.find(
        (record) =>
          record.state === "draft"
      ) ?? null,

    published:
      records.find(
        (record) =>
          record.state === "published"
      ) ?? null,
  };
}

// ============================================================
// 16. STATISTICS RECORD TYPE
// ============================================================

// Dashboard statistics do not require full JSON
// payloads, so only essential metadata is retrieved.

type StatisticsRecord = Pick<
  PortfolioContentRow,
  "collection" | "entry_key" | "state"
>;

// ============================================================
// 17. CONTENT STATISTICS UTILITY
// ============================================================

function calculateStatistics(
  records: StatisticsRecord[]
) {
  const uniqueItems = new Set<string>();

  const publishedItems = new Set<string>();

  const draftItems = new Set<string>();

  for (const record of records) {
    const key = JSON.stringify([
      record.collection,
      record.entry_key,
    ]);

    uniqueItems.add(key);

    if (record.state === "published") {
      publishedItems.add(key);
    }

    if (record.state === "draft") {
      draftItems.add(key);
    }
  }

  let unpublished = 0;

  for (const key of draftItems) {
    if (!publishedItems.has(key)) {
      unpublished += 1;
    }
  }

  return {
    total: uniqueItems.size,

    drafts: draftItems.size,

    published: publishedItems.size,

    unpublished,
  };
}

// ============================================================
// 18. ADMINISTRATIVE PORTFOLIO STATISTICS
// ============================================================

export async function getAdminStatistics():
  Promise<PortfolioStatistics> {
  const supabase = await createAdminClient();

  const records: StatisticsRecord[] = [];

  const pageSize = 100;

  let offset = 0;

  while (true) {
    const { data, error } = await supabase
      .from(TABLE_NAME)
      .select(
        "collection,entry_key,state"
      )
      .order("id", {
        ascending: true,
      })
      .range(
        offset,
        offset + pageSize - 1
      );

    if (error) {
      throw new Error(
        "Unable to retrieve portfolio statistics."
      );
    }

    if (!data || data.length === 0) {
      break;
    }

    records.push(
      ...(data as StatisticsRecord[])
    );

    offset += data.length;
  }

  const totalStatistics =
    calculateStatistics(records);

  const collections: PortfolioCollection[] = [
    "profile",
    "projects",
    "certifications",
    "playlists",
    "skills",
    "education",
    "experience",
    "documents",
    "settings",
  ];

  const collectionStatistics:
    CollectionStatistics[] =
      collections.map((collection) => ({
        collection,

        ...calculateStatistics(
          records.filter(
            (record) =>
              record.collection === collection
          )
        ),
      }));

  return {
    ...totalStatistics,

    collections: collectionStatistics,
  };
}

// ============================================================
// 19. RECENT CONTENT UPDATES
// ============================================================

export type RecentContentUpdate = Pick<
  PortfolioContentRow,
  | "id"
  | "collection"
  | "entry_key"
  | "state"
  | "updated_at"
  | "published_at"
>;

export async function getRecentAdminUpdates(
  limit = 10
): Promise<RecentContentUpdate[]> {
  const supabase = await createAdminClient();

  const safeLimit = Number.isFinite(limit)
    ? Math.max(
        1,
        Math.min(
          Math.trunc(limit),
          50
        )
      )
    : 10;

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select(
      "id,collection,entry_key,state,updated_at,published_at"
    )
    .order("updated_at", {
      ascending: false,
    })
    .order("id", {
      ascending: true,
    })
    .limit(safeLimit);

  if (error) {
    throw new Error(
      "Unable to retrieve recent content updates."
    );
  }

  return (
    data ?? []
  ) as RecentContentUpdate[];
}

// ============================================================
// END OF PORTFOLIO DATABASE QUERIES
// ============================================================