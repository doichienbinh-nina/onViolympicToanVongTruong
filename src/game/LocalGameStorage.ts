import { LocalPreferences } from './types';

/**
 * Lightweight LocalStorage manager strictly for simple preferences (Section 6).
 * NEVER stores large learning history JSON blobs or calls localStorage.clear().
 */
const PREFS_KEYS = {
  activeProfileId: 'mw_active_profile_id_v1',
  soundEnabled: 'mw_pref_sound_v1',
  musicEnabled: 'mw_pref_music_v1',
  effectsEnabled: 'mw_pref_effects_v1',
  reducedMotion: 'violympic_reduced_motion', // preserved for backward compatibility
  uiTheme: 'mw_pref_ui_theme_v1',
  hasSeenIntro: 'mw_pref_seen_intro_v1',
  backupReminderDismissedAt: 'mw_pref_backup_dismissed_v1',
  syncPing: 'mw_multitab_sync_ping_v1',
  adminGameConfig: 'mw_local_admin_game_config_v1',
} as const;

const SYNC_CHANNEL_NAME = 'math_warriors_local_sync_v1';

export type SyncMessage =
  | { type: 'profile_updated'; profileId: string; ts: number; tabId: string }
  | { type: 'profile_switched'; profileId: string; ts: number; tabId: string }
  | { type: 'profile_deleted'; profileId: string; ts: number; tabId: string }
  | { type: 'session_updated'; profileId: string; ts: number; tabId: string };

const TAB_ID = `tab-${Math.random().toString(36).slice(2, 10)}`;

export const DEFAULT_LOCAL_PREFERENCES: LocalPreferences = {
  activeProfileId: null,
  soundEnabled: true,
  musicEnabled: false,
  effectsEnabled: true,
  reducedMotion: false,
  uiTheme: 'sky-adventure',
  hasSeenIntro: false,
  backupReminderDismissedAt: null,
};

function safeGet(key: string): string | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): boolean {
  try {
    if (typeof localStorage === 'undefined') return false;
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function safeRemove(key: string): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(key);
    }
  } catch {
    // ignore
  }
}

export class LocalGameStorage {
  private channel: BroadcastChannel | null = null;

  constructor() {
    if (typeof window !== 'undefined' && typeof BroadcastChannel !== 'undefined') {
      try {
        this.channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
      } catch {
        this.channel = null;
      }
    }
  }

  loadPreferences(): LocalPreferences {
    const activeProfileId = safeGet(PREFS_KEYS.activeProfileId);
    const soundRaw = safeGet(PREFS_KEYS.soundEnabled);
    const musicRaw = safeGet(PREFS_KEYS.musicEnabled);
    const effectsRaw = safeGet(PREFS_KEYS.effectsEnabled);
    const reducedRaw = safeGet(PREFS_KEYS.reducedMotion);
    const uiThemeRaw = safeGet(PREFS_KEYS.uiTheme);
    const seenIntroRaw = safeGet(PREFS_KEYS.hasSeenIntro);
    const dismissedAt = safeGet(PREFS_KEYS.backupReminderDismissedAt);

    return {
      activeProfileId: activeProfileId || null,
      soundEnabled: soundRaw === null ? DEFAULT_LOCAL_PREFERENCES.soundEnabled : soundRaw === 'true',
      musicEnabled: musicRaw === null ? DEFAULT_LOCAL_PREFERENCES.musicEnabled : musicRaw === 'true',
      effectsEnabled:
        effectsRaw === null ? DEFAULT_LOCAL_PREFERENCES.effectsEnabled : effectsRaw === 'true',
      reducedMotion: reducedRaw === 'true',
      uiTheme: uiThemeRaw === 'high-contrast' ? 'high-contrast' : 'sky-adventure',
      hasSeenIntro: seenIntroRaw === 'true',
      backupReminderDismissedAt: dismissedAt || null,
    };
  }

