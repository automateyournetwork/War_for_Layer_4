# Feature Specification: Port Breaker Tank Game

**Feature Branch**: `001-port-breaker-tank-game`
**Created**: 2026-06-30
**Status**: Draft
**Input**: Rail-based 3D tank learning game for TCP/UDP port education

## Clarifications

### Session 2026-06-30

- Q: Does player progress persist between browser sessions? → A: No persistence - progress resets each browser session.
- Q: How should the two-part answer (protocol + port) be presented? → A: Two-step selection - player first selects TCP or UDP, then shoots the port number.
- Q: How should decoy ports be selected? → A: Random well-known ports from the 0-1023 range.
- Q: Should the game include audio feedback? → A: Sound effects only - firing, hits, misses, obstacle destruction (no background music).
- Q: Can players freely select levels or must they unlock progressively? → A: Free selection - all levels available from start, no unlock requirement.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Complete a Port Challenge (Priority: P1)

A player encounters an obstacle blocking the rail and must identify the correct TCP or UDP port to destroy it and advance. The player reads the challenge prompt, first selects the protocol type (TCP or UDP), then aims at the correct port number from shuffled options and fires to destroy the obstacle. This two-step selection tests both protocol understanding and port knowledge.

**Why this priority**: This is the core gameplay loop. Without the ability to complete port challenges, the game has no educational value or progression mechanic.

**Independent Test**: Can be fully tested by presenting a single obstacle with a port challenge and verifying the player can identify and shoot the correct target to advance.

**Acceptance Scenarios**:

1. **Given** the tank reaches an obstacle displaying "HTTPS - Secure Web Traffic", **When** the player fires at port 443/TCP, **Then** the obstacle is destroyed and the tank advances.
2. **Given** the tank reaches an obstacle displaying "DNS - Domain Name Resolution", **When** the player fires at port 53/UDP, **Then** the obstacle is destroyed and the tank advances.
3. **Given** the player fires at an incorrect port, **When** the shot hits the wrong target, **Then** the obstacle remains intact, feedback explains why the choice was wrong, and the player must try again.

---

### User Story 2 - Learn from Mistakes (Priority: P2)

A player who selects the wrong port receives immediate, explanatory feedback that teaches them why their choice was incorrect and what the correct answer should have been. This transforms errors into learning moments rather than frustration.

**Why this priority**: Educational value depends on quality feedback. Without it, players learn nothing from mistakes and the game fails its teaching mission.

**Independent Test**: Can be tested by intentionally selecting wrong ports and verifying that each incorrect shot produces specific feedback explaining the error.

**Acceptance Scenarios**:

1. **Given** the player fires at UDP 80 for an HTTP challenge, **When** the shot misses, **Then** feedback displays: "HTTP uses TCP for reliable delivery, not UDP. Web pages need guaranteed packet delivery."
2. **Given** the player fires at TCP 443 for a DNS challenge, **When** the shot misses, **Then** feedback displays: "DNS typically uses UDP port 53 for fast lookups. TCP is used only for zone transfers or large responses."
3. **Given** the player fires at port 22 for an HTTPS challenge, **When** the shot misses, **Then** feedback displays: "Port 22 is SSH (Secure Shell). HTTPS uses port 443 for secure web traffic."

---

### User Story 3 - Progress Through Campaign Levels (Priority: P3)

A player selects from available levels, each featuring different protocol/port combinations with varying difficulty. Early levels focus on well-known ports (HTTP, HTTPS, SSH, DNS), while later levels introduce less common services. All levels are available from the start - players choose their own learning path.

**Why this priority**: Campaign structure provides learning progression and retention through spaced repetition. Critical for educational outcomes but depends on core mechanics working first.

**Independent Test**: Can be tested by completing multiple levels in sequence and verifying that new port/protocol combinations are introduced progressively.

**Acceptance Scenarios**:

1. **Given** a player is at the level selection screen, **When** they choose any level, **Then** that level loads immediately without unlock requirements.
2. **Given** a player has never seen SNMP before, **When** they encounter it in Level 4, **Then** a hint system explains what SNMP is and suggests the correct port before requiring a shot.
3. **Given** a player completes all campaign levels, **When** they finish the final level, **Then** a summary shows their accuracy rate and which ports they struggled with most.

---

### User Story 4 - Control Tank and Aim (Priority: P4)

A player uses keyboard controls to aim the tank turret and fire at port targets displayed in the 3D environment. The aiming feels responsive and precise, allowing intentional target selection rather than random guessing.

**Why this priority**: Input controls are foundational but simpler to implement. Players need reliable controls, but they are not the differentiating educational feature.

**Independent Test**: Can be tested by verifying that turret responds to input and that shots hit the aimed target.

**Acceptance Scenarios**:

1. **Given** the tank is stopped at an obstacle, **When** the player uses arrow keys or mouse, **Then** the turret rotates smoothly toward the input direction.
2. **Given** the player aims at a specific port target, **When** they press the fire key, **Then** a projectile travels toward the aimed target.
3. **Given** the player has 30 seconds at each obstacle, **When** time begins, **Then** a visible countdown shows remaining time.

