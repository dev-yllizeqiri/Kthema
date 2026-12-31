import React from "react";
import type { ItemKind } from "../utils/searchItems";

interface SearchBarProps {
  query: string;
  kind: ItemKind;
  municipality?: string;
  municipalities?: string[];
  placeholder?: string;
  onQueryChange: (value: string) => void;
  onKindChange: (kind: ItemKind) => void;
  onMunicipalityChange?: (value: string) => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  query,
  kind,
  municipality = "all",
  municipalities = [],
  placeholder = "Kërko produkt të humbur ose gjetur (p.sh. çelësa, kuletë, Prishtinë)...",
  onQueryChange,
  onKindChange,
  onMunicipalityChange,
}) => {
  return (
    <div className="flex flex-col gap-2 md:flex-row md:items-center">
      <div className="relative flex-1">
        <input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder={placeholder}
          aria-label="Kërko produkte të humbura ose të gjetura"
          className="w-full rounded-lg border px-3 py-2 pr-9 text-sm"
        />
        {query && (
          <button
            type="button"
            onClick={() => onQueryChange("")}
            aria-label="Pastro kërkimin"
            className="absolute right-2 top-1/2 -translate-y-1/2 text-xs opacity-70 hover:opacity-100"
          >
            ✕
          </button>
        )}
      </div>

      <div className="flex gap-1">
        {(
          [
            ["ALL", "Të gjitha"],
            ["LOST", "Të humbura"],
            ["FOUND", "Të gjetura"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => onKindChange(value)}
            className={`rounded-lg border px-3 py-2 text-xs font-medium ${
              kind === value ? "bg-black text-white" : "bg-transparent"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {onMunicipalityChange && municipalities.length > 0 && (
        <select
          value={municipality}
          onChange={(e) => onMunicipalityChange(e.target.value)}
          aria-label="Filtro sipas komunës"
          className="rounded-lg border px-3 py-2 text-sm"
        >
          <option value="all">Të gjitha komunat</option>
          {municipalities.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      )}
    </div>
  );
};