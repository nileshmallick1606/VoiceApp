# Task-007 — Native Audio Capture Module

## Status: Not Started
## Depends On: Task-006
## Blocked By: Task-006

### 1. Objective
Create a native module that captures 1-second audio clips from the device microphone at 16kHz mono, with audio level monitoring for silence/noise detection. Before this task, the app has mic permission but no audio capture. After this task, the app can record short audio clips and detect silence vs. speech.

### 2. Design Constraints
- **DC-2:** Audio level monitoring must be implemented to detect silence/noise and trigger timeouts. Timeout after 3-5 seconds of silence.
- Audio format: 16kHz sample rate, mono channel, 16-bit PCM.
- Clip duration: 1 second (16,000 samples).
- Near real-time — capture must not introduce perceptible latency.
- On-device only — no streaming to any server.
- Must work on both Android (AudioRecord API) and iOS (AVAudioEngine).

### 3. Detailed Design

**File: `android/app/src/main/java/com/voicegame/audio/AudioCaptureModule.java`**
- Native Android module using `AudioRecord`
- Methods exposed to JS:
  - `startListening()` — begins continuous audio level monitoring
  - `stopListening()` — stops monitoring
  - `captureClip(): Promise<number[]>` — captures 1-second clip, returns raw PCM samples as array
- Audio level monitoring: compute RMS of rolling buffer, emit events to JS (`onAudioLevel(level: number)`)
- Silence detection: emit `onSilenceTimeout()` event after SILENCE_TIMEOUT_MS of low audio level
- Uses `AudioRecord` with SAMPLE_RATE=16000, CHANNEL_IN_MONO, ENCODING_PCM_16BIT

**File: `android/app/src/main/java/com/voicegame/audio/AudioCapturePackage.java`**
- React Native package registering AudioCaptureModule

**File: `ios/VoiceGame/AudioCaptureModule.swift`**
- Native iOS module using `AVAudioEngine`
- Same methods as Android: startListening, stopListening, captureClip
- Uses `AVAudioEngine` with input node, 16kHz format
- Audio level: install tap on input node, compute RMS, emit events
- Silence timeout: same logic as Android

**File: `ios/VoiceGame/AudioCaptureModule.m`**
- Objective-C bridge header for Swift module

**File: `src/services/AudioCapture.ts`**
- TypeScript wrapper for the native module
- Provides clean API:
  - `startListening(): void`
  - `stopListening(): void`
  - `captureClip(): Promise<Float32Array>`
  - `onAudioLevel(callback: (level: number) => void): void`
  - `onSilenceTimeout(callback: () => void): void`
- Handles NativeEventEmitter subscription/cleanup

### 4. File Manifest & Impact Analysis

| Action | File Path | What Changes | Risk Level |
|--------|-----------|-------------|------------|
| CREATE | android/app/src/main/java/com/voicegame/audio/AudioCaptureModule.java | Android audio capture native module | High |
| CREATE | android/app/src/main/java/com/voicegame/audio/AudioCapturePackage.java | RN package registration | Low |
| CREATE | ios/VoiceGame/AudioCaptureModule.swift | iOS audio capture native module | High |
| CREATE | ios/VoiceGame/AudioCaptureModule.m | ObjC bridge header | Low |
| CREATE | src/services/AudioCapture.ts | JS bridge for audio capture | Med |

### 5. Dependency & Reference Check

#### Android
- [ ] AudioRecord imported from android.media
- [ ] RECORD_AUDIO permission already in manifest (Task-006)
- [ ] AudioCapturePackage registered in MainApplication

#### iOS
- [ ] AVAudioEngine imported from AVFoundation
- [ ] Microphone usage description in Info.plist (Task-006)
- [ ] Bridge header configured for Swift module
- [ ] Audio session category set to .record or .playAndRecord

### 6. Implementation Plan

**Step 1:** Create Android native module
- File: `android/app/src/main/java/com/voicegame/audio/AudioCaptureModule.java`
- Action: Implement AudioRecord-based capture
- Details: Initialize AudioRecord with 16kHz/mono/16-bit. `startListening()` begins a background thread that reads audio and computes RMS. `captureClip()` records 16000 samples (1 second) into a buffer and resolves the promise with the data. Emit `onAudioLevel` events every ~100ms. Track silence duration, emit `onSilenceTimeout` when exceeded.

**Step 2:** Register Android package
- File: `android/app/src/main/java/com/voicegame/audio/AudioCapturePackage.java`
- Action: Standard RN package registration
- File: `MainApplication.java` — add package to getPackages()

**Step 3:** Create iOS native module
- File: `ios/VoiceGame/AudioCaptureModule.swift`
- Action: Implement AVAudioEngine-based capture
- Details: Configure AVAudioEngine input node at 16kHz. Install tap for audio level monitoring. `captureClip()` collects 1 second of samples. Same event emission pattern as Android.

**Step 4:** Create ObjC bridge
- File: `ios/VoiceGame/AudioCaptureModule.m`
- Action: RCT_EXTERN_MODULE and RCT_EXTERN_METHOD declarations

**Step 5:** Create JS bridge
- File: `src/services/AudioCapture.ts`
- Action: NativeModules + NativeEventEmitter wrapper
- Details: Clean TypeScript API. Handle event subscription lifecycle (add/remove listeners). Convert native array to Float32Array if needed.

**Step 6:** Integration test
- Action: Wire into GameScreen temporarily — start listening, show audio level indicator, capture a clip and log its length

### 7. Risk Assessment

| Risk | Severity | Mitigation |
|------|----------|-----------|
| Audio quality varies across devices | Med | Add basic normalization; test on multiple devices |
| Native module bridge errors | Med | Thorough testing on both platforms; error handling in JS bridge |
| Audio session conflicts on iOS | Med | Properly configure AVAudioSession category; deactivate when not needed |
| Background thread issues on Android | Med | Use HandlerThread; proper lifecycle management (stop on unmount) |
| Latency in audio capture > acceptable | Med | Profile on real devices; use small buffer sizes |

### 8. Testing Strategy
- **Integration test:** startListening → audio level events received in JS
- **Integration test:** Speak into mic → audio level rises above threshold
- **Integration test:** Silence → audio level stays low → silence timeout fires after 4s
- **Integration test:** captureClip() returns array of ~16000 samples
- **Integration test:** captureClip() data is non-zero when speaking
- **Platform test:** All above works on Android
- **Platform test:** All above works on iOS
- **Edge case:** Call captureClip() without startListening → graceful error
- **Edge case:** Call stopListening() twice → no crash

### 9. Verification Criteria
- [ ] Audio captured at 16kHz mono on Android
- [ ] Audio captured at 16kHz mono on iOS
- [ ] Audio level events emitted to JS
- [ ] Silence detection triggers timeout event
- [ ] captureClip returns correct number of samples
- [ ] No audio leaks (resources released on stop)
- [ ] No crash on rapid start/stop cycles
