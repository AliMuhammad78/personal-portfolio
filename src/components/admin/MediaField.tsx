"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import {
  UploadCloud,
  Image as ImageIcon,
  FileText,
  Video,
  Link2,
  Eye,
  EyeOff,
  Copy,
  X,
  ArrowUpRight,
  CircleCheck,
  CircleAlert,
  ChevronDown,
} from "lucide-react";

import MediaUploader from "./MediaUploader";

import {
  mediaReferenceSchema,
} from "@/lib/portfolio/validation";

import type {
  DocumentCategory,
  MediaUploadResult,
} from "@/lib/portfolio/types";

// ============================================================
// 01. COMPONENT PROPERTIES
// ============================================================

interface MediaFieldProps {
  label: string;

  category: DocumentCategory;

  value?: string | null;

  description?: string;

  placeholder?: string;

  required?: boolean;

  readOnly?: boolean;

  onChange: (
    value: string | null
  ) => void;
}

// ============================================================
// 02. PREVIEW TYPES
// ============================================================

type PreviewKind =
  | "image"
  | "video"
  | "document"
  | "link";

// ============================================================
// 03. SHARED BUTTON STYLE
// ============================================================

const SECONDARY_BUTTON = `
  inline-flex items-center justify-center
  gap-2

  rounded-lg
  border border-[#415849]

  px-3 py-2

  text-xs font-medium
  text-[#A6ADA7]

  transition-colors duration-200

  hover:border-[#B7F34A]/40
  hover:text-[#B7F34A]

  disabled:opacity-40
  disabled:cursor-not-allowed

  focus-visible:outline-2
  focus-visible:outline-[#B7F34A]
`;

// ============================================================
// 04. PRIVATE STORAGE REFERENCE DETECTION
// ============================================================

// Private and temporary signed Supabase URLs
// must not be stored in public content records.

function isPrivateStorageReference(
  value: string
): boolean {
  try {
    const url =
      new URL(value);

    const pathname =
      decodeURIComponent(
        url.pathname
      ).toLowerCase();

    return (
      pathname.includes(
        "/storage/v1/object/sign/"
      ) ||

      pathname.includes(
        "/storage/v1/object/authenticated/"
      ) ||

      pathname.includes(
        "/storage/v1/render/image/sign/"
      ) ||

      pathname.includes(
        "/storage/v1/render/image/authenticated/"
      ) ||

      pathname.includes(
        "/portfolio-private/"
      )
    );
  } catch {
    return false;
  }
}

// ============================================================
// 05. MEDIA REFERENCE VALIDATION
// ============================================================

function validateMediaReference(
  value: string
): string | null {
  if (!value.trim()) {
    return null;
  }

  const validation =
    mediaReferenceSchema.safeParse(
      value
    );

  if (!validation.success) {
    return "Enter a valid HTTP/HTTPS URL or local public asset path.";
  }

  if (
    isPrivateStorageReference(value)
  ) {
    return "Private or temporary signed storage URLs cannot be used as public media references.";
  }

  return null;
}

// ============================================================
// 06. MEDIA PREVIEW TYPE DETECTION
// ============================================================

