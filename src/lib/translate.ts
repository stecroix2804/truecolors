import "server-only";

/**
 * Translates English texts into French with DeepL, if DEEPL_API_KEY is set.
 * Free keys (ending in ":fx") use DeepL's free API. Returns null if translation is unavailable,
 * so callers simply keep the French fields as they are.
 */
export async function translateToFrench(texts: string[]): Promise<string[] | null> {
  const key = process.env.DEEPL_API_KEY;
  if (!key || texts.length === 0) return null;
  const host = key.endsWith(":fx") ? "https://api-free.deepl.com" : "https://api.deepl.com";
  try {
    const res = await fetch(`${host}/v2/translate`, {
      method: "POST",
      headers: { Authorization: `DeepL-Auth-Key ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ text: texts, source_lang: "EN", target_lang: "FR", preserve_formatting: true }),
    });
    if (!res.ok) {
      console.error("DeepL error:", res.status, await res.text());
      return null;
    }
    const data = (await res.json()) as { translations: { text: string }[] };
    return data.translations.map((t) => t.text);
  } catch (e) {
    console.error("DeepL error:", e);
    return null;
  }
}

/**
 * Fills the French version of each field from the English one when the French one is empty,
 * or for every field when force is true. Mutates and returns row.
 */
export async function fillFrench<T extends Record<string, unknown>>(row: T, fields: string[], force: boolean): Promise<T> {
  const todo = fields.filter((f) => {
    const en = String(row[`${f}_en`] ?? "").trim();
    const fr = String(row[`${f}_fr`] ?? "").trim();
    return en && (force || !fr);
  });
  const out = await translateToFrench(todo.map((f) => String(row[`${f}_en`])));
  if (out) todo.forEach((f, i) => ((row as Record<string, unknown>)[`${f}_fr`] = out[i]));
  return row;
}
