'use client';

import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  type DocumentReference,
  type Firestore,
  type Unsubscribe,
} from 'firebase/firestore';
import xylorixConfig from '@/xylorix-firebase-config.json';

export interface XylorixAccount {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string | null;
}

export interface XylorixArrayMatch {
  arrayKey: string;
  index: number;
  valueKey: string;
}

export interface XylorixWalletSnapshot {
  exists: boolean;
  matched: boolean;
  krons: number;
  docPath: string[];
  balancePath: string;
  isStringField: boolean;
  arrayMatch?: XylorixArrayMatch;
}

export interface XylorixPaymentResult {
  orderId: string;
  newKronBalance: number;
  amountKrons: number;
}

const XYLORIX_APP_NAME = 'xylorix-wallet';

interface XylorixFirebaseConfig {
  projectId: string;
  appId: string;
  apiKey: string;
  authDomain: string;
  firestoreDatabaseId: string;
  storageBucket?: string;
  messagingSenderId?: string;
}

function getConfig(): XylorixFirebaseConfig {
  return xylorixConfig as XylorixFirebaseConfig;
}

export function isXylorixConfigured(): boolean {
  const cfg = getConfig();
  return Boolean(
    cfg &&
      typeof cfg.apiKey === 'string' &&
      cfg.apiKey.trim().length > 10 &&
      typeof cfg.projectId === 'string' &&
      cfg.projectId.trim().length > 2 &&
      typeof cfg.authDomain === 'string' &&
      cfg.authDomain.trim().length > 4 &&
      typeof cfg.appId === 'string' &&
      cfg.appId.trim().length > 4 &&
      typeof cfg.firestoreDatabaseId === 'string' &&
      cfg.firestoreDatabaseId.trim().length > 0
  );
}

let cachedServices: { app: FirebaseApp; auth: Auth; db: Firestore } | null = null;

function getXylorixServices(): { app: FirebaseApp; auth: Auth; db: Firestore } | null {
  if (!isXylorixConfigured()) return null;
  if (cachedServices) return cachedServices;

  const cfg = getConfig();
  const existing = getApps().find((a) => a.name === XYLORIX_APP_NAME);
  const app =
    existing ??
    initializeApp(
      {
        apiKey: cfg.apiKey,
        authDomain: cfg.authDomain,
        projectId: cfg.projectId,
        storageBucket: cfg.storageBucket || undefined,
        messagingSenderId: cfg.messagingSenderId || undefined,
        appId: cfg.appId,
      },
      XYLORIX_APP_NAME
    );

  const auth = getAuth(app);
  const db = getFirestore(app, cfg.firestoreDatabaseId);

  cachedServices = { app, auth, db };
  return cachedServices;
}

function mapFirebaseUser(user: User | null): XylorixAccount | null {
  if (!user) return null;
  return {
    uid: user.uid,
    displayName: user.displayName || user.email?.split('@')[0] || 'Xylorix Member',
    email: user.email || '',
    photoURL: user.photoURL || null,
  };
}

function isPlainRecord(val: unknown): val is Record<string, unknown> {
  if (!val || typeof val !== 'object' || Array.isArray(val)) return false;
  // Skip Firestore Timestamp / GeoPoint / DocumentReference instances
  const rec = val as Record<string, unknown>;
  if (typeof rec.toDate === 'function' || typeof rec.toMillis === 'function') return false;
  if ('seconds' in rec && 'nanoseconds' in rec && Object.keys(rec).length <= 2) return false;
  return true;
}

function parseNumericValue(val: unknown): { value: number; isString: boolean } | null {
  if (typeof val === 'number' && Number.isFinite(val)) {
    return { value: val, isString: false };
  }
  if (typeof val === 'string') {
    const cleaned = val.replace(/[₭,\s]/g, '');
    if (/^-?\d+(\.\d+)?$/.test(cleaned)) {
      const parsed = Number(cleaned);
      if (Number.isFinite(parsed)) {
        return { value: parsed, isString: true };
      }
    }
  }
  return null;
}

function normalizeKey(key: string): string {
  return key.toLowerCase().replace(/[^a-z0-9]/g, '');
}

