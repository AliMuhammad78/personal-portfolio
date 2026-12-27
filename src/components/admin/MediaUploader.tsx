"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import {
  UploadCloud,
  FileText,
  Image as ImageIcon,
  Video,
  Lock,
  Globe,
  Eye,
  Trash2,
  Copy,
  ArrowUpRight,
  CircleCheck,
  CircleAlert,
  LoaderCircle,
  X,
  Plus,
} from "lucide-react";

import {
  uploadMediaAction,
  previewPrivateMediaAction,
  publishMediaAction,
  deletePrivateMediaAction,
  deletePublicMediaAction,
} from "@/lib/portfolio/actions";

import type {
  DocumentCategory,
  MediaUploadResult,
} from "@/lib/portfolio/types";

// ============================================================
// 01. COMPONENT PROPERTIES
// ============================================================

interface MediaUploaderProps {
  defaultCategory?: DocumentCategory;

  fixedCategory?: boolean;

  onPrivateUploaded?: (
    media: MediaUploadResult
  ) => void;

  onPublicPublished?: (
    media: MediaUploadResult
  ) => void;

  onMediaRemoved?: (
    media: MediaUploadResult
  ) => void;
}

// ============================================================
// 02. COMPONENT TYPES
// ============================================================

type Operation =
  | "upload"
  | "preview"
  | "publish"
  | "delete-private"
  | "delete-public";

interface Notification {
  type: "success" | "error" | "info";

  message: string;
}

interface PrivatePreview {
  url: string;

  expiresIn: number;
}

// ============================================================
// 03. UPLOAD RESTRICTIONS
// ============================================================

const MAX_FILE_SIZE =
  5 * 1024 * 1024;

const CATEGORY_OPTIONS: {
  value: DocumentCategory;

  label: string;

  extensions: string[];

  accept: string;
}[] = [
  {
    value: "profile-image",

    label: "Professional Photograph",

    extensions: [
      "jpg",
      "jpeg",
      "png",
      "webp",
    ],

    accept:
      ".jpg,.jpeg,.png,.webp",
  },

  {
    value: "project-image",

    label: "Project Screenshot",

    extensions: [
      "jpg",
      "jpeg",
      "png",
      "webp",
    ],

    accept:
      ".jpg,.jpeg,.png,.webp",
  },

  {
    value: "project-video",

    label: "Project Demo Video",

    extensions: [
      "mp4",
    ],

    accept: ".mp4",
  },

  {
    value: "certificate",

    label: "Certificate",

    extensions: [
      "jpg",
      "jpeg",
      "png",
      "webp",
      "pdf",
    ],

    accept:
      ".jpg,.jpeg,.png,.webp,.pdf",
  },

  {
    value: "resume",

    label: "Resume",

    extensions: [
      "pdf",
    ],

    accept: ".pdf",
  },

  {
    value: "transcript",

    label: "Academic Transcript",

    extensions: [
      "pdf",
    ],

    accept: ".pdf",
  },

  {
    value: "other",

    label: "Other Document",

    extensions: [
      "jpg",
      "jpeg",
      "png",
      "webp",
      "pdf",
    ],

    accept:
      ".jpg,.jpeg,.png,.webp,.pdf",
  },
];

// ============================================================
// 04. SHARED BUTTON STYLES
// ============================================================

const SECONDARY_BUTTON = `
  inline-flex items-center justify-center
  gap-2

  rounded-xl
  border border-[#415849]

  px-4 py-2.5

  text-xs font-medium
  text-[#F4F5EF]

  transition-colors duration-200

  hover:border-[#B7F34A]/40
  hover:text-[#B7F34A]

  disabled:cursor-not-allowed
  disabled:opacity-40

  focus-visible:outline-2
  focus-visible:outline-[#B7F34A]
`;

const PRIMARY_BUTTON = `
  inline-flex items-center justify-center
  gap-2

  rounded-xl
  bg-[#B7F34A]

  px-5 py-3

  text-sm font-semibold
  text-[#101C17]

  transition-colors duration-200
  hover:bg-[#A5DF35]

  disabled:cursor-not-allowed
  disabled:opacity-40

  focus-visible:outline-2
  focus-visible:outline-offset-2
  focus-visible:outline-[#B7F34A]
`;