  savePreferences(partial: Partial<LocalPreferences>): LocalPreferences {
    const current = this.loadPreferences();
    const next: LocalPreferences = { ...current, ...partial };

    if (partial.activeProfileId !== undefined) {
      if (partial.activeProfileId) {
        safeSet(PREFS_KEYS.activeProfileId, partial.activeProfileId);
      } else {
        safeRemove(PREFS_KEYS.activeProfileId);
      }
    }
    if (partial.soundEnabled !== undefined) {
      safeSet(PREFS_KEYS.soundEnabled, String(partial.soundEnabled));
    }
    if (partial.musicEnabled !== undefined) {
      safeSet(PREFS_KEYS.musicEnabled, String(partial.musicEnabled));
    }
    if (partial.effectsEnabled !== undefined) {
      safeSet(PREFS_KEYS.effectsEnabled, String(partial.effectsEnabled));
    }
    if (partial.reducedMotion !== undefined) {
      safeSet(PREFS_KEYS.reducedMotion, String(partial.reducedMotion));
    }
    if (partial.uiTheme !== undefined) {
      safeSet(PREFS_KEYS.uiTheme, partial.uiTheme);
    }
    if (partial.hasSeenIntro !== undefined) {
      safeSet(PREFS_KEYS.hasSeenIntro, String(partial.hasSeenIntro));
    }
    if (partial.backupReminderDismissedAt !== undefined) {
      if (partial.backupReminderDismissedAt) {
        safeSet(PREFS_KEYS.backupReminderDismissedAt, partial.backupReminderDismissedAt);
      } else {
        safeRemove(PREFS_KEYS.backupReminderDismissedAt);
      }
    }

    return next;
  }

  getActiveProfileId(): string | null {
    return safeGet(PREFS_KEYS.activeProfileId);
  }

  setActiveProfileId(profileId: string | null): void {
    if (profileId) {
      safeSet(PREFS_KEYS.activeProfileId, profileId);
    } else {
      safeRemove(PREFS_KEYS.activeProfileId);
    }
  }

  loadAdminGameConfig<T>(fallback: T): T {
    const raw = safeGet(PREFS_KEYS.adminGameConfig);
    if (!raw) return fallback;
    try {
      return { ...fallback, ...(JSON.parse(raw) as Partial<T>) };
    } catch {
      return fallback;
    }
  }

  saveAdminGameConfig<T>(config: T): boolean {
    try {
      return safeSet(PREFS_KEYS.adminGameConfig, JSON.stringify(config));
    } catch {
      return false;
    }
  }

  /** Broadcasts state changes to other open tabs on the same browser */
  broadcast(type: SyncMessage['type'], profileId: string): void {
    const msg: SyncMessage = { type, profileId, ts: Date.now(), tabId: TAB_ID };
    try {
      this.channel?.postMessage(msg);
    } catch {
      // ignore
    }
    // Also trigger storage event fallback for environments without BroadcastChannel
    safeSet(PREFS_KEYS.syncPing, JSON.stringify(msg));
  }

  subscribe(listener: (msg: SyncMessage) => void): () => void {
    const handleBroadcast = (event: MessageEvent) => {
      const data = event.data as SyncMessage | undefined;
      if (!data || data.tabId === TAB_ID) return;
      listener(data);
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== PREFS_KEYS.syncPing || !event.newValue) return;
      try {
        const data = JSON.parse(event.newValue) as SyncMessage;
        if (data && data.tabId !== TAB_ID) {
          listener(data);
        }
      } catch {
        // ignore
      }
    };

    this.channel?.addEventListener('message', handleBroadcast);
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', handleStorage);
    }

    return () => {
      this.channel?.removeEventListener('message', handleBroadcast);
      if (typeof window !== 'undefined') {
        window.removeEventListener('storage', handleStorage);
      }
    };
  }
}

export const localGameStorage = new LocalGameStorage();
