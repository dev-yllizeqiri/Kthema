import { useState } from 'react';
import { Clock, PackageCheck, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useKthemaStore } from '../store/kthemaStore';
import type { ItemStatus } from '../types';

const STATUS_LABELS: Record<ItemStatus, string> = {
  OPEN: 'I hapur',
  CLAIMED: 'Në verifikim',
  RETURNED: 'I kthyer',
  ARCHIVED: 'I arkivuar',
};

export function OrgDashboardPage() {
  const { user } = useAuth();
  const { items, locations, users, updateItemStatus } = useKthemaStore();
  const [query, setQuery] = useState('');

  const isOrgStaff = user?.role === 'ORG_STAFF';

  const assignedLocationName = (() => {
    if (!isOrgStaff || !user) return null;
    const matchedUser = users.find((u) => u.email === user.email || u.id === user.id);
    const loc = locations.find((l) => l.id === matchedUser?.assignedLocationId);
    return loc?.name ?? locations[0]?.name ?? 'Prishtina Mall';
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