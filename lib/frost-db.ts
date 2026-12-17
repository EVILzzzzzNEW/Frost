'use client';

import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  getEffectiveBanner,
  getEffectiveNameColor,
  getEffectiveTier,
  getTodayDateKey,
  getYesterdayDateKey,
  type BannerId,
  type FoodId,
  type NameColorId,
  type PackAmount,
  type SubscriptionTier,
} from './frost-catalog';
import {
  getHostedSiteByName as getLocalHostedSiteByName,
  saveHostedSite as saveLocalHostedSite,
  type HostedSite,
} from './frost-storage';

import {
  DEFAULT_COSMETICS,
  normalizeCosmetics,
  VALID_CLOTHING_IDS,
  VALID_SKIN_IDS,
  type ClothingItemDef,
  type EquippedCosmetics,
} from './frost-wardrobe';

export interface FrostUser {
  loginCode: string;
  userId: string;
  name: string;
  snowflakes: number;
  feedStreak: number;
  lastFedDate: string;
  inventory: Partial<Record<FoodId, number>>;
  subscriptionTier: SubscriptionTier;
  subscriptionExpiresAt: number;
  nameColor: NameColorId;
  banner: BannerId;
  ownedSkins: string[];
  ownedClothes: string[];
  equippedCosmetics: EquippedCosmetics;
}

export interface DirectoryUser {
  userId: string;
  name: string;
  subscriptionTier: SubscriptionTier;
  subscriptionExpiresAt: number;
  nameColor: NameColorId;
  banner: BannerId;
  equippedCosmetics: EquippedCosmetics;
}

export interface InboxPackItem {
  id: string;
  recipientUserId: string;
  senderUserId: string;
  senderName: string;
  senderNameColor: NameColorId;
  senderCosmetics: EquippedCosmetics;
  packAmount: PackAmount;
  claimed: boolean;
}

export interface SubscriptionCodeRecord {
  code: string;
  tier: 'pro' | 'premium';
  durationMs: number;
  durationLabel: string;
  used: boolean;
  usedByUserId: string;
}

export interface CloudHostedSite extends HostedSite {
  ownerUserId?: string;
  hideWatermark?: boolean;
}

const SESSION_CODE_KEY = 'frost_session_login_code_v1';

export function getSavedSessionCode(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SESSION_CODE_KEY);
    if (!raw || !/^[A-Z]{4}$/.test(raw)) return null;
    return raw;
  } catch {
    return null;
  }
}

export function setSavedSessionCode(code: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!code) {
      window.localStorage.removeItem(SESSION_CODE_KEY);
    } else {
      window.localStorage.setItem(SESSION_CODE_KEY, code);
    }
  } catch {
    // Ignore storage errors
  }
}

function randomFourLetters(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  let out = '';
  for (let i = 0; i < 4; i++) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return out;
}

