import { createContext, useContext, useEffect, useState } from 'react';
import type { Item, ItemStatus, ItemType, User } from '../types';

export interface LocationZone {
  id: string;
  name: string;
  city: string;
  isActive: boolean;
}

export interface ManagedUser extends User {
  assignedLocationId?: string;
  active: boolean;
}

interface KthemaStoreValue {
  items: Item[];
  locations: LocationZone[];
  users: ManagedUser[];
  addItem: (input: Omit<Item, 'id' | 'createdAt' | 'status'>) => Item;
  updateItemStatus: (id: string, status: ItemStatus) => void;
  deleteItem: (id: string) => void;
  addLocation: (name: string, city: string) => void;
  toggleLocation: (id: string) => void;
  updateUserRole: (userId: string, role: User['role'], assignedLocationId?: string) => void;
  toggleUserActive: (userId: string) => void;
  resetDemoData: () => void;
}

const STORAGE_KEY = 'kthema_store_v1';

const INITIAL_LOCATIONS: LocationZone[] = [
  { id: 'loc-pm', name: 'Prishtina Mall', city: 'Prishtinë', isActive: true },
  { id: 'loc-fak', name: 'Kampusi Universitar', city: 'Prishtinë', isActive: true },
  { id: 'loc-bus', name: 'Stacioni i Autobusëve', city: 'Prishtinë', isActive: true },
];

const INITIAL_ITEMS: Item[] = [
  {
    id: '1',
    title: 'Çelësa makine me varëse të zezë',
    description: 'U gjetën pranë hyrjes kryesore. Ndodhen në dorëzim te recepsioni.',
    type: 'FOUND',
    status: 'OPEN',
    category: 'Çelësa',
    location: 'Prishtina Mall',
    dateOccurred: '2026-12-26',
    organizationName: 'Administrata Prishtina Mall',
    createdAt: '2026-12-26T10:00:00Z',
  },
  {
    id: '2',
    title: 'Kuletë lëkure ngjyrë kafe',
    description: 'Humbur gjatë udhëtimit me autobus të linjës 4.',
    type: 'LOST',
    status: 'OPEN',
    category: 'Dokumente & Kuleta',
    location: 'Stacioni i Autobusëve',
    dateOccurred: '2026-12-25',
    createdAt: '2026-12-25T15:30:00Z',
  },
  {
    id: '3',
    title: 'Laptop Lenovo në çantë gri',
    description: 'Lënë në sallën 204 pas ligjëratës.',
    type: 'FOUND',
    status: 'CLAIMED',
    category: 'Elektronikë',
    location: 'Kampusi Universitar',
    dateOccurred: '2026-12-24',
    organizationName: 'Administrata Kampusi',
    createdAt: '2026-12-24T14:20:00Z',
  },
];

const INITIAL_USERS: ManagedUser[] = [
  { id: 'u-1', fullName: 'Arta Krasniqi', email: 'user@kthema.al', role: 'USER', active: true },
  {
    id: 'o-1',
    fullName: 'Zyra Prishtina Mall',
    email: 'prishtinamall@kthema.al',
    role: 'ORG_STAFF',
    organizationId: 'org-pm',
    assignedLocationId: 'loc-pm',
    active: true,
  },
  { id: 'a-1', fullName: 'Ti (Admin)', email: 'admin@kthema.al', role: 'ADMIN', active: true },
  { id: 'a-2', fullName: 'Kolegu (Admin)', email: 'kolegu@kthema.al', role: 'ADMIN', active: true },
];

function loadSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as {
      items: Item[];
      locations: LocationZone[];
      users: ManagedUser[];
    };
  } catch {
    return null;
  }
}

const KthemaStoreContext = createContext<KthemaStoreValue | null>(null);

export function KthemaStoreProvider({ children }: { children: React.ReactNode }) {
  const saved = loadSaved();
  const [items, setItems] = useState<Item[]>(saved?.items ?? INITIAL_ITEMS);
  const [locations, setLocations] = useState<LocationZone[]>(saved?.locations ?? INITIAL_LOCATIONS);
  const [users, setUsers] = useState<ManagedUser[]>(saved?.users ?? INITIAL_USERS);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ items, locations, users }));
  }, [items, locations, users]);

  const addItem: KthemaStoreValue['addItem'] = (input) => {
    const created: Item = {
      ...input,
      id: String(Date.now()),
      status: 'OPEN',
      createdAt: new Date().toISOString(),
    };
    setItems((prev) => [created, ...prev]);
    return created;
  };

  const updateItemStatus = (id: string, status: ItemStatus) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, status } : it)));
  };

  const deleteItem = (id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const addLocation = (name: string, city: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setLocations((prev) => [
      ...prev,
      { id: `loc-${Date.now()}`, name: trimmed, city: city.trim() || 'Prishtinë', isActive: true },
    ]);
  };

  const toggleLocation = (id: string) => {
    setLocations((prev) =>
      prev.map((loc) => (loc.id === id ? { ...loc, isActive: !loc.isActive } : loc))
    );
  };

  const updateUserRole = (userId: string, role: User['role'], assignedLocationId?: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, role, assignedLocationId } : u))
    );
  };

  const toggleUserActive = (userId: string) => {
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, active: !u.active } : u)));
  };

  const resetDemoData = () => {
    setItems(INITIAL_ITEMS);
    setLocations(INITIAL_LOCATIONS);
    setUsers(INITIAL_USERS);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <KthemaStoreContext.Provider
      value={{
        items,
        locations,
        users,
        addItem,
        updateItemStatus,
        deleteItem,
        addLocation,
        toggleLocation,
        updateUserRole,
        toggleUserActive,
        resetDemoData,
      }}
    >
      {children}
    </KthemaStoreContext.Provider>
  );
}

export function useKthemaStore() {
  const ctx = useContext(KthemaStoreContext);
  if (!ctx) throw new Error('useKthemaStore duhet të përdoret brenda KthemaStoreProvider');
  return ctx;
}

export type { ItemType };