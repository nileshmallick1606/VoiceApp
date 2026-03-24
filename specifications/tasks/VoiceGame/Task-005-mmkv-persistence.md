# Task-005 — MMKV Persistence Layer

## Status: Not Started
## Depends On: Task-001
## Blocked By: Task-001

### 1. Objective
Implement the local persistence layer using MMKV for scores, high scores, settings, and tutorial-seen flag. Includes corruption detection with graceful reset. Before this task, no data persists between sessions. After this task, scores and settings survive app restarts with corruption safety.

### 2. Design Constraints
- **DC-5:** Local data storage must include basic corruption detection with graceful reset to defaults.
- **DC-6:** Tutorial-seen flag must be persisted so tutorial is shown only once.
- MMKV for all persistence — synchronous reads/writes.
- No sensitive data — no encryption needed.
- Data loss on uninstall is acceptable.

### 3. Detailed Design

**File: `src/services/StorageService.ts`**
- Singleton service wrapping MMKV instance
- Methods:
  - `getHighScore(): number` — returns stored high score, or 0 if not found/corrupt
  - `setHighScore(score: number): void` — stores if higher than current
  - `getScoreHistory(): ScoreRecord[]` — returns array of past game scores
  - `addScoreRecord(record: ScoreRecord): void` — appends to history (keep last 50)
  - `getSettings(): Settings` — returns settings object, or defaults if corrupt
  - `updateSettings(partial: Partial<Settings>): void` — merges partial update
  - `hasTutorialBeenSeen(): boolean` — returns tutorial flag
  - `setTutorialSeen(): void` — sets tutorial flag to true
  - `resetAll(): void` — clears all storage (for testing/debug)
- Corruption detection: wrap JSON.parse in try/catch. If parse fails, reset to defaults and log warning.

**File: `src/services/storageDefaults.ts`**
- Default values:
  - `DEFAULT_SETTINGS: Settings = { soundEnabled: true, tutorialSeen: false }`
  - `DEFAULT_HIGH_SCORE: number = 0`
  - `DEFAULT_SCORE_HISTORY: ScoreRecord[] = []`

**File: `src/types/index.ts`** (update)
- Add/update:
  - `Settings`: `{ soundEnabled: boolean; tutorialSeen: boolean }`
  - `ScoreRecord`: `{ score: number; totalWords: number; date: string; accuracy: number }`

### 4. File Manifest & Impact Analysis

| Action | File Path | What Changes | Risk Level |
|--------|-----------|-------------|------------|
| CREATE | src/services/StorageService.ts | MMKV persistence service | Low |
| CREATE | src/services/storageDefaults.ts | Default values for storage | Low |
| MODIFY | src/types/index.ts | Add Settings, ScoreRecord types | Low |

### 5. Dependency & Reference Check

- [ ] react-native-mmkv installed in Task-001
- [ ] MMKV initialized correctly on both platforms
- [ ] All storage keys are string constants (avoid typos)

### 6. Implementation Plan

**Step 1:** Define storage types
- File: `src/types/index.ts`
- Action: Add Settings and ScoreRecord interfaces

**Step 2:** Create storage defaults
- File: `src/services/storageDefaults.ts`
- Action: Export default constants for all stored values

**Step 3:** Create StorageService
- File: `src/services/StorageService.ts`
- Action: Initialize MMKV instance, implement all methods
- Details: Use string keys like `'highScore'`, `'scoreHistory'`, `'settings'`. JSON.stringify for objects, JSON.parse with try/catch for reads. On parse failure, reset to default and return default.

**Step 4:** Verify persistence
- Action: In HomeScreen, call StorageService methods, verify data persists after app restart

### 7. Risk Assessment

| Risk | Severity | Mitigation |
|------|----------|-----------|
| MMKV data corrupted by interrupted write | Low | Try/catch on read with reset to defaults (DC-5) |
| Score history grows unbounded | Low | Cap at 50 records, drop oldest |

### 8. Testing Strategy
- **Unit test:** `setHighScore(10)` then `getHighScore()` returns 10
- **Unit test:** `setHighScore(5)` when current is 10 → high score stays 10
- **Unit test:** `getSettings()` returns defaults when no data stored
- **Unit test:** `updateSettings({ soundEnabled: false })` merges correctly
- **Unit test:** `hasTutorialBeenSeen()` returns false initially, true after `setTutorialSeen()`
- **Unit test:** `addScoreRecord()` appends, history capped at 50
- **Edge case (DC-5):** Store invalid JSON manually, call `getSettings()` → returns defaults without crash
- **Edge case (DC-5):** Store invalid JSON manually, call `getHighScore()` → returns 0 without crash
- **Unit test:** `resetAll()` clears everything

### 9. Verification Criteria
- [ ] All getter methods return correct defaults when empty
- [ ] All setter methods persist data correctly
- [ ] Corruption detection works (invalid JSON → graceful reset)
- [ ] Data persists across app restarts
- [ ] Score history capped at 50 records
- [ ] TypeScript compiles with no errors
- [ ] Works on both Android and iOS
