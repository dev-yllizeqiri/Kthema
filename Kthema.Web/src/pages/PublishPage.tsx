import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PublishSimilarMatches } from "../components/PublishSimilarMatches";
import type { ItemKind, SearchableItem } from "../utils/searchItems";

const KOSOVO_MUNICIPALITIES = [
  "Komuna e Prishtinës",
  "Komuna e Prizrenit",
  "Komuna e Pejës",
  "Komuna e Gjakovës",
  "Komuna e Gjilanit",
  "Komuna e Ferizajt",
  "Komuna e Mitrovicës së Jugut",
  "Komuna e Mitrovicës së Veriut",
  "Komuna e Vushtrrisë",
  "Komuna e Podujevës",
  "Komuna e Suharekës",
  "Komuna e Rahovecit",
  "Komuna e Malishevës",
  "Komuna e Lipjanit",
  "Komuna e Fushë Kosovës",
  "Komuna e Drenasit",
  "Komuna e Skënderajt",
  "Komuna e Istogut",
  "Komuna e Klinës",
  "Komuna e Deçanit",
  "Komuna e Kamenicës",
  "Komuna e Vitisë",
  "Komuna e Kaçanikut",
  "Komuna e Shtimes",
  "Komuna e Obiliqit",
  "Komuna e Dragashit",
] as const;

const DEFAULT_CATEGORIES = [
  "Dokumente & ID",
  "Çelësa",
  "Kuletë & Çanta",
  "Telefona & Elektronikë",
  "Rroba & Aksesorë",
  "Kafshë shtëpiake",
  "Të tjera",
] as const;

const STORAGE_KEY = "kthema_local_items";

function readLocalItems(): SearchableItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalItems(items: SearchableItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Injoro nëse storage është i bllokuar
  }
}

