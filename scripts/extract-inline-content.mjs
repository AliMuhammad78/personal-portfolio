import fs from "node:fs";

import path from "node:path";

import ts from "typescript";

// ============================================================
// 01. CONFIGURATION
// ============================================================

const ROOT =
  process.cwd();

const OUTPUT_FILE =
  path.join(
    ROOT,
    "portfolio-inline-content.txt"
  );

// Existing content declarations that need
// to be preserved during database migration.

const TARGET_FILES = {
  "src/app/skills/page.tsx": [
    "domains",

    "stages",

    "currentLearning",
  ],

  "src/app/education/page.tsx": [
    "semesterCoursework",

    "semesterGrades",

    "semesters",

    "foundations",
  ],

  "src/app/experience/page.tsx": [
    "experienceDetails",

    "professionalApproach",
  ],

  "src/app/projects/[slug]/page.tsx": [
    "caseStudies",
  ],

  "src/app/page.tsx": [
    "technicalDomains",

    "journeyStages",

    "selectedCredentialNames",
  ],

  "src/app/learning/page.tsx": [
    "learningPlaylists",

    "categories",
  ],

  "src/app/contact/page.tsx": [
    "inquiryTopics",

    "socialPlatforms",
  ],
};

// ============================================================
// 02. REPORT UTILITIES
// ============================================================

const report = [];

const summary = [];

function addHeading(title) {
  report.push(
    "\n" + "=".repeat(80)
  );

  report.push(title);

  report.push(
    "=".repeat(80)
  );
}

// ============================================================
// 03. EXTRACT SOURCE DECLARATIONS
// ============================================================

// Uses the TypeScript parser to locate declarations.
//
// Existing application source code is not executed.

function extractDeclarations(
  relativePath,

  targetNames
) {
  const fullPath =
    path.join(
      ROOT,
      relativePath
    );

  addHeading(
    `SOURCE FILE: ${relativePath}`
  );

  if (!fs.existsSync(fullPath)) {
    report.push(
      "File not found."
    );

    return;
  }

  const source =
    fs.readFileSync(
      fullPath,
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

  const found =
    new Set();

  const functionNames =
    [];

  // Inspect only top-level declarations.

  for (const statement of sourceFile.statements) {

    // Collect available function names for reference.

    if (
      ts.isFunctionDeclaration(statement) &&
      statement.name
    ) {
      functionNames.push(
        statement.name.text
      );
    }

    // Extract targeted variable declarations.

    if (!ts.isVariableStatement(statement)) {
      continue;
    }

    for (
      const declaration
      of statement.declarationList.declarations
    ) {
      if (
        !ts.isIdentifier(declaration.name)
      ) {
        continue;
      }

      const declarationName =
        declaration.name.text;

      if (
        !targetNames.includes(
          declarationName
        )
      ) {
        continue;
      }

      found.add(
        declarationName
      );

      const declarationSource =
        declaration.getText(
          sourceFile
        );

      const lineCount =
        declarationSource.split(
          /\r?\n/
        ).length;

      report.push(
        `\n----- ${declarationName} -----\n`
      );

      report.push(
        `const ${declarationSource};`
      );

      report.push(
        `\n----- END ${declarationName} -----\n`
      );

      summary.push({
        file: relativePath,

        declaration:
          declarationName,

        lines:
          lineCount,
      });
    }
  }

  // Report data declarations that could not be found.

  const missing =
    targetNames.filter(
      (name) =>
        !found.has(name)
    );

  if (missing.length > 0) {
    report.push(
      "\nMissing declarations:"
    );

    for (const name of missing) {
      report.push(
        `- ${name}`
      );
    }
  }

  // Help identify helper functions that may
  // contain additional metadata or transformations.

  report.push(
    "\nTop-level function declarations:"
  );

  report.push(
    functionNames.length
      ? functionNames.join(", ")
      : "None"
  );
}

// ============================================================
// 04. GENERATE EXTRACTION REPORT
// ============================================================

addHeading(
  "PERSONAL PORTFOLIO INLINE CONTENT"
);

report.push(
  "Existing content extracted from selected public page declarations."
);

report.push(
  "Application code was not executed."
);

report.push(
  "No database connection was established."
);

report.push(
  "No environment credentials were accessed."
);

for (
  const [file, declarations]
  of Object.entries(TARGET_FILES)
) {
  extractDeclarations(
    file,

    declarations
  );
}

// ============================================================
// 05. SAVE EXTRACTION REPORT
// ============================================================

fs.writeFileSync(
  OUTPUT_FILE,

  report.join("\n"),

  "utf8"
);

// ============================================================
// 06. TERMINAL SUMMARY
// ============================================================

console.log(
  "\n" + "=".repeat(70)
);

console.log(
  "INLINE CONTENT EXTRACTION COMPLETED"
);

console.log(
  "=".repeat(70) + "\n"
);

for (const item of summary) {
  console.log(
    `${item.file} | ${item.declaration} | ${item.lines} lines`
  );
}

console.log(
  "\nExtracted declarations:",
  summary.length
);

console.log(
  "\nOutput file:",
  OUTPUT_FILE
);

console.log(
  "\nExisting application files were not modified."
);

console.log(
  "No database operations were performed."
);

console.log(
  "No environment credentials were read."
);