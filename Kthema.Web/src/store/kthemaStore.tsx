import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Item, ItemStatus, ItemType, User } from '../types';
import {
    createItem as apiCreateItem,
    deleteItem as apiDeleteItem,
    getItems as apiGetItems,
    updateItem as apiUpdateItem,
    type ApiItemType,
    type ItemResponseDto,
} from '../api/items';
import { getCategories as apiGetCategories, type CategoryDto } from '../api/categories';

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
    categories: CategoryDto[];
    locations: LocationZone[];
    users: ManagedUser[];
    loadingItems: boolean;
    refreshItems: () => Promise<void>;
    addItem: (
        input: Omit<Item, 'id' | 'createdAt' | 'status'> & { categoryId?: number }
    ) => Promise<Item>;
    updateItemStatus: (id: string, status: ItemStatus) => Promise<void>;
    deleteItem: (id: string) => Promise<void>;
    addLocation: (name: string, city: string) => void;
    toggleLocation: (id: string) => void;
    updateUserRole: (userId: string, role: User['role'], assignedLocationId?: string) => void;
    toggleUserActive: (userId: string) => void;
    resetDemoData: () => void;
}

const STORAGE_KEY = 'kthema_store_v2';

const INITIAL_LOCATIONS: LocationZone[] = [
    { id: 'ks-pr', name: 'Komuna e Prishtinës', city: 'Prishtinë', isActive: true },
    { id: 'ks-pe', name: 'Komuna e Pejës', city: 'Pejë', isActive: true },
    { id: 'ks-pz', name: 'Komuna e Prizrenit', city: 'Prizren', isActive: true },
    { id: 'ks-mt', name: 'Komuna e Mitrovicës', city: 'Mitrovicë', isActive: true },
    { id: 'ks-gj', name: 'Komuna e Gjilanit', city: 'Gjilan', isActive: true },
    { id: 'ks-gk', name: 'Komuna e Gjakovës', city: 'Gjakovë', isActive: true },
    { id: 'ks-fe', name: 'Komuna e Ferizajit', city: 'Ferizaj', isActive: true },
];

const INITIAL_USERS: ManagedUser[] = [];

function normalizeType(type: ApiItemType | string): ItemType {
    return String(type).toUpperCase() === 'FOUND' ? 'FOUND' : 'LOST';
}

function mapDtoToItem(dto: ItemResponseDto): Item {
    return {
        id: String(dto.id),
        title: dto.title,
        description: dto.description,
        type: normalizeType(dto.type),
        status: 'OPEN',
        category: dto.categoryName || String(dto.categoryId),
        location: dto.location,
        dateOccurred: dto.createdAt,
        organizationName: dto.publishedBy ?? undefined,
        createdAt: dto.createdAt,
    };
}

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

    const [items, setItems] = useState<Item[]>(saved?.items ?? []);
    const [categories, setCategories] = useState<CategoryDto[]>([]);
    const [locations, setLocations] = useState<LocationZone[]>(
        saved?.locations?.length ? saved.locations : INITIAL_LOCATIONS
    );
    const [users, setUsers] = useState<ManagedUser[]>(saved?.users ?? INITIAL_USERS);
    const [loadingItems, setLoadingItems] = useState(false);

    const refreshItems = useCallback(async () => {
        setLoadingItems(true);
        try {
            const [apiItems, apiCategories] = await Promise.all([
                apiGetItems(),
                apiGetCategories().catch(() => []),
            ]);
            setCategories(apiCategories);
            setItems(apiItems.map(mapDtoToItem));
        } catch {
            // Mban gjendjen e fundit nëse backend-i nuk është i kapshëm për momentin
        } finally {
            setLoadingItems(false);
        }
    }, []);

    useEffect(() => {
        void refreshItems();
    }, [refreshItems]);

    useEffect(() => {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({ items, locations, users })
        );
    }, [items, locations, users]);

    const addItem: KthemaStoreValue['addItem'] = async (input) => {
        const resolvedCategoryId =
            input.categoryId ??
            categories.find(
                (c) => c.name.toLowerCase() === input.category.trim().toLowerCase()
            )?.id ??
            1;

        try {
            const createdDto = await apiCreateItem({
                title: input.title.trim(),
                description: input.description.trim(),
                type: input.type,
                categoryId: resolvedCategoryId,
                location: input.location.trim(),
            });

            const created: Item = {
                ...mapDtoToItem(createdDto),
                dateOccurred: input.dateOccurred || createdDto.createdAt,
                imageUrl: input.imageUrl,
            };

            setItems((prev) => [created, ...prev]);
            return created;
        } catch {
            const fallback: Item = {
                ...input,
                id: String(Date.now()),
                status: 'OPEN',
                createdAt: new Date().toISOString(),
            };
            setItems((prev) => [fallback, ...prev]);
            return fallback;
        }
    };

    const updateItemStatus = async (id: string, status: ItemStatus) => {
        const current = items.find((item) => item.id === id);
        setItems((prev) =>
            prev.map((item) => (item.id === id ? { ...item, status } : item))
        );

        if (!current) return;

        const categoryId =
            categories.find(
                (c) => c.name.toLowerCase() === current.category.trim().toLowerCase()
            )?.id ?? 1;

        try {
            await apiUpdateItem(id, {
                title: current.title,
                description: current.description,
                type: current.type,
                categoryId,
                location: current.location,
            });
        } catch {
            // Ruaj ndryshimin lokal nëse endpoint-i PUT refuzon ose nuk ka fushë statusi
        }
    };

    const deleteItem = async (id: string) => {
        setItems((prev) => prev.filter((item) => item.id !== id));
        try {
            await apiDeleteItem(id);
        } catch {
            // Injoro nëse artikulli ishte vetëm lokal
        }
    };

    const addLocation = (name: string, city: string) => {
        const trimmed = name.trim();
        if (!trimmed) return;

        setLocations((prev) => [
            ...prev,
            {
                id: `ks-${Date.now()}`,
                name: trimmed,
                city: city.trim() || 'Kosovë',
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
            prev.map((u) =>
                u.id === userId ? { ...u, role, assignedLocationId } : u
            )
        );
    };

    const toggleUserActive = (userId: string) => {
        setUsers((prev) =>
            prev.map((u) => (u.id === userId ? { ...u, active: !u.active } : u))
        );
    };

    const resetDemoData = () => {
        localStorage.removeItem(STORAGE_KEY);
        setLocations(INITIAL_LOCATIONS);
        setUsers(INITIAL_USERS);
        void refreshItems();
    };

    return (
        <KthemaStoreContext.Provider
            value={{
                items,
                categories,
                locations,
                users,
                loadingItems,
                refreshItems,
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
        throw new Error('useKthemaStore duhet të përdoret brenda KthemaStoreProvider');
    }
    return ctx;
}