function getPreviewKind(
  value: string,

  category: DocumentCategory
): PreviewKind {
  const path =
    value
      .split(/[?#]/)[0]
      .toLowerCase();

  if (
    /\.(jpg|jpeg|png|webp|avif|gif)$/.test(path)
  ) {
    return "image";
  }

  if (
    /\.mp4$/.test(path)
  ) {
    return "video";
  }

  if (
    /\.pdf$/.test(path)
  ) {
    return "document";
  }

  if (
    category === "profile-image" ||
    category === "project-image"
  ) {
    return "image";
  }

  if (
    category === "resume" ||
    category === "transcript"
  ) {
    return "document";
  }

  return "link";
}

// ============================================================
// 07. MEDIA CATEGORY ICON
// ============================================================

function getCategoryIcon(
  category: DocumentCategory
) {
  switch (category) {
    case "profile-image":

    case "project-image":
      return ImageIcon;

    case "project-video":
      return Video;

    default:
      return FileText;
  }
}

// ============================================================
// 08. MAIN MEDIA FIELD COMPONENT
// ============================================================

export default function MediaField({
  label,

  category,

  value = null,

  description,

  placeholder =
    "Enter an approved media URL or asset path",

  required = false,

  readOnly = false,

  onChange,
}: MediaFieldProps) {
  const fieldId =
    useId();

  const descriptionId =
    `${fieldId}-description`;

  const errorId =
    `${fieldId}-error`;

  const inputRef =
    useRef<HTMLInputElement>(null);

  const [showPreview, setShowPreview] =
    useState(false);

  const [previewError, setPreviewError] =
    useState(false);

  const [message, setMessage] =
    useState<string | null>(null);

  const [hasUploaded, setHasUploaded] =
    useState(false);

  const stringValue =
    value ?? "";

  const validationError =
    validateMediaReference(
      stringValue
    );

  const validReference =
    stringValue.trim().length > 0 &&
    validationError === null;

  const previewKind =
    getPreviewKind(
      stringValue,
      category
    );

  const Icon =
    getCategoryIcon(category);

  // ==========================================================
  // 09. HTML FORM VALIDATION
  // ==========================================================

  useEffect(() => {
    inputRef.current?.setCustomValidity(
      validationError ?? ""
    );
  }, [validationError]);

  // ==========================================================
  // 10. UPDATE MEDIA VALUE
  // ==========================================================

  function updateValue(
    nextValue: string
  ) {
    setShowPreview(false);

    setPreviewError(false);

    setMessage(null);

    setHasUploaded(false);

    onChange(
      nextValue.trim().length > 0
        ? nextValue
        : null
    );
  }

  // ==========================================================
  // 11. HANDLE PUBLIC MEDIA PUBLICATION
  // ==========================================================

  function handlePublicMedia(
    media: MediaUploadResult
  ) {
    if (
      !media.publicUrl
    ) {
      return;
    }

    onChange(
      media.publicUrl
    );

    setHasUploaded(true);

    setPreviewError(false);

    setShowPreview(false);

    setMessage(
      "The approved public URL has been added to this field. Save the content draft to retain the reference."
    );
  }

  // ==========================================================
  // 12. HANDLE MEDIA REMOVAL
  // ==========================================================

  function handleMediaRemoval(
    media: MediaUploadResult
  ) {
    // Only clear the current field if it references
    // the exact public file that was removed.

    if (
      media.publicUrl &&
      media.publicUrl === value
    ) {
      onChange(null);

      setShowPreview(false);

      setHasUploaded(false);

      setMessage(
        "The deleted file reference has been cleared from this draft."
      );
    }
  }

  // ==========================================================
  // 13. CLEAR FIELD REFERENCE
  // ==========================================================

  function clearReference() {
    const confirmed =
      window.confirm(
        "Remove this media reference from the draft? The stored file itself will not be deleted."
      );

    if (!confirmed) {
      return;
    }

    onChange(null);

    setShowPreview(false);

    setPreviewError(false);

    setHasUploaded(false);

    setMessage(
      "Media reference removed from the draft."
    );
  }

  // ==========================================================
  // 14. COPY EXISTING MEDIA REFERENCE
  // ==========================================================

  async function copyReference() {
    if (!validReference) {
      return;
    }

    try {
      await navigator.clipboard.writeText(
        stringValue.trim()
      );

      setMessage(
        "Media reference copied."
      );
    } catch {
      setMessage(
        "Clipboard access is unavailable. Copy the displayed reference manually."
      );
    }
  }

  // ==========================================================
  // 15. MAIN MEDIA FIELD UI
  // ==========================================================

  return (
    <div className="min-w-0 space-y-4">

      {/* ======================================================
          01. FIELD LABEL
      ====================================================== */}

      <div>
        <label
          htmlFor={fieldId}

          className="
            flex items-center gap-2

            text-sm font-semibold
            text-[#F4F5EF]
          "
        >
          <Icon
            size={17}

            className="text-[#B7F34A]"

            aria-hidden="true"
          />

          {label}

          {required && (
            <span className="text-[#B7F34A]">
              *
            </span>
          )}
        </label>

        {description && (
          <p
            id={descriptionId}

            className="
              mt-2 text-xs
              leading-relaxed

              text-[#A6ADA7]
            "
          >
            {description}
          </p>
        )}
      </div>

      {/* ======================================================
          02. MEDIA REFERENCE INPUT
      ====================================================== */}

      <div
        className="
          relative min-w-0
        "
      >
        <Link2
          size={17}

          aria-hidden="true"

          className="
            pointer-events-none

            absolute left-4
            top-1/2 -translate-y-1/2

            text-[#A6ADA7]
          "
        />

        <input
          ref={inputRef}

          id={fieldId}

          type="text"

          value={stringValue}

          required={required}

          readOnly={readOnly}

          placeholder={placeholder}

          aria-invalid={
            Boolean(validationError)
          }

          aria-describedby={
            validationError
              ? errorId
              : description
                ? descriptionId
                : undefined
          }

          onChange={(event) =>
            updateValue(
              event.target.value
            )
          }

          className={`
            w-full min-w-0

            rounded-xl border

            bg-[#101C17]

            py-3 pl-11 pr-4

            text-sm text-[#F4F5EF]

            placeholder:text-[#788A7D]

            outline-none

            transition-colors duration-200

            ${
              validationError
                ? "border-[#F28B82]/60 focus:border-[#F28B82]"
                : "border-[#415849] focus:border-[#B7F34A]"
            }
          `}
        />
      </div>

      {/* ======================================================
          03. VALIDATION ERROR
      ====================================================== */}

      {validationError && (
        <p
          id={errorId}

          role="alert"

          className="
            flex items-start gap-2

            text-xs leading-relaxed

            text-[#F28B82]
          "
        >
          <CircleAlert
            size={15}

            className="shrink-0"
          />

          {validationError}
        </p>
      )}

      {/* ======================================================
          04. EXISTING MEDIA ACTIONS
      ====================================================== */}

      {validReference && (
        <div
          className="
            rounded-2xl

            border border-[#304238]

            bg-[#101C17]/50

            p-4
          "
        >
          <div
            className="
              flex flex-wrap items-center
              justify-between gap-3
            "
          >
            <div
              className="
                inline-flex items-center gap-2

                text-xs font-medium
                text-[#B7F34A]
              "
            >
              <CircleCheck size={15} />

              {
                hasUploaded
                  ? "Approved public file"
                  : "Media reference configured"
              }
            </div>

            <div
              className="
                flex flex-wrap gap-2
              "
            >
              <button
                type="button"

                onClick={() => {
                  setShowPreview(
                    !showPreview
                  );

                  setPreviewError(false);
                }}

                className={SECONDARY_BUTTON}
              >
                {showPreview ? (
                  <EyeOff size={14} />
                ) : (
                  <Eye size={14} />
                )}

                {
                  showPreview
                    ? "Hide Preview"
                    : "Preview"
                }
              </button>

              <button
                type="button"

                onClick={copyReference}

                className={SECONDARY_BUTTON}
              >
                <Copy size={14} />

                Copy
              </button>

              <a
                href={stringValue.trim()}

                target="_blank"

                rel="noopener noreferrer"

                className={SECONDARY_BUTTON}
              >
                <ArrowUpRight size={14} />

                Open
              </a>

              {!readOnly && (
                <button
                  type="button"

                  onClick={clearReference}

                  className="
                    inline-flex items-center
                    gap-2

                    rounded-lg

                    border border-[#F28B82]/20

                    px-3 py-2

                    text-xs text-[#F28B82]

                    hover:bg-[#F28B82]/10
                  "
                >
                  <X size={14} />

                  Clear
                </button>
              )}
            </div>
          </div>

          {/* ==================================================
              MEDIA PREVIEW
          ================================================== */}

          {showPreview && (
            <div
              className="
                mt-4 overflow-hidden

                rounded-xl

                border border-[#304238]

                bg-[#101C17]
              "
            >
              {previewError ? (
                <div
                  className="
                    flex flex-col items-center
                    gap-3 px-5 py-8

                    text-center
                  "
                >
                  <CircleAlert
                    size={26}

                    className="text-[#F5C66B]"
                  />

                  <p
                    className="
                      text-sm
                      text-[#A6ADA7]
                    "
                  >
                    Unable to display the preview.
                    Open the original file to check it.
                  </p>
                </div>
              ) : previewKind === "image" ? (
                <img
                  src={stringValue.trim()}

                  alt={`${label} preview`}

                  loading="lazy"

                  referrerPolicy="no-referrer"

                  onError={() =>
                    setPreviewError(true)
                  }

                  className="
                    max-h-[420px] w-full
                    object-contain
                  "
                />
              ) : previewKind === "video" ? (
                <video
                  src={stringValue.trim()}

                  controls

                  playsInline

                  preload="metadata"

                  onError={() =>
                    setPreviewError(true)
                  }

                  className="
                    max-h-[420px] w-full
                  "
                />
              ) : (
                <div
                  className="
                    flex flex-col items-center

                    px-5 py-8 text-center
                  "
                >
                  {previewKind === "document" ? (
                    <FileText
                      size={38}

                      className="text-[#B7F34A]"
                    />
                  ) : (
                    <Link2
                      size={38}

                      className="text-[#B7F34A]"
                    />
                  )}

                  <p
                    className="
                      mt-4 text-sm
                      text-[#A6ADA7]
                    "
                  >
                    {
                      previewKind === "document"
                        ? "Open the document in a separate tab to review it."
                        : "Open the linked resource in a separate tab."
                    }
                  </p>

                  <a
                    href={stringValue.trim()}

                    target="_blank"

                    rel="noopener noreferrer"

                    className={`
                      ${SECONDARY_BUTTON}

                      mt-4
                    `}
                  >
                    Open Resource

                    <ArrowUpRight size={15} />
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ======================================================
          05. MEDIA FIELD NOTIFICATION
      ====================================================== */}

      {message && (
        <div
          role="status"

          className="
            flex items-start gap-2

            rounded-xl

            border border-[#B7F34A]/20

            bg-[#B7F34A]/5

            p-3

            text-xs leading-relaxed
            text-[#B7F34A]
          "
        >
          <CircleCheck
            size={16}

            className="shrink-0"
          />

          {message}
        </div>
      )}

      {/* ======================================================
          06. EMBEDDED UPLOAD INTERFACE
      ====================================================== */}

      {!readOnly && (
        <details
          className="
            group overflow-hidden

            rounded-2xl

            border border-[#415849]

            bg-[#101C17]/40
          "
        >
          <summary
            className="
              flex cursor-pointer list-none
              items-center justify-between
              gap-3

              p-4

              [&::-webkit-details-marker]:hidden
            "
          >
            <div
              className="
                flex items-center gap-3
              "
            >
              <div
                className="
                  grid size-10
                  place-items-center

                  rounded-xl
                  bg-[#B7F34A]/10

                  text-[#B7F34A]
                "
              >
                <UploadCloud
                  size={20}

                  strokeWidth={1.7}
                />
              </div>

              <div>
                <p
                  className="
                    text-sm font-semibold

                    text-[#F4F5EF]
                  "
                >
                  Upload New Media
                </p>

                <p
                  className="
                    mt-1 text-xs

                    text-[#A6ADA7]
                  "
                >
                  Add a file from your computer
                  using private storage.
                </p>
              </div>
            </div>

            <ChevronDown
              size={19}

              className="
                shrink-0 text-[#A6ADA7]

                transition-transform duration-300

                group-open:rotate-180
              "
            />
          </summary>

          <div
            className="
              border-t border-[#304238]

              p-3 sm:p-4
            "
          >
            <MediaUploader
              key={category}

              defaultCategory={category}

              fixedCategory

              onPublicPublished={
                handlePublicMedia
              }

              onMediaRemoved={
                handleMediaRemoval
              }
            />

            <p
              className="
                mt-4 text-xs
                leading-relaxed
                text-[#A6ADA7]
              "
            >
              Creating a public copy makes the file
              accessible through its URL, even before
              the associated content draft is published.
            </p>
          </div>
        </details>
      )}
    </div>
  );
}

// ============================================================
// END OF MEDIA FIELD COMPONENT
// ============================================================ 