# Task-006 — Microphone Permission Handling

## Status: Not Started
## Depends On: Task-002
## Blocked By: Task-002

### 1. Objective
Implement microphone permission request, check, and denial handling with a user-friendly UI and deep-link to device settings. Before this task, the app has no mic access. After this task, the app properly requests mic permission, handles denial gracefully, and provides a path to resolution.

### 2. Design Constraints
- **DC-7:** Microphone permission denial must result in a non-crashing, informative state with a path to resolution.
- Game cannot function without microphone — block gameplay if denied.
- Must handle both "not yet asked", "denied", and "permanently denied" states.
- Deep-link to device settings for permanent denial.
- Platform-specific: Android uses `RECORD_AUDIO`, iOS uses `NSMicrophoneUsageDescription`.

### 3. Detailed Design

**File: `src/hooks/useMicPermission.ts`**
- Custom hook returning:
  - `status: 'granted' | 'denied' | 'blocked' | 'undetermined'`
  - `requestPermission(): Promise<boolean>` — requests permission, returns true if granted
  - `openSettings(): void` — opens device settings for the app
- Uses `PermissionsAndroid` on Android, `react-native` permission APIs
- On iOS: check `AVAudioSession` permission status

**File: `src/components/MicPermissionGate.tsx`**
- Wrapper component that checks mic permission before rendering children
- If undetermined: shows explanation + "Grant Access" button
- If denied/blocked: shows explanation + "Open Settings" button + why mic is needed
- If granted: renders children normally
- Friendly, non-technical language

**File: `android/app/src/main/AndroidManifest.xml`** (update)
- Add `<uses-permission android:name="android.permission.RECORD_AUDIO" />`

**File: `ios/VoiceGame/Info.plist`** (update)
- Add `NSMicrophoneUsageDescription` key with user-facing explanation

### 4. File Manifest & Impact Analysis

| Action | File Path | What Changes | Risk Level |
|--------|-----------|-------------|------------|
| CREATE | src/hooks/useMicPermission.ts | Permission hook | Med |
| CREATE | src/components/MicPermissionGate.tsx | Permission gate UI | Low |
| MODIFY | android/app/src/main/AndroidManifest.xml | Add RECORD_AUDIO permission | Low |
| MODIFY | ios/VoiceGame/Info.plist | Add microphone usage description | Low |

### 5. Dependency & Reference Check

- [ ] `react-native` PermissionsAndroid API available
- [ ] `Linking.openSettings()` works on both platforms
- [ ] AndroidManifest.xml has RECORD_AUDIO
- [ ] Info.plist has NSMicrophoneUsageDescription

### 6. Implementation Plan

**Step 1:** Add platform permissions
- File: `android/app/src/main/AndroidManifest.xml` — add RECORD_AUDIO
- File: `ios/VoiceGame/Info.plist` — add NSMicrophoneUsageDescription: "VoiceGame needs microphone access to hear your spoken words during gameplay."

**Step 2:** Create useMicPermission hook
- File: `src/hooks/useMicPermission.ts`
- Action: Implement permission check, request, and settings deep-link
- Details: On Android use `PermissionsAndroid.request()`. On iOS, use permission check APIs. Map platform results to unified status.

**Step 3:** Create MicPermissionGate component
- File: `src/components/MicPermissionGate.tsx`
- Action: Conditional rendering based on permission status
- Details: Friendly message explaining why mic is needed. "Grant Access" button for first request. "Open Settings" button for permanently denied. Show game content only when granted.

**Step 4:** Wire into GameScreen
- Action: Wrap GameScreen content in MicPermissionGate so permission is checked before gameplay starts

### 7. Risk Assessment

| Risk | Severity | Mitigation |
|------|----------|-----------|
| User permanently denies and can't figure out settings | Med | Clear instructions + direct deep-link to app settings |
| Permission state not refreshed after returning from settings | Med | Re-check permission on app focus (AppState listener) |

### 8. Testing Strategy
- **Manual test:** Fresh install → mic permission dialog appears on first game start
- **Manual test:** Deny permission → friendly denial screen shown with "Open Settings" button
- **Manual test:** "Open Settings" → device settings opens for the app
- **Manual test:** Grant permission in settings → return to app → game content visible
- **Manual test:** Grant permission → game screen renders normally
- **Edge case:** Revoke permission while app is running → next game attempt shows denial screen

### 9. Verification Criteria
- [ ] Permission requested on first game start
- [ ] Denial shows friendly message + settings link
- [ ] Settings deep-link works on Android
- [ ] Settings deep-link works on iOS
- [ ] Granted state allows game to proceed
- [ ] App never crashes due to permission state
- [ ] Re-check on app resume works
