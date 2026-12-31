import { useState } from 'react';
import { Trash2, MapPin, Users, FileText, RotateCcw } from 'lucide-react';
import { useKthemaStore } from '../store/kthemaStore';
import type { ItemStatus, User } from '../types';

export function AdminDashboardPage() {
  const {
    items,
    locations,
    users,
    updateItemStatus,
    deleteItem,
    addLocation,
    toggleLocation,
    updateUserRole,
    toggleUserActive,
    resetDemoData,
  } = useKthemaStore();

  const [tab, setTab] = useState<'ITEMS' | 'LOCATIONS' | 'USERS'>('ITEMS');
  const [locName, setLocName] = useState('');
  const [locCity, setLocCity] = useState('Prishtinë');

  const handleAddLocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!locName.trim()) return;
    addLocation(locName, locCity);
    setLocName('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Paneli i Administratorit</h1>
          <p className="mt-1 text-sm text-slate-600">
            Kontroll i plotë mbi shpalljet, lokacionet (si Komuna e Prishtinës) dhe personat/rolet.
          </p>
        </div>
        <button
          type="button"
          onClick={resetDemoData}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Rivendos të dhënat demo
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('ITEMS')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium ${
            tab === 'ITEMS' ? 'bg-slate-900 text-white' : 'border border-slate-300 bg-white text-slate-700'
          }`}
        >
          <FileText className="h-4 w-4" />
          Shpalljet ({items.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('LOCATIONS')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium ${
            tab === 'LOCATIONS' ? 'bg-slate-900 text-white' : 'border border-slate-300 bg-white text-slate-700'
          }`}
        >
          <MapPin className="h-4 w-4" />
          Lokacionet ({locations.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('USERS')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium ${
            tab === 'USERS' ? 'bg-slate-900 text-white' : 'border border-slate-300 bg-white text-slate-700'
          }`}
        >
          <Users className="h-4 w-4" />
          Personat ({users.length})
        </button>
      </div>

      {tab === 'ITEMS' && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Titulli</th>
                <th className="px-4 py-3">Lloji</th>
                <th className="px-4 py-3">Lokacioni</th>
                <th className="px-4 py-3">Statusi</th>
                <th className="px-4 py-3 text-right">Veprime</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{item.title}</td>
                  <td className="px-4 py-3 text-slate-600">{item.type}</td>
                  <td className="px-4 py-3 text-slate-600">{item.location}</td>
                  <td className="px-4 py-3">
                    <select
                      value={item.status}
                      onChange={(e) => updateItemStatus(item.id, e.target.value as ItemStatus)}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs"
                    >
                      <option value="OPEN">OPEN</option>
                      <option value="CLAIMED">CLAIMED</option>
                      <option value="RETURNED">RETURNED</option>
                      <option value="ARCHIVED">ARCHIVED</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => deleteItem(item.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-xs text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Fshi
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'LOCATIONS' && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddLocation}
            className="flex flex-wrap gap-3 rounded-2xl border border-slate-200 bg-white p-4"
          >
            <input
              value={locName}
              onChange={(e) => setLocName(e.target.value)}
              placeholder="Emri i lokacionit (p.sh. Komuna e Prishtinës)"
              className="min-w-56 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              value={locCity}
              onChange={(e) => setLocCity(e.target.value)}
              placeholder="Qyteti"
              className="w-40 rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              + Shto lokacion
            </button>
          </form>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Lokacioni</th>
                  <th className="px-4 py-3">Qyteti</th>
                  <th className="px-4 py-3">Gjendja</th>
                  <th className="px-4 py-3 text-right">Veprimi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {locations.map((loc) => (
                  <tr key={loc.id}>
                    <td className="px-4 py-3 font-medium text-slate-900">{loc.name}</td>
                    <td className="px-4 py-3 text-slate-600">{loc.city}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          loc.isActive
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {loc.isActive ? 'Aktiv' : 'Joaktiv'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleLocation(loc.id)}
                        className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-medium hover:bg-slate-50"
                      >
                        {loc.isActive ? 'Ã‡aktivizo' : 'Aktivizo'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'USERS' && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Personi</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Roli</th>
                <th className="px-4 py-3">Zona (për Administratën)</th>
                <th className="px-4 py-3 text-right">Llogaria</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{u.fullName}</td>
                  <td className="px-4 py-3 text-slate-600">{u.email}</td>
                  <td className="px-4 py-3">
                    <select
                      value={u.role}
                      onChange={(e) =>
                        updateUserRole(u.id, e.target.value as User['role'], u.assignedLocationId)
                      }
                      className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs"
                    >
                      <option value="USER">USER</option>
                      <option value="ORG_STAFF">ORG_STAFF</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={u.assignedLocationId ?? ''}
                      disabled={u.role !== 'ORG_STAFF'}
                      onChange={(e) =>
                        updateUserRole(u.id, u.role, e.target.value || undefined)
                      }
                      className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs disabled:opacity-40"
                    >
                      <option value="">â€”</option>
                      {locations.map((loc) => (
                        <option key={loc.id} value={loc.id}>
                          {loc.name}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => toggleUserActive(u.id)}
                      className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-medium hover:bg-slate-50"
                    >
                      {u.active ? 'Blloko' : 'Aktivizo'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}