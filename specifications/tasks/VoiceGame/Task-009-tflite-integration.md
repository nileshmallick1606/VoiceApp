# Task-009 — TFLite Model Integration

## Status: Not Started
## Depends On: Task-008
## Blocked By: Task-008

### 1. Objective
Integrate a TensorFlow Lite speech commands model into the app — bundle the .tflite model file, load it on startup, run inference on MFCC tensors, and return word probabilities with confidence scores. Before this task, MFCC features are extracted but not classified. After this task, the app can identify which word was spoken from the game vocabulary.

### 2. Design Constraints
- **DC-1:** A confidence threshold must be implemented — results below threshold are rejected, not scored. Threshold defined in config.ts.
- **DC-3:** The ML model must be a closed-vocabulary classifier — only outputs words in the game vocabulary, not arbitrary text.
- **DC-4:** Minimum supported device specs — model must load and infer within performance targets on min-spec devices.
- Model footprint: <10MB (ideally <5MB).
- Inference latency: <200ms per prediction (within the 500ms total budget).
- Model must be bundled with the app as an asset.

### 3. Detailed Design

**File: `src/assets/speech_commands_model.tflite`**
- Pre-trained or custom-trained TFLite model for speech commands
- Input: MFCC tensor (shape matching Task-008 output)
- Output: probability distribution over vocabulary words
- Bundled as an Android asset and iOS resource

**File: `src/assets/model_labels.json`**
- JSON array mapping model output indices to word strings
- Must exactly match vocabulary.json words (DC-3)
- Example: `["yes", "no", "up", "down", "left", "right", ...]`

**File: `android/app/src/main/java/com/voicegame/ml/TFLiteModule.java`**
- Native Android module for TFLite inference
- Methods:
  - `loadModel(): Promise<boolean>` — loads .tflite from assets, returns success
  - `runInference(float[][] mfccFeatures): Promise<{ word: string, confidence: float, allProbabilities: float[] }>` — runs inference, returns top prediction + confidence
- Uses `org.tensorflow:tensorflow-lite` Android dependency
- Loads model into Interpreter on init, reuses for all inferences

**File: `android/app/src/main/java/com/voicegame/ml/TFLitePackage.java`**
- React Native package registration

**File: `ios/VoiceGame/TFLiteModule.swift`**
- Native iOS module for TFLite inference
- Same methods as Android
- Uses TensorFlowLiteSwift pod

**File: `ios/VoiceGame/TFLiteModule.m`**
- ObjC bridge for Swift module

**File: `src/services/ModelInference.ts`**
- TypeScript wrapper for TFLite native module
- Methods:
  - `loadModel(): Promise<boolean>`
  - `predict(mfccFeatures: number[][]): Promise<PredictionResult>`
  - `isModelLoaded(): boolean`
- Type: `PredictionResult = { word: string; confidence: number; isAboveThreshold: boolean }`
- Applies CONFIDENCE_THRESHOLD from config to set `isAboveThreshold`

### 4. File Manifest & Impact Analysis

| Action | File Path | What Changes | Risk Level |
|--------|-----------|-------------|------------|
| CREATE | src/assets/speech_commands_model.tflite | Bundled ML model | High |
| CREATE | src/assets/model_labels.json | Model output labels | Med |
| CREATE | android/app/src/main/java/com/voicegame/ml/TFLiteModule.java | Android TFLite inference | High |
| CREATE | android/app/src/main/java/com/voicegame/ml/TFLitePackage.java | RN package registration | Low |
| CREATE | ios/VoiceGame/TFLiteModule.swift | iOS TFLite inference | High |
| CREATE | ios/VoiceGame/TFLiteModule.m | ObjC bridge | Low |
| CREATE | src/services/ModelInference.ts | JS bridge for inference | Med |
| MODIFY | android/app/build.gradle | Add TFLite dependency + asset config | Med |
| MODIFY | ios/Podfile | Add TensorFlowLiteSwift pod | Med |

### 5. Dependency & Reference Check

