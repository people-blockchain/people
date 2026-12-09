-- AI support assistant: message source flag + team-editable knowledge-base rows.
-- Apply with drizzle migrate (do not run from this change set). Idempotent IF NOT EXISTS.
ALTER TABLE "support_message" ADD COLUMN IF NOT EXISTS "source" text;
CREATE TABLE IF NOT EXISTS "support_kb_entry" (
  "id" text PRIMARY KEY NOT NULL,
  "locale" text,
  "question" text NOT NULL,
  "answer" text NOT NULL,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "support_kb_entry_locale_idx" ON "support_kb_entry" ("locale");
