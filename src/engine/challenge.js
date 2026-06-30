/**
 * Challenge System
 * Manages challenge flow, validation, and feedback generation
 */

import { GameEvents } from '../utils/events.js';
import {
    challengeState,
    ChallengePhase,
    selectProtocol,
    submitPort,
    advanceToNextObstacle
} from './state.js';
import { advancePastObstacle } from './rail.js';

// Challenge management
let challenges = [];
let currentLevel = null;

/**
 * Initialize challenge system with loaded challenges
 * @param {object[]} loadedChallenges - Array of challenge objects
 */
export function initChallenges(loadedChallenges) {
    challenges = loadedChallenges;
    console.log(`Challenge system initialized with ${challenges.length} challenges`);
}

/**
 * Get challenge by ID
 * @param {string} challengeId - Challenge ID
 * @returns {object|null} Challenge object
 */
export function getChallengeById(challengeId) {
    return challenges.find(c => c.id === challengeId) || null;
}

/**
 * Get all challenges
 * @returns {object[]} All challenges
 */
export function getAllChallenges() {
    return [...challenges];
}

/**
 * Validate protocol selection
 * @param {string} selectedProtocol - 'TCP' or 'UDP'
 * @param {object} challenge - Challenge object
 * @returns {object} Validation result
 */
export function validateProtocol(selectedProtocol, challenge) {
    const isCorrect = selectedProtocol === challenge.protocol;

    return {
        isCorrect,
        selectedProtocol,
        correctProtocol: challenge.protocol,
        feedback: isCorrect ? null : challenge.wrongProtocolFeedback
    };
}

/**
 * Validate port selection
 * @param {number} selectedPort - Selected port number
 * @param {object} challenge - Challenge object
 * @returns {object} Validation result
 */
export function validatePort(selectedPort, challenge) {
    const isCorrect = selectedPort === challenge.port;

    let feedback = null;
    if (!isCorrect) {
        // Check for specific feedback
        const portFeedback = challenge.wrongPortFeedback || {};
        feedback = portFeedback[selectedPort.toString()] || portFeedback.default;
    }

    return {
        isCorrect,
        selectedPort,
        correctPort: challenge.port,
        feedback
    };
}

/**
 * Process complete challenge attempt
 * @param {string} protocol - Selected protocol
 * @param {number} port - Selected port
 * @param {object} challenge - Challenge object
 * @returns {object} Complete result
 */
export function processAttempt(protocol, port, challenge) {
    const protocolResult = validateProtocol(protocol, challenge);
    const portResult = validatePort(port, challenge);

    const success = protocolResult.isCorrect && portResult.isCorrect;

    return {
        success,
        protocolCorrect: protocolResult.isCorrect,
        portCorrect: portResult.isCorrect,
        selectedProtocol: protocol,
        selectedPort: port,
        correctProtocol: challenge.protocol,
        correctPort: challenge.port,
        protocolFeedback: protocolResult.feedback,
        portFeedback: portResult.feedback,
        conceptAnchor: challenge.conceptAnchor,
        challenge
    };
}

/**
 * Generate feedback message for result
 * @param {object} result - Challenge result
 * @param {object} templates - Feedback templates
 * @returns {string} Formatted feedback message
 */
export function generateFeedbackMessage(result, templates) {
    const { success, protocolCorrect, portCorrect, challenge } = result;

    if (success) {
        return formatTemplate(templates.correctProtocolAndPort, {
            service: challenge.service,
            protocol: challenge.protocol,
            port: challenge.port
        });
    }

    if (protocolCorrect && !portCorrect) {
        return formatTemplate(templates.correctProtocolWrongPort, {
            protocol: result.selectedProtocol,
            service: challenge.service,
            correctPort: challenge.port,
            selectedPort: result.selectedPort
        });
    }

    if (!protocolCorrect && portCorrect) {
        return formatTemplate(templates.wrongProtocolCorrectPort, {
            port: challenge.port,
            service: challenge.service,
            correctProtocol: challenge.protocol,
            selectedProtocol: result.selectedProtocol
        });
    }

    // Both wrong
    return formatTemplate(templates.wrongProtocolWrongPort, {
        service: challenge.service,
        correctProtocol: challenge.protocol,
        correctPort: challenge.port
    });
}

/**
 * Format template string with variables
 * @param {object} template - Template with message property
 * @param {object} vars - Variables to substitute
 * @returns {string} Formatted message
 */
function formatTemplate(template, vars) {
    if (!template || !template.message) return '';

    let message = template.message;
    for (const [key, value] of Object.entries(vars)) {
        message = message.replace(`{${key}}`, value);
    }
    return message;
}

/**
 * Handle successful challenge completion
 * @param {object} result - Challenge result
 */
export function handleSuccess(result) {
    GameEvents.emit('audio:play', { sound: 'hit' });
    GameEvents.emit('challenge:success', result);

    // Advance past obstacle after delay
    setTimeout(() => {
        advancePastObstacle();
    }, 1500);
}

/**
 * Handle failed challenge attempt
 * @param {object} result - Challenge result
 */
export function handleFailure(result) {
    GameEvents.emit('audio:play', { sound: 'wrong' });
    GameEvents.emit('challenge:failure', result);

    // Reset to allow retry (in the current implementation, show feedback then continue)
    // Per spec: incorrect shots show feedback but don't penalize beyond missing time
}

/**
 * Handle challenge timeout
 * @param {object} challenge - Challenge that timed out
 */
export function handleTimeout(challenge) {
    GameEvents.emit('audio:play', { sound: 'timeout' });

    const result = {
        success: false,
        timeout: true,
        challenge,
        correctProtocol: challenge.protocol,
        correctPort: challenge.port,
        conceptAnchor: challenge.conceptAnchor
    };

    GameEvents.emit('challenge:timeout', result);

    // Advance past obstacle after showing timeout feedback
    setTimeout(() => {
        advancePastObstacle();
    }, 3000);
}

/**
 * Get challenges for a specific level
 * @param {object} level - Level data
 * @returns {object[]} Challenges for this level
 */
export function getChallengesForLevel(level) {
    if (!level.obstacles) return [];

    return level.obstacles.map(obstacleId => {
        const challenge = getChallengeById(obstacleId);
        if (!challenge) {
            console.warn(`Challenge not found for obstacle: ${obstacleId}`);
        }
        return challenge;
    }).filter(Boolean);
}

/**
 * Set current level
 * @param {object} level - Level data
 */
export function setCurrentLevel(level) {
    currentLevel = level;
}

/**
 * Get current level
 * @returns {object|null} Current level
 */
export function getCurrentLevel() {
    return currentLevel;
}

/**
 * Setup challenge event listeners
 */
export function setupChallengeEvents() {
    // Listen for challenge resolution
    GameEvents.on('challenge:resolved', (result) => {
        if (result.success) {
            handleSuccess(result);
        } else if (!result.timeout) {
            handleFailure(result);
        }
    });

    // Listen for protocol selection
    GameEvents.on('challenge:protocolSelected', (data) => {
        // Validate immediately and show feedback if wrong
        if (challengeState.currentChallenge) {
            const validation = validateProtocol(
                data.protocol,
                challengeState.currentChallenge
            );

            if (!validation.isCorrect) {
                // Show protocol feedback but allow continuing to port selection
                GameEvents.emit('feedback:show', {
                    type: 'warning',
                    message: validation.feedback
                });
            }
        }
    });
}