#### Android
- [ ] `org.tensorflow:tensorflow-lite` added to build.gradle
- [ ] .tflite file placed in `android/app/src/main/assets/` or configured for bundling
- [ ] TFLitePackage registered in MainApplication
- [ ] `aaptOptions { noCompress "tflite" }` in build.gradle to prevent compression

#### iOS
- [ ] `TensorFlowLiteSwift` pod added to Podfile
- [ ] .tflite file added to Xcode project as a resource
- [ ] `pod install` run after adding dependency

#### Vocabulary Alignment (DC-3)
- [ ] model_labels.json words match vocabulary.json words exactly
- [ ] Model output indices align with labels

### 6. Implementation Plan

**Step 1:** Obtain/prepare TFLite model
- Action: Download a pre-trained speech commands model (Google's speech commands v2) or prepare a custom-trained model
- Details: If pre-trained model vocabulary doesn't cover all 50-100 words, document which words are covered and plan custom training as a follow-up. Start with whatever the pre-trained model supports.

**Step 2:** Create model labels file
- File: `src/assets/model_labels.json`
- Action: Create JSON array matching model's output indices to word strings

**Step 3:** Add Android dependencies
- File: `android/app/build.gradle`
- Action: Add `implementation 'org.tensorflow:tensorflow-lite:2.14.0'` and `aaptOptions { noCompress "tflite" }`

**Step 4:** Create Android TFLite module
- File: `android/app/src/main/java/com/voicegame/ml/TFLiteModule.java`
- Action: Load model from assets into Interpreter. `runInference` takes MFCC array, runs interpreter, reads output tensor, finds argmax and confidence.
- File: `TFLitePackage.java` — register module
- File: `MainApplication.java` — add package

**Step 5:** Add iOS dependencies
- File: `ios/Podfile` — add `pod 'TensorFlowLiteSwift'`
- Action: Run `pod install`

**Step 6:** Create iOS TFLite module
- File: `ios/VoiceGame/TFLiteModule.swift`
- Action: Load model using TFLite Interpreter. Same inference logic as Android.
- File: `ios/VoiceGame/TFLiteModule.m` — ObjC bridge

**Step 7:** Create JS bridge
- File: `src/services/ModelInference.ts`
- Action: Wrap native module, add confidence threshold check from config

**Step 8:** Validate inference
- Action: Load model, pass a known MFCC tensor, verify output word and confidence make sense

### 7. Risk Assessment

| Risk | Severity | Mitigation |
|------|----------|-----------|
| Pre-trained model doesn't cover all 50-100 vocabulary words | High | Start with supported words; plan custom training as follow-up |
| Model file too large (>10MB) | Med | Use quantized model; check size before bundling |
| Inference too slow on min-spec devices | Med | Profile on real devices; use quantized model; GPU delegate if needed |
| Model input shape mismatch with MFCC output | High | Verify exact input shape from model metadata; align MFCC params in Task-008 |
| TFLite native dependency conflicts | Med | Pin exact version; test build on clean environment |

### 8. Testing Strategy
- **Integration test:** loadModel() returns true
- **Integration test:** predict() with real MFCC from a spoken word → returns a word with confidence > 0
- **Integration test:** predict() with silence MFCC → low confidence (below threshold)
- **Performance test:** Inference completes in <200ms
- **Unit test:** Confidence threshold applied correctly (above → isAboveThreshold=true, below → false)
- **Unit test:** model_labels.json aligns with vocabulary.json
- **Platform test:** Works on Android
- **Platform test:** Works on iOS
- **Edge case:** predict() before loadModel() → graceful error
- **Edge case:** Malformed MFCC input → graceful error, not crash

### 9. Verification Criteria
- [ ] Model loads successfully on both platforms
- [ ] Inference returns valid word predictions
- [ ] Confidence threshold correctly applied (DC-1)
- [ ] Model output limited to vocabulary words (DC-3)
- [ ] Inference latency <200ms
- [ ] Model file size <10MB
- [ ] model_labels.json matches vocabulary.json
- [ ] No crashes on edge case inputs
