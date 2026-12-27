import "server-only";

import { requireAdmin } from "@/lib/auth";

import {
  createClient,
} from "@/lib/supabase/server";

import {
  validateEditorDraft,
  validateContentIdentifier,
  validateCollectionData,
} from "./validation";

import type {
  OperationResult,
  PortfolioContentRow,
} from "./types";

// ============================================================
// 01. DATABASE CONFIGURATION
// ============================================================

const TABLE_NAME = "portfolio_content";

const CONTENT_COLUMNS =
  "id,collection,entry_key,state,data,sort_order,created_at,updated_at,published_at";

// ============================================================
// 02. AUTHORIZED DATABASE CLIENT
// ============================================================

// Every mutation independently verifies administrator
// access, even if called from a protected dashboard.

async function createMutationClient() {
  await requireAdmin();

  return createClient();
}

// ============================================================
// 03. OPERATION RESPONSE UTILITIES
// ============================================================

function operationError(
  message: string,
  code: string
) {
  return {
    success: false as const,

    error: message,

    code,
  };
}

function operationSuccess<T>(
  data: T,
  message: string
): OperationResult<T> {
  return {
    success: true,

    data,

    message,
  };
}

// ============================================================
// PUBLICATION PRIVACY UTILITIES
// ============================================================

function isRestrictedStorageReference(
  value: string
): boolean {

  let normalized = value.trim();

  // Detect URL-encoded storage references.

  for (let attempt = 0; attempt < 2; attempt++) {
    try {

      const decoded = decodeURIComponent(
        normalized
      );

      if (decoded === normalized) {
        break;
      }

      normalized = decoded;

    } catch {
      break;
    }
  }

  normalized = normalized.toLowerCase();

  return (
    normalized === "portfolio-private" ||

    normalized.includes(
      "portfolio-private/"
    ) ||

    normalized.includes(
      "storage/v1/object/sign/"
    ) ||

    normalized.includes(
      "storage/v1/render/image/sign/"
    ) ||

    normalized.includes(
      "storage/v1/object/authenticated/"
    ) ||

    normalized.includes(
      "storage/v1/render/image/authenticated/"
    )
  );
}

// ============================================================
// INSPECT NESTED PUBLICATION DATA
// ============================================================

function findRestrictedMediaReference(
  value: unknown
): string | null {

  const pending: {
    value: unknown;
    field: string;
  }[] = [
    {
      value,
      field: "data",
    },
  ];

  while (pending.length > 0) {

    const current = pending.pop();

    if (!current) {
      continue;
    }

    if (typeof current.value === "string") {

      if (
        isRestrictedStorageReference(
          current.value
        )
      ) {
        return current.field;
      }

      continue;
    }

    if (Array.isArray(current.value)) {

      current.value.forEach(
        (item, index) => {

          pending.push({
            value: item,
            field: `${current.field}[${index}]`,
          });

        }
      );

      continue;
    }

    if (
      current.value !== null &&
      typeof current.value === "object"
    ) {

      Object.entries(current.value).forEach(
        ([key, item]) => {

          pending.push({
            value: item,
            field: `${current.field}.${key}`,
          });

        }
      );

    }
  }

  return null;
}

// ============================================================
// 04. SAVE OR UPDATE A PRIVATE DRAFT
// ============================================================

// Creates a new draft when the entry does not exist.
//
// Updates the existing draft when the collection,
// entry key and publication state already exist.
//
// The published version is never modified here.

