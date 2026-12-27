import {
  existsSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
} from "node:fs";

import path from "node:path";

// ============================================================
// Configuration
// ============================================================

const ROOT = process.cwd();

const EXPECTED_RECORDS = 104;

const OUTPUT_DIRECTORY = path.join(
  ROOT,
  "supabase",
  "migration-output"
);

const IMPORT_FILE = path.join(
  OUTPUT_DIRECTORY,
  "import-portfolio-drafts.sql"
);

const PUBLICATION_FILE = path.join(
  OUTPUT_DIRECTORY,
  "publish-portfolio-content.sql"
);

// ============================================================
// Validate Original Migration File
// ============================================================

if (!existsSync(IMPORT_FILE)) {
  console.error(
    "ERROR: Original portfolio migration SQL was not found."
  );

  console.error(IMPORT_FILE);

  process.exit(1);
}

const originalSQL = readFileSync(
  IMPORT_FILE,
  "utf8"
);

// ============================================================
// Extract Original Migration Records
// ============================================================

const migrationPattern =
  /(\bWITH\s+incoming\s*\(\s*collection\s*,\s*entry_key\s*,\s*data\s*,\s*sort_order\s*\)\s+AS\s*\([\s\S]*?\))\s*,\s*inserted\s+AS\s*\(/i;

const match = originalSQL.match(
  migrationPattern
);

if (!match) {
  console.error(
    "ERROR: Unable to identify the original migration records."
  );

  console.error(
    "No publication SQL was generated."
  );

  process.exit(1);
}

const incomingRecords = match[1];

// ============================================================
// Generate Safe Publication Query
// ============================================================

const publicationSQL = `
-- ============================================================
-- PERSONAL PORTFOLIO
-- INITIAL CONTENT PUBLICATION
-- ============================================================
--
-- Review the original migration preview before running.
--
-- This query publishes only unchanged imported drafts.
--
-- Publicly published data becomes accessible through the
-- public portfolio database policies.
--
-- Existing published records are not overwritten.
-- Draft records are preserved.
--
-- ============================================================

BEGIN;

SET LOCAL standard_conforming_strings = on;

${incomingRecords},

-- ============================================================
-- Match Existing Drafts Against Original Migration
-- ============================================================

eligible AS (

  SELECT

    draft.collection,

    draft.entry_key,

    draft.data,

    draft.sort_order

  FROM public.portfolio_content AS draft

  INNER JOIN incoming AS source

    ON draft.collection = source.collection

    AND draft.entry_key = source.entry_key

    AND draft.data = source.data::jsonb

    AND draft.sort_order = source.sort_order

  WHERE draft.state = 'draft'

),

-- ============================================================
-- Publish Validated Content
-- ============================================================

published AS (

  INSERT INTO public.portfolio_content (

    collection,

    entry_key,

    state,

    data,

    sort_order,

    published_at

  )

  SELECT

    eligible.collection,

    eligible.entry_key,

    'published',

    eligible.data,

    eligible.sort_order,

    NOW()

  FROM eligible

  WHERE

    (SELECT COUNT(*) FROM incoming)
      = ${EXPECTED_RECORDS}

    AND

    (SELECT COUNT(*) FROM eligible)
      = ${EXPECTED_RECORDS}

  ON CONFLICT (

    collection,

    entry_key,

    state

  )

  DO NOTHING

  RETURNING collection, entry_key

)

-- ============================================================
-- Publication Summary
-- ============================================================

SELECT

  ${EXPECTED_RECORDS}
    AS expected_records,

  (SELECT COUNT(*) FROM incoming)
    AS original_records,

  (SELECT COUNT(*) FROM eligible)
    AS matching_drafts,

  (SELECT COUNT(*) FROM published)
    AS newly_published_records;

COMMIT;

-- ============================================================
-- Verify Database Content
-- ============================================================

SELECT

  collection,

  state,

  COUNT(*) AS records

FROM public.portfolio_content

GROUP BY

  collection,

  state

ORDER BY

  collection,

  state;
`;

// ============================================================
// Save Generated SQL
// ============================================================

mkdirSync(
  OUTPUT_DIRECTORY,
  { recursive: true }
);

writeFileSync(
  PUBLICATION_FILE,
  publicationSQL.trim() + "\n",
  "utf8"
);

// ============================================================
// Completion Report
// ============================================================

console.log(
  "\n" + "=".repeat(65)
);

console.log(
  "PORTFOLIO PUBLICATION PREPARATION COMPLETE"
);

console.log(
  "=".repeat(65)
);

console.log(
  "\nExpected migration records:",
  EXPECTED_RECORDS
);

console.log(
  "\nPublication SQL file:"
);

console.log(
  PUBLICATION_FILE
);

console.log(
  "\nSafety guarantees:"
);

console.log(
  "✓ Original migration records reused"
);

console.log(
  "✓ Unchanged drafts required"
);

console.log(
  "✓ Existing drafts preserved"
);

console.log(
  "✓ Existing published records protected"
);

console.log(
  "✓ Duplicate publications prevented"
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
  "\nReview the generated SQL before executing it."
);