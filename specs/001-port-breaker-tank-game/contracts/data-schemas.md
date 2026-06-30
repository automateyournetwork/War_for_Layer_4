# Data Schemas Contract

**Branch**: `001-port-breaker-tank-game` | **Date**: 2026-06-30

## Overview

JSON Schema definitions for all data files. These schemas enforce Constitution Principle IV (Data-Driven Content) and Principle I (Educational Correctness).

---

## challenges.json Schema

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "Challenges",
  "description": "Educational port/protocol challenges with RFC/IANA sources",
  "type": "object",
  "required": ["challenges"],
  "properties": {
    "challenges": {
      "type": "array",
      "items": { "$ref": "#/definitions/Challenge" },
      "minItems": 1
    }
  },
  "definitions": {
    "Challenge": {
      "type": "object",
      "required": [
        "id", "service", "description", "port", "protocol",
        "source", "hint", "wrongProtocolFeedback", "wrongPortFeedback", "conceptAnchor"
      ],
      "properties": {
        "id": {
          "type": "string",
          "pattern": "^[a-z0-9-]+$",
          "description": "Unique identifier (lowercase, hyphenated)"
        },
        "service": {
          "type": "string",
          "minLength": 1,
          "description": "Service name (e.g., 'HTTPS', 'DNS')"
        },
        "description": {
          "type": "string",
          "minLength": 1,
          "description": "Brief description shown to player"
        },
        "port": {
          "type": "integer",
          "minimum": 0,
          "maximum": 65535,
          "description": "Correct port number"
        },
        "protocol": {
          "type": "string",
          "enum": ["TCP", "UDP"],
          "description": "Correct transport protocol"
        },
        "source": {
          "type": "string",
          "pattern": "(RFC|IANA)",
          "description": "RFC number or IANA registry citation"
        },
        "hint": {
          "type": "string",
          "minLength": 10,
          "description": "Educational hint for players"
        },
        "wrongProtocolFeedback": {
          "type": "string",
          "minLength": 10,
          "description": "Feedback when wrong protocol selected"
        },
        "wrongPortFeedback": {
          "type": "object",
          "required": ["default"],
          "additionalProperties": { "type": "string" },
          "description": "Port-specific feedback messages"
        },
        "conceptAnchor": {
          "type": "string",
          "minLength": 10,
          "description": "Brief explanation of why this protocol/port"
        }
      }
    }
  }
}
```

---

## levels.json Schema

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "Levels",
  "description": "Game level definitions",
  "type": "object",
  "required": ["levels"],
  "properties": {
    "levels": {
      "type": "array",
      "items": { "$ref": "#/definitions/Level" },
      "minItems": 5
    }
  },
  "definitions": {
    "Level": {
      "type": "object",
      "required": ["id", "title", "description", "theme", "obstacles", "railCheckpoints", "decoyCount"],
      "properties": {
        "id": {
          "type": "string",
          "pattern": "^level-[0-9]{2}$",
          "description": "Level identifier (level-01, level-02, etc.)"
        },
        "title": {
          "type": "string",
          "minLength": 1,
          "description": "Display name"
        },
        "description": {
          "type": "string",
          "minLength": 1,
          "description": "Brief description of level content"
        },
        "theme": {
          "type": "string",
          "enum": ["datacenter", "desert", "industrial", "network", "cyber"],
          "description": "Visual theme"
        },
        "obstacles": {
          "type": "array",
          "items": { "$ref": "#/definitions/Obstacle" },
          "minItems": 1
        },
        "railCheckpoints": {
          "type": "array",
          "items": {
            "type": "array",
            "items": { "type": "number" },
            "minItems": 3,
            "maxItems": 3
          },
          "minItems": 2,
          "description": "3D coordinates [x, y, z] for rail path"
        },
        "decoyCount": {
          "type": "integer",
          "minimum": 3,
          "maximum": 5,
          "description": "Number of decoy ports per challenge"
        }
      }
    },
    "Obstacle": {
      "type": "object",
      "required": ["challengeId", "railPosition"],
      "properties": {
        "challengeId": {
          "type": "string",
          "description": "Reference to challenge ID"
        },
        "railPosition": {
          "type": "number",
          "minimum": 0,
          "maximum": 1,
          "description": "Position on rail (0.0 to 1.0)"
        },
        "visualType": {
          "type": "string",
          "enum": ["barrier", "gate", "wall"],
          "default": "barrier"
        }
      }
    }
  }
}
```

---

