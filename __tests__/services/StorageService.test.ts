// Use global to share mock state between jest.mock factory and test scope
(globalThis as any).__mockMMKVStorage = new Map<string, string>();

jest.mock('react-native-mmkv', () => ({
  createMMKV: () => ({
    getString: (key: string) =>
      (globalThis as any).__mockMMKVStorage.get(key),
    set: (key: string, value: string) => {
      (globalThis as any).__mockMMKVStorage.set(key, value);
    },
    remove: (key: string) => {
      (globalThis as any).__mockMMKVStorage.delete(key);
      return true;
    },
  }),
}));

import StorageService from '../../src/services/StorageService';

describe('StorageService', () => {
  let service: StorageService;

  beforeEach(() => {
    (globalThis as any).__mockMMKVStorage.clear();
    (StorageService as any).instance = undefined;
    service = StorageService.getInstance();
  });

  describe('singleton', () => {
    it('returns the same instance', () => {
      const instance1 = StorageService.getInstance();
      const instance2 = StorageService.getInstance();
      expect(instance1).toBe(instance2);
    });
  });

  describe('getHighScore / setHighScore', () => {
    it('returns 0 when no score stored', () => {
      expect(service.getHighScore()).toBe(0);
    });

    it('stores and retrieves high score', () => {
      service.setHighScore(10);
      expect(service.getHighScore()).toBe(10);
    });

    it('only updates if new score is higher', () => {
      service.setHighScore(10);
      service.setHighScore(5);
      expect(service.getHighScore()).toBe(10);
    });

    it('updates if new score is higher than current', () => {
      service.setHighScore(10);
      service.setHighScore(20);
      expect(service.getHighScore()).toBe(20);
    });

    it('returns 0 when stored value is corrupt (DC-5)', () => {
      (globalThis as any).__mockMMKVStorage.set('highScore', 'not-a-number');
      expect(service.getHighScore()).toBe(0);
    });
  });

  describe('getSettings / updateSettings', () => {
    it('returns defaults when no settings stored', () => {
      const settings = service.getSettings();
      expect(settings.soundEnabled).toBe(true);
      expect(settings.tutorialSeen).toBe(false);
    });

    it('merges partial settings update', () => {
      service.updateSettings({soundEnabled: false});
      const settings = service.getSettings();
      expect(settings.soundEnabled).toBe(false);
      expect(settings.tutorialSeen).toBe(false);
    });

    it('returns defaults when stored JSON is corrupt (DC-5)', () => {
      (globalThis as any).__mockMMKVStorage.set('settings', 'invalid json{{{');
      const settings = service.getSettings();
      expect(settings.soundEnabled).toBe(true);
      expect(settings.tutorialSeen).toBe(false);
    });
  });

  describe('hasTutorialBeenSeen / setTutorialSeen', () => {
    it('returns false initially', () => {
      expect(service.hasTutorialBeenSeen()).toBe(false);
    });

    it('returns true after setTutorialSeen (DC-6)', () => {
      service.setTutorialSeen();
      expect(service.hasTutorialBeenSeen()).toBe(true);
    });
  });

  describe('getScoreHistory / addScoreRecord', () => {
    const record = {
      score: 8,
      totalWords: 10,
      date: '2026-03-24',
      accuracy: 0.8,
    };

    it('returns empty array when no history', () => {
      expect(service.getScoreHistory()).toEqual([]);
    });

    it('appends score record', () => {
      service.addScoreRecord(record);
      const history = service.getScoreHistory();
      expect(history).toHaveLength(1);
      expect(history[0].score).toBe(8);
    });

    it('caps history at 50 records', () => {
      for (let i = 0; i < 55; i++) {
        service.addScoreRecord({...record, score: i});
      }
      const history = service.getScoreHistory();
      expect(history).toHaveLength(50);
      expect(history[0].score).toBe(5);
      expect(history[49].score).toBe(54);
    });

    it('returns empty array when stored JSON is corrupt (DC-5)', () => {
      (globalThis as any).__mockMMKVStorage.set('scoreHistory', 'corrupt data');
      expect(service.getScoreHistory()).toEqual([]);
    });
  });

  describe('resetAll', () => {
    it('clears all stored data', () => {
      service.setHighScore(100);
      service.setTutorialSeen();
      service.addScoreRecord({
        score: 5,
        totalWords: 10,
        date: '2026-03-24',
        accuracy: 0.5,
      });
      service.resetAll();
      expect(service.getHighScore()).toBe(0);
      expect(service.hasTutorialBeenSeen()).toBe(false);
      expect(service.getScoreHistory()).toEqual([]);
    });
  });
});
