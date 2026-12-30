import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, Search } from 'lucide-react';
import { useKthemaStore } from '../store/kthemaStore';
import type { ItemType } from '../types';

export function HomePage() {
  const { items, locations } = useKthemaStore();
  const [filter, setFilter] = useState<'ALL' | ItemType>('ALL');
  const [locationFilter, setLocationFilter] = useState<string>('ALL');
  const [query, setQuery] = useState('');

  const filtered = items.filter((item) => {
    const matchesType = filter === 'ALL' || item.type === filter;
    const matchesLocation = locationFilter === 'ALL' || item.location === locationFilter;
    const matchesQuery =
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.location.toLowerCase().includes(query.toLowerCase()) ||
      item.description.toLowerCase().includes(query.toLowerCase());
    return matchesType && matchesLocation && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Sende të humbura dhe të gjetura</h1>
          <p className="mt-1 text-sm text-slate-600">
            Kërko njoftimet e fundit ose publiko një send të ri në Kthema.
          </p>
        </div>
        <Link
          to="/publish"
          className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          + Publiko njoftim
        </Link>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Kërko sipas titullit ose lokacionit..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
          >
            <option value="ALL">Të gjitha lokacionet</option>
            {locations
              .filter((loc) => loc.isActive)
              .map((loc) => (
                <option key={loc.id} value={loc.name}>
                  {loc.name}
                </option>
              ))}
          </select>
        </div>

        <div className="flex gap-2">
          {(['ALL', 'LOST', 'FOUND'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-lg px-3.5 py-2 text-sm font-medium ${
                filter === tab
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {tab === 'ALL' ? 'Të gjitha' : tab === 'LOST' ? 'Të humbura' : 'Të gjetura'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((item) => (
          <Link
            key={item.id}
            to={`/items/${item.id}`}
            className="rounded-xl border border-slate-200 bg-white p-5 transition hover:border-blue-300 hover:shadow-sm"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    item.type === 'FOUND'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {item.type === 'FOUND' ? 'I gjetur' : 'I humbur'}
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                  {item.status}
                </span>
              </div>
              <span className="text-xs text-slate-500">{item.category}</span>
            </div>

            <h2 className="mt-3 text-lg font-semibold text-slate-900">{item.title}</h2>
            <p className="mt-1 line-clamp-2 text-sm text-slate-600">{item.description}</p>

            <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {item.location}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {item.dateOccurred}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}