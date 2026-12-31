import { useEffect, useState } from 'react';
import {
  Building2,
  Bus,
  CheckCircle2,
  Clock,
  GraduationCap,
  Handshake,
  Mail,
  MapPin,
  PackageCheck,
  Pencil,
  Phone,
  Save,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useKthemaStore } from '../store/kthemaStore';
import type { ItemStatus } from '../types';

const STATUS_LABELS: Record<ItemStatus, string> = {
  OPEN: 'I hapur',
  CLAIMED: 'Në verifikim',
  RETURNED: 'I kthyer',
  ARCHIVED: 'I arkivuar',
};

interface PartnerOrg {
  id: string;
  name: string;
  roleLabel: string;
  city: string;
  badgeClass: string;
  icon: 'mall' | 'college' | 'bus';
}

interface OrgContactInfo {
  orgName: string;
  email: string;
  phone: string;
  hours: string;
  address: string;
}

const CONTACT_STORAGE_KEY = 'kthema_org_contact_v1';

const DEFAULT_CONTACT: OrgContactInfo = {
  orgName: 'Kthema',
  email: 'kthema@gmail.com',
  phone: '044361053',
  hours: 'E hënë â€“ E diel, 08:00 â€“ 21:00',
  address: 'Prishtinë',
};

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

function loadSavedContact(): OrgContactInfo {
  try {
    const raw = localStorage.getItem(CONTACT_STORAGE_KEY);
    if (!raw) return DEFAULT_CONTACT;
    const parsed = JSON.parse(raw) as Partial<OrgContactInfo>;
    return {
      orgName: parsed.orgName || DEFAULT_CONTACT.orgName,
      email: parsed.email || DEFAULT_CONTACT.email,
      phone: parsed.phone || DEFAULT_CONTACT.phone,
      hours: parsed.hours || DEFAULT_CONTACT.hours,
      address: parsed.address || DEFAULT_CONTACT.address,
    };
  } catch {
    return DEFAULT_CONTACT;
  }
}

