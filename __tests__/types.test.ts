import type {
  Word,
  GamePhase,
  GameState,
  GameAction,
  Settings,
  ScoreRecord,
  Screen,
  RecognitionResult,
  PredictionResult,
} from '../src/types';

describe('Type Definitions', () => {
  test('Word interface accepts valid data', () => {
    const word: Word = {
      id: 1,
      word: 'hello',
      category: 'greetings',
      difficulty: 'easy',
    };
    expect(word.id).toBe(1);
    expect(word.word).toBe('hello');
    expect(word.category).toBe('greetings');
    expect(word.difficulty).toBe('easy');
  });

  test('GameState interface accepts valid initial state', () => {
    const state: GameState = {
      phase: 'idle',
      words: [],
      currentWordIndex: 0,
      score: 0,
      results: [],
      roundComplete: false,
    };
    expect(state.phase).toBe('idle');
    expect(state.words).toHaveLength(0);
  });

  test('Settings interface accepts valid data', () => {
    const settings: Settings = {
      soundEnabled: true,
      tutorialSeen: false,
    };
    expect(settings.soundEnabled).toBe(true);
    expect(settings.tutorialSeen).toBe(false);
  });

  test('ScoreRecord interface accepts valid data', () => {
    const record: ScoreRecord = {
      score: 8,
      totalWords: 10,
      date: '2026-03-24',
      accuracy: 0.8,
    };
    expect(record.score).toBe(8);
    expect(record.accuracy).toBe(0.8);
  });

  test('RecognitionResult matched state', () => {
    const result: RecognitionResult = {
      status: 'matched',
      word: 'hello',
      confidence: 0.95,
    };
    expect(result.status).toBe('matched');
    expect(result.word).toBe('hello');
  });

  test('RecognitionResult rejected state', () => {
    const result: RecognitionResult = {
      status: 'rejected',
      confidence: 0.3,
    };
    expect(result.status).toBe('rejected');
    expect(result.word).toBeUndefined();
  });

  test('RecognitionResult error state', () => {
    const result: RecognitionResult = {
      status: 'error',
      error: 'Model not loaded',
    };
    expect(result.status).toBe('error');
    expect(result.error).toBeDefined();
  });
});
