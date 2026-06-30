/**
 * HUD View
 * Handles heads-up display elements during gameplay
 */

import { GameEvents } from '../utils/events.js';
import { gameSession, challengeState, ChallengePhase } from '../engine/state.js';

// DOM Elements
let challengePrompt, protocolIndicator, timerDisplay;
let feedbackPanel, hintPanel, crosshair;
let tcpBtn, udpBtn;

// State
let hintVisible = false;
let timerInterval = null;

/**
 * Initialize HUD elements
 */
export function initHUD() {
    // Get DOM elements
    challengePrompt = document.getElementById('challenge-prompt');
    protocolIndicator = document.getElementById('protocol-indicator');
    timerDisplay = document.getElementById('timer-display');
    feedbackPanel = document.getElementById('feedback-panel');
    hintPanel = document.getElementById('hint-panel');
    crosshair = document.getElementById('crosshair');

    tcpBtn = document.getElementById('tcp-btn');
    udpBtn = document.getElementById('udp-btn');

    // Setup click handlers for protocol buttons
    if (tcpBtn) {
        tcpBtn.addEventListener('click', () => {
            GameEvents.emit('protocol:select', { protocol: 'TCP' });
        });
    }
    if (udpBtn) {
        udpBtn.addEventListener('click', () => {
            GameEvents.emit('protocol:select', { protocol: 'UDP' });
        });
    }

    // Setup event listeners
    setupEventListeners();

    console.log('HUD initialized');
}

/**
 * Setup HUD event listeners
 */
function setupEventListeners() {
    // Challenge events
    GameEvents.on('challenge:start', showChallenge);
    GameEvents.on('challenge:protocolSelected', onProtocolSelected);
    GameEvents.on('challenge:resolved', showResult);
    GameEvents.on('challenge:timeout', showTimeout);

    // HUD toggle events
    GameEvents.on('hud:toggleHint', toggleHint);

    // State changes
    GameEvents.on('state:change', onStateChange);
}

/**
 * Show challenge prompt
 * @param {object} data - Challenge start data
 */
function showChallenge(data) {
    const { challenge, tries } = data;

    // Update challenge prompt
    const serviceNameEl = challengePrompt.querySelector('.service-name');
    const descriptionEl = challengePrompt.querySelector('.description');
    const instructionEl = challengePrompt.querySelector('.instruction');

    if (serviceNameEl) serviceNameEl.textContent = challenge.service;
    if (descriptionEl) descriptionEl.textContent = challenge.description;
    if (instructionEl) instructionEl.textContent = 'Click TCP or UDP, then click the correct port';

    // Show tries remaining
    updateTriesDisplay(tries || 3);

    challengePrompt.classList.add('visible');
    protocolIndicator.classList.add('visible');

    // Reset protocol buttons
    tcpBtn?.classList.remove('active', 'correct', 'wrong');
    udpBtn?.classList.remove('active', 'correct', 'wrong');

    // Hide crosshair until protocol selected
    crosshair?.classList.remove('visible');

    // Update hint
    updateHint(challenge.hint);

    // Start timer
    startTimer(30);
}

/**
 * Handle protocol selection
 * @param {object} data - Protocol selection data
 */
function onProtocolSelected(data) {
    const { protocol } = data;

    // Update button states
    if (protocol === 'TCP') {
        tcpBtn?.classList.add('active');
        udpBtn?.classList.remove('active');
    } else {
        udpBtn?.classList.add('active');
        tcpBtn?.classList.remove('active');
    }

    // Update instruction
    const instructionEl = challengePrompt.querySelector('.instruction');
    if (instructionEl) {
        instructionEl.textContent = 'Aim and fire at the correct port!';
    }

    // Show crosshair
    crosshair?.classList.add('visible');
}

/**
 * Show challenge result
 * @param {object} result - Challenge result data
 */
