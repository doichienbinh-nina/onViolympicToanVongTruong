import { RewardTransactionRecord, WarriorPassportFile, WarriorProfileData } from './types';

/**
 * Generates an anonymous random UUID v4 without using device fingerprinting, IP, or personal info.
 */
export function generateUuidV4(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 16; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0'));
  return `${hex.slice(0, 4).join('')}-${hex.slice(4, 6).join('')}-${hex.slice(6, 8).join('')}-${hex
    .slice(8, 10)
    .join('')}-${hex.slice(10, 16).join('')}`;
}

export function isValidUuid(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value.trim())
  );
}

/**
 * Strips prototype-pollution keys (__proto__, constructor, prototype) recursively from parsed JSON.
 */
export function sanitizeParsedJson<T>(input: T): T {
  if (input === null || typeof input !== 'object') {
    return input;
  }
  if (Array.isArray(input)) {
    return input.map((item) => sanitizeParsedJson(item)) as unknown as T;
  }
  const clean: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(input as Record<string, unknown>)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
      continue;
    }
    clean[key] = sanitizeParsedJson(val);
  }
  return clean as T;
}

/**
 * Deterministic 64-bit FNV-1a style integrity digest for Warrior Passport JSON validation.
 */
export function computePassportChecksum(
  payload: Omit<WarriorPassportFile, 'checksum'>
): string {
  const serialized = JSON.stringify({
    appId: payload.appId,
    schemaVersion: payload.schemaVersion,
    backupDate: payload.backupDate,
    profileId: payload.profileId,
    xp: payload.profile.xp,
    coins: payload.profile.coins,
    txCount: payload.transactions.length,
    txSumXp: payload.transactions.reduce((sum, t) => sum + (Number(t.xpDelta) || 0), 0),
    txSumCoins: payload.transactions.reduce((sum, t) => sum + (Number(t.coinsDelta) || 0), 0),
  });

  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < serialized.length; i++) {
    const code = serialized.charCodeAt(i);
    h1 ^= code;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= code + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `mw2-${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0)
    .toString(16)
    .padStart(8, '0')}`;
}

export interface EconomyConsistencyReport {
  consistent: boolean;
  profileXp: number;
  ledgerXpSum: number;
  profileCoins: number;
  ledgerCoinsSum: number;
  warnings: string[];
}

/**
 * Verifies consistency between profile XP/Coins and the RewardTransactionRecord ledger.
 * Note: Client-side files can still be edited by technical users; this catches corruption and mismatch honestly.
 */
export function verifyEconomyConsistency(
  profile: WarriorProfileData,
  transactions: RewardTransactionRecord[]
): EconomyConsistencyReport {
  const warnings: string[] = [];
  const ledgerXpSum = transactions.reduce((acc, tx) => acc + (Number(tx.xpDelta) || 0), 0);
  const ledgerCoinsSum = transactions.reduce((acc, tx) => acc + (Number(tx.coinsDelta) || 0), 0);

  if (profile.xp < 0 || !Number.isFinite(profile.xp)) {
    warnings.push('Chỉ số XP không hợp lệ (âm hoặc không phải số).');
  }
  if (profile.coins < 0 || !Number.isFinite(profile.coins)) {
    warnings.push('Chỉ số Math Coins không hợp lệ (âm hoặc không phải số).');
  }

  // Only enforce strict ledger equality when transactions exist or profile has earned XP/Coins
  if (transactions.length > 0) {
    if (profile.xp !== ledgerXpSum) {
      warnings.push(
        `Chênh lệch nhật ký XP: hồ sơ ghi ${profile.xp} XP nhưng tổng giao dịch là ${ledgerXpSum} XP.`
      );
    }
    if (profile.coins !== ledgerCoinsSum) {
      warnings.push(
        `Chênh lệch nhật ký Math Coins: hồ sơ ghi ${profile.coins} Xu nhưng tổng giao dịch là ${ledgerCoinsSum} Xu.`
      );
    }
  } else if (profile.xp > 0 || profile.coins > 0) {
    warnings.push('Hồ sơ có XP/Xu nhưng thiếu nhật ký giao dịch tương ứng.');
  }

  // Check duplicate txIds
  const seenTxIds = new Set<string>();
  for (const tx of transactions) {
    if (seenTxIds.has(tx.txId)) {
      warnings.push(`Phát hiện mã giao dịch trùng lặp: ${tx.txId}.`);
      break;
    }
    seenTxIds.add(tx.txId);
  }

  return {
    consistent: warnings.length === 0,
    profileXp: profile.xp,
    ledgerXpSum,
    profileCoins: profile.coins,
    ledgerCoinsSum,
    warnings,
  };
}

export interface BrowserStorageEstimate {
  supported: boolean;
  usageBytes: number | null;
  quotaBytes: number | null;
  isPersistent: boolean | null;
}

export async function inspectBrowserStorage(): Promise<BrowserStorageEstimate> {
  if (typeof navigator === 'undefined' || !navigator.storage) {
    return { supported: false, usageBytes: null, quotaBytes: null, isPersistent: null };
  }
  try {
    const [est, persisted] = await Promise.all([
      typeof navigator.storage.estimate === 'function'
        ? navigator.storage.estimate()
        : Promise.resolve({ usage: undefined, quota: undefined }),
      typeof navigator.storage.persisted === 'function'
        ? navigator.storage.persisted()
        : Promise.resolve(null),
    ]);
    return {
      supported: true,
      usageBytes: typeof est.usage === 'number' ? est.usage : null,
      quotaBytes: typeof est.quota === 'number' ? est.quota : null,
      isPersistent: persisted,
    };
  } catch {
    return { supported: false, usageBytes: null, quotaBytes: null, isPersistent: null };
  }
}

/**
 * Requests persistent browser storage via the Storage API when supported.
 * Never guarantees permanence — browser/OS can still clear data if user wipes site storage.
 */
export async function requestPersistentStorage(): Promise<boolean> {
  if (
    typeof navigator === 'undefined' ||
    !navigator.storage ||
    typeof navigator.storage.persist !== 'function'
  ) {
    return false;
  }
  try {
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}

export function formatBytesCompact(bytes: number | null): string {
  if (bytes === null || !Number.isFinite(bytes)) return 'Không rõ';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}
