# Technical Requirements Document — VoiceGame

## 1. Technical Summary
An on-device mobile application that uses a lightweight ML model to recognize single spoken English words from a limited vocabulary in near real-time. The app runs entirely offline with no network dependencies at runtime. Audio is captured from the device microphone, processed locally, and matched against a trained vocabulary. Game state (scores, settings) is persisted in local storage.

## 2. Technology Stack
| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Frontend / UI | Cross-platform (React Native or Flutter) OR native (Swift/Kotlin) | TBD based on target platform decision; cross-platform reduces effort for multi-platform |
| ML Inference | TensorFlow Lite, ONNX Runtime, or platform-native speech APIs (offline mode) | Must run on-device with small footprint and low latency |
| Audio Processing | Platform-native audio APIs (AudioRecord on Android, AVAudioEngine on iOS) | Direct microphone access with low-latency audio capture |
| Local Storage | SQLite or platform key-value store (SharedPreferences / UserDefaults) | Lightweight, no server needed, sufficient for scores and settings |
| CI/CD | Fastlane + GitHub Actions (or similar) | Standard mobile CI/CD for build automation and app store submission |

## 3. Data Requirements
- **Data entities:**
  - Vocabulary: word list with metadata (category, difficulty, phonetic hints)
  - Player scores: per-session scores, high scores, cumulative stats
  - Settings: sound on/off, tutorial seen flag, preferences
  - ML model: trained model binary bundled with app
- **Storage requirements:** All data stored locally on-device. Vocabulary and model bundled in app package. Scores and settings in local DB/key-value store.
- **Data volumes:** Small — vocabulary of hundreds of words; score history for one player; single ML model file.
- **Growth projections:** Vocabulary may grow to thousands of words in future releases (requires model retraining and app update).
- **Retention/archival:** No archival needed. Scores persist until app is uninstalled. No cloud backup for MVP.

## 4. Database Strategy
- **Database type:** Local on-device storage
  - SQLite for structured data (scores, game history) if needed
  - Platform key-value store for simple settings
- **Schema approach:** Simple schema, versioned with app updates. Migration handled during app upgrade via schema version checks.
- **Backup/recovery:** No backup for MVP. Data loss on uninstall is acceptable. Future: optional cloud sync.
- **Data migration:** N/A — greenfield, no existing data to migrate.

## 5. Infrastructure & Hosting
- **Hosting:** No server infrastructure required. App is fully self-contained.
- **Distribution:** App store distribution only (Google Play Store, Apple App Store)
- **Environments:**
  - Development: local dev machines + emulators/simulators
  - Testing: physical test devices (various models/OS versions)
  - Production: app store releases
- **Networking:** None at runtime. Network only used for app store download/updates.

## 6. DevOps & CI/CD
- **Deployment pipeline:** Code push → CI build → automated tests → build artifacts → app store submission
- **Deployment frequency:** On-demand releases; more frequent during beta, less frequent post-launch
- **Monitoring:** Crash reporting (e.g., Firebase Crashlytics or similar — optional, requires minimal network)
- **Logging:** Local debug logging during development. No production logging to external services for MVP.

## 7. Integration Points
| System/Service | Direction | Protocol | Notes |
|---------------|-----------|----------|-------|
| Device Microphone | Inbound | Platform audio API | Primary input — captures spoken word |
| ML Inference Engine | Internal | In-process function call | Runs model on captured audio features |
| Local Storage | Bidirectional | SQLite / Key-value API | Read/write scores, settings, vocabulary |
| App Store | Outbound (build time only) | Store submission API | Distribution channel, not runtime |

## 8. Third-Party Services
| Service | Purpose | Vendor | Cost Model | Criticality |
|---------|---------|--------|-----------|-------------|
| ML framework (TFLite/ONNX) | On-device inference | Google / ONNX community | Free / open source | Critical — core functionality |
| Crash reporting (optional) | Post-launch stability monitoring | Firebase / Sentry | Free tier | Nice to have — not required for MVP |

No runtime third-party services required (on-device constraint).

## 9. Security Architecture
- **Authentication:** None — no user accounts for MVP. Single local player.
- **Authorization:** N/A — single role, all features available.
- **Data encryption:** Not required for MVP — no sensitive data stored. Scores and settings are non-sensitive.
- **Compliance frameworks:** None required for a simple game.
- **Input validation:** Audio input validated by ML model confidence threshold. Silence/noise detection to reject non-speech input. No text input to validate.
- **Microphone permission:** Must be explicitly requested from user via platform permission APIs.

## 10. Scalability Plan
- **Expected load at launch:** N/A — fully on-device, no server load.
- **Growth vector:** Vocabulary size and model complexity. Larger vocabularies require larger/more complex models.
- **Scaling strategy:** Model optimization (quantization, pruning) to keep footprint small as vocabulary grows. Consider model variants (light/full) for different device capabilities.
- **Performance targets:** Recognition latency <500ms; app cold start <3 seconds; model load time <1 second.

