import type {GameState, GameAction} from '../types';
import VocabularyManager from '../services/VocabularyManager';
import {WORDS_PER_ROUND} from '../constants/config';

export const initialGameState: GameState = {
  phase: 'idle',
  words: [],
  currentWordIndex: 0,
  score: 0,
  results: [],
  roundComplete: false,
};

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'START_GAME': {
      const words =
        action.words ?? VocabularyManager.getInstance().getRandomWords(WORDS_PER_ROUND);
      return {
        phase: 'prompting',
        words,
        currentWordIndex: 0,
        score: 0,
        results: new Array(words.length).fill(null),
        roundComplete: false,
      };
    }

    case 'START_LISTENING': {
      if (state.phase !== 'prompting') {
        return state;
      }
      return {...state, phase: 'listening'};
    }

    case 'WORD_MATCHED': {
      if (state.phase !== 'listening') {
        return state;
      }
      const matchedResults = [...state.results];
      matchedResults[state.currentWordIndex] = 'correct';
      return {
        ...state,
        phase: 'feedback',
        score: state.score + 1,
        results: matchedResults,
      };
    }

    case 'WORD_REJECTED': {
      if (state.phase !== 'listening') {
        return state;
      }
      const rejectedResults = [...state.results];
      rejectedResults[state.currentWordIndex] = 'missed';
      return {
        ...state,
        phase: 'feedback',
        results: rejectedResults,
      };
    }

    case 'NEXT_WORD': {
      if (state.phase !== 'feedback') {
        return state;
      }
      const nextIndex = state.currentWordIndex + 1;
      if (nextIndex >= state.words.length) {
        return {
          ...state,
          phase: 'round_end',
          roundComplete: true,
        };
      }
      return {
        ...state,
        phase: 'prompting',
        currentWordIndex: nextIndex,
      };
    }

    case 'END_GAME':
    case 'RESET':
      return {...initialGameState};

    default:
      return state;
  }
}
