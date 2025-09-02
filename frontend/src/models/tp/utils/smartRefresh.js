/**
 * Smart Refresh System for TSP Map Rendering
 * Implements intelligent caching and change detection to minimize unnecessary re-renders
 */

import { pathDebug } from './debug';
import { performanceMonitor } from './performanceMonitor';
import { memoryLeakProtector } from './memoryLeakProtector';

/**
 * Data change detection utilities
 */
export class DataChangeDetector {
  constructor() {
    this.cache = new Map();
  }

  /**
   * Generate a hash key for data comparison
   * @param {Array} path - Path array
   * @param {Array} locations - Locations array  
   * @param {Object} options - Additional options
   * @returns {string} Hash key
   */
  generateHashKey(path, locations, options = {}) {
    const pathStr = Array.isArray(path) ? path.join(',') : '';
    const locationsStr = Array.isArray(locations) ? 
      locations.map(loc => `${loc.id}:${loc.latitude}:${loc.longitude}`).join('|') : '';
    const optionsStr = JSON.stringify(options);
    
    return `${pathStr}#${locationsStr}#${optionsStr}`;
  }

  /**
   * Check if data has changed since last update
   * @param {string} cacheKey - Cache identifier
   * @param {string} dataHash - Current data hash
   * @returns {boolean} True if data changed
   */
  hasDataChanged(cacheKey, dataHash) {
    const previousHash = this.cache.get(cacheKey);
    const changed = previousHash !== dataHash;
    
    if (changed) {
      console.log('[SMART-REFRESH] Data hash changed:', {
        key: cacheKey,
        previous: previousHash?.slice(0, 20) + '...',
        current: dataHash?.slice(0, 20) + '...'
      });
      this.cache.set(cacheKey, dataHash);
    }
    
    return changed;
  }

  /**
   * Force mark data as changed
   * @param {string} cacheKey - Cache identifier
   */
  invalidateCache(cacheKey) {
    this.cache.delete(cacheKey);

  }

  /**
   * Clear all cache
   */
  clearCache() {
    this.cache.clear();

  }
}

/**
 * GeoJSON data cache system
 */
export class GeoJSONCache {
  constructor(maxSize = 50) {
    this.cache = new Map();
    this.maxSize = maxSize;
    this.accessOrder = [];
    
    // [Text]
    memoryLeakProtector.cacheSizeMonitor.registerCache('GeoJSONCache', this);
  }

  /**
   * Get cached GeoJSON data
   * @param {string} key - Cache key
   * @returns {Object|null} Cached GeoJSON or null
   */
  get(key) {
    if (this.cache.has(key)) {
      // Update access order (LRU)
      this.accessOrder = this.accessOrder.filter(k => k !== key);
      this.accessOrder.push(key);

      performanceMonitor.recordCacheHit();
      return this.cache.get(key);
    }

    performanceMonitor.recordCacheMiss();
    return null;
  }

  /**
   * Set cached GeoJSON data
   * @param {string} key - Cache key
   * @param {Object} geoJSON - GeoJSON data
   */
  set(key, geoJSON) {
    // Remove oldest item if cache is full
    if (this.cache.size >= this.maxSize) {
      const oldestKey = this.accessOrder.shift();
      this.cache.delete(oldestKey);

    }

    this.cache.set(key, geoJSON);
    this.accessOrder.push(key);

    // Update performance monitor
    performanceMonitor.updateCacheSize(this.cache.size, this.maxSize);
  }

  /**
   * Check if key exists in cache
   * @param {string} key - Cache key
   * @returns {boolean}
   */
  has(key) {
    return this.cache.has(key);
  }

  /**
   * Clear cache
   */
  clear() {
    this.cache.clear();
    this.accessOrder = [];

  }

  /**
   * [Text] - [Text]
   */
  clearOldEntries(maxAge = 300000) { // 5[Text]
    const now = Date.now();
    const toRemove = [];
    
    this.cache.forEach((value, key) => {
      if (value.timestamp && (now - value.timestamp) > maxAge) {
        toRemove.push(key);
      }
    });
    
    toRemove.forEach(key => {
      this.cache.delete(key);
      this.accessOrder = this.accessOrder.filter(k => k !== key);
    });
    
    if (toRemove.length > 0) {

    }
  }

  /**
   * Get cache statistics
   * @returns {Object} Cache stats
   */
  getStats() {
    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      hitRatio: this.hitCount / (this.hitCount + this.missCount) || 0
    };
  }
}

