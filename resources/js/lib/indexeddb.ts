export type VoltageRangeCacheRow = {
    ts: number;
    date: string;
    day: string;
    time: string;
    voltage: number;
};

export type VoltageRangeCache = {
    id: string;
    startTs: number;
    endTs: number;
    rows: VoltageRangeCacheRow[];
    pagination: {
        currentPage: number;
        totalPages: number;
        perPage: number;
        total: number;
    };
    savedAt: number;
};

const DB_NAME = 'mes-cache';
const DB_VERSION = 1;
const STORE_NAME = 'voltageRanges';
const MAX_RANGES = 5;

const openDb = (): Promise<IDBDatabase> =>
    new Promise((resolve, reject) => {
        if (typeof window === 'undefined') {
            reject(new Error('IndexedDB not available'));
            return;
        }
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        request.onupgradeneeded = () => {
            const db = request.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME, { keyPath: 'id' });
            }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });

const withStore = async <T>(
    mode: IDBTransactionMode,
    callback: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> => {
    const db = await openDb();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, mode);
        const store = tx.objectStore(STORE_NAME);
        const request = callback(store);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
};

export const getAllVoltageRanges = async (): Promise<VoltageRangeCache[]> => {
    try {
        return await withStore('readonly', (store) => store.getAll());
    } catch {
        return [];
    }
};

export const getVoltageRange = async (
    id: string,
): Promise<VoltageRangeCache | null> => {
    try {
        const result = await withStore('readonly', (store) => store.get(id));
        return result || null;
    } catch {
        return null;
    }
};

export const saveVoltageRange = async (
    cache: VoltageRangeCache,
): Promise<void> => {
    await withStore('readwrite', (store) => store.put(cache));
    const all = await getAllVoltageRanges();
    if (all.length <= MAX_RANGES) return;
    const sorted = [...all].sort((a, b) => b.savedAt - a.savedAt);
    const keep = new Set(sorted.slice(0, MAX_RANGES).map((row) => row.id));
    await Promise.all(
        all
            .filter((row) => !keep.has(row.id))
            .map((row) => deleteVoltageRange(row.id)),
    );
};

export const deleteVoltageRange = async (id: string): Promise<void> => {
    await withStore('readwrite', (store) => store.delete(id));
};

export const clearVoltageRanges = async (): Promise<void> => {
    await withStore('readwrite', (store) => store.clear());
};

export const buildVoltageCacheKey = (params: {
    startDate: string;
    startTime: string;
    endDate: string;
    endTime: string;
    search?: string;
    status?: string;
    sortBy?: string;
    sortDir?: string;
    page: number;
    perPage: number;
}) => {
    const {
        startDate,
        startTime,
        endDate,
        endTime,
        search = '',
        status = 'all',
        sortBy = 'time',
        sortDir = 'asc',
        page,
        perPage,
    } = params;
    return [
        startDate,
        startTime,
        endDate,
        endTime,
        search,
        status,
        sortBy,
        sortDir,
        page,
        perPage,
    ].join('|');
};
