/**
 * Memory Leak Protector for TSP System
 * [Text]
 */

/**
 * [Text]
 */
class TimerManager {
  constructor() {
    this.timers = new Set(); // [Text]
    this.intervals = new Set(); // [Text]interval
  }

  // [Text]setTimeout，[Text]
  safeSetTimeout(callback, delay) {
    const timerId = setTimeout(() => {
      this.timers.delete(timerId);
      callback();
    }, delay);
    
    this.timers.add(timerId);
    return timerId;
  }

  // [Text]setInterval，[Text]
  safeSetInterval(callback, interval) {
    const intervalId = setInterval(callback, interval);
    this.intervals.add(intervalId);
    return intervalId;
  }

  // [Text]
  clearTimer(timerId) {
    if (this.timers.has(timerId)) {
      clearTimeout(timerId);
      this.timers.delete(timerId);
    }
  }

  // [Text]interval
  clearInterval(intervalId) {
    if (this.intervals.has(intervalId)) {
      clearInterval(intervalId);
      this.intervals.delete(intervalId);
    }
  }

  // [Text]
  clearAllTimers() {
    this.timers.forEach(timerId => clearTimeout(timerId));
    this.intervals.forEach(intervalId => clearInterval(intervalId));
    
    this.timers.clear();
    this.intervals.clear();

  }

  // [Text]
  getActiveTimersCount() {
    return {
      timeouts: this.timers.size,
      intervals: this.intervals.size,
      total: this.timers.size + this.intervals.size
    };
  }
}

/**
 * [Text] - [Text]
 */
class ReferenceManager {
  constructor() {
    this.references = new Map(); // [Text]Map[Text]forEach[Text]
    this.maxRefSize = 100; // [Text]100[Text]
  }

  // [Text]
  updateReference(key, value, maxHistory = 5) {
    if (!this.references.has(key)) {
      this.references.set(key, []);
    }

    const history = this.references.get(key);
    
    // [Text]
    if (history.length >= maxHistory) {
      history.shift(); // [Text]
    }
    
    // [Text]
    history.push({
      value: this.deepClone(value),
      timestamp: Date.now()
    });
  }

  // [Text]
  getLatestReference(key) {
    const history = this.references.get(key);
    return history && history.length > 0 ? history[history.length - 1].value : null;
  }

  // [Text]
  cleanupOldReferences(maxAge = 300000) { // 5[Text]
    const now = Date.now();
    
    this.references.forEach((history, key) => {
      const filtered = history.filter(ref => now - ref.timestamp < maxAge);
      
      if (filtered.length === 0) {
        this.references.delete(key);
      } else if (filtered.length !== history.length) {
        this.references.set(key, filtered);
      }
    });
  }

  // [Text] - [Text]
  clearAllReferences() {
    this.references.clear();
  }

  // [Text]（[Text]，[Text]）
  deepClone(obj) {
    if (obj === null || typeof obj !== 'object') return obj;
    if (obj instanceof Date) return new Date(obj);
    if (Array.isArray(obj)) return obj.map(item => this.deepClone(item));
    
    const cloned = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        cloned[key] = this.deepClone(obj[key]);
      }
    }
    return cloned;
  }
}

/**
 * Cache[Text]
 */
class CacheSizeMonitor {
  constructor() {
    this.caches = new Map(); // [Text]Cache[Text]
    this.sizeThresholds = {
      warning: 50,  // 50[Text]
      critical: 100 // 100[Text]
    };
  }

  // [Text]Cache[Text]
  registerCache(name, cacheInstance) {
    this.caches.set(name, cacheInstance);
  }

  // [Text]Cache[Text]
  checkCacheSizes() {
    const report = {};
    
    this.caches.forEach((cache, name) => {
      const size = cache.size || (cache.cache ? cache.cache.size : 0);
      const status = this.getCacheStatus(size);
      
      report[name] = {
        size,
        status,
        maxSize: cache.maxSize || 'unlimited'
      };

      if (status === 'critical') {

        this.triggerCacheCleanup(cache, name);
      } else if (status === 'warning') {

      }
    });

    return report;
  }

