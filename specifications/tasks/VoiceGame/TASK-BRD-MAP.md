# Task → PRD Requirement Mapping — VoiceGame

## Traceability Matrix

| Task | PRD Requirements Covered | TRD Design Constraints |
|------|-------------------------|----------------------|
| Task-001 | — (infrastructure) | DC-4 (min device specs via SDK versions) |
| Task-002 | US-1 (open app quickly) | — |
| Task-003 | MVP-2 (limited vocabulary) | DC-3 (closed vocabulary) |
| Task-004 | MVP-3 (basic game loop) | — |
| Task-005 | MVP-5 (score tracking) | DC-5 (corruption detection) |
| Task-006 | MVP-6 (mic permission handling) | DC-7 (permission denial handling) |
| Task-007 | MVP-1 (speech recognition - capture) | DC-2 (silence/noise detection) |
| Task-008 | MVP-1 (speech recognition - preprocessing) | — |
| Task-009 | MVP-1 (speech recognition - inference) | DC-1 (confidence threshold), DC-3 (closed vocabulary) |
| Task-010 | MVP-1 (speech recognition - orchestration), MVP-4 (real-time feedback trigger) | DC-1, DC-2, DC-3 |
| Task-011 | US-2 (see prompt), US-3 (speak word), US-4 (get feedback), MVP-4 (real-time feedback) | DC-1, DC-2 |
| Task-012 | US-1 (open and start quickly) | — |
| Task-013 | US-5 (see score) | DC-5 |
| Task-014 | — (settings) | — |
| Task-015 | First-time journey (PRD §4) | DC-6 (skippable, shown once) |
| Task-016 | US-6 (play without internet), all US, all MVP | All DCs validated |

## Coverage Check

### PRD Requirements

| PRD Requirement | Covered By Tasks | Status |
|----------------|-----------------|--------|
| US-1: Open app and start quickly | Task-002, Task-012 | Covered |
| US-2: See word prompt | Task-011 | Covered |
| US-3: Speak a word | Task-007, Task-010, Task-011 | Covered |
| US-4: Get immediate feedback | Task-010, Task-011 | Covered |
| US-5: See score | Task-005, Task-013 | Covered |
| US-6: Play without internet | Task-016 (validated) | Covered |
| MVP-1: On-device speech recognition | Task-007, Task-008, Task-009, Task-010 | Covered |
| MVP-2: Limited game vocabulary | Task-003 | Covered |
| MVP-3: Basic game loop | Task-004, Task-011, Task-016 | Covered |
| MVP-4: Real-time feedback | Task-010, Task-011 | Covered |
| MVP-5: Score tracking | Task-005, Task-013 | Covered |
| MVP-6: Mic permission handling | Task-006 | Covered |
| First-time tutorial | Task-015 | Covered |

### Design Constraints

| Design Constraint | Covered By Tasks | Status |
|------------------|-----------------|--------|
| DC-1: Confidence threshold | Task-009, Task-010, Task-011 | Covered |
| DC-2: Silence/noise detection + timeout | Task-007, Task-010, Task-011 | Covered |
| DC-3: Closed vocabulary classifier | Task-003, Task-009 | Covered |
| DC-4: Minimum device specs | Task-001 | Covered |
| DC-5: Corruption detection + graceful reset | Task-005 | Covered |
| DC-6: Skippable tutorial, shown once | Task-015 | Covered |
| DC-7: Mic permission denial handling | Task-006 | Covered |

## Uncovered Requirements

None — all PRD requirements and TRD design constraints are covered by at least one task.
