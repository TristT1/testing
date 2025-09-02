/**
 * TSP Memory Manager
 * Dedicated memory management and long-term stability support for TSP system
 */

import { memoryLeakProtector } from './memoryLeakProtector';
import { performanceMonitor } from './performanceMonitor';

/**
 * TSPMemory manager - Unified management of all memory-related functions
 */
class TspMemoryManager {
  constructor() {
    this.isInitialized = false;
    this.memoryCheckInterval = null;
    
    // Memory threshold configuration
    this.config = {
      // Monitoring interval
      monitoringInterval: 30000, // 30[Text]
      
      // Cache cleanup threshold
      cacheCleanupThreshold: 50, // 50[Text]
      
      // Reference history retention count
      maxReferenceHistory: 5,
      
      // Timer count warning threshold
      timerWarningThreshold: 15,
      
      // Auto cleanup time interval
      autoCleanupInterval: 300000, // 5[Text]Execute cleanup check
      
      // Data expiration time configuration (more reasonable time settings)
      cacheExpirationTime: 900000,     // 15[Text] - GeoJSON cache expiration
      referenceExpirationTime: 1800000, // 30[Text] - Historical reference expiration
      emergencyCleanupTime: 600000     // 10[Text] - Emergency cleanup threshold
    };
  }

  /**
   * Initialize TSP memory management
   */
  initialize() {
    if (this.isInitialized) {
      return;
    }

    // Start memory leak protection
    memoryLeakProtector.startMonitoring(this.config.monitoringInterval);

    // Setup auto cleanup
    this.setupAutoCleanup();

    // Listen for page unload events
    this.setupPageUnloadHandler();

    // Setup memory pressure detection
    this.setupMemoryPressureDetection();

    this.isInitialized = true;

  }

  /**
   * Setup auto cleanup
   */
  setupAutoCleanup() {
    this.memoryCheckInterval = memoryLeakProtector.timerManager.safeSetInterval(() => {
      this.performRoutineCleanup();
    }, this.config.autoCleanupInterval);
  }

  /**
   * Setup page unload handler
   */
  setupPageUnloadHandler() {
    const handleUnload = () => {
      this.cleanup();
    };

    window.addEventListener('beforeunload', handleUnload);
    window.addEventListener('unload', handleUnload);

    // Save cleanup function reference for later removal
    this.unloadHandler = handleUnload;
  }

  /**
   * Setup memory pressure detection
   */
  setupMemoryPressureDetection() {
    // If browser supports memory info API
    if (performance.memory) {
      memoryLeakProtector.timerManager.safeSetInterval(() => {
        const memInfo = performance.memory;
        const usageRatio = memInfo.usedJSHeapSize / memInfo.jsHeapSizeLimit;

        if (usageRatio > 0.8) {
          console.warn('Memory pressure detected:', {
            usage: (usageRatio * 100).toFixed(1) + '%',
            used: Math.round(memInfo.usedJSHeapSize / 1024 / 1024) + 'MB',
            limit: Math.round(memInfo.jsHeapSizeLimit / 1024 / 1024) + 'MB'
          });
          
          this.handleMemoryPressure();
        }
      }, 10000); // [Text]10[Text]
    }
  }

  /**
   * Handle memory pressure
   */
  handleMemoryPressure() {

    // Immediately execute cleanup
    this.performEmergencyCleanup();
  }

  /**
   * Routine cleanup
   */
  performRoutineCleanup() {

    // Clean up expired cache entries (using 15 minute expiration)
    memoryLeakProtector.cacheSizeMonitor.caches.forEach((cache, name) => {
      if (cache.clearOldEntries) {
        cache.clearOldEntries(this.config.cacheExpirationTime);
      }
    });

    // Clean up expired references (using 30 minute expiration)
    memoryLeakProtector.referenceManager.cleanupOldReferences(this.config.referenceExpirationTime);

    // Check timer count
    const timerCount = memoryLeakProtector.timerManager.getActiveTimersCount();
    if (timerCount.total > this.config.timerWarningThreshold) {
      console.warn('High timer count detected:', timerCount);
    }

    // Generate memory report
    this.generateMemoryReport();
  }

