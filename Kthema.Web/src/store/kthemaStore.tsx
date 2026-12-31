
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

    const [items, setItems] = useState<Item[]>([]);
    const [locations, setLocations] = useState<LocationZone[]>(
        saved?.locations ?? INITIAL_LOCATIONS
    );
    const [users, setUsers] = useState<ManagedUser[]>(
        saved?.users ?? INITIAL_USERS
    );

    useEffect(() => {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({ items, locations, users })
        );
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
        setItems((prev) =>
            prev.map((item) => (item.id === id ? { ...item, status } : item))
        );
    };

    const deleteItem = (id: string) => {
        setItems((prev) => prev.filter((item) => item.id !== id));
    };

    const addLocation = (name: string, city: string) => {
        const trimmed = name.trim();
        if (!trimmed) return;

        setLocations((prev) => [
            ...prev,
            {
                id: `loc-${Date.now()}`,
                name: trimmed,
                city: city.trim() || 'Prishtinë',
                isActive: true,
            },
        ]);
    };

    const toggleLocation = (id: string) => {
        setLocations((prev) =>
            prev.map((loc) =>
                loc.id === id ? { ...loc, isActive: !loc.isActive } : loc
            )
        );
    };

    const updateUserRole = (
        userId: string,
        role: User['role'],
        assignedLocationId?: string
    ) => {
        setUsers((prev) =>
            prev.map((user) =>
                user.id === userId
                    ? { ...user, role, assignedLocationId }
                    : user
            )
        );
    };

    const toggleUserActive = (userId: string) => {
        setUsers((prev) =>
            prev.map((user) =>
                user.id === userId
                    ? { ...user, active: !user.active }
                    : user
            )
        );
    };

    const resetDemoData = () => {
        setItems([]);
        setLocations(INITIAL_LOCATIONS);
        setUsers(INITIAL_USERS);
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

    if (!ctx) {
        throw new Error(
            'useKthemaStore duhet të përdoret brenda KthemaStoreProvider'
        );
    }

    return ctx;
}

export type { ItemType };
