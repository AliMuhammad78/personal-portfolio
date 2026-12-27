"use server";

import { revalidatePath } from "next/cache";

import {
  DOCUMENT_CATEGORIES,
} from "./types";

import type {
  DocumentCategory,
  PortfolioCollection,
} from "./types";

import {
  validateContentIdentifier,
} from "./validation";

import {
  createPortfolioDraft,
  savePortfolioDraft,
  publishPortfolioEntry,
  unpublishPortfolioEntry,
  deletePortfolioDraft,
  restoreDraftFromPublished,
  updatePortfolioDraftOrder,

  permanentlyDeletePortfolioEntry,

  permanentlyDeletePortfolioEntries,
} from "./mutations";

import {
  uploadPortfolioMedia,
  publishPortfolioMedia,
  getPrivateMediaPreview,
  deletePrivateMedia,
  deletePublicMedia,
} from "./storage";

// ============================================================
// 01. SERVER ACTION ERROR RESPONSE
// ============================================================

function actionError(
  message: string,
  code: string
) {
  return {
    success: false as const,

    error: message,

    code,
  };
}

// ============================================================
// 02. ADMINISTRATIVE ROUTE CONFIGURATION
// ============================================================

const ADMIN_COLLECTION_ROUTES: Record<
  PortfolioCollection,
  string
> = {
  profile: "/admin/profile",

  projects: "/admin/projects",

  certifications: "/admin/certifications",

  playlists: "/admin/playlists",

  skills: "/admin/skills",

  education: "/admin/education",

  experience: "/admin/experience",

  documents: "/admin/documents",

  settings: "/admin/settings",
};

// ============================================================
// 03. REFRESH ADMINISTRATIVE PAGES
// ============================================================

// Refresh administrator statistics and the relevant
// management page after a successful operation.

function refreshAdminPages(
  collection?: PortfolioCollection
) {
  revalidatePath("/admin");

  if (collection) {
    revalidatePath(
      ADMIN_COLLECTION_ROUTES[collection]
    );
  }
}

// ============================================================
// 04. REFRESH PUBLIC PORTFOLIO PAGES
// ============================================================

// Only publication-related operations call this
// function.
//
// Saving private drafts does not directly invalidate
// the corresponding public page.

function refreshPublicPages(
  collection: PortfolioCollection,

  entryKey?: string
) {
  revalidatePath("/");

  switch (collection) {
    case "projects":
      revalidatePath("/projects");

      revalidatePath("/code");

      if (entryKey) {
        revalidatePath(
          `/projects/${entryKey}`
        );
      }

      break;

    case "certifications":
      revalidatePath("/certifications");

      break;

    case "playlists":
      revalidatePath("/learning");

      break;

    case "skills":
      revalidatePath("/skills");

      break;

    case "education":
      revalidatePath("/education");

      break;

    case "experience":
      revalidatePath("/experience");

      break;

    case "profile":
    case "settings":
    case "documents":
      revalidatePath("/", "layout");

      break;
  }
}

// ============================================================
// 05. CREATE CONTENT ACTION
// ============================================================

// Creates a new private content item.

export async function createDraftAction(
  input: unknown
) {
  const result =
    await createPortfolioDraft(input);

  if (result.success) {
    refreshAdminPages(
      result.data.collection
    );
  }

  return result;
}

// ============================================================
// 06. SAVE DRAFT ACTION
// ============================================================

// Updates the private version of an existing
// portfolio content item.

export async function saveDraftAction(
  input: unknown
) {
  const result =
    await savePortfolioDraft(input);

  if (result.success) {
    refreshAdminPages(
      result.data.collection
    );
  }

  return result;
}

// ============================================================
// 07. PUBLISH CONTENT ACTION
// ============================================================

// Requires explicit confirmation because the
// content will become publicly accessible.

export async function publishEntryAction(
  input: unknown,

  confirmed: boolean
) {
  if (confirmed !== true) {
    return actionError(
      "Please confirm that this content is ready for public access.",
      "PUBLICATION_CONFIRMATION_REQUIRED"
    );
  }

  const validation =
    validateContentIdentifier(input);

  if (!validation.success) {
    return validation;
  }

  const {
    collection,
    entry_key,
  } = validation.data;

  const result =
    await publishPortfolioEntry(
      validation.data
    );

  if (result.success) {
    refreshAdminPages(collection);

    refreshPublicPages(
      collection,
      entry_key
    );
  }

  return result;
}

