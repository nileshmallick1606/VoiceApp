import {createMMKV} from 'react-native-mmkv';
import type {MMKV} from 'react-native-mmkv';
import type {Settings, ScoreRecord} from '../types';
import {
  DEFAULT_SETTINGS,
  DEFAULT_HIGH_SCORE,
  DEFAULT_SCORE_HISTORY,
  MAX_SCORE_HISTORY,
  STORAGE_KEYS,
} from './storageDefaults';

class StorageService {
  private static instance: StorageService;
  private storage: MMKV;

  private constructor() {
    this.storage = createMMKV();
  }

  static getInstance(): StorageService {
    if (!StorageService.instance) {
      StorageService.instance = new StorageService();
    }
    return StorageService.instance;
  }

  getHighScore(): number {
    try {
      const value = this.storage.getString(STORAGE_KEYS.HIGH_SCORE);
      if (value === undefined) {
        return DEFAULT_HIGH_SCORE;
      }
      const parsed = Number(value);
      if (isNaN(parsed)) {
        this.storage.remove(STORAGE_KEYS.HIGH_SCORE);
        return DEFAULT_HIGH_SCORE;
      }
      return parsed;
    } catch {
      this.storage.remove(STORAGE_KEYS.HIGH_SCORE);
      return DEFAULT_HIGH_SCORE;
    }
  }

  setHighScore(score: number): void {
    const current = this.getHighScore();
    if (score > current) {
      this.storage.set(STORAGE_KEYS.HIGH_SCORE, String(score));
    }
  }

  getScoreHistory(): ScoreRecord[] {
    try {
      const value = this.storage.getString(STORAGE_KEYS.SCORE_HISTORY);
      if (value === undefined) {
        return [...DEFAULT_SCORE_HISTORY];
      }
      const parsed = JSON.parse(value);
      if (!Array.isArray(parsed)) {
        this.storage.remove(STORAGE_KEYS.SCORE_HISTORY);
        return [...DEFAULT_SCORE_HISTORY];
      }
      return parsed;
    } catch {
      this.storage.remove(STORAGE_KEYS.SCORE_HISTORY);
      return [...DEFAULT_SCORE_HISTORY];
    }
  }

  addScoreRecord(record: ScoreRecord): void {
    const history = this.getScoreHistory();
    history.push(record);
    const trimmed = history.slice(-MAX_SCORE_HISTORY);
    this.storage.set(STORAGE_KEYS.SCORE_HISTORY, JSON.stringify(trimmed));
  }

  getSettings(): Settings {
    try {
      const value = this.storage.getString(STORAGE_KEYS.SETTINGS);
      if (value === undefined) {
        return {...DEFAULT_SETTINGS};
      }
      const parsed = JSON.parse(value);
      if (typeof parsed !== 'object' || parsed === null) {
        this.storage.remove(STORAGE_KEYS.SETTINGS);
        return {...DEFAULT_SETTINGS};
      }
      return {...DEFAULT_SETTINGS, ...parsed};
    } catch {
      this.storage.remove(STORAGE_KEYS.SETTINGS);
      return {...DEFAULT_SETTINGS};
    }
  }

  updateSettings(partial: Partial<Settings>): void {
    const current = this.getSettings();
    const updated = {...current, ...partial};
    this.storage.set(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
  }

  hasTutorialBeenSeen(): boolean {
    return this.getSettings().tutorialSeen;
  }

  setTutorialSeen(): void {
    this.updateSettings({tutorialSeen: true});
  }

  resetAll(): void {
    this.storage.remove(STORAGE_KEYS.HIGH_SCORE);
    this.storage.remove(STORAGE_KEYS.SCORE_HISTORY);
    this.storage.remove(STORAGE_KEYS.SETTINGS);
  }
}

export default StorageService;