const EXACT_KRON_KEYS = new Set([
  'krons',
  'kron',
  'kronbalance',
  'kronsbalance',
  'balancekrons',
  'balancekron',
  'krn',
  'krnbalance',
  'balancekrn',
  'walletkrons',
  'kronswallet',
  'kronwallet',
  'availablekrons',
  'kronsamount',
  'kronamount',
  'amountkrons',
  'currentkrons',
  'userkrons',
  'xylorixkrons',
  'xylorixbalance',
]);

const GENERIC_BALANCE_KEYS = new Set([
  'balance',
  'walletbalance',
  'availablebalance',
  'cashbalance',
  'fiatbalance',
  'cash',
  'funds',
  'coins',
  'credits',
  'money',
  'currency',
  'amount',
]);

const SKIP_KEY_PATTERN =
  /^(created|updated|last|login|timestamp|time|date|expir|version|streak|level|xp|rank|tier|uid|userid|email|phone|order|frst|frost|share|shares|stock|btc|eth|sol|usd|eur|gbp|index|seed|nonce|id)$/i;

const SKIP_PARTIAL_PATTERN =
  /(createdat|updatedat|lastlogin|timestamp|expiresat|frst|frost|share|stock|btc|eth|sol|usd|eur|gbp)/i;

const KRON_PATH_PATTERN = /(kron|krn|₭)/i;
const BAD_KRON_MODIFIER_PATTERN =
  /(spent|used|locked|staked|pending|lifetime|earned|history|limit|rate|price|fee|cost|paid)/i;
const CONTAINER_KEY_PATTERN = /(wallet|balance|currency|currencies|asset|holding|portfolio|account|fund|vault|coin)/i;

interface BalanceCandidate {
  krons: number;
  balancePath: string;
  isStringField: boolean;
  score: number;
  depth: number;
  arrayMatch?: XylorixArrayMatch;
}

function roundKrons(val: number): number {
  return Math.max(0, Math.round(val * 100) / 100);
}

function isLikelyTimestampNumber(val: number): boolean {
  return val >= 1_000_000_000_000;
}

function extractBalanceInfo(
  data: Record<string, unknown> | undefined,
  docPath: string[]
): XylorixWalletSnapshot {
  if (!data) {
    return {
      exists: false,
      matched: false,
      krons: 0,
      docPath,
      balancePath: 'kronBalance',
      isStringField: false,
    };
  }

  const candidates: BalanceCandidate[] = [];

  const scanObject = (obj: Record<string, unknown>, prefix: string, depth: number) => {
    if (depth > 3) return;

    for (const [rawKey, rawVal] of Object.entries(obj)) {
      const fullPath = prefix ? `${prefix}.${rawKey}` : rawKey;
      const normKey = normalizeKey(rawKey);
      const pathHasKron = KRON_PATH_PATTERN.test(fullPath);
      const pathHasBadKronMod = BAD_KRON_MODIFIER_PATTERN.test(fullPath);
      const parentHasContainer = prefix ? CONTAINER_KEY_PATTERN.test(prefix) : false;
      const isSkippedKey =
        SKIP_KEY_PATTERN.test(normKey) || SKIP_PARTIAL_PATTERN.test(normKey);

      // 1. Check numeric or numeric-string leaf values
      const parsed = parseNumericValue(rawVal);
      if (parsed && !isLikelyTimestampNumber(parsed.value)) {
        let score = 0;

        if (EXACT_KRON_KEYS.has(normKey)) {
          score = 100;
        } else if (pathHasKron && !pathHasBadKronMod) {
          score =
            GENERIC_BALANCE_KEYS.has(normKey) || normKey === 'value' || normKey === 'total'
              ? 96
              : 92;
        } else if (parentHasContainer && GENERIC_BALANCE_KEYS.has(normKey) && !isSkippedKey) {
          score = 80;
        } else if (GENERIC_BALANCE_KEYS.has(normKey) && !isSkippedKey) {
          score = depth === 0 ? 75 : 70;
        } else if (pathHasKron) {
          score = 55;
        } else if (parentHasContainer && !isSkippedKey && parsed.value > 0) {
          score = 45;
        } else if (depth === 0 && !isSkippedKey && !pathHasBadKronMod && parsed.value > 0) {
          score = 25;
        }

        if (score > 0) {
          candidates.push({
            krons: roundKrons(parsed.value),
            balancePath: fullPath,
            isStringField: parsed.isString,
            score,
            depth,
          });
        }
        continue;
      }

      // 2. Check arrays of wallet/currency objects (e.g. wallets: [{ currency: 'KRON', balance: 10000 }])
      if (Array.isArray(rawVal) && depth === 0) {
        rawVal.forEach((entry, idx) => {
          if (!isPlainRecord(entry)) return;
          const labelVal = String(
            entry.currency ??
              entry.symbol ??
              entry.code ??
              entry.ticker ??
              entry.name ??
              entry.id ??
              entry.type ??
              ''
          );
          if (!KRON_PATH_PATTERN.test(labelVal)) return;

          for (const valueKey of ['balance', 'amount', 'available', 'value', 'total', 'krons']) {
            const p = parseNumericValue(entry[valueKey]);
            if (p && !isLikelyTimestampNumber(p.value)) {
              candidates.push({
                krons: roundKrons(p.value),
                balancePath: `${rawKey}[${idx}].${valueKey}`,
                isStringField: p.isString,
                score: 95,
                depth: 1,
                arrayMatch: { arrayKey: rawKey, index: idx, valueKey },
              });
              break;
            }
          }
        });
        continue;
      }

      // 3. Recurse into nested maps (e.g. balances: { KRN: 10000 }, wallet: { krons: 10000 })
      if (isPlainRecord(rawVal)) {
        scanObject(rawVal, fullPath, depth + 1);
      }
    }
  };

  scanObject(data, '', 0);

  if (candidates.length === 0) {
    return {
      exists: true,
      matched: false,
      krons: 0,
      docPath,
      balancePath: 'kronBalance',
      isStringField: false,
    };
  }

  candidates.sort((a, b) => {
    // Prefer higher score first
    if (b.score !== a.score) return b.score - a.score;
    // If tied on score, prefer non-zero balance
    if ((b.krons > 0 ? 1 : 0) !== (a.krons > 0 ? 1 : 0)) {
      return (b.krons > 0 ? 1 : 0) - (a.krons > 0 ? 1 : 0);
    }
    // Prefer shallower path
    return a.depth - b.depth;
  });

  // If the top candidate is a generic 0-balance field (score < 90) and there is a non-zero Kron-named field, prefer the Kron field
  const best = candidates[0];
  return {
    exists: true,
    matched: true,
    krons: best.krons,
    docPath,
    balancePath: best.balancePath,
    isStringField: best.isStringField,
    arrayMatch: best.arrayMatch,
  };
}

