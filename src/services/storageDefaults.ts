import type {Settings, ScoreRecord} from '../types';

export const DEFAULT_SETTINGS: Settings = {
  soundEnabled: true,
  tutorialSeen: false,
};

export const DEFAULT_HIGH_SCORE: number = 0;

export const DEFAULT_SCORE_HISTORY: ScoreRecord[] = [];

export const MAX_SCORE_HISTORY = 50;

export const STORAGE_KEYS = {
  HIGH_SCORE: 'highScore',
  SCORE_HISTORY: 'scoreHistory',
  SETTINGS: 'settings',
} as const;
