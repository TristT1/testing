/**
 * Smart Refresh Manager for VRP Map Rendering
 * Optimizes map updates by caching data and avoiding unnecessary re-renders
 */

import { globalColorManager } from './ColorManager';

// Cache for GeoJSON data
const geoJSONCache = new Map();
const dataHashCache = new Map();
const lastUpdateTime = new Map();

// Performance settings
const CACHE_EXPIRY_MS = 30000; // 30 seconds
const MIN_UPDATE_INTERVAL_MS = 100; // Minimum time between updates
const MAX_CACHE_SIZE = 50; // Maximum number of cached items

/**
 * Generate hash for data to detect changes
 * @param {any} data - Data to hash
 * @returns {string} Hash string
 */
const generateDataHash = (data) => {
  try {
    const str = JSON.stringify(data);
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return hash.toString();
  } catch (error) {
    return Date.now().toString(); // Fallback to timestamp
  }
};

/**
 * Clean expired cache entries
 */
const cleanExpiredCache = () => {
  const now = Date.now();
  
  for (const [key, timestamp] of lastUpdateTime.entries()) {
    if (now - timestamp > CACHE_EXPIRY_MS) {
      geoJSONCache.delete(key);
      dataHashCache.delete(key);
      lastUpdateTime.delete(key);
    }
  }
  
  // Limit cache size
  if (geoJSONCache.size > MAX_CACHE_SIZE) {
    const entries = Array.from(lastUpdateTime.entries())
      .sort(([,a], [,b]) => a - b) // Sort by timestamp
      .slice(0, geoJSONCache.size - MAX_CACHE_SIZE);
    
    entries.forEach(([key]) => {
      geoJSONCache.delete(key);
      dataHashCache.delete(key);
      lastUpdateTime.delete(key);
    });
  }
};

/**
 * Smart Refresh Manager
 */
