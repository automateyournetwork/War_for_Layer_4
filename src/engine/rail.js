/**
 * Rail System
 * Handles tank movement along spline paths
 */

import * as THREE from 'three';
import { GameEvents } from '../utils/events.js';
import { gameSession, GameState, transitionTo, startChallenge } from './state.js';
import { generateDecoys } from './combat.js';

// Rail state
let railCurve = null;
let tankProgress = 0;
let tankMesh = null;
let obstacles = [];
let currentObstacleIndex = 0;

// Movement settings
const TANK_SPEED = 0.015; // Progress per second (0-1 range)
const OBSTACLE_TRIGGER_DISTANCE = 0.05; // Progress distance to trigger obstacle

/**
 * Create rail curve from checkpoint positions
 * @param {object[]} checkpoints - Array of {x, y, z} positions
 * @returns {THREE.CatmullRomCurve3} Rail curve
 */
export function createRailCurve(checkpoints) {
    const points = checkpoints.map(cp =>
        new THREE.Vector3(cp.x, cp.y, cp.z)
    );

    railCurve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.5);

    // Reset progress
    tankProgress = 0;
    currentObstacleIndex = 0;

    return railCurve;
}

/**
 * Get the rail curve
 * @returns {THREE.CatmullRomCurve3|null} Current rail curve
 */
export function getRailCurve() {
    return railCurve;
}

/**
 * Set the tank mesh reference
 * @param {THREE.Object3D} mesh - Tank mesh object
 */
export function setTankMesh(mesh) {
    tankMesh = mesh;
}

/**
 * Set obstacles for current level
 * @param {object[]} levelObstacles - Array of obstacle data with positions
 */
export function setObstacles(levelObstacles) {
    obstacles = levelObstacles.map((obs, index) => ({
        ...obs,
        progressPosition: (index + 1) / (levelObstacles.length + 1),
        triggered: false,
        destroyed: false
    }));
    currentObstacleIndex = 0;
}

/**
 * Update tank movement along rail
 * @param {number} deltaTime - Time since last frame in seconds
 */
export function updateRailMovement(deltaTime) {
    if (!railCurve || !tankMesh) return;
    if (gameSession.state !== GameState.PLAYING) return;

    // Move tank forward
    tankProgress += TANK_SPEED * deltaTime;
    tankProgress = Math.min(tankProgress, 1);

    // Update tank position and orientation
    updateTankTransform();

    // Check for obstacle triggers
    checkObstacleTriggers();

    // Check for level completion
    if (tankProgress >= 0.99 && currentObstacleIndex >= obstacles.length) {
        GameEvents.emit('level:complete', {
            levelId: gameSession.currentLevelId
        });
    }
}

/**
 * Update tank position and rotation from rail progress
 */
function updateTankTransform() {
    if (!railCurve || !tankMesh) return;

    // Get position on curve
    const position = railCurve.getPointAt(tankProgress);
    tankMesh.position.copy(position);
    tankMesh.position.y += 0.5; // Offset above rail

    // Get tangent for orientation
    const tangent = railCurve.getTangentAt(tankProgress);
    const lookAtPos = position.clone().add(tangent);
    tankMesh.lookAt(lookAtPos);
}

/**
 * Check if tank has reached an obstacle
 */
function checkObstacleTriggers() {
    if (currentObstacleIndex >= obstacles.length) return;

    const currentObstacle = obstacles[currentObstacleIndex];
    if (currentObstacle.triggered) return;

    // Check if tank reached obstacle position
    const distanceToObstacle = Math.abs(tankProgress - currentObstacle.progressPosition);

    if (distanceToObstacle < OBSTACLE_TRIGGER_DISTANCE) {
        triggerObstacle(currentObstacle);
    }
}

/**
 * Trigger an obstacle challenge
 * @param {object} obstacle - Obstacle data
 */
function triggerObstacle(obstacle) {
    obstacle.triggered = true;

    // Stop tank movement
    transitionTo(GameState.FROZEN);

    // Get challenge data
    const challenges = window.game?.challenges || [];
    const challenge = challenges.find(c => c.id === obstacle.challengeId);

    if (!challenge) {
        console.error(`Challenge not found: ${obstacle.challengeId}`);
        advancePastObstacle();
        return;
    }

    // Generate decoy ports
    const decoyCount = obstacle.decoyCount || 3;
    const decoys = generateDecoys(challenge.port, decoyCount);

    // Emit obstacle reached event
    GameEvents.emit('obstacle:reached', {
        obstacle,
        challenge,
        decoys,
        position: getRailPosition(obstacle.progressPosition)
    });

    // Start the challenge
    startChallenge(challenge, decoys);
}

/**
 * Get world position at rail progress
 * @param {number} progress - Progress along rail (0-1)
 * @returns {THREE.Vector3|null} World position
 */
export function getRailPosition(progress) {
    if (!railCurve) return null;
    return railCurve.getPointAt(Math.max(0, Math.min(1, progress)));
}

/**
 * Advance tank past current obstacle
 */
export function advancePastObstacle() {
    if (currentObstacleIndex >= obstacles.length) return;

    const obstacle = obstacles[currentObstacleIndex];
    obstacle.destroyed = true;
    currentObstacleIndex++;

    // Resume movement
    transitionTo(GameState.PLAYING);

    GameEvents.emit('obstacle:destroyed', {
        index: currentObstacleIndex - 1,
        remaining: obstacles.length - currentObstacleIndex
    });
}

/**
 * Get current tank progress
 * @returns {number} Progress 0-1
 */
export function getTankProgress() {
    return tankProgress;
}

/**
 * Get current obstacle index
 * @returns {number} Current obstacle index
 */
export function getCurrentObstacleIndex() {
    return currentObstacleIndex;
}

/**
 * Get remaining obstacle count
 * @returns {number} Number of obstacles remaining
 */
export function getRemainingObstacles() {
    return obstacles.length - currentObstacleIndex;
}

/**
 * Reset rail system
 */
export function resetRail() {
    tankProgress = 0;
    currentObstacleIndex = 0;
    obstacles = [];
    railCurve = null;
}

/**
 * Create visual rail mesh for rendering
 * @param {THREE.Scene} scene - Three.js scene
 * @returns {THREE.Mesh|null} Rail mesh
 */
export function createRailMesh(scene) {
    if (!railCurve) return null;

    // Create tube geometry along curve
    const tubeGeo = new THREE.TubeGeometry(railCurve, 100, 0.3, 8, false);
    const tubeMat = new THREE.MeshStandardMaterial({
        color: 0x00aaff,
        emissive: 0x004488,
        emissiveIntensity: 0.3,
        roughness: 0.3,
        metalness: 0.8
    });

    const railMesh = new THREE.Mesh(tubeGeo, tubeMat);
    railMesh.castShadow = true;
    scene.add(railMesh);

    return railMesh;
}

/**
 * Get obstacle data by index
 * @param {number} index - Obstacle index
 * @returns {object|null} Obstacle data
 */
export function getObstacleByIndex(index) {
    return obstacles[index] || null;
}

/**
 * Get all obstacles
 * @returns {object[]} All obstacles
 */
export function getAllObstacles() {
    return [...obstacles];
}
