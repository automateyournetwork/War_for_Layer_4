# Data Model: Port Breaker Tank Game

**Branch**: `001-port-breaker-tank-game` | **Date**: 2026-06-30

## Overview

This document defines the data structures for the Port Breaker tank game. All educational content follows Constitution Principle IV (Data-Driven Content) with mandatory RFC/IANA source citations.

---

## Entity Relationship Diagram

```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│    Level    │──────▶│  Obstacle   │──────▶│  Challenge  │
└─────────────┘ 1:N   └─────────────┘ N:1   └─────────────┘
                              │
                              │ spawns
                              ▼
                      ┌─────────────┐
                      │ PortTarget  │
                      └─────────────┘
                              │
                              │ tracked by
                              ▼
                      ┌─────────────┐
                      │ GameSession │
                      └─────────────┘
```

---

## Core Entities

### Challenge

Educational content for a protocol/port question. The source of truth for correctness.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | ✓ | Unique identifier (e.g., "https", "dns-udp") |
| `service` | string | ✓ | Service name displayed to player (e.g., "HTTPS") |
| `description` | string | ✓ | Brief description (e.g., "Secure Web Traffic") |
| `port` | number | ✓ | Correct port number (0-65535) |
| `protocol` | "TCP" \| "UDP" | ✓ | Correct transport protocol |
| `source` | string | ✓ | RFC/IANA citation for verification |
| `hint` | string | ✓ | Educational hint shown before/during challenge |
| `wrongProtocolFeedback` | string | ✓ | Feedback when player selects wrong protocol |
| `wrongPortFeedback` | object | ✓ | Port-specific feedback (key: port, value: message) |
| `conceptAnchor` | string | ✓ | Brief explanation of why this protocol/port |

**Example**:
```json
{
  "id": "https",
  "service": "HTTPS",
  "description": "Secure Web Traffic",
  "port": 443,
  "protocol": "TCP",
  "source": "RFC 2818, IANA Service Name Registry",
  "hint": "The 'S' stands for Secure. Used for encrypted web browsing.",
  "wrongProtocolFeedback": "HTTPS requires TCP for reliable, ordered delivery of encrypted data.",
  "wrongPortFeedback": {
    "80": "Port 80 is HTTP (unencrypted). HTTPS uses port 443 for secure connections.",
    "22": "Port 22 is SSH (Secure Shell). HTTPS uses port 443.",
    "default": "HTTPS uses port 443 for secure web traffic."
  },
  "conceptAnchor": "TCP ensures all encrypted packets arrive in order—critical for secure browsing."
}
```

**Validation Rules**:
- `port` must be in range 0-65535
- `protocol` must be exactly "TCP" or "UDP"
- `source` must reference RFC number or IANA registry (no empty strings)
- `wrongPortFeedback` must include "default" key for unlisted ports

---

### Level

A playable stage containing a sequence of obstacles along a rail path.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | ✓ | Unique identifier (e.g., "level-01") |
| `title` | string | ✓ | Display name (e.g., "Web Basics") |
| `description` | string | ✓ | Brief description of level theme |
| `theme` | string | ✓ | Visual theme (e.g., "datacenter", "desert") |
| `obstacles` | Obstacle[] | ✓ | Ordered list of obstacles |
| `railCheckpoints` | Vector3[] | ✓ | 3D coordinates defining rail path |
| `decoyCount` | number | ✓ | Number of decoy ports per challenge (3-5) |

**Example**:
```json
{
  "id": "level-01",
  "title": "Web Basics",
  "description": "Learn the ports that power the web",
  "theme": "datacenter",
  "obstacles": [
    { "challengeId": "http", "railPosition": 0.2 },
    { "challengeId": "https", "railPosition": 0.5 },
    { "challengeId": "dns-udp", "railPosition": 0.8 }
  ],
  "railCheckpoints": [
    [0, 0, 0],
    [20, 0, 10],
    [40, 2, 5],
    [60, 0, 0]
  ],
  "decoyCount": 4
}
```

**Validation Rules**:
- `obstacles` must have at least 1 entry
- `railPosition` must be in range 0.0-1.0
- `decoyCount` must be in range 3-5
- `railCheckpoints` must have at least 2 points

