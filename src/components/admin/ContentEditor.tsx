"use client";

import Link from "next/link";

import { useRouter } from "next/navigation";

import {
  useEffect,
  useId,
  useState,
  useTransition,
} from "react";

import type {
  FormEvent,
} from "react";

import {
  ArrowLeft,
  Plus,
  Trash2,
  Save,
  Lock,
  CircleCheck,
  CircleAlert,
  LoaderCircle,
  RotateCcw,
  FilePenLine,
  ChevronDown,
} from "lucide-react";

import {
  createDraftAction,
  saveDraftAction,
} from "@/lib/portfolio/actions";

import {
  validateEditorDraft,
} from "@/lib/portfolio/validation";

import type {
  JsonObject,
  JsonValue,
  PortfolioCollection,
  DocumentCategory,
} from "@/lib/portfolio/types";

import MediaField from "./MediaField";

// ============================================================
// 01. SUPPORTED EDITOR FIELD TYPES
// ============================================================

export type EditorFieldType =
  | "text"
  | "textarea"
  | "url"
  | "email"
  | "tel"
  | "number"
  | "select"
  | "checkbox"
  | "list"
  | "object"
  | "repeat"
  | "map"
  | "media";

// ============================================================
// 02. FIELD CONFIGURATION
// ============================================================

export interface EditorOption {
  label: string;

  value: string;
}

export interface EditorField {
  key: string;

  label: string;

  type: EditorFieldType;

  description?: string;

  placeholder?: string;

  required?: boolean;

  nullable?: boolean;

  readOnly?: boolean;

  rows?: number;

  min?: number;

  max?: number;

  step?: number;

  options?: EditorOption[];

  fields?: EditorField[];

  addLabel?: string;

  itemLabel?: string;

  itemInputType?: "text" | "url";

  defaultItem?: JsonObject;

  generateId?: boolean;

  mediaCategory?: DocumentCategory;

  mediaCategorySource?: string;

  mediaCategoryByValue?: Record<
    string,
    DocumentCategory
  >;
}

// ============================================================
// 03. EDITOR SECTION
// ============================================================

export interface EditorSection {
  id: string;

  title: string;

  description?: string;

  fields: EditorField[];
}

// ============================================================
// 04. CONTENT EDITOR PROPERTIES
// ============================================================

interface ContentEditorProps {
  collection: PortfolioCollection;

  mode: "create" | "edit";

  title: string;

  description?: string;

  sections: EditorSection[];

  initialData: JsonObject;

  initialEntryKey?: string;

  initialSortOrder?: number;

  entryKeySource?: string;
}

// ============================================================
// 05. SHARED INPUT STYLES
// ============================================================

const INPUT_CLASS = `
  w-full min-w-0

  rounded-xl
  border border-[#415849]

  bg-[#101C17]

  px-4 py-3

  text-sm leading-relaxed
  text-[#F4F5EF]

  placeholder:text-[#788A7D]

  outline-none

  transition-colors duration-200

  hover:border-[#648645]
  focus:border-[#B7F34A]

  disabled:cursor-not-allowed
  disabled:opacity-50
`;

const SECONDARY_BUTTON = `
  inline-flex items-center justify-center
  gap-2

  rounded-lg
  border border-[#415849]

  px-3 py-2

  text-xs font-medium
  text-[#B7F34A]

  transition-colors duration-200

  hover:border-[#B7F34A]/60
  hover:bg-[#B7F34A]/5

  focus-visible:outline-2
  focus-visible:outline-[#B7F34A]
`;

const REMOVE_BUTTON = `
  grid size-10 shrink-0
  place-items-center

  rounded-lg
  border border-[#F28B82]/20

  text-[#F28B82]

  transition-colors

  hover:bg-[#F28B82]/10
  hover:border-[#F28B82]/40
`;

// ============================================================
// 06. JSON OBJECT UTILITY
// ============================================================

function isJsonObject(
  value: JsonValue | undefined
): value is JsonObject {
  return (
    value !== null &&
    value !== undefined &&
    typeof value === "object" &&
    !Array.isArray(value)
  );
}

function updateObjectField(
  object: JsonObject,

  key: string,

  value: JsonValue | undefined
): JsonObject {
  const updated = {
    ...object,
  };

  if (value === undefined) {
    delete updated[key];
  } else {
    updated[key] = value;
  }

  return updated;
}

