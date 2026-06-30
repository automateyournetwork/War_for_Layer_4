/**
 * Level Select View
 * Handles level selection screen and navigation
 */

import { GameEvents } from '../utils/events.js';

let levelListContainer = null;
let levelSelectScreen = null;
let levels = [];

/**
 * Initialize level select screen
 * @param {object[]} levelData - Array of level objects
 */
export function initLevelSelect(levelData) {
    levels = levelData;
    levelSelectScreen = document.getElementById('level-select-screen');
    levelListContainer = document.getElementById('level-list');

    if (!levelListContainer) {
        console.error('Level list container not found');
        return;
    }

    renderLevelCards();
    console.log('Level select initialized');
}

/**
 * Render level selection cards
 */
function renderLevelCards() {
    levelListContainer.innerHTML = '';

    for (const level of levels) {
        const card = createLevelCard(level);
        levelListContainer.appendChild(card);
    }
}

/**
 * Create a level selection card
 * @param {object} level - Level data
 * @returns {HTMLElement} Card element
 */
function createLevelCard(level) {
    const card = document.createElement('div');
    card.className = 'level-card';
    card.tabIndex = 0;
    card.dataset.levelId = level.id;

    // Check if level is completed
    const completed = window.game?.completedLevels?.[level.id];
    if (completed) {
        card.classList.add('completed');
    }

    card.innerHTML = `
        <div class="level-title">${level.title} ${completed ? '✓' : ''}</div>
        <div class="level-description">${level.description}</div>
        <div class="level-meta">
            <span class="obstacle-count">${level.obstacles.length} obstacles</span>
            <span class="time-limit">${level.timeLimit}s</span>
        </div>
        ${completed ? `<div class="level-score">Best: ${completed.score} pts</div>` : ''}
    `;

    // Click handler
    card.addEventListener('click', () => selectLevel(level.id));

    // Keyboard handler
    card.addEventListener('keydown', (e) => {
        if (e.code === 'Enter' || e.code === 'Space') {
            e.preventDefault();
            selectLevel(level.id);
        }
    });

    return card;
}

/**
 * Select a level to play
 * @param {string} levelId - Level ID
 */
function selectLevel(levelId) {
    console.log(`Level selected: ${levelId}`);
    GameEvents.emit('level:select', levelId);
}

/**
 * Show level select screen
 */
export function showLevelSelect() {
    if (levelSelectScreen) {
        // Re-render cards to show completion status
        renderLevelCards();
        levelSelectScreen.classList.remove('hidden');
    }
}

/**
 * Hide level select screen
 */
export function hideLevelSelect() {
    if (levelSelectScreen) {
        levelSelectScreen.classList.add('hidden');
    }
}

/**
 * Update level card to show completion status
 * @param {string} levelId - Level ID
 * @param {object} stats - Completion stats
 */
export function updateLevelStatus(levelId, stats) {
    const card = levelListContainer.querySelector(`[data-level-id="${levelId}"]`);
    if (!card) return;

    card.classList.add('completed');

    // Add score display
    const scoreEl = card.querySelector('.level-score') || document.createElement('div');
    scoreEl.className = 'level-score';
    scoreEl.textContent = `Best: ${stats.score} pts`;
    card.appendChild(scoreEl);
}

/**
 * Focus first level card (for keyboard navigation)
 */
export function focusFirstLevel() {
    const firstCard = levelListContainer.querySelector('.level-card');
    if (firstCard) {
        firstCard.focus();
    }
}
