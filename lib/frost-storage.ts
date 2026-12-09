export interface HostedSite {
  id: string;
  name: string; // normalized upload name e.g. "test"
  url: string; // "https://myfrost.vercel.app/#site/test"
  fileName: string;
  html: string;
  sizeBytes: number;
  createdAt: number;
  expiresAt: number; // createdAt + 1 year
}

export const FROST_SITE_BASE_URL = 'https://myfrost.vercel.app/#site/';

export function buildHostedUrl(name: string): string {
  return `${FROST_SITE_BASE_URL}${encodeURIComponent(name)}`;
}

export function normalizeDisplayUrl(url: string): string {
  return url.startsWith('http://') || url.startsWith('https://') ? url : `https://${url}`;
}

const DB_NAME = 'frost_hosting_db';
const DB_VERSION = 1;
const STORE_NAME = 'hosted_sites';
const FALLBACK_STORAGE_KEY = 'frost_hosted_sites_v1';
const SNOW_PREF_KEY = 'frost_snow_enabled_v1';

export const ONE_YEAR_MS = 365 * 24 * 60 * 60 * 1000;

export function sanitizeSubdomain(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
}

export function isSiteExpired(site: HostedSite, now = Date.now()): boolean {
  return now >= site.expiresAt;
}

export function formatRemainingTime(expiresAt: number, now = Date.now()): string {
  const diff = expiresAt - now;
  if (diff <= 0) return 'Deactivated';
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  if (days > 0) return `${days}d ${hours}h left`;
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  return `${hours}h ${mins}m left`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatDateShort(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function openDB(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          store.createIndex('name', 'name', { unique: true });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function readFallback(): HostedSite[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(FALLBACK_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeFallback(sites: HostedSite[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(FALLBACK_STORAGE_KEY, JSON.stringify(sites));
  } catch {
    // Ignore localStorage quota errors when IndexedDB handles large storage
  }
}

export async function getAllHostedSites(): Promise<HostedSite[]> {
  const db = await openDB();
  if (!db) {
    return readFallback().sort((a, b) => b.createdAt - a.createdAt);
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const list = (req.result as HostedSite[]) || [];
        resolve(list.sort((a, b) => b.createdAt - a.createdAt));
      };
      req.onerror = () => resolve(readFallback().sort((a, b) => b.createdAt - a.createdAt));
    } catch {
      resolve(readFallback().sort((a, b) => b.createdAt - a.createdAt));
    }
  });
}

export async function getHostedSiteByName(name: string): Promise<HostedSite | null> {
  const normalized = sanitizeSubdomain(name);
  const all = await getAllHostedSites();
  return all.find((s) => s.name === normalized) ?? null;
}

export async function saveHostedSite(site: HostedSite): Promise<void> {
  const db = await openDB();
  if (!db) {
    const existing = readFallback().filter((s) => s.id !== site.id);
    writeFallback([site, ...existing]);
    return;
  }

  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(site);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    } catch (err) {
      reject(err);
    }
  });
}

export async function deleteHostedSite(id: string): Promise<void> {
  const db = await openDB();
  if (!db) {
    const existing = readFallback().filter((s) => s.id !== id);
    writeFallback(existing);
    return;
  }

  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    } catch (err) {
      reject(err);
    }
  });
}

export function getSnowPreference(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const raw = window.localStorage.getItem(SNOW_PREF_KEY);
    if (raw === null) return true;
    return raw === 'true';
  } catch {
    return true;
  }
}

export function setSnowPreference(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SNOW_PREF_KEY, String(enabled));
  } catch {
    // Ignore storage errors
  }
}
