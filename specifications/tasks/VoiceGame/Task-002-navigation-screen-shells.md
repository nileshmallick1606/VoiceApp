# Task-002 — Custom Navigation + Screen Shells

## Status: Not Started
## Depends On: Task-001
## Blocked By: Task-001

### 1. Objective
Implement a custom state-based screen switcher (no navigation library) and create placeholder shells for all 4 screens (Home, Game, Results, Settings). Before this task, only a placeholder App.tsx exists. After this task, all 4 screens render and the user can navigate between them via the state-based switcher.

### 2. Design Constraints
- No navigation library — use a simple `currentScreen` state variable with conditional rendering.
- 4 screens only: Home, Game, Results, Settings.
- Linear flow: Home → Game → Results, Settings accessible from Home.
- Minimal, clean UI — large text and visual elements (PRD UI/UX requirements).
- Single-hand operation friendly.

### 3. Detailed Design

**File: `src/navigation/Navigator.tsx`**
- Component that holds `currentScreen` state (enum: 'home' | 'game' | 'results' | 'settings')
- Renders the appropriate screen component based on state
- Passes `navigate` function to screens as prop (or via context)
- Type: `Screen = 'home' | 'game' | 'results' | 'settings'`

**File: `src/navigation/NavigationContext.tsx`**
- React context providing `navigate(screen: Screen)` function
- Custom hook `useNavigation()` for screens to consume

**File: `src/screens/HomeScreen.tsx`**
- Placeholder with "VoiceGame" title, "Start Game" button, "Settings" button, high score placeholder
- Calls `navigate('game')` on start, `navigate('settings')` on settings

**File: `src/screens/GameScreen.tsx`**
- Placeholder with "Game Screen" text
- "End Round" button → `navigate('results')`

**File: `src/screens/ResultsScreen.tsx`**
- Placeholder with "Results" text
- "Play Again" button → `navigate('game')`, "Home" button → `navigate('home')`

**File: `src/screens/SettingsScreen.tsx`**
- Placeholder with "Settings" text
- "Back" button → `navigate('home')`

**File: `App.tsx`**
- Updated to render `<Navigator />` as root

### 4. File Manifest & Impact Analysis

| Action | File Path | What Changes | Risk Level |
|--------|-----------|-------------|------------|
| CREATE | src/navigation/Navigator.tsx | Screen switcher component | Low |
| CREATE | src/navigation/NavigationContext.tsx | Navigation context + hook | Low |
| CREATE | src/screens/HomeScreen.tsx | Home screen placeholder | Low |
| CREATE | src/screens/GameScreen.tsx | Game screen placeholder | Low |
| CREATE | src/screens/ResultsScreen.tsx | Results screen placeholder | Low |
| CREATE | src/screens/SettingsScreen.tsx | Settings screen placeholder | Low |
| MODIFY | App.tsx | Render Navigator instead of placeholder | Low |

### 5. Dependency & Reference Check

#### React Native
- [ ] No external navigation library needed
- [ ] All screens import from established path aliases
- [ ] NavigationContext properly typed

### 6. Implementation Plan

**Step 1:** Create navigation types
- File: `src/types/index.ts`
- Action: Add `Screen` type to existing types file

**Step 2:** Create NavigationContext
- File: `src/navigation/NavigationContext.tsx`
- Action: Create context with `navigate` function and `currentScreen` value
- Details: `useNavigation()` hook returns `{ navigate, currentScreen }`

**Step 3:** Create Navigator component
- File: `src/navigation/Navigator.tsx`
- Action: State-based switcher using `useState<Screen>('home')`
- Details: Switch statement renders appropriate screen, wraps in NavigationContext.Provider

**Step 4:** Create 4 screen shells
- Files: `src/screens/HomeScreen.tsx`, `GameScreen.tsx`, `ResultsScreen.tsx`, `SettingsScreen.tsx`
- Action: Each screen has a title, navigation buttons, basic styling
- Details: Use `useNavigation()` hook for screen transitions

**Step 5:** Update App.tsx
- File: `App.tsx`
- Action: Replace placeholder with `<Navigator />`

**Step 6:** Verify all navigation flows
- Action: Test Home → Game → Results → Home loop, Home → Settings → Home

### 7. Risk Assessment

| Risk | Severity | Mitigation |
|------|----------|-----------|
| Screen transitions feel jarring without animation | Low | Acceptable for MVP; add transitions in v2 if needed |
| Back button on Android doesn't work | Low | Add BackHandler listener in Navigator to handle Android back |

### 8. Testing Strategy
- **Navigation test:** Home → Game works (tap Start Game)
- **Navigation test:** Game → Results works (tap End Round)
- **Navigation test:** Results → Game works (tap Play Again)
- **Navigation test:** Results → Home works (tap Home)
- **Navigation test:** Home → Settings works (tap Settings)
- **Navigation test:** Settings → Home works (tap Back)
- **Android back button:** Pressing back on Game/Results/Settings returns to previous logical screen

### 9. Verification Criteria
- [ ] All 4 screens render correctly
- [ ] All navigation flows work
- [ ] Android back button handled
- [ ] No navigation library in dependencies
- [ ] TypeScript compiles with no errors
- [ ] App doesn't crash on rapid navigation
