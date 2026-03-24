# Task-010 — Speech Recognition Service

## Status: Not Started
## Depends On: Task-007, Task-008, Task-009
## Blocked By: Task-007, Task-008, Task-009

### 1. Objective
Create the orchestration service that ties together audio capture, silence detection, MFCC extraction, and TFLite inference into a single high-level API for the game to consume. Before this task, audio capture, MFCC, and TFLite work independently. After this task, a single `recognizeWord()` call handles the full pipeline and returns a recognition result.

### 2. Design Constraints
- **DC-1:** Confidence threshold gating — results below threshold return as "rejected".
- **DC-2:** Silence/noise detection — timeout after 3-5 seconds of silence, return as "timeout".
- **DC-3:** Closed vocabulary — only words in the model's vocabulary can be returned.
- Total end-to-end latency: <500ms from end of speech to result.
- Must cleanly manage the audio capture lifecycle (start/stop listening).

### 3. Detailed Design

**File: `src/services/SpeechRecognition.ts`**
- High-level orchestration service
- Methods:
  - `startRecognition(): void` — begins listening, monitoring audio levels
  - `stopRecognition(): void` — stops listening, cleans up
  - `onResult(callback: (result: RecognitionResult) => void): void` — register result callback
  - `onSilenceTimeout(callback: () => void): void` — register silence callback
  - `onAudioLevel(callback: (level: number) => void): void` — for UI audio indicator
- Internal pipeline on speech detection:
  1. Audio level rises above MIN_AUDIO_LEVEL → speech detected
  2. Wait for audio to stabilize (brief delay after level drops)
  3. Call AudioCapture.captureClip() → raw samples
  4. Call MFCCProcessor.extractFeatures(samples) → MFCC tensor
  5. Call ModelInference.predict(mfcc) → PredictionResult
  6. If isAboveThreshold → emit result with matched word
  7. If below threshold → emit result as "rejected"
- Silence timeout: if audio stays below MIN_AUDIO_LEVEL for SILENCE_TIMEOUT_MS → emit silenceTimeout

**File: `src/types/index.ts`** (update)
- Add: `RecognitionResult = { status: 'matched' | 'rejected' | 'error'; word?: string; confidence?: number; error?: string }`

### 4. File Manifest & Impact Analysis

| Action | File Path | What Changes | Risk Level |
|--------|-----------|-------------|------------|
| CREATE | src/services/SpeechRecognition.ts | Orchestration service | Med |
| MODIFY | src/types/index.ts | Add RecognitionResult type | Low |

### 5. Dependency & Reference Check

- [ ] AudioCapture (Task-007) API: startListening, stopListening, captureClip, onAudioLevel, onSilenceTimeout
- [ ] MFCCProcessor (Task-008) API: extractFeatures
- [ ] ModelInference (Task-009) API: predict, loadModel, isModelLoaded
- [ ] Config constants: CONFIDENCE_THRESHOLD, SILENCE_TIMEOUT_MS, MIN_AUDIO_LEVEL

### 6. Implementation Plan

**Step 1:** Define RecognitionResult type
- File: `src/types/index.ts`
- Action: Add RecognitionResult type

**Step 2:** Create SpeechRecognition service
- File: `src/services/SpeechRecognition.ts`
- Action: Implement orchestration service
- Details:
  - `startRecognition()`: check model loaded, call AudioCapture.startListening(), register audio level and silence callbacks
  - On speech detection (audio level above threshold): trigger captureClip → MFCC → inference pipeline
  - Emit result via registered callback
  - `stopRecognition()`: call AudioCapture.stopListening(), clean up callbacks

**Step 3:** Implement speech detection logic
- Details: Monitor audio levels from AudioCapture. When level exceeds MIN_AUDIO_LEVEL, mark speech start. When level drops back below for ~200ms, capture the clip. This prevents capturing mid-word.

**Step 4:** Wire pipeline
- Details: captureClip() → extractFeatures() → predict() → check threshold → emit result. Handle errors at each stage with try/catch, emit error result if any step fails.

**Step 5:** Integration test
- Action: Start recognition, speak a word, verify result is emitted with correct status and word

### 7. Risk Assessment

| Risk | Severity | Mitigation |
|------|----------|-----------|
| Speech detection triggers too early (captures partial word) | Med | Tune MIN_AUDIO_LEVEL and add brief stabilization delay after level drops |
| End-to-end latency exceeds 500ms | Med | Profile each pipeline step; optimize the bottleneck |
| Callbacks not cleaned up causing memory leaks | Med | Ensure stopRecognition removes all event listeners |
| Multiple rapid recognitions overlap | Med | Lock mechanism — ignore new speech while pipeline is processing |

### 8. Testing Strategy
- **Integration test:** Speak known word → result.status = 'matched', result.word = correct word
- **Integration test:** Silence → silenceTimeout callback fires
- **Integration test:** Speak unknown/unclear word → result.status = 'rejected'
- **Performance test:** End-to-end from speech end to result < 500ms
- **Edge case:** Start then immediately stop → no crash, callbacks cleaned up
- **Edge case:** Speak while pipeline is processing previous word → second word queued or ignored, no crash
- **Edge case:** Model not loaded → error result

### 9. Verification Criteria
- [ ] Full pipeline works: speak → MFCC → inference → result
- [ ] Confidence threshold correctly gates results (DC-1)
- [ ] Silence timeout works (DC-2)
- [ ] Only vocabulary words returned (DC-3)
- [ ] End-to-end latency < 500ms
- [ ] No resource leaks on start/stop cycles
- [ ] Error handling at each pipeline stage
- [ ] Works on both platforms