export function OrgDashboardPage() {
  const { user } = useAuth();
  const { items, locations, users, updateItemStatus } = useKthemaStore();
  const [query, setQuery] = useState('');

  const isOrgStaff = user?.role === 'ORG_STAFF';
  const isStaffOrAdmin = isOrgStaff || user?.role === 'ADMIN';

  const [isEditing, setIsEditing] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [contactInfo, setContactInfo] = useState<OrgContactInfo>(() => loadSavedContact());

  useEffect(() => {
    try {
      localStorage.setItem(CONTACT_STORAGE_KEY, JSON.stringify(contactInfo));
    } catch {
      // Injoro nëse storage nuk është i disponueshëm
    }
  }, [contactInfo]);

  // Pamja e user-it (ose e pakyçur): kontaktet + partnerët në lëvizje
  if (!isStaffOrAdmin) {
    const handleSaveContact = (e: React.FormEvent) => {
      e.preventDefault();
      try {
        localStorage.setItem(CONTACT_STORAGE_KEY, JSON.stringify(contactInfo));
      } catch {
        // Injoro nëse storage nuk është i disponueshëm
      }
      setIsEditing(false);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    };

    const loopedPartners = [...PARTNERS, ...PARTNERS];

    return (
      <div className="animate-fade-up space-y-6">
        <section className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xs">
          <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 px-6 py-6 text-white sm:px-8">
            <div className="pointer-events-none absolute -top-20 -right-20 h-52 w-52 rounded-full bg-blue-500/25 blur-3xl" />
            <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-blue-100">
                  <Building2 className="h-3.5 w-3.5" />
                  Organizata & Kontakt
                </div>
                <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                  {contactInfo.orgName}
                </h1>
                <p className="mt-1 text-sm text-slate-300">
                  {user
                    ? `Kyçur si ${user.email} (${user.role}) â€” të dhënat e kontaktit dhe bashkëpunimet.`
                    : 'Të dhënat e kontaktit dhe partnerët zyrtarë të Kthema.'}
                </p>
              </div>

              {user && !isEditing && (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 shadow-sm transition hover:bg-blue-50"
                >
                  <Pencil className="h-4 w-4" />
                  Ndrysho kontaktin
                </button>
              )}
            </div>
          </div>

          <div className="p-6 sm:p-8">
            {savedNotice && (
              <div className="mb-5 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Të dhënat e kontaktit u ruajtën.
              </div>
            )}

            {user && isEditing ? (
              <form onSubmit={handleSaveContact} className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase">
                    Emri i organizatës
                  </label>
                  <input
                    value={contactInfo.orgName}
                    onChange={(e) => setContactInfo({ ...contactInfo, orgName: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase">
                    Email kontakti
                  </label>
                  <input
                    type="email"
                    value={contactInfo.email}
                    onChange={(e) => setContactInfo({ ...contactInfo, email: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase">
                    Telefoni
                  </label>
                  <input
                    value={contactInfo.phone}
                    onChange={(e) => setContactInfo({ ...contactInfo, phone: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase">
                    Orari
                  </label>
                  <input
                    value={contactInfo.hours}
                    onChange={(e) => setContactInfo({ ...contactInfo, hours: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 uppercase">
                    Adresa / Lokacioni
                  </label>
                  <input
                    value={contactInfo.address}
                    onChange={(e) => setContactInfo({ ...contactInfo, address: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div className="flex justify-end gap-2 sm:col-span-2">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <X className="h-4 w-4" />
                    Anulo
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                  >
                    <Save className="h-4 w-4" />
                    Ruaj ndryshimet
                  </button>
                </div>
              </form>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <Mail className="h-4 w-4 text-blue-600" />
                    Email
                  </div>
                  <p className="mt-1.5 truncate text-sm font-semibold text-slate-900">
                    {contactInfo.email}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <Phone className="h-4 w-4 text-blue-600" />
                    Telefoni
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-slate-900">{contactInfo.phone}</p>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <Clock className="h-4 w-4 text-blue-600" />
                    Orari
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-slate-900">{contactInfo.hours}</p>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <MapPin className="h-4 w-4 text-blue-600" />
                    Adresa
                  </div>
                  <p className="mt-1.5 truncate text-sm font-semibold text-slate-900">
                    {contactInfo.address}
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Handshake className="h-5 w-5 text-blue-600" />
              <h2 className="text-base font-bold text-slate-900 sm:text-lg">
                Në bashkëpunim me
              </h2>
            </div>
            <span className="text-xs text-slate-500">
              Lëvizje automatike Â· kaloni miun për pauzë
            </span>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-slate-100 bg-slate-50/80 py-3">
            <div className="animate-marquee-ltr gap-4 px-3 hover:[animation-play-state:paused]">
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
        </section>
      </div>
    );
  }

  // Kodi yt origjinal i pandryshuar për ORG_STAFF dhe ADMIN
  const assignedLocationName = (() => {
    if (!isOrgStaff || !user) return null;
    const matchedUser = users.find((u) => u.email === user.email || u.id === user.id);
    const loc = locations.find((l) => l.id === matchedUser?.assignedLocationId);
    return loc?.name ?? locations[0]?.name ?? 'Komuna e Prishtinës';
  })();

  const scopedItems = isOrgStaff && assignedLocationName
    ? items.filter((i) => i.location.toLowerCase() === assignedLocationName.toLowerCase())
    : items;

  const filtered = scopedItems.filter(
    (i) =>
      i.title.toLowerCase().includes(query.toLowerCase()) ||
      i.location.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Paneli i Organizatës</h1>
        <p className="mt-1 text-sm text-slate-600">
          {assignedLocationName
            ? `Zona e caktuar: ${assignedLocationName}. Përditëso statusin e dorëzimit.`
            : 'Pamje e të gjitha zonave (Admin).'}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Clock className="h-4 w-4 text-amber-500" />
            Të hapura
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {scopedItems.filter((i) => i.status === 'OPEN').length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Search className="h-4 w-4 text-blue-600" />
            Në verifikim
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {scopedItems.filter((i) => i.status === 'CLAIMED').length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <PackageCheck className="h-4 w-4 text-emerald-600" />
            Të kthyera
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {scopedItems.filter((i) => i.status === 'RETURNED').length}
          </p>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filtro sipas titullit ose lokacionit..."
          className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm outline-none focus:border-blue-500"
        />
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Sendi</th>
              <th className="px-4 py-3">Lokacioni</th>
              <th className="px-4 py-3">Data</th>
              <th className="px-4 py-3">Statusi</th>
              <th className="px-4 py-3 text-right">Veprimi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-3 font-medium text-slate-900">{item.title}</td>
                <td className="px-4 py-3 text-slate-600">{item.location}</td>
                <td className="px-4 py-3 text-slate-600">{item.dateOccurred}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                    {STATUS_LABELS[item.status]}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <select
                    value={item.status}
                    onChange={(e) => updateItemStatus(item.id, e.target.value as ItemStatus)}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs outline-none focus:border-blue-500"
                  >
                    <option value="OPEN">I hapur</option>
                    <option value="CLAIMED">Në verifikim</option>
                    <option value="RETURNED">I kthyer</option>
                    <option value="ARCHIVED">I arkivuar</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}