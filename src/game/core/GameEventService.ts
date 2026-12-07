import { GameMode } from '../../types/quiz';
import {
  GAME_SCHEMA_VERSION,
  GameEventLogRecord,
  GameEventType,
} from '../types';
import { generateUuidV4 } from '../StorageIntegrityService';
import { gameConfigService } from './GameConfigService';

export interface GameEventInput {
  eventId?: string;
  eventType: GameEventType;
  profileId: string;
  attemptId?: string;
  questionId?: string;
  contentId?: string;
  learningMode?: GameMode | 'system';
  summary: string;
  payload?: Record<string, unknown>;
  timestamp?: string;
}

export type GameEventListener = (event: GameEventLogRecord) => void;

/**
 * Event-Driven Game Event System (Section 7).
 * Produces standardized GameEventLogRecords with stable IDs and dispatches them
 * to subscribed modules without coupling Game Engine to UI components.
 */
export class GameEventService {
  private listeners = new Map<GameEventType | '*', Set<GameEventListener>>();

  createEvent(input: GameEventInput): GameEventLogRecord {
    const cfg = gameConfigService.getConfig();
    return {
      eventId: input.eventId || `ev-${generateUuidV4()}`,
      eventType: input.eventType,
      profileId: input.profileId,
      attemptId: input.attemptId,
      questionId: input.questionId,
      contentId: input.contentId,
      learningMode: input.learningMode ?? 'system',
      kind: input.eventType,
      summary: input.summary,
      payload: input.payload ?? {},
      configVersion: cfg.configVersion,
      schemaVersion: GAME_SCHEMA_VERSION,
      createdAt: input.timestamp ?? new Date().toISOString(),
    };
  }

  subscribe(eventType: GameEventType | '*', listener: GameEventListener): () => void {
    let set = this.listeners.get(eventType);
    if (!set) {
      set = new Set<GameEventListener>();
      this.listeners.set(eventType, set);
    }
    set.add(listener);
    return () => {
      set?.delete(listener);
    };
  }

  emit(event: GameEventLogRecord): void {
    const typed = event.eventType ? this.listeners.get(event.eventType) : undefined;
    if (typed) {
      for (const fn of typed) {
        try {
          fn(event);
        } catch {
          // Isolate listener errors so one module never breaks core event flow
        }
      }
    }
    const wildcard = this.listeners.get('*');
    if (wildcard) {
      for (const fn of wildcard) {
        try {
          fn(event);
        } catch {
          // Isolate listener errors
        }
      }
    }
  }

  emitBatch(events: GameEventLogRecord[]): void {
    for (const ev of events) {
      this.emit(ev);
    }
  }
}

export const gameEventService = new GameEventService();
