<!--
  ============================================================================
  SYNC IMPACT REPORT
  ============================================================================
  Version Change: N/A → 1.0.0 (Initial ratification)

  Modified Principles: N/A (Initial creation)

  Added Sections:
    - Core Principles (5 principles)
    - Educational Integrity Standards
    - Game Development Standards
    - Governance

  Removed Sections: N/A (Initial creation)

  Templates Requiring Updates:
    ✅ .specify/templates/plan-template.md - Constitution Check section compatible
    ✅ .specify/templates/spec-template.md - Requirements format compatible
    ✅ .specify/templates/tasks-template.md - Phase structure compatible

  Deferred TODOs: None
  ============================================================================
-->

# War for Layer 4 Constitution

## Core Principles

### I. Educational Correctness (NON-NEGOTIABLE)

The game MUST never present incorrect networking information. Every TCP/UDP port
combination, protocol behavior, and networking concept MUST be deterministically
correct. The ground truth for all port assignments MUST reference IANA registry
or authoritative RFCs. When a player shoots at port 443, the game MUST know this
is HTTPS over TCP—no ambiguity, no approximations.

**Rationale**: This is an educational tool first. A player who learns incorrect
port numbers or protocol behaviors carries that misinformation into their career.
The game teaches or it fails.

### II. Progression Through Mastery

Players MUST demonstrate understanding to advance along the rail. No "skip level"
mechanics. No difficulty reduction after repeated failures. If a player cannot
identify the correct TCP/UDP port combination for a given service, they practice
until they can. The tank only moves forward when knowledge is proven.

**Rationale**: Completion without comprehension is worthless. The rail metaphor
reinforces linear progression through layered networking concepts.

### III. Immediate Explanatory Feedback

Every incorrect shot MUST trigger feedback explaining:
- What the player fired (e.g., "You fired UDP 80")
- Why it's wrong (e.g., "HTTP uses TCP, not UDP")
- What the correct answer is (e.g., "HTTP uses TCP port 80")
- A brief conceptual anchor (e.g., "TCP provides reliable delivery needed for web pages")

**Rationale**: Wrong answers without explanation create frustration. Wrong answers
with explanation create learning moments.

### IV. Data-Driven Content

All port/protocol data MUST live in auditable JSON data files, not hardcoded in
game logic. Every entry MUST include a `source` field referencing RFC number or
IANA registry. Adding new levels or port challenges means editing data files, not
modifying Three.js rendering code.

```json
{
  "service": "HTTPS",
  "port": 443,
  "protocol": "TCP",
  "source": "RFC 2818, IANA Service Name Registry",
  "hint": "Secure web traffic"
}
```

**Rationale**: Separating content from code enables auditing, community
contributions, and prevents educational errors from hiding in game logic.

### V. Layered Concept Introduction

Networking concepts MUST be introduced in logical order aligned with the OSI/TCP-IP
model. A player MUST NOT encounter transport layer (TCP/UDP) challenges before
understanding that Layer 4 exists. The "Layer 4" in the title is literal—this
game teaches transport layer concepts specifically.

Concept progression:
1. What is a port? (Service addressing)
2. TCP vs UDP (Connection-oriented vs connectionless)
3. Well-known ports (0-1023)
4. Common service-to-port mappings
5. Protocol selection reasoning (why HTTP uses TCP, why DNS uses UDP)

**Rationale**: Layered learning prevents confusion and builds durable mental models.

## Educational Integrity Standards

- No AI-generated or runtime-fetched answers for correctness validation
- No partial credit for "close" answers (port 79 is not "almost" port 80)
- No fuzzy matching that could reinforce misconceptions
- Speed bonuses permitted only where reaction time is educationally relevant
- Every level MUST be completable by reading provided hints—the game teaches

## Game Development Standards

### Technical Requirements
- Three.js for 3D tank and rail rendering
- Browser-based, no installation required
- Keyboard controls for shooting port combinations
- JSON-based level and content data

### UX Requirements
- Clear visual feedback for hit/miss on port combinations
- Tank movement tied to correct answers (rail progression)
- Calm, explanatory tone—never punishing or scolding
- Loading, error, and empty states explicitly designed
- Works on modern desktop browsers

### Code Quality
- Strict separation: rendering logic vs game logic vs educational content
- All factual content auditable via source fields
- Test coverage for port/protocol validation logic
- No hardcoded Q&A in game mechanics

## Governance

This constitution supersedes all other project practices. Amendments require:

1. **Documentation**: Clear description of proposed change
2. **Rationale**: Why the change benefits educational outcomes or development quality
3. **Impact Assessment**: Which existing content/code requires modification
4. **Version Bump**: Following semantic versioning (MAJOR.MINOR.PATCH)
   - MAJOR: Changes to non-negotiable principles
   - MINOR: New principles or sections added
   - PATCH: Clarifications and wording improvements

All pull requests MUST verify compliance with Core Principles. Educational
correctness violations are blocking—no exceptions for "ship it now, fix later."

Complexity beyond these standards MUST be explicitly justified in the relevant
plan or spec document with reference to specific principles requiring the complexity.

**Version**: 1.0.0 | **Ratified**: 2026-06-30 | **Last Amended**: 2026-06-30