  /**
   * Emergency cleanup
   */
  performEmergencyCleanup() {

    // Use shorter expiration time in emergency (10 minutes)
    memoryLeakProtector.cacheSizeMonitor.caches.forEach((cache, name) => {
      if (cache.clearOldEntries) {
        cache.clearOldEntries(this.config.emergencyCleanupTime);
        console.log('[EMERGENCY] Cleared cache:', name);
      }
    });

    // Emergency cleanup (10 minutes)
    memoryLeakProtector.referenceManager.cleanupOldReferences(this.config.emergencyCleanupTime);
    
    // Emergency cleanup
    memoryLeakProtector.emergencyCleanup();

    // Additional TSP-specific cleanup
    this.clearTspSpecificData();
  }

  /**
   * Clean up TSP-specific data
   */
  clearTspSpecificData() {
    // Clean up large path data references
    const largeRefs = ['autoPath', 'customPath', 'locations', 'visualizationPath'];
    
    largeRefs.forEach(refName => {
      memoryLeakProtector.referenceManager.updateReference(refName, null);
    });

  }

  /**
   * Generate memory report
   */
  generateMemoryReport() {
    const report = memoryLeakProtector.performMemoryCheck();
    
    // Add TSP-specific information
    report.tspSpecific = {
      cacheRegistered: memoryLeakProtector.cacheSizeMonitor.caches.size,
      performanceMonitorActive: !!performanceMonitor.autoLogInterval
    };

    return report;
  }

  /**
   * Manually trigger memory optimization
   */
  optimizeMemory() {

    this.performRoutineCleanup();
    
    // If supported, trigger garbage collection
    if (window.gc) {
      window.gc();

    }
  }

  /**
   * Get memory usage statistics
   */
  getMemoryStats() {
    const report = this.generateMemoryReport();
    
    return {
      timestamp: new Date().toISOString(),
      memoryPressure: this.calculateMemoryPressure(),
      activeTimers: report.activeTimers,
      cacheStatus: report.caches,
      browserMemory: report.browserMemory,
      recommendations: this.generateRecommendations(report)
    };
  }

  /**
   * Calculate memory pressure level
   */
  calculateMemoryPressure() {
    if (!performance.memory) {
      return { level: 'unknown', reason: 'Memory API not available' };
    }

    const memInfo = performance.memory;
    const usageRatio = memInfo.usedJSHeapSize / memInfo.jsHeapSizeLimit;

    if (usageRatio > 0.9) {
      return { level: 'critical', percentage: (usageRatio * 100).toFixed(1) };
    } else if (usageRatio > 0.7) {
      return { level: 'high', percentage: (usageRatio * 100).toFixed(1) };
    } else if (usageRatio > 0.5) {
      return { level: 'moderate', percentage: (usageRatio * 100).toFixed(1) };
    } else {
      return { level: 'low', percentage: (usageRatio * 100).toFixed(1) };
    }
  }

  /**
   * Generate optimization suggestions
   */
  generateRecommendations(report) {
    const recommendations = [];

    // Check timer count
    if (report.activeTimers.total > 10) {
      recommendations.push({
        type: 'timers',
        message: 'Recommend checking timer usage - currently have ' + report.activeTimers.total + ' active timers',
        priority: 'medium'
      });
    }

    // Check cache size
    Object.entries(report.caches).forEach(([name, info]) => {
      if (info.status === 'critical') {
        recommendations.push({
          type: 'cache',
          message: 'Cache ' + name + ' too large (' + info.size + ' items), recommend cleanup',
          priority: 'high'
        });
      }
    });

    // Check browser memory
    if (report.browserMemory && this.calculateMemoryPressure().level === 'critical') {
      recommendations.push({
        type: 'memory',
        message: 'Memory usage too high, recommend execute cleanup operation',
        priority: 'critical'
      });
    }

    return recommendations;
  }

  /**
   * Complete cleanup - called on page unload
   */
  cleanup() {

    // Stop all monitoring
    if (this.memoryCheckInterval) {
      memoryLeakProtector.timerManager.clearInterval(this.memoryCheckInterval);
    }

    // Clean up memory protector
    memoryLeakProtector.cleanup();

    // Stop performance monitoring
    performanceMonitor.stopAutoLogging();

    // Remove event listeners
    if (this.unloadHandler) {
      window.removeEventListener('beforeunload', this.unloadHandler);
      window.removeEventListener('unload', this.unloadHandler);
    }

    this.isInitialized = false;

  }
}

// Create global instance
export const tspMemoryManager = new TspMemoryManager();

// Expose to window for debugging in development environment
if (process.env.NODE_ENV === 'development') {
  window.tspMemoryManager = tspMemoryManager;
}
