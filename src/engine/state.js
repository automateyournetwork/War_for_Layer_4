/**
 * Game State Management
 * Handles game states, session data, and challenge states
 */

import { GameEvents } from '../utils/events.js';

/**
 * Game states enum
 */
export const GameState = Object.freeze({
    LOADING: 'LOADING',
    MENU: 'MENU',
    PLAYING: 'PLAYING',
    FROZEN: 'FROZEN',
    PAUSED: 'PAUSED',
    LEVEL_COMPLETE: 'LEVEL_COMPLETE'
});

/**
 * Challenge phases enum
 */
export const ChallengePhase = Object.freeze({
    INACTIVE: 'INACTIVE',
    AWAITING_PROTOCOL: 'AWAITING_PROTOCOL',
    AWAITING_PORT: 'AWAITING_PORT',
    RESOLVED: 'RESOLVED'
});

/**
 * Challenge state - tracks current challenge progress
 */
export const challengeState = {
    phase: ChallengePhase.INACTIVE,
    currentChallenge: null,
    selectedProtocol: null,
    selectedPort: null,
    decoyPorts: [],
    timeRemaining: 0,
    startTime: 0,
    triesRemaining: 3
};

/**
 * Game session - tracks overall session progress
 */
export const gameSession = {
    state: GameState.LOADING,
    currentLevelId: null,
    currentObstacleIndex: 0,
    score: 0,
    totalAttempts: 0,
    correctAttempts: 0,
    perfectStreak: 0,
    levelStartTime: 0,
    challengeState: challengeState,
    // Troubled ports tracking - ports where player made errors
    troubledPorts: {},
    // Session history
    attemptHistory: []
};

/**
 * Reset challenge state to initial values
 */
export function resetChallengeState() {
    challengeState.phase = ChallengePhase.INACTIVE;
    challengeState.currentChallenge = null;
    challengeState.selectedProtocol = null;
    challengeState.selectedPort = null;
    challengeState.decoyPorts = [];
    challengeState.timeRemaining = 0;
    challengeState.startTime = 0;
    challengeState.triesRemaining = 3;
}

/**
 * Reset session to initial values
 */
export function resetSession() {
    gameSession.state = GameState.MENU;
    gameSession.currentLevelId = null;
    gameSession.currentObstacleIndex = 0;
    gameSession.score = 0;
    gameSession.totalAttempts = 0;
    gameSession.correctAttempts = 0;
    gameSession.perfectStreak = 0;
    gameSession.levelStartTime = 0;
    gameSession.troubledPorts = {};
    gameSession.attemptHistory = [];
    resetChallengeState();
}

/**
 * Transition to a new game state
 * @param {string} newState - Target state from GameState enum
 */
export function transitionTo(newState) {
    const oldState = gameSession.state;

    // Validate state transition
    if (!Object.values(GameState).includes(newState)) {
        console.error(`Invalid state: ${newState}`);
        return;
    }

    gameSession.state = newState;
    GameEvents.emit('state:change', { from: oldState, to: newState });
}

/**
 * Start a new challenge
 * @param {object} challenge - Challenge object from challenges.json
 * @param {number[]} decoys - Array of decoy port numbers
 */
export function startChallenge(challenge, decoys) {
    challengeState.phase = ChallengePhase.AWAITING_PROTOCOL;
    challengeState.currentChallenge = challenge;
    challengeState.selectedProtocol = null;
    challengeState.selectedPort = null;
    challengeState.decoyPorts = decoys;
    challengeState.startTime = Date.now();
    challengeState.timeRemaining = 30; // 30 seconds per challenge
    challengeState.triesRemaining = 3; // 3 tries per challenge

    transitionTo(GameState.FROZEN);
    GameEvents.emit('challenge:start', { challenge, decoys, tries: 3 });
}

/**
 * Select protocol for current challenge
 * @param {string} protocol - 'TCP' or 'UDP'
 */
export function selectProtocol(protocol) {
    if (challengeState.phase !== ChallengePhase.AWAITING_PROTOCOL) {
        return;
    }

    challengeState.selectedProtocol = protocol;
    challengeState.phase = ChallengePhase.AWAITING_PORT;

    GameEvents.emit('challenge:protocolSelected', { protocol });
}

/**
 * Submit port selection and evaluate the answer
 * @param {number} port - Selected port number
 * @returns {object} Result of the challenge attempt
 */