const REMOVE_BUTTON = `
  inline-flex items-center justify-center
  gap-2

  rounded-xl
  border border-[#F28B82]/25

  px-4 py-2.5

  text-xs font-medium
  text-[#F28B82]

  transition-colors duration-200
  hover:bg-[#F28B82]/10

  disabled:cursor-not-allowed
  disabled:opacity-40
`;

// ============================================================
// 05. FILE UTILITIES
// ============================================================

function formatFileSize(
  bytes: number
): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(
      bytes / 1024
    ).toFixed(1)} KB`;
  }

  return `${(
    bytes / (1024 * 1024)
  ).toFixed(2)} MiB`;
}

function getFileExtension(
  fileName: string
): string {
  return fileName
    .split(".")
    .pop()
    ?.toLowerCase() ?? "";
}

function getFileIcon(
  mimeType: string
) {
  if (
    mimeType.startsWith("image/")
  ) {
    return ImageIcon;
  }

  if (
    mimeType.startsWith("video/")
  ) {
    return Video;
  }

  return FileText;
}

// ============================================================
// 06. MAIN MEDIA UPLOADER
// ============================================================

export default function MediaUploader({
  defaultCategory = "other",

  fixedCategory = false,

  onPrivateUploaded,

  onPublicPublished,

  onMediaRemoved,
}: MediaUploaderProps) {
  const inputRef =
    useRef<HTMLInputElement>(null);

  const categoryId =
    useId();

  const [category, setCategory] =
    useState<DocumentCategory>(
      defaultCategory
    );

  const [selectedFile, setSelectedFile] =
    useState<File | null>(null);

  const [privateMedia, setPrivateMedia] =
    useState<MediaUploadResult | null>(null);

  const [publicMedia, setPublicMedia] =
    useState<MediaUploadResult | null>(null);

  const [privatePreview, setPrivatePreview] =
    useState<PrivatePreview | null>(null);

  const [approved, setApproved] =
    useState(false);

  const [dragging, setDragging] =
    useState(false);

  const [operation, setOperation] =
    useState<Operation | null>(null);

  const [notification, setNotification] =
    useState<Notification | null>(null);

  const busy =
    operation !== null;

  const hasStoredMedia =
    Boolean(
      privateMedia ||
      publicMedia
    );

  const currentCategory =
    CATEGORY_OPTIONS.find(
      (item) =>
        item.value === category
    )!;

  // ==========================================================
  // 07. PRIVATE PREVIEW EXPIRATION
  // ==========================================================

  useEffect(() => {
    if (!privatePreview) {
      return;
    }

    const timeout =
      window.setTimeout(
        () =>
          setPrivatePreview(null),

        privatePreview.expiresIn *
          1000
      );

    return () =>
      window.clearTimeout(
        timeout
      );
  }, [privatePreview]);

  // ==========================================================
  // 08. CLIENT-SIDE FILE VALIDATION
  // ==========================================================

  function selectFile(
    file: File
  ) {
    if (
      busy ||
      hasStoredMedia
    ) {
      return;
    }

    setNotification(null);

    if (file.size === 0) {
      setNotification({
        type: "error",

        message:
          "The selected file is empty.",
      });

      return;
    }

    if (
      file.size > MAX_FILE_SIZE
    ) {
      setNotification({
        type: "error",

        message:
          "The maximum supported file size is 5 MiB.",
      });

      return;
    }

    const extension =
      getFileExtension(
        file.name
      );

    if (
      !currentCategory.extensions
        .includes(extension)
    ) {
      setNotification({
        type: "error",

        message:
          `Allowed formats: ${currentCategory.extensions
            .join(", ")
            .toUpperCase()}.`,
      });

      return;
    }

    setSelectedFile(file);
  }

  // ==========================================================
  // 09. DRAG AND DROP HANDLER
  // ==========================================================

  function handleDrop(
    event: React.DragEvent<HTMLDivElement>
  ) {
    event.preventDefault();

    setDragging(false);

    if (
      busy ||
      hasStoredMedia
    ) {
      return;
    }

    const files =
      event.dataTransfer.files;

    if (files.length !== 1) {
      setNotification({
        type: "error",

        message:
          "Please upload one file at a time.",
      });

      return;
    }

    selectFile(files[0]);
  }

  // ==========================================================
  // 10. UPLOAD TO PRIVATE STORAGE
  // ==========================================================

  async function uploadPrivate() {
    if (
      !selectedFile ||
      busy ||
      hasStoredMedia
    ) {
      return;
    }

    setOperation("upload");

    setNotification(null);

    try {
      const formData =
        new FormData();

      formData.append(
        "file",
        selectedFile
      );

      formData.append(
        "category",
        category
      );

      const result =
        await uploadMediaAction(
          formData
        );

      if (!result.success) {
        setNotification({
          type: "error",

          message:
            result.error,
        });

        return;
      }

      setPrivateMedia(
        result.data
      );

      setSelectedFile(null);

      setApproved(false);

      setNotification({
        type: "success",

        message:
          "File uploaded successfully to private storage.",
      });

      onPrivateUploaded?.(
        result.data
      );
    } catch {
      setNotification({
        type: "error",

        message:
          "Unable to upload the file. Please try again.",
      });
    } finally {
      setOperation(null);
    }
  }

  // ==========================================================
  // 11. GENERATE PRIVATE PREVIEW
  // ==========================================================

  async function previewPrivate() {
    if (
      !privateMedia ||
      busy
    ) {
      return;
    }

    setOperation("preview");

    setNotification(null);

    try {
      const result =
        await previewPrivateMediaAction(
          privateMedia.path
        );

      if (!result.success) {
        setNotification({
          type: "error",

          message:
            result.error,
        });

        return;
      }

      setPrivatePreview(
        result.data
      );

      setNotification({
        type: "info",

        message:
          "Your temporary private preview is ready.",
      });
    } catch {
      setNotification({
        type: "error",

        message:
          "Unable to create the private preview.",
      });
    } finally {
      setOperation(null);
    }
  }

  // ==========================================================
  // 12. PUBLISH APPROVED MEDIA
  // ==========================================================

  async function publishMedia() {
    if (
      !privateMedia ||
      publicMedia ||
      !approved ||
      busy
    ) {
      return;
    }

    setOperation("publish");

    setNotification(null);

    try {
      const result =
        await publishMediaAction(
          privateMedia.path,

          approved
        );

      if (!result.success) {
        setNotification({
          type: "error",

          message:
            result.error,
        });

        return;
      }

      setPublicMedia(
        result.data
      );

      setApproved(false);

      setNotification({
        type: "success",

        message:
          "The approved public file is now available.",
      });

      onPublicPublished?.(
        result.data
      );
    } catch {
      setNotification({
        type: "error",

        message:
          "Unable to publish the media file.",
      });
    } finally {
      setOperation(null);
    }
  }

  // ==========================================================
  // 13. DELETE STORAGE MEDIA
  // ==========================================================

  async function removeMedia(
    visibility: "private" | "public"
  ) {
    const media =
      visibility === "private"
        ? privateMedia
        : publicMedia;

    if (
      !media ||
      busy
    ) {
      return;
    }

    const confirmed =
      window.confirm(
        visibility === "private"
          ? "Permanently delete this private file? Any separate public copy will remain."
          : "Permanently delete this public file? Existing portfolio links to it may stop working."
      );

    if (!confirmed) {
      return;
    }

    setOperation(
      visibility === "private"
        ? "delete-private"
        : "delete-public"
    );

    setNotification(null);

    try {
      const result =
        visibility === "private"
          ? await deletePrivateMediaAction(
              media.path,
              true
            )
          : await deletePublicMediaAction(
              media.path,
              true
            );

      if (!result.success) {
        setNotification({
          type: "error",

          message:
            result.error,
        });

        return;
      }

      if (
        visibility === "private"
      ) {
        setPrivateMedia(null);

        setPrivatePreview(null);

        setApproved(false);
      } else {
        setPublicMedia(null);
      }

      setNotification({
        type: "success",

        message:
          `${visibility === "private" ? "Private" : "Public"} file removal completed successfully.`,
      });

      onMediaRemoved?.(media);
    } catch {
      setNotification({
        type: "error",

        message:
          "Unable to remove the selected file.",
      });
    } finally {
      setOperation(null);
    }
  }

  // ==========================================================
  // 14. COPY MEDIA REFERENCE
  // ==========================================================

  async function copyReference(
    value: string
  ) {
    try {
      await navigator.clipboard.writeText(
        value
      );

      setNotification({
        type: "success",

        message:
          "Copied to clipboard.",
      });
    } catch {
      setNotification({
        type: "info",

        message:
          "Clipboard access is unavailable. Copy the displayed reference manually.",
      });
    }
  }

  // ==========================================================
  // 15. START ANOTHER UPLOAD
  // ==========================================================

  function resetUploader() {
    if (busy) {
      return;
    }

    if (hasStoredMedia) {
      const confirmed =
        window.confirm(
          "Start another upload? Existing uploaded files will remain in storage. Make sure their references have been saved."
        );

      if (!confirmed) {
        return;
      }
    }

    setSelectedFile(null);

    setPrivateMedia(null);

    setPublicMedia(null);

    setPrivatePreview(null);

    setApproved(false);

    setNotification(null);
  }

  const SelectedIcon =
    selectedFile
      ? getFileIcon(
          selectedFile.type
        )
      : FileText;

  // ==========================================================
  // 16. MAIN UPLOADER UI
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
          01. UPLOADER HEADER
      ====================================================== */}

      <div
        className="
          border-b border-[#304238]

          p-6 sm:p-8
        "
      >
        <div className="flex items-start gap-4">
          <div
            className="
              grid size-14 shrink-0
              place-items-center

              rounded-2xl
              border border-[#B7F34A]/20

              bg-[#B7F34A]/10

              text-[#B7F34A]
            "
          >
            <UploadCloud
              size={28}

              strokeWidth={1.6}

              aria-hidden="true"
            />
          </div>

          <div>
            <h2
              className="
                text-xl font-bold
                text-[#F4F5EF]
              "
            >
              Media Upload
            </h2>

            <p
              className="
                mt-2 max-w-xl

                text-sm leading-relaxed
                text-[#A6ADA7]
              "
            >
              Upload files privately, review their
              contents and approve them before
              making them publicly accessible.
            </p>
          </div>
        </div>
      </div>

      {/* ======================================================
          02. UPLOAD CONTENT
      ====================================================== */}

      <div className="space-y-6 p-6 sm:p-8">

        {/* Media Category */}

        <div>
          <label
            htmlFor={categoryId}

            className="
              mb-2 block

              text-sm font-semibold
              text-[#F4F5EF]
            "
          >
            Media Category
          </label>

          <select
            id={categoryId}

            value={category}

            disabled={
              fixedCategory ||
              busy ||
              hasStoredMedia
            }

            onChange={(event) => {
              setCategory(
                event.target.value as DocumentCategory
              );

              setSelectedFile(null);

              setNotification(null);
            }}

            className="
              w-full rounded-xl

              border border-[#415849]
              bg-[#101C17]

              px-4 py-3

              text-sm text-[#F4F5EF]

              outline-none
              focus:border-[#B7F34A]

              disabled:cursor-not-allowed
              disabled:opacity-60
            "
          >
            {CATEGORY_OPTIONS.map(
              (item) => (
                <option
                  key={item.value}

                  value={item.value}
                >
                  {item.label}
                </option>
              )
            )}
          </select>
        </div>

        {/* ====================================================
            03. DRAG AND DROP AREA
        ==================================================== */}

        {!hasStoredMedia && (
          <>
            <input
              ref={inputRef}

              type="file"

              accept={
                currentCategory.accept
              }

              hidden

              onChange={(event) => {
                const file =
                  event.target.files?.[0];

                if (file) {
                  selectFile(file);
                }

                event.target.value = "";
              }}
            />

            <div
              onDragOver={(event) => {
                event.preventDefault();

                if (!busy) {
                  setDragging(true);
                }
              }}

              onDragLeave={() =>
                setDragging(false)
              }

              onDrop={handleDrop}

              className={`
                flex flex-col items-center

                rounded-2xl
                border-2 border-dashed

                px-5 py-12

                text-center

                transition-all duration-300

                ${
                  dragging
                    ? "border-[#B7F34A] bg-[#B7F34A]/10"
                    : "border-[#415849] bg-[#101C17]/50 hover:border-[#B7F34A]/50"
                }
              `}
            >
              <div
                className="
                  grid size-16
                  place-items-center

                  rounded-2xl
                  bg-[#1D3328]

                  text-[#B7F34A]
                "
              >
                <UploadCloud
                  size={31}

                  strokeWidth={1.5}
                />
              </div>

              <h3
                className="
                  mt-5 text-lg
                  font-semibold
                  text-[#F4F5EF]
                "
              >
                Drag and drop your file
              </h3>

              <p
                className="
                  mt-2 text-xs
                  leading-relaxed
                  text-[#A6ADA7]
                "
              >
                {
                  currentCategory.extensions
                    .join(", ")
                    .toUpperCase()
                }

                {" · Maximum 5 MiB"}
              </p>

              <button
                type="button"

                disabled={busy}

                onClick={() =>
                  inputRef.current?.click()
                }

                className={`
                  ${SECONDARY_BUTTON}
                  mt-5
                `}
              >
                <Plus size={16} />

                Browse Files
              </button>
            </div>
          </>
        )}

        {/* ====================================================
            04. SELECTED FILE
        ==================================================== */}

        {selectedFile && (
          <div
            className="
              rounded-2xl
              border border-[#415849]

              bg-[#101C17]

              p-4 sm:p-5
            "
          >
            <div
              className="
                flex items-start gap-3
              "
            >
              <SelectedIcon
                size={24}

                className="
                  shrink-0 text-[#B7F34A]
                "
              />

              <div className="min-w-0 flex-1">
                <p
                  className="
                    break-all text-sm
                    font-semibold
                    text-[#F4F5EF]
                  "
                >
                  {selectedFile.name}
                </p>

                <p
                  className="
                    mt-2 text-xs
                    text-[#A6ADA7]
                  "
                >
                  {
                    formatFileSize(
                      selectedFile.size
                    )
                  }
                </p>
              </div>

              <button
                type="button"

                aria-label="Remove selected file"

                disabled={busy}

                onClick={() =>
                  setSelectedFile(null)
                }

                className="
                  text-[#A6ADA7]

                  hover:text-[#F28B82]
                "
              >
                <X size={19} />
              </button>
            </div>

            <button
              type="button"

              disabled={busy}

              onClick={uploadPrivate}

              className={`
                ${PRIMARY_BUTTON}
                mt-5 w-full
              `}
            >
              {operation === "upload" ? (
                <>
                  <LoaderCircle
                    size={18}

                    className="
                      animate-spin
                      motion-reduce:animate-none
                    "
                  />

                  Uploading...
                </>
              ) : (
                <>
                  <Lock size={17} />

                  Upload to Private Storage
                </>
              )}
            </button>
          </div>
        )}

        {/* ====================================================
            05. PRIVATE MEDIA CARD
        ==================================================== */}

        {privateMedia && (
          <div
            className="
              rounded-2xl
              border border-[#F5C66B]/25

              bg-[#101C17]

              p-5
            "
          >
            <div className="flex items-center gap-3">
              <Lock
                size={21}

                className="
                  shrink-0 text-[#F5C66B]
                "
              />

              <div>
                <h3
                  className="
                    font-semibold
                    text-[#F4F5EF]
                  "
                >
                  Private File
                </h3>

                <p
                  className="
                    mt-1 text-xs

                    text-[#F5C66B]
                  "
                >
                  Administrator access only
                </p>
              </div>
            </div>

            <div
              className="
                mt-4 rounded-xl

                border border-[#304238]

                p-3
              "
            >
              <p
                className="
                  break-all font-mono

                  text-xs
                  text-[#A6ADA7]
                "
              >
                {privateMedia.path}
              </p>

              <p
                className="
                  mt-2 text-xs
                  text-[#F4F5EF]
                "
              >
                {
                  formatFileSize(
                    privateMedia.size
                  )
                }

                {" · "}

                {privateMedia.mimeType}
              </p>
            </div>

            <div
              className="
                mt-4 flex flex-wrap gap-2
              "
            >
              <button
                type="button"

                disabled={busy}

                onClick={previewPrivate}

                className={SECONDARY_BUTTON}
              >
                {operation === "preview" ? (
                  <LoaderCircle
                    size={15}

                    className="
                      animate-spin
                      motion-reduce:animate-none
                    "
                  />
                ) : (
                  <Eye size={15} />
                )}

                Preview
              </button>

              <button
                type="button"

                onClick={() =>
                  copyReference(
                    privateMedia.path
                  )
                }

                className={SECONDARY_BUTTON}
              >
                <Copy size={15} />

                Copy Path
              </button>

              <button
                type="button"

                disabled={busy}

                onClick={() =>
                  removeMedia("private")
                }

                className={REMOVE_BUTTON}
              >
                <Trash2 size={15} />

                Delete Private File
              </button>
            </div>

            {/* ================================================
                PRIVATE MEDIA PREVIEW
            ================================================ */}

            {privatePreview && (
              <div
                className="
                  mt-5 overflow-hidden

                  rounded-xl
                  border border-[#304238]
                "
              >
                {privateMedia.mimeType.startsWith(
                  "image/"
                ) ? (
                  <img
                    src={privatePreview.url}

                    alt="Private file preview"

                    referrerPolicy="no-referrer"

                    className="
                      max-h-96 w-full
                      object-contain
                    "
                  />
                ) : privateMedia.mimeType.startsWith(
                    "video/"
                  ) ? (
                  <video
                    src={privatePreview.url}

                    controls

                    playsInline

                    preload="metadata"

                    className="
                      max-h-96 w-full
                    "
                  />
                ) : (
                  <div
                    className="
                      flex flex-col
                      items-center

                      p-8
                    "
                  >
                    <FileText
                      size={35}

                      className="
                        text-[#B7F34A]
                      "
                    />

                    <a
                      href={privatePreview.url}

                      target="_blank"

                      rel="noopener noreferrer"

                      className={`
                        ${SECONDARY_BUTTON}
                        mt-4
                      `}
                    >
                      Open Private Document

                      <ArrowUpRight size={15} />
                    </a>
                  </div>
                )}

                <p
                  className="
                    border-t border-[#304238]

                    p-3 text-center
                    text-xs text-[#A6ADA7]
                  "
                >
                  Temporary preview. Expires 5 minutes
                  after generation.
                </p>
              </div>
            )}

            {/* ================================================
                PUBLICATION APPROVAL
            ================================================ */}

            {!publicMedia && (
              <div
                className="
                  mt-6 border-t
                  border-[#304238]

                  pt-5
                "
              >
                <label
                  className="
                    flex cursor-pointer
                    items-start gap-3

                    rounded-xl

                    border border-[#B7F34A]/20
                    bg-[#B7F34A]/5

                    p-4
                  "
                >
                  <input
                    type="checkbox"

                    checked={approved}

                    disabled={busy}

                    onChange={(event) =>
                      setApproved(
                        event.target.checked
                      )
                    }

                    className="
                      mt-0.5 size-4 shrink-0

                      accent-[#B7F34A]
                    "
                  />

                  <span
                    className="
                      text-xs leading-relaxed

                      text-[#D0DAD2]
                    "
                  >
                    I have reviewed this file.
                    It does not contain confidential
                    information, CNIC numbers or
                    other identifiers that should
                    remain private.
                  </span>
                </label>

                <button
                  type="button"

                  disabled={
                    !approved ||
                    busy
                  }

                  onClick={publishMedia}

                  className={`
                    ${PRIMARY_BUTTON}
                    mt-4 w-full
                  `}
                >
                  {operation === "publish" ? (
                    <>
                      <LoaderCircle
                        size={18}

                        className="
                          animate-spin
                          motion-reduce:animate-none
                        "
                      />

                      Publishing...
                    </>
                  ) : (
                    <>
                      <Globe size={18} />

                      Create Approved Public Copy
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}

        {/* ====================================================
            06. PUBLIC MEDIA CARD
        ==================================================== */}

        {publicMedia && (
          <div
            className="
              rounded-2xl

              border border-[#B7F34A]/25

              bg-[#B7F34A]/5

              p-5
            "
          >
            <div
              className="
                flex items-center gap-3
              "
            >
              <CircleCheck
                size={22}

                className="
                  shrink-0
                  text-[#B7F34A]
                "
              />

              <div>
                <h3
                  className="
                    font-semibold
                    text-[#F4F5EF]
                  "
                >
                  Public Media
                </h3>

                <p
                  className="
                    mt-1 text-xs
                    text-[#B7F34A]
                  "
                >
                  Available through its public URL
                </p>
              </div>
            </div>

            <div
              className="
                mt-4 rounded-xl

                border border-[#304238]
                bg-[#101C17]

                p-3
              "
            >
              <p
                className="
                  select-all break-all
                  font-mono text-xs

                  text-[#A6ADA7]
                "
              >
                {publicMedia.publicUrl}
              </p>
            </div>

            <div
              className="
                mt-4 flex flex-wrap gap-2
              "
            >
              {publicMedia.publicUrl && (
                <>
                  <button
                    type="button"

                    onClick={() =>
                      copyReference(
                        publicMedia.publicUrl!
                      )
                    }

                    className={SECONDARY_BUTTON}
                  >
                    <Copy size={15} />

                    Copy URL
                  </button>

                  <a
                    href={publicMedia.publicUrl}

                    target="_blank"

                    rel="noopener noreferrer"

                    className={SECONDARY_BUTTON}
                  >
                    <ArrowUpRight size={15} />

                    Open File
                  </a>
                </>
              )}

              <button
                type="button"

                disabled={busy}

                onClick={() =>
                  removeMedia("public")
                }

                className={REMOVE_BUTTON}
              >
                <Trash2 size={15} />

                Delete Public File
              </button>
            </div>
          </div>
        )}

        {/* ====================================================
            07. NOTIFICATIONS
        ==================================================== */}

        {notification && (
          <div
            role={
              notification.type === "error"
                ? "alert"
                : "status"
            }

            className={`
              flex items-start gap-3

              rounded-xl border

              p-4

              text-sm leading-relaxed

              ${
                notification.type === "error"
                  ? "border-[#F28B82]/25 bg-[#F28B82]/10 text-[#F28B82]"
                  : notification.type === "success"
                    ? "border-[#B7F34A]/25 bg-[#B7F34A]/10 text-[#B7F34A]"
                    : "border-[#AACAF5]/25 bg-[#AACAF5]/10 text-[#AACAF5]"
              }
            `}
          >
            {notification.type === "success" ? (
              <CircleCheck
                size={18}

                className="shrink-0"
              />
            ) : (
              <CircleAlert
                size={18}

                className="shrink-0"
              />
            )}

            <span className="flex-1">
              {notification.message}
            </span>

            <button
              type="button"

              aria-label="Dismiss notification"

              onClick={() =>
                setNotification(null)
              }
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* ====================================================
            08. START ANOTHER UPLOAD
        ==================================================== */}

        {hasStoredMedia && (
          <button
            type="button"

            disabled={busy}

            onClick={resetUploader}

            className={SECONDARY_BUTTON}
          >
            <Plus size={17} />

            Start Another Upload
          </button>
        )}

      </div>
    </section>
  );
}

// ============================================================
// END OF REUSABLE MEDIA UPLOADER
// ============================================================