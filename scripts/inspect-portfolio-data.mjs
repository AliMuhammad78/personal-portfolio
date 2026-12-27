import fs from "node:fs";

import path from "node:path";

// ============================================================
// 01. PROJECT CONFIGURATION
// ============================================================

const ROOT = process.cwd();

const DATA_DIRECTORY = path.join(
  ROOT,
  "src",
  "data"
);

const PUBLIC_DIRECTORY = path.join(
  ROOT,
  "public"
);

const DATA_FILES = [
  "projects.json",
  "certificates.json",
  "profile.json",
  "playlists.json",
];

const PAGE_FILES = [
  "src/app/page.tsx",
  "src/app/skills/page.tsx",
  "src/app/education/page.tsx",
  "src/app/experience/page.tsx",
  "src/app/contact/page.tsx",
  "src/app/projects/[slug]/page.tsx",
  "src/app/certifications/page.tsx",
  "src/app/learning/page.tsx",
];

// ============================================================
// 02. CONSOLE HEADING
// ============================================================

function heading(title) {
  console.log("\n" + "=".repeat(72));

  console.log(title);

  console.log("=".repeat(72));
}

// ============================================================
// 03. JSON DATA TYPE DETECTION
// ============================================================

function getValueType(value) {
  if (value === null) {
    return "null";
  }

  if (Array.isArray(value)) {
    return "array";
  }

  return typeof value;
}

// ============================================================
// 04. INSPECT JSON STRUCTURE
// ============================================================

// Inspects field names, value types and array sizes.
//
// Does not print actual personal information,
// passwords, credentials or document contents.

function inspectStructure(
  value,
  currentPath = "$",
  structure = new Map(),
  depth = 0
) {
  if (depth > 7) {
    return structure;
  }

  let entry = structure.get(
    currentPath
  );

  if (!entry) {
    entry = {
      types: new Set(),

      occurrences: 0,

      arrayLengths: [],
    };

    structure.set(
      currentPath,
      entry
    );
  }

  const type =
    getValueType(value);

  entry.types.add(type);

  entry.occurrences += 1;

  if (Array.isArray(value)) {
    entry.arrayLengths.push(
      value.length
    );

    for (const item of value) {
      inspectStructure(
        item,
        `${currentPath}[]`,
        structure,
        depth + 1
      );
    }
  } else if (
    value !== null &&
    typeof value === "object"
  ) {
    for (const [key, child] of Object.entries(value)) {
      inspectStructure(
        child,
        `${currentPath}.${key}`,
        structure,
        depth + 1
      );
    }
  }

  return structure;
}

// ============================================================
// 05. PRINT STRUCTURE SUMMARY
// ============================================================

function printStructure(data) {
  const structure =
    inspectStructure(data);

  for (const [field, details] of structure) {
    let output =
      `${field}: ${Array.from(
        details.types
      ).join(" | ")}`;

    if (
      details.arrayLengths.length > 0
    ) {
      const min =
        Math.min(
          ...details.arrayLengths
        );

      const max =
        Math.max(
          ...details.arrayLengths
        );

      output += min === max
        ? ` [${min} items]`
        : ` [${min}–${max} items]`;
    }

    console.log(output);
  }
}

// ============================================================
// 06. COUNT CATEGORY DISTRIBUTIONS
// ============================================================

function countByField(
  items,
  field
) {
  const counts =
    Object.create(null);

  for (const item of items) {
    const value =
      typeof item?.[field] === "string"
        ? item[field]
        : "(not specified)";

    counts[value] =
      (counts[value] ?? 0) + 1;
  }

  return counts;
}

// ============================================================
// 07. INSPECT PROJECT DATA
// ============================================================

function inspectProjects(data) {
  if (!Array.isArray(data)) {
    return;
  }

  console.log(
    "\nTotal projects:",
    data.length
  );

  console.log(
    "Placement distribution:",
    JSON.stringify(
      countByField(
        data,
        "placement"
      )
    )
  );

  console.log(
    "Status distribution:",
    JSON.stringify(
      countByField(
        data,
        "status"
      )
    )
  );

  console.log(
    "Projects with GitHub links:",
    data.filter(
      (project) =>
        typeof project.github === "string" &&
        project.github.trim()
    ).length
  );

  console.log(
    "Projects with case studies:",
    data.filter(
      (project) =>
        project.caseStudy
    ).length
  );
}

// ============================================================
// 08. INSPECT CERTIFICATE DATA
// ============================================================

