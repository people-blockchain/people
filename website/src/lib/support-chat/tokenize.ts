/** Lowercase tokens of letters/digits; CJK runs also emit overlapping 2-grams. */
export function tokenize(text: string): string[] {
  const out: string[] = [];
  const src = text.normalize("NFKC").toLowerCase();
  const parts = src.split(/[^\p{L}\p{N}]+/u);
  for (const part of parts) {
    if (!part) continue;
    if (part.length >= 2) out.push(part);
    else if (/^\p{N}$/u.test(part)) out.push(part);
    const cjk = part.match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]+/gu);
    if (!cjk) continue;
    for (const run of cjk) {
      if (run.length === 1) out.push(run);
      for (let i = 0; i < run.length - 1; i += 1) out.push(run.slice(i, i + 2));
    }
  }
  return out;
}

export function termFreq(tokens: string[]): Map<string, number> {
  const tf = new Map<string, number>();
  for (const t of tokens) tf.set(t, (tf.get(t) ?? 0) + 1);
  return tf;
}
