import { levelService } from './core/LevelService';
import {
  GameEventLogRecord,
  IDB_DB_NAME,
  IDB_DB_VERSION,
  ProfileMutationInput,
  ProfileMutationResult,
  ProfileSavedSessionRecord,
  RewardTransactionRecord,
  WarriorProfileData,
} from './types';

export class StorageAdapterError extends Error {
  code: 'UNAVAILABLE' | 'QUOTA_EXCEEDED' | 'TRANSACTION_FAILED' | 'CORRUPT_DATA';

  constructor(
    code: 'UNAVAILABLE' | 'QUOTA_EXCEEDED' | 'TRANSACTION_FAILED' | 'CORRUPT_DATA',
    message: string
  ) {
    super(message);
    this.name = 'StorageAdapterError';
    this.code = code;
  }
}

/**
 * Storage Adapter contract: allows swapping IndexedDB for another backend
 * (e.g., future remote database) without rewriting Game Engine logic.
 */
export interface IGameStorageAdapter {
  readonly backend: 'indexeddb' | 'memory-fallback';
  init(): Promise<void>;
  getProfile(profileId: string): Promise<WarriorProfileData | null>;
  listProfiles(): Promise<WarriorProfileData[]>;
  saveProfile(profile: WarriorProfileData): Promise<void>;
  deleteProfile(profileId: string): Promise<void>;
  /**
   * Atomically updates profile + appends transactions + appends event logs in a single transaction.
   * Guarantees idempotency when `idempotencyEventId` is supplied.
   */
  commitProfileMutation(input: ProfileMutationInput): Promise<ProfileMutationResult>;
  listTransactions(profileId: string): Promise<RewardTransactionRecord[]>;
  listEvents(profileId: string): Promise<GameEventLogRecord[]>;
  saveSession(record: ProfileSavedSessionRecord): Promise<void>;
  listSessions(profileId: string): Promise<ProfileSavedSessionRecord[]>;
  deleteSession(profileId: string, sessionKey: string): Promise<void>;
  hasIdempotencyKey(key: string): Promise<boolean>;
  replaceProfileBundle(bundle: {
    profile: WarriorProfileData;
    transactions: RewardTransactionRecord[];
    events: GameEventLogRecord[];
    sessions: ProfileSavedSessionRecord[];
  }): Promise<void>;
  getMeta<T>(key: string): Promise<T | null>;
  setMeta<T>(key: string, value: T): Promise<void>;
}

const STORES = {
  profiles: 'profiles',
  transactions: 'transactions',
  events: 'events',
  sessions: 'sessions',
  idempotencyKeys: 'idempotency_keys',
  meta: 'meta',
} as const;

function classifyIdbError(err: unknown): StorageAdapterError {
  const domErr = err as { name?: string; message?: string } | null;
  if (domErr?.name === 'QuotaExceededError' || domErr?.name === 'NS_ERROR_DOM_QUOTA_REACHED') {
    return new StorageAdapterError(
      'QUOTA_EXCEEDED',
      'Bộ nhớ trình duyệt đã đầy. Hãy sao lưu Hộ chiếu Chiến binh và giải phóng dung lượng thiết bị.'
    );
  }
  if (domErr?.name === 'SecurityError' || domErr?.name === 'InvalidStateError') {
    return new StorageAdapterError(
      'UNAVAILABLE',
      'Trình duyệt đang chặn lưu trữ cục bộ (IndexedDB). Tiến độ chỉ tạm giữ trong phiên hiện tại.'
    );
  }
  return new StorageAdapterError(
    'TRANSACTION_FAILED',
    domErr?.message || 'Không thể lưu dữ liệu vào bộ nhớ cục bộ.'
  );
}

function requestToPromise<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(classifyIdbError(req.error));
  });
}

function txDone(tx: IDBTransaction): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(classifyIdbError(tx.error));
    tx.onerror = () => reject(classifyIdbError(tx.error));
  });
}

export class IndexedDBAdapter implements IGameStorageAdapter {
  readonly backend = 'indexeddb' as const;
  private db: IDBDatabase | null = null;
  private dbName: string;
  private dbVersion: number;

  constructor(dbName: string = IDB_DB_NAME, dbVersion: number = IDB_DB_VERSION) {
    this.dbName = dbName;
    this.dbVersion = dbVersion;
  }

