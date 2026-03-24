import {gameReducer, initialGameState} from '../../src/context/gameReducer';
import type {GameState, Word} from '../../src/types';

const mockWords: Word[] = Array.from({length: 10}, (_, i) => ({
  id: i + 1,
  word: `word${i + 1}`,
  category: 'test',
  difficulty: 'easy' as const,
}));

describe('gameReducer', () => {
  describe('START_GAME', () => {
    it('transitions to prompting phase with provided words', () => {
      const state = gameReducer(initialGameState, {
        type: 'START_GAME',
        words: mockWords,
      });
      expect(state.phase).toBe('prompting');
      expect(state.words).toHaveLength(10);
      expect(state.currentWordIndex).toBe(0);
      expect(state.score).toBe(0);
      expect(state.results).toHaveLength(10);
      expect(state.results.every(r => r === null)).toBe(true);
      expect(state.roundComplete).toBe(false);
    });
  });

  describe('START_LISTENING', () => {
    it('transitions from prompting to listening', () => {
      const promptingState: GameState = {
        ...initialGameState,
        phase: 'prompting',
        words: mockWords,
      };
      const state = gameReducer(promptingState, {type: 'START_LISTENING'});
      expect(state.phase).toBe('listening');
    });

    it('is a no-op when not in prompting phase', () => {
      const state = gameReducer(initialGameState, {type: 'START_LISTENING'});
      expect(state).toBe(initialGameState);
    });
  });

  describe('WORD_MATCHED', () => {
    it('increments score and sets result to correct', () => {
      const listeningState: GameState = {
        ...initialGameState,
        phase: 'listening',
        words: mockWords,
        results: new Array(10).fill(null),
      };
      const state = gameReducer(listeningState, {type: 'WORD_MATCHED'});
      expect(state.phase).toBe('feedback');
      expect(state.score).toBe(1);
      expect(state.results[0]).toBe('correct');
    });

    it('is a no-op when not in listening phase', () => {
      const state = gameReducer(initialGameState, {type: 'WORD_MATCHED'});
      expect(state).toBe(initialGameState);
    });
  });

  describe('WORD_REJECTED', () => {
    it('does not increment score and sets result to missed', () => {
      const listeningState: GameState = {
        ...initialGameState,
        phase: 'listening',
        words: mockWords,
        results: new Array(10).fill(null),
      };
      const state = gameReducer(listeningState, {type: 'WORD_REJECTED'});
      expect(state.phase).toBe('feedback');
      expect(state.score).toBe(0);
      expect(state.results[0]).toBe('missed');
    });

    it('is a no-op when not in listening phase', () => {
      const state = gameReducer(initialGameState, {type: 'WORD_REJECTED'});
      expect(state).toBe(initialGameState);
    });
  });

  describe('NEXT_WORD', () => {
    it('advances to next word when not at end', () => {
      const feedbackState: GameState = {
        ...initialGameState,
        phase: 'feedback',
        words: mockWords,
        currentWordIndex: 3,
        results: new Array(10).fill(null),
      };
      const state = gameReducer(feedbackState, {type: 'NEXT_WORD'});
      expect(state.phase).toBe('prompting');
      expect(state.currentWordIndex).toBe(4);
    });

    it('transitions to round_end when at last word', () => {
      const feedbackState: GameState = {
        ...initialGameState,
        phase: 'feedback',
        words: mockWords,
        currentWordIndex: 9,
        results: new Array(10).fill(null),
      };
      const state = gameReducer(feedbackState, {type: 'NEXT_WORD'});
      expect(state.phase).toBe('round_end');
      expect(state.roundComplete).toBe(true);
    });

    it('is a no-op when not in feedback phase', () => {
      const state = gameReducer(initialGameState, {type: 'NEXT_WORD'});
      expect(state).toBe(initialGameState);
    });
  });

  describe('END_GAME / RESET', () => {
    it('END_GAME resets to initial state', () => {
      const activeState: GameState = {
        phase: 'listening',
        words: mockWords,
        currentWordIndex: 5,
        score: 3,
        results: new Array(10).fill('correct'),
        roundComplete: false,
      };
      const state = gameReducer(activeState, {type: 'END_GAME'});
      expect(state.phase).toBe('idle');
      expect(state.words).toEqual([]);
      expect(state.score).toBe(0);
    });

    it('RESET resets to initial state', () => {
      const activeState: GameState = {
        phase: 'round_end',
        words: mockWords,
        currentWordIndex: 9,
        score: 7,
        results: new Array(10).fill('correct'),
        roundComplete: true,
      };
      const state = gameReducer(activeState, {type: 'RESET'});
      expect(state.phase).toBe('idle');
      expect(state.words).toEqual([]);
      expect(state.score).toBe(0);
      expect(state.roundComplete).toBe(false);
    });
  });

  describe('full game flow', () => {
    it('completes a full round with mixed results', () => {
      let state: GameState = initialGameState;

      // Start game
      state = gameReducer(state, {type: 'START_GAME', words: mockWords});
      expect(state.phase).toBe('prompting');

      // Play through 10 words
      for (let i = 0; i < 10; i++) {
        state = gameReducer(state, {type: 'START_LISTENING'});
        expect(state.phase).toBe('listening');

        if (i % 2 === 0) {
          state = gameReducer(state, {type: 'WORD_MATCHED'});
          expect(state.results[i]).toBe('correct');
        } else {
          state = gameReducer(state, {type: 'WORD_REJECTED'});
          expect(state.results[i]).toBe('missed');
        }
        expect(state.phase).toBe('feedback');

        state = gameReducer(state, {type: 'NEXT_WORD'});
      }

      expect(state.phase).toBe('round_end');
      expect(state.roundComplete).toBe(true);
      expect(state.score).toBe(5); // 5 correct out of 10
    });
  });

  describe('immutability', () => {
    it('does not mutate original state', () => {
      const original: GameState = {
        ...initialGameState,
        phase: 'prompting',
        words: mockWords,
        results: new Array(10).fill(null),
      };
      const frozen = Object.freeze({...original, results: [...original.results]});
      // Should not throw due to mutation
      expect(() =>
        gameReducer(frozen as GameState, {type: 'START_LISTENING'}),
      ).not.toThrow();
    });
  });
});