---

### Edge Cases

- What happens when the 30-second timer expires without a correct shot?
  - The tank remains stationary, timer resets, and the player may try again without penalty. Progress requires correct answers, not time pressure.

- What happens when a player rapidly fires multiple incorrect shots?
  - Each incorrect shot triggers feedback. A brief cooldown (1-2 seconds) between shots prevents spam-firing and encourages reading feedback.

- What happens when decoy ports are very similar to the correct answer (e.g., 443 vs 444)?
  - The challenge prompt must clearly specify the service name, and feedback for near-misses explains the distinction (e.g., "Port 444 is not a standard port. HTTPS uses 443.").

- What happens when a player has no prior networking knowledge?
  - Each level provides optional hints explaining the service before requiring a shot. The game teaches; it does not assume prior knowledge.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Game MUST present obstacles that block tank progression along a fixed rail path.
- **FR-002**: Each obstacle MUST display a protocol/service challenge (e.g., "HTTPS", "DNS", "SSH").
- **FR-003**: Game MUST present the correct port number mixed with 3-5 decoy port numbers in shuffled positions. Decoys MUST be randomly selected from well-known ports (0-1023 range).
- **FR-004**: Player MUST be able to aim the tank turret and fire at port targets.
- **FR-004a**: Each challenge MUST require a two-step selection: player first selects protocol (TCP or UDP), then shoots the port number. Incorrect protocol selection MUST provide feedback before port selection.
- **FR-005**: Game MUST freeze tank movement for 30 seconds when an obstacle is reached, providing a controlled aiming window.
- **FR-006**: Firing at the correct port MUST destroy the obstacle and allow the tank to advance.
- **FR-007**: Firing at an incorrect port MUST keep the obstacle intact and display explanatory feedback.
- **FR-008**: Feedback for incorrect shots MUST explain what the player fired, why it was wrong, and what the correct answer is.
- **FR-009**: All port/protocol data MUST be stored in external data files with RFC/IANA source citations.
- **FR-010**: Game MUST include at least 5 levels with varying difficulty. All levels MUST be accessible from a level selection screen without unlock requirements.
- **FR-011**: Each level MUST be completable by a player with no prior knowledge if they read all available hints.
- **FR-012**: Game MUST provide visual feedback distinguishing successful shots (obstacle destroyed) from failed shots (obstacle remains).
- **FR-012a**: Game MUST provide sound effects for firing, correct hits, incorrect misses, and obstacle destruction. No background music.
- **FR-013**: Game MUST be playable in a desktop web browser without installation.
- **FR-014**: All core interactions MUST be navigable via keyboard.

### Key Entities

- **Obstacle**: A barrier blocking the rail that presents a protocol/port challenge. Contains reference to the target service, correct port, correct protocol (TCP/UDP), and associated hints.
- **Port Target**: A shootable object displaying a port number. May be correct or a decoy. Positioned in 3D space for player aiming.
- **Challenge**: The educational content for an obstacle, including service name, hint text, correct answer, and source citation (RFC/IANA).
- **Level**: A sequence of obstacles with thematic grouping (e.g., "Web Protocols", "Email Services"). Defines which challenges appear and in what order.
- **Player Progress**: Tracks current level, obstacles completed, accuracy rate, and ports that caused errors (for review). Progress is session-only and resets when the browser is closed.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Players can complete a port challenge (read prompt, aim, fire, advance) in under 30 seconds on average after learning the controls.
- **SC-002**: 80% of players who complete all campaign levels can correctly identify at least 10 common port/protocol combinations without hints.
- **SC-003**: Players who make errors show improvement on subsequent encounters with the same port (accuracy increases by at least 30% on second exposure).
- **SC-004**: 90% of players can complete Level 1 without external help by using in-game hints.
- **SC-005**: Players report the feedback for incorrect answers is helpful (measured via optional post-game survey with 4+ out of 5 rating).
- **SC-006**: Game loads and becomes playable within 5 seconds on standard broadband connections.
- **SC-007**: All educational content is verifiable against RFC or IANA sources with zero factual errors.

## Assumptions

- Target users are students, IT professionals, or hobbyists learning networking fundamentals. No prior networking knowledge is assumed.
- Game runs on modern desktop web browsers (Chrome, Firefox, Safari, Edge). Mobile support is out of scope for version 1.
- All challenge content is hand-authored and locally stored. No external APIs or AI-generated content for correctness validation.
- Multiplayer and online competition features are out of scope for version 1.
- Performance target is 60 FPS on mid-range desktop hardware (2020 or newer).
- Players have keyboard and mouse or keyboard-only input. Gamepad support is out of scope for version 1.
- Campaign includes approximately 5-8 levels covering well-known ports (0-1023) for version 1. Registered and dynamic ports may be added in future versions.