export async function savePortfolioDraft(
  input: unknown
): Promise<OperationResult<PortfolioContentRow>> {
  const supabase = await createMutationClient();

  // Validate incoming content.

  const validation = validateEditorDraft(input);

  if (!validation.success) {
    return validation;
  }

  const {
    collection,
    entry_key,
    data,
    sort_order,
  } = validation.data;

  // Project slugs must match their database entry keys.

  if (
    collection === "projects" &&
    data.slug !== entry_key
  ) {
    return operationError(
      "The project slug must match the entry key.",
      "PROJECT_SLUG_MISMATCH"
    );
  }

  // Preserve the existing display order if the editor
  // does not explicitly provide a new order.

  let resolvedSortOrder = sort_order;

  if (resolvedSortOrder === undefined) {
    const {
      data: existingRecord,
      error: existingError,
    } = await supabase
      .from(TABLE_NAME)
      .select("sort_order")
      .eq("collection", collection)
      .eq("entry_key", entry_key)
      .eq("state", "draft")
      .maybeSingle();

    if (existingError) {
      return operationError(
        "Unable to retrieve the existing draft.",
        "DRAFT_LOOKUP_FAILED"
      );
    }

    resolvedSortOrder =
      existingRecord?.sort_order ?? 0;
  }

  // Insert or update only the private draft version.

  const {
    data: savedRecord,
    error,
  } = await supabase
    .from(TABLE_NAME)
    .upsert(
      {
        collection,

        entry_key,

        state: "draft",

        data,

        sort_order: resolvedSortOrder,

        published_at: null,
      },
      {
        onConflict:
          "collection,entry_key,state",

        ignoreDuplicates: false,
      }
    )
    .select(CONTENT_COLUMNS)
    .single();

  if (error || !savedRecord) {
    return operationError(
      "The draft could not be saved. Please try again.",
      "DRAFT_SAVE_FAILED"
    );
  }

  return operationSuccess(
    savedRecord as PortfolioContentRow,

    "Draft saved successfully."
  );
}

// ============================================================
// 05. CREATE A NEW PRIVATE DRAFT
// ============================================================

// Unlike savePortfolioDraft(), this operation
// refuses to overwrite an existing content item.

export async function createPortfolioDraft(
  input: unknown
): Promise<OperationResult<PortfolioContentRow>> {
  const supabase = await createMutationClient();

  const validation = validateEditorDraft(input);

  if (!validation.success) {
    return validation;
  }

  const {
    collection,
    entry_key,
    data,
    sort_order,
  } = validation.data;

  if (
    collection === "projects" &&
    data.slug !== entry_key
  ) {
    return operationError(
      "The project slug must match the entry key.",
      "PROJECT_SLUG_MISMATCH"
    );
  }

  // Check both publication states so that creating
  // a new item does not reuse an existing identity.

  const {
    data: existingRecords,
    error: lookupError,
  } = await supabase
    .from(TABLE_NAME)
    .select("id")
    .eq("collection", collection)
    .eq("entry_key", entry_key)
    .limit(1);

  if (lookupError) {
    return operationError(
      "Unable to check whether this content already exists.",
      "CONTENT_LOOKUP_FAILED"
    );
  }

  if (existingRecords && existingRecords.length > 0) {
    return operationError(
      "A content item with this entry key already exists.",
      "DUPLICATE_ENTRY"
    );
  }

  const {
    data: createdRecord,
    error,
  } = await supabase
    .from(TABLE_NAME)
    .insert({
      collection,

      entry_key,

      state: "draft",

      data,

      sort_order: sort_order ?? 0,

      published_at: null,
    })
    .select(CONTENT_COLUMNS)
    .single();

  if (error) {
    if (error.code === "23505") {
      return operationError(
        "A draft with this entry key already exists.",
        "DUPLICATE_ENTRY"
      );
    }

    return operationError(
      "The content item could not be created.",
      "CONTENT_CREATION_FAILED"
    );
  }

  if (!createdRecord) {
    return operationError(
      "The new draft could not be retrieved.",
      "CONTENT_CREATION_FAILED"
    );
  }

  return operationSuccess(
    createdRecord as PortfolioContentRow,

    "New content draft created successfully."
  );
}

// ============================================================
// 06. PUBLISH A CONTENT ITEM
// ============================================================

// Calls the database publication function.
//
// The approved draft is copied to the published
// version while the private draft remains editable.

