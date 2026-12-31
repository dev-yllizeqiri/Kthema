export type ItemKind = "ALL" | "LOST" | "FOUND";

export interface SearchableItem {
  id: string | number;
  title?: string;
  description?: string;
  municipality?: string;
  category?: string;
  type?: string;
  createdAt?: string;
}

export interface SearchFilters {
  query: string;
  kind: ItemKind;
  municipality?: string;
}

const normalizeText = (value = "") =>
  value
    .toLowerCase()
    .replace(/ë/g, "e")
    .replace(/ç/g, "c")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

export function filterKthemaItems<T extends SearchableItem>(
  items: T[],
  filters: SearchFilters
): T[] {
  const q = normalizeText(filters.query);
  const muni = normalizeText(filters.municipality ?? "");

  return items.filter((item) => {
    const rawType = (item.type ?? "").toUpperCase();
    if (filters.kind === "LOST" && !rawType.includes("LOST") && !rawType.includes("HUMB")) {
      return false;
    }
    if (filters.kind === "FOUND" && !rawType.includes("FOUND") && !rawType.includes("GJET")) {
      return false;
    }

    if (muni && muni !== "all" && normalizeText(item.municipality) !== muni) {
      return false;
    }

    if (!q) return true;

    const haystack = normalizeText(
      [item.title, item.description, item.municipality, item.category]
        .filter(Boolean)
        .join(" ")
    );

    return q.split(/\s+/).every((token) => haystack.includes(token));
  });
}
