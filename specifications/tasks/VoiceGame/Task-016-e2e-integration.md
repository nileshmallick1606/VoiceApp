# Task-016 — End-to-End Game Loop Integration

## Status: Not Started
## Depends On: Task-011, Task-012, Task-013
## Blocked By: Task-011, Task-012, Task-013

### 1. Objective
Wire all components together into a complete, playable game loop. Verify the full flow: Home → Start Game → Tutorial (first time) → Play 10 words → Results → Play Again / Home. Fix integration issues, polish transitions, and ensure all systems work together. Before this task, individual components work in isolation. After this task, the game is fully playable end-to-end.

### 2. Design Constraints
- All design constraints from TRD apply — this task validates they are all enforced.
- **DC-1:** Confidence threshold gating works in the full loop.
- **DC-2:** Silence timeout works in the full loop.
- **DC-3:** Only vocabulary words recognized.
- **DC-5:** Score persistence works across sessions.
- **DC-6:** Tutorial shows once.
- **DC-7:** Mic permission handled before game starts.
- End-to-end latency <500ms.
- No crashes, no stuck states, no resource leaks.

### 3. Detailed Design

**File: `App.tsx`** (update)
- Ensure provider hierarchy is correct: GameProvider → Navigator
- Load TFLite model on app startup (splash/loading state while model loads)
- Handle model load failure gracefully

**File: `src/screens/GameScreen.tsx`** (update)
- Integration fixes:
  - Ensure MicPermissionGate wraps game content
  - Ensure TutorialOverlay renders before first round
  - Ensure SpeechRecognition service starts/stops correctly on mount/unmount
  - Ensure game state transitions are clean (no stuck states)
  - Auto-advance from feedback to next word after 1.5s delay

**File: `src/screens/HomeScreen.tsx`** (update)
- Show loading indicator while model loads on first launch
- Disable "Start Game" until model is ready

### 4. File Manifest & Impact Analysis

| Action | File Path | What Changes | Risk Level |
|--------|-----------|-------------|------------|
| MODIFY | App.tsx | Model loading on startup, provider hierarchy | Med |
| MODIFY | src/screens/GameScreen.tsx | Integration fixes and polish | Med |
| MODIFY | src/screens/HomeScreen.tsx | Model loading state | Low |

### 5. Dependency & Reference Check

- [ ] All 15 previous tasks complete
- [ ] All services (AudioCapture, MFCCProcessor, ModelInference, SpeechRecognition, StorageService, VocabularyManager) working
- [ ] All UI components (screens, WordPrompt, AudioLevelIndicator, FeedbackDisplay, TutorialOverlay, MicPermissionGate) working
- [ ] Game state machine (Context + Reducer) working

### 6. Implementation Plan

**Step 1:** Add model loading to App startup
- File: `App.tsx`
- Action: Call ModelInference.loadModel() on mount. Show a simple loading text/spinner until model is ready. If load fails, show error message.

**Step 2:** Wire HomeScreen model status
- File: `src/screens/HomeScreen.tsx`
- Action: Disable Start Game button while model is loading. Show "Loading..." indicator.

**Step 3:** Integration test full game loop
- Action: Walk through the complete flow manually:
  1. App launch → model loads → home screen
  2. Tap Start Game → mic permission check
  3. First time → tutorial overlay → dismiss
  4. Game starts → word 1 prompt → tap mic → speak → feedback → word 2...
  5. After word 10 → results screen → score, accuracy, per-word results
  6. High score updated if new record
  7. Play Again → new round
  8. Home → back to home → high score updated

**Step 4:** Fix integration issues
- Action: Address any state transition bugs, timing issues, resource cleanup problems found during testing

**Step 5:** Polish transitions
- Action: Ensure smooth flow between screens (no flicker, no blank frames). Add brief delays where needed for UX (e.g., feedback display duration).

**Step 6:** Resource cleanup validation
- Action: Verify SpeechRecognition.stopRecognition() called on GameScreen unmount. Verify no audio resources leak on navigation away.

### 7. Risk Assessment

| Risk | Severity | Mitigation |
|------|----------|-----------|
| State machine gets stuck in unexpected state | Med | Add timeout/fallback for each state; log transitions in dev |
| Audio resources not cleaned up on navigation | Med | useEffect cleanup in GameScreen; verify with profiling |
| Model load time too slow on cold start | Med | Profile on target devices; consider loading in background |
| Multiple systems racing on startup (model load, permission, tutorial) | Med | Sequential gating: model load → permission check → tutorial → game start |

### 8. Testing Strategy
- **E2E test:** Complete full game loop 3 times in succession without crashes
- **E2E test:** Force-quit app mid-game, reopen → home screen, no stuck state
- **E2E test:** Deny mic permission → play → grant in settings → return → game works
- **E2E test:** First launch: tutorial → game → results → home. Second launch: no tutorial → game → results
- **E2E test:** High score persists across app restarts
- **Performance test:** Model loads in <3 seconds
- **Performance test:** End-to-end recognition latency <500ms
- **Platform test:** Full loop on Android
- **Platform test:** Full loop on iOS
- **Stress test:** Play 5 consecutive rounds without closing app — no degradation

### 9. Verification Criteria
- [ ] Full game loop works end-to-end
- [ ] All design constraints (DC-1 through DC-7) enforced
- [ ] No crashes during normal gameplay
- [ ] No stuck states
- [ ] No resource leaks
- [ ] Model loads on startup
- [ ] High scores persist
- [ ] Tutorial shows once
- [ ] Mic permission handled
- [ ] Works on Android
- [ ] Works on iOS
- [ ] Latency targets met
