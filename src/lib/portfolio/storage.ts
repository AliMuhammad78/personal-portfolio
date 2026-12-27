import "server-only";

import { randomUUID } from "node:crypto";

import { requireAdmin } from "@/lib/auth";

import {
  createClient,
} from "@/lib/supabase/server";

import {
  DOCUMENT_CATEGORIES,
  PORTFOLIO_STORAGE,
} from "./types";

import type {
  DocumentCategory,
  MediaUploadResult,
  OperationResult,
  PortfolioStorageBucket,
} from "./types";

// ============================================================
// 01. STORAGE CONFIGURATION
// ============================================================

const PRIVATE_BUCKET =
  PORTFOLIO_STORAGE.private;

const PUBLIC_BUCKET =
  PORTFOLIO_STORAGE.public;

// Maximum size for standard file uploads: 5 MiB.

const MAX_FILE_SIZE =
  5 * 1024 * 1024;

// Private preview links expire after 5 minutes.

const PREVIEW_EXPIRATION_SECONDS = 300;

// ============================================================
// 02. SUPPORTED FILE FORMATS
// ============================================================

const SUPPORTED_FILE_TYPES = {
  jpg: "image/jpeg",

  png: "image/png",

  webp: "image/webp",

  pdf: "application/pdf",

  mp4: "video/mp4",
} as const;

type SupportedExtension =
  keyof typeof SUPPORTED_FILE_TYPES;

// ============================================================
// 03. CATEGORY-BASED FILE RESTRICTIONS
// ============================================================

const CATEGORY_EXTENSIONS: Record<
  DocumentCategory,
  readonly SupportedExtension[]
> = {
  resume: [
    "pdf",
  ],

  transcript: [
    "pdf",
  ],

  certificate: [
    "jpg",
    "png",
    "webp",
    "pdf",
  ],

  "profile-image": [
    "jpg",
    "png",
    "webp",
  ],

  "project-image": [
    "jpg",
    "png",
    "webp",
  ],

  "project-video": [
    "mp4",
  ],

  other: [
    "jpg",
    "png",
    "webp",
    "pdf",
  ],
};

// ============================================================
// 04. VALIDATED FILE TYPE
// ============================================================

interface ValidatedFile {
  extension: SupportedExtension;

  mimeType: string;

  size: number;
}

// ============================================================
// 05. PRIVATE PREVIEW TYPE
// ============================================================

interface PrivateMediaPreview {
  url: string;

  expiresIn: number;
}

// ============================================================
// 06. AUTHORIZED STORAGE CLIENT
// ============================================================

async function createStorageClient() {
  await requireAdmin();

  return createClient();
}

// ============================================================
// 07. RESPONSE UTILITIES
// ============================================================

function storageError(
  message: string,
  code: string
) {
  return {
    success: false as const,

    error: message,

    code,
  };
}

