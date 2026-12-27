import fs from "node:fs";

import path from "node:path";

import { createRequire } from "node:module";

import ts from "typescript";

// ============================================================
// 01. CONFIGURATION
// ============================================================

const ROOT = process.cwd();

const DATA_DIR = path.join(
  ROOT,
  "src",
  "data"
);

const OUTPUT_DIR = path.join(
  ROOT,
  "supabase",
  "migration-output"
);

const require =
  createRequire(import.meta.url);

// ============================================================
// 02. BASIC UTILITIES
// ============================================================

function readJson(fileName) {
  return JSON.parse(
    fs.readFileSync(
      path.join(
        DATA_DIR,
        fileName
      ),

      "utf8"
    )
  );
}

function slugify(value) {
  return String(value)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 150)
    .replace(/-+$/g, "");
}

function optionalText(value) {
  return (
    typeof value === "string" &&
    value.trim()
  )
    ? value
    : undefined;
}

function nullableText(value) {
  return optionalText(value) ?? null;
}

function removeUndefined(value) {
  return JSON.parse(
    JSON.stringify(value)
  );
}

function stringList(value) {
  return Array.isArray(value)
    ? value.filter(
        (item) =>
          typeof item === "string" &&
          item.trim().length > 0
      )
    : undefined;
}

// ============================================================
// 03. SAFE TYPESCRIPT LITERAL EXTRACTION
// ============================================================

// Reads static arrays and objects from the existing
// public page source files.
//
// Does not execute application page code.

function readLiteral(
  node,

  propertyName = ""
) {
  if (
    ts.isAsExpression(node) ||
    ts.isSatisfiesExpression(node) ||
    ts.isParenthesizedExpression(node) ||
    ts.isTypeAssertionExpression(node)
  ) {
    return readLiteral(
      node.expression,

      propertyName
    );
  }

  if (
    ts.isStringLiteral(node) ||
    ts.isNoSubstitutionTemplateLiteral(node)
  ) {
    return node.text;
  }

  if (
    ts.isNumericLiteral(node)
  ) {
    return Number(node.text);
  }

  if (
    node.kind === ts.SyntaxKind.TrueKeyword
  ) {
    return true;
  }

  if (
    node.kind === ts.SyntaxKind.FalseKeyword
  ) {
    return false;
  }

  if (
    node.kind === ts.SyntaxKind.NullKeyword
  ) {
    return null;
  }

  if (
    ts.isArrayLiteralExpression(node)
  ) {
    return node.elements.map(
      (element) =>
        readLiteral(element)
    );
  }

  if (
    ts.isObjectLiteralExpression(node)
  ) {
    const object =
      Object.create(null);

    for (
      const property of node.properties
    ) {
      if (
        !ts.isPropertyAssignment(property)
      ) {
        throw new Error(
          `Unsupported object property: ${property.getText()}`
        );
      }

      if (
        !ts.isIdentifier(property.name) &&
        !ts.isStringLiteral(property.name) &&
        !ts.isNumericLiteral(property.name)
      ) {
        throw new Error(
          "Unsupported computed property name."
        );
      }

      const key =
        property.name.text;

      if (
        [
          "__proto__",
          "constructor",
          "prototype",
        ].includes(key)
      ) {
        throw new Error(
          "Unsupported object key."
        );
      }

      object[key] =
        readLiteral(
          property.initializer,

          key
        );
    }

    return object;
  }

  // Preserve Lucide icon names as strings instead of
  // executing or storing React components.

  if (
    ts.isIdentifier(node) &&
    propertyName.toLowerCase() === "icon"
  ) {
    return node.text;
  }

  throw new Error(
    `Unsupported non-literal expression: ${node.getText()}`
  );
}

// ============================================================
// 04. READ STATIC DECLARATIONS FROM SOURCE FILES
// ============================================================

