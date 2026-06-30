# Implementation Plan: Port Breaker Tank Game

**Branch**: `001-port-breaker-tank-game` | **Date**: 2026-06-30 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-port-breaker-tank-game/spec.md`

## Summary

Build a browser-based 3D educational tank game where players learn TCP/UDP ports by shooting correct port targets to destroy obstacles and advance along a rail. The game uses a two-step challenge system (protocol selection → port shooting) with immediate explanatory feedback for incorrect answers. All educational content is data-driven via JSON files with RFC/IANA source citations.

## Technical Context

**Language/Version**: JavaScript ES2020+ (vanilla JS, no transpilation required)
**Primary Dependencies**: Three.js r150+ for 3D rendering
**Storage**: Session-only (no persistence per clarification); JSON files for level/challenge data
**Testing**: Vitest for unit tests, Playwright for integration tests
**Target Platform**: Modern desktop browsers (Chrome, Firefox, Safari, Edge)
**Project Type**: Single-page web application (browser game)
**Performance Goals**: 60 FPS on mid-range desktop hardware (2020+), <5s initial load
**Constraints**: No backend required, offline-capable, keyboard-navigable
**Scale/Scope**: 5-8 levels, ~30 unique port/protocol challenges

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Evidence |
|-----------|--------|----------|
| **I. Educational Correctness** | ✅ PASS | FR-009 mandates RFC/IANA sources in JSON data files |
| **II. Progression Through Mastery** | ✅ PASS | FR-006/FR-007: tank only advances on correct answer |
| **III. Immediate Explanatory Feedback** | ✅ PASS | FR-008: feedback explains what/why/correct answer |
| **IV. Data-Driven Content** | ✅ PASS | FR-009: external JSON with source citations |
| **V. Layered Concept Introduction** | ✅ PASS | Levels organized by concept progression |

**Educational Integrity Standards**:
- ✅ No AI-generated answers (hand-authored JSON)
- ✅ No partial credit (binary correct/incorrect)
- ✅ No fuzzy matching (exact port/protocol match)
- ✅ Speed not required for progression (30s window, unlimited retries)
- ✅ Hints available for all levels (FR-011)

**Gate Result**: PASS - Proceed to Phase 0

## Project Structure

### Documentation (this feature)

```text
specs/001-port-breaker-tank-game/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit.tasks command)
```

### Source Code (repository root)

```text
/
├── index.html                    # Single entry point, loads game
├── style.css                     # Global styles, HUD, feedback UI
├── main.js                       # Bootstrap, scene setup, state routing
│
├── /src
│   ├── /engine
│   │   ├── rail.js               # Rail path logic, tank forward movement
│   │   ├── combat.js             # Freeze timing, aiming, shooting, hit detection
│   │   ├── challenge.js          # Two-step protocol/port validation
│   │   └── state.js              # Game state machine (menu, playing, paused, summary)
│   │
│   ├── /views
│   │   ├── hud.js                # On-screen prompts, countdown timer, feedback display
│   │   ├── levelSelect.js        # Level selection screen (all levels available)
│   │   ├── gameplay.js           # 3D gameplay loop, scene orchestration
│   │   └── summary.js            # Level completion summary, accuracy stats
│   │
│   ├── /audio
│   │   └── sounds.js             # Sound effect management (fire, hit, miss, destroy)
│   │
│   └── /utils
│       └── dataLoader.js         # JSON level/challenge data loader
│
├── /data
│   ├── levels.json               # Level definitions, obstacle sequences
│   ├── challenges.json           # Port/protocol challenges with RFC sources
│   └── feedback.json             # Explanatory feedback templates
│
├── /assets
│   ├── /models                   # 3D models (tank, obstacles, environment)
│   ├── /textures                 # Textures for 3D objects
│   └── /sounds                   # Sound effect files (firing, hits, etc.)
│
└── /tests
    ├── /unit
    │   ├── challenge.test.js     # Protocol/port validation tests
    │   └── state.test.js         # Game state transitions
    └── /integration
        └── gameplay.test.js      # Full gameplay flow tests
```

**Structure Decision**: Single-page web application structure chosen per PLAN.md guidance. The `/src` directory contains all game logic organized by responsibility (engine, views, audio, utils). Educational content is strictly separated into `/data` JSON files per Constitution Principle IV.

## Complexity Tracking

> No constitution violations requiring justification. Design adheres to all principles.

| Aspect | Decision | Rationale |
|--------|----------|-----------|
| No build system | Vanilla JS with ES modules | Simpler deployment, easier for others to clone and run |
| Session-only progress | Per clarification decision | Reduces complexity, no storage APIs needed |
| Single HTML file | Per PLAN.md guidance | Easy to launch and share |

---

## Phase 0: Research Output

See [research.md](./research.md) for full details.

## Phase 1: Design Output

See:
- [data-model.md](./data-model.md) - Entity schemas and relationships
- [contracts/](./contracts/) - Interface contracts
- [quickstart.md](./quickstart.md) - Developer setup guide
