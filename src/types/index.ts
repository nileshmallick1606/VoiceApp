export interface Word {
  id: number;
  word: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export type GamePhase =
  | 'idle'
  | 'prompting'
  | 'listening'
  | 'feedback'
  | 'round_end';

export type WordResult = 'correct' | 'missed' | null;

export interface GameState {
  phase: GamePhase;
  words: Word[];
  currentWordIndex: number;
  score: number;
  results: WordResult[];
  roundComplete: boolean;
}

export type GameAction =
  | { type: 'START_GAME'; words: Word[] }
  | { type: 'START_LISTENING' }
  | { type: 'WORD_MATCHED' }
  | { type: 'WORD_REJECTED' }
  | { type: 'NEXT_WORD' }
  | { type: 'END_GAME' }
  | { type: 'RESET' };

export interface Settings {
  soundEnabled: boolean;
  tutorialSeen: boolean;
}

export interface ScoreRecord {
  score: number;
  totalWords: number;
  date: string;
  accuracy: number;
}

export type Screen = 'home' | 'game' | 'results' | 'settings';

export interface RecognitionResult {
  status: 'matched' | 'rejected' | 'error';
  word?: string;
  confidence?: number;
  error?: string;
}

export interface PredictionResult {
  word: string;
  confidence: number;
  isAboveThreshold: boolean;
}