function extractDeclaration(
  relativePath,

  declarationName
) {
  const source =
    fs.readFileSync(
      path.join(
        ROOT,
        relativePath
      ),

      "utf8"
    );

  const sourceFile =
    ts.createSourceFile(
      relativePath,

      source,

      ts.ScriptTarget.Latest,

      true,

      ts.ScriptKind.TSX
    );

  for (
    const statement
    of sourceFile.statements
  ) {
    if (
      !ts.isVariableStatement(statement)
    ) {
      continue;
    }

    for (
      const declaration
      of statement.declarationList.declarations
    ) {
      if (
        ts.isIdentifier(declaration.name) &&
        declaration.name.text === declarationName &&
        declaration.initializer
      ) {
        return readLiteral(
          declaration.initializer
        );
      }
    }
  }

  throw new Error(
    `Missing declaration: ${relativePath} → ${declarationName}`
  );
}

// ============================================================
// 05. LOAD EXISTING DATA
// ============================================================

const projects =
  readJson("projects.json");

const credentials =
  readJson("certificates.json");

const profile =
  readJson("profile.json");

const playlists =
  readJson("playlists.json");

// Existing hardcoded public content.

const caseStudies =
  extractDeclaration(
    "src/app/projects/[slug]/page.tsx",

    "caseStudies"
  );

const skillDomains =
  extractDeclaration(
    "src/app/skills/page.tsx",

    "domains"
  );

const currentLearning =
  extractDeclaration(
    "src/app/skills/page.tsx",

    "currentLearning"
  );

const semesterCoursework =
  extractDeclaration(
    "src/app/education/page.tsx",

    "semesterCoursework"
  );

const academicFoundations =
  extractDeclaration(
    "src/app/education/page.tsx",

    "foundations"
  );

const experienceDetails =
  extractDeclaration(
    "src/app/experience/page.tsx",

    "experienceDetails"
  );

const professionalApproach =
  extractDeclaration(
    "src/app/experience/page.tsx",

    "professionalApproach"
  );

const technicalDomains =
  extractDeclaration(
    "src/app/page.tsx",

    "technicalDomains"
  );

const journeyStages =
  extractDeclaration(
    "src/app/page.tsx",

    "journeyStages"
  );

const selectedCredentialNames =
  extractDeclaration(
    "src/app/page.tsx",

    "selectedCredentialNames"
  );

const inquiryTopics =
  extractDeclaration(
    "src/app/contact/page.tsx",

    "inquiryTopics"
  );

const socialPlatforms =
  extractDeclaration(
    "src/app/contact/page.tsx",

    "socialPlatforms"
  );

// ============================================================
// 06. MIGRATION RECORD REGISTRY
// ============================================================

const records = [];

const existingKeys =
  new Set();

function reserveKey(
  collection,

  preferredKey
) {
  const base =
    preferredKey || "item";

  let key = base;

  let index = 2;

  while (
    existingKeys.has(
      `${collection}:${key}`
    )
  ) {
    key =
      `${base}-${index}`;

    index += 1;
  }

  return key;
}

function addRecord(
  collection,

  entryKey,

  data,

  sortOrder = 0
) {
  const uniqueKey =
    `${collection}:${entryKey}`;

  if (
    existingKeys.has(uniqueKey)
  ) {
    throw new Error(
      `Duplicate entry key: ${uniqueKey}`
    );
  }

  existingKeys.add(
    uniqueKey
  );

  records.push({
    collection,

    entry_key:
      entryKey,

    data:
      removeUndefined(data),

    sort_order:
      sortOrder,
  });
}

// ============================================================
// 07. NORMALIZE PROJECT CASE STUDIES
// ============================================================

