# Research: Port Breaker Tank Game

**Branch**: `001-port-breaker-tank-game` | **Date**: 2026-06-30

## Overview

This document consolidates research findings for implementing the Port Breaker tank game. All technical decisions support the constitution's educational correctness and data-driven content principles.

---

## 1. Three.js for 3D Game Rendering

**Decision**: Use Three.js r150+ via CDN (unpkg or cdnjs)

**Rationale**:
- Industry-standard WebGL library with extensive documentation
- Handles 3D scene management, camera controls, and raycasting for hit detection
- No build system required when loaded via ES modules from CDN
- Active community and long-term support
- Per PLAN.md: "THREE.js for the 3D scene, tank movement, rail-based navigation"

**Alternatives Considered**:
| Alternative | Rejected Because |
|-------------|------------------|
| Babylon.js | Heavier bundle size, steeper learning curve |
| PlayCanvas | Requires account/editor for full features |
| Raw WebGL | Too low-level for rapid development |
| Phaser | 2D-focused, 3D support is limited |

**Implementation Notes**:
- Import via: `import * as THREE from 'https://unpkg.com/three@0.150.0/build/three.module.js'`
- Use OrbitControls for camera positioning during development
- Raycaster for detecting which port target was shot

---

## 2. Rail-Based Movement System

**Decision**: Implement rail as a CatmullRomCurve3 spline with tank position interpolated along the path

**Rationale**:
- Three.js CatmullRomCurve3 provides smooth paths through arbitrary checkpoints
- `getPointAt(t)` gives exact position for any t in [0,1]
- Tank orientation can follow curve tangent with `getTangentAt(t)`
- Matches spec requirement for "fixed rail path" (FR-001)

**Alternatives Considered**:
| Alternative | Rejected Because |
|-------------|------------------|
| Waypoint interpolation | Jerky movement at waypoint transitions |
| Physics-based movement | Unnecessary complexity for on-rails design |
| Pre-baked animation | Less flexible for dynamic pause/resume |

**Implementation Notes**:
```javascript
const railPath = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, 0, 0),
  new THREE.Vector3(10, 0, 5),
  new THREE.Vector3(20, 0, 0),
  // ... more checkpoints from level data
]);
const position = railPath.getPointAt(progress); // progress: 0-1
```

---

## 3. Two-Step Challenge System

**Decision**: Protocol selection via keyboard (T/U keys), then turret aim + fire at port targets

**Rationale**:
- Separates protocol knowledge from port memorization (per clarification)
- Clear feedback for wrong protocol before player wastes time aiming
- Keyboard-navigable per FR-014
- Supports educational goal: understand both what protocol AND what port

**Flow**:
1. Obstacle reached → game freezes → prompt displays service name
2. Player presses T (TCP) or U (UDP) to select protocol
3. If wrong protocol: immediate feedback, can retry
4. If correct protocol: port targets appear, player aims turret and fires
5. Correct port: obstacle destroyed, tank advances
6. Wrong port: feedback displayed, can retry

**Implementation Notes**:
- State machine: `AWAITING_PROTOCOL` → `AWAITING_PORT` → `RESOLVED`
- Protocol selection doesn't require aiming, just keypress
- Port selection requires 3D aiming and shooting

---

## 4. Hit Detection for Port Targets

**Decision**: Use Three.js Raycaster from camera through mouse/crosshair position

**Rationale**:
- Standard Three.js pattern for 3D object selection
- Accurate detection of which port target was hit
- Works with keyboard-only (crosshair + fire key) per FR-014

**Alternatives Considered**:
| Alternative | Rejected Because |
|-------------|------------------|
| Bounding box collision | Less precise for scattered targets |
| Physics engine (Cannon.js) | Overkill for simple raycast needs |

**Implementation Notes**:
```javascript
const raycaster = new THREE.Raycaster();
raycaster.setFromCamera(crosshairPosition, camera);
const intersects = raycaster.intersectObjects(portTargets);
if (intersects.length > 0) {
  const hitTarget = intersects[0].object;
  // Validate hitTarget.userData.port against challenge.correctPort
}
```

---

## 5. Sound Effects System

**Decision**: Web Audio API with preloaded AudioBuffer instances

**Rationale**:
- Native browser API, no library needed
- Low latency for immediate feedback sounds
- Per clarification: sound effects only (no music)
- Required sounds: fire, hit_correct, hit_wrong, obstacle_destroy

**Alternatives Considered**:
| Alternative | Rejected Because |
|-------------|------------------|
| Howler.js | Extra dependency for simple use case |
| HTML5 Audio elements | Higher latency, less control |

