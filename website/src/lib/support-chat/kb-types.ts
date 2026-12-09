export type KbChunk = {
  id: string;
  locale: string;
  title: string;
  source: string;
  text: string;
};

export type KbIndexFile = {
  version: 1;
  generatedAt: string;
  chunks: KbChunk[];
};

/** Manual Q&A row used at retrieval time (matches `support_kb_entry`). */
export type SupportKbEntryRow = {
  id: string;
  locale: string | null;
  question: string;
  answer: string;
};