function docRefFromPath(db: Firestore, segments: string[]): DocumentReference {
  const [first, ...rest] = segments;
  return doc(db, first, ...rest);
}

async function probeAlternateWalletLocation(
  db: Firestore,
  uid: string
): Promise<XylorixWalletSnapshot | null> {
  const directCandidates: string[][] = [
    ['wallets', uid],
    ['balances', uid],
    ['accounts', uid],
    ['profiles', uid],
    ['users', uid, 'wallet', 'main'],
    ['users', uid, 'wallet', 'default'],
    ['users', uid, 'wallet', 'krons'],
    ['users', uid, 'wallet', 'balance'],
    ['users', uid, 'balances', 'krons'],
    ['users', uid, 'balances', 'KRON'],
    ['users', uid, 'balances', 'KRN'],
    ['users', uid, 'wallets', 'krons'],
    ['users', uid, 'wallets', 'KRON'],
    ['users', uid, 'wallets', 'KRN'],
    ['users', uid, 'wallets', 'main'],
  ];

  let fallbackMatch: XylorixWalletSnapshot | null = null;

  for (const pathSegments of directCandidates) {
    try {
      const snap = await getDoc(docRefFromPath(db, pathSegments));
      if (!snap.exists()) continue;
      const info = extractBalanceInfo(snap.data() as Record<string, unknown>, pathSegments);
      if (info.matched && info.krons > 0) {
        return info;
      }
      if (info.matched && !fallbackMatch) {
        fallbackMatch = info;
      }
    } catch {
      // Ignore permission-denied or nonexistent paths on probe
    }
  }

  // Probe subcollections under users/{uid} (wallets, balances, wallet)
  const subCollections = ['wallets', 'balances', 'wallet'] as const;
  for (const sub of subCollections) {
    try {
      const q = query(collection(db, 'users', uid, sub), limit(10));
      const snap = await getDocs(q);
      for (const docSnap of snap.docs) {
        const docPath = ['users', uid, sub, docSnap.id];
        const data = docSnap.data() as Record<string, unknown>;
        const docIdIsKron = KRON_PATH_PATTERN.test(docSnap.id);
        const info = extractBalanceInfo(data, docPath);
        if (info.matched && (info.krons > 0 || docIdIsKron)) {
          return info;
        }
      }
    } catch {
      // Ignore permission-denied on subcollection probe
    }
  }

  return fallbackMatch;
}