// ============================================================
// 08. UNPUBLISH CONTENT ACTION
// ============================================================

// Removes the published version while preserving
// any existing private draft.

export async function unpublishEntryAction(
  input: unknown,

  confirmed: boolean
) {
  if (confirmed !== true) {
    return actionError(
      "Please confirm that you want to unpublish this content.",
      "UNPUBLISH_CONFIRMATION_REQUIRED"
    );
  }

  const validation =
    validateContentIdentifier(input);

  if (!validation.success) {
    return validation;
  }

  const {
    collection,
    entry_key,
  } = validation.data;

  const result =
    await unpublishPortfolioEntry(
      validation.data
    );

  if (result.success) {
    refreshAdminPages(collection);

    refreshPublicPages(
      collection,
      entry_key
    );
  }

  return result;
}

// ============================================================
// 09. DELETE PRIVATE DRAFT ACTION
// ============================================================

// Requires explicit confirmation.
//
// This operation does not delete a published version.

export async function deleteDraftAction(
  input: unknown,

  confirmed: boolean
) {
  if (confirmed !== true) {
    return actionError(
      "Please confirm deletion of the private draft.",
      "DELETE_CONFIRMATION_REQUIRED"
    );
  }

  const validation =
    validateContentIdentifier(input);

  if (!validation.success) {
    return validation;
  }

  const result =
    await deletePortfolioDraft(
      validation.data
    );

  if (result.success) {
    refreshAdminPages(
      validation.data.collection
    );
  }

  return result;
}

// ============================================================
// 10. RESTORE PRIVATE DRAFT ACTION
// ============================================================

// Recreates a deleted private draft from an existing
// published version without overwriting another draft.

export async function restoreDraftAction(
  input: unknown
) {
  const validation =
    validateContentIdentifier(input);

  if (!validation.success) {
    return validation;
  }

  const result =
    await restoreDraftFromPublished(
      validation.data
    );

  if (result.success) {
    refreshAdminPages(
      validation.data.collection
    );
  }

  return result;
}

// ============================================================
// 11. UPDATE DISPLAY ORDER ACTION
// ============================================================

export async function updateDraftOrderAction(
  input: unknown,

  sortOrder: number
) {
  const validation =
    validateContentIdentifier(input);

  if (!validation.success) {
    return validation;
  }

  const result =
    await updatePortfolioDraftOrder(
      validation.data,
      sortOrder
    );

  if (result.success) {
    refreshAdminPages(
      validation.data.collection
    );
  }

  return result;
}

// ============================================================
// 12. DOCUMENT CATEGORY VALIDATION
// ============================================================

function isDocumentCategory(
  value: unknown
): value is DocumentCategory {
  return (
    typeof value === "string" &&

    DOCUMENT_CATEGORIES.some(
      (category) => category === value
    )
  );
}

// ============================================================
// 13. UPLOAD PRIVATE MEDIA ACTION
// ============================================================

// Receives a file through FormData.
//
// Expected fields:
// file
// category

export async function uploadMediaAction(
  formData: FormData
) {
  if (!(formData instanceof FormData)) {
    return actionError(
      "Invalid upload request.",
      "INVALID_FORM_DATA"
    );
  }

  const file = formData.get("file");

  const category =
    formData.get("category");

  if (
    !(file instanceof File) ||
    file.size === 0
  ) {
    return actionError(
      "Please select a file to upload.",
      "FILE_REQUIRED"
    );
  }

  if (!isDocumentCategory(category)) {
    return actionError(
      "Please select a valid media category.",
      "INVALID_MEDIA_CATEGORY"
    );
  }

  const result =
    await uploadPortfolioMedia(
      file,
      category
    );

  if (result.success) {
    refreshAdminPages("documents");
  }

  return result;
}

// ============================================================
// 14. PRIVATE MEDIA PREVIEW ACTION
// ============================================================

// Generates a temporary signed URL.
//
// The signed URL is returned only to the authorized
// administrator making the request.

export async function previewPrivateMediaAction(
  path: string
) {
  return getPrivateMediaPreview(path);
}

// ============================================================
// 15. PUBLISH MEDIA ACTION
// ============================================================

// Creates an explicitly approved public copy.
//
// This action does not automatically publish a
// portfolio content record.

export async function publishMediaAction(
  privatePath: string,

  confirmed: boolean
) {
  if (confirmed !== true) {
    return actionError(
      "Confirm that this file contains no private information and is ready for public access.",
      "MEDIA_PUBLICATION_CONFIRMATION_REQUIRED"
    );
  }

  const result =
    await publishPortfolioMedia(
      privatePath,
      confirmed
    );

  if (result.success) {
    refreshAdminPages("documents");
  }

  return result;
}

