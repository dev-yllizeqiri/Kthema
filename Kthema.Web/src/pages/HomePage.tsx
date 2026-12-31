import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Calendar,
  Search,
  Plus,
  ArrowUpRight,
  Layers,
  Mail,
  Phone,
  Clock,
  Handshake,
  ShoppingBag,
  GraduationCap,
  Bus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useKthemaStore } from '../store/kthemaStore';
import type { ItemType } from '../types';

interface PartnerOrg {
  id: string;
  name: string;
  roleLabel: string;
  city: string;
  badgeClass: string;
  icon: 'mall' | 'college' | 'bus';
}

const PARTNERS: PartnerOrg[] = [
  {
    id: 'prishtina-mall',
    name: 'Komuna e Prishtinës',
    roleLabel: 'Partner zyrtar',
    city: 'Prishtinë',
    badgeClass: 'from-blue-600 to-indigo-600',
    icon: 'mall',
  },
  {
    id: 'universum',
    name: 'Kolegji Universum',
    roleLabel: 'Bashkëpunim akademik',
    city: 'Prishtinë',
    badgeClass: 'from-slate-800 to-slate-950',
    icon: 'college',
  },
  {
    id: 'bus-station',
    name: 'Stacioni i Autobusëve',
    roleLabel: 'Pikë grumbullimi',
    city: 'Prishtinë',
    badgeClass: 'from-emerald-600 to-teal-700',
    icon: 'bus',
  },
];

