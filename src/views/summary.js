/**
 * Summary View
 * Displays level completion statistics
 */

import { GameEvents } from '../utils/events.js';

let summaryScreen = null;
let summaryStats = null;
let returnBtn = null;

/**
 * Initialize summary screen
 */
export function initSummary() {
    summaryScreen = document.getElementById('summary-screen');
    summaryStats = document.getElementById('summary-stats');
    returnBtn = document.getElementById('return-to-menu');

    if (returnBtn) {
        returnBtn.addEventListener('click', () => {
            GameEvents.emit('summary:returnToMenu');
        });
    }

    // Listen for level complete
    GameEvents.on('level:complete', displaySummary);

    console.log('Summary screen initialized');
}

/**
 * Display level summary
 * @param {object} stats - Level completion statistics
 */
function displaySummary(stats) {
    if (!summaryStats) return;

    const {
        score = 0,
        time = 0,
        accuracy = 0,
        totalAttempts = 0,
        correctAttempts = 0
    } = stats || {};

    // Format time
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    const timeStr = minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;

    // Calculate grade
    const grade = calculateGrade(accuracy, time);

    summaryStats.innerHTML = `
        <div class="stat-row">
            <span class="stat-label">Grade</span>
            <span class="stat-value grade-${grade.toLowerCase()}">${grade}</span>
        </div>
        <div class="stat-row">
            <span class="stat-label">Score</span>
            <span class="stat-value">${score.toLocaleString()}</span>
        </div>
        <div class="stat-row">
            <span class="stat-label">Time</span>
            <span class="stat-value">${timeStr}</span>
        </div>
        <div class="stat-row">
            <span class="stat-label">Accuracy</span>
            <span class="stat-value">${accuracy}%</span>
        </div>
        <div class="stat-row">
            <span class="stat-label">Challenges</span>
            <span class="stat-value">${correctAttempts} / ${totalAttempts}</span>
        </div>
    `;

    // Update title based on performance
    const titleEl = summaryScreen.querySelector('h2');
    if (titleEl) {
        if (accuracy === 100) {
            titleEl.textContent = 'Perfect Clear!';
        } else if (accuracy >= 80) {
            titleEl.textContent = 'Level Complete!';
        } else if (accuracy >= 50) {
            titleEl.textContent = 'Level Cleared';
        } else {
            titleEl.textContent = 'Keep Practicing!';
        }
    }
}

/**
 * Calculate performance grade
 * @param {number} accuracy - Accuracy percentage
 * @param {number} time - Time in seconds
 * @returns {string} Grade (S, A, B, C, D)
 */
function calculateGrade(accuracy, time) {
    if (accuracy === 100 && time < 60) return 'S';
    if (accuracy >= 90) return 'A';
    if (accuracy >= 75) return 'B';
    if (accuracy >= 50) return 'C';
    return 'D';
}

/**
 * Show summary screen
 */
export function showSummary() {
    if (summaryScreen) {
        summaryScreen.classList.remove('hidden');
        returnBtn?.focus();
    }
}

/**
 * Hide summary screen
 */
export function hideSummary() {
    if (summaryScreen) {
        summaryScreen.classList.add('hidden');
    }
}