export function subscribeToXylorixAuth(
  onAccount: (account: XylorixAccount | null) => void
): Unsubscribe {
  const services = getXylorixServices();
  if (!services) {
    onAccount(null);
    return () => {};
  }
  return onAuthStateChanged(services.auth, (fbUser) => {
    onAccount(mapFirebaseUser(fbUser));
  });
}

export async function signInToXylorixGoogle(): Promise<XylorixAccount> {
  const services = getXylorixServices();
  if (!services) {
    throw new Error('Xylorix wallet is not connected to this app yet.');
  }
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(services.auth, provider);
  const mapped = mapFirebaseUser(cred.user);
  if (!mapped) {
    throw new Error('Google sign-in did not return an account.');
  }
  return mapped;
}

export async function signOutOfXylorix(): Promise<void> {
  const services = getXylorixServices();
  if (!services) return;
  await signOut(services.auth);
}

export function subscribeToXylorixBalance(
  uid: string,
  onUpdate: (snapshot: XylorixWalletSnapshot) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const services = getXylorixServices();
  if (!services || !uid) {
    onUpdate({
      exists: false,
      matched: false,
      krons: 0,
      docPath: ['users', uid || 'unknown'],
      balancePath: 'kronBalance',
      isStringField: false,
    });
    return () => {};
  }

  let active = true;
  let probedAlternate = false;
  let altUnsub: Unsubscribe | null = null;
  let usingAlternate = false;

  const userDocPath = ['users', uid];
  const primaryUnsub = onSnapshot(
    doc(services.db, 'users', uid),
    (snap) => {
      if (!active) return;

      const primaryInfo = snap.exists()
        ? extractBalanceInfo(snap.data() as Record<string, unknown>, userDocPath)
        : {
            exists: false,
            matched: false,
            krons: 0,
            docPath: userDocPath,
            balancePath: 'kronBalance',
            isStringField: false,
          };

      if (primaryInfo.matched && primaryInfo.krons > 0) {
        if (altUnsub) {
          altUnsub();
          altUnsub = null;
          usingAlternate = false;
        }
        onUpdate(primaryInfo);
        return;
      }

      if (!usingAlternate) {
        onUpdate(primaryInfo);
      }

      // If primary users/{uid} had 0 or no matched Kron field, probe alternate wallet locations once
      if (!probedAlternate) {
        probedAlternate = true;
        void probeAlternateWalletLocation(services.db, uid).then((altInfo) => {
          if (!active || !altInfo) return;
          if (altInfo.krons > 0 || (!primaryInfo.exists && altInfo.exists)) {
            usingAlternate = true;
            onUpdate(altInfo);
            altUnsub = onSnapshot(
              docRefFromPath(services.db, altInfo.docPath),
              (altSnap) => {
                if (!active) return;
                if (!altSnap.exists()) return;
                const liveAlt = extractBalanceInfo(
                  altSnap.data() as Record<string, unknown>,
                  altInfo.docPath
                );
                onUpdate(liveAlt);
              },
              () => {
                // Keep last known snapshot if alternate listener drops
              }
            );
          }
        });
      }
    },
    (error) => {
      if (!active) return;
      // Even if users/{uid} fails, try probing wallets/{uid} before surfacing error
      if (!probedAlternate) {
        probedAlternate = true;
        void probeAlternateWalletLocation(services.db, uid).then((altInfo) => {
          if (!active) return;
          if (altInfo) {
            usingAlternate = true;
            onUpdate(altInfo);
            altUnsub = onSnapshot(
              docRefFromPath(services.db, altInfo.docPath),
              (altSnap) => {
                if (!active || !altSnap.exists()) return;
                onUpdate(
                  extractBalanceInfo(
                    altSnap.data() as Record<string, unknown>,
                    altInfo.docPath
                  )
                );
              },
              () => {}
            );
            return;
          }
          if (onError) {
            onError(error instanceof Error ? error : new Error(String(error)));
          }
        });
      } else if (onError) {
        onError(error instanceof Error ? error : new Error(String(error)));
      }
    }
  );

  return () => {
    active = false;
    primaryUnsub();
    if (altUnsub) altUnsub();
  };
}

