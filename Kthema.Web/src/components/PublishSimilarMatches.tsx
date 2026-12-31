import React, { useMemo } from "react";
import { filterKthemaItems, type SearchableItem } from "../utils/searchItems";

interface PublishSimilarMatchesProps {
  items: SearchableItem[];
  title: string;
  municipality: string;
  type: "LOST" | "FOUND";
  onOpenItem?: (item: SearchableItem) => void;
  onApplyDraftFromItem?: (item: SearchableItem) => void;
}

export const PublishSimilarMatches: React.FC<PublishSimilarMatchesProps> = ({
  items,
  title,
  municipality,
  type,
  onOpenItem,
  onApplyDraftFromItem,
}) => {
  const oppositeKind = type === "LOST" ? "FOUND" : "LOST";

  const oppositeMatches = useMemo(() => {
    if (title.trim().length < 2) return [];
    return filterKthemaItems(items, {
      query: title,
      kind: oppositeKind,
      municipality,
    }).slice(0, 3);
  }, [items, title, oppositeKind, municipality]);

  const sameKindDuplicates = useMemo(() => {
    if (title.trim().length < 3) return [];
    return filterKthemaItems(items, {
      query: title,
      kind: type,
      municipality,
    }).slice(0, 2);
  }, [items, title, type, municipality]);

  if (oppositeMatches.length === 0 && sameKindDuplicates.length === 0) {
    return null;
  }

  return (
    <div className="mt-3 space-y-3 rounded-xl border border-amber-300/70 bg-amber-50/70 p-3 text-sm">
      {oppositeMatches.length > 0 && (
        <div>
          <p className="font-medium text-amber-950">
            {type === "LOST"
              ? "U gjetën shpallje „Të gjetura“ që përputhen:"
              : "U gjetën shpallje „Të humbura“ që përputhen:"}
          </p>
          <ul className="mt-2 space-y-2">
            {oppositeMatches.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-white px-3 py-2"
              >
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium text-gray-900">
                    {item.title || "Pa titull"}
                  </div>
                  <div className="text-xs text-gray-600">
                    {[item.municipality, item.category].filter(Boolean).join(" • ")}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {onApplyDraftFromItem && (
                    <button
                      type="button"
                      onClick={() => onApplyDraftFromItem(item)}
                      className="rounded-md border px-2.5 py-1 text-xs font-medium hover:bg-gray-50"
                    >
                      Kopjo detajet
                    </button>
                  )}
                  {onOpenItem && (
                    <button
                      type="button"
                      onClick={() => onOpenItem(item)}
                      className="rounded-md bg-gray-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-gray-800"
                    >
                      Shiko shpalljen
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {sameKindDuplicates.length > 0 && (
        <div className="border-t border-amber-200 pt-2 text-xs text-amber-900">
          <span className="font-medium">Kujdes për dublikim: </span>
          Ekzistojnë tashmë {sameKindDuplicates.length} shpallje të ngjashme të të njëjtit lloj (
          {sameKindDuplicates.map((x) => x.title).filter(Boolean).join(", ")}).
        </div>
      )}
    </div>
  );
};