function PartnerLogo({ icon, badgeClass }: { icon: PartnerOrg['icon']; badgeClass: string }) {
  return (
    <div
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${badgeClass} text-white shadow-xs`}
    >
      {icon === 'mall' && <ShoppingBag className="h-5 w-5" />}
      {icon === 'college' && <GraduationCap className="h-5 w-5" />}
      {icon === 'bus' && <Bus className="h-5 w-5" />}
    </div>
  );
}

export function HomePage() {
  const { user } = useAuth();
  const { items, locations } = useKthemaStore();
  const [filter, setFilter] = useState<'ALL' | ItemType>('ALL');
  const [locationFilter, setLocationFilter] = useState<string>('ALL');
  const [query, setQuery] = useState('');

  const isUserView = user?.role?.toUpperCase() === 'USER';
  const lostCount = items.filter((i) => i.type === 'LOST').length;
  const foundCount = items.filter((i) => i.type === 'FOUND').length;

  const filtered = items.filter((item) => {
    const matchesType = filter === 'ALL' || item.type === filter;
    const matchesLocation = locationFilter === 'ALL' || item.location === locationFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.location.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q);
    return matchesType && matchesLocation && matchesQuery;
  });

  const loopedPartners = [...PARTNERS, ...PARTNERS, ...PARTNERS];

  return (
    <div className="space-y-6">
      <style>{`
        @keyframes kthemaMarqueeLtr {
          0% { transform: translate3d(-33.333%, 0, 0); }
          100% { transform: translate3d(0%, 0, 0); }
        }
        .kthema-marquee-track {
          display: flex;
          width: max-content;
          animation: kthemaMarqueeLtr 18s linear infinite;
          will-change: transform;
        }
        .kthema-marquee-track:hover {
          animation-play-state: paused;
        }
      `}</style>

      <section className="animate-fade-up relative overflow-hidden rounded-3xl border border-slate-200/80 bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 p-6 text-white shadow-lg sm:p-8">
        <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-blue-500/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-indigo-400/20 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-blue-100 backdrop-blur-xs">
              <Layers className="h-3.5 w-3.5" />
              Platformë e komunitetit & organizatave
            </div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">
              Sende të humbura dhe të gjetura, të kthyera te pronarët
            </h1>
            <p className="text-sm text-slate-300 sm:text-base">
              Kërko me filtra të shpejtë, shiko fotot dhe publiko një njoftim të ri brenda sekondash.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex gap-2.5">
              <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-2.5 text-center backdrop-blur-xs">
                <div className="text-lg font-bold text-amber-300">{lostCount}</div>
                <div className="text-[11px] text-slate-300">Të humbura</div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-2.5 text-center backdrop-blur-xs">
                <div className="text-lg font-bold text-emerald-300">{foundCount}</div>
                <div className="text-[11px] text-slate-300">Të gjetura</div>
              </div>
            </div>

            <Link
              to="/publish"
              className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 shadow-md transition hover:-translate-y-0.5 hover:bg-blue-50"
            >
              <Plus className="h-4 w-4" />
              Publiko njoftim
            </Link>
          </div>
        </div>
      </section>

      <div className="glass-panel flex flex-col gap-3 rounded-2xl border border-slate-200/80 p-3.5 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Kërko sipas titullit ose lokacionit..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-3 pl-10 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15"
            />
          </div>

          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 sm:w-52"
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

        <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1 sm:flex sm:shrink-0">
          {(['ALL', 'LOST', 'FOUND'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-lg px-3 py-2 text-center text-xs font-semibold transition sm:px-3.5 sm:text-sm ${
                filter === tab
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab === 'ALL' ? 'Të gjitha' : tab === 'LOST' ? 'Të humbura' : 'Të gjetura'}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="animate-fade-up rounded-3xl border border-dashed border-slate-300 bg-white px-4 py-14 text-center">
          <p className="text-sm font-semibold text-slate-800">
            Nuk u gjet asnjë njoftim me këto filtra.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Provo të ndryshosh kërkimin ose lokacionin.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <Link
              key={item.id}
              to={`/items/${item.id}`}
              className="animate-fade-up group flex flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-xl hover:shadow-blue-950/5"
            >
              {item.imageUrl ? (
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/25 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                </div>
              ) : (
                <div className="flex aspect-[16/7] w-full items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/50 to-indigo-50/60 text-xs font-medium text-slate-400">
                  Pa foto të ngarkuar
                </div>
              )}

              <div className="flex flex-1 flex-col p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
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
                  <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-600" />
                </div>

                <h2 className="mt-3 text-base font-semibold text-slate-900 transition-colors group-hover:text-blue-700 sm:text-lg">
                  {item.title}
                </h2>
                <p className="mt-1 line-clamp-2 flex-1 text-sm text-slate-600">
                  {item.description}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1 truncate">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-blue-500" />
                    {item.location}
                  </span>
                  <span className="inline-flex items-center gap-1 shrink-0">
                    <Calendar className="h-3.5 w-3.5 shrink-0" />
                    {item.dateOccurred}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {isUserView && (
        <section className="animate-fade-up space-y-5 overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                Info & Kontakt â€” Kthema
              </h2>
              <p className="text-sm text-slate-500">
                Na kontaktoni për pyetje, verifikime ose dorëzim të sendeve.
              </p>
            </div>
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              <Handshake className="h-3.5 w-3.5" />
              Bashkëpunime aktive
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <Mail className="h-4 w-4 text-blue-600" />
                Email
              </div>
              <p className="mt-1.5 truncate text-sm font-semibold text-slate-900">
                kthema@gmail.com
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <Phone className="h-4 w-4 text-blue-600" />
                Telefoni
              </div>
              <p className="mt-1.5 text-sm font-semibold text-slate-900">044361053</p>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <MapPin className="h-4 w-4 text-blue-600" />
                Adresa
              </div>
              <p className="mt-1.5 text-sm font-semibold text-slate-900">Prishtinë</p>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <Clock className="h-4 w-4 text-blue-600" />
                Orari
              </div>
              <p className="mt-1.5 text-sm font-semibold text-slate-900">
                E hënë â€“ E diel, 08:00 â€“ 21:00
              </p>
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Në bashkëpunim me
              </span>
              <span className="text-xs text-slate-400">
                Lëvizje majtas â†’ djathtas Â· kaloni miun për pauzë
              </span>
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-slate-100 bg-slate-50/80 py-3">
              <div className="kthema-marquee-track gap-4 px-3">
                {loopedPartners.map((partner, idx) => (
                  <div
                    key={`${partner.id}-${idx}`}
                    className="flex w-64 shrink-0 items-center gap-3.5 rounded-2xl border border-slate-200/90 bg-white px-4 py-3 shadow-2xs"
                  >
                    <PartnerLogo icon={partner.icon} badgeClass={partner.badgeClass} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">{partner.name}</p>
                      <p className="truncate text-xs text-slate-500">
                        {partner.roleLabel} Â· {partner.city}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}