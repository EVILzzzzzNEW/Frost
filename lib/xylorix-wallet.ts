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
  doc,
  getFirestore,
  onSnapshot,
  runTransaction,
  serverTimestamp,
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

export interface XylorixWalletSnapshot {
  exists: boolean;
  krons: number;
  balanceField: string;
}

export interface XylorixPaymentResult {
  orderId: string;
  newKronBalance: number;
  amountKrons: number;
}

const XYLORIX_APP_NAME = 'xylorix-wallet';
const BALANCE_FIELD_CANDIDATES = [
  'kronBalance',
  'krons',
  'kronsBalance',
  'balance',
  'walletBalance',
  'kron',
] as const;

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

function extractBalanceInfo(data: Record<string, unknown> | undefined): {
  krons: number;
  balanceField: string;
} {
  if (!data) return { krons: 0, balanceField: 'kronBalance' };
  for (const key of BALANCE_FIELD_CANDIDATES) {
    const val = data[key];
    if (typeof val === 'number' && Number.isFinite(val)) {
      return {
        krons: Math.max(0, Math.round(val * 100) / 100),
        balanceField: key,
      };
    }
  }
  return { krons: 0, balanceField: 'kronBalance' };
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
    onUpdate({ exists: false, krons: 0, balanceField: 'krons' });
    return () => {};
  }

  return onSnapshot(
    doc(services.db, 'users', uid),
    (snap) => {
      if (!snap.exists()) {
        onUpdate({ exists: false, krons: 0, balanceField: 'krons' });
        return;
      }
      const { krons, balanceField } = extractBalanceInfo(
        snap.data() as Record<string, unknown>
      );
      onUpdate({ exists: true, krons, balanceField });
    },
    (error) => {
      if (onError) {
        onError(error instanceof Error ? error : new Error(String(error)));
      }
    }
  );
}

export async function payWithXylorixWallet(params: {
  uid: string;
  itemName: string;
  amountKrons: number;
  orderId: string;
}): Promise<XylorixPaymentResult> {
  const services = getXylorixServices();
  if (!services) {
    throw new Error('Xylorix wallet is not connected to this app yet.');
  }

  const { uid, itemName, amountKrons, orderId } = params;
  const safeAmount = Math.max(1, Math.floor(amountKrons));
  const safeOrderId = orderId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  const safeItemName = itemName.trim().slice(0, 80);

  if (!services.auth.currentUser || services.auth.currentUser.uid !== uid) {
    throw new Error('Please sign in to your Xylorix Google account first.');
  }

  const userRef = doc(services.db, 'users', uid);
  const purchaseRef = doc(services.db, 'users', uid, 'purchases', safeOrderId);

  const executeTx = async (includeUpdatedAt: boolean): Promise<number> => {
    return runTransaction(services.db, async (tx) => {
      const userSnap = await tx.get(userRef);
      if (!userSnap.exists()) {
        throw new Error(
          'No Xylorix wallet was found for this Google account. Open Xylorix once with this account first.'
        );
      }

      const userData = userSnap.data() as Record<string, unknown>;
      const { krons, balanceField } = extractBalanceInfo(userData);

      if (krons < safeAmount) {
        throw new Error(
          `Not enough Krons. You have ₭${krons.toLocaleString()}, but this pack costs ₭${safeAmount.toLocaleString()}.`
        );
      }

      const nextBalance = Math.max(0, Math.round((krons - safeAmount) * 100) / 100);
      const userUpdate: Record<string, unknown> = {
        [balanceField]: nextBalance,
      };
      if (includeUpdatedAt && 'updatedAt' in userData) {
        userUpdate.updatedAt = serverTimestamp();
      }

      tx.update(userRef, userUpdate);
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
    if (msg.includes('permission-denied') || msg.includes('Missing or insufficient permissions')) {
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