// ============================================================
// 16. DELETE PRIVATE MEDIA ACTION
// ============================================================

export async function deletePrivateMediaAction(
  path: string,

  confirmed: boolean
) {
  if (confirmed !== true) {
    return actionError(
      "Please confirm deletion of this private file.",
      "MEDIA_DELETE_CONFIRMATION_REQUIRED"
    );
  }

  const result =
    await deletePrivateMedia(path);

  if (result.success) {
    refreshAdminPages("documents");
  }

  return result;
}

// ============================================================
// 17. DELETE PUBLIC MEDIA ACTION
// ============================================================

// Removing a public file may break existing links.
//
// The associated portfolio content should be updated
// before deleting a file that is currently in use.

export async function deletePublicMediaAction(
  path: string,

  confirmed: boolean
) {
  if (confirmed !== true) {
    return actionError(
      "Confirm that this public file is no longer needed.",
      "PUBLIC_MEDIA_DELETE_CONFIRMATION_REQUIRED"
    );
  }

  const result =
    await deletePublicMedia(
      path,
      confirmed
    );

  if (result.success) {
    refreshAdminPages("documents");

    refreshPublicPages("documents");
  }

  return result;
}


// ============================================================
// 18. PERMANENTLY DELETE INDIVIDUAL CONTENT
// ============================================================

// Removes both the private draft and the
// publicly published version.
//
// Associated storage files remain untouched.

export async function permanentlyDeleteEntryAction(
  input: unknown,

  confirmed: boolean
) {
  if (confirmed !== true) {
    return actionError(
      "Confirm permanent deletion of this content item.",
      "PERMANENT_DELETE_CONFIRMATION_REQUIRED"
    );
  }

  const validation =
    validateContentIdentifier(
      input
    );

  if (!validation.success) {
    return validation;
  }

  const {
    collection,
    entry_key,
  } = validation.data;

  const result =
    await permanentlyDeletePortfolioEntry(
      validation.data,

      confirmed
    );

  if (result.success) {
    // Refresh the management collection and dashboard.

    refreshAdminPages(
      collection
    );

    // Refresh the affected public pages.

    refreshPublicPages(
      collection,

      entry_key
    );

    // Invalidate the removed editing page.

    revalidatePath(
      `/admin/${collection}/edit/${entry_key}`
    );
  }

  return result;
}

// ============================================================
// 19. BULK PERMANENT CONTENT DELETION
// ============================================================

// Removes multiple logical content items from
// the same collection through one protected
// database deletion operation.

export async function permanentlyDeleteEntriesAction(
  input: unknown,

  confirmed: boolean
) {
  if (confirmed !== true) {
    return actionError(
      "Confirm permanent deletion of the selected content items.",
      "BULK_DELETE_CONFIRMATION_REQUIRED"
    );
  }

  if (
    !input ||
    typeof input !== "object" ||
    Array.isArray(input)
  ) {
    return actionError(
      "Invalid bulk deletion request.",
      "INVALID_BULK_DELETE_REQUEST"
    );
  }

  const request =
    input as Record<string, unknown>;

  if (
    !Array.isArray(request.entry_keys) ||
    request.entry_keys.length === 0
  ) {
    return actionError(
      "Select at least one content item.",
      "NO_CONTENT_SELECTED"
    );
  }

  // Establish the collection safely before
  // passing the request to the mutation layer.

  const validation =
    validateContentIdentifier({
      collection:
        request.collection,

      entry_key:
        request.entry_keys[0],
    });

  if (!validation.success) {
    return validation;
  }

  const collection =
    validation.data.collection;

  // The server mutation independently validates
  // every entry key and administrator authorization.

  const result =
    await permanentlyDeletePortfolioEntries(
      input,

      confirmed
    );

  if (result.success) {
    refreshAdminPages(
      collection
    );

    refreshPublicPages(
      collection
    );

    // Invalidate dynamic project detail pages.

    if (
      collection === "projects"
    ) {
      revalidatePath(
        "/projects/[slug]",
        "page"
      );
    }

    // Refresh dynamic administrative editing pages.

    revalidatePath(
      "/admin/[collection]/edit/[entryKey]",
      "page"
    );
  }

  return result;
}


// ============================================================
// END OF PORTFOLIO SERVER ACTIONS
// ============================================================