function normalizeCaseStudy(
  source
) {
  if (!source) {
    return undefined;
  }

  let architecture;

  if (
    Array.isArray(source.architecture)
  ) {
    architecture =
      source.architecture
        .map((step) =>
          `${step.title}: ${step.description}`
        )
        .join("\n");
  } else {
    architecture =
      optionalText(
        source.architecture
      );
  }

  let preprocessing;

  if (
    Array.isArray(source.preprocessing)
  ) {
    preprocessing =
      source.preprocessing.join("\n");
  } else {
    preprocessing =
      optionalText(
        source.preprocessing
      );
  }

  return removeUndefined({
    overview:
      source.overview,

    problemStatement:
      source.problem,

    proposedSolution:
      source.solution,

    architecture,

    technologies:
      stringList(source.technologies),

    dataset:
      source.dataset,

    preprocessing,

    modelArchitecture:
      source.model,

    trainingApproach:
      source.training,

    evaluation:
      source.evaluationNote,

    metrics:
      Array.isArray(source.metrics)
        ? source.metrics.map(
            (metric) => ({
              name:
                metric.name ??
                metric.label,

              value:
                metric.value,

              description:
                metric.description,
            })
          )
        : undefined,

    limitations:
      stringList(source.limitations),

    contributions:
      stringList(source.contributions),

    futureImprovements:
      stringList(source.improvements),
  });
}

// ============================================================
// 08. LOCATE EXISTING PROJECT COVERS
// ============================================================

function getProjectCover(slug) {
  if (
    !/^[a-z0-9_-]+$/.test(slug)
  ) {
    return null;
  }

  const extensions = [
    "webp",
    "jpg",
    "jpeg",
    "png",
  ];

  for (
    const extension
    of extensions
  ) {
    const relativePath =
      `images/projects/${slug}.${extension}`;

    if (
      fs.existsSync(
        path.join(
          ROOT,

          "public",

          relativePath
        )
      )
    ) {
      return `/${relativePath}`;
    }
  }

  return null;
}

// ============================================================
// 09. MIGRATE PROJECTS
// ============================================================

for (
  const [index, project]
  of projects.entries()
) {
  const caseStudy =
    normalizeCaseStudy(
      caseStudies[project.id]
    );

  const placement =
    project.placement === "project"
      ? "other"
      : project.placement;

  addRecord(
    "projects",

    project.slug,

    {
      id:
        project.id,

      slug:
        project.slug,

      title:
        project.title,

      category:
        project.category,

      placement,

      status:
        project.status,

      description:
        project.description,

      github:
        nullableText(project.github),

      plannedRepo:
        nullableText(project.plannedRepo),

      language:
        nullableText(project.language),

      topics:
        project.topics ?? [],

      technologies:
        caseStudy?.technologies ?? [],

      updated:
        nullableText(project.updated),

      coverImage:
        getProjectCover(project.slug),

      caseStudy,
    },

    index
  );
}

// ============================================================
// 10. NORMALIZE CERTIFICATE COURSE RECORDS
// ============================================================

function normalizeCredential(
  credential
) {
  if (!credential) {
    return null;
  }

  return {
    id:
      credential.id,

    title:
      credential.title,

    verifyUrl:
      nullableText(
        credential.verifyUrl
      ),

    preview:
      nullableText(
        credential.preview
      ),
  };
}

// ============================================================
// 11. MIGRATE CERTIFICATIONS
// ============================================================

for (
  const [index, group]
  of credentials.entries()
) {
  const entryKey =
    reserveKey(
      "certifications",

      slugify(group.title)
    );

  addRecord(
    "certifications",

    entryKey,

    {
      title:
        group.title,

      category:
        group.category,

      issuer:
        optionalText(group.issuer),

      status:
        group.status,

      credential:
        normalizeCredential(
          group.credential
        ),

      courses:
        group.courses.map(
          normalizeCredential
        ),
    },

    index
  );
}

// ============================================================
// 12. NORMALIZE SKILL CLASSIFICATIONS
// ============================================================

const SKILL_LEVEL_MAP = {
  applied: "applied",

  academic: "studied",

  exploring: "learning",
};

function normalizeSkillLevel(
  stage
) {
  const level =
    SKILL_LEVEL_MAP[stage];

  if (!level) {
    throw new Error(
      `Unknown skill classification: ${stage}`
    );
  }

  return level;
}

