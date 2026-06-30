# Tasks: Port Breaker Tank Game

**Input**: Design documents from `/specs/001-port-breaker-tank-game/`
**Prerequisites**: plan.md, spec.md, data-model.md, contracts/, research.md, quickstart.md

**Tests**: Tests are NOT explicitly requested in the feature specification. Test tasks are omitted.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization, file structure, and dependencies

- [ ] T001 Create project directory structure per plan.md in repository root
- [ ] T002 Create index.html with Three.js CDN import and ES module script tag in /index.html
- [ ] T003 [P] Create base CSS styles for game container and HUD overlay in /style.css
- [ ] T004 [P] Create main.js bootstrap file with scene initialization in /main.js
- [ ] T005 [P] Create placeholder directories for /assets/models/, /assets/textures/, /assets/sounds/

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T006 Implement JSON data loader utility in /src/utils/dataLoader.js
- [ ] T007 [P] Create challenges.json with first 5 port/protocol challenges (HTTP, HTTPS, DNS, SSH, FTP) including RFC sources in /data/challenges.json
- [ ] T008 [P] Create levels.json with Level 1 definition (3 obstacles, rail checkpoints) in /data/levels.json
- [ ] T009 [P] Create feedback.json with shared feedback templates in /data/feedback.json
- [ ] T010 Implement GameState enum and state machine in /src/engine/state.js
- [ ] T011 Implement GameSession runtime state tracking in /src/engine/state.js
- [ ] T012 Implement ChallengeState tracking (AWAITING_PROTOCOL, AWAITING_PORT, RESOLVED) in /src/engine/state.js
- [ ] T013 [P] Create event bus for game events (GameEvents.on, emit, off) in /src/utils/events.js
- [ ] T014 Implement basic Three.js scene setup (renderer, camera, lighting) in /src/views/gameplay.js

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Complete a Port Challenge (Priority: P1) 🎯 MVP

**Goal**: Player can encounter an obstacle, select protocol (TCP/UDP), shoot correct port, and advance along rail

**Independent Test**: Present single obstacle with HTTPS challenge, verify player can select TCP, shoot 443, and tank advances

### Implementation for User Story 1

- [ ] T015 [P] [US1] Create 3D tank model/placeholder mesh in /src/views/gameplay.js
- [ ] T016 [P] [US1] Create 3D obstacle model/placeholder mesh in /src/views/gameplay.js
- [ ] T017 [US1] Implement rail path using CatmullRomCurve3 in /src/engine/rail.js
- [ ] T018 [US1] Implement tank movement along rail with getPointAt() interpolation in /src/engine/rail.js
- [ ] T019 [US1] Implement obstacle detection and tank freeze trigger in /src/engine/rail.js
- [ ] T020 [US1] Implement 30-second freeze timer with countdown in /src/engine/combat.js
- [ ] T021 [US1] Implement Challenge entity loading from challenges.json in /src/engine/challenge.js
- [ ] T022 [US1] Implement two-step challenge flow (protocol selection phase) in /src/engine/challenge.js
- [ ] T023 [US1] Implement keyboard input for protocol selection (T=TCP, U=UDP) in /main.js
- [ ] T024 [US1] Implement protocol validation and phase transition in /src/engine/challenge.js
- [ ] T025 [P] [US1] Create PortTarget 3D objects with port number labels in /src/views/gameplay.js
- [ ] T026 [US1] Implement decoy port generation (random from 0-1023) in /src/engine/challenge.js
- [ ] T027 [US1] Implement port target positioning in arc around obstacle in /src/views/gameplay.js
- [ ] T028 [US1] Implement turret aiming with keyboard (arrow keys) in /src/engine/combat.js
- [ ] T029 [US1] Implement raycaster hit detection for port targets in /src/engine/combat.js
- [ ] T030 [US1] Implement fire action (Space key) and projectile in /src/engine/combat.js
- [ ] T031 [US1] Implement correct port validation against Challenge data in /src/engine/challenge.js
- [ ] T032 [US1] Implement obstacle destruction animation/removal in /src/views/gameplay.js
- [ ] T033 [US1] Implement tank advance after successful challenge in /src/engine/rail.js
- [ ] T034 [US1] Implement HUD challenge prompt display (service name, description) in /src/views/hud.js
- [ ] T035 [US1] Implement HUD countdown timer display in /src/views/hud.js
- [ ] T036 [US1] Implement HUD protocol selection indicator in /src/views/hud.js

**Checkpoint**: User Story 1 complete - player can complete a full port challenge cycle

---

## Phase 4: User Story 2 - Learn from Mistakes (Priority: P2)