/**
 * Smart refresh manager
 */
export class SmartRefreshManager {
  constructor() {
    this.changeDetector = new DataChangeDetector();
    this.geoJSONCache = new GeoJSONCache();
    this.updateQueue = [];
    this.isProcessing = false;
  }

  /**
   * Check if path data needs refresh
   * @param {string} pathType - 'auto' or 'custom'
   * @param {Array} path - Path array
   * @param {Array} locations - Locations array
   * @param {Object} options - Additional options
   * @returns {Object} Refresh decision and data
   */
  shouldRefreshPath(pathType, path, locations, options = {}) {
    const cacheKey = `${pathType}-path`;
    const dataHash = this.changeDetector.generateHashKey(path, locations, options);
    const needsRefresh = this.changeDetector.hasDataChanged(cacheKey, dataHash);

    // Check for cached GeoJSON
    let geoJSON = null;
    if (!needsRefresh) {
      geoJSON = this.geoJSONCache.get(dataHash);
    }

    return {
      needsRefresh: needsRefresh || !geoJSON,
      useCache: !needsRefresh && geoJSON !== null,
      cachedGeoJSON: geoJSON,
      dataHash
    };
  }

  /**
   * Convert path to GeoJSON with caching
   * @param {Array} path - Path array
   * @param {Array} locations - Locations array
   * @param {string} pathType - Path type
   * @param {string} dataHash - Data hash for caching
   * @returns {Object} GeoJSON object
   */
  pathToGeoJSON(path, locations, pathType, dataHash) {
    // Check cache first
    const cached = this.geoJSONCache.get(dataHash);
    if (cached) {
      return cached;
    }

    // Generate new GeoJSON
    const coordinates = path.map(id => {
      const location = locations.find(loc => loc.id === id);
      if (!location) {

        return null;
      }
      return [location.longitude, location.latitude];
    }).filter(Boolean);

    const geoJSON = {
      type: 'Feature',
      properties: { 
        pathType,
        timestamp: Date.now(),
        pointCount: coordinates.length
      },
      geometry: { 
        type: 'LineString', 
        coordinates 
      }
    };

    // Cache the result
    this.geoJSONCache.set(dataHash, geoJSON);
    
    return geoJSON;
  }

  /**
   * Queue a map update operation
   * @param {Function} updateFn - Update function
   * @param {number} priority - Priority (lower = higher priority)
   */
  queueUpdate(updateFn, priority = 1) {
    this.updateQueue.push({ updateFn, priority, timestamp: Date.now() });
    this.updateQueue.sort((a, b) => a.priority - b.priority);
    
    if (!this.isProcessing) {
      this.processQueue();
    }
  }

  /**
   * Process queued updates in batches
   */
  async processQueue() {
    if (this.isProcessing || this.updateQueue.length === 0) {
      return;
    }

    this.isProcessing = true;
    const totalUpdates = this.updateQueue.length;

    // Record batch update
    performanceMonitor.recordBatchUpdate(totalUpdates);

    // Process updates in batches
    const batchSize = 3;
    while (this.updateQueue.length > 0) {
      const batch = this.updateQueue.splice(0, batchSize);
      
      // Execute batch in parallel with performance tracking
      await Promise.all(
        batch.map(({ updateFn }) => {
          const endRender = performanceMonitor.startRender();
          try {
            const result = Promise.resolve(updateFn());
            result.finally(() => endRender());
            return result;
          } catch (error) {
            endRender();

            return Promise.resolve();
          }
        })
      );

      // Small delay to prevent blocking
      if (this.updateQueue.length > 0) {
        await new Promise(resolve => setTimeout(resolve, 16)); // ~60fps
      }
    }

    this.isProcessing = false;

  }

  /**
   * Force invalidate all caches
   */
  invalidateAll() {
    this.changeDetector.clearCache();
    this.geoJSONCache.clear();

  }

  /**
   * Get system statistics
   * @returns {Object} Performance stats
   */
  getStats() {
    return {
      changeDetector: {
        cacheSize: this.changeDetector.cache.size
      },
      geoJSONCache: this.geoJSONCache.getStats(),
      updateQueue: {
        pending: this.updateQueue.length,
        processing: this.isProcessing
      }
    };
  }
}

// Global smart refresh manager instance
export const smartRefreshManager = new SmartRefreshManager();
