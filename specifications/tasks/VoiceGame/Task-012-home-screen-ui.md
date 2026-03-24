# Task-012 — Home Screen UI

## Status: Not Started
## Depends On: Task-002, Task-005
## Blocked By: Task-002, Task-005

### 1. Objective
Build the Home screen UI with start game button, high score display, and settings access. Before this task, HomeScreen is a placeholder. After this task, the home screen shows the app title, high score from MMKV, and navigation buttons.

### 2. Design Constraints
- Minimal, clean UI with large text and visual elements.
- Single-hand operation friendly.
- Linear navigation: Start Game → Game screen, Settings → Settings screen.
- High score loaded from StorageService (MMKV).

### 3. Detailed Design

**File: `src/screens/HomeScreen.tsx`**
- Layout (top to bottom):
  - App title: "VoiceGame" in large text
  - Subtitle/tagline: brief description
  - High score display: "High Score: [N]" from StorageService
  - "Start Game" button — large, prominent, centered
  - "Settings" button — smaller, secondary style
- On mount: load high score from StorageService
- Start Game → navigate('game')
- Settings → navigate('settings')

### 4. File Manifest & Impact Analysis

| Action | File Path | What Changes | Risk Level |
|--------|-----------|-------------|------------|
| MODIFY | src/screens/HomeScreen.tsx | Full home UI implementation | Low |

### 5. Dependency & Reference Check

- [ ] useNavigation() hook from Task-002
- [ ] StorageService from Task-005 for high score

### 6. Implementation Plan

**Step 1:** Build HomeScreen layout
- File: `src/screens/HomeScreen.tsx`
- Action: Replace placeholder with full UI
- Details: App title, high score (from StorageService.getHighScore()), Start Game button, Settings button. Use StyleSheet for clean layout.

**Step 2:** Wire navigation
- Action: Start Game → navigate('game'), Settings → navigate('settings')

**Step 3:** Load high score
- Action: Call StorageService.getHighScore() on mount, display in UI

### 7. Risk Assessment

| Risk | Severity | Mitigation |
|------|----------|-----------|
| No significant risks | — | Simple UI screen |

### 8. Testing Strategy
- **Manual test:** Home screen displays app title, high score, buttons
- **Manual test:** High score shows 0 on fresh install
- **Manual test:** High score updates after a game round
- **Manual test:** Start Game navigates to Game screen
- **Manual test:** Settings navigates to Settings screen

### 9. Verification Criteria
- [ ] App title displays
- [ ] High score loads from MMKV
- [ ] Start Game navigation works
- [ ] Settings navigation works
- [ ] Clean, minimal layout
- [ ] Works on both platforms
