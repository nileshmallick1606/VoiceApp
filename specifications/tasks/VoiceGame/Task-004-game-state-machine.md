# Task-004 — Game State Machine

## Status: Not Started
## Depends On: Task-002
## Blocked By: Task-002

### 1. Objective
Implement the game state machine using React Context + useReducer. This manages the full game lifecycle: IDLE → PROMPTING → LISTENING → FEEDBACK → ROUND_END. Before this task, screens exist but have no game logic. After this task, the game state flows correctly through all phases, tracking the current word, round progress, and score.

### 2. Design Constraints
- State management via React Context + useReducer only — no external libraries.
- Fixed 10-word rounds (WORDS_PER_ROUND from config).
- Game states: IDLE, PROMPTING, LISTENING, MATCHED, REJECTED, FEEDBACK, ROUND_END.
- **DC-1:** Confidence threshold check determines MATCHED vs REJECTED — but the threshold logic lives in the recognition service (Task-010). This task only manages the state transitions.
- **DC-2:** Silence timeout triggers a REJECTED state — timeout logic lives in audio capture (Task-007). This task handles the resulting state transition.
- Score tracking: +1 for correct, 0 for incorrect/retry.

### 3. Detailed Design

**File: `src/context/GameContext.tsx`**
- React Context providing game state and dispatch function
- Custom hook: `useGame()` returns `{ state: GameState, dispatch: Dispatch<GameAction> }`

**File: `src/context/gameReducer.ts`**
- Reducer function handling all game actions:
  - `START_GAME` → state = PROMPTING, reset score, select random words (from VocabularyManager), set currentWordIndex = 0
  - `START_LISTENING` → state = LISTENING
  - `WORD_MATCHED` → state = FEEDBACK, increment score, store result for current word
  - `WORD_REJECTED` → state = FEEDBACK, store "missed" for current word
  - `NEXT_WORD` → if currentWordIndex < 9, state = PROMPTING, increment index. If index = 9, state = ROUND_END
  - `END_GAME` → state = IDLE, reset
  - `RESET` → state = IDLE, full reset

**File: `src/context/GameProvider.tsx`**
- Provider component wrapping children with GameContext
- Initializes with IDLE state

**File: `src/types/index.ts`** (update)
- Add/update:
  - `GamePhase`: enum/union of 'idle' | 'prompting' | 'listening' | 'feedback' | 'round_end'
  - `GameState`: `{ phase: GamePhase, words: Word[], currentWordIndex: number, score: number, results: ('correct' | 'missed' | null)[], roundComplete: boolean }`
  - `GameAction`: discriminated union of all action types

### 4. File Manifest & Impact Analysis

| Action | File Path | What Changes | Risk Level |
|--------|-----------|-------------|------------|
| CREATE | src/context/GameContext.tsx | Game context + useGame hook | Low |
| CREATE | src/context/gameReducer.ts | Game state reducer | Med |
| CREATE | src/context/GameProvider.tsx | Context provider component | Low |
| MODIFY | src/types/index.ts | Add GamePhase, GameState, GameAction types | Low |
| MODIFY | App.tsx | Wrap Navigator in GameProvider | Low |

### 5. Dependency & Reference Check

- [ ] VocabularyManager from Task-003 is available for word selection in START_GAME
- [ ] GameProvider wraps Navigator in App.tsx
- [ ] All game actions are properly typed

### 6. Implementation Plan

**Step 1:** Define game types
- File: `src/types/index.ts`
- Action: Add GamePhase, GameState, GameAction types
- Details: GameAction is a discriminated union with `type` field for each action

**Step 2:** Create game reducer
- File: `src/context/gameReducer.ts`
- Action: Implement reducer with switch on action.type
- Details: Each case returns new state. START_GAME calls VocabularyManager.getRandomWords(WORDS_PER_ROUND). NEXT_WORD checks if round is complete.

**Step 3:** Create GameContext
- File: `src/context/GameContext.tsx`
- Action: Create context and useGame hook
- Details: Context holds state + dispatch. Hook throws if used outside provider.

**Step 4:** Create GameProvider
- File: `src/context/GameProvider.tsx`
- Action: Provider component using useReducer with gameReducer
- Details: Initial state: `{ phase: 'idle', words: [], currentWordIndex: 0, score: 0, results: [], roundComplete: false }`

**Step 5:** Wire into App
- File: `App.tsx`
- Action: Wrap `<Navigator />` in `<GameProvider>`

**Step 6:** Verify state transitions
- Action: Add temporary buttons in GameScreen to dispatch actions and log state changes

### 7. Risk Assessment

| Risk | Severity | Mitigation |
|------|----------|-----------|
| State transitions get out of sync with UI | Med | Strict reducer logic with exhaustive action handling; log state in dev |
| VocabularyManager not ready when START_GAME dispatches | Low | Task-003 must be complete; VocabularyManager is a sync import |

### 8. Testing Strategy
- **Unit test:** Reducer START_GAME → phase = 'prompting', words.length = 10, score = 0
- **Unit test:** Reducer START_LISTENING → phase = 'listening'
- **Unit test:** Reducer WORD_MATCHED → score increments, results updated
- **Unit test:** Reducer WORD_REJECTED → score unchanged, results updated as 'missed'
- **Unit test:** Reducer NEXT_WORD at index < 9 → phase = 'prompting', index increments
- **Unit test:** Reducer NEXT_WORD at index = 9 → phase = 'round_end'
- **Unit test:** Reducer END_GAME → phase = 'idle', full reset
- **Edge case:** Dispatching invalid action in wrong phase (e.g., WORD_MATCHED during IDLE) — should be no-op or throw

### 9. Verification Criteria
- [ ] All state transitions work correctly
- [ ] Score increments only on WORD_MATCHED
- [ ] Round ends after 10 words
- [ ] State resets properly on END_GAME
- [ ] TypeScript compiles with no errors
- [ ] useGame hook works in screen components
- [ ] No state mutation (all immutable updates)
