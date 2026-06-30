/**
 * War for Layer 4 - Port Breaker
 * Main entry point and game bootstrap
 */

import * as THREE from 'three';
import { GameState, gameSession, transitionTo, resetSession, challengeState } from './src/engine/state.js';
import { GameEvents } from './src/utils/events.js';
import { loadChallenges, loadLevels, loadFeedback } from './src/utils/dataLoader.js';
import { initGameplay, updateGameplay, cleanupGameplay, createObstacle, createRail } from './src/views/gameplay.js';
import { initLevelSelect, showLevelSelect, hideLevelSelect } from './src/views/levelSelect.js';
import { initHUD, updateHUD } from './src/views/hud.js';
import { initSummary, showSummary, hideSummary } from './src/views/summary.js';
import { handleProtocolInput, handleFireInput, handleAimInput, updateCombat, generateDecoys } from './src/engine/combat.js';
import { initSounds } from './src/audio/sounds.js';
import { initChallenges, setupChallengeEvents, getChallengesForLevel } from './src/engine/challenge.js';
import { createRailCurve, setObstacles, updateRailMovement, getRailPosition } from './src/engine/rail.js';

// Global game reference
window.game = {
    challenges: null,
    levels: null,
    feedback: null,
    session: gameSession,
    currentLevel: null
};

// DOM Elements
const loadingScreen = document.getElementById('loading-screen');
const controlsOverlay = document.getElementById('controls-overlay');

// Input state
const inputState = {
    keys: {},
    aimDirection: { x: 0, y: 0 }
};

/**
 * Initialize the game
 */
async function init() {
    try {
        console.log('Initializing War for Layer 4...');

        // Load game data
        const [challenges, levels, feedback] = await Promise.all([
            loadChallenges(),
            loadLevels(),
            loadFeedback()
        ]);

        window.game.challenges = challenges;
        window.game.levels = levels;
        window.game.feedback = feedback;

        console.log(`Loaded ${challenges.length} challenges, ${levels.length} levels`);

        // Initialize audio system
        await initSounds();

        // Initialize challenge system
        initChallenges(challenges);
        setupChallengeEvents();

        // Initialize game systems
        initGameplay();
        initLevelSelect(levels);
        initHUD();
        initSummary();

        // Setup input handlers
        setupInputHandlers();

        // Setup event listeners
        setupGameEvents();

        // Hide loading screen and show menu
        loadingScreen.classList.add('hidden');
        transitionTo(GameState.MENU);

        // Start game loop
        requestAnimationFrame(gameLoop);

        console.log('Game initialized successfully');
    } catch (error) {
        console.error('Failed to initialize game:', error);
        loadingScreen.innerHTML = `
            <p style="color: #ff4444;">Failed to load game</p>
            <p style="color: #888; font-size: 14px;">${error.message}</p>
        `;
    }
}

/**
 * Main game loop
 */
let lastTime = 0;
function gameLoop(currentTime) {
    const deltaTime = (currentTime - lastTime) / 1000;
    lastTime = currentTime;

    // Update based on game state
    switch (gameSession.state) {
        case GameState.PLAYING:
        case GameState.FROZEN:
            updateGameplay(deltaTime);
            updateCombat(deltaTime);
            updateHUD(deltaTime);
            break;
        case GameState.MENU:
            // Menu is static, no updates needed
            break;
        case GameState.PAUSED:
            // Game paused, no updates
            break;
        case GameState.LEVEL_COMPLETE:
            // Summary screen, no updates
            break;
    }

    requestAnimationFrame(gameLoop);
}

/**
 * Setup keyboard and mouse input handlers
 */
function setupInputHandlers() {
    // Keyboard down
    document.addEventListener('keydown', (e) => {
        if (inputState.keys[e.code]) return; // Ignore repeat
        inputState.keys[e.code] = true;

        handleKeyDown(e);
    });

    // Keyboard up
    document.addEventListener('keyup', (e) => {
        inputState.keys[e.code] = false;
    });

    // Mouse move for aiming
    document.addEventListener('mousemove', (e) => {
        if (gameSession.state !== GameState.FROZEN) return;

        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;

        inputState.aimDirection.x = (e.clientX - centerX) / centerX;
        inputState.aimDirection.y = (e.clientY - centerY) / centerY;

        handleAimInput(inputState.aimDirection);
    });

    // Mouse click for firing at port targets
    document.addEventListener('click', (e) => {
        // Ignore clicks on UI buttons
        if (e.target.closest('button') || e.target.closest('.protocol-btn')) {
            return;
        }

        if (gameSession.state === GameState.FROZEN &&
            challengeState.phase === 'AWAITING_PORT') {
            // Calculate normalized mouse position for raycasting
            const mouseX = (e.clientX / window.innerWidth) * 2 - 1;
            const mouseY = -(e.clientY / window.innerHeight) * 2 + 1;

            // Update aim to mouse position and fire
            handleAimInput({ x: mouseX, y: -mouseY });

            // Small delay to let aim update, then fire
            setTimeout(() => handleFireInput(), 50);
        }
    });
}

/**
 * Handle key down events
 */
function handleKeyDown(e) {
    // Global keys
    switch (e.code) {
        case 'Escape':
            handleEscape();
            return;
        case 'Slash': // ? key
            if (e.shiftKey) {
                toggleControlsOverlay();
            }
            return;
    }

    // State-specific keys
    switch (gameSession.state) {
        case GameState.MENU:
            handleMenuInput(e);
            break;
        case GameState.FROZEN:
            handleFrozenInput(e);
            break;
        case GameState.LEVEL_COMPLETE:
            handleSummaryInput(e);
            break;
        case GameState.PAUSED:
            handlePausedInput(e);
            break;
    }
}

