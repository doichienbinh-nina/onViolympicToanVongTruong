export * from './types';
export * from './gameCatalog';
export * from './LocalGameStorage';
export * from './IndexedDBAdapter';
export * from './StorageIntegrityService';
export * from './LocalProfileService';
export * from './DataMigrationService';
export * from './GamePersistenceService';
export * from './ProfileManager';
export * from './BackupService';
export * from './RestoreService';
export * from './core/GameConfigService';
export * from './core/LevelService';
export * from './core/GameEventService';
export * from './core/XPService';
export * from './core/GameNotificationService';
export * from './core/GameEngine';
export * from './GameContext';

import { BackupService } from './BackupService';
import { GamePersistenceService } from './GamePersistenceService';
import { createResilientStorageAdapter, IGameStorageAdapter } from './IndexedDBAdapter';
import { ProfileManager } from './ProfileManager';
import { RestoreService } from './RestoreService';

export interface LocalGameEngineRuntime {
  adapter: IGameStorageAdapter;
  fallbackReason: string | null;
  persistence: GamePersistenceService;
  profileManager: ProfileManager;
  backupService: BackupService;
  restoreService: RestoreService;
}

export async function createLocalGameEngineRuntime(
  customAdapter?: IGameStorageAdapter
): Promise<LocalGameEngineRuntime> {
  const { adapter, fallbackReason } = customAdapter
    ? { adapter: customAdapter, fallbackReason: null }
    : await createResilientStorageAdapter();

  await adapter.init();
  const persistence = new GamePersistenceService(adapter);
  const profileManager = new ProfileManager(adapter, persistence);
  const backupService = new BackupService(adapter);
  const restoreService = new RestoreService(adapter, backupService);

  return {
    adapter,
    fallbackReason,
    persistence,
    profileManager,
    backupService,
    restoreService,
  };
}