function showResult(result) {
    // Update tries display
    if (result.triesRemaining !== undefined) {
        updateTriesDisplay(result.triesRemaining);
    }

    // If not success and still have tries, allow retry
    if (!result.success && result.triesRemaining > 0) {
        // Show feedback briefly but don't end challenge
        showFeedback(result);

        setTimeout(() => {
            hideFeedback();
        }, 1500);
        return;
    }

    // Stop timer
    stopTimer();

    // Update protocol buttons to show correctness
    if (result.protocolCorrect) {
        if (result.selectedProtocol === 'TCP') {
            tcpBtn?.classList.add('correct');
        } else {
            udpBtn?.classList.add('correct');
        }
    } else {
        if (result.selectedProtocol === 'TCP') {
            tcpBtn?.classList.add('wrong');
        } else {
            udpBtn?.classList.add('wrong');
        }
    }

    // Show feedback
    showFeedback(result);

    // Hide crosshair
    crosshair?.classList.remove('visible');

    // Hide tries display
    hideTriesDisplay();

    // Auto-advance after delay
    setTimeout(() => {
        hideFeedback();
        hideChallenge();
    }, 3000);
}

/**
 * Encouraging messages for timeout
 */
const ENCOURAGING_MESSAGES = [
    "No worries! Now you know for next time.",
    "Learning happens! This one will stick now.",
    "Don't give up! Every port expert started somewhere.",
    "Take your time to remember this one!",
    "You've got this! Practice makes perfect."
];

/**
 * Show timeout feedback
 * @param {object} result - Timeout result data
 */
function showTimeout(result) {
    stopTimer();

    const { challenge } = result;

    feedbackPanel.classList.remove('success');
    feedbackPanel.classList.add('visible');

    const titleEl = feedbackPanel.querySelector('.feedback-title');
    const messageEl = feedbackPanel.querySelector('.feedback-message');
    const conceptEl = feedbackPanel.querySelector('.concept-anchor');

    // Random encouraging message
    const encouragement = ENCOURAGING_MESSAGES[
        Math.floor(Math.random() * ENCOURAGING_MESSAGES.length)
    ];

    if (titleEl) titleEl.textContent = "Time's Up!";
    if (messageEl) {
        messageEl.textContent = `${challenge.service} uses ${challenge.protocol} on port ${challenge.port}. ${encouragement}`;
    }
    if (conceptEl) conceptEl.textContent = challenge.conceptAnchor;

    crosshair?.classList.remove('visible');

    setTimeout(() => {
        hideFeedback();
        hideChallenge();
    }, 3500);
}

/**
 * Show feedback panel
 * @param {object} result - Challenge result
 */
function showFeedback(result) {
    const { challenge, success, protocolCorrect, portCorrect, selectedPort } = result;

    feedbackPanel.classList.toggle('success', success);
    feedbackPanel.classList.add('visible');

    const titleEl = feedbackPanel.querySelector('.feedback-title');
    const messageEl = feedbackPanel.querySelector('.feedback-message');
    const conceptEl = feedbackPanel.querySelector('.concept-anchor');

    if (success) {
        if (titleEl) titleEl.textContent = 'Perfect Shot!';
        if (messageEl) {
            messageEl.textContent = `Correct! ${challenge.service} uses ${challenge.protocol} on port ${challenge.port}.`;
        }
    } else if (protocolCorrect && !portCorrect) {
        if (titleEl) titleEl.textContent = 'Right Protocol, Wrong Port';
        const portFeedback = challenge.wrongPortFeedback[selectedPort] || challenge.wrongPortFeedback.default;
        if (messageEl) messageEl.textContent = portFeedback;
    } else if (!protocolCorrect && portCorrect) {
        if (titleEl) titleEl.textContent = 'Wrong Protocol';
        if (messageEl) messageEl.textContent = challenge.wrongProtocolFeedback;
    } else {
        if (titleEl) titleEl.textContent = 'Incorrect';
        if (messageEl) {
            messageEl.textContent = `${challenge.service} uses ${challenge.protocol} on port ${challenge.port}. ${challenge.wrongProtocolFeedback}`;
        }
    }

    if (conceptEl) conceptEl.textContent = challenge.conceptAnchor;
}

