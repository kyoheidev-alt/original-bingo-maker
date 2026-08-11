import Papa from "papaparse";

/** テキストエリア（1行1項目）から項目配列を抽出 */
export function parseTextItems(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

/** CSV（1列目）から項目を読み込み */
export function parseCsvItems(csvText: string): string[] {
  const result = Papa.parse<string[]>(csvText, {
    skipEmptyLines: true,
  });

  const items: string[] = [];
  for (const row of result.data) {
    if (!row || row.length === 0) continue;
    const value = String(row[0] ?? "").trim();
    if (value) items.push(value);
  }
  return items;
}

export function dedupePreserveOrder(items: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of items) {
    if (seen.has(item)) continue;
    seen.add(item);
    result.push(item);
  }
  return result;
}

/** 重複している項目を出現順で返す（重複なしなら空配列） */
export function findDuplicateItems(items: string[]): string[] {
  const seen = new Set<string>();
  const dupes = new Set<string>();
  for (const item of items) {
    if (seen.has(item)) dupes.add(item);
    else seen.add(item);
  }
  return Array.from(dupes);
}