export function submitPort(port) {
    if (challengeState.phase !== ChallengePhase.AWAITING_PORT) {
        return null;
    }

    challengeState.selectedPort = port;

    const challenge = challengeState.currentChallenge;
    const protocolCorrect = challengeState.selectedProtocol === challenge.protocol;
    const portCorrect = port === challenge.port;

    gameSession.totalAttempts++;

    const result = {
        success: protocolCorrect && portCorrect,
        protocolCorrect,
        portCorrect,
        selectedProtocol: challengeState.selectedProtocol,
        selectedPort: port,
        correctProtocol: challenge.protocol,
        correctPort: challenge.port,
        challenge,
        timeSpent: (Date.now() - challengeState.startTime) / 1000,
        triesRemaining: challengeState.triesRemaining
    };

    if (result.success) {
        challengeState.phase = ChallengePhase.RESOLVED;
        gameSession.correctAttempts++;
        gameSession.perfectStreak++;
        gameSession.score += calculateScore(result.timeSpent, gameSession.perfectStreak);
    } else {
        gameSession.perfectStreak = 0;
        // Track troubled port
        trackTroubledPort(challenge.port, challenge.id);

        // Decrement tries
        challengeState.triesRemaining--;
        result.triesRemaining = challengeState.triesRemaining;

        if (challengeState.triesRemaining <= 0) {
            // Out of tries - tank explodes!
            challengeState.phase = ChallengePhase.RESOLVED;
            result.tankExploded = true;
            GameEvents.emit('tank:explode', { challenge, result });
        }
        // Otherwise allow retry (don't change phase)
    }

    // Record attempt in history
    gameSession.attemptHistory.push({
        challengeId: challenge.id,
        port: challenge.port,
        protocol: challenge.protocol,
        success: result.success,
        selectedPort: port,
        selectedProtocol: challengeState.selectedProtocol,
        timeSpent: result.timeSpent
    });

    GameEvents.emit('challenge:resolved', result);
    return result;
}

/**
 * Calculate score based on time and streak
 * @param {number} timeSpent - Seconds spent on challenge
 * @param {number} streak - Current perfect streak
 * @returns {number} Score points
 */
function calculateScore(timeSpent, streak) {
    const baseScore = 100;
    const timeBonus = Math.max(0, Math.floor((30 - timeSpent) * 3));
    const streakBonus = streak * 10;
    return baseScore + timeBonus + streakBonus;
}

/**
 * Handle challenge timeout
 */
export function timeoutChallenge() {
    if (challengeState.phase === ChallengePhase.INACTIVE ||
        challengeState.phase === ChallengePhase.RESOLVED) {
        return;
    }

    challengeState.phase = ChallengePhase.RESOLVED;
    gameSession.totalAttempts++;
    gameSession.perfectStreak = 0;

    const result = {
        success: false,
        timeout: true,
        challenge: challengeState.currentChallenge,
        correctProtocol: challengeState.currentChallenge.protocol,
        correctPort: challengeState.currentChallenge.port
    };

    GameEvents.emit('challenge:timeout', result);
}

/**
 * Complete the current challenge and advance
 */
export function advanceToNextObstacle() {
    gameSession.currentObstacleIndex++;
    resetChallengeState();
    transitionTo(GameState.PLAYING);
    GameEvents.emit('obstacle:advance', { index: gameSession.currentObstacleIndex });
}

/**
 * Complete the current level
 */
export function completeLevel() {
    const levelTime = (Date.now() - gameSession.levelStartTime) / 1000;
    const accuracy = gameSession.totalAttempts > 0
        ? Math.round((gameSession.correctAttempts / gameSession.totalAttempts) * 100)
        : 0;

    const summary = {
        levelId: gameSession.currentLevelId,
        score: gameSession.score,
        time: levelTime,
        accuracy,
        totalAttempts: gameSession.totalAttempts,
        correctAttempts: gameSession.correctAttempts
    };

    transitionTo(GameState.LEVEL_COMPLETE);
    GameEvents.emit('level:complete', summary);
}

/**
 * Check if the current level is complete
 * @param {number} totalObstacles - Total obstacles in level
 * @returns {boolean} True if level is complete
 */
export function isLevelComplete(totalObstacles) {
    return gameSession.currentObstacleIndex >= totalObstacles;
}

/**
 * Get current accuracy percentage
 * @returns {number} Accuracy as percentage (0-100)
 */
export function getAccuracy() {
    if (gameSession.totalAttempts === 0) return 100;
    return Math.round((gameSession.correctAttempts / gameSession.totalAttempts) * 100);
}

/**
 * Track a troubled port (port where player made an error)
 * @param {number} port - Port number
 * @param {string} challengeId - Challenge ID
 */
function trackTroubledPort(port, challengeId) {
    if (!gameSession.troubledPorts[port]) {
        gameSession.troubledPorts[port] = {
            count: 0,
            challenges: []
        };
    }
    gameSession.troubledPorts[port].count++;
    if (!gameSession.troubledPorts[port].challenges.includes(challengeId)) {
        gameSession.troubledPorts[port].challenges.push(challengeId);
    }
}

/**
 * Get most troubled ports (sorted by error count)
 * @param {number} limit - Maximum number to return
 * @returns {object[]} Array of troubled port data
 */
export function getTroubledPorts(limit = 5) {
    return Object.entries(gameSession.troubledPorts)
        .map(([port, data]) => ({ port: parseInt(port), ...data }))
        .sort((a, b) => b.count - a.count)
        .slice(0, limit);
}

/**
 * Get session statistics summary
 * @returns {object} Session statistics
 */
export function getSessionStats() {
    return {
        score: gameSession.score,
        totalAttempts: gameSession.totalAttempts,
        correctAttempts: gameSession.correctAttempts,
        accuracy: getAccuracy(),
        perfectStreak: gameSession.perfectStreak,
        troubledPorts: getTroubledPorts(3),
        attemptHistory: [...gameSession.attemptHistory]
    };
}