**Implementation Notes**:
```javascript
const audioContext = new AudioContext();
const sounds = {};

async function loadSound(name, url) {
  const response = await fetch(url);
  const buffer = await response.arrayBuffer();
  sounds[name] = await audioContext.decodeAudioData(buffer);
}

function playSound(name) {
  const source = audioContext.createBufferSource();
  source.buffer = sounds[name];
  source.connect(audioContext.destination);
  source.start();
}
```

---

## 6. Educational Content Data Structure

**Decision**: Separate JSON files for levels, challenges, and feedback with RFC/IANA source citations

**Rationale**:
- Constitution Principle IV: "All port/protocol data MUST live in auditable JSON data files"
- Every entry includes `source` field for verification
- Decouples content authoring from code changes
- Enables community contributions and auditing

**Schema Design**:

### challenges.json
```json
{
  "challenges": [
    {
      "id": "https",
      "service": "HTTPS",
      "description": "Secure Web Traffic",
      "port": 443,
      "protocol": "TCP",
      "source": "RFC 2818, IANA Service Name Registry",
      "hint": "The 'S' stands for Secure. Used for encrypted web browsing.",
      "wrongProtocolFeedback": "HTTPS requires reliable delivery. TCP ensures all data arrives intact.",
      "wrongPortFeedback": {
        "80": "Port 80 is HTTP (unencrypted). HTTPS uses 443.",
        "22": "Port 22 is SSH. HTTPS uses port 443.",
        "default": "HTTPS uses port 443 for secure web traffic."
      }
    }
  ]
}
```

### levels.json
```json
{
  "levels": [
    {
      "id": "level-01",
      "title": "Web Basics",
      "description": "Learn HTTP and HTTPS ports",
      "theme": "datacenter",
      "obstacles": [
        { "challengeId": "http", "position": [10, 0, 0] },
        { "challengeId": "https", "position": [25, 0, 5] }
      ],
      "decoyCount": 4
    }
  ]
}
```

---

## 7. Decoy Port Selection

**Decision**: Random selection from well-known ports (0-1023) excluding correct answer

**Rationale**:
- Per clarification: "Random well-known ports from the 0-1023 range"
- Avoids semantic clustering that might give away answers
- Simple to implement without complex logic

**Implementation Notes**:
```javascript
function generateDecoys(correctPort, count = 4) {
  const wellKnownPorts = [20, 21, 22, 23, 25, 53, 80, 110, 143, 443, 465, 587, 993, 995];
  const available = wellKnownPorts.filter(p => p !== correctPort);
  return shuffle(available).slice(0, count);
}
```

---

## 8. Timer and Freeze System

**Decision**: 30-second countdown with visual display, resets on timeout (no penalty)

**Rationale**:
- Per spec FR-005: "freeze tank movement for 30 seconds"
- Per edge case: "timer resets, player may try again without penalty"
- Visual countdown keeps player aware of time

**Implementation Notes**:
- Use `requestAnimationFrame` for smooth countdown display
- Store `freezeStartTime` and calculate remaining time each frame
- On timeout: reset timer, show encouraging message, allow retry

---

## 9. No-Build Development Approach

**Decision**: Vanilla ES modules loaded directly in browser, no bundler

**Rationale**:
- Per PLAN.md: "After building I want to be able to launch the game and play"
- Users can clone and open index.html directly
- Modern browsers support ES modules natively
- Reduces setup friction for contributors

**Implementation Notes**:
- Use `<script type="module" src="main.js">` in index.html
- Three.js loaded from CDN
- Local development via `python -m http.server` or VS Code Live Server

---

## 10. Browser Compatibility

**Decision**: Target ES2020+ browsers (Chrome 80+, Firefox 74+, Safari 14+, Edge 80+)

**Rationale**:
- Per spec assumptions: "modern desktop web browsers"
- ES2020 provides optional chaining, nullish coalescing, dynamic imports
- No transpilation needed for target audience

**Not Supported**:
- Internet Explorer (EOL)
- Mobile browsers (out of scope for v1)
- Browsers without WebGL support

---

## Summary of Key Decisions

| Area | Decision |
|------|----------|
| 3D Rendering | Three.js r150+ via CDN |
| Rail Movement | CatmullRomCurve3 spline interpolation |
| Challenge Flow | Two-step: protocol keypress → port shooting |
| Hit Detection | Three.js Raycaster |
| Audio | Web Audio API, 4 sound effects |
| Data Format | JSON with RFC/IANA sources |
| Decoy Selection | Random from well-known ports |
| Timer | 30s countdown, reset on timeout |
| Build System | None (vanilla ES modules) |
| Browsers | ES2020+ desktop browsers |