export async function publishPortfolioEntry(
  input: unknown
): Promise<OperationResult<string>> {
  const supabase = await createMutationClient();

  const validation =
    validateContentIdentifier(input);

  if (!validation.success) {
    return validation;
  }

  const {
    collection,
    entry_key,
  } = validation.data;

  // Verify that an editable draft exists.

  const {
    data: draft,
    error: draftError,
  } = await supabase
    .from(TABLE_NAME)
    .select(CONTENT_COLUMNS)
    .eq("collection", collection)
    .eq("entry_key", entry_key)
    .eq("state", "draft")
    .maybeSingle();

  if (draftError) {
    return operationError(
      "Unable to retrieve the draft for publication.",
      "DRAFT_LOOKUP_FAILED"
    );
  }

  if (!draft) {
    return operationError(
      "Create and save a draft before publishing.",
      "DRAFT_NOT_FOUND"
    );
  }

  // Validate the stored content again before publishing.

  const contentValidation =
    validateCollectionData(
      collection,
      draft.data
    );

  if (!contentValidation.success) {
    return operationError(
      `The draft is not ready for publication: ${contentValidation.error}`,
      "PUBLICATION_VALIDATION_FAILED"
    );
  }

  if (
    collection === "projects" &&
    contentValidation.data.slug !== entry_key
  ) {
    return operationError(
      "The project slug must match the entry key.",
      "PROJECT_SLUG_MISMATCH"
    );
  }

  // Inspect the original stored draft because the
  // database RPC publishes the stored JSON content.

  const restrictedField =
    findRestrictedMediaReference(
      draft.data
    );

  if (restrictedField) {

    return operationError(
      `Publication blocked: ${restrictedField} contains a private or temporary storage reference. Use an approved public asset or remove the reference before publishing.`,

      "PRIVATE_MEDIA_PUBLICATION_BLOCKED"
    );
  }

  // The existing Supabase RPC copies the saved draft
  // into its corresponding published record.

  const {
    data: publishedId,
    error,
  } = await supabase.rpc(
    "publish_portfolio_entry",
    {
      p_collection: collection,

      p_entry_key: entry_key,
    }
  );

  if (
    error ||
    typeof publishedId !== "string"
  ) {
    return operationError(
      "The content could not be published.",
      "PUBLICATION_FAILED"
    );
  }

  return operationSuccess(
    publishedId,

    "Content published successfully."
  );
}

// ============================================================
// 07. UNPUBLISH A CONTENT ITEM
// ============================================================

// Removes the published version.
//
// The private draft remains available for editing
// and can be published again in the future.

export async function unpublishPortfolioEntry(
  input: unknown
): Promise<OperationResult<null>> {
  const supabase = await createMutationClient();

  const validation =
    validateContentIdentifier(input);

  if (!validation.success) {
    return validation;
  }

  const {
    collection,
    entry_key,
  } = validation.data;

  const { error } = await supabase.rpc(
    "unpublish_portfolio_entry",
    {
      p_collection: collection,

      p_entry_key: entry_key,
    }
  );

  if (error) {
    return operationError(
      "The content could not be unpublished.",
      "UNPUBLISH_FAILED"
    );
  }

  return operationSuccess(
    null,

    "Content is no longer published."
  );
}

// ============================================================
// 08. DELETE A PRIVATE DRAFT
// ============================================================

// Deletes only the private editable version.
//
// If a published version exists, it remains visible
// until explicitly unpublished.
//
// Media files are not automatically deleted.

export async function deletePortfolioDraft(
  input: unknown
): Promise<OperationResult<string>> {
  const supabase = await createMutationClient();

  const validation =
    validateContentIdentifier(input);

  if (!validation.success) {
    return validation;
  }

  const {
    collection,
    entry_key,
  } = validation.data;

  const {
    data: deletedRecord,
    error,
  } = await supabase
    .from(TABLE_NAME)
    .delete()
    .eq("collection", collection)
    .eq("entry_key", entry_key)
    .eq("state", "draft")
    .select("id")
    .maybeSingle();

  if (error) {
    return operationError(
      "The draft could not be deleted.",
      "DRAFT_DELETE_FAILED"
    );
  }

  if (!deletedRecord) {
    return operationError(
      "The requested draft does not exist.",
      "DRAFT_NOT_FOUND"
    );
  }

  return operationSuccess(
    deletedRecord.id as string,

    "Private draft deleted successfully."
  );
}

// ============================================================
// 09. RESTORE A DRAFT FROM PUBLISHED CONTENT
// ============================================================

// Useful when an editable draft has been deleted,
// but its published version still exists.
//
// This operation never overwrites an existing draft.