function inspectCertificates(data) {
  if (!Array.isArray(data)) {
    return;
  }

  const totalCourses =
    data.reduce(
      (total, group) =>
        total +
        (
          Array.isArray(group.courses)
            ? group.courses.length
            : 0
        ),

      0
    );

  console.log(
    "\nCertificate groups:",
    data.length
  );

  console.log(
    "Individual course records:",
    totalCourses
  );

  console.log(
    "Groups with a parent credential:",
    data.filter(
      (group) =>
        group.credential
    ).length
  );

  console.log(
    "Status distribution:",
    JSON.stringify(
      countByField(
        data,
        "status"
      )
    )
  );
}

// ============================================================
// 09. INSPECT ALL JSON FILES
// ============================================================

heading("PORTFOLIO JSON DATA STRUCTURE");

for (const file of DATA_FILES) {
  const filePath =
    path.join(
      DATA_DIRECTORY,
      file
    );

  heading(file);

  if (!fs.existsSync(filePath)) {
    console.log(
      "File not found."
    );

    continue;
  }

  try {
    const data = JSON.parse(
      fs.readFileSync(
        filePath,
        "utf8"
      )
    );

    console.log(
      "Root type:",
      getValueType(data)
    );

    printStructure(data);

    if (file === "projects.json") {
      inspectProjects(data);
    }

    if (file === "certificates.json") {
      inspectCertificates(data);
    }

    if (
      file === "playlists.json" &&
      Array.isArray(data)
    ) {
      console.log(
        "\nTotal playlists:",
        data.length
      );
    }
  } catch (error) {
    console.log(
      "Unable to inspect JSON:",
      error.message
    );
  }
}

// ============================================================
// 10. INSPECT INLINE PAGE DATA
// ============================================================

// Reports potentially relevant variable declarations
// without printing the actual source code.

heading("PUBLIC PAGE DATA DECLARATIONS");

for (const relativePath of PAGE_FILES) {
  const filePath =
    path.join(
      ROOT,
      relativePath
    );

  console.log(
    "\nFILE:",
    relativePath
  );

  if (!fs.existsSync(filePath)) {
    console.log("Not found.");

    continue;
  }

  const source =
    fs.readFileSync(
      filePath,
      "utf8"
    );

  console.log(
    "Lines:",
    source.split(/\r?\n/).length
  );

  const declarations =
    Array.from(
      source.matchAll(
        /^(?:export\s+)?(?:const|let)\s+([A-Za-z_$][\w$]*)/gm
      ),

      (match) =>
        match[1]
    );

  console.log(
    "Top-level variables:",
    declarations.length
      ? declarations.join(", ")
      : "None detected"
  );
}

// ============================================================
// 11. INSPECT PUBLIC WEBSITE ASSETS
// ============================================================

heading("PUBLIC ASSET SUMMARY");

const assetCounts =
  Object.create(null);

let totalFiles = 0;

function inspectAssets(
  directory
) {
  const entries =
    fs.readdirSync(
      directory,

      {
        withFileTypes: true,
      }
    );

  for (const entry of entries) {
    const fullPath =
      path.join(
        directory,
        entry.name
      );

    if (entry.isSymbolicLink()) {
      continue;
    }

    if (entry.isDirectory()) {
      inspectAssets(fullPath);

      continue;
    }

    if (!entry.isFile()) {
      continue;
    }

    const relativePath =
      path.relative(
        PUBLIC_DIRECTORY,
        fullPath
      );

    const parts =
      relativePath.split(
        path.sep
      );

    const category =
      parts.length > 1
        ? parts[0]
        : "(root)";

    const extension =
      path.extname(entry.name)
        .toLowerCase() ||
      "(no extension)";

    const key =
      `${category} | ${extension}`;

    assetCounts[key] =
      (assetCounts[key] ?? 0) + 1;

    totalFiles += 1;
  }
}

if (
  fs.existsSync(PUBLIC_DIRECTORY)
) {
  inspectAssets(
    PUBLIC_DIRECTORY
  );

  for (
    const [category, count]
    of Object.entries(assetCounts)
  ) {
    console.log(
      `${category}: ${count} files`
    );
  }

  console.log(
    "\nTotal public files:",
    totalFiles
  );
} else {
  console.log(
    "Public directory not found."
  );
}

// ============================================================
// 12. COMPLETION
// ============================================================

heading("INSPECTION COMPLETED");

console.log(
  "No files were modified."
);

console.log(
  "No database connection was established."
);

console.log(
  "No environment credentials were read."
);