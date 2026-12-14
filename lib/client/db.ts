const NAME = "rulette";
const STORES = ["crews", "history"] as const;
export type StoreName = (typeof STORES)[number];

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(NAME, 1);
    request.onupgradeneeded = () => {
      STORES.forEach((store) => {
        if (!request.result.objectStoreNames.contains(store)) request.result.createObjectStore(store, { keyPath: "id" });
      });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run<T>(store: StoreName, mode: IDBTransactionMode, action: (objects: IDBObjectStore) => IDBRequest<T>) {
  const db = await open();
  return new Promise<T>((resolve, reject) => {
    const request = action(db.transaction(store, mode).objectStore(store));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  }).finally(() => db.close());
}

export function putItem<T extends { id: string }>(store: StoreName, item: T) {
  return run(store, "readwrite", (objects) => objects.put(item));
}

export function allItems<T>(store: StoreName) {
  return run<T[]>(store, "readonly", (objects) => objects.getAll() as IDBRequest<T[]>);
}

export function deleteItem(store: StoreName, id: string) {
  return run(store, "readwrite", (objects) => objects.delete(id));
}

export async function exportAll() {
  const data: Record<string, unknown> = { app: "Rulette", exportedAt: new Date().toISOString() };
  for (const store of STORES) data[store] = await allItems(store).catch(() => []);
  return data;
}

export function wipeAll() {
  return new Promise<void>((resolve) => {
    const request = indexedDB.deleteDatabase(NAME);
    request.onsuccess = () => resolve();
    request.onerror = () => resolve();
    request.onblocked = () => resolve();
  });
}