## 11. Technical Constraints
| Constraint | Source | Impact |
|-----------|--------|--------|
| On-device only — no runtime network calls | Product requirement | Eliminates cloud speech APIs; must use on-device ML model |
| Small model footprint | Product requirement | Model must be <10-50MB; limits model complexity and vocabulary size |
| Near real-time response (<500ms) | Product requirement | Constrains model architecture; may need quantized/optimized model |
| Microphone access required | Technical necessity | App is non-functional without mic permission |
| Single word recognition only | Product requirement | Simplifies model architecture but limits to isolated word classification |

## 12. Non-Functional Requirements
- **Performance:** Word recognition <500ms end-to-end; app launch <3s; no frame drops during game loop
- **Security:** Microphone permission handled properly; no data leaves device
- **Scalability:** Vocabulary expandable via app updates; model architecture should support retraining for larger sets
- **Availability:** 100% — fully offline, no external dependencies at runtime
- **Accessibility:** Large text and buttons; visual feedback (not audio-only); screen reader support for menus

## 13. Edge Case Decisions

| # | Category | Question | Decision | Rationale |
|---|----------|----------|----------|-----------|
| 1 | Failure Modes | What if the model fails to recognize a word (low confidence)? | Show "didn't catch that, try again" — don't penalize the player. Set a confidence threshold below which results are rejected. | Avoids frustrating false negatives; encourages retry |
| 2 | Empty/Null States | What if the user doesn't speak (silence) or mic captures only noise? | Detect silence/noise via audio level threshold. After 3-5 second timeout, prompt user to try again. | Prevents indefinite waiting; keeps game loop moving |
| 3 | Boundary Conditions | What if the user speaks a word NOT in the game vocabulary? | Out-of-vocabulary words get low confidence → treated as unrecognized. | Model only trained on game vocabulary; graceful fallback |
| 4 | Performance | What if the model is too slow on older/low-end devices? | Define minimum supported device specs. Consider lighter model variant for low-end devices. | Prevents poor UX on underpowered hardware |
| 5 | Data Integrity | What if local score/progress data gets corrupted? | Reset to defaults if corrupted. Simple validation on read. | Scores are non-critical; recovery > crash |
| 6 | Onboarding / First-Time UX | First-time user experience? | Brief tutorial overlay: (1) how to start, (2) speak clearly, (3) scoring. Skippable. | Reduces confusion without blocking eager players |
| 7 | Security | What if microphone permission is denied? | Show clear explanation + deep-link to settings. Block gameplay with friendly message. | Game cannot function without mic; must be transparent |

## 14. Design Constraints
(Extracted from edge case decisions)

1. **DC-1:** A confidence threshold must be implemented for word recognition — results below threshold are rejected, not scored.
2. **DC-2:** Audio level monitoring must be implemented to detect silence/noise and trigger timeouts.
3. **DC-3:** The ML model must be a closed-vocabulary classifier — only outputs words in the game vocabulary, not arbitrary text.
4. **DC-4:** Minimum supported device specifications must be defined and enforced.
5. **DC-5:** Local data storage must include basic corruption detection with graceful reset to defaults.
6. **DC-6:** First-time user tutorial must be skippable and shown only once.
7. **DC-7:** Microphone permission denial must result in a non-crashing, informative state with a path to resolution.

These constraints MUST be respected by /design_RLZN and enforced during /implement_RLZN.

## 15. Technical Dependencies
| Dependency | Status | Type | Impact if Not Ready |
|-----------|--------|------|-------------------|
| On-device ML model (trained on game vocabulary) | Not started | Internal | Blocks core game functionality |
| Curated word vocabulary list | Not started | Internal | Blocks model training and game content |
| Target platform decision (iOS/Android/both) | Not decided | Decision | Blocks framework and tooling selection |
| ML framework selection (TFLite/ONNX/native) | Not decided | Decision | Blocks model training pipeline and integration code |

## 16. Technical Risks
| Risk | Probability | Impact | Mitigation |
|------|------------|--------|-----------|
| Recognition accuracy too low for fun gameplay | Medium | High | Iterative model training; start with small vocabulary; extensive testing |
| Model too large for acceptable app size | Medium | Medium | Use quantization, pruning; limit vocabulary; benchmark model variants |
| Latency too high on target devices | Low | High | Profile early on target hardware; optimize model architecture; set minimum device specs |
| Audio capture quality varies across devices | Medium | Medium | Test on multiple devices; add audio preprocessing (noise reduction, normalization) |
| Platform audio API differences (iOS vs Android) | Medium | Low | Use cross-platform abstraction or plan platform-specific implementations |

## 17. Open Technical Questions
- What specific ML model architecture is best suited for isolated word recognition with small footprint? (e.g., keyword spotting models, small CNNs, attention-based models)
- What is the target vocabulary size for MVP, and how does it affect model size?
- Which mobile platforms are targeted for MVP (iOS, Android, or both)?
- Which ML framework will be used (TensorFlow Lite, ONNX Runtime, Core ML, or platform-native)?
- What audio preprocessing pipeline is needed (sample rate, feature extraction — MFCCs, spectrograms)?
- What are the minimum supported device specifications?