// ============================================================
// 13. MIGRATE SKILL DOMAINS
// ============================================================

for (
  const [index, domain]
  of skillDomains.entries()
) {
  addRecord(
    "skills",

    domain.id,

    {
      id:
        domain.id,

      title:
        domain.title,

      shortTitle:
        domain.shortTitle,

      description:
        domain.description,

      icon:
        domain.icon,

      skills:
        domain.skills.map(
          (skill, skillIndex) => ({
            id:
              `${domain.id}-${skillIndex + 1}-${slugify(skill.name)}`,

            name:
              skill.name,

            level:
              normalizeSkillLevel(
                skill.stage
              ),
          })
        ),
    },

    index
  );
}

// ============================================================
// 14. MIGRATE EDUCATION AND COURSEWORK
// ============================================================

const academicData =
  profile.education;

const semesterGpa =
  academicData.semesterGpa ?? [];

const educationSemesters =
  semesterCoursework.map(
    (semester) => {
      const gpa =
        typeof semesterGpa[
          semester.semester - 1
        ] === "number"
          ? semesterGpa[
              semester.semester - 1
            ]
          : null;

      return {
        number:
          semester.semester,

        term:
          semester.term,

        title:
          semester.title,

        description:
          semester.description,

        highlights:
          semester.highlights,

        gpa,

        status:
          gpa === null
            ? "in-progress"
            : "completed",

        subjects:
          semester.subjects.map(
            (subject, index) => ({
              id:
                `semester-${semester.semester}-${index + 1}-${slugify(subject)}`,

              name:
                subject,
            })
          ),
      };
    }
  );

addRecord(
  "education",

  "academic-journey",

  {
    degree:
      academicData.degree,

    university:
      academicData.university,

    session:
      academicData.session,

    cgpa:
      academicData.cgpa ?? null,

    completedCredits:
      academicData.completedCredits,

    matric:
      academicData.matric,

    intermediate:
      academicData.intermediate,

    semesters:
      educationSemesters,

    foundations:
      academicFoundations,
  },

  0
);

// ============================================================
// 15. MIGRATE PROFESSIONAL EXPERIENCE
// ============================================================

