/**
 * Combat Engine
 * Handles protocol selection, aiming, firing, and hit detection
 */

import { GameEvents } from '../utils/events.js';
import {
    gameSession,
    challengeState,
    ChallengePhase,
    selectProtocol,
    submitPort,
    advanceToNextObstacle
} from './state.js';
import { getTargetAtPosition } from '../views/gameplay.js';

// Aiming state
let aimDirection = { x: 0, y: 0 };
let targetAimDirection = { x: 0, y: 0 };
let currentTargetPort = null;
let shotCooldown = 0;
const SHOT_COOLDOWN_TIME = 1.5; // seconds
const AIM_SMOOTHING = 0.15; // Lower = smoother, higher = snappier

// Well-known ports for decoys (excluding common service ports)
const WELL_KNOWN_PORTS = [
    7, 9, 13, 17, 19, 20, 37, 42, 43, 49, 70, 79, 81, 88, 101, 102, 104, 105,
    107, 109, 111, 113, 115, 117, 119, 135, 137, 138, 139, 144, 156, 158, 161,
    162, 170, 179, 194, 199, 201, 209, 210, 213, 220, 256, 259, 264, 280, 311,
    318, 323, 350, 366, 371, 383, 384, 387, 401, 411, 427, 443, 444, 445, 464,
    465, 475, 497, 500, 512, 513, 514, 515, 517, 518, 520, 521, 525, 530, 531,
    532, 533, 540, 543, 544, 546, 547, 548, 554, 556, 560, 561, 563, 587, 591,
    593, 604, 631, 636, 639, 646, 647, 648, 652, 654, 665, 666, 674, 691, 692,
    695, 698, 699, 700, 701, 702, 706, 711, 712, 720, 749, 750, 751, 752, 753,
    754, 760, 765, 767, 775, 777, 780, 781, 782, 783, 800, 801, 808, 843, 847,
    848, 860, 861, 862, 873, 888, 897, 898, 900, 901, 902, 903, 910, 911, 953,
    989, 990, 991, 992, 993, 994, 995, 999, 1001, 1010, 1011, 1012, 1013, 1014,
    1015, 1016, 1017, 1018, 1019, 1020, 1021, 1022, 1023
];

// Used ports (to avoid as decoys)
const SERVICE_PORTS = [21, 22, 23, 25, 53, 67, 68, 69, 80, 110, 123, 143, 161, 389, 443, 465, 587, 636, 993, 995, 3306, 5432, 6379, 27017];

/**
 * Handle protocol input (T or U key)
 * @param {string} protocol - 'TCP' or 'UDP'
 */
export function handleProtocolInput(protocol) {
    if (challengeState.phase !== ChallengePhase.AWAITING_PROTOCOL) {
        return;
    }

    selectProtocol(protocol);
    GameEvents.emit('audio:play', { sound: 'select' });
}

/**
 * Handle aim input (mouse move or arrow keys)
 * @param {object} direction - { x: -1 to 1, y: -1 to 1 }
 */
export function handleAimInput(direction) {
    if (challengeState.phase !== ChallengePhase.AWAITING_PORT) {
        return;
    }

    // Set target direction for smooth interpolation
    targetAimDirection = { ...direction };
}

/**
 * Update aim direction with smooth easing
 * @param {number} deltaTime - Time since last frame
 */
function updateAimSmoothing(deltaTime) {
    // Lerp towards target direction
    aimDirection.x += (targetAimDirection.x - aimDirection.x) * AIM_SMOOTHING;
    aimDirection.y += (targetAimDirection.y - aimDirection.y) * AIM_SMOOTHING;

    // Check what port target is under crosshair
    const target = getTargetAtPosition(aimDirection.x, aimDirection.y);

    if (target && target.port !== currentTargetPort) {
        currentTargetPort = target.port;
        GameEvents.emit('aim:target', { port: target.port, isCorrect: target.isCorrect });
        GameEvents.emit('audio:play', { sound: 'select' });
    } else if (!target && currentTargetPort !== null) {
        currentTargetPort = null;
        GameEvents.emit('aim:clear');
    }
}

