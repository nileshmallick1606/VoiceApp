# Task-013 — Results Screen UI

## Status: Not Started
## Depends On: Task-004, Task-005
## Blocked By: Task-004, Task-005

### 1. Objective
Build the Results screen UI showing final score, round stats, high score update, and play again / home buttons. Before this task, ResultsScreen is a placeholder. After this task, the results screen shows comprehensive round results and persists scores.

### 2. Design Constraints
- Minimal, clean UI with large text.
- High score should update automatically if current score is a new record.
- Score record persisted via StorageService.

### 3. Detailed Design

**File: `src/screens/ResultsScreen.tsx`**
- Layout (top to bottom):
  - "Round Complete!" header
  - Score display: "Score: 7 / 10" in large text
  - Accuracy: "70%" calculated from results
  - Per-word results list: each word with correct/missed icon
  - "New High Score!" celebration if applicable
  - Current high score display
  - "Play Again" button — large, prominent
  - "Home" button — secondary
- On mount:
  - Read game state (score, results, words) from useGame()
  - Calculate accuracy
  - Check/update high score via StorageService
  - Add score record to history via StorageService
- Play Again → dispatch RESET + navigate('game')
- Home → dispatch RESET + navigate('home')

### 4. File Manifest & Impact Analysis

| Action | File Path | What Changes | Risk Level |
|--------|-----------|-------------|------------|
| MODIFY | src/screens/ResultsScreen.tsx | Full results UI implementation | Low |

### 5. Dependency & Reference Check

- [ ] useGame() hook from Task-004 for game results
- [ ] StorageService from Task-005 for high score and history
- [ ] useNavigation() from Task-002

### 6. Implementation Plan

**Step 1:** Build ResultsScreen layout
- File: `src/screens/ResultsScreen.tsx`
- Action: Replace placeholder with full UI
- Details: Score, accuracy percentage, per-word result list (map over game state results), high score check, navigation buttons

**Step 2:** Persist results
- Action: On mount, call StorageService.setHighScore(score) and StorageService.addScoreRecord({ score, totalWords: 10, date: new Date().toISOString(), accuracy })

**Step 3:** High score celebration
- Action: Compare current score to previous high score. If new record, show "New High Score!" text

**Step 4:** Wire navigation
- Action: Play Again → dispatch END_GAME, then START_GAME, navigate('game'). Home → dispatch END_GAME, navigate('home')

### 7. Risk Assessment

| Risk | Severity | Mitigation |
|------|----------|-----------|
| Game state already reset before results render | Low | Read results before dispatching END_GAME; or keep results in a local ref |

### 8. Testing Strategy
- **Manual test:** Complete a round → results screen shows correct score
- **Manual test:** Accuracy percentage calculated correctly
- **Manual test:** Per-word results show correct/missed for each word
- **Manual test:** New high score triggers celebration
- **Manual test:** Score persisted in history
- **Manual test:** Play Again starts new game
- **Manual test:** Home returns to home screen

### 9. Verification Criteria
- [ ] Score displays correctly
- [ ] Accuracy calculated and displayed
- [ ] Per-word results shown
- [ ] High score updated in MMKV if new record
- [ ] Score record added to history
- [ ] Play Again and Home navigation work
- [ ] Game state resets properly
- [ ] Works on both platforms