**Goal**: Incorrect shots provide immediate, explanatory feedback teaching why the choice was wrong

**Independent Test**: Fire at wrong protocol or port, verify specific feedback displays explaining error

### Implementation for User Story 2

- [ ] T037 [US2] Implement wrong protocol feedback display using wrongProtocolFeedback from Challenge in /src/views/hud.js
- [ ] T038 [US2] Implement wrong port feedback lookup using wrongPortFeedback object in /src/engine/challenge.js
- [ ] T039 [US2] Implement feedback message formatting (what fired, why wrong, correct answer) in /src/views/hud.js
- [ ] T040 [US2] Implement feedback panel UI with styled display in /style.css
- [ ] T041 [US2] Implement feedback panel show/hide with duration timing in /src/views/hud.js
- [ ] T042 [US2] Implement shot cooldown (1-2 seconds) to prevent spam-firing in /src/engine/combat.js
- [ ] T043 [US2] Implement conceptAnchor display for educational context in /src/views/hud.js
- [ ] T044 [US2] Implement visual feedback for incorrect hit (obstacle remains, flash effect) in /src/views/gameplay.js

**Checkpoint**: User Story 2 complete - incorrect answers produce educational feedback

---

## Phase 5: User Story 3 - Progress Through Campaign Levels (Priority: P3)

**Goal**: Player can select any level from menu, complete multiple levels with different challenges

**Independent Test**: Navigate to level select, choose Level 3, verify it loads with correct challenges

### Implementation for User Story 3

- [ ] T045 [US3] Create Level entity loader from levels.json in /src/utils/dataLoader.js
- [ ] T046 [US3] Implement level selection screen UI in /src/views/levelSelect.js
- [ ] T047 [US3] Implement level card/button rendering for all available levels in /src/views/levelSelect.js
- [ ] T048 [US3] Implement level selection click/keyboard handling in /src/views/levelSelect.js
- [ ] T049 [US3] Implement level loading with obstacle sequence from JSON in /src/engine/state.js
- [ ] T050 [US3] Implement rail path generation from level railCheckpoints in /src/engine/rail.js
- [ ] T051 [US3] Implement obstacle spawning at railPosition points in /src/views/gameplay.js
- [ ] T052 [US3] Implement hint system toggle (H key) with hint text display in /src/views/hud.js
- [ ] T053 [US3] Implement level completion detection (all obstacles destroyed) in /src/engine/state.js
- [ ] T054 [US3] Implement summary screen with accuracy stats in /src/views/summary.js
- [ ] T055 [US3] Implement troubled ports tracking (ports with most errors) in /src/engine/state.js
- [ ] T056 [US3] Implement return to level select from summary in /src/views/summary.js
- [ ] T057 [P] [US3] Add challenges for Level 2 (SMTP, POP3, IMAP) to /data/challenges.json
- [ ] T058 [P] [US3] Add challenges for Level 3 (SNMP, Telnet, TFTP) to /data/challenges.json
- [ ] T059 [P] [US3] Add challenges for Level 4 (MySQL, PostgreSQL, Redis) to /data/challenges.json
- [ ] T060 [P] [US3] Add challenges for Level 5 (LDAP, NTP, DHCP) to /data/challenges.json
- [ ] T061 [US3] Add Level 2-5 definitions to /data/levels.json

**Checkpoint**: User Story 3 complete - full campaign with 5+ levels is playable

---

## Phase 6: User Story 4 - Control Tank and Aim (Priority: P4)

**Goal**: Turret controls feel responsive, crosshair provides clear aiming feedback

**Independent Test**: Move turret with arrow keys, verify smooth rotation and accurate crosshair positioning

### Implementation for User Story 4

- [ ] T062 [US4] Implement smooth turret rotation with easing in /src/engine/combat.js
- [ ] T063 [US4] Implement crosshair UI element in /src/views/hud.js
- [ ] T064 [US4] Implement crosshair positioning to match turret direction in /src/views/hud.js
- [ ] T065 [US4] Implement mouse aim support as alternative to keyboard in /src/engine/combat.js
- [ ] T066 [US4] Implement aim highlight effect when crosshair over port target in /src/views/gameplay.js
- [ ] T067 [US4] Implement keyboard navigation for all UI screens (Tab, Enter, Arrow keys) in /main.js
- [ ] T068 [US4] Implement timer reset behavior when 30 seconds expire (no penalty) in /src/engine/combat.js
- [ ] T069 [US4] Implement encouraging message on timer expiry in /src/views/hud.js

**Checkpoint**: User Story 4 complete - controls feel polished and responsive