export async function restoreDraftFromPublished(
  input: unknown
): Promise<OperationResult<PortfolioContentRow>> {
  const supabase = await createMutationClient();

  const validation =
    validateContentIdentifier(input);

  if (!validation.success) {
    return validation;
  }

  const {
    collection,
    entry_key,
  } = validation.data;

  // Check whether a private draft already exists.

  const {
    data: existingDraft,
    error: existingError,
  } = await supabase
    .from(TABLE_NAME)
    .select("id")
    .eq("collection", collection)
    .eq("entry_key", entry_key)
    .eq("state", "draft")
    .maybeSingle();

  if (existingError) {
    return operationError(
      "Unable to check the existing draft.",
      "DRAFT_LOOKUP_FAILED"
    );
  }

  if (existingDraft) {
    return operationError(
      "A private draft already exists. No content was overwritten.",
      "DRAFT_ALREADY_EXISTS"
    );
  }

  // Retrieve the currently published version.

  const {
    data: publishedRecord,
    error: publishedError,
  } = await supabase
    .from(TABLE_NAME)
    .select(CONTENT_COLUMNS)
    .eq("collection", collection)
    .eq("entry_key", entry_key)
    .eq("state", "published")
    .maybeSingle();

  if (publishedError) {
    return operationError(
      "Unable to retrieve the published version.",
      "PUBLISHED_LOOKUP_FAILED"
    );
  }

  if (!publishedRecord) {
    return operationError(
      "No published version is available to restore.",
      "PUBLISHED_RECORD_NOT_FOUND"
    );
  }

  // Create a new private draft from published content.

  const {
    data: restoredRecord,
    error: restoreError,
  } = await supabase
    .from(TABLE_NAME)
    .insert({
      collection,

      entry_key,

      state: "draft",

      data: publishedRecord.data,

      sort_order: publishedRecord.sort_order,

      published_at: null,
    })
    .select(CONTENT_COLUMNS)
    .single();

  if (restoreError || !restoredRecord) {
    if (restoreError?.code === "23505") {
      return operationError(
        "A private draft already exists.",
        "DRAFT_ALREADY_EXISTS"
      );
    }

    return operationError(
      "The private draft could not be restored.",
      "DRAFT_RESTORE_FAILED"
    );
  }

  return operationSuccess(
    restoredRecord as PortfolioContentRow,

    "Editable draft restored from published content."
  );
}

// ============================================================
// 10. UPDATE CONTENT DISPLAY ORDER
// ============================================================

// Updates the private draft's position.
//
// The public display order changes only after
// the updated draft is published.

export async function updatePortfolioDraftOrder(
  input: unknown,

  sortOrder: number
): Promise<OperationResult<PortfolioContentRow>> {
  const supabase = await createMutationClient();

  const validation =
    validateContentIdentifier(input);

  if (!validation.success) {
    return validation;
  }

  if (
    !Number.isInteger(sortOrder) ||
    sortOrder < 0 ||
    sortOrder > 2147483647
  ) {
    return operationError(
      "Enter a valid non-negative display order.",
      "INVALID_SORT_ORDER"
    );
  }

  const {
    collection,
    entry_key,
  } = validation.data;

  const {
    data: updatedRecord,
    error,
  } = await supabase
    .from(TABLE_NAME)
    .update({
      sort_order: sortOrder,
    })
    .eq("collection", collection)
    .eq("entry_key", entry_key)
    .eq("state", "draft")
    .select(CONTENT_COLUMNS)
    .maybeSingle();

  if (error) {
    return operationError(
      "The content order could not be updated.",
      "SORT_UPDATE_FAILED"
    );
  }

  if (!updatedRecord) {
    return operationError(
      "The requested draft does not exist.",
      "DRAFT_NOT_FOUND"
    );
  }

  return operationSuccess(
    updatedRecord as PortfolioContentRow,

    "Draft display order updated successfully."
  );
}


// ============================================================
// 11. PERMANENT DELETION RESULT
// ============================================================

export interface PermanentDeletionResult {
  requestedItems: number;

  deletedItems: number;

  deletedDrafts: number;

  deletedPublished: number;

  deletedVersions: number;

  missingEntryKeys: string[];
}

// ============================================================
// 12. BULK PERMANENT CONTENT DELETION
// ============================================================

// Deletes all draft and published versions of the
// selected content items in one database operation.
//
// Media files are intentionally not deleted here,
// because multiple content items may reference
// the same stored file.