  getCacheStatus(size) {
    if (size >= this.sizeThresholds.critical) return 'critical';
    if (size >= this.sizeThresholds.warning) return 'warning';
    return 'normal';
  }

  // [Text]Cache[Text]
  triggerCacheCleanup(cache, name) {
    if (cache.clearOldEntries) {
      cache.clearOldEntries();
    } else if (cache.clear) {
      // [Text]25%
      const targetSize = Math.floor(cache.size * 0.25);

      // [Text] - [Text]
      if (cache.cache && cache.accessOrder) {
        const toKeep = cache.accessOrder.slice(-targetSize);
        const newCache = new Map();
        
        toKeep.forEach(key => {
          newCache.set(key, cache.cache.get(key));
        });
        
        cache.cache.clear();
        toKeep.forEach(key => {
          cache.cache.set(key, newCache.get(key));
        });
        cache.accessOrder = toKeep;
      }
    }
  }
}

/**
 * [Text]
 */
class MemoryLeakProtector {
  constructor() {
    this.timerManager = new TimerManager();
    this.referenceManager = new ReferenceManager();
    this.cacheSizeMonitor = new CacheSizeMonitor();
    
    this.monitoringInterval = null;
    this.isMonitoring = false;
  }

  // [Text]
  startMonitoring(intervalMs = 30000) { // [Text]30[Text]
    if (this.isMonitoring) {
      return;
    }

    this.isMonitoring = true;
    
    this.monitoringInterval = this.timerManager.safeSetInterval(() => {
      this.performMemoryCheck();
    }, intervalMs);

  }

  // [Text]
  stopMonitoring() {
    if (this.monitoringInterval) {
      this.timerManager.clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }
    
    this.isMonitoring = false;

  }

  // [Text]
  performMemoryCheck() {
    const timerCount = this.timerManager.getActiveTimersCount();
    const cacheReport = this.cacheSizeMonitor.checkCacheSizes();
    
    // [Text]
    this.referenceManager.cleanupOldReferences();
    
    // Check timer count
    if (timerCount.total > 20) {

    }

    // Generate memory report
    const memoryReport = {
      timestamp: new Date().toISOString(),
      activeTimers: timerCount,
      caches: cacheReport,
      browserMemory: this.getBrowserMemoryInfo()
    };

    return memoryReport;
  }

  // [Text]（[Text]）
  getBrowserMemoryInfo() {
    if (performance.memory) {
      return {
        usedJSHeapSize: Math.round(performance.memory.usedJSHeapSize / 1024 / 1024) + 'MB',
        totalJSHeapSize: Math.round(performance.memory.totalJSHeapSize / 1024 / 1024) + 'MB',
        jsHeapSizeLimit: Math.round(performance.memory.jsHeapSizeLimit / 1024 / 1024) + 'MB'
      };
    }
    return null;
  }

  // [Text]
  emergencyCleanup() {

    // [Text]
    this.timerManager.clearAllTimers();
    
    // [Text]Cache
    this.cacheSizeMonitor.caches.forEach((cache, name) => {
      if (cache.clear) {
        cache.clear();

      }
    });
    
    // [Text]（[Text]）
    if (window.gc) {
      window.gc();

    }
  }

  // [Text]（[Text]）
  cleanup() {
    this.stopMonitoring();
    this.timerManager.clearAllTimers();
    this.referenceManager.clearAllReferences();

  }
}

// Create global instance
export const memoryLeakProtector = new MemoryLeakProtector();

// [Text]
export { TimerManager, ReferenceManager, CacheSizeMonitor };

// Expose to window for debugging in development environment
if (process.env.NODE_ENV === 'development') {
  window.tspMemoryProtector = memoryLeakProtector;
}