/**
 * Hide feedback panel
 */
function hideFeedback() {
    feedbackPanel.classList.remove('visible', 'success');
}

/**
 * Hide challenge prompt and indicators
 */
function hideChallenge() {
    challengePrompt.classList.remove('visible');
    protocolIndicator.classList.remove('visible');
    hintPanel.classList.remove('visible');
    hintVisible = false;
    hideTriesDisplay();
}

/**
 * Update hint text
 * @param {string} hint - Hint text
 */
function updateHint(hint) {
    const hintTextEl = hintPanel.querySelector('.hint-text');
    if (hintTextEl) {
        hintTextEl.textContent = hint;
    }
}

/**
 * Toggle hint visibility
 */
function toggleHint() {
    hintVisible = !hintVisible;
    hintPanel.classList.toggle('visible', hintVisible);
}

/**
 * Start countdown timer
 * @param {number} seconds - Time in seconds
 */
function startTimer(seconds) {
    let remaining = seconds;

    updateTimerDisplay(remaining);
    timerDisplay.classList.add('visible');
    timerDisplay.classList.remove('warning', 'critical');

    timerInterval = setInterval(() => {
        remaining--;
        updateTimerDisplay(remaining);

        // Update timer styling
        if (remaining <= 5) {
            timerDisplay.classList.add('critical');
        } else if (remaining <= 10) {
            timerDisplay.classList.add('warning');
        }

        // Timeout
        if (remaining <= 0) {
            stopTimer();
            GameEvents.emit('challenge:timeout', {
                challenge: challengeState.currentChallenge
            });
        }
    }, 1000);
}

/**
 * Stop countdown timer
 */
function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    timerDisplay.classList.remove('visible', 'warning', 'critical');
}

/**
 * Update timer display
 * @param {number} seconds - Remaining seconds
 */
function updateTimerDisplay(seconds) {
    if (!timerDisplay) return;
    timerDisplay.textContent = seconds.toString().padStart(2, '0');
}

/**
 * Handle state changes
 * @param {object} data - State change data
 */
function onStateChange(data) {
    const { to } = data;

    if (to === 'MENU' || to === 'LEVEL_COMPLETE') {
        hideChallenge();
        hideFeedback();
        stopTimer();
    }
}

/**
 * Update HUD (called each frame)
 * @param {number} deltaTime - Time since last frame
 */
export function updateHUD(deltaTime) {
    // Update crosshair position if needed
    // Currently handled by CSS positioning
}

/**
 * Show score popup
 * @param {number} points - Points earned
 * @param {boolean} streak - Is part of streak
 */
export function showScorePopup(points, streak = false) {
    const popup = document.createElement('div');
    popup.className = 'score-popup';
    popup.textContent = `+${points}`;

    if (streak) {
        popup.classList.add('streak');
    }

    document.body.appendChild(popup);

    // Animate and remove
    setTimeout(() => popup.remove(), 1000);
}

/**
 * Update tries remaining display
 * @param {number} tries - Tries remaining
 */
function updateTriesDisplay(tries) {
    let triesEl = document.getElementById('tries-display');

    if (!triesEl) {
        // Create tries display element
        triesEl = document.createElement('div');
        triesEl.id = 'tries-display';
        document.getElementById('hud').appendChild(triesEl);
    }

    // Show hearts for tries
    triesEl.innerHTML = '❤️'.repeat(tries) + '🖤'.repeat(3 - tries);
    triesEl.classList.add('visible');
}

/**
 * Hide tries display
 */
function hideTriesDisplay() {
    const triesEl = document.getElementById('tries-display');
    if (triesEl) {
        triesEl.classList.remove('visible');
    }
}
