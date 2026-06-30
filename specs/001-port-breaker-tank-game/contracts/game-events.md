# Game Events Contract

**Branch**: `001-port-breaker-tank-game` | **Date**: 2026-06-30

## Overview

This document defines the internal event contract between game modules. The game uses a simple pub/sub pattern for decoupled communication between engine, views, and audio systems.

---

## Event Bus Interface

```javascript
// Global event bus (simple implementation)
const GameEvents = {
  listeners: {},

  on(event, callback) {
    this.listeners[event] = this.listeners[event] || [];
    this.listeners[event].push(callback);
  },

  emit(event, data) {
    (this.listeners[event] || []).forEach(cb => cb(data));
  },

  off(event, callback) {
    if (this.listeners[event]) {
      this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
    }
  }
};
```

---

## Game Flow Events

### `game:levelStart`
Fired when a level begins loading.

| Field | Type | Description |
|-------|------|-------------|
| `levelId` | string | Level identifier |

**Emitter**: `state.js`
**Listeners**: `gameplay.js`, `hud.js`

---

### `game:levelReady`
Fired when level assets are loaded and gameplay can begin.

| Field | Type | Description |
|-------|------|-------------|
| `levelId` | string | Level identifier |
| `obstacleCount` | number | Total obstacles in level |

**Emitter**: `gameplay.js`
**Listeners**: `hud.js`, `state.js`

---

### `game:levelComplete`
Fired when all obstacles in a level are destroyed.

| Field | Type | Description |
|-------|------|-------------|
| `levelId` | string | Level identifier |
| `stats` | SessionStats | Accuracy and performance data |

**Emitter**: `state.js`
**Listeners**: `summary.js`, `sounds.js`

---

## Rail Movement Events

### `rail:obstacleApproach`
Fired when tank approaches an obstacle (triggers freeze).

| Field | Type | Description |
|-------|------|-------------|
| `obstacleIndex` | number | Index in level's obstacle array |
| `challengeId` | string | Associated challenge ID |

**Emitter**: `rail.js`
**Listeners**: `combat.js`, `state.js`

---

### `rail:freeze`
Fired when tank movement freezes at obstacle.

| Field | Type | Description |
|-------|------|-------------|
| `duration` | number | Freeze duration in seconds (30) |

**Emitter**: `combat.js`
**Listeners**: `hud.js`, `gameplay.js`

---

### `rail:resume`
Fired when tank movement resumes after obstacle cleared.

| Field | Type | Description |
|-------|------|-------------|
| `nextPosition` | number | Rail position to resume at |

**Emitter**: `combat.js`
**Listeners**: `rail.js`, `hud.js`

---

## Challenge Events

### `challenge:start`
Fired when a challenge begins (after freeze).

| Field | Type | Description |
|-------|------|-------------|
| `challenge` | Challenge | Full challenge data |
| `decoyPorts` | number[] | Generated decoy ports |

**Emitter**: `challenge.js`
**Listeners**: `hud.js`, `gameplay.js`

---

### `challenge:protocolSelect`
Fired when player selects TCP or UDP.

| Field | Type | Description |
|-------|------|-------------|
| `selected` | "TCP" \| "UDP" | Player's selection |
| `correct` | boolean | Whether selection is correct |

**Emitter**: `challenge.js`
**Listeners**: `hud.js`, `sounds.js`

---

### `challenge:protocolWrong`
Fired when player selects wrong protocol.

| Field | Type | Description |
|-------|------|-------------|
| `selected` | "TCP" \| "UDP" | Player's wrong selection |
| `correct` | "TCP" \| "UDP" | Correct protocol |
| `feedback` | string | Explanatory feedback message |

**Emitter**: `challenge.js`
**Listeners**: `hud.js`, `sounds.js`

---

### `challenge:portReady`
Fired when protocol is correct, port targets appear.

| Field | Type | Description |
|-------|------|-------------|
| `ports` | number[] | All port numbers (shuffled) |
| `correctPort` | number | The correct port |

**Emitter**: `challenge.js`
**Listeners**: `gameplay.js`, `hud.js`

---

### `challenge:shot`
Fired when player fires at a port target.

| Field | Type | Description |
|-------|------|-------------|
| `portHit` | number | Port number that was hit |
| `correct` | boolean | Whether it was the correct port |

**Emitter**: `combat.js`
**Listeners**: `challenge.js`, `sounds.js`

---

### `challenge:correct`
Fired when player hits the correct port.

| Field | Type | Description |
|-------|------|-------------|
| `port` | number | Correct port |
| `service` | string | Service name |
| `attempts` | number | Total attempts on this challenge |

**Emitter**: `challenge.js`
**Listeners**: `hud.js`, `sounds.js`, `state.js`

---

### `challenge:wrong`
Fired when player hits wrong port.

| Field | Type | Description |
|-------|------|-------------|
| `portHit` | number | Port player hit |
| `correctPort` | number | Correct port |
| `feedback` | string | Explanatory feedback |

**Emitter**: `challenge.js`
**Listeners**: `hud.js`, `sounds.js`

---

## Timer Events

### `timer:tick`
Fired every second during freeze countdown.

| Field | Type | Description |
|-------|------|-------------|
| `remaining` | number | Seconds remaining |

**Emitter**: `combat.js`
**Listeners**: `hud.js`

---

### `timer:expired`
Fired when 30-second timer runs out.

| Field | Type | Description |
|-------|------|-------------|
| `message` | string | Encouraging message |

**Emitter**: `combat.js`
**Listeners**: `hud.js`, `state.js`

---

## Audio Events

### `audio:play`
Request to play a sound effect.

| Field | Type | Description |
|-------|------|-------------|
| `sound` | "fire" \| "hit_correct" \| "hit_wrong" \| "destroy" | Sound to play |

**Emitter**: Various (combat, challenge)
**Listeners**: `sounds.js`

---

## UI Events

### `ui:showFeedback`
Display feedback message on HUD.

| Field | Type | Description |
|-------|------|-------------|
| `type` | "info" \| "success" \| "error" | Feedback type |
| `message` | string | Message to display |
| `duration` | number | Display duration in ms |

**Emitter**: Various
**Listeners**: `hud.js`

---

### `ui:showHint`
Display hint for current challenge.

| Field | Type | Description |
|-------|------|-------------|
| `hint` | string | Hint text |

**Emitter**: `challenge.js`
**Listeners**: `hud.js`

---

## Input Events

### `input:protocolKey`
Player pressed T or U for protocol selection.

| Field | Type | Description |
|-------|------|-------------|
| `protocol` | "TCP" \| "UDP" | Selected protocol |

**Emitter**: `main.js` (keyboard handler)
**Listeners**: `challenge.js`

---

### `input:fire`
Player pressed fire key (Space).

| Field | Type | Description |
|-------|------|-------------|

**Emitter**: `main.js` (keyboard handler)
**Listeners**: `combat.js`

---

### `input:aim`
Player moved aiming direction.

| Field | Type | Description |
|-------|------|-------------|
| `direction` | { x: number, y: number } | Normalized direction |

**Emitter**: `main.js` (keyboard/mouse handler)
**Listeners**: `combat.js`