function normalizeExperienceName(value) {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

for (
  const [index, experience]
  of profile.experience.entries()
) {
  const title =
    experience.name;

  const matchedKey =
    Object.keys(
      experienceDetails
    ).find(
      (key) =>
        normalizeExperienceName(key) ===
        normalizeExperienceName(title)
    );

  if (!matchedKey) {
    throw new Error(
      `Missing enriched experience details for: ${title}`
    );
  }

  const details =
    experienceDetails[matchedKey];

  const entryKey =
    reserveKey(
      "experience",

      slugify(title)
    );

  addRecord(
    "experience",

    entryKey,

    {
      id:
        entryKey,

      title,

      organization:
        title.includes("SkilledScore")
          ? "SkilledScore"
          : title,

      type:
        details.category,

      status:
        experience.status,

      description:
        experience.description,

      role:
        details.role,

      icon:
        details.icon,

      overview:
        details.overview,

      technologies:
        details.technologies ?? [],

      responsibilities:
        details.responsibilities ?? [],

      achievements: [],
    },

    index
  );
}

// ============================================================
// 16. MIGRATE YOUTUBE PLAYLISTS
// ============================================================

for (
  const [index, playlist]
  of playlists.entries()
) {
  const entryKey =
    reserveKey(
      "playlists",

      slugify(playlist.title)
    );

  addRecord(
    "playlists",

    entryKey,

    {
      id:
        entryKey,

      title:
        playlist.title,

      url:
        playlist.url,
    },

    index
  );
}

// ============================================================
// 17. MIGRATE APPROVED PROFILE CONTENT
// ============================================================

// Only explicitly selected public profile fields
// are copied. Raw transcript identifiers and other
// private personal information are not imported.

const professionalTitles =
  String(
    profile.title ?? ""
  )
    .split(/\s*(?:\||·|,|;)\s*/)
    .map(
      (title) =>
        title.trim()
    )
    .filter(Boolean);

addRecord(
  "profile",

  "personal-profile",

  {
    name:
      profile.name,

    professionalTitles,

    headline:
      profile.title,

    email:
      profile.email,

    phone:
      profile.phone,

    location:
      profile.location,

    links:
      profile.links,

    technicalDomains,

    journeyStages,

    selectedCredentialNames,

    currentLearning,

    professionalApproach,

    socialPlatforms,

    photograph: null,

    resumeUrl: null,

    transcriptUrl: null,
  },

  0
);

// ============================================================
// 18. INITIAL WEBSITE SETTINGS
// ============================================================

addRecord(
  "settings",

  "site-settings",

  {
    siteTitle:
      `${profile.name} | Portfolio`,

    contactEnabled: true,

    showPhoneNumber: true,

    showResume: false,

    showTranscript: false,

    showAvailability: false,

    inquiryTopics,
  },

  0
);

// ============================================================
// 19. LOAD EXISTING ZOD VALIDATION MODULE
// ============================================================

// Transpile the existing validation and type modules
// into a temporary directory.
//
// No new npm dependencies are required.
// Public page source is not executed.

const temporaryDirectory =
  fs.mkdtempSync(
    path.join(
      ROOT,

      "scripts",

      ".portfolio-validation-"
    )
  );

let validateEditorDraft;

try {
  fs.writeFileSync(
    path.join(
      temporaryDirectory,

      "package.json"
    ),

    JSON.stringify({
      type: "commonjs",
    }),

    "utf8"
  );

  for (
    const fileName of [
      "types",
      "validation",
    ]
  ) {
    const source =
      fs.readFileSync(
        path.join(
          ROOT,

          "src",

          "lib",

          "portfolio",

          `${fileName}.ts`
        ),

        "utf8"
      );

    const compiled =
      ts.transpileModule(
        source,
        {
          compilerOptions: {
            module:
              ts.ModuleKind.CommonJS,

            target:
              ts.ScriptTarget.ES2022,

            esModuleInterop: true,
          },
        }
      );

    fs.writeFileSync(
      path.join(
        temporaryDirectory,

        `${fileName}.js`
      ),

      compiled.outputText,

      "utf8"
    );
  }

  const validationModule =
    require(
      path.join(
        temporaryDirectory,

        "validation.js"
      )
    );

  validateEditorDraft =
    validationModule.validateEditorDraft;

} finally {
  // Remove only the temporary directory created
  // by this script.

  fs.rmSync(
    temporaryDirectory,
    {
      recursive: true,

      force: true,
    }
  );
}

// ============================================================
// 20. VALIDATE ALL MIGRATION RECORDS
// ============================================================

const validatedRecords = [];

const validationErrors = [];

for (
  const record of records
) {
  const result =
    validateEditorDraft(record);

  if (!result.success) {
    validationErrors.push({
      collection:
        record.collection,

      entryKey:
        record.entry_key,

      error:
        result.error,
    });

    continue;
  }

  validatedRecords.push(
    result.data
  );
}

if (
  validationErrors.length > 0
) {
  console.error(
    "\nMIGRATION VALIDATION FAILED\n"
  );

  for (
    const error
    of validationErrors
  ) {
    console.error(
      `${error.collection}/${error.entryKey}: ${error.error}`
    );
  }

  console.error(
    `\n${validationErrors.length} record(s) failed validation.`
  );

  console.error(
    "No new SQL import file was generated."
  );

  process.exit(1);
}

// ============================================================
// 21. SAFE POSTGRESQL STRING ESCAPING
// ============================================================

function sqlString(value) {
  return (
    "'" +
    String(value).replace(
      /'/g,

      "''"
    ) +
    "'"
  );
}

// ============================================================
// 22. GENERATE SQL VALUES
// ============================================================

const sqlValues =
  validatedRecords.map(
    (record) => {
      const collection =
        sqlString(
          record.collection
        );

      const entryKey =
        sqlString(
          record.entry_key
        );

      const data =
        sqlString(
          JSON.stringify(
            record.data
          )
        );

      const sortOrder =
        record.sort_order ?? 0;

      return `(
        ${collection},
        ${entryKey},
        ${data}::jsonb,
        ${sortOrder}
      )`;
    }
  );

// ============================================================
// 23. GENERATE SAFE DRAFT-ONLY IMPORT SQL
// ============================================================

const importSql = `

-- ============================================================
-- PERSONAL PORTFOLIO DATABASE MIGRATION
-- ============================================================
--
-- Creates private drafts only.
--
-- Existing entries are not overwritten.
--
-- No content is published automatically.
--
-- No files or records are deleted.
--
-- Review this file before executing it.
--
-- ============================================================

BEGIN;

SET LOCAL standard_conforming_strings = on;

WITH incoming (
  collection,
  entry_key,
  data,
  sort_order
) AS (
  VALUES

  ${sqlValues.join(",\n\n")}
),

inserted AS (
  INSERT INTO public.portfolio_content (
    collection,
    entry_key,
    state,
    data,
    sort_order
  )
  SELECT
    incoming.collection,
    incoming.entry_key,
    'draft',
    incoming.data,
    incoming.sort_order
  FROM incoming
  WHERE NOT EXISTS (
    SELECT 1
    FROM public.portfolio_content existing
    WHERE existing.collection =
      incoming.collection
    AND existing.entry_key =
      incoming.entry_key
  )
  ON CONFLICT (
    collection,
    entry_key,
    state
  )
  DO NOTHING
  RETURNING collection
)

SELECT
  collection,
  COUNT(*) AS inserted_drafts
FROM inserted
GROUP BY collection
ORDER BY collection;

COMMIT;

-- Verify content counts after migration.

SELECT
  collection,
  state,
  COUNT(*) AS records
FROM public.portfolio_content
GROUP BY collection, state
ORDER BY collection, state;

`;

// ============================================================
// 24. CREATE MIGRATION OUTPUT FILES
// ============================================================

fs.mkdirSync(
  OUTPUT_DIR,
  {
    recursive: true,
  }
);

const previewPath =
  path.join(
    OUTPUT_DIR,

    "portfolio-migration-preview.json"
  );

const sqlPath =
  path.join(
    OUTPUT_DIR,

    "import-portfolio-drafts.sql"
  );

fs.writeFileSync(
  previewPath,

  JSON.stringify(
    validatedRecords,
    null,
    2
  ),

  "utf8"
);

fs.writeFileSync(
  sqlPath,

  importSql,

  "utf8"
);

// ============================================================
// 25. MIGRATION SUMMARY
// ============================================================

const counts =
  Object.create(null);

for (
  const record
  of validatedRecords
) {
  counts[record.collection] =
    (counts[record.collection] ?? 0) + 1;
}

console.log(
  "\n" + "=".repeat(65)
);

console.log(
  "PORTFOLIO MIGRATION PREPARATION COMPLETE"
);

console.log(
  "=".repeat(65)
);

for (
  const [collection, count]
  of Object.entries(counts)
) {
  console.log(
    `${collection}: ${count} validated records`
  );
}

console.log(
  "\nTotal validated records:",

  validatedRecords.length
);

console.log(
  "Project case studies preserved:",

  validatedRecords.filter(
    (record) =>
      record.collection === "projects" &&
      record.data.caseStudy
  ).length
);

console.log(
  "\nReview file:",

  previewPath
);

console.log(
  "\nSQL import file:",

  sqlPath
);

console.log(
  "\nNo database connection was established."
);

console.log(
  "No database records were modified."
);

console.log(
  "No content was published."
);

console.log(
  "Review the generated files before importing."
);