function storageSuccess<T>(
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
// 08. DOCUMENT CATEGORY VALIDATION
// ============================================================

function isDocumentCategory(
  category: unknown
): category is DocumentCategory {
  return (
    typeof category === "string" &&
    DOCUMENT_CATEGORIES.some(
      (item) => item === category
    )
  );
}

// ============================================================
// 09. FILE EXTENSION UTILITIES
// ============================================================

function getFileExtension(
  fileName: string
): SupportedExtension | null {
  if (!fileName.includes(".")) {
    return null;
  }

  const originalExtension = fileName
    .split(".")
    .pop()
    ?.toLowerCase();

  const extension =
    originalExtension === "jpeg"
      ? "jpg"
      : originalExtension;

  if (
    extension &&
    Object.prototype.hasOwnProperty.call(
      SUPPORTED_FILE_TYPES,
      extension
    )
  ) {
    return extension as SupportedExtension;
  }

  return null;
}

// ============================================================
// 10. FILE SIGNATURE UTILITIES
// ============================================================

// File extensions and MIME types alone are not enough.
//
// These checks inspect the initial file bytes to
// verify that the file resembles its claimed format.

function matchesBytes(
  bytes: Uint8Array,
  expected: number[],
  offset = 0
): boolean {
  return expected.every(
    (value, index) =>
      bytes[offset + index] === value
  );
}

async function hasValidFileSignature(
  file: Blob,
  extension: SupportedExtension
): Promise<boolean> {
  const buffer = await file
    .slice(0, 16)
    .arrayBuffer();

  const bytes = new Uint8Array(buffer);

  switch (extension) {
    case "jpg":
      return matchesBytes(
        bytes,
        [0xff, 0xd8, 0xff]
      );

    case "png":
      return matchesBytes(
        bytes,
        [
          0x89,
          0x50,
          0x4e,
          0x47,
          0x0d,
          0x0a,
          0x1a,
          0x0a,
        ]
      );

    case "webp":
      return (
        matchesBytes(
          bytes,
          [0x52, 0x49, 0x46, 0x46]
        ) &&
        matchesBytes(
          bytes,
          [0x57, 0x45, 0x42, 0x50],
          8
        )
      );

    case "pdf":
      return matchesBytes(
        bytes,
        [
          0x25,
          0x50,
          0x44,
          0x46,
          0x2d,
        ]
      );

    case "mp4":
      return matchesBytes(
        bytes,
        [0x66, 0x74, 0x79, 0x70],
        4
      );

    default:
      return false;
  }
}

// ============================================================
// 11. COMPLETE FILE UPLOAD VALIDATION
// ============================================================

async function validateUploadFile(
  file: File,
  category: DocumentCategory
): Promise<OperationResult<ValidatedFile>> {
  if (
    !(file instanceof Blob) ||
    typeof file.name !== "string" ||
    file.size === 0
  ) {
    return storageError(
      "Please select a valid file.",
      "FILE_REQUIRED"
    );
  }

  if (!isDocumentCategory(category)) {
    return storageError(
      "Invalid document category.",
      "INVALID_CATEGORY"
    );
  }

  if (file.size > MAX_FILE_SIZE) {
    return storageError(
      "The maximum supported file size is 5 MiB.",
      "FILE_TOO_LARGE"
    );
  }

  const extension =
    getFileExtension(file.name);

  if (!extension) {
    return storageError(
      "This file format is not supported.",
      "UNSUPPORTED_FILE_FORMAT"
    );
  }

  const allowedExtensions =
    CATEGORY_EXTENSIONS[category];

  if (
    !allowedExtensions.includes(extension)
  ) {
    return storageError(
      "This file format is not allowed for the selected category.",
      "INVALID_CATEGORY_FILE_TYPE"
    );
  }

  const expectedMimeType =
    SUPPORTED_FILE_TYPES[extension];

  // Some clients do not provide a MIME type.
  // In that case the file signature is still checked.

  if (
    file.type &&
    file.type !== "application/octet-stream" &&
    file.type !== expectedMimeType
  ) {
    return storageError(
      "The file type does not match its extension.",
      "MIME_TYPE_MISMATCH"
    );
  }

  const validSignature =
    await hasValidFileSignature(
      file,
      extension
    );

  if (!validSignature) {
    return storageError(
      "The uploaded file does not match its claimed format.",
      "INVALID_FILE_SIGNATURE"
    );
  }

  return storageSuccess(
    {
      extension,

      mimeType: expectedMimeType,

      size: file.size,
    },

    "File validation successful."
  );
}

// ============================================================
// 12. SECURE STORAGE PATH GENERATION
// ============================================================

// Generated file names avoid collisions and do not
// expose the original local filename.
//
// Example:
// project-image/xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx.webp

function generateStoragePath(
  category: DocumentCategory,

  extension: SupportedExtension
) {
  const fileName =
    `${randomUUID()}.${extension}`;

  return {
    fileName,

    path: `${category}/${fileName}`,
  };
}

// ============================================================
// 13. STORAGE PATH VALIDATION
// ============================================================

function parseStoragePath(path: string) {
  if (typeof path !== "string") {
    return null;
  }

  const standardPathPattern =
    /^([a-z-]+)\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.(jpg|png|webp|pdf|mp4)$/;

  const match =
    path.match(standardPathPattern);

  if (!match) {
    return null;
  }

  const category = match[1];

  const extension =
    match[3] as SupportedExtension;

  if (!isDocumentCategory(category)) {
    return null;
  }

  if (
    !CATEGORY_EXTENSIONS[category]
      .includes(extension)
  ) {
    return null;
  }

  return {
    category,

    extension,

    mimeType:
      SUPPORTED_FILE_TYPES[extension],
  };
}

// ============================================================
// 14. UPLOAD PRIVATE MEDIA
// ============================================================

// Every newly uploaded file goes to private storage.
//
// It is never automatically made publicly available.

export async function uploadPortfolioMedia(
  file: File,

  category: DocumentCategory
): Promise<OperationResult<MediaUploadResult>> {
  const supabase =
    await createStorageClient();

  const validation =
    await validateUploadFile(
      file,
      category
    );

  if (!validation.success) {
    return validation;
  }

  const {
    extension,
    mimeType,
    size,
  } = validation.data;

  const {
    path,
    fileName,
  } = generateStoragePath(
    category,
    extension
  );

  const { data, error } = await supabase
    .storage
    .from(PRIVATE_BUCKET)
    .upload(
      path,
      file,
      {
        contentType: mimeType,

        cacheControl: "60",

        upsert: false,
      }
    );

  if (error || !data) {
    return storageError(
      "The file could not be uploaded.",
      "PRIVATE_UPLOAD_FAILED"
    );
  }

  return storageSuccess(
    {
      bucket: PRIVATE_BUCKET,

      path,

      fileName,

      mimeType,

      size,

      publicUrl: null,
    },

    "File uploaded to private storage successfully."
  );
}

// ============================================================
// 15. GENERATE PRIVATE MEDIA PREVIEW
// ============================================================

// Returns a temporary signed URL.
//
// These URLs should never be saved in published
// portfolio content.

export async function getPrivateMediaPreview(
  path: string
): Promise<OperationResult<PrivateMediaPreview>> {
  const supabase =
    await createStorageClient();

  if (!parseStoragePath(path)) {
    return storageError(
      "Invalid media storage path.",
      "INVALID_STORAGE_PATH"
    );
  }

  const { data, error } = await supabase
    .storage
    .from(PRIVATE_BUCKET)
    .createSignedUrl(
      path,
      PREVIEW_EXPIRATION_SECONDS
    );

  if (error || !data?.signedUrl) {
    return storageError(
      "Unable to generate the private media preview.",
      "PREVIEW_GENERATION_FAILED"
    );
  }

  return storageSuccess(
    {
      url: data.signedUrl,

      expiresIn:
        PREVIEW_EXPIRATION_SECONDS,
    },

    "Private preview generated successfully."
  );
}

// ============================================================
// 16. PUBLISH APPROVED MEDIA
// ============================================================

// Creates a separate public copy of an approved
// private file.
//
// The original private file remains unchanged.

export async function publishPortfolioMedia(
  privatePath: string,

  confirmPublicAccess: boolean
): Promise<OperationResult<MediaUploadResult>> {
  const supabase =
    await createStorageClient();

  if (confirmPublicAccess !== true) {
    return storageError(
      "Confirm that this file is safe for public access.",
      "PUBLICATION_CONFIRMATION_REQUIRED"
    );
  }

  const parsedPath =
    parseStoragePath(privatePath);

  if (!parsedPath) {
    return storageError(
      "Invalid private media path.",
      "INVALID_STORAGE_PATH"
    );
  }

  const {
    category,
    extension,
    mimeType,
  } = parsedPath;

  // Read the private file.

  const {
    data: privateFile,
    error: downloadError,
  } = await supabase
    .storage
    .from(PRIVATE_BUCKET)
    .download(privatePath);

  if (downloadError || !privateFile) {
    return storageError(
      "The private file could not be retrieved.",
      "PRIVATE_FILE_DOWNLOAD_FAILED"
    );
  }

  // Check the file again before public publication.

  const validSignature =
    await hasValidFileSignature(
      privateFile,
      extension
    );

  if (
    privateFile.size === 0 ||
    privateFile.size > MAX_FILE_SIZE ||
    !validSignature
  ) {
    return storageError(
      "The file failed public media validation.",
      "PUBLIC_MEDIA_VALIDATION_FAILED"
    );
  }

  // Generate a new unique public path.
  //
  // This prevents overwriting existing public files
  // and helps avoid stale cached media.

  const {
    path: publicPath,
    fileName,
  } = generateStoragePath(
    category,
    extension
  );

  const {
    data: uploadedFile,
    error: uploadError,
  } = await supabase
    .storage
    .from(PUBLIC_BUCKET)
    .upload(
      publicPath,
      privateFile,
      {
        contentType: mimeType,

        cacheControl: "300",

        upsert: false,
      }
    );

  if (uploadError || !uploadedFile) {
    return storageError(
      "The approved file could not be published.",
      "PUBLIC_MEDIA_UPLOAD_FAILED"
    );
  }

  const { data: publicUrlData } =
    supabase.storage
      .from(PUBLIC_BUCKET)
      .getPublicUrl(publicPath);

  return storageSuccess(
    {
      bucket: PUBLIC_BUCKET,

      path: publicPath,

      fileName,

      mimeType,

      size: privateFile.size,

      publicUrl:
        publicUrlData.publicUrl,
    },

    "Media published successfully."
  );
}

// ============================================================
// 17. REMOVE STORAGE FILE
// ============================================================

// Internal utility restricted to our two known buckets.

async function removeStorageFile(
  bucket: PortfolioStorageBucket,

  path: string
): Promise<OperationResult<null>> {
  const supabase =
    await createStorageClient();

  if (
    bucket !== PRIVATE_BUCKET &&
    bucket !== PUBLIC_BUCKET
  ) {
    return storageError(
      "Invalid storage bucket.",
      "INVALID_BUCKET"
    );
  }

  if (!parseStoragePath(path)) {
    return storageError(
      "Invalid media storage path.",
      "INVALID_STORAGE_PATH"
    );
  }

  const { error } = await supabase
    .storage
    .from(bucket)
    .remove([path]);

  if (error) {
    return storageError(
      "The selected file could not be removed.",
      "MEDIA_DELETE_FAILED"
    );
  }

  return storageSuccess(
    null,

    "Media removal request completed successfully."
  );
}

// ============================================================
// 18. DELETE PRIVATE MEDIA
// ============================================================

// Deleting private media does not affect a separately
// published copy of the same file.

export async function deletePrivateMedia(
  path: string
): Promise<OperationResult<null>> {
  return removeStorageFile(
    PRIVATE_BUCKET,
    path
  );
}

// ============================================================
// 19. DELETE PUBLIC MEDIA
// ============================================================

// Explicit confirmation is required because removing
// public media may break existing portfolio links.

export async function deletePublicMedia(
  path: string,

  confirmed: boolean
): Promise<OperationResult<null>> {
  await requireAdmin();

  if (confirmed !== true) {
    return storageError(
      "Confirm removal of the public file.",
      "DELETE_CONFIRMATION_REQUIRED"
    );
  }

  return removeStorageFile(
    PUBLIC_BUCKET,
    path
  );
}

// ============================================================
// 20. FILE SIZE FORMATTING UTILITY
// ============================================================

export function formatFileSize(
  bytes: number
): string {
  if (
    !Number.isFinite(bytes) ||
    bytes <= 0
  ) {
    return "0 B";
  }

  const units = [
    "B",
    "KB",
    "MB",
    "GB",
  ];

  const index = Math.min(
    units.length - 1,

    Math.max(
      0,

      Math.floor(
        Math.log(bytes) /
        Math.log(1024)
      )
    )
  );

  const value =
    bytes / Math.pow(1024, index);

  return `${value.toFixed(
    index === 0 ? 0 : 2
  )} ${units[index]}`;
}

// ============================================================
// END OF PORTFOLIO STORAGE MODULE
// ============================================================