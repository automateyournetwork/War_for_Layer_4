# War for Layer 4

An educational 3D tank game that teaches TCP/UDP ports and protocols through engaging gameplay. Navigate your tank along a rail system through a cyber city while shooting the correct protocol and port combinations to defeat network obstacles.

## Game Overview

**War for Layer 4** puts you in control of a tank traveling through a futuristic cyber landscape. As you encounter network service obstacles, you must identify the correct transport protocol (TCP or UDP) and port number to destroy them. Learn essential networking knowledge while having fun!

### Features

- **3D Cyber Environment**: Navigate through a neon-lit cyber city with buildings, server racks, and floating data particles
- **Educational Gameplay**: Learn real-world TCP/UDP ports for common services (HTTP, HTTPS, DNS, SSH, FTP, and more)
- **Multiple Levels**: 6 themed levels progressing from basics to advanced networking concepts
- **Scoring System**: Earn points based on accuracy and speed with streak bonuses
- **3 Tries Per Challenge**: Get multiple attempts before your tank explodes
- **Helpful Feedback**: Learn why answers are correct or incorrect with contextual hints
- **Progress Tracking**: Track completed levels and best scores

## How to Play

### Controls

| Input | Action |
|-------|--------|
| **Mouse Move** | Aim turret at port targets |
| **Left Click** | Fire at selected port |
| **TCP/UDP Buttons** | Click to select protocol before firing |
| **H Key** | Toggle hint display |
| **Space** | Skip to next challenge (after resolution) |
| **Escape** | Return to menu |

### Gameplay Loop

1. Your tank automatically moves along the rail through the cyber city
2. When you encounter an obstacle, read the service description
3. Click **TCP** or **UDP** button to select the protocol
4. Aim your turret and click on the correct port number
5. Get it right to destroy the obstacle and earn points!
6. You have 3 tries per challenge (shown as hearts) - use them wisely!
7. Complete all obstacles to finish the level

## Quick Start

### Prerequisites

- A modern web browser (Chrome, Firefox, Safari, Edge)
- A local web server (required for ES modules)

### Running Locally

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/War_for_Layer_4.git
   cd War_for_Layer_4
   ```

2. Start a local web server:
   ```bash
   # Using Python
   python3 -m http.server 8000

   # Or using Node.js
   npx serve .

   # Or using PHP
   php -S localhost:8000
   ```

3. Open your browser and navigate to:
   ```
   http://localhost:8000
   ```

4. Click "Start Game" and select a level!

## Project Structure

```
War_for_Layer_4/
├── index.html              # Main HTML file
├── main.js                 # Game bootstrap and initialization
├── style.css               # Game styling
├── data/
│   ├── levels.json         # Level definitions and configurations
│   ├── challenges.json     # Network service challenges
│   └── feedback.json       # Educational feedback templates
├── src/
│   ├── engine/
│   │   ├── state.js        # Game state management
│   │   ├── challenge.js    # Challenge selection logic
│   │   ├── combat.js       # Combat and scoring system
│   │   └── rail.js         # Rail path generation
│   ├── views/
│   │   ├── gameplay.js     # Main 3D scene (Three.js)
│   │   ├── hud.js          # Heads-up display
│   │   ├── levelSelect.js  # Level selection screen
│   │   └── summary.js      # Level completion summary
│   ├── utils/
│   │   ├── events.js       # Event system (pub/sub)
│   │   └── dataLoader.js   # JSON data loading
│   └── audio/
│       └── sounds.js       # Web Audio sound effects
└── README.md
```

## Levels

| Level | Theme | Focus |
|-------|-------|-------|
| 1 | **Boot Camp** | HTTP and HTTPS basics |
| 2 | **Remote Access** | SSH, Telnet, remote management |
| 3 | **Data Transfer** | FTP, SFTP, file transfer protocols |
| 4 | **Name Resolution** | DNS and directory services |
| 5 | **Mail Call** | Email protocols (SMTP, POP3, IMAP) |
| 6 | **Full Stack** | Mixed challenges from all categories |

## Educational Content

The game covers essential networking ports including:

| Service | Protocol | Port |
|---------|----------|------|
| HTTP | TCP | 80 |
| HTTPS | TCP | 443 |
| SSH | TCP | 22 |
| FTP | TCP | 21 |
| DNS | UDP | 53 |
| SMTP | TCP | 25 |
| POP3 | TCP | 110 |
| IMAP | TCP | 143 |
| Telnet | TCP | 23 |
| DHCP | UDP | 67/68 |
| SNMP | UDP | 161 |
| NTP | UDP | 123 |
| MySQL | TCP | 3306 |
| PostgreSQL | TCP | 5432 |
| Redis | TCP | 6379 |
| And more... |

## Scoring System

- **Correct Answer**: 100 points base
- **Streak Bonus**: +50 points per consecutive correct answer
- **Time Bonus**: Up to 50 extra points for quick answers
- **First Try Bonus**: Extra points for getting it right on the first attempt

### Accuracy Grades

| Grade | Requirement |
|-------|-------------|
| S | 100% accuracy + under 60 seconds |
| A | 90%+ accuracy |
| B | 75%+ accuracy |
| C | 50%+ accuracy |
| D | Below 50% |

## Technical Details

- **Three.js (r160)**: 3D rendering and scene management
- **OrbitControls**: Free-form camera control
- **Web Audio API**: Sound effects
- **ES Modules**: Modern JavaScript module system
- **Vanilla JavaScript**: No build step required
- **CSS3**: Styling and animations

## Development

### Adding New Challenges

Edit `data/challenges.json` to add new network service challenges:

```json
{
  "id": "new_service",
  "service": "Service Name",
  "port": 1234,
  "protocol": "TCP",
  "description": "What the service does",
  "hint": "Memory aid for the port",
  "conceptAnchor": "Why this protocol is used",
  "wrongProtocolFeedback": "Explanation for wrong protocol",
  "wrongPortFeedback": {
    "default": "Generic wrong port message",
    "8080": "Specific feedback for common mistake"
  }
}
```

### Adding New Levels

Edit `data/levels.json` to create new levels with different obstacle configurations and rail paths.

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

WebGL support required.

## Educational Sources

All port and protocol information is sourced from:
- IANA Service Name and Transport Protocol Port Number Registry
- RFC specifications (referenced in feedback)

## License

MIT License - Educational project for learning network protocols!

---

**Remember**: In networking, Layer 4 (Transport Layer) is where TCP and UDP live. Master the ports through the War for Layer 4!