export const PublishPage: React.FC = () => {
  const navigate = useNavigate();

  const [items, setItems] = useState<SearchableItem[]>(() => readLocalItems());
  const [type, setType] = useState<Extract<ItemKind, "LOST" | "FOUND">>("LOST");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>(DEFAULT_CATEGORIES[0]);
  const [municipality, setMunicipality] = useState<string>(KOSOVO_MUNICIPALITIES[0]);
  const [locationDetail, setLocationDetail] = useState("");
  const [contactInfo, setContactInfo] = useState("");
  const [description, setDescription] = useState("");
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const allKnownItems = useMemo(() => {
    const fromStorage = readLocalItems();
    const map = new Map<string | number, SearchableItem>();
    for (const entry of [...items, ...fromStorage]) {
      map.set(entry.id, entry);
    }
    return Array.from(map.values());
  }, [items]);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Zgjidhni një skedar imazhi (JPG, PNG, WEBP).");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhotoPreview(reader.result);
        setError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setPhotoPreview(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (title.trim().length < 2) {
      setError("Shkruani një titull të qartë për shpalljen.");
      return;
    }

    if (description.trim().length < 5) {
      setError("Shtoni një përshkrim të shkurtër (të paktën 5 karaktere).");
      return;
    }

    setIsSubmitting(true);

    const newItem: SearchableItem & {
      locationDetail?: string;
      contactInfo?: string;
      photoUrl?: string | null;
    } = {
      id: Date.now(),
      title: title.trim(),
      description: description.trim(),
      municipality,
      category,
      type,
      locationDetail: locationDetail.trim(),
      contactInfo: contactInfo.trim(),
      photoUrl: photoPreview,
      createdAt: new Date().toISOString(),
    };

    try {
      const apiBase = import.meta.env.VITE_API_BASE_URL as string | undefined;
      const token = localStorage.getItem("kthema_token");

      if (apiBase) {
        const res = await fetch(`${apiBase.replace(/\/+$/, "")}/Items`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify(newItem),
        });

        if (res.ok) {
          const created = (await res.json().catch(() => null)) as SearchableItem | null;
          const finalId = created?.id ?? newItem.id;
          const updated = [{ ...newItem, id: finalId }, ...allKnownItems];
          setItems(updated);
          writeLocalItems(updated);
          setSuccessMessage("Shpallja u publikua me sukses.");
          navigate(`/items/${finalId}`);
          return;
        }
      }

      // Fallback i pastër lokal kur backend-i nuk është i lidhur ose nuk ka DB aktive
      const updated = [newItem, ...allKnownItems];
      setItems(updated);
      writeLocalItems(updated);
      setSuccessMessage("Shpallja u ruajt lokalisht për verifikim të frontend-it.");
      setTitle("");
      setLocationDetail("");
      setContactInfo("");
      setDescription("");
      setPhotoPreview(null);
    } catch {
      const updated = [newItem, ...allKnownItems];
      setItems(updated);
      writeLocalItems(updated);
      setSuccessMessage("API nuk u arrit; shpallja u ruajt lokalisht për verifikim.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Publiko shpallje</h1>
        <p className="mt-1 text-sm text-gray-600">
          Regjistro një send të humbur ose të gjetur dhe kontrollo automatikisht nëse ka përputhje.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
      >
        <div>
          <span className="block text-sm font-medium text-gray-800">Lloji i shpalljes</span>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setType("LOST")}
              className={`rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
                type === "LOST"
                  ? "border-gray-900 bg-gray-900 text-white"
                  : "border-gray-300 bg-white text-gray-800 hover:bg-gray-50"
              }`}
            >
              Produkt i humbur
            </button>
            <button
              type="button"
              onClick={() => setType("FOUND")}
              className={`rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
                type === "FOUND"
                  ? "border-gray-900 bg-gray-900 text-white"
                  : "border-gray-300 bg-white text-gray-800 hover:bg-gray-50"
              }`}
            >
              Produkt i gjetur
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="publish-title" className="block text-sm font-medium text-gray-800">
            Titulli
          </label>
          <input
            id="publish-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="p.sh. Çelësa makine, Kuletë e zezë, Pasaportë"
            className="mt-1.5 w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm focus:border-gray-900 focus:outline-none"
          />

          <PublishSimilarMatches
            items={allKnownItems}
            title={title}
            municipality={municipality}
            type={type}
            onOpenItem={(item) => navigate(`/items/${item.id}`)}
            onApplyDraftFromItem={(item) => {
              if (item.category) setCategory(item.category);
              if (item.municipality) setMunicipality(item.municipality);
              if (item.description && !description.trim()) {
                setDescription(item.description);
              }
            }}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="publish-category" className="block text-sm font-medium text-gray-800">
              Kategoria
            </label>
            <select
              id="publish-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm focus:border-gray-900 focus:outline-none"
            >
              {DEFAULT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="publish-municipality" className="block text-sm font-medium text-gray-800">
              Komuna
            </label>
            <select
              id="publish-municipality"
              value={municipality}
              onChange={(e) => setMunicipality(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm focus:border-gray-900 focus:outline-none"
            >
              {KOSOVO_MUNICIPALITIES.map((muni) => (
                <option key={muni} value={muni}>
                  {muni}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="publish-location" className="block text-sm font-medium text-gray-800">
              Vendi i saktë / lagjja
            </label>
            <input
              id="publish-location"
              type="text"
              value={locationDetail}
              onChange={(e) => setLocationDetail(e.target.value)}
              placeholder="p.sh. Sheshi Skënderbeu, Ulpianë"
              className="mt-1.5 w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm focus:border-gray-900 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="publish-contact" className="block text-sm font-medium text-gray-800">
              Kontakt (telefon ose email)
            </label>
            <input
              id="publish-contact"
              type="text"
              value={contactInfo}
              onChange={(e) => setContactInfo(e.target.value)}
              placeholder="p.sh. +383 44 000 000"
              className="mt-1.5 w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm focus:border-gray-900 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="publish-description" className="block text-sm font-medium text-gray-800">
            Përshkrimi
          </label>
          <textarea
            id="publish-description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Shenja dalluese, ora e përafërt, ngjyra ose detaje që ndihmojnë identifikimin..."
            className="mt-1.5 w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm focus:border-gray-900 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="publish-photo" className="block text-sm font-medium text-gray-800">
            Foto (opsionale)
          </label>
          <input
            id="publish-photo"
            type="file"
            accept="image/*"
            onChange={handlePhotoChange}
            className="mt-1.5 block w-full text-sm text-gray-600 file:mr-4 file:rounded-lg file:border-0 file:bg-gray-100 file:px-3.5 file:py-2 file:text-sm file:font-medium file:text-gray-800 hover:file:bg-gray-200"
          />

          {photoPreview && (
            <div className="mt-3 flex items-start gap-3">
              <img
                src={photoPreview}
                alt="Parashikimi i fotos"
                className="h-24 w-24 rounded-xl border object-cover"
              />
              <button
                type="button"
                onClick={handleRemovePhoto}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
              >
                Hiq foton
              </button>
            </div>
          )}
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {successMessage && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {successMessage}
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Anulo
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-xl bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-60"
          >
            {isSubmitting ? "Duke publikuar..." : "Publiko shpalljen"}
          </button>
        </div>
      </form>
    </section>
  );
};

export default PublishPage;