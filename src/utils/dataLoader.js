/**
 * Data Loader Utility
 * Loads JSON data files for challenges, levels, and feedback
 */

const DATA_PATH = './data';

/**
 * Generic JSON loader with error handling
 * @param {string} filename - JSON file to load
 * @returns {Promise<any>} Parsed JSON data
 */
async function loadJSON(filename) {
    try {
        const response = await fetch(`${DATA_PATH}/${filename}`);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        return await response.json();
    } catch (error) {
        console.error(`Failed to load ${filename}:`, error);
        throw new Error(`Failed to load ${filename}: ${error.message}`);
    }
}

/**
 * Load all challenges from challenges.json
 * @returns {Promise<Challenge[]>} Array of challenge objects
 */
export async function loadChallenges() {
    const data = await loadJSON('challenges.json');

    // Validate challenges have required fields
    const challenges = data.challenges || [];
    for (const challenge of challenges) {
        validateChallenge(challenge);
    }

    return challenges;
}

/**
 * Load all levels from levels.json
 * @returns {Promise<Level[]>} Array of level objects
 */
export async function loadLevels() {
    const data = await loadJSON('levels.json');

    // Validate levels have required fields
    const levels = data.levels || [];
    for (const level of levels) {
        validateLevel(level);
    }

    return levels;
}

/**
 * Load feedback templates from feedback.json
 * @returns {Promise<object>} Feedback templates object
 */
export async function loadFeedback() {
    const data = await loadJSON('feedback.json');
    return data.templates || {};
}

/**
 * Load a specific level by ID
 * @param {string} levelId - Level ID to load
 * @param {Level[]} levels - Array of loaded levels
 * @returns {Level|null} Level object or null if not found
 */
export function getLevelById(levelId, levels) {
    return levels.find(level => level.id === levelId) || null;
}

/**
 * Load a specific challenge by ID
 * @param {string} challengeId - Challenge ID to load
 * @param {Challenge[]} challenges - Array of loaded challenges
 * @returns {Challenge|null} Challenge object or null if not found
 */
export function getChallengeById(challengeId, challenges) {
    return challenges.find(challenge => challenge.id === challengeId) || null;
}

/**
 * Validate challenge object has required fields
 * @param {object} challenge - Challenge to validate
 * @throws {Error} If validation fails
 */
function validateChallenge(challenge) {
    const required = ['id', 'service', 'description', 'port', 'protocol', 'source', 'hint'];
    for (const field of required) {
        if (!challenge[field]) {
            console.warn(`Challenge ${challenge.id || 'unknown'} missing required field: ${field}`);
        }
    }

    // Validate protocol
    if (challenge.protocol && !['TCP', 'UDP'].includes(challenge.protocol)) {
        console.warn(`Challenge ${challenge.id} has invalid protocol: ${challenge.protocol}`);
    }

    // Validate port range
    if (challenge.port && (challenge.port < 0 || challenge.port > 65535)) {
        console.warn(`Challenge ${challenge.id} has invalid port: ${challenge.port}`);
    }

    // Validate source contains RFC or IANA
    if (challenge.source && !challenge.source.includes('RFC') && !challenge.source.includes('IANA')) {
        console.warn(`Challenge ${challenge.id} source should reference RFC or IANA: ${challenge.source}`);
    }
}

/**
 * Validate level object has required fields
 * @param {object} level - Level to validate
 * @throws {Error} If validation fails
 */
function validateLevel(level) {
    const required = ['id', 'title', 'description', 'theme', 'obstacles', 'railCheckpoints'];
    for (const field of required) {
        if (!level[field]) {
            console.warn(`Level ${level.id || 'unknown'} missing required field: ${field}`);
        }
    }

    // Validate obstacles
    if (level.obstacles && level.obstacles.length === 0) {
        console.warn(`Level ${level.id} has no obstacles`);
    }

    // Validate rail checkpoints
    if (level.railCheckpoints && level.railCheckpoints.length < 2) {
        console.warn(`Level ${level.id} needs at least 2 rail checkpoints`);
    }

    // Validate decoy count
    if (level.decoyCount && (level.decoyCount < 3 || level.decoyCount > 5)) {
        console.warn(`Level ${level.id} decoyCount should be 3-5: ${level.decoyCount}`);
    }
}

/**
 * Preload all game data
 * @returns {Promise<{challenges: Challenge[], levels: Level[], feedback: object}>}
 */
export async function preloadAllData() {
    const [challenges, levels, feedback] = await Promise.all([
        loadChallenges(),
        loadLevels(),
        loadFeedback()
    ]);

    return { challenges, levels, feedback };
}
