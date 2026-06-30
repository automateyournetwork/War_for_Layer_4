# Plan — Port Breaker technical implementation

## Vision
Build a compact single-page 3D game where the player controls a tank moving forward along a fixed rail through a hostile map. At each obstacle, the game pauses for 30 seconds so the player can aim and shoot. The player must interpret a protocol challenge, identify whether it refers to TCP or UDP, and then hit the correct port number from a shuffled set of options. Success clears the obstacle and continues the run; failure leaves the obstacle in place until the correct answer is selected.

## Tech stack
- HTML, CSS, and JavaScript
- THREE.js for the 3D scene, tank movement, rail-based navigation, obstacle placement, aiming, and shooting
- Research reference: https://github.com/mrdoob/three.js/
- A single HTML entry point with linked CSS and JavaScript modules
- All level content stored in /data/levels.json as structured, auditable data
- Local storage for save progress and high scores, with no backend or account system
- No canvas API required for the core experience; the game is rendered through Three.js

## Architecture

### File structure
/
├── index.html
├── style.css
├── main.js                  # boots the game, wires the scene, and routes UI states
├── /engine
│   ├── rail.js              # rail path logic and forward movement
│   ├── combat.js            # freeze timing, aiming, shooting, and hit resolution
│   ├── challenge.js         # protocol and port prompt generation and validation
│   └── state.js             # game state, progression, and save/load handling
├── /views
│   ├── hud.js               # on-screen prompt, countdown, and feedback UI
│   ├── gameplay.js          # primary 3D gameplay loop and scene orchestration
│   └── summary.js           # level recap and progression summary
└── /data
    └── levels.json          # all levels, obstacles, prompt text, answer sets, and feedback

### Gameplay loop
1. The tank begins moving along a predefined rail through a 3D map.
2. An obstacle appears ahead and blocks progress.
3. The game freezes the movement for 30 seconds so the player can aim and shoot.
4. A prompt appears asking the player to identify the correct protocol and port target.
5. The correct port number is displayed among shuffled decoys so it cannot be guessed by position alone.
6. The player fires at the chosen target.
7. If the shot is correct, the obstacle is destroyed and movement resumes.
8. If the shot is incorrect, the obstacle remains active and the player must retry.

### Challenge system
- The challenge system is the single source of truth for whether an answer is correct.
- It validates both the protocol choice and the selected port value.
- It keeps all challenge content data-driven so new levels can be added by editing JSON.
- Prompt wording should be clear, concise, and visually tied to the obstacle being targeted.

### levels.json schema (one level)
{
  "id": "level-01",
  "title": "First Contact",
  "scene": {
    "environment": "desert",
    "theme": "industrial"
  },
  "rail": ["checkpoint-1", "checkpoint-2", "checkpoint-3"],
  "obstacles": [
    {
      "id": "obs-01",
      "type": "barrier",
      "prompt": "Is this service TCP or UDP?",
      "challenge": "tcp",
      "options": [22, 53, 80, 443],
      "correctPort": 443,
      "feedback": "HTTPS uses TCP on port 443."
    }
  ],
  "freezeDuration": 30,
  "successMessage": "Obstacle destroyed. The tank advances."
}

## Implementation milestones
- Create the basic Three.js scene with a tank, rail path, and simple obstacle objects.
- Implement movement along the rail and a paused combat state at obstacles.
- Build the challenge UI and logic for selecting TCP or UDP and the correct port.
- Add hit detection, scoring feedback, and level progression.
- Add save data and simple replayability through levels or score tracking.

## What I am deliberately not building in v1
- Multiplayer or online leaderboards
- Free-roam movement outside the rail path
- Real network traffic or live service simulation
- A visual level editor; levels will be authored directly in JSON

## Definition of done for each level
- The tank can move along the rail and reach the next obstacle without breaking the flow.
- A 30-second pause appears reliably when an obstacle is reached.
- The player can identify the correct protocol and port challenge and destroy the obstacle.
- Incorrect shots provide clear feedback and do not advance the level.
- The level is playable start to finish with a clear win condition.

## IMPORTANT -- 

After building I want to be able to launch the game and play the game. I need you compile it in way that after we are done I can play it and other people can clone and install and play it too