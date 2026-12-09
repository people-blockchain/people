/** Lowercase tokens of letters/digits; CJK runs also emit overlapping 2-grams. */

const CYR_SUFFIX =
  /(ами|ями|ого|ему|ому|ыми|ими|ая|ое|ые|ие|ой|ый|ий|ов|ев|ей|ом|ем|ах|ях|ам|ям|ую|юю|ия|ии|ию|ку|ке|ки|ок|ек)$/u;

/** Light stem for Russian/Ukrainian inflected forms so queries match sale facts. */
export function stemCyrillic(token: string): string {
  if (token.length < 5) return token;
  const stemmed = token.replace(CYR_SUFFIX, "");
  if (stemmed.length >= 4) return stemmed;
  return token.slice(0, Math.min(5, token.length));
}

export function tokenize(text: string): string[] {
  const out: string[] = [];
  const src = text.normalize("NFKC").toLowerCase();
  const parts = src.split(/[^\p{L}\p{N}]+/u);
  for (const part of parts) {
    if (!part) continue;
    if (part.length >= 2) {
      out.push(part);
      if (/^[а-яёїієґ]{5,}$/u.test(part)) {
        const stem = stemCyrillic(part);
        if (stem !== part) out.push(stem);
        if (part.length >= 6) out.push(part.slice(0, 5));
      }
    } else if (/^\p{N}$/u.test(part)) out.push(part);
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