// ============================================================
// 07. ENTRY KEY GENERATION
// ============================================================

function generateEntryKey(
  value: string
): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 160)
    .replace(/-+$/g, "");
}

function getAutomaticEntryKey(
  data: JsonObject,

  source: string
): string {
  const value =
    data[source];

  return typeof value === "string"
    ? generateEntryKey(value)
    : "";
}

// ============================================================
// 08. INDIVIDUAL FIELD PROPERTIES
// ============================================================

interface FieldRendererProps {
  field: EditorField;

  value: JsonValue | undefined;

  onChange: (
    value: JsonValue | undefined
  ) => void;
}

// ============================================================
// 09. NESTED FIELD GROUP
// ============================================================

function FieldGroup({
  fields,
  value,
  onChange,
}: {
  fields: EditorField[];

  value: JsonObject;

  onChange: (
    value: JsonObject
  ) => void;
}) {
  return (
    <div className="grid gap-6">
      {fields.map((field) => {
        const sourceValue =
          field.mediaCategorySource
            ? value[field.mediaCategorySource]
            : undefined;

        const resolvedCategory =
          typeof sourceValue === "string"
            ? (
                field.mediaCategoryByValue?.[
                  sourceValue
                ] ?? field.mediaCategory
              )
            : field.mediaCategory;

        const resolvedField: EditorField = {
          ...field,

          mediaCategory:
            resolvedCategory,
        };

        return (
          <FieldRenderer
            key={field.key}

            field={resolvedField}

            value={value[field.key]}

            onChange={(nextValue) =>
              onChange(
                updateObjectField(
                  value,
                  field.key,
                  nextValue
                )
              )
            }
          />
        );
      })}
    </div>
  );
}

// ============================================================
// 10. DYNAMIC STRING LIST FIELD
// ============================================================

// Supports technologies, responsibilities,
// workflow steps, topics and reference URLs.

