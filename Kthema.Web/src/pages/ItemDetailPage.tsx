import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Building2, Calendar, CheckCircle2, MapPin, ShieldCheck } from 'lucide-react';
import { useKthemaStore } from '../store/kthemaStore';

export function ItemDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { items, updateItemStatus } = useKthemaStore();
  const item = items.find((i) => i.id === id) ?? items[0];

  const [showClaimForm, setShowClaimForm] = useState(false);
  const [proofNote, setProofNote] = useState('');
  const [claimed, setClaimed] = useState(false);

  if (!item) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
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
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Kthehu te lista
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              item.type === 'FOUND'
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-amber-100 text-amber-800'
            }`}
          >
            {item.type === 'FOUND' ? 'I gjetur' : 'I humbur'}
          </span>
          <span className="text-xs font-medium text-slate-500">
            Kategoria: {item.category} · Statusi: {item.status}
          </span>
        </div>

        <h1 className="mt-4 text-2xl font-bold text-slate-900">{item.title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">{item.description}</p>

        <div className="mt-6 grid gap-3 border-t border-slate-100 pt-5 text-sm text-slate-600 sm:grid-cols-3">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-slate-400" />
            <span>{item.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-slate-400" />
            <span>{item.dateOccurred}</span>
          </div>
          {item.organizationName && (
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-slate-400" />
              <span>{item.organizationName}</span>
            </div>
          )}
        </div>

        {claimed && (
          <div className="mt-6 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4" />
            Kërkesa për verifikim u dërgua dhe statusi u kalua në CLAIMED.
          </div>
        )}

        {!claimed && item.status === 'OPEN' && (
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setShowClaimForm((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              <ShieldCheck className="h-4 w-4" />
              {item.type === 'FOUND' ? 'Kërko këtë send' : 'Kam informacion / E gjeta'}
            </button>
          </div>
        )}

        {showClaimForm && (
          <form onSubmit={handleClaimSubmit} className="mt-5 space-y-3 rounded-xl bg-slate-50 p-4">
            <label className="block text-sm font-medium text-slate-700">
              Detaj verifikues (pa numra dokumentesh apo të dhëna sensitive)
            </label>
            <textarea
              rows={3}
              value={proofNote}
              onChange={(e) => setProofNote(e.target.value)}
              placeholder="p.sh. Çfarë ngjyre ka varësja ose çfarë ndodhet në xhepin e jashtëm..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowClaimForm(false)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700"
              >
                Mbyll
              </button>
              <button
                type="submit"
                className="rounded-lg bg-slate-900 px-4 py-1.5 text-sm font-medium text-white hover:bg-slate-800"
              >
                Dërgo kërkesën
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}