export async function payWithXylorixWallet(params: {
  uid: string;
  itemName: string;
  amountKrons: number;
  orderId: string;
  walletDocPath?: string[];
}): Promise<XylorixPaymentResult> {
  const services = getXylorixServices();
  if (!services) {
    throw new Error('Xylorix wallet is not connected to this app yet.');
  }

  const { uid, itemName, amountKrons, orderId, walletDocPath } = params;
  const safeAmount = Math.max(1, Math.floor(amountKrons));
  const safeOrderId = orderId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  const safeItemName = itemName.trim().slice(0, 80);

  if (!services.auth.currentUser || services.auth.currentUser.uid !== uid) {
    throw new Error('Please sign in to your Xylorix Google account first.');
  }

  // Resolve the active wallet document path automatically before running the transaction
  let targetDocPath: string[] =
    walletDocPath && walletDocPath.length >= 2 ? walletDocPath : ['users', uid];

  if (!walletDocPath) {
    try {
      const primarySnap = await getDoc(doc(services.db, 'users', uid));
      const primaryInfo = primarySnap.exists()
        ? extractBalanceInfo(primarySnap.data() as Record<string, unknown>, ['users', uid])
        : null;
      if (!primaryInfo || !primaryInfo.matched || primaryInfo.krons < safeAmount) {
        const altInfo = await probeAlternateWalletLocation(services.db, uid);
        if (altInfo && altInfo.matched && altInfo.krons >= safeAmount) {
          targetDocPath = altInfo.docPath;
        } else if (!primarySnap.exists() && altInfo?.exists) {
          targetDocPath = altInfo.docPath;
        }
      }
    } catch {
      const altInfo = await probeAlternateWalletLocation(services.db, uid);
      if (altInfo?.exists) {
        targetDocPath = altInfo.docPath;
      }
    }
  }

  const walletRef = docRefFromPath(services.db, targetDocPath);
  const purchaseRef = doc(services.db, 'users', uid, 'purchases', safeOrderId);

  const executeTx = async (includeUpdatedAt: boolean): Promise<number> => {
    return runTransaction(services.db, async (tx) => {
      const walletSnap = await tx.get(walletRef);
      if (!walletSnap.exists()) {
        throw new Error('INSUFFICIENT_FUNDS');
      }

      const walletData = walletSnap.data() as Record<string, unknown>;
      const info = extractBalanceInfo(walletData, targetDocPath);

      if (!info.matched || info.krons < safeAmount) {
        throw new Error('INSUFFICIENT_FUNDS');
      }

      const nextBalance = roundKrons(info.krons - safeAmount);
      const nextValue: number | string = info.isStringField
        ? String(nextBalance)
        : nextBalance;

      const walletUpdate: Record<string, unknown> = {};

      if (info.arrayMatch) {
        const { arrayKey, index, valueKey } = info.arrayMatch;
        const currentList = Array.isArray(walletData[arrayKey])
          ? [...(walletData[arrayKey] as unknown[])]
          : [];
        const currentItem = currentList[index];
        if (isPlainRecord(currentItem)) {
          currentList[index] = {
            ...currentItem,
            [valueKey]: nextValue,
          };
          walletUpdate[arrayKey] = currentList;
        }
      } else {
        walletUpdate[info.balancePath] = nextValue;
      }

      if (includeUpdatedAt && 'updatedAt' in walletData) {
        walletUpdate.updatedAt = serverTimestamp();
      }

      tx.update(walletRef, walletUpdate);
      tx.set(purchaseRef, {
        ownerId: uid,
        appName: 'Frost',
        itemName: safeItemName,
        orderId: safeOrderId,
        amountKrons: safeAmount,
        createdAt: serverTimestamp(),
      });

      return nextBalance;
    });
  };

  let newKronBalance: number;
  try {
    newKronBalance = await executeTx(true);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (
      msg.includes('permission-denied') ||
      msg.includes('Missing or insufficient permissions')
    ) {
      // Retry without updatedAt in case Xylorix rules allowlist only the balance field
      newKronBalance = await executeTx(false);
    } else {
      throw err;
    }
  }

  return {
    orderId: safeOrderId,
    newKronBalance,
    amountKrons: safeAmount,
  };
}
