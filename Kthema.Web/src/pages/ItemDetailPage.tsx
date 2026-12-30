import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Maximize2,
  X,
} from 'lucide-react';
import { useKthemaStore } from '../store/kthemaStore';

export function ItemDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { items, updateItemStatus } = useKthemaStore();
  const item = items.find((i) => i.id === id) ?? items[0];

  const [showClaimForm, setShowClaimForm] = useState(false);
  const [proofNote, setProofNote] = useState('');
  const [claimed, setClaimed] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  if (!item) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
        Nuk u gjet asnjë shpallje.
      </div>
    );
  }

  const handleClaimSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!proofNote.trim()) return;
    if (item.status === 'OPEN') {
      updateItemStatus(item.id, 'CLAIMED');
    }
    setClaimed(true);
    setShowClaimForm(false);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Kthehu te lista
        </Link>

        <span className="text-xs font-medium text-slate-500">
          Referenca #{item.id}
        </span>
      </div>

      <article className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
        <div className="border-b border-slate-200/80 px-6 py-6 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-semibold ${
                  item.type === 'FOUND'
                    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20'
                    : 'bg-amber-50 text-amber-700 ring-1 ring-amber-600/20'
                }`}
              >
                {item.type === 'FOUND' ? 'I gjetur' : 'I humbur'}
              </span>
              <span className="inline-flex items-center rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                {item.status}
              </span>
            </div>

            <span className="text-xs font-medium text-slate-500">
              Kategoria: <strong className="font-semibold text-slate-700">{item.category}</strong>
            </span>
          </div>

          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {item.title}
          </h1>
        </div>

        <div className="p-6 sm:p-8">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className={item.imageUrl ? 'space-y-6 lg:col-span-7' : 'space-y-6 lg:col-span-12'}>
              {item.imageUrl && (
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="group relative block aspect-[4/3] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-50 text-left"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                  <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg bg-slate-900/80 px-2.5 py-1.5 text-xs font-medium text-white backdrop-blur-xs">
                    <Maximize2 className="h-3.5 w-3.5" />
                    Zmadho
                  </span>
                </button>
              )}

              <div>
                <h2 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                  Përshkrimi
                </h2>
                <p className="mt-2 text-sm leading-7 text-slate-700 sm:text-[15px]">
                  {item.description}
                </p>
              </div>
            </div>

            <aside className="space-y-5 lg:col-span-5">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-5">
                <h2 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                  Të dhënat e njoftimit
                </h2>

                <dl className="mt-4 space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    <div>
                      <dt className="text-xs text-slate-500">Lokacioni</dt>
                      <dd className="font-medium text-slate-900">{item.location}</dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    <div>
                      <dt className="text-xs text-slate-500">Data e ngjarjes</dt>
                      <dd className="font-medium text-slate-900">{item.dateOccurred}</dd>
                    </div>
                  </div>

                  {item.organizationName && (
                    <div className="flex items-start gap-3">
                      <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                      <div>
                        <dt className="text-xs text-slate-500">Organizata</dt>
                        <dd className="font-medium text-slate-900">{item.organizationName}</dd>
                      </div>
                    </div>
                  )}
                </dl>
              </div>

              {claimed && (
                <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    Kërkesa për verifikim u dërgua dhe statusi u kalua në <strong>CLAIMED</strong>.
                  </span>
                </div>
              )}

              {!claimed && item.status === 'OPEN' && (
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => setShowClaimForm((prev) => !prev)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-slate-800"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    {item.type === 'FOUND' ? 'Kërko këtë send' : 'Kam informacion / E gjeta'}
                  </button>
                  <p className="text-xs leading-relaxed text-slate-500">
                    Verifikimi bëhet pa ndarë numra dokumentesh ose të dhëna të ndjeshme personale.
                  </p>
                </div>
              )}
            </aside>
          </div>

          {showClaimForm && (
            <form
              onSubmit={handleClaimSubmit}
              className="mt-8 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-5"
            >
              <label className="block text-sm font-semibold text-slate-800">
                Detaj verifikues
              </label>
              <p className="text-xs text-slate-500">
                Mos shkruani numra dokumentesh apo informacione sensitive.
              </p>
              <textarea
                rows={3}
                value={proofNote}
                onChange={(e) => setProofNote(e.target.value)}
                placeholder="p.sh. Ngjyra e varëses, shenja të veçanta ose përmbajtja e xhepit të jashtëm..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
              />
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowClaimForm(false)}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Anulo
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                >
                  Dërgo kërkesën
                </button>
              </div>
            </form>
          )}
        </div>
      </article>

      {lightboxOpen && item.imageUrl && (
        <div
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-slate-900 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Mbyll foton"
              className="absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-slate-950/75 text-white transition hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={item.imageUrl}
              alt={item.title}
              className="max-h-[85vh] w-full object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}