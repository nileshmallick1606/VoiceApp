# Task-003 — Game Vocabulary System

## Status: Not Started
## Depends On: Task-001
## Blocked By: Task-001

### 1. Objective
Create the bundled vocabulary system — a JSON word list and a vocabulary manager service that provides random word selection for game rounds. Before this task, no vocabulary exists. After this task, the app has a curated 50-100 word vocabulary bundled as a JSON asset, with a service that selects N random non-repeating words for a round.

### 2. Design Constraints
- **DC-3:** The ML model is a closed-vocabulary classifier — the vocabulary JSON must exactly match the words the model is trained on.
- Vocabulary size: 50-100 words for MVP.
- Vocabulary bundled with the app (no network fetch).
- Words must be common, everyday English words suitable for speech recognition.
- Game rounds use 10 words (WORDS_PER_ROUND from config).
- No duplicate words within a single round.

### 3. Detailed Design

**File: `src/assets/vocabulary.json`**
- JSON array of word objects
- Structure: `{ "words": [{ "id": number, "word": string, "category": string, "difficulty": "easy" | "medium" | "hard" }] }`
- 50-100 curated words from common English (aligned with speech commands dataset where possible, extended with common nouns/verbs)
- Categories: actions, objects, animals, numbers, directions, colors, etc.

**File: `src/services/VocabularyManager.ts`**
- Class or module with methods:
  - `getRandomWords(count: number): Word[]` — returns N random non-repeating words from the vocabulary
  - `getAllWords(): Word[]` — returns full vocabulary
  - `getWordsByCategory(category: string): Word[]` — filter by category (for future use)
  - `getWordById(id: number): Word | undefined` — lookup
- Uses Fisher-Yates shuffle for unbiased random selection
- Loads vocabulary from bundled JSON on first access (lazy singleton)

**File: `src/types/index.ts`** (update)
- Add/update `Word` type: `{ id: number; word: string; category: string; difficulty: 'easy' | 'medium' | 'hard' }`

### 4. File Manifest & Impact Analysis

| Action | File Path | What Changes | Risk Level |
|--------|-----------|-------------|------------|
| CREATE | src/assets/vocabulary.json | Curated word list (50-100 words) | Low |
| CREATE | src/services/VocabularyManager.ts | Vocabulary manager service | Low |
| MODIFY | src/types/index.ts | Add/update Word type | Low |

### 5. Dependency & Reference Check

#### Assets
- [ ] vocabulary.json is valid JSON and parseable
- [ ] Word list aligns with planned ML model vocabulary
- [ ] JSON bundled correctly in both Android and iOS builds

### 6. Implementation Plan

**Step 1:** Define Word type
- File: `src/types/index.ts`
- Action: Add `Word` interface with id, word, category, difficulty fields

**Step 2:** Create vocabulary JSON
- File: `src/assets/vocabulary.json`
- Action: Curate 50-100 common English words organized by category
- Details: Include words from Google speech commands dataset (yes, no, up, down, left, right, go, stop, on, off) plus common nouns (cat, dog, house, tree, car, etc.), colors (red, blue, green), numbers (one, two, three), actions (run, jump, sit, eat)

**Step 3:** Create VocabularyManager service
- File: `src/services/VocabularyManager.ts`
- Action: Implement lazy-loading singleton that reads vocabulary.json
- Details: `getRandomWords()` uses Fisher-Yates shuffle on a copy, returns first N elements. Ensure no duplicates per call.

**Step 4:** Test vocabulary loading
- Action: Import VocabularyManager in App.tsx temporarily, log word count and a random selection

### 7. Risk Assessment

| Risk | Severity | Mitigation |
|------|----------|-----------|
| Vocabulary doesn't match ML model's trained words | High | Document that vocabulary.json MUST be updated when model is trained; add a validation step in Task-009 |
| JSON file not bundled in production build | Low | Verify with `require()` or asset bundling in Metro config |

### 8. Testing Strategy
- **Unit test:** `getRandomWords(10)` returns exactly 10 words
- **Unit test:** `getRandomWords(10)` returns no duplicates
- **Unit test:** `getRandomWords(10)` called twice returns different orders (probabilistic)
- **Unit test:** `getAllWords()` returns 50-100 words
- **Unit test:** `getWordsByCategory('colors')` returns only color words
- **Unit test:** `getWordById(1)` returns correct word
- **Edge case:** `getRandomWords(0)` returns empty array
- **Edge case:** `getRandomWords(count > vocabulary.length)` handled gracefully

### 9. Verification Criteria
- [ ] vocabulary.json contains 50-100 valid word entries
- [ ] All words are common English words suitable for speech recognition
- [ ] VocabularyManager loads vocabulary without errors
- [ ] Random selection returns correct count with no duplicates
- [ ] TypeScript compiles with no errors
- [ ] JSON loads correctly on both platforms