function StringListField({
  field,
  value,
  onChange,
}: FieldRendererProps) {
  const entries =
    Array.isArray(value)
      ? value.map((item) =>
          typeof item === "string"
            ? item
            : ""
        )
      : [];

  return (
    <div className="space-y-3">

      {entries.map((entry, index) => (
        <div
          key={index}

          className="
            flex items-start gap-2
          "
        >
          <span
            className="
              mt-3 w-6 shrink-0

              font-mono text-xs
              text-[#A6ADA7]
            "
          >
            {index + 1}.
          </span>

          <input
            type={
              field.itemInputType ??
              "text"
            }

            aria-label={`${field.label} ${index + 1}`}

            value={entry}

            required

            placeholder={
              field.placeholder ??
              `Enter ${field.itemLabel ?? "item"}`
            }

            onChange={(event) => {
              const next = [
                ...entries,
              ];

              next[index] =
                event.target.value;

              onChange(next);
            }}

            className={INPUT_CLASS}
          />

          <button
            type="button"

            aria-label={`Remove ${field.label} item ${index + 1}`}

            onClick={() =>
              onChange(
                entries.filter(
                  (_, itemIndex) =>
                    itemIndex !== index
                )
              )
            }

            className={REMOVE_BUTTON}
          >
            <Trash2
              size={16}
              aria-hidden="true"
            />
          </button>
        </div>
      ))}

      {entries.length === 0 && (
        <p
          className="
            rounded-xl
            border border-dashed
            border-[#415849]

            p-4 text-xs

            text-[#A6ADA7]
          "
        >
          No items added yet.
        </p>
      )}

      <button
        type="button"

        onClick={() =>
          onChange([
            ...entries,
            "",
          ])
        }

        className={SECONDARY_BUTTON}
      >
        <Plus size={15} />

        {
          field.addLabel ??
          "Add Item"
        }
      </button>
    </div>
  );
}

// ============================================================
// 11. REPEATABLE OBJECT FIELD
// ============================================================

// Useful for:
//
// Certificate courses
// Semester subjects
// Project evaluation metrics
// Project screenshots
// Experience entries
// Skills

function RepeatableField({
  field,
  value,
  onChange,
}: FieldRendererProps) {
  const entries =
    Array.isArray(value)
      ? value
      : [];

  function addEntry() {
    const newEntry: JsonObject = {
      ...(field.defaultItem ?? {}),
    };

    if (field.generateId) {
      newEntry.id =
        crypto.randomUUID();
    }

    onChange([
      ...entries,
      newEntry,
    ]);
  }

  return (
    <div className="space-y-4">

      {entries.map((entry, index) => {
        const object =
          isJsonObject(entry)
            ? entry
            : {};

        const entryTitle =
          typeof object.title === "string" &&
          object.title.trim()
            ? object.title
            : typeof object.name === "string" &&
                object.name.trim()
              ? object.name
              : `${field.itemLabel ?? "Item"} ${index + 1}`;

        return (
          <details
            key={index}

            open

            className="
              group overflow-hidden
              rounded-2xl

              border border-[#415849]
              bg-[#101C17]/40
            "
          >

            {/* Entry Header */}

            <summary
              className="
                flex cursor-pointer
                list-none items-center
                justify-between gap-3

                p-4

                [&::-webkit-details-marker]:hidden
              "
            >
              <span
                className="
                  min-w-0 break-words
                  text-sm font-semibold
                  text-[#F4F5EF]
                "
              >
                {entryTitle}
              </span>

              <ChevronDown
                size={17}

                className="
                  shrink-0
                  text-[#A6ADA7]

                  transition-transform
                  group-open:rotate-180
                "
              />
            </summary>

            {/* Nested Entry Fields */}

            <div
              className="
                border-t border-[#304238]
                p-4 sm:p-5
              "
            >
              <FieldGroup
                fields={field.fields ?? []}

                value={object}

                onChange={(nextValue) => {
                  const next = [
                    ...entries,
                  ];

                  next[index] =
                    nextValue;

                  onChange(next);
                }}
              />

              <div
                className="
                  mt-5 flex justify-end
                  border-t border-[#304238]
                  pt-4
                "
              >
                <button
                  type="button"

                  onClick={() =>
                    onChange(
                      entries.filter(
                        (_, itemIndex) =>
                          itemIndex !== index
                      )
                    )
                  }

                  className="
                    inline-flex
                    items-center gap-2

                    rounded-lg
                    border border-[#F28B82]/20

                    px-3 py-2

                    text-xs
                    text-[#F28B82]

                    hover:bg-[#F28B82]/10
                  "
                >
                  <Trash2 size={15} />

                  Remove {
                    field.itemLabel ??
                    "Item"
                  }
                </button>
              </div>
            </div>
          </details>
        );
      })}

      {entries.length === 0 && (
        <div
          className="
            rounded-xl

            border border-dashed
            border-[#415849]

            p-5 text-center
            text-xs text-[#A6ADA7]
          "
        >
          No entries added yet.
        </div>
      )}

      <button
        type="button"

        onClick={addEntry}

        className={SECONDARY_BUTTON}
      >
        <Plus size={16} />

        {
          field.addLabel ??
          "Add Entry"
        }
      </button>
    </div>
  );
}

// ============================================================
// 12. DYNAMIC KEY-VALUE FIELD
// ============================================================

// Supports editable social media links
// and other named information.

function KeyValueField({
  field,
  value,
  onChange,
}: FieldRendererProps) {
  const object =
    isJsonObject(value)
      ? value
      : {};

  const [newKey, setNewKey] =
    useState("");

  const [error, setError] =
    useState("");

  function addKey() {
    const key =
      newKey.trim();

    if (!key) {
      setError(
        "Enter a name first."
      );

      return;
    }

    if (
      [
        "__proto__",
        "prototype",
        "constructor",
      ].includes(key)
    ) {
      setError(
        "This name is not allowed."
      );

      return;
    }

    if (
      Object.prototype.hasOwnProperty.call(
        object,
        key
      )
    ) {
      setError(
        "This name already exists."
      );

      return;
    }

    onChange({
      ...object,

      [key]: "",
    });

    setNewKey("");

    setError("");
  }

  return (
    <div className="space-y-4">

      {Object.entries(object).map(
        ([key, entry]) => (
          <div
            key={key}

            className="
              flex items-end gap-2
            "
          >
            <div className="min-w-0 flex-1">
              <label
                className="
                  mb-2 block
                  text-xs font-medium
                  text-[#A6ADA7]
                "
              >
                {key}

                <input
                  type={
                    field.itemInputType ??
                    "text"
                  }

                  value={
                    typeof entry === "string"
                      ? entry
                      : ""
                  }

                  required

                  onChange={(event) =>
                    onChange({
                      ...object,

                      [key]:
                        event.target.value,
                    })
                  }

                  className={`
                    ${INPUT_CLASS}
                    mt-2
                  `}
                />
              </label>
            </div>

            <button
              type="button"

              aria-label={`Remove ${key}`}

              onClick={() =>
                onChange(
                  updateObjectField(
                    object,
                    key,
                    undefined
                  )
                )
              }

              className={`
                ${REMOVE_BUTTON}
                mb-2
              `}
            >
              <Trash2 size={16} />
            </button>
          </div>
        )
      )}

      {/* Add New Key */}

      <div
        className="
          flex flex-wrap items-center
          gap-2
        "
      >
        <input
          type="text"

          aria-label="New field name"

          placeholder="e.g. GitHub, LinkedIn"

          maxLength={100}

          value={newKey}

          onChange={(event) => {
            setNewKey(
              event.target.value
            );

            setError("");
          }}

          onKeyDown={(event) => {
            if (
              event.key === "Enter"
            ) {
              event.preventDefault();

              addKey();
            }
          }}

          className={`
            ${INPUT_CLASS}
            flex-1
          `}
        />

        <button
          type="button"

          onClick={addKey}

          className={SECONDARY_BUTTON}
        >
          <Plus size={16} />

          Add
        </button>
      </div>

      {error && (
        <p
          role="alert"

          className="
            text-xs text-[#F28B82]
          "
        >
          {error}
        </p>
      )}
    </div>
  );
}

// ============================================================
// 13. MAIN FIELD RENDERER
// ============================================================

function FieldRenderer({
  field,
  value,
  onChange,
}: FieldRendererProps) {
  const id =
    useId();

  const descriptionId =
    `${id}-description`;

  const stringValue =
    typeof value === "string"
      ? value
      : "";

  // Dedicated media field with upload,
  // approval and preview functionality.

  if (field.type === "media") {
    return (
      <MediaField
        label={field.label}

        category={
          field.mediaCategory ?? "other"
        }

        value={
          typeof value === "string"
            ? value
            : null
        }

        description={field.description}

        placeholder={field.placeholder}

        required={field.required}

        readOnly={field.readOnly}

        onChange={(nextValue) =>
          onChange(
            nextValue === null &&
            !field.nullable
              ? undefined
              : nextValue
          )
        }
      />
    );
  }

  const complexField =
    [
      "list",
      "object",
      "repeat",
      "map",
    ].includes(field.type);

  // Convert empty optional values appropriately.

  function updateText(
    nextValue: string
  ) {
    if (
      nextValue === "" &&
      !field.required
    ) {
      onChange(
        field.nullable
          ? null
          : undefined
      );

      return;
    }

    onChange(nextValue);
  }

  return (
    <div className="min-w-0">

      {/* Field Label */}

      {field.type !== "checkbox" && (
        <div className="mb-2">
          {complexField ? (
            <p
              className="
                text-sm font-semibold
                text-[#F4F5EF]
              "
            >
              {field.label}
            </p>
          ) : (
            <label
              htmlFor={id}

              className="
                text-sm font-semibold
                text-[#F4F5EF]
              "
            >
              {field.label}

              {field.required && (
                <span className="ml-1 text-[#B7F34A]">
                  *
                </span>
              )}
            </label>
          )}
        </div>
      )}

      {/* Field Description */}

      {field.description && (
        <p
          id={descriptionId}

          className="
            mb-3 text-xs
            leading-relaxed
            text-[#A6ADA7]
          "
        >
          {field.description}
        </p>
      )}

      {/* Standard Text Inputs */}

      {[
        "text",
        "url",
        "email",
        "tel",
      ].includes(field.type) && (
        <input
          id={id}

          type={field.type}

          value={stringValue}

          required={field.required}

          readOnly={field.readOnly}

          aria-describedby={
            field.description
              ? descriptionId
              : undefined
          }

          placeholder={field.placeholder}

          onChange={(event) =>
            updateText(
              event.target.value
            )
          }

          className={INPUT_CLASS}
        />
      )}

      {/* Long Text Field */}

      {field.type === "textarea" && (
        <textarea
          id={id}

          value={stringValue}

          required={field.required}

          readOnly={field.readOnly}

          rows={field.rows ?? 5}

          placeholder={field.placeholder}

          aria-describedby={
            field.description
              ? descriptionId
              : undefined
          }

          onChange={(event) =>
            updateText(
              event.target.value
            )
          }

          className={`
            ${INPUT_CLASS}
            resize-y
          `}
        />
      )}

      {/* Numeric Field */}

      {field.type === "number" && (
        <input
          id={id}

          type="number"

          value={
            typeof value === "number"
              ? value
              : ""
          }

          min={field.min}

          max={field.max}

          step={field.step ?? "any"}

          required={field.required}

          placeholder={field.placeholder}

          onChange={(event) => {
            const next =
              event.target.value;

            if (!next) {
              onChange(
                field.nullable
                  ? null
                  : undefined
              );

              return;
            }

            const number =
              Number(next);

            if (Number.isFinite(number)) {
              onChange(number);
            }
          }}

          className={INPUT_CLASS}
        />
      )}

      {/* Selection Field */}

      {field.type === "select" && (
        <select
          id={id}

          value={stringValue}

          required={field.required}

          onChange={(event) =>
            updateText(
              event.target.value
            )
          }

          className={INPUT_CLASS}
        >
          <option value="">
            {
              field.placeholder ??
              "Select an option"
            }
          </option>

          {field.options?.map((option) => (
            <option
              key={option.value}

              value={option.value}
            >
              {option.label}
            </option>
          ))}
        </select>
      )}

      {/* Boolean Field */}

      {field.type === "checkbox" && (
        <label
          htmlFor={id}

          className="
            flex cursor-pointer
            items-center gap-3

            rounded-xl
            border border-[#415849]

            bg-[#101C17]/50
            p-4
          "
        >
          <input
            id={id}

            type="checkbox"

            checked={value === true}

            onChange={(event) =>
              onChange(
                event.target.checked
              )
            }

            className="
              size-5 shrink-0
              accent-[#B7F34A]
            "
          />

          <span
            className="
              text-sm font-medium
              text-[#F4F5EF]
            "
          >
            {field.label}
          </span>
        </label>
      )}

      {/* String List */}

      {field.type === "list" && (
        <StringListField
          field={field}

          value={value}

          onChange={onChange}
        />
      )}

      {/* Repeatable Nested Fields */}

      {field.type === "repeat" && (
        <RepeatableField
          field={field}

          value={value}

          onChange={onChange}
        />
      )}

      {/* Editable Key-Value Mapping */}

      {field.type === "map" && (
        <KeyValueField
          field={field}

          value={value}

          onChange={onChange}
        />
      )}

      {/* Optional Nested Object */}

      {field.type === "object" && (
        <div
          className="
            rounded-2xl
            border border-[#415849]

            bg-[#101C17]/40
            p-4 sm:p-5
          "
        >
          {isJsonObject(value) ||
            field.required ? (
              <>
                <FieldGroup
                  fields={field.fields ?? []}

                  value={
                    isJsonObject(value)
                      ? value
                      : {}
                  }

                  onChange={onChange}
                />

                {!field.required && (
                  <button
                    type="button"

                    onClick={() =>
                      onChange(
                        field.nullable
                          ? null
                          : undefined
                      )
                    }

                    className="
                      mt-5 inline-flex
                      items-center gap-2

                      text-xs
                      text-[#F28B82]

                      hover:underline
                    "
                  >
                    <Trash2 size={14} />

                    Remove Section
                  </button>
                )}
              </>
            ) : (
              <button
                type="button"

                onClick={() =>
                  onChange(
                    field.defaultItem ?? {}
                  )
                }

                className={SECONDARY_BUTTON}
              >
                <Plus size={16} />

                Add {field.label}
              </button>
            )}
        </div>
      )}
    </div>
  );
}

// ============================================================
// 14. MAIN CONTENT EDITOR
// ============================================================

export default function ContentEditor({
  collection,

  mode,

  title,

  description,

  sections,

  initialData,

  initialEntryKey = "",

  initialSortOrder = 0,

  entryKeySource = "title",
}: ContentEditorProps) {
  const router =
    useRouter();

  const [data, setData] =
    useState<JsonObject>(
      initialData
    );

  const [manualKey, setManualKey] =
    useState(initialEntryKey);

  const [automaticKey, setAutomaticKey] =
    useState(
      mode === "create" &&
      !initialEntryKey
    );

  const [sortOrder, setSortOrder] =
    useState(
      String(initialSortOrder)
    );

  const [notice, setNotice] =
    useState<{
      type: "success" | "error";

      message: string;
    } | null>(null);

  const [isPending, startTransition] =
    useTransition();

  const entryKey =
    automaticKey
      ? getAutomaticEntryKey(
          data,
          entryKeySource
        )
      : manualKey;

  const [savedSnapshot, setSavedSnapshot] =
    useState(() =>
      JSON.stringify({
        data: initialData,

        sortOrder:
          String(initialSortOrder),

        entryKey:
          initialEntryKey ||
          getAutomaticEntryKey(
            initialData,
            entryKeySource
          ),
      })
    );

  const currentSnapshot =
    JSON.stringify({
      data,

      sortOrder,

      entryKey,
    });

  const isDirty =
    currentSnapshot !==
    savedSnapshot;

  const backHref =
    `/admin/${collection}`;

  // ==========================================================
  // 15. UNSAVED CHANGES PROTECTION
  // ==========================================================

  useEffect(() => {
    if (!isDirty) {
      return;
    }

    function preventAccidentalExit(
      event: BeforeUnloadEvent
    ) {
      event.preventDefault();

      event.returnValue = "";
    }

    window.addEventListener(
      "beforeunload",

      preventAccidentalExit
    );

    return () => {
      window.removeEventListener(
        "beforeunload",

        preventAccidentalExit
      );
    };
  }, [isDirty]);

  // ==========================================================
  // 16. SAVE PRIVATE DRAFT
  // ==========================================================

  function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (isPending) {
      return;
    }

    setNotice(null);

    if (!sortOrder.trim()) {
      setNotice({
        type: "error",

        message:
          "Enter a display order.",
      });

      return;
    }

    const contentData =
      collection === "projects"
        ? {
            ...data,

            slug: entryKey,
          }
        : data;

    const validation =
      validateEditorDraft({
        collection,

        entry_key: entryKey,

        data: contentData,

        sort_order:
          Number(sortOrder),
      });

    if (!validation.success) {
      setNotice({
        type: "error",

        message:
          validation.error,
      });

      return;
    }

    startTransition(async () => {
      try {
        const result =
          mode === "create"
            ? await createDraftAction(
                validation.data
              )
            : await saveDraftAction(
                validation.data
              );

        if (!result.success) {
          setNotice({
            type: "error",

            message:
              result.error,
          });

          return;
        }

        const saved =
          result.data;

        setData(saved.data);

        setManualKey(
          saved.entry_key
        );

        setAutomaticKey(false);

        setSortOrder(
          String(saved.sort_order)
        );

        setSavedSnapshot(
          JSON.stringify({
            data: saved.data,

            sortOrder:
              String(saved.sort_order),

            entryKey:
              saved.entry_key,
          })
        );

        setNotice({
          type: "success",

          message:
            result.message ??
            "Private draft saved successfully.",
        });

        if (mode === "create") {
          router.replace(
            `/admin/${collection}/edit/${encodeURIComponent(
              saved.entry_key
            )}`
          );
        } else {
          router.refresh();
        }
      } catch {
        setNotice({
          type: "error",

          message:
            "Unable to save the draft. Please try again.",
        });
      }
    });
  }

  // ==========================================================
  // 17. MAIN EDITOR UI
  // ==========================================================

  return (
    <form
      onSubmit={handleSubmit}

      className="space-y-7"
    >

      {/* ======================================================
          01. EDITOR HEADER
      ====================================================== */}

      <section
        className="
          rounded-3xl
          border border-[#304238]

          bg-gradient-to-br
          from-[#1D3328]
          to-[#15261C]

          p-6 sm:p-8
        "
      >

        <Link
          href={backHref}

          prefetch={false}

          onClick={(event) => {
            if (
              isDirty &&
              !window.confirm(
                "You have unsaved changes. Leave this page?"
              )
            ) {
              event.preventDefault();
            }
          }}

          className="
            inline-flex items-center gap-2

            text-xs font-medium
            text-[#A6ADA7]

            hover:text-[#B7F34A]
          "
        >
          <ArrowLeft size={15} />

          Back to Collection
        </Link>

        <div
          className="
            mt-6 flex flex-wrap
            items-start justify-between
            gap-4
          "
        >
          <div>
            <h1
              className="
                text-3xl font-bold
                tracking-tight

                text-[#F4F5EF]

                sm:text-4xl
              "
            >
              {title}

              <span className="text-[#B7F34A]">
                .
              </span>
            </h1>

            {description && (
              <p
                className="
                  mt-3 max-w-2xl
                  text-sm leading-relaxed
                  text-[#A6ADA7]
                "
              >
                {description}
              </p>
            )}
          </div>

          <span
            className="
              inline-flex items-center gap-2

              rounded-lg
              border border-[#F5C66B]/25

              bg-[#F5C66B]/10

              px-3 py-2 text-xs
              font-medium text-[#F5C66B]
            "
          >
            <Lock size={14} />

            Private Draft
          </span>
        </div>
      </section>

      {/* ======================================================
          02. ENTRY IDENTIFICATION
      ====================================================== */}

      <fieldset
        disabled={isPending}

        className="
          min-w-0 rounded-2xl

          border border-[#D5DED2]

          bg-[#F4F5EF]

          p-6 sm:p-7
        "
      >
        <h2
          className="
            text-lg font-bold
            text-[#101C17]
          "
        >
          Content Identification
        </h2>

        <p
          className="
            mt-2 text-sm
            leading-relaxed
            text-[#536257]
          "
        >
          Configure the unique content key
          and its display position.
        </p>

        <div
          className="
            mt-6 grid gap-5
            sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]
          "
        >

          {/* Entry Key */}

          <div>
            <label
              className="
                mb-2 block
                text-sm font-semibold
                text-[#101C17]
              "
            >
              Entry Key
            </label>

            <div className="flex gap-2">
              <input
                type="text"

                aria-label="Entry key"

                value={entryKey}

                readOnly={
                  mode === "edit"
                }

                required

                pattern={"[a-z0-9]+(?:[_\\-][a-z0-9]+)*"}

                maxLength={160}

                placeholder="e.g. roadvision-ai"

                onChange={(event) => {
                  setAutomaticKey(false);

                  setManualKey(
                    event.target.value
                  );
                }}

                className="
                  w-full min-w-0

                  rounded-xl
                  border border-[#CDD8C9]

                  bg-white

                  px-4 py-3

                  font-mono text-sm
                  text-[#101C17]

                  outline-none
                  focus:border-[#648645]

                  read-only:bg-[#E5E9E1]
                "
              />

              {mode === "create" && (
                <button
                  type="button"

                  title="Generate key from content title"

                  aria-label="Generate entry key"

                  onClick={() =>
                    setAutomaticKey(true)
                  }

                  className="
                    grid size-12 shrink-0
                    place-items-center

                    rounded-xl
                    border border-[#CDD8C9]

                    text-[#36572D]

                    hover:bg-[#E5EDD9]
                  "
                >
                  <RotateCcw size={17} />
                </button>
              )}
            </div>

            <p
              className="
                mt-2 text-xs
                text-[#536257]
              "
            >
              {
                mode === "edit"
                  ? "The entry key remains fixed to preserve existing links."
                  : "Automatically generated from the content title, or enter a custom key."
              }
            </p>
          </div>

          {/* Display Order */}

          <div>
            <label
              className="
                mb-2 block
                text-sm font-semibold
                text-[#101C17]
              "
            >
              Display Order
            </label>

            <input
              type="number"

              aria-label="Display order"

              min={0}

              max={2147483647}

              step={1}

              required

              value={sortOrder}

              onChange={(event) =>
                setSortOrder(
                  event.target.value
                )
              }

              className="
                w-full rounded-xl
                border border-[#CDD8C9]

                bg-white

                px-4 py-3
                text-sm text-[#101C17]

                outline-none
                focus:border-[#648645]
              "
            />

            <p
              className="
                mt-2 text-xs
                text-[#536257]
              "
            >
              Lower numbers appear first.
            </p>
          </div>
        </div>
      </fieldset>

      {/* ======================================================
          03. DYNAMIC CONTENT SECTIONS
      ====================================================== */}

      <fieldset
        disabled={isPending}

        className="
          min-w-0 space-y-7
        "
      >
        {sections.map((section) => (
          <section
            key={section.id}

            className="
              rounded-2xl
              border border-[#304238]

              bg-[#1D3328]

              p-6 sm:p-8
            "
          >

            {/* Section Heading */}

            <div
              className="
                mb-7 flex
                items-start gap-3

                border-b
                border-[#304238]
                pb-5
              "
            >
              <div
                className="
                  grid size-10
                  shrink-0 place-items-center

                  rounded-xl
                  bg-[#B7F34A]/10

                  text-[#B7F34A]
                "
              >
                <FilePenLine
                  size={19}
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
                  {section.title}
                </h2>

                {section.description && (
                  <p
                    className="
                      mt-2 text-xs
                      leading-relaxed
                      text-[#A6ADA7]
                    "
                  >
                    {section.description}
                  </p>
                )}
              </div>
            </div>

            {/* Section Fields */}

            <FieldGroup
              fields={section.fields}

              value={data}

              onChange={setData}
            />
          </section>
        ))}
      </fieldset>

      {/* ======================================================
          04. PRIVATE DRAFT INFORMATION
      ====================================================== */}

      <div
        className="
          flex items-start gap-3

          rounded-xl
          border border-[#F5C66B]/20

          bg-[#F5C66B]/5

          p-5
        "
      >
        <Lock
          size={20}

          aria-hidden="true"

          className="
            mt-0.5 shrink-0
            text-[#F5C66B]
          "
        />

        <div>
          <h3
            className="
              text-sm font-semibold
              text-[#F4F5EF]
            "
          >
            Your changes remain private
          </h3>

          <p
            className="
              mt-2 text-xs
              leading-relaxed
              text-[#A6ADA7]
            "
          >
            Saving this form updates only your
            editable draft. Publication is a
            separate action available from the
            collection management page.
          </p>
        </div>
      </div>

      {/* ======================================================
          05. SAVE ACTION BAR
      ====================================================== */}

      <div
        className="
          sticky bottom-4 z-20

          rounded-2xl
          border border-[#415849]

          bg-[#101C17]/95

          p-4 sm:p-5

          shadow-[0_15px_40px_#00000050]
          backdrop-blur-xl
        "
      >

        {/* Notifications */}

        {notice && (
          <div
            role={
              notice.type === "error"
                ? "alert"
                : "status"
            }

            className={`
              mb-4 flex
              items-start gap-2

              rounded-xl border
              p-4

              text-sm leading-relaxed

              ${
                notice.type === "success"
                  ? "border-[#B7F34A]/20 bg-[#B7F34A]/10 text-[#B7F34A]"
                  : "border-[#F28B82]/20 bg-[#F28B82]/10 text-[#F28B82]"
              }
            `}
          >
            {notice.type === "success" ? (
              <CircleCheck
                size={19}
                className="shrink-0"
              />
            ) : (
              <CircleAlert
                size={19}
                className="shrink-0"
              />
            )}

            <span>
              {notice.message}
            </span>
          </div>
        )}

        <div
          className="
            flex flex-wrap items-center
            justify-between gap-4
          "
        >

          {/* Unsaved Changes Indicator */}

          <div
            className="
              inline-flex items-center
              gap-2.5

              text-xs
              text-[#A6ADA7]
            "
          >
            <span
              aria-hidden="true"

              className={`
                size-2 rounded-full

                ${
                  isDirty
                    ? "bg-[#F5C66B]"
                    : "bg-[#B7F34A]"
                }
              `}
            />

            {
              isDirty
                ? "Unsaved changes"
                : mode === "create"
                  ? "Ready to create draft"
                  : "All changes saved"
            }
          </div>

          {/* Save Button */}

          <button
            type="submit"

            disabled={isPending}

            className="
              inline-flex
              items-center justify-center gap-2

              rounded-xl
              bg-[#B7F34A]

              px-6 py-3

              text-sm font-semibold
              text-[#101C17]

              transition-colors duration-200
              hover:bg-[#A5DF35]

              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >
            {isPending ? (
              <>
                <LoaderCircle
                  size={18}

                  className="
                    animate-spin
                    motion-reduce:animate-none
                  "
                />

                Saving...
              </>
            ) : (
              <>
                <Save size={18} />

                {
                  mode === "create"
                    ? "Create Private Draft"
                    : "Save Changes"
                }
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}

// ============================================================
// END OF REUSABLE CONTENT EDITOR
// ============================================================