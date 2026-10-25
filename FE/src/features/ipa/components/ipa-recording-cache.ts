const DATABASE = "t-english-ipa-recordings";
const STORE = "recordings";
const MAX_RECORDINGS = 20;
const MAX_TOTAL_BYTES = 25 * 1024 * 1024;

export type CachedRecording = {
  symbol: string;
  audio: Blob;
  durationMs: number;
  savedAt: number;
};

function openDatabase(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") return Promise.reject(new Error("storage-unavailable"));
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE)) request.result.createObjectStore(STORE, { keyPath: "symbol" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("storage-error"));
  });
}

export async function getCachedRecording(symbol: string): Promise<CachedRecording | undefined> {
  const db = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const request = db.transaction(STORE, "readonly").objectStore(STORE).get(symbol);
      request.onsuccess = () => resolve(request.result as CachedRecording | undefined);
      request.onerror = () => reject(request.error ?? new Error("storage-error"));
    });
  } finally { db.close(); }
}

export async function saveCachedRecording(recording: CachedRecording): Promise<void> {
  const db = await openDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(STORE, "readwrite");
      const store = transaction.objectStore(STORE);
      const allRequest = store.getAll();
      allRequest.onsuccess = () => {
        const existing = allRequest.result as CachedRecording[];
        const withoutCurrent = existing.filter(item => item.symbol !== recording.symbol);
        const total = withoutCurrent.reduce((sum, item) => sum + item.audio.size, 0);
        if (withoutCurrent.length >= MAX_RECORDINGS || total + recording.audio.size > MAX_TOTAL_BYTES) {
          transaction.abort();
          reject(new Error("storage-limit"));
          return;
        }
        store.put(recording);
      };
      allRequest.onerror = () => { transaction.abort(); reject(allRequest.error ?? new Error("storage-error")); };
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error("storage-error"));
      transaction.onabort = () => reject(transaction.error ?? new Error("storage-error"));
    });
  } finally { db.close(); }
}

export async function deleteCachedRecording(symbol: string): Promise<void> {
  const db = await openDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(STORE, "readwrite");
      transaction.objectStore(STORE).delete(symbol);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error("storage-error"));
    });
  } finally { db.close(); }
}
