# Task-001 — Project Scaffolding

## Status: Not Started
## Depends On: None
## Blocked By: None

### 1. Objective
Initialize the bare React Native project with TypeScript, establish the folder structure, and install core dependencies (MMKV, TFLite bridge package stubs). Before this task, no code exists. After this task, a buildable React Native app runs on both iOS and Android simulators with the project structure in place.

### 2. Design Constraints
- **DC-4:** Minimum supported device specifications must be defined — set Android minSdkVersion to 24 (Android 7.0), iOS deployment target to 14.0.
- On-device only — no runtime network calls. No analytics or crash reporting SDKs in MVP.
- Small model footprint — project config must support bundling assets (.tflite model files, JSON vocabulary).
- React Native bare CLI (no Expo).
- TypeScript for all JS/TS code.

### 3. Detailed Design

**File: `package.json`**
- Project name: `VoiceGame`
- Dependencies: `react`, `react-native`, `react-native-mmkv`
- DevDependencies: `typescript`, `@types/react`, `@types/react-native`, `eslint`, `prettier`

**File: `tsconfig.json`**
- Strict mode enabled
- Path aliases: `@screens/*`, `@components/*`, `@services/*`, `@hooks/*`, `@types/*`, `@assets/*`

**File: `src/` folder structure**
```
src/
├── screens/          # HomeScreen, GameScreen, ResultsScreen, SettingsScreen
├── components/       # Reusable UI components
├── services/         # Audio, ML inference, vocabulary, storage
├── hooks/            # Custom React hooks
├── context/          # Game state context + reducer
├── types/            # TypeScript type definitions
├── assets/           # Vocabulary JSON, TFLite model (added later)
└── constants/        # App-wide constants (thresholds, config)
```

**File: `src/constants/config.ts`**
- `CONFIDENCE_THRESHOLD`: number (e.g., 0.7) — DC-1
- `SILENCE_TIMEOUT_MS`: number (e.g., 4000) — DC-2
- `AUDIO_SAMPLE_RATE`: 16000
- `AUDIO_CLIP_DURATION_MS`: 1000
- `WORDS_PER_ROUND`: 10
- `MIN_AUDIO_LEVEL`: number — DC-2

**File: `src/types/index.ts`**
- Core type definitions: `Word`, `GameState`, `GameAction`, `Settings`, `ScoreRecord`

**File: `App.tsx`**
- Root component, placeholder text "VoiceGame" to verify build

### 4. File Manifest & Impact Analysis

| Action | File Path | What Changes | Risk Level |
|--------|-----------|-------------|------------|
| CREATE | package.json | Project dependencies | Low |
| CREATE | tsconfig.json | TypeScript config with path aliases | Low |
| CREATE | babel.config.js | Babel config with module resolver for aliases | Low |
| CREATE | src/constants/config.ts | App configuration constants | Low |
| CREATE | src/types/index.ts | Core TypeScript types | Low |
| CREATE | App.tsx | Root component placeholder | Low |
| MODIFY | android/app/build.gradle | Set minSdkVersion=24 | Low |
| MODIFY | ios/Podfile | Set deployment target to 14.0 | Low |

### 5. Dependency & Reference Check

#### React Native Project
- [ ] `npx react-native init VoiceGame --template react-native-template-typescript` executed
- [ ] `react-native-mmkv` installed and linked
- [ ] Path aliases configured in tsconfig.json AND babel.config.js
- [ ] Android minSdkVersion set to 24
- [ ] iOS deployment target set to 14.0
- [ ] Project builds on both Android and iOS simulators

### 6. Implementation Plan

**Step 1:** Initialize React Native project
- Action: Run `npx react-native init VoiceGame --template react-native-template-typescript`
- Details: Creates the bare React Native project with TypeScript template

**Step 2:** Set up folder structure
- Action: Create `src/` directory tree (screens, components, services, hooks, context, types, assets, constants)
- Details: Create empty directories for the established architecture

**Step 3:** Configure TypeScript path aliases
- File: `tsconfig.json`
- Action: Add `paths` configuration for `@screens/*`, `@components/*`, `@services/*`, `@hooks/*`, `@types/*`, `@assets/*`, `@constants/*`
- File: `babel.config.js`
- Action: Add `babel-plugin-module-resolver` with matching aliases

**Step 4:** Install core dependencies
- Action: `npm install react-native-mmkv`
- Action: `npm install -D babel-plugin-module-resolver`

**Step 5:** Create config constants
- File: `src/constants/config.ts`
- Action: Define all app-wide constants (thresholds, audio config, game config)

**Step 6:** Create core types
- File: `src/types/index.ts`
- Action: Define TypeScript interfaces for Word, GameState, GameAction, Settings, ScoreRecord

**Step 7:** Set platform minimums
- File: `android/app/build.gradle` — set `minSdkVersion` to 24
- File: `ios/Podfile` — set platform to `:ios, '14.0'`

**Step 8:** Verify build
- Action: Run `npx react-native run-android` and `npx react-native run-ios`
- Details: Confirm the app builds and displays the placeholder screen

### 7. Risk Assessment

| Risk | Severity | Mitigation |
|------|----------|-----------|
| React Native CLI setup issues on dev machine | Med | Follow official docs; ensure Node, JDK, Android Studio, Xcode are set up |
| MMKV native linking issues | Low | MMKV auto-links in RN 0.60+; run pod install for iOS |
| Path alias misconfiguration | Low | Test imports early; ensure both tsconfig and babel are aligned |

### 8. Testing Strategy
- **Build test:** Project compiles and runs on Android emulator
- **Build test:** Project compiles and runs on iOS simulator
- **Import test:** Path aliases resolve correctly (create a test import from constants)
- **MMKV test:** MMKV initializes without crash (simple set/get in App.tsx)
- **Type check:** `npx tsc --noEmit` passes with no errors

### 9. Verification Criteria
- [ ] Build passes on Android
- [ ] Build passes on iOS
- [ ] TypeScript compiles with no errors
- [ ] Path aliases work in imports
- [ ] MMKV initializes successfully
- [ ] Folder structure matches design
- [ ] minSdkVersion = 24, iOS target = 14.0