  async init(): Promise<void> {
    if (this.db) return;
    if (typeof indexedDB === 'undefined') {
      throw new StorageAdapterError(
        'UNAVAILABLE',
        'Trình duyệt không hỗ trợ IndexedDB.'
      );
    }

    this.db = await new Promise<IDBDatabase>((resolve, reject) => {
      try {
        const req = indexedDB.open(this.dbName, this.dbVersion);
        req.onupgradeneeded = () => {
          const db = req.result;
          // Non-destructive upgrade: only create stores/indexes that do not exist yet
          if (!db.objectStoreNames.contains(STORES.profiles)) {
            db.createObjectStore(STORES.profiles, { keyPath: 'profileId' });
          }
          if (!db.objectStoreNames.contains(STORES.transactions)) {
            const txStore = db.createObjectStore(STORES.transactions, { keyPath: 'txId' });
            txStore.createIndex('by_profile', 'profileId', { unique: false });
            txStore.createIndex('by_profile_event', ['profileId', 'eventId'], { unique: false });
          }
          if (!db.objectStoreNames.contains(STORES.events)) {
            const evStore = db.createObjectStore(STORES.events, { keyPath: 'eventId' });
            evStore.createIndex('by_profile', 'profileId', { unique: false });
          }
          if (!db.objectStoreNames.contains(STORES.sessions)) {
            const sessStore = db.createObjectStore(STORES.sessions, { keyPath: 'compositeKey' });
            sessStore.createIndex('by_profile', 'profileId', { unique: false });
          }
          if (!db.objectStoreNames.contains(STORES.idempotencyKeys)) {
            const keyStore = db.createObjectStore(STORES.idempotencyKeys, { keyPath: 'key' });
            keyStore.createIndex('by_profile', 'profileId', { unique: false });
          }
          if (!db.objectStoreNames.contains(STORES.meta)) {
            db.createObjectStore(STORES.meta, { keyPath: 'key' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(classifyIdbError(req.error));
        req.onblocked = () =>
          reject(
            new StorageAdapterError(
              'UNAVAILABLE',
              'Cơ sở dữ liệu cục bộ đang bị khóa bởi tab khác. Hãy tải lại trang.'
            )
          );
      } catch (err) {
        reject(classifyIdbError(err));
      }
    });
  }

  private async ensureDb(): Promise<IDBDatabase> {
    if (!this.db) {
      await this.init();
    }
    if (!this.db) {
      throw new StorageAdapterError('UNAVAILABLE', 'IndexedDB chưa sẵn sàng.');
    }
    return this.db;
  }

  async getProfile(profileId: string): Promise<WarriorProfileData | null> {
    const db = await this.ensureDb();
    const tx = db.transaction(STORES.profiles, 'readonly');
    const res = await requestToPromise(
      tx.objectStore(STORES.profiles).get(profileId) as IDBRequest<WarriorProfileData | undefined>
    );
    return res ?? null;
  }

  async listProfiles(): Promise<WarriorProfileData[]> {
    const db = await this.ensureDb();
    const tx = db.transaction(STORES.profiles, 'readonly');
    const res = await requestToPromise(
      tx.objectStore(STORES.profiles).getAll() as IDBRequest<WarriorProfileData[]>
    );
    return (res ?? []).sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }

  async saveProfile(profile: WarriorProfileData): Promise<void> {
    const db = await this.ensureDb();
    const tx = db.transaction(STORES.profiles, 'readwrite');
    tx.objectStore(STORES.profiles).put(profile);
    await txDone(tx);
  }

  async deleteProfile(profileId: string): Promise<void> {
    const db = await this.ensureDb();
    const tx = db.transaction(
      [STORES.profiles, STORES.transactions, STORES.events, STORES.sessions, STORES.idempotencyKeys],
      'readwrite'
    );
    tx.objectStore(STORES.profiles).delete(profileId);

    const deleteByProfileIndex = (storeName: string) => {
      const store = tx.objectStore(storeName);
      const index = store.index('by_profile');
      const cursorReq = index.openCursor(IDBKeyRange.only(profileId));
      cursorReq.onsuccess = () => {
        const cursor = cursorReq.result;
        if (cursor) {
          cursor.delete();
          cursor.continue();
        }
      };
    };

    deleteByProfileIndex(STORES.transactions);
    deleteByProfileIndex(STORES.events);
    deleteByProfileIndex(STORES.sessions);
    deleteByProfileIndex(STORES.idempotencyKeys);

    await txDone(tx);
  }

  async hasIdempotencyKey(key: string): Promise<boolean> {
    const db = await this.ensureDb();
    const tx = db.transaction(STORES.idempotencyKeys, 'readonly');
    const found = await requestToPromise(tx.objectStore(STORES.idempotencyKeys).get(key));
    return Boolean(found);
  }

  async commitProfileMutation(input: ProfileMutationInput): Promise<ProfileMutationResult> {
    const db = await this.ensureDb();
    const tx = db.transaction(
      [STORES.profiles, STORES.transactions, STORES.events, STORES.idempotencyKeys],
      'readwrite'
    );
    const profileStore = tx.objectStore(STORES.profiles);
    const txStore = tx.objectStore(STORES.transactions);
    const eventStore = tx.objectStore(STORES.events);
    const keyStore = tx.objectStore(STORES.idempotencyKeys);

    const existing = await requestToPromise(
      profileStore.get(input.profile.profileId) as IDBRequest<WarriorProfileData | undefined>
    );

    // Atomic event-level idempotency check inside the same readwrite transaction
    if (input.idempotencyEventId) {
      const alreadyInProfile = existing?.processedEventIds?.includes(input.idempotencyEventId);
      const existingEvent = await requestToPromise(
        eventStore.get(input.idempotencyEventId) as IDBRequest<GameEventLogRecord | undefined>
      );
      if (alreadyInProfile || existingEvent) {
        await txDone(tx);
        return {
          applied: false,
          duplicate: true,
          profile: existing ?? input.profile,
        };
      }
    }

    // Atomic reward-level idempotency keys check inside the same readwrite transaction
    const requestedKeys = Array.from(new Set(input.idempotencyKeys ?? []));
    const blockedKeys: string[] = [];
    for (const k of requestedKeys) {
      const hit = await requestToPromise(keyStore.get(k));
      if (hit) blockedKeys.push(k);
    }
    if (requestedKeys.length > 0 && blockedKeys.length === requestedKeys.length) {
      await txDone(tx);
      return {
        applied: false,
        duplicate: true,
        blockedKeys,
        profile: existing ?? input.profile,
      };
    }

    const nowIso = new Date().toISOString();
    const nextProcessed = input.idempotencyEventId
      ? Array.from(new Set([...input.profile.processedEventIds, input.idempotencyEventId])).slice(
          -1000
        )
      : input.profile.processedEventIds;

    let skippedXp = 0;
    let skippedCoins = 0;
    const acceptedTransactions: RewardTransactionRecord[] = [];
    if (input.transactions?.length) {
      for (const record of input.transactions) {
        if (record.idempotencyKey && blockedKeys.includes(record.idempotencyKey)) {
          skippedXp += Number(record.xpDelta) || 0;
          skippedCoins += Number(record.coinsDelta) || 0;
          continue;
        }
        acceptedTransactions.push(record);
      }
    }

    const reconciledXp = Math.max(0, (Number(input.profile.xp) || 0) - skippedXp);
    const reconciledCoins = Math.max(0, (Number(input.profile.coins) || 0) - skippedCoins);
    const reconciledLevel =
      skippedXp > 0 ? levelService.getLevelProgress(reconciledXp) : null;

    const finalProfile: WarriorProfileData = {
      ...input.profile,
      xp: reconciledXp,
      coins: reconciledCoins,
      level: reconciledLevel ? reconciledLevel.level : input.profile.level,
      title: reconciledLevel ? reconciledLevel.rankTitle : input.profile.title,
      processedEventIds: nextProcessed,
      updatedAt: nowIso,
    };

    profileStore.put(finalProfile);

    for (const k of requestedKeys) {
      if (!blockedKeys.includes(k)) {
        keyStore.put({ key: k, profileId: finalProfile.profileId, createdAt: nowIso });
      }
    }

    for (const record of acceptedTransactions) {
      txStore.put(record);
    }

    if (input.events?.length) {
      for (const ev of input.events) {
        eventStore.put(ev);
      }
    }

    await txDone(tx);
    return { applied: true, duplicate: false, blockedKeys, profile: finalProfile };
  }

  async listTransactions(profileId: string): Promise<RewardTransactionRecord[]> {
    const db = await this.ensureDb();
    const tx = db.transaction(STORES.transactions, 'readonly');
    const index = tx.objectStore(STORES.transactions).index('by_profile');
    const list = await requestToPromise(
      index.getAll(IDBKeyRange.only(profileId)) as IDBRequest<RewardTransactionRecord[]>
    );
    return (list ?? []).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async listEvents(profileId: string): Promise<GameEventLogRecord[]> {
    const db = await this.ensureDb();
    const tx = db.transaction(STORES.events, 'readonly');
    const index = tx.objectStore(STORES.events).index('by_profile');
    const list = await requestToPromise(
      index.getAll(IDBKeyRange.only(profileId)) as IDBRequest<GameEventLogRecord[]>
    );
    return (list ?? []).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async saveSession(record: ProfileSavedSessionRecord): Promise<void> {
    const db = await this.ensureDb();
    const tx = db.transaction(STORES.sessions, 'readwrite');
    tx.objectStore(STORES.sessions).put(record);
    await txDone(tx);
  }

  async listSessions(profileId: string): Promise<ProfileSavedSessionRecord[]> {
    const db = await this.ensureDb();
    const tx = db.transaction(STORES.sessions, 'readonly');
    const index = tx.objectStore(STORES.sessions).index('by_profile');
    const list = await requestToPromise(
      index.getAll(IDBKeyRange.only(profileId)) as IDBRequest<ProfileSavedSessionRecord[]>
    );
    return (list ?? []).sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }

  async deleteSession(profileId: string, sessionKey: string): Promise<void> {
    const db = await this.ensureDb();
    const tx = db.transaction(STORES.sessions, 'readwrite');
    tx.objectStore(STORES.sessions).delete(`${profileId}::${sessionKey}`);
    await txDone(tx);
  }

  async replaceProfileBundle(bundle: {
    profile: WarriorProfileData;
    transactions: RewardTransactionRecord[];
    events: GameEventLogRecord[];
    sessions: ProfileSavedSessionRecord[];
  }): Promise<void> {
    const db = await this.ensureDb();
    const tx = db.transaction(
      [STORES.profiles, STORES.transactions, STORES.events, STORES.sessions, STORES.idempotencyKeys],
      'readwrite'
    );
    const profileId = bundle.profile.profileId;

    const clearStoreForProfile = (storeName: string): Promise<void> =>
      new Promise((resolve, reject) => {
        const store = tx.objectStore(storeName);
        const idx = store.index('by_profile');
        const req = idx.openCursor(IDBKeyRange.only(profileId));
        req.onsuccess = () => {
          const cursor = req.result;
          if (cursor) {
            cursor.delete();
            cursor.continue();
          } else {
            resolve();
          }
        };
        req.onerror = () => reject(classifyIdbError(req.error));
      });

    await Promise.all([
      clearStoreForProfile(STORES.transactions),
      clearStoreForProfile(STORES.events),
      clearStoreForProfile(STORES.sessions),
      clearStoreForProfile(STORES.idempotencyKeys),
    ]);

    tx.objectStore(STORES.profiles).put(bundle.profile);
    for (const item of bundle.transactions) {
      tx.objectStore(STORES.transactions).put({ ...item, profileId });
      if (item.idempotencyKey) {
        tx.objectStore(STORES.idempotencyKeys).put({
          key: item.idempotencyKey,
          profileId,
          createdAt: item.createdAt,
        });
      }
    }
    for (const ev of bundle.events) {
      tx.objectStore(STORES.events).put({ ...ev, profileId });
    }
    for (const sess of bundle.sessions) {
      tx.objectStore(STORES.sessions).put({
        ...sess,
        profileId,
        compositeKey: `${profileId}::${sess.sessionKey}`,
      });
    }

    await txDone(tx);
  }

  async getMeta<T>(key: string): Promise<T | null> {
    const db = await this.ensureDb();
    const tx = db.transaction(STORES.meta, 'readonly');
    const row = await requestToPromise(
      tx.objectStore(STORES.meta).get(key) as IDBRequest<{ key: string; value: T } | undefined>
    );
    return row ? row.value : null;
  }

  async setMeta<T>(key: string, value: T): Promise<void> {
    const db = await this.ensureDb();
    const tx = db.transaction(STORES.meta, 'readwrite');
    tx.objectStore(STORES.meta).put({ key, value });
    await txDone(tx);
  }
}

/**
 * In-memory fallback adapter used when IndexedDB is unavailable/blocked
 * or during deterministic automated testing. Supports simulating quota errors.
 */
export class MemoryStorageAdapter implements IGameStorageAdapter {
  readonly backend = 'memory-fallback' as const;
  private profiles = new Map<string, WarriorProfileData>();
  private transactions = new Map<string, RewardTransactionRecord>();
  private events = new Map<string, GameEventLogRecord>();
  private sessions = new Map<string, ProfileSavedSessionRecord>();
  private idempotencyKeys = new Map<string, { key: string; profileId: string; createdAt: string }>();
  private meta = new Map<string, unknown>();
  public simulateQuotaError = false;
  public simulateUnavailable = false;

  private checkHealth() {
    if (this.simulateUnavailable) {
      throw new StorageAdapterError(
        'UNAVAILABLE',
        'Trình duyệt không hỗ trợ hoặc đã chặn lưu trữ cục bộ.'
      );
    }
    if (this.simulateQuotaError) {
      throw new StorageAdapterError(
        'QUOTA_EXCEEDED',
        'Bộ nhớ trình duyệt đã đầy. Hãy sao lưu Hộ chiếu Chiến binh ngay.'
      );
    }
  }

  async init(): Promise<void> {
    if (this.simulateUnavailable) {
      throw new StorageAdapterError(
        'UNAVAILABLE',
        'Trình duyệt không hỗ trợ hoặc đã chặn lưu trữ cục bộ.'
      );
    }
  }

  async getProfile(profileId: string): Promise<WarriorProfileData | null> {
    const found = this.profiles.get(profileId);
    return found ? structuredClone(found) : null;
  }

  async listProfiles(): Promise<WarriorProfileData[]> {
    return Array.from(this.profiles.values())
      .map((p) => structuredClone(p))
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }

  async saveProfile(profile: WarriorProfileData): Promise<void> {
    this.checkHealth();
    this.profiles.set(profile.profileId, structuredClone(profile));
  }

  async deleteProfile(profileId: string): Promise<void> {
    this.checkHealth();
    this.profiles.delete(profileId);
    for (const [k, v] of this.transactions.entries()) {
      if (v.profileId === profileId) this.transactions.delete(k);
    }
    for (const [k, v] of this.events.entries()) {
      if (v.profileId === profileId) this.events.delete(k);
    }
    for (const [k, v] of this.sessions.entries()) {
      if (v.profileId === profileId) this.sessions.delete(k);
    }
    for (const [k, v] of this.idempotencyKeys.entries()) {
      if (v.profileId === profileId) this.idempotencyKeys.delete(k);
    }
  }

  async hasIdempotencyKey(key: string): Promise<boolean> {
    return this.idempotencyKeys.has(key);
  }

  async commitProfileMutation(input: ProfileMutationInput): Promise<ProfileMutationResult> {
    this.checkHealth();
    const existing = this.profiles.get(input.profile.profileId);

    if (input.idempotencyEventId) {
      const alreadyInProfile = existing?.processedEventIds?.includes(input.idempotencyEventId);
      const alreadyEvent = this.events.has(input.idempotencyEventId);
      if (alreadyInProfile || alreadyEvent) {
        return {
          applied: false,
          duplicate: true,
          profile: existing ? structuredClone(existing) : structuredClone(input.profile),
        };
      }
    }

    const requestedKeys = Array.from(new Set(input.idempotencyKeys ?? []));
    const blockedKeys = requestedKeys.filter((k) => this.idempotencyKeys.has(k));
    if (requestedKeys.length > 0 && blockedKeys.length === requestedKeys.length) {
      return {
        applied: false,
        duplicate: true,
        blockedKeys,
        profile: existing ? structuredClone(existing) : structuredClone(input.profile),
      };
    }

    const nowIso = new Date().toISOString();
    const nextProcessed = input.idempotencyEventId
      ? Array.from(new Set([...input.profile.processedEventIds, input.idempotencyEventId])).slice(
          -1000
        )
      : input.profile.processedEventIds;

    let skippedXp = 0;
    let skippedCoins = 0;
    const acceptedTransactions: RewardTransactionRecord[] = [];
    for (const tx of input.transactions ?? []) {
      if (tx.idempotencyKey && blockedKeys.includes(tx.idempotencyKey)) {
        skippedXp += Number(tx.xpDelta) || 0;
        skippedCoins += Number(tx.coinsDelta) || 0;
        continue;
      }
      acceptedTransactions.push(tx);
    }

    const reconciledXp = Math.max(0, (Number(input.profile.xp) || 0) - skippedXp);
    const reconciledCoins = Math.max(0, (Number(input.profile.coins) || 0) - skippedCoins);
    const reconciledLevel =
      skippedXp > 0 ? levelService.getLevelProgress(reconciledXp) : null;

    const finalProfile: WarriorProfileData = {
      ...structuredClone(input.profile),
      xp: reconciledXp,
      coins: reconciledCoins,
      level: reconciledLevel ? reconciledLevel.level : input.profile.level,
      title: reconciledLevel ? reconciledLevel.rankTitle : input.profile.title,
      processedEventIds: nextProcessed,
      updatedAt: nowIso,
    };

    // Atomic in-memory commit
    this.profiles.set(finalProfile.profileId, finalProfile);
    for (const k of requestedKeys) {
      if (!blockedKeys.includes(k)) {
        this.idempotencyKeys.set(k, {
          key: k,
          profileId: finalProfile.profileId,
          createdAt: nowIso,
        });
      }
    }
    for (const tx of acceptedTransactions) {
      this.transactions.set(tx.txId, structuredClone(tx));
    }
    for (const ev of input.events ?? []) {
      this.events.set(ev.eventId, structuredClone(ev));
    }

    return { applied: true, duplicate: false, blockedKeys, profile: structuredClone(finalProfile) };
  }

  async listTransactions(profileId: string): Promise<RewardTransactionRecord[]> {
    return Array.from(this.transactions.values())
      .filter((t) => t.profileId === profileId)
      .map((t) => structuredClone(t))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async listEvents(profileId: string): Promise<GameEventLogRecord[]> {
    return Array.from(this.events.values())
      .filter((e) => e.profileId === profileId)
      .map((e) => structuredClone(e))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async saveSession(record: ProfileSavedSessionRecord): Promise<void> {
    this.checkHealth();
    this.sessions.set(record.compositeKey, structuredClone(record));
  }

  async listSessions(profileId: string): Promise<ProfileSavedSessionRecord[]> {
    return Array.from(this.sessions.values())
      .filter((s) => s.profileId === profileId)
      .map((s) => structuredClone(s))
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }

  async deleteSession(profileId: string, sessionKey: string): Promise<void> {
    this.checkHealth();
    this.sessions.delete(`${profileId}::${sessionKey}`);
  }

  async replaceProfileBundle(bundle: {
    profile: WarriorProfileData;
    transactions: RewardTransactionRecord[];
    events: GameEventLogRecord[];
    sessions: ProfileSavedSessionRecord[];
  }): Promise<void> {
    this.checkHealth();
    const profileId = bundle.profile.profileId;
    await this.deleteProfile(profileId);
    this.profiles.set(profileId, structuredClone(bundle.profile));
    for (const tx of bundle.transactions) {
      this.transactions.set(tx.txId, structuredClone({ ...tx, profileId }));
      if (tx.idempotencyKey) {
        this.idempotencyKeys.set(tx.idempotencyKey, {
          key: tx.idempotencyKey,
          profileId,
          createdAt: tx.createdAt,
        });
      }
    }
    for (const ev of bundle.events) {
      this.events.set(ev.eventId, structuredClone({ ...ev, profileId }));
    }
    for (const sess of bundle.sessions) {
      const compositeKey = `${profileId}::${sess.sessionKey}`;
      this.sessions.set(compositeKey, structuredClone({ ...sess, profileId, compositeKey }));
    }
  }

  async getMeta<T>(key: string): Promise<T | null> {
    return this.meta.has(key) ? structuredClone(this.meta.get(key) as T) : null;
  }

  async setMeta<T>(key: string, value: T): Promise<void> {
    this.checkHealth();
    this.meta.set(key, structuredClone(value));
  }
}

export async function createResilientStorageAdapter(): Promise<{
  adapter: IGameStorageAdapter;
  fallbackReason: string | null;
}> {
  if (typeof indexedDB !== 'undefined') {
    const idb = new IndexedDBAdapter();
    try {
      await idb.init();
      return { adapter: idb, fallbackReason: null };
    } catch (err) {
      const reason =
        err instanceof Error
          ? err.message
          : 'Không thể mở IndexedDB trên trình duyệt hiện tại.';
      return { adapter: new MemoryStorageAdapter(), fallbackReason: reason };
    }
  }
  return {
    adapter: new MemoryStorageAdapter(),
    fallbackReason: 'Trình duyệt không hỗ trợ IndexedDB. Đang dùng bộ nhớ tạm của phiên hiện tại.',
  };
}