export async function permanentlyDeletePortfolioEntries(
  input: unknown,

  confirmed: boolean
): Promise<OperationResult<PermanentDeletionResult>> {
  const supabase =
    await createMutationClient();

  // Require explicit confirmation.

  if (confirmed !== true) {
    return operationError(
      "Confirm permanent deletion of the selected content.",
      "PERMANENT_DELETE_CONFIRMATION_REQUIRED"
    );
  }

  // Validate the incoming bulk request.

  if (
    !input ||
    typeof input !== "object" ||
    Array.isArray(input)
  ) {
    return operationError(
      "Invalid permanent deletion request.",
      "INVALID_DELETE_REQUEST"
    );
  }

  const request =
    input as Record<string, unknown>;

  if (
    !Array.isArray(request.entry_keys) ||
    request.entry_keys.length === 0
  ) {
    return operationError(
      "Select at least one content item.",
      "NO_CONTENT_SELECTED"
    );
  }

  // Bound the number of items per operation.

  if (request.entry_keys.length > 50) {
    return operationError(
      "A maximum of 50 content items can be deleted per operation.",
      "BULK_DELETE_LIMIT_EXCEEDED"
    );
  }

  // Validate collection and first entry key.

  const firstValidation =
    validateContentIdentifier({
      collection:
        request.collection,

      entry_key:
        request.entry_keys[0],
    });

  if (!firstValidation.success) {
    return firstValidation;
  }

  const collection =
    firstValidation.data.collection;

  const validatedEntryKeys =
    new Set<string>();

  // Validate every selected entry independently.

  for (const entryKey of request.entry_keys) {
    const validation =
      validateContentIdentifier({
        collection,

        entry_key: entryKey,
      });

    if (!validation.success) {
      return validation;
    }

    validatedEntryKeys.add(
      validation.data.entry_key
    );
  }

  const entryKeys =
    Array.from(
      validatedEntryKeys
    );

  // Permanently delete both publication states
  // through a single database statement.

  const {
    data,
    error,
  } = await supabase
    .from(TABLE_NAME)
    .delete()
    .eq(
      "collection",
      collection
    )
    .in(
      "entry_key",
      entryKeys
    )
    .in(
      "state",
      [
        "draft",
        "published",
      ]
    )
    .select(
      "entry_key,state"
    );

  if (error) {
    return operationError(
      "The selected content could not be permanently deleted.",
      "PERMANENT_DELETE_FAILED"
    );
  }

  const deletedRecords =
    (data ?? []) as {
      entry_key: string;

      state: "draft" | "published";
    }[];

  if (deletedRecords.length === 0) {
    return operationError(
      "None of the selected content items were found.",
      "CONTENT_NOT_FOUND"
    );
  }

  // Calculate actual deletion results.

  const deletedKeys = new Set(
    deletedRecords.map(
      (record) =>
        record.entry_key
    )
  );

  const deletedDrafts =
    deletedRecords.filter(
      (record) =>
        record.state === "draft"
    ).length;

  const deletedPublished =
    deletedRecords.filter(
      (record) =>
        record.state === "published"
    ).length;

  const missingEntryKeys =
    entryKeys.filter(
      (entryKey) =>
        !deletedKeys.has(entryKey)
    );

  const result: PermanentDeletionResult = {
    requestedItems:
      entryKeys.length,

    deletedItems:
      deletedKeys.size,

    deletedDrafts,

    deletedPublished,

    deletedVersions:
      deletedRecords.length,

    missingEntryKeys,
  };

  const message =
    missingEntryKeys.length === 0
      ? `${result.deletedItems} content item(s) permanently deleted.`
      : `${result.deletedItems} content item(s) deleted. ${missingEntryKeys.length} requested item(s) were not found.`;

  return operationSuccess(
    result,

    message
  );
}

// ============================================================
// 13. PERMANENTLY DELETE AN INDIVIDUAL CONTENT ITEM
// ============================================================

export async function permanentlyDeletePortfolioEntry(
  input: unknown,

  confirmed: boolean
): Promise<OperationResult<PermanentDeletionResult>> {
  const validation =
    validateContentIdentifier(
      input
    );

  if (!validation.success) {
    return validation;
  }

  return permanentlyDeletePortfolioEntries(
    {
      collection:
        validation.data.collection,

      entry_keys: [
        validation.data.entry_key,
      ],
    },

    confirmed
  );
}


// ============================================================
// END OF PORTFOLIO DATABASE MUTATIONS
// ============================================================