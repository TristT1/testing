/**
 * VRP Memory Management Utilities
 * Handles cleanup and memory leak prevention for VRP module
 */

import { smartRefreshManager } from './smartRefresh';
import { mapDebug, debugTime } from './debug';

// Track active resources
const activeMapInstances = new WeakSet();
const activeSources = new Map();
const activeLayers = new Map();
const activeEventListeners = new Map();
const activeTimeouts = new Set();
const activeIntervals = new Set();

/**
 * VRP Memory Manager
 */
export const vrpMemoryManager = {
  /**
   * Initialize memory management
   */
  initialize() {

    // Set up periodic cleanup
    const cleanupInterval = setInterval(() => {
      this.performPeriodicCleanup();
    }, 60000); // Every minute
    
    activeIntervals.add(cleanupInterval);
    
    // Listen for page unload to perform final cleanup
    const handleBeforeUnload = () => {
      this.cleanup();
    };
    
    window.addEventListener('beforeunload', handleBeforeUnload);
    
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      clearInterval(cleanupInterval);
      activeIntervals.delete(cleanupInterval);
    };
  },

  /**
   * Register a map instance for tracking
   * @param {Object} map - Mapbox map instance
   */
  registerMap(map) {
    if (map) {
      activeMapInstances.add(map);

    }
  },

  /**
   * Unregister and cleanup a map instance
   * @param {Object} map - Mapbox map instance
   */
  unregisterMap(map) {
    if (!map) return;

    try {
      // Remove all custom event listeners
      this.removeMapEventListeners(map);
      
      // Remove all custom sources and layers
      this.removeMapSources(map);
      this.removeMapLayers(map);
      
      // Remove from tracking
      activeMapInstances.delete(map);

    } catch (error) {

    }

  },

  /**
   * Register a map source for tracking
   * @param {Object} map - Mapbox map instance
   * @param {string} sourceId - Source ID
   */
  registerSource(map, sourceId) {
    if (!activeSources.has(map)) {
      activeSources.set(map, new Set());
    }
    activeSources.get(map).add(sourceId);

  },

  /**
   * Unregister a map source
   * @param {Object} map - Mapbox map instance
   * @param {string} sourceId - Source ID
   */
  unregisterSource(map, sourceId) {
    const mapSources = activeSources.get(map);
    if (mapSources) {
      mapSources.delete(sourceId);

    }
  },

  /**
   * Register a map layer for tracking
   * @param {Object} map - Mapbox map instance
   * @param {string} layerId - Layer ID
   */
  registerLayer(map, layerId) {
    if (!activeLayers.has(map)) {
      activeLayers.set(map, new Set());
    }
    activeLayers.get(map).add(layerId);

  },

  /**
   * Unregister a map layer
   * @param {Object} map - Mapbox map instance
   * @param {string} layerId - Layer ID
   */
  unregisterLayer(map, layerId) {
    const mapLayers = activeLayers.get(map);
    if (mapLayers) {
      mapLayers.delete(layerId);

    }
  },

  /**
   * Remove all map sources for a map instance
   * @param {Object} map - Mapbox map instance
   */
  removeMapSources(map) {
    const mapSources = activeSources.get(map);
    if (!mapSources) return;
    
    mapSources.forEach(sourceId => {
      try {
        if (map.getSource(sourceId)) {
          map.removeSource(sourceId);

        }
      } catch (error) {

      }
    });
    
    activeSources.delete(map);
  },

  /**
   * Remove all map layers for a map instance
   * @param {Object} map - Mapbox map instance
   */
  removeMapLayers(map) {
    const mapLayers = activeLayers.get(map);
    if (!mapLayers) return;
    
    mapLayers.forEach(layerId => {
      try {
        if (map.getLayer(layerId)) {
          map.removeLayer(layerId);

        }
      } catch (error) {

      }
    });
    
    activeLayers.delete(map);
  },

  /**
   * Register event listener for cleanup
   * @param {Object} target - Event target (map, element, etc.)
   * @param {string} event - Event type
   * @param {Function} handler - Event handler
   */
  registerEventListener(target, event, handler) {
    if (!activeEventListeners.has(target)) {
      activeEventListeners.set(target, new Map());
    }
    
    const targetListeners = activeEventListeners.get(target);
    if (!targetListeners.has(event)) {
      targetListeners.set(event, new Set());
    }
    
    targetListeners.get(event).add(handler);

  },

  /**
   * Remove event listeners for a target
   * @param {Object} target - Event target
   */
  removeEventListeners(target) {
    const targetListeners = activeEventListeners.get(target);
    if (!targetListeners) return;
    
    targetListeners.forEach((handlers, event) => {
      handlers.forEach(handler => {
        try {
          if (target.off) {
            target.off(event, handler);
          } else if (target.removeEventListener) {
            target.removeEventListener(event, handler);
          }

        } catch (error) {

        }
      });
    });
    
    activeEventListeners.delete(target);
  },

  /**
   * Remove map-specific event listeners
   * @param {Object} map - Mapbox map instance
   */
  removeMapEventListeners(map) {
    this.removeEventListeners(map);
    
    // Clear map-specific click handlers
    if (map._hasClickListeners) {
      try {
        if (map._mapClickHandler) {
          map.off('click', map._mapClickHandler);
        }
        if (map._pointClickHandler) {
          map.off('click', map._pointClickHandler);
        }
        map._hasClickListeners = false;

      } catch (error) {

      }
    }
  },

  /**
   * Register timeout for cleanup
   * @param {number} timeoutId - Timeout ID
   */
  registerTimeout(timeoutId) {
    activeTimeouts.add(timeoutId);
  },

  /**
   * Clear a specific timeout
   * @param {number} timeoutId - Timeout ID
   */
  clearTimeout(timeoutId) {
    clearTimeout(timeoutId);
    activeTimeouts.delete(timeoutId);
  },

  /**
   * Register interval for cleanup
   * @param {number} intervalId - Interval ID
   */
  registerInterval(intervalId) {
    activeIntervals.add(intervalId);
  },

  /**
   * Clear a specific interval
   * @param {number} intervalId - Interval ID
   */
  clearInterval(intervalId) {
    clearInterval(intervalId);
    activeIntervals.delete(intervalId);
  },

  /**
   * Perform periodic cleanup
   */
  performPeriodicCleanup() {

    try {
      // Clean smart refresh cache
      smartRefreshManager.clearAllCache();
      
      // Force garbage collection if available (development only)
      if (process.env.NODE_ENV === 'development' && window.gc) {
        window.gc();

      }

    } catch (error) {

    }

  },

  /**
   * Complete cleanup - call when component unmounts
   */
  cleanup() {

    try {
      // Clear all timeouts
      activeTimeouts.forEach(timeoutId => {
        clearTimeout(timeoutId);
      });
      activeTimeouts.clear();
      
      // Clear all intervals
      activeIntervals.forEach(intervalId => {
        clearInterval(intervalId);
      });
      activeIntervals.clear();
      
      // Remove all event listeners
      activeEventListeners.forEach((listeners, target) => {
        this.removeEventListeners(target);
      });
      activeEventListeners.clear();
      
      // Clear smart refresh cache
      smartRefreshManager.clearAllCache();

    } catch (error) {

    }

  },

  /**
   * Get memory usage statistics
   */
  getMemoryStats() {
    return {
      activeMaps: activeMapInstances.size || 'N/A', // WeakSet doesn't have size
      activeSources: Array.from(activeSources.entries()).reduce((total, [, sources]) => total + sources.size, 0),
      activeLayers: Array.from(activeLayers.entries()).reduce((total, [, layers]) => total + layers.size, 0),
      activeEventListeners: activeEventListeners.size,
      activeTimeouts: activeTimeouts.size,
      activeIntervals: activeIntervals.size,
      cacheStats: smartRefreshManager.getCacheStats()
    };
  }
};

// Memory manager can be used directly in components without a custom hook
// Simply call vrpMemoryManager.initialize() in useEffect and vrpMemoryManager.cleanup() in cleanup
