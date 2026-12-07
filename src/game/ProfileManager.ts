import { runSafeDataMigrations, MigrationReport } from './DataMigrationService';
import { GamePersistenceService } from './GamePersistenceService';
import { IGameStorageAdapter } from './IndexedDBAdapter';
import { localGameStorage } from './LocalGameStorage';
import { createAnonymousWarriorProfile, normalizeProfileIntegrity } from './LocalProfileService';
import { AvatarId, WarriorProfileData } from './types';

export interface BootstrapProfilesResult {
  activeProfile: WarriorProfileData;
  profiles: WarriorProfileData[];
  isFirstVisitNewProfile: boolean;
  migrationReport: MigrationReport;
}

/**
 * Multi-Profile Manager (Section 8).
 * - Isolates every Profile ID completely (no XP/Coins/History/Inventory bleeding across profiles).
 * - Flushes old profile state before loading a new profile.
 * - Does NOT treat Profile ID as account authentication or security boundary.
 */
export class ProfileManager {
  private adapter: IGameStorageAdapter;
  private persistence: GamePersistenceService;
  private bootstrapPromise: Promise<BootstrapProfilesResult> | null = null;

  constructor(adapter: IGameStorageAdapter, persistence: GamePersistenceService) {
    this.adapter = adapter;
    this.persistence = persistence;
  }

  async bootstrap(): Promise<BootstrapProfilesResult> {
    if (this.bootstrapPromise) {
      return this.bootstrapPromise;
    }
    this.bootstrapPromise = this.runBootstrap().finally(() => {
      this.bootstrapPromise = null;
    });
    return this.bootstrapPromise;
  }

  private async runBootstrap(): Promise<BootstrapProfilesResult> {
    const migrationReport = await runSafeDataMigrations(this.adapter);
    let profiles = await this.adapter.listProfiles();
    let isFirstVisitNewProfile = false;

    if (profiles.length === 0) {
      const fresh = createAnonymousWarriorProfile();
      await this.adapter.saveProfile(fresh);
      localGameStorage.setActiveProfileId(fresh.profileId);
      profiles = [fresh];
      isFirstVisitNewProfile = true;
      return {
        activeProfile: fresh,
        profiles,
        isFirstVisitNewProfile,
        migrationReport,
      };
    }

    const storedActiveId =
      localGameStorage.getActiveProfileId() ?? migrationReport.recoveredProfileId;
    let active =
      (storedActiveId ? profiles.find((p) => p.profileId === storedActiveId) : undefined) ??
      profiles[0];

    const refreshed = await this.persistence.refreshQuestCycles(active.profileId);
    if (refreshed) {
      active = refreshed;
    } else {
      active = normalizeProfileIntegrity(active);
    }

    localGameStorage.setActiveProfileId(active.profileId);
    profiles = await this.adapter.listProfiles();

    return {
      activeProfile: active,
      profiles,
      isFirstVisitNewProfile,
      migrationReport,
    };
  }

  async listProfiles(): Promise<WarriorProfileData[]> {
    const raw = await this.adapter.listProfiles();
    return raw.map((p) => normalizeProfileIntegrity(p));
  }

  async createProfile(options?: {
    nickname?: string;
    avatarId?: AvatarId;
    beforeSwitchFlush?: () => Promise<void>;
  }): Promise<{ activeProfile: WarriorProfileData; profiles: WarriorProfileData[] }> {
    if (options?.beforeSwitchFlush) {
      await options.beforeSwitchFlush();
    }
    const created = createAnonymousWarriorProfile({
      nickname: options?.nickname,
      avatarId: options?.avatarId,
    });
    await this.adapter.saveProfile(created);
    localGameStorage.setActiveProfileId(created.profileId);
    localGameStorage.broadcast('profile_switched', created.profileId);
    const profiles = await this.listProfiles();
    return { activeProfile: created, profiles };
  }

  async switchProfile(
    targetProfileId: string,
    beforeSwitchFlush?: () => Promise<void>
  ): Promise<{ activeProfile: WarriorProfileData; profiles: WarriorProfileData[] } | null> {
    if (beforeSwitchFlush) {
      await beforeSwitchFlush();
    }
    const target = await this.adapter.getProfile(targetProfileId);
    if (!target) return null;

    const refreshed =
      (await this.persistence.refreshQuestCycles(targetProfileId)) ??
      normalizeProfileIntegrity(target);
    localGameStorage.setActiveProfileId(refreshed.profileId);
    localGameStorage.broadcast('profile_switched', refreshed.profileId);
    const profiles = await this.listProfiles();
    return { activeProfile: refreshed, profiles };
  }

  async updateProfileIdentity(
    profileId: string,
    updates: { nickname?: string; avatarId?: AvatarId }
  ): Promise<{ updated: WarriorProfileData; profiles: WarriorProfileData[] } | null> {
    const updated = await this.persistence.updateAppearance(profileId, updates);
    if (!updated) return null;
    const profiles = await this.listProfiles();
    return { updated, profiles };
  }

  /**
   * Deletes a profile after explicit UI confirmation.
   * If deleting the last remaining profile, cleanly initializes a fresh starter profile so the student can keep learning immediately.
   */
  async deleteProfile(
    profileId: string
  ): Promise<{ activeProfile: WarriorProfileData; profiles: WarriorProfileData[] }> {
    await this.adapter.deleteProfile(profileId);
    localGameStorage.broadcast('profile_deleted', profileId);

    let remaining = await this.listProfiles();
    if (remaining.length === 0) {
      const fresh = createAnonymousWarriorProfile();
      await this.adapter.saveProfile(fresh);
      localGameStorage.setActiveProfileId(fresh.profileId);
      remaining = [fresh];
      return { activeProfile: fresh, profiles: remaining };
    }

    const currentActiveId = localGameStorage.getActiveProfileId();
    const nextActive =
      remaining.find((p) => p.profileId === currentActiveId) ?? remaining[0];
    localGameStorage.setActiveProfileId(nextActive.profileId);
    return { activeProfile: nextActive, profiles: remaining };
  }
}
