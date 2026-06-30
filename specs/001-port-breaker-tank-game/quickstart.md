# Quickstart: Port Breaker Tank Game

**Branch**: `001-port-breaker-tank-game` | **Date**: 2026-06-30

## Prerequisites

- Modern web browser (Chrome 80+, Firefox 74+, Safari 14+, Edge 80+)
- Local HTTP server (for ES module support)
- Text editor

---

## Quick Start (Play the Game)

### Option 1: Python HTTP Server (Recommended)
```bash
# Clone the repository
git clone https://github.com/johncapobianco/War_for_Layer_4.git
cd War_for_Layer_4

# Start local server
python -m http.server 8080

# Open in browser
# Navigate to: http://localhost:8080
```

### Option 2: VS Code Live Server
1. Install "Live Server" extension in VS Code
2. Open project folder
3. Right-click `index.html` → "Open with Live Server"

### Option 3: Node.js http-server
```bash
npx http-server -p 8080
# Navigate to: http://localhost:8080
```

---

## Controls

| Key | Action |
|-----|--------|
| **T** | Select TCP protocol |
| **U** | Select UDP protocol |
| **Arrow Keys** or **Mouse** | Aim turret |
| **Space** | Fire at target |
| **H** | Show/hide hint |
| **Escape** | Pause game |

---

## Project Structure

```
/
├── index.html          # Entry point - open this
├── style.css           # Game styles
├── main.js             # Game bootstrap
├── /src                # Game source code
│   ├── /engine         # Core game logic
│   ├── /views          # UI components
│   ├── /audio          # Sound system
│   └── /utils          # Utilities
├── /data               # Educational content (JSON)
│   ├── challenges.json # Port/protocol challenges
│   └── levels.json     # Level definitions
├── /assets             # 3D models, sounds, textures
└── /tests              # Test files
```

---

## Development Setup

### 1. Clone and Install
```bash
git clone https://github.com/johncapobianco/War_for_Layer_4.git
cd War_for_Layer_4

# Install dev dependencies (for testing only)
npm install
```

### 2. Run Tests
```bash
# Unit tests
npm run test:unit

# Integration tests (requires browser)
npm run test:integration

# Validate challenge data
npm run validate:data
```

### 3. Development Server with Hot Reload
```bash
# Using Vite for development (if configured)
npm run dev

# Or simple HTTP server
python -m http.server 8080
```

---

## Adding New Challenges

### 1. Edit `/data/challenges.json`
```json
{
  "id": "your-new-challenge",
  "service": "SERVICE_NAME",
  "description": "Brief description",
  "port": 12345,
  "protocol": "TCP",
  "source": "RFC XXXX, IANA Service Name Registry",
  "hint": "Educational hint for players",
  "wrongProtocolFeedback": "Explain why the other protocol is wrong",
  "wrongPortFeedback": {
    "80": "Explain why port 80 is wrong",
    "default": "Generic wrong port explanation"
  },
  "conceptAnchor": "Why this protocol/port makes sense"
}
```

### 2. Add to a Level in `/data/levels.json`
```json
{
  "obstacles": [
    { "challengeId": "your-new-challenge", "railPosition": 0.5 }
  ]
}
```

### 3. Validate Data
```bash
npm run validate:data
```

---

## Adding New Levels

### 1. Edit `/data/levels.json`
```json
{
  "id": "level-06",
  "title": "Your Level Title",
  "description": "What players will learn",
  "theme": "datacenter",
  "obstacles": [
    { "challengeId": "existing-challenge-1", "railPosition": 0.2 },
    { "challengeId": "existing-challenge-2", "railPosition": 0.5 },
    { "challengeId": "existing-challenge-3", "railPosition": 0.8 }
  ],
  "railCheckpoints": [
    [0, 0, 0],
    [20, 0, 10],
    [40, 0, 0]
  ],
  "decoyCount": 4
}
```

### 2. Ensure all `challengeId` values exist in `challenges.json`

---

## Constitution Compliance

When adding content, verify:

1. **Educational Correctness**: Every port/protocol MUST be verifiable
   - Include RFC number or IANA registry citation in `source` field

2. **Explanatory Feedback**: Every challenge MUST have:
   - `wrongProtocolFeedback` explaining why the other protocol is wrong
   - `wrongPortFeedback` with specific explanations for common mistakes
   - `conceptAnchor` explaining the "why" behind the correct answer

3. **No Partial Credit**: Port/protocol matching is exact (443 ≠ 444)

4. **Data-Driven**: All changes via JSON files, not JavaScript code

---

## Troubleshooting

### Game doesn't load
- Ensure you're using an HTTP server (not `file://` protocol)
- Check browser console for errors (F12)
- Verify Three.js CDN is accessible

### 3D scene is blank
- Check WebGL support: [get.webgl.org](https://get.webgl.org)
- Try a different browser
- Check for JavaScript errors in console

### Sounds don't play
- Browser may require user interaction first
- Click anywhere on the page, then try again
- Check that `/assets/sounds/` files exist

### Challenge validation fails
- Run `npm run validate:data` to see specific errors
- Ensure `source` field contains "RFC" or "IANA"
- Check that referenced `challengeId` values exist

---

## Browser DevTools Tips

```javascript
// Access game state in console
console.log(window.game.session);

// Skip to specific level
window.game.loadLevel('level-03');

// Test a specific challenge
window.game.testChallenge('https');

// Show all challenges
console.table(window.game.challenges);
```

---

## Performance Profiling

1. Open DevTools → Performance tab
2. Click Record
3. Play through one obstacle encounter
4. Stop recording
5. Check for:
   - Frame rate drops below 60 FPS
   - Long JavaScript tasks
   - Memory leaks between levels

Target: Consistent 60 FPS on mid-range hardware.