export const smartRefreshManager = {
  /**
   * Check if path data should be refreshed
   * @param {string} pathType - 'auto' or 'custom'
   * @param {Array|Object} pathData - Path data
   * @param {Array} locations - Location points
   * @param {Object} options - Additional options
   * @returns {Object} Refresh decision
   */
  shouldRefreshPath(pathType, pathData, locations, options = {}) {
    try {
      // Clean expired cache periodically
      if (Math.random() < 0.1) { // 10% chance to clean cache
        cleanExpiredCache();
      }
      
      const cacheKey = `${pathType}-${options.vehicleIndex || 'all'}`;
      const now = Date.now();
      
      // Generate hash for current data
      const currentDataHash = generateDataHash({
        pathData,
        locations: locations?.map(l => ({ id: l.id, lng: l.longitude, lat: l.latitude })),
        options
      });
      
      // Check if we have cached data
      const cachedHash = dataHashCache.get(cacheKey);
      const lastUpdate = lastUpdateTime.get(cacheKey);
      const cachedGeoJSON = geoJSONCache.get(cacheKey);
      
      // Check minimum update interval
      if (lastUpdate && (now - lastUpdate) < MIN_UPDATE_INTERVAL_MS) {return {
          needsRefresh: false,
          useCache: true,
          cachedGeoJSON: cachedGeoJSON,
          dataHash: currentDataHash,
          reason: 'minimum_interval'
        };
      }
      
      // Check if data has changed
      if (cachedHash === currentDataHash && cachedGeoJSON) {return {
          needsRefresh: false,
          useCache: true,
          cachedGeoJSON: cachedGeoJSON,
          dataHash: currentDataHash,
          reason: 'data_unchanged'
        };
      }return {
        needsRefresh: true,
        useCache: false,
        cachedGeoJSON: null,
        dataHash: currentDataHash,
        reason: 'data_changed'
      };
      
    } catch (error) {return {
        needsRefresh: true,
        useCache: false,
        cachedGeoJSON: null,
        dataHash: null,
        reason: 'error'
      };
    }
  },

  /**
   * Convert path to GeoJSON with caching
   * @param {Array|Object} pathData - Path data
   * @param {Array} locations - Location points
   * @param {string} pathType - 'auto' or 'custom'
   * @param {string} dataHash - Data hash for caching
   * @param {Object} options - Additional options
   * @returns {Object} GeoJSON data
   */
  pathToGeoJSON(pathData, locations, pathType, dataHash, options = {}) {
    try {
      const cacheKey = `${pathType}-${options.vehicleIndex || 'all'}`;
      
      // Check cache first
      if (dataHash && geoJSONCache.has(cacheKey) && dataHashCache.get(cacheKey) === dataHash) {
        const cached = geoJSONCache.get(cacheKey);
        return cached;
      }
      
      // Generate new GeoJSON
      let geoJSON;
      
      if (Array.isArray(pathData)) {
        // Simple path array
        geoJSON = this._arrayToGeoJSON(pathData, locations, pathType);
      } else if (pathData.vehiclePaths) {
        // Multi-vehicle path
        geoJSON = this._multiVehicleToGeoJSON(pathData.vehiclePaths, locations, pathType);
      } else if (pathData.type === 'FeatureCollection') {
        // Already GeoJSON
        geoJSON = pathData;
      } else {geoJSON = { type: 'FeatureCollection', features: [] };
      }
      
      // Cache the result
      if (dataHash) {
        geoJSONCache.set(cacheKey, geoJSON);
        dataHashCache.set(cacheKey, dataHash);
        lastUpdateTime.set(cacheKey, Date.now());}return geoJSON;
      
    } catch (error) {return { type: 'FeatureCollection', features: [] };
    }
  },

  /**
   * Convert simple path array to GeoJSON
   * @private
   */
  _arrayToGeoJSON(pathArray, locations, pathType) {
    const coordinates = pathArray
      .map(id => {
        const location = locations.find(loc => loc.id === id);
        return location ? [location.longitude, location.latitude] : null;
      })
      .filter(Boolean);
    
    if (coordinates.length < 2) {
      return { type: 'FeatureCollection', features: [] };
    }
    
    const vehicleId = 1;
    const assignedColor = globalColorManager.getVehicleColor(vehicleId);

    return {
      type: 'FeatureCollection',
      features: [{
        type: 'Feature',
        properties: {
          pathType: pathType,
          vehicle_id: vehicleId,
          color: assignedColor
        },
        geometry: {
          type: 'LineString',
          coordinates: coordinates
        }
      }]
    };
  },

  /**
   * Convert multi-vehicle paths to GeoJSON
   * @private
   */
  _multiVehicleToGeoJSON(vehiclePaths, locations, pathType) {
    const features = [];
    
    vehiclePaths.forEach((vehicle, idx) => {
      if (vehicle.path && vehicle.path.length >= 2) {
        const coordinates = vehicle.path
          .map(point => {
            if (!point) return null;
            
            if (typeof point === 'object' && (point.longitude || point.lng)) {
              return [point.longitude || point.lng, point.latitude || point.lat];
            }
            
            if (typeof point === 'object' && point.id) {
              const loc = locations.find(l => l.id === point.id);
              return loc ? [loc.longitude || loc.lng, loc.latitude || loc.lat] : null;
            }
            
            if (typeof point === 'string') {
              const loc = locations.find(l => l.id === point);
              return loc ? [loc.longitude || loc.lng, loc.latitude || loc.lat] : null;
            }
            
            return null;
          })
          .filter(Boolean);
        
        if (coordinates.length >= 2) {
          const vehicleId = vehicle.id || vehicle.vehicle_id || idx + 1;
          const assignedColor = vehicle.color || globalColorManager.getVehicleColor(vehicleId);
          
          features.push({
            type: 'Feature',
            properties: {
              pathType: pathType,
              vehicle_id: vehicleId,
              color: assignedColor,
              distance: vehicle.distance || 0
            },
            geometry: {
              type: 'LineString',
              coordinates: coordinates
            }
          });
        }
      }
    });
    
    return {
      type: 'FeatureCollection',
      features: features,
      properties: {
        pathType: pathType,
        vehicle_count: features.length,
        is_vrp: true
      }
    };
  },

  /**
   * Clear cache for specific path type
   * @param {string} pathType - Path type to clear
   */
  clearCache(pathType) {
    const keysToDelete = [];
    
    for (const key of geoJSONCache.keys()) {
      if (key.startsWith(pathType)) {
        keysToDelete.push(key);
      }
    }
    
    keysToDelete.forEach(key => {
      geoJSONCache.delete(key);
      dataHashCache.delete(key);
      lastUpdateTime.delete(key);
    });
  },
  
  /**
   * Clear all cached data
   */
  clearAllCache() {
    const cacheSize = geoJSONCache.size;
    geoJSONCache.clear();
    dataHashCache.clear();
    lastUpdateTime.clear();
  },
  
  /**
   * Get cache statistics
   */
  getCacheStats() {
    return {
      size: geoJSONCache.size,
      entries: Array.from(geoJSONCache.keys()),
      lastUpdateTimes: Object.fromEntries(lastUpdateTime.entries())
    };
  }
};
