/**
 * Sound System
 * Handles game audio using Web Audio API
 */

import { GameEvents } from '../utils/events.js';

// Audio context
let audioContext = null;
let masterGain = null;
let isInitialized = false;

// Sound buffers
const soundBuffers = new Map();

// Sound definitions (will be generated or loaded)
const SOUNDS = {
    fire: { frequency: 150, duration: 0.15, type: 'sawtooth', decay: 0.1 },
    hit: { frequency: 800, duration: 0.2, type: 'sine', decay: 0.15 },
    miss: { frequency: 200, duration: 0.3, type: 'square', decay: 0.2 },
    select: { frequency: 600, duration: 0.1, type: 'sine', decay: 0.05 },
    wrong: { frequency: 150, duration: 0.4, type: 'sawtooth', decay: 0.3 },
    timeout: { frequency: 100, duration: 0.5, type: 'square', decay: 0.4 },
    levelComplete: { frequency: 523, duration: 0.8, type: 'sine', decay: 0.6 },
    obstacle: { frequency: 300, duration: 0.2, type: 'triangle', decay: 0.15 }
};

/**
 * Initialize the sound system
 */
export async function initSounds() {
    try {
        // Create audio context (may be suspended until user interaction)
        audioContext = new (window.AudioContext || window.webkitAudioContext)();

        // Create master gain
        masterGain = audioContext.createGain();
        masterGain.gain.value = 0.5;
        masterGain.connect(audioContext.destination);

        // Setup event listeners
        setupEventListeners();

        // Resume on first user interaction
        document.addEventListener('click', resumeAudio, { once: true });
        document.addEventListener('keydown', resumeAudio, { once: true });

        isInitialized = true;
        console.log('Sound system initialized');
    } catch (error) {
        console.warn('Web Audio API not supported:', error);
    }
}

/**
 * Resume audio context after user interaction
 */
async function resumeAudio() {
    if (audioContext && audioContext.state === 'suspended') {
        await audioContext.resume();
        console.log('Audio context resumed');
    }
}

/**
 * Setup sound event listeners
 */
function setupEventListeners() {
    GameEvents.on('audio:play', (data) => {
        playSound(data.sound);
    });

    GameEvents.on('audio:stop', (data) => {
        // For longer sounds that might need stopping
    });
}

/**
 * Play a sound effect
 * @param {string} name - Sound name from SOUNDS
 */
export function playSound(name) {
    if (!isInitialized || !audioContext || audioContext.state === 'suspended') {
        return;
    }

    const sound = SOUNDS[name];
    if (!sound) {
        console.warn(`Unknown sound: ${name}`);
        return;
    }

    // Generate sound using oscillator
    generateSound(sound);
}

/**
 * Generate a sound using oscillator
 * @param {object} config - Sound configuration
 */
function generateSound(config) {
    const { frequency, duration, type, decay } = config;

    // Create oscillator
    const oscillator = audioContext.createOscillator();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);

    // Create envelope
    const gainNode = audioContext.createGain();
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + decay);

    // Connect
    oscillator.connect(gainNode);
    gainNode.connect(masterGain);

    // Play
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + duration);
}

/**
 * Play a multi-tone sound (for success/complete)
 * @param {number[]} frequencies - Array of frequencies
 * @param {number} duration - Duration per note
 */
function playTones(frequencies, duration = 0.15) {
    frequencies.forEach((freq, index) => {
        setTimeout(() => {
            generateSound({
                frequency: freq,
                duration,
                type: 'sine',
                decay: duration * 0.8
            });
        }, index * duration * 1000);
    });
}

/**
 * Play success fanfare
 */
export function playSuccessFanfare() {
    playTones([523, 659, 784, 1047], 0.15); // C5, E5, G5, C6
}

/**
 * Play failure sound
 */
export function playFailureSound() {
    playTones([200, 150], 0.25);
}

/**
 * Set master volume
 * @param {number} volume - Volume 0-1
 */
export function setVolume(volume) {
    if (masterGain) {
        masterGain.gain.value = Math.max(0, Math.min(1, volume));
    }
}

/**
 * Get current volume
 * @returns {number} Current volume 0-1
 */
export function getVolume() {
    return masterGain ? masterGain.gain.value : 0.5;
}

/**
 * Mute all sounds
 */
export function mute() {
    if (masterGain) {
        masterGain.gain.value = 0;
    }
}

/**
 * Unmute sounds
 * @param {number} volume - Volume to restore to
 */
export function unmute(volume = 0.5) {
    if (masterGain) {
        masterGain.gain.value = volume;
    }
}

/**
 * Check if sound system is ready
 * @returns {boolean} True if initialized and running
 */
export function isReady() {
    return isInitialized && audioContext && audioContext.state === 'running';
}