/**
 * Handle fire input (space or click)
 */
export function handleFireInput() {
    if (challengeState.phase !== ChallengePhase.AWAITING_PORT) {
        return;
    }

    // Check cooldown
    if (shotCooldown > 0) {
        return;
    }

    if (currentTargetPort === null) {
        // Missed - no target under crosshair
        GameEvents.emit('audio:play', { sound: 'miss' });
        GameEvents.emit('tank:miss');
        shotCooldown = SHOT_COOLDOWN_TIME / 2; // Shorter cooldown for miss
        return;
    }

    // Fire at target
    GameEvents.emit('audio:play', { sound: 'fire' });
    GameEvents.emit('tank:fire', { port: currentTargetPort });

    // Submit the port selection
    const result = submitPort(currentTargetPort);

    if (result) {
        if (result.success) {
            GameEvents.emit('audio:play', { sound: 'hit' });
            GameEvents.emit('tank:hit', result);
        } else {
            GameEvents.emit('audio:play', { sound: 'wrong' });
            GameEvents.emit('obstacle:flash'); // Visual feedback for wrong hit
            shotCooldown = SHOT_COOLDOWN_TIME; // Full cooldown for wrong answer
        }
    }
}

/**
 * Generate decoy ports for a challenge
 * @param {number} correctPort - The correct port (to exclude)
 * @param {number} count - Number of decoys to generate
 * @returns {number[]} Array of decoy port numbers
 */
export function generateDecoys(correctPort, count) {
    const availablePorts = WELL_KNOWN_PORTS.filter(port =>
        port !== correctPort && !SERVICE_PORTS.includes(port)
    );

    // Shuffle and take required count
    const shuffled = [...availablePorts].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
}

/**
 * Update combat system (called each frame)
 * @param {number} deltaTime - Time since last frame
 */
export function updateCombat(deltaTime) {
    // Update shot cooldown
    if (shotCooldown > 0) {
        shotCooldown -= deltaTime;
    }

    // Update aim smoothing when in aiming phase
    if (challengeState.phase === ChallengePhase.AWAITING_PORT) {
        updateAimSmoothing(deltaTime);
    }

    // Update challenge timer
    if (challengeState.phase === ChallengePhase.AWAITING_PROTOCOL ||
        challengeState.phase === ChallengePhase.AWAITING_PORT) {
        updateChallengeTimer(deltaTime);
    }
}

/**
 * Update challenge timer
 * @param {number} deltaTime - Time since last frame
 */
function updateChallengeTimer(deltaTime) {
    challengeState.timeRemaining -= deltaTime;

    if (challengeState.timeRemaining <= 0) {
        // Timer handled by HUD, this is backup
    }
}

/**
 * Check if the selected protocol is correct
 * @returns {boolean} True if correct protocol selected
 */
export function isProtocolCorrect() {
    if (!challengeState.currentChallenge || !challengeState.selectedProtocol) {
        return false;
    }
    return challengeState.selectedProtocol === challengeState.currentChallenge.protocol;
}

/**
 * Get current aim direction
 * @returns {object} Aim direction { x, y }
 */
export function getAimDirection() {
    return { ...aimDirection };
}

/**
 * Get currently targeted port
 * @returns {number|null} Port number or null
 */
export function getCurrentTarget() {
    return currentTargetPort;
}

/**
 * Reset combat state
 */
export function resetCombat() {
    aimDirection = { x: 0, y: 0 };
    currentTargetPort = null;
    shotCooldown = 0;
}

/**
 * Check if shot is on cooldown
 * @returns {boolean} True if on cooldown
 */
export function isOnCooldown() {
    return shotCooldown > 0;
}

/**
 * Get cooldown remaining
 * @returns {number} Remaining cooldown in seconds
 */
export function getCooldownRemaining() {
    return Math.max(0, shotCooldown);
}