---

### Obstacle

A barrier on the rail that presents a challenge to the player.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `challengeId` | string | ✓ | Reference to Challenge.id |
| `railPosition` | number | ✓ | Position on rail (0.0 = start, 1.0 = end) |
| `visualType` | string | ○ | Obstacle appearance ("barrier", "gate", "wall") |

**State Machine**:
```
APPROACHING → ACTIVE → DESTROYED
     │           │
     └───────────┴──► (tank stops, challenge begins)
```

---

### PortTarget

A 3D object representing a shootable port number. Generated at runtime.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `port` | number | ✓ | Port number displayed on target |
| `isCorrect` | boolean | ✓ | Whether this is the correct answer |
| `position` | Vector3 | ✓ | 3D world position |
| `mesh` | THREE.Mesh | ✓ | Three.js mesh reference |

**Generation Logic**:
1. Get correct port from Challenge
2. Generate N decoys from well-known ports (excluding correct)
3. Shuffle all ports
4. Position in arc around obstacle

---

### GameSession

Runtime state for current play session. Not persisted (per clarification).

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `currentLevelId` | string \| null | ✓ | Currently playing level |
| `state` | GameState | ✓ | Current game state |
| `progress` | number | ✓ | Rail position (0.0-1.0) |
| `obstaclesCompleted` | number | ✓ | Count of destroyed obstacles |
| `shotsTotal` | number | ✓ | Total shots fired |
| `shotsCorrect` | number | ✓ | Correct shots count |
| `challengeState` | ChallengeState | ✓ | Current challenge progress |
| `freezeTimeRemaining` | number | ✓ | Seconds left in freeze (0-30) |

**GameState Enum**:
```
MENU          → Player at level select
PLAYING       → Tank moving along rail
FROZEN        → At obstacle, challenge active
PAUSED        → Game paused by player
LEVEL_COMPLETE → Level finished, showing summary
```

**ChallengeState**:
| Field | Type | Description |
|-------|------|-------------|
| `phase` | "AWAITING_PROTOCOL" \| "AWAITING_PORT" \| "RESOLVED" | Current phase |
| `selectedProtocol` | "TCP" \| "UDP" \| null | Player's protocol choice |
| `attempts` | number | Attempts on current challenge |

---

### SessionStats

Aggregated statistics for current session (computed from GameSession).

| Field | Type | Description |
|-------|------|-------------|
| `accuracy` | number | `shotsCorrect / shotsTotal` (0.0-1.0) |
| `levelsCompleted` | string[] | IDs of completed levels |
| `troublePorts` | PortError[] | Ports with most errors |

**PortError**:
| Field | Type | Description |
|-------|------|-------------|
| `port` | number | Port number |
| `service` | string | Service name |
| `errorCount` | number | Times incorrectly answered |

---

## Data File Locations

| File | Contents | Example Path |
|------|----------|--------------|
| `challenges.json` | All Challenge entities | `/data/challenges.json` |
| `levels.json` | All Level definitions | `/data/levels.json` |
| `feedback.json` | Shared feedback templates | `/data/feedback.json` |

---

## Validation Requirements (Constitution Compliance)

### Educational Correctness (Principle I)
- Every Challenge MUST have a non-empty `source` field
- `source` MUST reference RFC number or IANA Service Name Registry
- `port` and `protocol` values MUST match authoritative sources

### Data-Driven Content (Principle IV)
- All Challenge data MUST live in JSON files, not code
- No port/protocol values hardcoded in JavaScript
- Adding new challenges = editing JSON only

### Explanatory Feedback (Principle III)
- Every Challenge MUST have `wrongProtocolFeedback`
- Every Challenge MUST have `wrongPortFeedback` with "default" key
- Feedback MUST explain what, why, and correct answer

---

## Sample Data: Level 1 Challenges

| Service | Port | Protocol | Source |
|---------|------|----------|--------|
| HTTP | 80 | TCP | RFC 2616, IANA |
| HTTPS | 443 | TCP | RFC 2818, IANA |
| DNS | 53 | UDP | RFC 1035, IANA |
| SSH | 22 | TCP | RFC 4253, IANA |
| FTP Control | 21 | TCP | RFC 959, IANA |
