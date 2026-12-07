import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  GameEngineConfig,
  GameEventLogRecord,
  GameEventType,
  StorageStatusInfo,
  WarriorProfileData,
} from './types';
import { gameConfigService } from './core/GameConfigService';
import { GameEngine } from './core/GameEngine';
import { LevelProgressSnapshot, levelService } from './core/LevelService';
import {
  gameNotificationService,
  GameNotificationSnapshot,
} from './core/GameNotificationService';
import { gameEventService } from './core/GameEventService';

export interface GameContextValue {
  engine: GameEngine | null;
  config: GameEngineConfig;
  profile: WarriorProfileData;
  allProfiles: WarriorProfileData[];
  storageStatus: StorageStatusInfo;
  levelProgress: LevelProgressSnapshot;
  notifications: GameNotificationSnapshot;
  dismissToast: (id: string) => void;
  dismissMiniLevelUp: () => void;
  dismissLevelUp: () => void;
}

const GameContext = createContext<GameContextValue | null>(null);

interface GameProviderProps {
  engine: GameEngine | null;
  profile: WarriorProfileData;
  allProfiles: WarriorProfileData[];
  storageStatus: StorageStatusInfo;
  onProfileSynced?: (updated: WarriorProfileData) => void;
  children: React.ReactNode;
}

export const GameProvider: React.FC<GameProviderProps> = ({
  engine,
  profile,
  allProfiles,
  storageStatus,
  onProfileSynced,
  children,
}) => {
  const [config, setConfig] = useState<GameEngineConfig>(() => gameConfigService.getConfig());
  const [notifications, setNotifications] = useState<GameNotificationSnapshot>(() =>
    gameNotificationService.getSnapshot()
  );

  useEffect(() => {
    return gameConfigService.subscribe(setConfig);
  }, []);

  useEffect(() => {
    return gameNotificationService.subscribe(setNotifications);
  }, []);

  const levelProgress = useMemo(
    () => levelService.getLevelProgress(profile.xp, config.levelDefinitions),
    [profile.xp, config.levelDefinitions]
  );

  const dismissLevelUp = useCallback(() => {
    const active = gameNotificationService.getSnapshot().activeLevelUp;
    gameNotificationService.dismissLevelUp();
    if (active && engine) {
      void engine.acknowledgeLevelUp(active.profileId, active.newLevel).then((updated) => {
        if (updated) onProfileSynced?.(updated);
      });
    }
  }, [engine, onProfileSynced]);

  const value = useMemo<GameContextValue>(
    () => ({
      engine,
      config,
      profile,
      allProfiles,
      storageStatus,
      levelProgress,
      notifications,
      dismissToast: (id: string) => gameNotificationService.dismissToast(id),
      dismissMiniLevelUp: () => gameNotificationService.dismissMiniLevelUp(),
      dismissLevelUp,
    }),
    [allProfiles, config, dismissLevelUp, engine, levelProgress, notifications, profile, storageStatus]
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};

export function useGameEngine(): GameEngine | null {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGameEngine must be used inside GameProvider');
  return ctx.engine;
}

export function useGameConfig(): GameEngineConfig {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGameConfig must be used inside GameProvider');
  return ctx.config;
}

export function useGameProfile(): {
  profile: WarriorProfileData;
  allProfiles: WarriorProfileData[];
  storageStatus: StorageStatusInfo;
} {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGameProfile must be used inside GameProvider');
  return {
    profile: ctx.profile,
    allProfiles: ctx.allProfiles,
    storageStatus: ctx.storageStatus,
  };
}

export function useXP(): {
  totalXp: number;
  currentLevelFloorXp: number;
  nextLevelXp: number | null;
  xpIntoLevel: number;
  xpSpanInLevel: number;
  xpNeededForNext: number;
  progressPercent: number;
  isMaxLevel: boolean;
  lastXpPulseAt: number;
} {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useXP must be used inside GameProvider');
  return {
    totalXp: ctx.levelProgress.totalXp,
    currentLevelFloorXp: ctx.levelProgress.currentLevelFloorXp,
    nextLevelXp: ctx.levelProgress.nextLevelXp,
    xpIntoLevel: ctx.levelProgress.xpIntoLevel,
    xpSpanInLevel: ctx.levelProgress.xpSpanInLevel,
    xpNeededForNext: ctx.levelProgress.xpNeededForNext,
    progressPercent: ctx.levelProgress.progressPercent,
    isMaxLevel: ctx.levelProgress.isMaxLevel,
    lastXpPulseAt: ctx.notifications.lastXpPulseAt,
  };
}

export function useLevel(): LevelProgressSnapshot {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useLevel must be used inside GameProvider');
  return ctx.levelProgress;
}

export function useGameNotifications(): {
  toasts: GameNotificationSnapshot['toasts'];
  activeLevelUp: GameNotificationSnapshot['activeLevelUp'];
  miniLevelUpBanner: GameNotificationSnapshot['miniLevelUpBanner'];
  dismissToast: (id: string) => void;
  dismissMiniLevelUp: () => void;
  dismissLevelUp: () => void;
} {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGameNotifications must be used inside GameProvider');
  return {
    toasts: ctx.notifications.toasts,
    activeLevelUp: ctx.notifications.activeLevelUp,
    miniLevelUpBanner: ctx.notifications.miniLevelUpBanner,
    dismissToast: ctx.dismissToast,
    dismissMiniLevelUp: ctx.dismissMiniLevelUp,
    dismissLevelUp: ctx.dismissLevelUp,
  };
}

export function useGameEvents(
  eventType: GameEventType | '*',
  handler: (ev: GameEventLogRecord) => void
): void {
  useEffect(() => {
    return gameEventService.subscribe(eventType, handler);
  }, [eventType, handler]);
}
