# Task-008 — MFCC Feature Extraction

## Status: Not Started
## Depends On: Task-007
## Blocked By: Task-007

### 1. Objective
Implement MFCC (Mel-frequency cepstral coefficients) feature extraction to convert raw audio clips into the tensor format expected by the TFLite speech commands model. Before this task, raw PCM audio is captured but not processed. After this task, audio clips are converted to MFCC feature tensors ready for model inference.

### 2. Design Constraints
- Audio input: 16kHz, mono, 1-second clip (16,000 samples).
- MFCC output: 13 coefficients × ~40 frames (standard for speech commands models). Exact dimensions depend on model input spec.
- Near real-time processing — MFCC extraction must complete in <100ms to stay within the 500ms total latency budget.
- On-device only — all processing local.
- Must match the preprocessing used during model training (critical for accuracy).

### 3. Detailed Design

**File: `android/app/src/main/java/com/voicegame/audio/MFCCProcessor.java`**
- Native Android MFCC implementation
- Method: `extractMFCC(float[] audioSamples): float[][]`
- Pipeline:
  1. Pre-emphasis filter (coefficient ~0.97)
  2. Frame the signal (25ms frames, 10ms stride → ~98 frames for 1s)
  3. Apply Hamming window to each frame
  4. Compute FFT per frame
  5. Apply Mel filterbank (40 filters, 300Hz-8000Hz)
  6. Log compression
  7. DCT to get 13 MFCC coefficients per frame
- Exposed to JS via AudioCaptureModule as `processMFCC(samples): Promise<number[][]>`

**File: `ios/VoiceGame/MFCCProcessor.swift`**
- Native iOS MFCC implementation using Accelerate framework for FFT
- Same pipeline as Android
- Exposed via AudioCaptureModule bridge

**File: `src/services/MFCCProcessor.ts`**
- TypeScript wrapper for native MFCC processing
- Method: `extractFeatures(audioSamples: Float32Array): Promise<number[][]>`
- Converts output to the tensor shape expected by TFLite model

### 4. File Manifest & Impact Analysis

| Action | File Path | What Changes | Risk Level |
|--------|-----------|-------------|------------|
| CREATE | android/app/src/main/java/com/voicegame/audio/MFCCProcessor.java | Android MFCC processor | High |
| MODIFY | ios/VoiceGame/AudioCaptureModule.swift | Add MFCC processing method | High |
| CREATE | src/services/MFCCProcessor.ts | JS bridge for MFCC | Med |
| MODIFY | android/app/src/main/java/com/voicegame/audio/AudioCaptureModule.java | Expose MFCC method | Med |

### 5. Dependency & Reference Check

- [ ] Audio capture from Task-007 provides correct format (16kHz, mono, float samples)
- [ ] MFCC parameters match the model's training preprocessing
- [ ] Accelerate framework available on iOS for FFT
- [ ] No external native DSP library needed (implementing from scratch or using platform APIs)

### 6. Implementation Plan

**Step 1:** Implement Android MFCC processor
- File: `android/app/src/main/java/com/voicegame/audio/MFCCProcessor.java`
- Action: Implement full MFCC pipeline
- Details: Pre-emphasis → framing (25ms/10ms) → Hamming window → FFT (use Android's built-in or simple Cooley-Tukey) → Mel filterbank → log → DCT. Output: 2D array [frames][13].

**Step 2:** Expose via Android native module
- File: `AudioCaptureModule.java`
- Action: Add `processMFCC(ReadableArray samples, Promise promise)` method
- Details: Convert JS array to float[], call MFCCProcessor, return 2D array to JS

**Step 3:** Implement iOS MFCC processor
- File: `ios/VoiceGame/AudioCaptureModule.swift`
- Action: Add MFCC processing using Accelerate framework's vDSP for FFT
- Details: Same pipeline. Use `vDSP_fft_zrip` for FFT. Mel filterbank and DCT in Swift.

**Step 4:** Create JS bridge
- File: `src/services/MFCCProcessor.ts`
- Action: Wrap native MFCC call
- Details: Accept Float32Array from AudioCapture, call native processMFCC, return structured tensor

**Step 5:** Validate output
- Action: Capture a known audio clip, extract MFCC, compare shape and value ranges to expected output. Ensure [~98 frames × 13 coefficients] shape.

### 7. Risk Assessment

| Risk | Severity | Mitigation |
|------|----------|-----------|
| MFCC parameters don't match model training | High | Document exact parameters; verify against model training script; test with known audio |
| FFT implementation bugs | Med | Use platform APIs (Accelerate on iOS) where possible; validate against reference implementations |
| Processing too slow on low-end devices | Med | Profile on target devices; MFCC on 1s audio should be <50ms even on budget phones |
| Numerical precision differences between platforms | Med | Test that same audio produces similar MFCCs on both platforms |

### 8. Testing Strategy
- **Unit test:** 1-second silence → MFCC output has correct shape [frames × 13]
- **Unit test:** 1-second tone (e.g., 440Hz) → MFCC output has expected energy distribution
- **Integration test:** Capture real speech → extract MFCC → correct shape and non-zero values
- **Performance test:** MFCC extraction completes in <100ms
- **Cross-platform test:** Same audio input → similar MFCC output on Android and iOS
- **Edge case:** Empty/zero audio → valid MFCC (all near-zero) without crash
- **Edge case:** Very loud audio → valid MFCC without overflow

### 9. Verification Criteria
- [ ] MFCC output shape matches model input requirements
- [ ] Processing completes in <100ms on target devices
- [ ] Works on Android
- [ ] Works on iOS
- [ ] Known audio produces expected MFCC patterns
- [ ] No numerical overflow or NaN values
- [ ] TypeScript types correct