---

## Phase 7: Audio System

**Purpose**: Sound effects for game feedback (per clarification: effects only, no music)

- [ ] T070 [P] Create/obtain sound effect files (fire.mp3, hit_correct.mp3, hit_wrong.mp3, destroy.mp3) in /assets/sounds/
- [ ] T071 Implement Web Audio API context and buffer loading in /src/audio/sounds.js
- [ ] T072 Implement playSound function for on-demand playback in /src/audio/sounds.js
- [ ] T073 Integrate fire sound on shot action in /src/engine/combat.js
- [ ] T074 Integrate correct hit sound on successful port hit in /src/engine/challenge.js
- [ ] T075 Integrate wrong hit sound on incorrect port hit in /src/engine/challenge.js
- [ ] T076 Integrate destroy sound on obstacle destruction in /src/views/gameplay.js

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T077 [P] Add loading screen/spinner during asset loading in /src/views/gameplay.js
- [ ] T078 [P] Add error state handling for failed JSON loads in /src/utils/dataLoader.js
- [ ] T079 [P] Add pause menu (Escape key) with resume/quit options in /src/views/hud.js
- [ ] T080 Implement game state persistence during pause in /src/engine/state.js
- [ ] T081 [P] Add visual theme support per level (datacenter, desert, etc.) in /src/views/gameplay.js
- [ ] T082 Performance optimization: ensure 60 FPS target in /src/views/gameplay.js
- [ ] T083 Add keyboard controls reference overlay (? key) in /src/views/hud.js
- [ ] T084 Validate all challenge sources against RFC/IANA in /data/challenges.json
- [ ] T085 Run quickstart.md validation: verify game launches and is playable

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Story 1 (Phase 3)**: Depends on Foundational - CORE MVP
- **User Story 2 (Phase 4)**: Depends on US1 (uses challenge/feedback infrastructure)
- **User Story 3 (Phase 5)**: Depends on Foundational only - can parallel with US1/US2
- **User Story 4 (Phase 6)**: Depends on US1 (refines combat controls)
- **Audio (Phase 7)**: Depends on US1 (integrates with combat events)
- **Polish (Phase 8)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Depends on US1 challenge infrastructure but adds feedback layer
- **User Story 3 (P3)**: Can start after Foundational - Independent level/campaign system
- **User Story 4 (P4)**: Depends on US1 combat controls - Enhances existing mechanics

### Within Each User Story

- Engine modules before views
- Data loading before rendering
- Core mechanics before UI polish
- Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel (T003, T004, T005)
- Foundational data files can run in parallel (T007, T008, T009, T013)
- US1 model tasks can run in parallel (T015, T016, T025)
- US3 challenge data tasks can run in parallel (T057, T058, T059, T060)
- Audio and US4 can run in parallel after US1 completion

---

## Parallel Example: Setup Phase

```bash
# Launch all parallel setup tasks together:
Task: "Create base CSS styles for game container and HUD overlay in /style.css"
Task: "Create main.js bootstrap file with scene initialization in /main.js"
Task: "Create placeholder directories for /assets/models/, /assets/textures/, /assets/sounds/"
```

## Parallel Example: User Story 3 Data

```bash
# Launch all challenge data tasks together:
Task: "Add challenges for Level 2 (SMTP, POP3, IMAP) to /data/challenges.json"
Task: "Add challenges for Level 3 (SNMP, Telnet, TFTP) to /data/challenges.json"
Task: "Add challenges for Level 4 (MySQL, PostgreSQL, Redis) to /data/challenges.json"
Task: "Add challenges for Level 5 (LDAP, NTP, DHCP) to /data/challenges.json"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001-T005)
2. Complete Phase 2: Foundational (T006-T014)
3. Complete Phase 3: User Story 1 (T015-T036)
4. **STOP and VALIDATE**: Test that player can complete one obstacle with HTTPS challenge
5. Deploy/demo if ready - THIS IS A PLAYABLE GAME

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (MVP!)
3. Add User Story 2 → Test independently → Now has educational feedback
4. Add User Story 3 → Test independently → Full 5-level campaign
5. Add User Story 4 → Test independently → Polished controls
6. Add Audio → Test independently → Complete experience

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1 (core gameplay)
   - Developer B: User Story 3 level data (T057-T061)
3. After US1 complete:
   - Developer A: User Story 2 (feedback)
   - Developer B: User Story 4 (controls)
   - Developer C: Audio system
4. Stories complete and integrate independently

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence
- Constitution: Validate all port/protocol data has RFC/IANA sources before marking complete
