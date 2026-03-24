# Task Dependencies — VoiceGame

## Dependency Graph (ASCII)

```
Task-001 (Project scaffolding)
  │
  ├──→ Task-002 (Navigation + screen shells)
  │      │
  │      ├──→ Task-004 (Game state machine)
  │      │      │
  │      │      ├──→ Task-011 (Game screen UI) ◄── Task-010
  │      │      │      │
  │      │      │      └──→ Task-015 (Tutorial overlay) ◄── Task-005
  │      │      │
  │      │      └──→ Task-013 (Results screen) ◄── Task-005
  │      │
  │      ├──→ Task-006 (Mic permissions)
  │      │      │
  │      │      └──→ Task-007 (Audio capture)
  │      │             │
  │      │             └──→ Task-008 (MFCC extraction)
  │      │                    │
  │      │                    └──→ Task-009 (TFLite integration)
  │      │                           │
  │      │                           └──→ Task-010 (Speech recognition service) ◄── Task-007, Task-008
  │      │
  │      └──→ Task-012 (Home screen) ◄── Task-005
  │
  ├──→ Task-003 (Vocabulary system)
  │
  ├──→ Task-005 (MMKV persistence)
  │      │
  │      └──→ Task-014 (Settings screen)
  │
  └─────────────────────────────────────────────┐
                                                │
                                      Task-016 (E2E integration)
                                  (depends on Task-011, Task-012, Task-013)
```

## Dependency Matrix

| Task | Depends On | Blocks | Can Parallel With |
|------|-----------|--------|-------------------|
| Task-001 | — | Task-002, Task-003, Task-005 | — |
| Task-002 | Task-001 | Task-004, Task-006, Task-012 | Task-003, Task-005 |
| Task-003 | Task-001 | — | Task-002, Task-005 |
| Task-004 | Task-002 | Task-011, Task-013 | Task-003, Task-005, Task-006 |
| Task-005 | Task-001 | Task-012, Task-013, Task-014, Task-015 | Task-002, Task-003 |
| Task-006 | Task-002 | Task-007 | Task-003, Task-004, Task-005 |
| Task-007 | Task-006 | Task-008, Task-010 | Task-003, Task-004, Task-005 |
| Task-008 | Task-007 | Task-009 | Task-003, Task-004, Task-005 |
| Task-009 | Task-008 | Task-010 | Task-003, Task-004, Task-005 |
| Task-010 | Task-007, Task-008, Task-009 | Task-011 | Task-003, Task-004, Task-005 |
| Task-011 | Task-004, Task-010 | Task-015, Task-016 | Task-012, Task-013, Task-014 |
| Task-012 | Task-002, Task-005 | Task-016 | Task-004, Task-006, Task-003 |
| Task-013 | Task-004, Task-005 | Task-016 | Task-006, Task-012, Task-014 |
| Task-014 | Task-005 | — | Task-002, Task-003, Task-004, Task-006 |
| Task-015 | Task-005, Task-011 | — | Task-012, Task-013, Task-014 |
| Task-016 | Task-011, Task-012, Task-013 | — | — |

## Critical Path

```
Task-001 → Task-002 → Task-006 → Task-007 → Task-008 → Task-009 → Task-010 → Task-011 → Task-016
```

This is 9 sequential tasks — the minimum time to complete all work assuming unlimited parallelization of non-critical tasks.
