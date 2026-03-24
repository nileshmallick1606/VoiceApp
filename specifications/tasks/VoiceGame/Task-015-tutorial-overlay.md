# Task-015 — First-Time Tutorial Overlay

## Status: Not Started
## Depends On: Task-005, Task-011
## Blocked By: Task-005, Task-011

### 1. Objective
Create a skippable first-time tutorial overlay that guides new players through the game mechanics. Shown only once (tracked via MMKV). Before this task, new users jump straight into the game with no guidance. After this task, first-time players see a brief 3-step walkthrough.

### 2. Design Constraints
- **DC-6:** First-time user tutorial must be skippable and shown only once.
- 3 steps: (1) How to start a round, (2) Speak clearly into the mic, (3) How scoring works.
- Shown as an overlay on the Game screen before the first round starts.
- "Skip" button always visible.
- tutorialSeen flag persisted via StorageService.
- Replay available from Settings (Task-014 resets the flag).

### 3. Detailed Design

**File: `src/components/TutorialOverlay.tsx`**
- Modal/overlay component with 3 steps
- Each step: illustration area (simple icon/emoji), title, description text
- Step 1: "Tap to Start" — explains the mic button and starting a round
- Step 2: "Speak Clearly" — explains speaking the shown word clearly into the mic
- Step 3: "Score Points" — explains correct = +1 point, retry if not recognized
- Navigation: "Next" button advances steps, "Skip" button closes overlay
- On final step: "Got it!" button closes overlay
- On close: StorageService.setTutorialSeen()
- Checks StorageService.hasTutorialBeenSeen() — if true, don't render

**File: `src/components/TutorialStep.tsx`**
- Reusable step component: icon, title, description

### 4. File Manifest & Impact Analysis

| Action | File Path | What Changes | Risk Level |
|--------|-----------|-------------|------------|
| CREATE | src/components/TutorialOverlay.tsx | Tutorial overlay component | Low |
| CREATE | src/components/TutorialStep.tsx | Reusable step component | Low |
| MODIFY | src/screens/GameScreen.tsx | Render TutorialOverlay conditionally | Low |

### 5. Dependency & Reference Check

- [ ] StorageService from Task-005 for tutorialSeen flag
- [ ] GameScreen from Task-011 for overlay placement

### 6. Implementation Plan

**Step 1:** Create TutorialStep component
- File: `src/components/TutorialStep.tsx`
- Action: Simple component with icon, title, description props

**Step 2:** Create TutorialOverlay component
- File: `src/components/TutorialOverlay.tsx`
- Action: 3-step overlay with pagination dots, Next/Skip/Got it buttons
- Details: Check hasTutorialBeenSeen() on mount. If seen, render nothing. On close, call setTutorialSeen().

**Step 3:** Wire into GameScreen
- File: `src/screens/GameScreen.tsx`
- Action: Render `<TutorialOverlay />` as an overlay. Game doesn't start until tutorial is dismissed.

### 7. Risk Assessment

| Risk | Severity | Mitigation |
|------|----------|-----------|
| Tutorial blocks game start causing confusion | Low | "Skip" always visible; tutorial is brief (3 steps) |

### 8. Testing Strategy
- **Manual test:** Fresh install → start game → tutorial overlay appears
- **Manual test:** Navigate through all 3 steps with "Next"
- **Manual test:** "Skip" at any step closes tutorial
- **Manual test:** After tutorial, game starts normally
- **Manual test:** Close app, reopen → tutorial does NOT appear again
- **Manual test:** Settings → Replay Tutorial → start game → tutorial appears again

### 9. Verification Criteria
- [ ] Tutorial shows on first game start
- [ ] Tutorial does NOT show on subsequent game starts (DC-6)
- [ ] All 3 steps display correctly
- [ ] Skip works at any step
- [ ] tutorialSeen flag persisted in MMKV
- [ ] Replay from settings works
- [ ] Tutorial doesn't interfere with game after dismissal
