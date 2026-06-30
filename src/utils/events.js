/**
 * Event System
 * Simple pub/sub event emitter for game communication
 */

class EventEmitter {
    constructor() {
        this.listeners = new Map();
    }

    /**
     * Subscribe to an event
     * @param {string} event - Event name
     * @param {Function} callback - Handler function
     * @returns {Function} Unsubscribe function
     */
    on(event, callback) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, []);
        }
        this.listeners.get(event).push(callback);

        // Return unsubscribe function
        return () => this.off(event, callback);
    }

    /**
     * Subscribe to an event (fires only once)
     * @param {string} event - Event name
     * @param {Function} callback - Handler function
     */
    once(event, callback) {
        const wrapper = (...args) => {
            this.off(event, wrapper);
            callback(...args);
        };
        this.on(event, wrapper);
    }

    /**
     * Unsubscribe from an event
     * @param {string} event - Event name
     * @param {Function} callback - Handler to remove
     */
    off(event, callback) {
        if (!this.listeners.has(event)) return;

        const handlers = this.listeners.get(event);
        const index = handlers.indexOf(callback);
        if (index !== -1) {
            handlers.splice(index, 1);
        }
    }

    /**
     * Emit an event with data
     * @param {string} event - Event name
     * @param {any} data - Event data
     */
    emit(event, data) {
        if (!this.listeners.has(event)) return;

        for (const callback of this.listeners.get(event)) {
            try {
                callback(data);
            } catch (error) {
                console.error(`Error in event handler for ${event}:`, error);
            }
        }
    }

    /**
     * Remove all listeners for an event (or all events)
     * @param {string} [event] - Optional event name
     */
    clear(event) {
        if (event) {
            this.listeners.delete(event);
        } else {
            this.listeners.clear();
        }
    }
}

// Singleton game events instance
export const GameEvents = new EventEmitter();

// Event type constants for documentation and autocomplete
export const Events = Object.freeze({
    // State events
    STATE_CHANGE: 'state:change',

    // Level events
    LEVEL_SELECT: 'level:select',
    LEVEL_LOAD: 'level:load',
    LEVEL_COMPLETE: 'level:complete',

    // Challenge events
    CHALLENGE_START: 'challenge:start',
    CHALLENGE_PROTOCOL_SELECTED: 'challenge:protocolSelected',
    CHALLENGE_RESOLVED: 'challenge:resolved',
    CHALLENGE_TIMEOUT: 'challenge:timeout',

    // Obstacle events
    OBSTACLE_ADVANCE: 'obstacle:advance',
    OBSTACLE_REACHED: 'obstacle:reached',

    // Tank events
    TANK_FIRE: 'tank:fire',
    TANK_HIT: 'tank:hit',
    TANK_MISS: 'tank:miss',

    // HUD events
    HUD_TOGGLE_HINT: 'hud:toggleHint',
    HUD_UPDATE_TIMER: 'hud:updateTimer',

    // Summary events
    SUMMARY_RETURN_TO_MENU: 'summary:returnToMenu',

    // Audio events
    AUDIO_PLAY: 'audio:play',
    AUDIO_STOP: 'audio:stop'
});