function randomFourDigits(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

function randomSubCode(tier: 'pro' | 'premium'): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${tier === 'pro' ? 'PRO' : 'PRM'}-${suffix}`;
}

function mapUserDoc(data: Record<string, unknown>): FrostUser {
  const rawOwnedSkins = Array.isArray(data.ownedSkins)
    ? data.ownedSkins.filter((s): s is string => typeof s === 'string' && VALID_SKIN_IDS.has(s))
    : [];
  const rawOwnedClothes = Array.isArray(data.ownedClothes)
    ? data.ownedClothes.filter((c): c is string => typeof c === 'string' && VALID_CLOTHING_IDS.has(c))
    : [];

  return {
    loginCode: String(data.loginCode ?? ''),
    userId: String(data.userId ?? ''),
    name: String(data.name ?? 'Frost User'),
    snowflakes: Math.max(0, Math.floor(Number(data.snowflakes ?? 0))),
    feedStreak: Math.max(0, Math.floor(Number(data.feedStreak ?? 0))),
    lastFedDate: String(data.lastFedDate ?? ''),
    inventory: (data.inventory as Partial<Record<FoodId, number>>) || {},
    subscriptionTier: (data.subscriptionTier as SubscriptionTier) || 'none',
    subscriptionExpiresAt: Math.max(0, Math.floor(Number(data.subscriptionExpiresAt ?? 0))),
    nameColor: (data.nameColor as NameColorId) || 'normal',
    banner: (data.banner as BannerId) || 'none',
    ownedSkins: Array.from(new Set(rawOwnedSkins)),
    ownedClothes: Array.from(new Set(rawOwnedClothes)),
    equippedCosmetics: normalizeCosmetics(data.equippedCosmetics),
  };
}

export async function loginWithCode(rawCode: string): Promise<FrostUser | null> {
  const code = rawCode.trim().toUpperCase();
  if (!/^[A-Z]{4}$/.test(code)) return null;
  const path = `frostUsers/${code}`;
  try {
    const snap = await getDoc(doc(db, 'frostUsers', code));
    if (!snap.exists()) return null;
    const user = mapUserDoc(snap.data());

    // If subscription expired, cleanly deactivate it in Firestore
    if (user.subscriptionTier !== 'none' && getEffectiveTier(user.subscriptionTier, user.subscriptionExpiresAt) === 'none') {
      await deactivateExpiredSubscription(user);
      return {
        ...user,
        subscriptionTier: 'none',
        subscriptionExpiresAt: 0,
        nameColor: 'normal',
        banner: 'none',
      };
    }

    return user;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function deactivateExpiredSubscription(user: FrostUser): Promise<void> {
  const path = `frostUsers/${user.loginCode}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'frostUsers', user.loginCode), {
      subscriptionTier: 'none',
      subscriptionExpiresAt: 0,
      nameColor: 'normal',
      banner: 'none',
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'frostUserDirectory', user.userId), {
      subscriptionTier: 'none',
      subscriptionExpiresAt: 0,
      nameColor: 'normal',
      banner: 'none',
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeToUser(
  loginCode: string,
  onUser: (user: FrostUser | null) => void
): Unsubscribe {
  const path = `frostUsers/${loginCode}`;
  return onSnapshot(
    doc(db, 'frostUsers', loginCode),
    (snap) => {
      if (!snap.exists()) {
        onUser(null);
        return;
      }
      onUser(mapUserDoc(snap.data()));
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export async function createUserInDebug(rawName: string): Promise<FrostUser> {
  const name = rawName.trim().slice(0, 40);
  if (!name) throw new Error('Name is required.');

  // Generate unique 4-letter login code & unique 4-digit userId
  let loginCode = randomFourLetters();
  for (let i = 0; i < 12; i++) {
    const existing = await getDoc(doc(db, 'frostUsers', loginCode));
    if (!existing.exists()) break;
    loginCode = randomFourLetters();
  }

  let userId = randomFourDigits();
  for (let i = 0; i < 12; i++) {
    const existingDir = await getDoc(doc(db, 'frostUserDirectory', userId));
    if (!existingDir.exists()) break;
    userId = randomFourDigits();
  }

  const path = `frostUsers/${loginCode}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'frostUsers', loginCode), {
      loginCode,
      userId,
      name,
      snowflakes: 0,
      feedStreak: 0,
      lastFedDate: '',
      inventory: {},
      subscriptionTier: 'none',
      subscriptionExpiresAt: 0,
      nameColor: 'normal',
      banner: 'none',
      ownedSkins: [],
      ownedClothes: [],
      equippedCosmetics: { ...DEFAULT_COSMETICS },
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'frostUserDirectory', userId), {
      userId,
      name,
      subscriptionTier: 'none',
      subscriptionExpiresAt: 0,
      nameColor: 'normal',
      banner: 'none',
      equippedCosmetics: { ...DEFAULT_COSMETICS },
      updatedAt: serverTimestamp(),
    });
    await batch.commit();

    return {
      loginCode,
      userId,
      name,
      snowflakes: 0,
      feedStreak: 0,
      lastFedDate: '',
      inventory: {},
      subscriptionTier: 'none',
      subscriptionExpiresAt: 0,
      nameColor: 'normal',
      banner: 'none',
      ownedSkins: [],
      ownedClothes: [],
      equippedCosmetics: { ...DEFAULT_COSMETICS },
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listAllUsersInDebug(): Promise<FrostUser[]> {
  const path = 'frostUsers';
  try {
    const q = query(
      collection(db, 'frostUsers'),
      where('subscriptionTier', 'in', ['none', 'pro', 'premium']),
      limit(500)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapUserDoc(d.data()))
      .sort((a, b) => a.name.localeCompare(b.name));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export function subscribeToAllUsersInDebug(
  onUsers: (users: FrostUser[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = 'frostUsers';
  const q = query(
    collection(db, 'frostUsers'),
    where('subscriptionTier', 'in', ['none', 'pro', 'premium']),
    limit(500)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => mapUserDoc(d.data()))
        .sort((a, b) => a.name.localeCompare(b.name));
      onUsers(list);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    }
  );
}

export async function adminGiveSnowflakes(
  user: FrostUser,
  addAmount: number
): Promise<void> {
  const amount = Math.floor(addAmount);
  if (amount <= 0) return;
  const nextTotal = Math.min(100000000, user.snowflakes + amount);
  const path = `frostUsers/${user.loginCode}`;
  try {
    await updateDoc(doc(db, 'frostUsers', user.loginCode), {
      snowflakes: nextTotal,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminSetSnowflakes(
  loginCode: string,
  exactAmount: number
): Promise<void> {
  const safe = Math.max(0, Math.min(100000000, Math.floor(exactAmount)));
  const path = `frostUsers/${loginCode}`;
  try {
    await updateDoc(doc(db, 'frostUsers', loginCode), {
      snowflakes: safe,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminRenameUser(
  user: FrostUser,
  newNameRaw: string
): Promise<void> {
  const newName = newNameRaw.trim().slice(0, 40);
  if (!newName) return;
  const path = `frostUsers/${user.loginCode}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'frostUsers', user.loginCode), {
      name: newName,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'frostUserDirectory', user.userId), {
      name: newName,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function buyFoodItem(
  user: FrostUser,
  foodId: FoodId,
  price: number
): Promise<void> {
  if (user.snowflakes < price) {
    throw new Error('Not enough snowflakes.');
  }
  const currentQty = Math.max(0, Math.floor(user.inventory[foodId] ?? 0));
  const nextInventory = {
    ...user.inventory,
    [foodId]: Math.min(9999, currentQty + 1),
  };
  const path = `frostUsers/${user.loginCode}`;
  try {
    await updateDoc(doc(db, 'frostUsers', user.loginCode), {
      snowflakes: Math.max(0, Math.floor(user.snowflakes - price)),
      inventory: nextInventory,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function feedFrostPet(
  user: FrostUser,
  foodId: FoodId
): Promise<{ newStreak: number; fedFirstTimeToday: boolean }> {
  const currentQty = Math.max(0, Math.floor(user.inventory[foodId] ?? 0));
  if (currentQty <= 0) {
    throw new Error('You do not have this food in your inventory.');
  }

  const nextInventory: Partial<Record<FoodId, number>> = {
    ...user.inventory,
    [foodId]: currentQty - 1,
  };

  const today = getTodayDateKey();
  const yesterday = getYesterdayDateKey();

  let newStreak = user.feedStreak;
  let fedFirstTimeToday = false;

  if (user.lastFedDate === today) {
    newStreak = Math.max(1, user.feedStreak);
  } else if (user.lastFedDate === yesterday) {
    newStreak = user.feedStreak + 1;
    fedFirstTimeToday = true;
  } else {
    newStreak = 1;
    fedFirstTimeToday = true;
  }

  const path = `frostUsers/${user.loginCode}`;
  try {
    await updateDoc(doc(db, 'frostUsers', user.loginCode), {
      inventory: nextInventory,
      feedStreak: newStreak,
      lastFedDate: today,
      updatedAt: serverTimestamp(),
    });
    return { newStreak, fedFirstTimeToday };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function lookupUserById(rawId: string): Promise<DirectoryUser | null> {
  const userId = rawId.trim();
  if (!/^[0-9]{4}$/.test(userId)) return null;
  const path = `frostUserDirectory/${userId}`;
  try {
    const snap = await getDoc(doc(db, 'frostUserDirectory', userId));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      userId: String(d.userId ?? userId),
      name: String(d.name ?? 'Frost User'),
      subscriptionTier: (d.subscriptionTier as SubscriptionTier) || 'none',
      subscriptionExpiresAt: Math.max(0, Math.floor(Number(d.subscriptionExpiresAt ?? 0))),
      nameColor: (d.nameColor as NameColorId) || 'normal',
      banner: (d.banner as BannerId) || 'none',
      equippedCosmetics: normalizeCosmetics(d.equippedCosmetics),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function sendSnowflakePack(
  sender: FrostUser,
  recipient: DirectoryUser,
  packAmount: PackAmount
): Promise<void> {
  if (sender.userId === recipient.userId) {
    throw new Error('You cannot send snowflakes to yourself.');
  }
  if (sender.snowflakes < packAmount) {
    throw new Error('Not enough snowflakes for this pack.');
  }

  const senderEffectiveColor = getEffectiveNameColor(
    sender.subscriptionTier,
    sender.subscriptionExpiresAt,
    sender.nameColor
  );

  const itemId = `pack_${Date.now()}_${Math.floor(Math.random() * 100000)}`;
  const path = `frostInbox/${itemId}`;

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'frostUsers', sender.loginCode), {
      snowflakes: Math.max(0, Math.floor(sender.snowflakes - packAmount)),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'frostInbox', itemId), {
      recipientUserId: recipient.userId,
      senderUserId: sender.userId,
      senderName: sender.name.slice(0, 40),
      senderNameColor: senderEffectiveColor,
      senderCosmetics: normalizeCosmetics(sender.equippedCosmetics),
      packAmount,
      claimed: false,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeToInbox(
  recipientUserId: string,
  onItems: (items: InboxPackItem[]) => void
): Unsubscribe {
  const path = 'frostInbox';
  const q = query(
    collection(db, 'frostInbox'),
    where('recipientUserId', '==', recipientUserId),
    limit(50)
  );
  return onSnapshot(
    q,
    (snap) => {
      const unclaimed: InboxPackItem[] = [];
      snap.docs.forEach((d) => {
        const data = d.data();
        if (!data.claimed) {
          unclaimed.push({
            id: d.id,
            recipientUserId: String(data.recipientUserId ?? ''),
            senderUserId: String(data.senderUserId ?? ''),
            senderName: String(data.senderName ?? 'Unknown'),
            senderNameColor: (data.senderNameColor as NameColorId) || 'normal',
            senderCosmetics: normalizeCosmetics(data.senderCosmetics),
            packAmount: Number(data.packAmount ?? 50) as PackAmount,
            claimed: false,
          });
        }
      });
      onItems(unclaimed);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function claimInboxPack(
  user: FrostUser,
  item: InboxPackItem
): Promise<void> {
  const path = `frostInbox/${item.id}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'frostInbox', item.id), {
      claimed: true,
    });
    batch.update(doc(db, 'frostUsers', user.loginCode), {
      snowflakes: Math.min(100000000, Math.floor(user.snowflakes + item.packAmount)),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createSubscriptionCodeInDebug(
  tier: 'pro' | 'premium',
  durationMs: number,
  durationLabel: string
): Promise<SubscriptionCodeRecord> {
  let code = randomSubCode(tier);
  for (let i = 0; i < 8; i++) {
    const snap = await getDoc(doc(db, 'subscriptionCodes', code));
    if (!snap.exists()) break;
    code = randomSubCode(tier);
  }

  const safeMs = Math.max(60000, Math.min(315360000000, Math.floor(durationMs)));
  const safeLabel = durationLabel.trim().slice(0, 40) || '1 day';
  const path = `subscriptionCodes/${code}`;

  try {
    await setDoc(doc(db, 'subscriptionCodes', code), {
      code,
      tier,
      durationMs: safeMs,
      durationLabel: safeLabel,
      used: false,
      usedByUserId: '',
      createdAt: serverTimestamp(),
    });
    return {
      code,
      tier,
      durationMs: safeMs,
      durationLabel: safeLabel,
      used: false,
      usedByUserId: '',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listSubscriptionCodesInDebug(): Promise<SubscriptionCodeRecord[]> {
  const path = 'subscriptionCodes';
  try {
    const q = query(
      collection(db, 'subscriptionCodes'),
      where('tier', 'in', ['pro', 'premium']),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        code: String(data.code ?? d.id),
        tier: (data.tier as 'pro' | 'premium') || 'pro',
        durationMs: Math.floor(Number(data.durationMs ?? 86400000)),
        durationLabel: String(data.durationLabel ?? '1 day'),
        used: Boolean(data.used),
        usedByUserId: String(data.usedByUserId ?? ''),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function redeemSubscriptionCode(
  user: FrostUser,
  rawCode: string,
  expectedTier: 'pro' | 'premium'
): Promise<{ tier: 'pro' | 'premium'; bonusSnowflakes: number; durationLabel: string }> {
  const code = rawCode.trim().toUpperCase();
  if (!/^[A-Z0-9\-]{4,24}$/.test(code)) {
    throw new Error('Invalid purchase code.');
  }

  const path = `subscriptionCodes/${code}`;
  try {
    const snap = await getDoc(doc(db, 'subscriptionCodes', code));
    if (!snap.exists()) {
      throw new Error('Purchase code not found.');
    }
    const data = snap.data();
    if (data.used) {
      throw new Error('This purchase code has already been used.');
    }
    const tier = data.tier as 'pro' | 'premium';
    if (tier !== expectedTier) {
      throw new Error(
        `This code is for ${tier === 'pro' ? 'Pro' : 'Premium'}. Please redeem it on the ${tier === 'pro' ? 'Pro' : 'Premium'} card.`
      );
    }

    const durationMs = Math.floor(Number(data.durationMs ?? 86400000));
    const durationLabel = String(data.durationLabel ?? '1 day');
    const bonusSnowflakes = tier === 'premium' ? 3000 : 1500;
    const expiresAt = Math.floor(Date.now() + durationMs);

    const nextNameColor: NameColorId =
      user.nameColor === 'normal' ? 'pro-aura' : user.nameColor;
    const nextBanner: BannerId =
      user.banner === 'none' ? 'pro-aura' : user.banner;

    const batch = writeBatch(db);
    batch.update(doc(db, 'subscriptionCodes', code), {
      used: true,
      usedByUserId: user.userId,
    });
    batch.update(doc(db, 'frostUsers', user.loginCode), {
      snowflakes: Math.min(100000000, Math.floor(user.snowflakes + bonusSnowflakes)),
      subscriptionTier: tier,
      subscriptionExpiresAt: expiresAt,
      nameColor: nextNameColor,
      banner: nextBanner,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'frostUserDirectory', user.userId), {
      subscriptionTier: tier,
      subscriptionExpiresAt: expiresAt,
      nameColor: nextNameColor,
      banner: nextBanner,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();

    return { tier, bonusSnowflakes, durationLabel };
  } catch (error) {
    if (error instanceof Error && !error.message.includes('permission')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateAccountStyle(
  user: FrostUser,
  nameColor: NameColorId,
  banner: BannerId
): Promise<void> {
  const safeColor = getEffectiveNameColor(
    user.subscriptionTier,
    user.subscriptionExpiresAt,
    nameColor
  );
  const safeBanner = getEffectiveBanner(
    user.subscriptionTier,
    user.subscriptionExpiresAt,
    banner
  );

  const path = `frostUsers/${user.loginCode}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'frostUsers', user.loginCode), {
      nameColor: safeColor,
      banner: safeBanner,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'frostUserDirectory', user.userId), {
      nameColor: safeColor,
      banner: safeBanner,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// --- Wardrobe: Buy & Equip Skins and Clothes (Saved Forever) ---
export async function buyAndEquipSkin(
  user: FrostUser,
  skinId: string,
  price: number
): Promise<void> {
  if (!VALID_SKIN_IDS.has(skinId)) {
    throw new Error('Invalid skin.');
  }
  const alreadyOwned = skinId === 'classic-red' || user.ownedSkins.includes(skinId);
  if (!alreadyOwned && user.snowflakes < price) {
    throw new Error('Not enough snowflakes for this skin.');
  }

  const nextOwnedSkins = alreadyOwned
    ? user.ownedSkins
    : Array.from(new Set([...user.ownedSkins, skinId])).slice(0, 40);
  const nextCosmetics: EquippedCosmetics = {
    ...normalizeCosmetics(user.equippedCosmetics),
    skin: skinId,
  };
  const nextSnowflakes = alreadyOwned
    ? user.snowflakes
    : Math.max(0, Math.floor(user.snowflakes - price));

  const path = `frostUsers/${user.loginCode}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'frostUsers', user.loginCode), {
      snowflakes: nextSnowflakes,
      ownedSkins: nextOwnedSkins,
      equippedCosmetics: nextCosmetics,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'frostUserDirectory', user.userId), {
      equippedCosmetics: nextCosmetics,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function buyAndEquipClothing(
  user: FrostUser,
  item: ClothingItemDef
): Promise<void> {
  if (!VALID_CLOTHING_IDS.has(item.id)) {
    throw new Error('Invalid clothing item.');
  }
  const alreadyOwned = user.ownedClothes.includes(item.id);
  if (!alreadyOwned && user.snowflakes < item.price) {
    throw new Error('Not enough snowflakes for this item.');
  }

  const nextOwnedClothes = alreadyOwned
    ? user.ownedClothes
    : Array.from(new Set([...user.ownedClothes, item.id])).slice(0, 60);
  const nextCosmetics: EquippedCosmetics = {
    ...normalizeCosmetics(user.equippedCosmetics),
    [item.category]: item.id,
  };
  const nextSnowflakes = alreadyOwned
    ? user.snowflakes
    : Math.max(0, Math.floor(user.snowflakes - item.price));

  const path = `frostUsers/${user.loginCode}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'frostUsers', user.loginCode), {
      snowflakes: nextSnowflakes,
      ownedClothes: nextOwnedClothes,
      equippedCosmetics: nextCosmetics,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'frostUserDirectory', user.userId), {
      equippedCosmetics: nextCosmetics,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateEquippedCosmetics(
  user: FrostUser,
  nextRaw: EquippedCosmetics
): Promise<void> {
  const safe = normalizeCosmetics(nextRaw);
  // Enforce ownership client-side before persisting
  if (safe.skin !== 'classic-red' && !user.ownedSkins.includes(safe.skin)) {
    safe.skin = 'classic-red';
  }
  if (safe.shirt && !user.ownedClothes.includes(safe.shirt)) safe.shirt = '';
  if (safe.jacket && !user.ownedClothes.includes(safe.jacket)) safe.jacket = '';
  if (safe.hat && !user.ownedClothes.includes(safe.hat)) safe.hat = '';
  if (safe.accessory && !user.ownedClothes.includes(safe.accessory)) safe.accessory = '';

  const path = `frostUsers/${user.loginCode}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'frostUsers', user.loginCode), {
      equippedCosmetics: safe,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'frostUserDirectory', user.userId), {
      equippedCosmetics: safe,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function creditPurchasedSnowflakes(params: {
  user: FrostUser;
  packSnowflakes: 100 | 500 | 1000;
  amountKrons: number;
  orderId: string;
  xylorixUid: string;
}): Promise<number> {
  const { user, packSnowflakes, amountKrons, orderId, xylorixUid } = params;
  const safeOrderId = orderId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  const safeXylorixUid = xylorixUid.trim().slice(0, 128);
  const path = `snowflakePurchases/${safeOrderId}`;

  try {
    // Prevent duplicate fulfillment if the same orderId was already processed
    const existingReceipt = await getDoc(doc(db, 'snowflakePurchases', safeOrderId));
    if (existingReceipt.exists()) {
      return user.snowflakes;
    }

    // Fetch latest balance so we never overwrite concurrent snowflake updates
    const freshSnap = await getDoc(doc(db, 'frostUsers', user.loginCode));
    const currentSnowflakes = freshSnap.exists()
      ? Math.max(0, Math.floor(Number(freshSnap.data().snowflakes ?? user.snowflakes)))
      : user.snowflakes;
    const nextTotal = Math.min(100000000, currentSnowflakes + packSnowflakes);

    const batch = writeBatch(db);
    batch.set(doc(db, 'snowflakePurchases', safeOrderId), {
      orderId: safeOrderId,
      recipientUserId: user.userId,
      packSnowflakes,
      amountKrons: Math.floor(amountKrons),
      paymentMethod: 'xylorix',
      xylorixUid: safeXylorixUid,
      createdAt: serverTimestamp(),
    });
    batch.update(doc(db, 'frostUsers', user.loginCode), {
      snowflakes: nextTotal,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return nextTotal;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- Cloud-Backed Hosted Sites (with local IndexedDB fallback for >900KB HTML) ---
export async function checkHostedSiteNameTaken(name: string): Promise<boolean> {
  const local = await getLocalHostedSiteByName(name);
  if (local) return true;

  if (!/^[a-z0-9\-]{1,48}$/.test(name)) return false;
  const path = `hostedSites/${name}`;
  try {
    const snap = await getDoc(doc(db, 'hostedSites', name));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function publishHostedSite(site: CloudHostedSite): Promise<void> {
  // Always save locally for instant access & large-file fallback
  await saveLocalHostedSite(site);

  // Also persist to Firestore if HTML fits cleanly inside the 1MB Firestore doc limit
  if (site.html.length <= 890000) {
    const path = `hostedSites/${site.name}`;
    try {
      await setDoc(doc(db, 'hostedSites', site.name), {
        name: site.name,
        url: site.url.slice(0, 160),
        fileName: site.fileName.slice(0, 120),
        html: site.html,
        sizeBytes: Math.max(1, Math.floor(site.sizeBytes)),
        ownerUserId: (site.ownerUserId ?? '').slice(0, 16),
        hideWatermark: Boolean(site.hideWatermark),
        createdAt: Math.floor(site.createdAt),
        expiresAt: Math.floor(site.expiresAt),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
}

export async function fetchHostedSiteByName(name: string): Promise<CloudHostedSite | null> {
  if (/^[a-z0-9\-]{1,48}$/.test(name)) {
    const path = `hostedSites/${name}`;
    try {
      const snap = await getDoc(doc(db, 'hostedSites', name));
      if (snap.exists()) {
        const d = snap.data();
        return {
          id: `${name}-${d.createdAt}`,
          name: String(d.name ?? name),
          url: String(d.url ?? ''),
          fileName: String(d.fileName ?? 'index.html'),
          html: String(d.html ?? ''),
          sizeBytes: Math.floor(Number(d.sizeBytes ?? 0)),
          ownerUserId: String(d.ownerUserId ?? ''),
          hideWatermark: Boolean(d.hideWatermark),
          createdAt: Math.floor(Number(d.createdAt ?? 0)),
          expiresAt: Math.floor(Number(d.expiresAt ?? 0)),
        };
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  }

  const local = await getLocalHostedSiteByName(name);
  return local ? { ...local, hideWatermark: false } : null;
}