/**
 * Handle menu screen input
 */
function handleMenuInput(e) {
    // Level select handles its own keyboard navigation
    // via tab and enter on level cards
}

/**
 * Handle input during frozen (challenge active) state
 */
function handleFrozenInput(e) {
    switch (e.code) {
        // Protocol selection
        case 'KeyT':
            handleProtocolInput('TCP');
            break;
        case 'KeyU':
            handleProtocolInput('UDP');
            break;

        // Aiming with arrow keys
        case 'ArrowLeft':
            handleAimInput({ x: -1, y: inputState.aimDirection.y });
            break;
        case 'ArrowRight':
            handleAimInput({ x: 1, y: inputState.aimDirection.y });
            break;
        case 'ArrowUp':
            handleAimInput({ x: inputState.aimDirection.x, y: -1 });
            break;
        case 'ArrowDown':
            handleAimInput({ x: inputState.aimDirection.x, y: 1 });
            break;

        // Fire
        case 'Space':
            e.preventDefault();
            if (gameSession.challengeState.phase === 'AWAITING_PORT') {
                handleFireInput();
            }
            break;

        // Hint
        case 'KeyH':
            GameEvents.emit('hud:toggleHint');
            break;
    }
}

/**
 * Handle summary screen input
 */
function handleSummaryInput(e) {
    if (e.code === 'Enter' || e.code === 'Space') {
        GameEvents.emit('summary:returnToMenu');
    }
}

/**
 * Handle paused state input
 */
function handlePausedInput(e) {
    if (e.code === 'Enter' || e.code === 'Space') {
        // Resume game
        transitionTo(GameState.FROZEN);
        document.getElementById('pause-menu').classList.add('hidden');
    }
}

/**
 * Handle escape key
 */
function handleEscape() {
    switch (gameSession.state) {
        case GameState.PLAYING:
        case GameState.FROZEN:
            // Pause game
            transitionTo(GameState.PAUSED);
            document.getElementById('pause-menu').classList.remove('hidden');
            break;
        case GameState.PAUSED:
            // Resume game
            transitionTo(GameState.FROZEN);
            document.getElementById('pause-menu').classList.add('hidden');
            break;
        case GameState.LEVEL_COMPLETE:
            // Return to menu
            GameEvents.emit('summary:returnToMenu');
            break;
    }

    // Always hide controls overlay on escape
    controlsOverlay.classList.add('hidden');
}

/**
 * Toggle controls overlay
 */
function toggleControlsOverlay() {
    controlsOverlay.classList.toggle('hidden');
}

/**
 * Setup game event listeners
 */
function setupGameEvents() {
    // State transitions
    GameEvents.on('state:change', (data) => {
        console.log(`State transition: ${data.from} -> ${data.to}`);

        switch (data.to) {
            case GameState.MENU:
                showLevelSelect();
                hideSummary();
                break;
            case GameState.PLAYING:
            case GameState.FROZEN:
                hideLevelSelect();
                hideSummary();
                break;
            case GameState.LEVEL_COMPLETE:
                showSummary();
                break;
        }
    });

    // Level selection
    GameEvents.on('level:select', (levelId) => {
        const level = window.game.levels.find(l => l.id === levelId);
        if (level) {
            window.game.currentLevel = level;
            resetSession();
            gameSession.currentLevelId = levelId;

            // Create rail from checkpoints
            createRailCurve(level.railCheckpoints);

            // Setup obstacles with challenge IDs
            const obstacles = level.obstacles.map((challengeId, index) => ({
                challengeId,
                decoyCount: level.decoyCount || 3,
                position: level.obstaclePositions?.[index] || { checkpoint: index + 1 }
            }));
            setObstacles(obstacles);

            GameEvents.emit('level:load', level);
            transitionTo(GameState.PLAYING);
        }
    });

    // Return to menu from summary
    GameEvents.on('summary:returnToMenu', () => {
        cleanupGameplay();
        resetSession();
        transitionTo(GameState.MENU);
    });

    // Level failed (tank destroyed)
    GameEvents.on('level:failed', (data) => {
        setTimeout(() => {
            alert('GAME OVER!\n\nYour tank was destroyed.\n' + (data.reason || ''));
            cleanupGameplay();
            resetSession();
            transitionTo(GameState.MENU);
        }, 1500);
    });

    // Protocol selection via mouse click
    GameEvents.on('protocol:select', (data) => {
        handleProtocolInput(data.protocol);
    });

    // Pause menu buttons
    document.getElementById('resume-btn')?.addEventListener('click', () => {
        transitionTo(GameState.FROZEN);
        document.getElementById('pause-menu').classList.add('hidden');
    });

    document.getElementById('quit-btn')?.addEventListener('click', () => {
        document.getElementById('pause-menu').classList.add('hidden');
        cleanupGameplay();
        resetSession();
        transitionTo(GameState.MENU);
    });
}

// Debug helpers
window.game.loadLevel = (levelId) => {
    GameEvents.emit('level:select', levelId);
};

window.game.testChallenge = (challengeId) => {
    const challenge = window.game.challenges.find(c => c.id === challengeId);
    console.log('Challenge:', challenge);
    return challenge;
};

// Start the game
init();
