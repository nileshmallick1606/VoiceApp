# Task-011 — Game Screen UI

## Status: Not Started
## Depends On: Task-004, Task-010
## Blocked By: Task-004, Task-010

### 1. Objective
Build the full Game screen UI — word prompt display, microphone button/indicator, real-time audio level visualizer, feedback indicators (correct/incorrect/retry), score display, and round progress. Before this task, GameScreen is a placeholder. After this task, the game screen is fully functional and interactive, driving the game loop via the state machine and speech recognition service.

### 2. Design Constraints
- **DC-1:** Low confidence results show "Didn't catch that, try again" — no penalty.
- **DC-2:** Silence timeout shows "Try again" prompt.
- **DC-6:** Tutorial overlay shown on first visit (handled by Task-015, this task just leaves a slot for it).
- Minimal, clean UI with large text and visual elements (PRD).
- Large, prominent feedback indicators for correct/incorrect (color, animation).
- Single-hand operation friendly.
- Feedback displayed within 500ms of speech end.
- 10 words per round with progress indicator.

### 3. Detailed Design

**File: `src/screens/GameScreen.tsx`**
- Full replacement of placeholder
- Layout (top to bottom):
  - Round progress bar: "Word 3 of 10" with visual progress
  - Current score display
  - Word prompt: large centered text showing the target word
  - Audio level indicator: animated bar/circle showing mic input level
  - Feedback area: shows correct (green check), incorrect (red X), or "try again" (yellow)
  - Mic button: tap to start listening (or auto-listen per game state)
- Integrates with:
  - `useGame()` for state machine (dispatch START_LISTENING, WORD_MATCHED, WORD_REJECTED, NEXT_WORD)
  - `SpeechRecognition` service for audio pipeline
- Game flow per word:
  1. State = PROMPTING: show word, enable mic button
  2. Player taps mic (or auto): dispatch START_LISTENING, call speechRecognition.startRecognition()
  3. State = LISTENING: show audio level animation
  4. On result: if matched → dispatch WORD_MATCHED, show green feedback. If rejected → dispatch WORD_REJECTED, show "try again".
  5. State = FEEDBACK: show feedback for 1.5 seconds, then dispatch NEXT_WORD
  6. Repeat until round complete → navigate to Results

**File: `src/components/WordPrompt.tsx`**
- Displays current target word in large text
- Animates in when word changes

**File: `src/components/AudioLevelIndicator.tsx`**
- Visual indicator of microphone input level
- Animated bar or pulsing circle that responds to audio level events

**File: `src/components/FeedbackDisplay.tsx`**
- Shows correct/incorrect/retry feedback
- Green check + "Correct!" for matched
- Yellow mic + "Didn't catch that, try again" for rejected (DC-1)
- Yellow clock + "Time's up, try again" for silence timeout (DC-2)
- Animated entrance/exit

### 4. File Manifest & Impact Analysis

| Action | File Path | What Changes | Risk Level |
|--------|-----------|-------------|------------|
| MODIFY | src/screens/GameScreen.tsx | Full game UI implementation | Med |
| CREATE | src/components/WordPrompt.tsx | Word display component | Low |
| CREATE | src/components/AudioLevelIndicator.tsx | Audio level visualizer | Med |
| CREATE | src/components/FeedbackDisplay.tsx | Correct/incorrect feedback | Low |

### 5. Dependency & Reference Check

- [ ] useGame() hook from Task-004 provides state and dispatch
- [ ] SpeechRecognition service from Task-010 provides recognition pipeline
- [ ] VocabularyManager from Task-003 provides words (via game state)
- [ ] Config constants for timing (feedback duration, etc.)

### 6. Implementation Plan

**Step 1:** Create WordPrompt component
- File: `src/components/WordPrompt.tsx`
- Action: Large centered text, simple fade/scale animation on word change

**Step 2:** Create AudioLevelIndicator component
- File: `src/components/AudioLevelIndicator.tsx`
- Action: Animated bar/circle driven by audio level prop (0-1 range)

**Step 3:** Create FeedbackDisplay component
- File: `src/components/FeedbackDisplay.tsx`
- Action: Conditional rendering based on feedback type (matched/rejected/timeout)
- Details: Green for correct, yellow for retry, with icons and text. Auto-hides after duration.

**Step 4:** Build GameScreen
- File: `src/screens/GameScreen.tsx`
- Action: Compose all components, wire game state machine and speech recognition
- Details:
  - On mount when state = PROMPTING: show current word from game state
  - Mic button tap → dispatch START_LISTENING + start recognition
  - SpeechRecognition.onResult → dispatch WORD_MATCHED or WORD_REJECTED
  - SpeechRecognition.onSilenceTimeout → dispatch WORD_REJECTED
  - After feedback delay → dispatch NEXT_WORD
  - When state = ROUND_END → navigate to results

**Step 5:** Add round progress UI
- In GameScreen: progress bar or dots showing "Word N of 10" + current score

### 7. Risk Assessment

| Risk | Severity | Mitigation |
|------|----------|-----------|
| Audio level animation causes frame drops | Med | Use Animated API or Reanimated for performant animations; limit update frequency |
| Feedback timing feels off (too fast/slow) | Low | Make feedback duration configurable; test with users |
| State machine and UI get out of sync | Med | Careful useEffect dependencies; test all state transitions |

### 8. Testing Strategy
- **Manual test:** Start game → word appears → tap mic → speak → feedback shows → next word
- **Manual test:** Speak correct word → green "Correct!" feedback → score increments
- **Manual test:** Mumble/silence → "Didn't catch that" feedback → score unchanged
- **Manual test:** Complete 10 words → navigates to Results
- **Manual test:** Audio level indicator responds to voice
- **Manual test:** Round progress updates correctly (1/10, 2/10, etc.)
- **Visual test:** UI is clean, large text, single-hand friendly

### 9. Verification Criteria
- [ ] Word prompt displays correctly
- [ ] Mic button triggers recognition
- [ ] Audio level indicator animates with voice
- [ ] Correct feedback shows for matched words
- [ ] Retry feedback shows for rejected/timeout (DC-1, DC-2)
- [ ] Score updates correctly
- [ ] Round progress tracks correctly
- [ ] Navigates to Results after 10 words
- [ ] No frame drops during gameplay
- [ ] Works on both platforms
