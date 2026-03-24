# Task-014 — Settings Screen UI

## Status: Not Started
## Depends On: Task-005
## Blocked By: Task-005

### 1. Objective
Build the Settings screen UI with sound toggle, tutorial replay option, and about section. Before this task, SettingsScreen is a placeholder. After this task, settings are fully functional and persisted via MMKV.

### 2. Design Constraints
- Settings persisted via StorageService (MMKV).
- Minimal UI — only essential settings for MVP.
- Back navigation to Home.

### 3. Detailed Design

**File: `src/screens/SettingsScreen.tsx`**
- Layout:
  - "Settings" header
  - Sound toggle: switch for sound on/off
  - "Replay Tutorial" button: resets tutorialSeen flag and navigates to game
  - About section: app version, brief description
  - "Back" button → navigate('home')
- Reads/writes settings via StorageService

### 4. File Manifest & Impact Analysis

| Action | File Path | What Changes | Risk Level |
|--------|-----------|-------------|------------|
| MODIFY | src/screens/SettingsScreen.tsx | Full settings UI implementation | Low |

### 5. Dependency & Reference Check

- [ ] StorageService from Task-005
- [ ] useNavigation() from Task-002

### 6. Implementation Plan

**Step 1:** Build SettingsScreen layout
- File: `src/screens/SettingsScreen.tsx`
- Action: Replace placeholder with settings UI
- Details: Load settings from StorageService on mount. Toggle updates StorageService immediately (synchronous MMKV). Replay Tutorial calls StorageService.updateSettings({ tutorialSeen: false }).

### 7. Risk Assessment

| Risk | Severity | Mitigation |
|------|----------|-----------|
| No significant risks | — | Simple UI screen |

### 8. Testing Strategy
- **Manual test:** Sound toggle switches and persists across app restart
- **Manual test:** Replay Tutorial resets flag, tutorial shows on next game start
- **Manual test:** Back navigates to home
- **Manual test:** About section shows app info

### 9. Verification Criteria
- [ ] Sound toggle works and persists
- [ ] Replay Tutorial resets tutorialSeen flag
- [ ] Back navigation works
- [ ] Settings load correctly on screen open
- [ ] Works on both platforms