## feedback.json Schema

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "Feedback Templates",
  "description": "Shared feedback message templates",
  "type": "object",
  "required": ["templates"],
  "properties": {
    "templates": {
      "type": "object",
      "properties": {
        "protocolWrong": {
          "type": "object",
          "properties": {
            "tcpWhenUdp": { "type": "string" },
            "udpWhenTcp": { "type": "string" }
          }
        },
        "portWrong": {
          "type": "object",
          "properties": {
            "nearMiss": { "type": "string" },
            "wrongService": { "type": "string" },
            "default": { "type": "string" }
          }
        },
        "success": {
          "type": "object",
          "properties": {
            "first_try": { "type": "string" },
            "after_errors": { "type": "string" }
          }
        },
        "timeout": {
          "type": "object",
          "properties": {
            "message": { "type": "string" },
            "encouragement": { "type": "string" }
          }
        }
      }
    }
  }
}
```

---

## Validation Script (Conceptual)

```javascript
// /tools/validate-data.js
import Ajv from 'ajv';
import challenges from '../data/challenges.json';
import levels from '../data/levels.json';
import challengeSchema from './schemas/challenges.schema.json';
import levelSchema from './schemas/levels.schema.json';

const ajv = new Ajv();

function validate() {
  // Validate challenges
  const validateChallenges = ajv.compile(challengeSchema);
  if (!validateChallenges(challenges)) {
    console.error('challenges.json validation failed:', validateChallenges.errors);
    process.exit(1);
  }

  // Validate levels
  const validateLevels = ajv.compile(levelSchema);
  if (!validateLevels(levels)) {
    console.error('levels.json validation failed:', validateLevels.errors);
    process.exit(1);
  }

  // Cross-reference: all challengeIds in levels must exist
  const challengeIds = new Set(challenges.challenges.map(c => c.id));
  for (const level of levels.levels) {
    for (const obstacle of level.obstacles) {
      if (!challengeIds.has(obstacle.challengeId)) {
        console.error(`Level ${level.id} references unknown challenge: ${obstacle.challengeId}`);
        process.exit(1);
      }
    }
  }

  // Verify sources contain RFC or IANA
  for (const challenge of challenges.challenges) {
    if (!challenge.source.includes('RFC') && !challenge.source.includes('IANA')) {
      console.error(`Challenge ${challenge.id} missing RFC/IANA source: ${challenge.source}`);
      process.exit(1);
    }
  }

  console.log('✅ All data files valid');
}

validate();
```

---

## Sample Valid Data

### challenges.json (excerpt)
```json
{
  "challenges": [
    {
      "id": "http",
      "service": "HTTP",
      "description": "Web Traffic",
      "port": 80,
      "protocol": "TCP",
      "source": "RFC 2616, IANA Service Name Registry",
      "hint": "The foundation of the web. Unencrypted web traffic.",
      "wrongProtocolFeedback": "HTTP uses TCP to ensure web pages load completely and in order.",
      "wrongPortFeedback": {
        "443": "Port 443 is HTTPS (secure). HTTP uses port 80.",
        "8080": "Port 8080 is an alternate HTTP port. Standard HTTP uses port 80.",
        "default": "HTTP uses port 80 for standard web traffic."
      },
      "conceptAnchor": "TCP guarantees your web page arrives complete, even if packets take different routes."
    },
    {
      "id": "dns-udp",
      "service": "DNS",
      "description": "Domain Name Resolution",
      "port": 53,
      "protocol": "UDP",
      "source": "RFC 1035, IANA Service Name Registry",
      "hint": "Translates domain names to IP addresses. Speed matters here.",
      "wrongProtocolFeedback": "DNS uses UDP for fast lookups. TCP is only used for large responses or zone transfers.",
      "wrongPortFeedback": {
        "80": "Port 80 is HTTP. DNS uses port 53.",
        "443": "Port 443 is HTTPS. DNS uses port 53.",
        "default": "DNS uses port 53 for name resolution."
      },
      "conceptAnchor": "UDP is faster because DNS queries are small and speed matters for every web request."
    }
  ]
}
```

---

## Constitution Compliance Checklist

| Requirement | Schema Enforcement |
|-------------|-------------------|
| RFC/IANA source required | `source` pattern requires "RFC" or "IANA" |
| No hardcoded port data | All data in JSON files |
| Explanatory feedback required | `wrongProtocolFeedback`, `wrongPortFeedback` required |
| Valid port range | `port` constrained to 0-65535 |
| Protocol must be TCP or UDP | `protocol` enum ["TCP", "UDP"] |
