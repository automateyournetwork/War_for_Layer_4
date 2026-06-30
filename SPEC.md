# Spec — Port Breaker: a rail-based 3D tank learning game

## What I want to build
A 3D tank game where the player advances through a map on a fixed rail. The tank moves forward automatically, and the player must overcome obstacles that appear in the path. Each obstacle is a barrier, wall, or gate that can only be destroyed by identifying the correct network challenge. The player must determine whether the obstacle represents TCP or UDP, then shoot the correct port number from a set of shuffled options. The correct port is mixed with other port numbers so the player must read the prompt carefully and select the right target.

## Why this exists
Protocol and port knowledge is often abstract and easy to forget because it is usually learned passively. Turning that knowledge into a fast-paced, visual action experience makes it easier to remember and apply. The game creates a memorable loop where the player learns by reacting to obstacles in real time.

## Core learning outcomes
By completing the game, a player should be able to:
- Distinguish between TCP and UDP
- Match a protocol challenge to the correct port number
- Recognize that ports are numeric identifiers used by networked services
- Respond quickly when protocol and port information is presented in a shuffled format
- Build familiarity with common networking terms through repeated gameplay

## Gameplay loop
1. The player controls a tank moving forward along a predetermined rail through a 3D map.
2. The tank encounters a barrier, wall, or gate that blocks progress.
3. The game presents a protocol/port challenge tied to that obstacle, such as identifying whether the target is TCP or UDP and then selecting the correct port number.
4. The correct port number is shuffled with several decoy ports to prevent guessing by position alone.
5. When the obstacle is reached, the game freezes for 30 seconds so the player can aim and shoot without the tank moving.
6. The player must fire at the correct target to destroy the obstacle and continue.
7. If the player shoots the wrong target, the obstacle remains active and the tank cannot advance until the correct choice is made.
8. After a successful shot, the tank resumes movement and the next obstacle appears.

## Core mechanics
- The game is rail-based, so the player progresses along a guided path rather than roaming freely.
- The experience is presented in 3D, with the player aiming and firing through the tank turret.
- Obstacles appear as barriers, walls, or defensive gates that must be destroyed to continue.
- Each obstacle should clearly present a protocol/port challenge so the player understands what must be targeted.
- The correct port number must be mixed with other port numbers so the player must identify it intentionally.
- The game pauses movement for 30 seconds at each obstacle, creating a controlled window for aiming and shooting.
- The experience should feel tense, readable, and rewarding, with clear feedback for correct and incorrect shots.

## Content scope (version 1)
- A short campaign of levels, each introducing a new set of protocol/port challenges
- A mix of familiar and misleading port values so the player must read carefully
- Repeated encounters that require identifying TCP versus UDP and selecting the correct port
- Clear visual feedback when an obstacle is destroyed or remains intact
- No real network traffic or external connectivity required

## What the game explicitly does not do
- It does not simulate a real network stack or live packet exchange
- It does not require the player to configure actual devices or services
- It does not include multiplayer or online competition in version 1
- It does not use AI-generated challenges; all content is hand-authored and designed for clarity