/**
 * Performance Monitoring for TSP Smart Refresh System
 * Tracks cache hits, render times, and optimization effectiveness
 */

import { memoryLeakProtector } from './memoryLeakProtector';
import { isDebugEnabled } from './debug';

class PerformanceMonitor {
  constructor() {
    this.metrics = {
      // Cache performance
      cacheHits: 0,
      cacheMisses: 0,
      
      // Render performance
      totalRenders: 0,
      skippedRenders: 0,
      averageRenderTime: 0,
      
      // Update performance
      batchedUpdates: 0,
      individualUpdates: 0,
      
      // Memory usage
      cacheSize: 0,
      maxCacheSize: 0
    };
    
    this.renderTimes = [];
    this.startTime = Date.now();
  }

  /**
   * Record cache hit
   */
  recordCacheHit() {
    this.metrics.cacheHits++;
    this.logMetric('Cache hit recorded');
  }

  /**
   * Record cache miss
   */
  recordCacheMiss() {
    this.metrics.cacheMisses++;
    this.logMetric('Cache miss recorded');
  }

  /**
   * Record render start
   * @returns {function} Function to call when render completes
   */
  startRender() {
    const startTime = performance.now();
    this.metrics.totalRenders++;
    
    return () => {
      const renderTime = performance.now() - startTime;
      this.recordRenderTime(renderTime);
    };
  }

  /**
   * Record skipped render
   */
  recordSkippedRender() {
    this.metrics.skippedRenders++;
    this.logMetric('Render skipped due to smart refresh');
  }

  /**
   * Record render time
   * @param {number} time - Render time in milliseconds
   */
  recordRenderTime(time) {
    this.renderTimes.push(time);
    
    // Keep only last 100 measurements
    if (this.renderTimes.length > 100) {
      this.renderTimes.shift();
    }
    
    // Update average
    this.metrics.averageRenderTime = 
      this.renderTimes.reduce((sum, t) => sum + t, 0) / this.renderTimes.length;
    
    this.logMetric(`Render completed in ${time.toFixed(2)}ms`);
  }

  /**
   * Record batch update
   * @param {number} updateCount - Number of updates in batch
   */
  recordBatchUpdate(updateCount) {
    this.metrics.batchedUpdates++;
    this.logMetric(`Batch update with ${updateCount} operations`);
  }

  /**
   * Record individual update
   */
  recordIndividualUpdate() {
    this.metrics.individualUpdates++;
    this.logMetric('Individual update recorded');
  }

  /**
   * Update cache size metrics
   * @param {number} currentSize - Current cache size
   * @param {number} maxSize - Maximum cache size
   */
  updateCacheSize(currentSize, maxSize) {
    this.metrics.cacheSize = currentSize;
    this.metrics.maxCacheSize = Math.max(this.metrics.maxCacheSize, currentSize);
  }

  /**
   * Get performance statistics
   * @returns {Object} Performance stats
   */
  getStats() {
    const cacheHitRatio = this.metrics.cacheHits / 
      (this.metrics.cacheHits + this.metrics.cacheMisses) || 0;
    
    const renderSkipRatio = this.metrics.skippedRenders / 
      (this.metrics.totalRenders + this.metrics.skippedRenders) || 0;
    
    const uptime = Date.now() - this.startTime;
    
    return {
      cache: {
        hits: this.metrics.cacheHits,
        misses: this.metrics.cacheMisses,
        hitRatio: cacheHitRatio,
        size: this.metrics.cacheSize,
        maxSize: this.metrics.maxCacheSize
      },
      rendering: {
        totalRenders: this.metrics.totalRenders,
        skippedRenders: this.metrics.skippedRenders,
        skipRatio: renderSkipRatio,
        averageTime: this.metrics.averageRenderTime,
        recentTimes: this.renderTimes.slice(-10) // Last 10 render times
      },
      updates: {
        batched: this.metrics.batchedUpdates,
        individual: this.metrics.individualUpdates,
        batchRatio: this.metrics.batchedUpdates / 
          (this.metrics.batchedUpdates + this.metrics.individualUpdates) || 0
      },
      system: {
        uptime: uptime,
        uptimeFormatted: this.formatUptime(uptime)
      }
    };
  }

  /**
   * Get performance summary
   * @returns {string} Human readable summary
   */
  getSummary() {
    const stats = this.getStats();
    
    return `TSP Performance Summary:
Cache Hit Ratio: ${(stats.cache.hitRatio * 100).toFixed(1)}%
Render Skip Ratio: ${(stats.rendering.skipRatio * 100).toFixed(1)}%
Average Render Time: ${stats.rendering.averageTime.toFixed(2)}ms
Batch Update Ratio: ${(stats.updates.batchRatio * 100).toFixed(1)}%
Uptime: ${stats.system.uptimeFormatted}`;
  }

  /**
   * Reset all metrics
   */
  reset() {
    this.metrics = {
      cacheHits: 0,
      cacheMisses: 0,
      totalRenders: 0,
      skippedRenders: 0,
      averageRenderTime: 0,
      batchedUpdates: 0,
      individualUpdates: 0,
      cacheSize: 0,
      maxCacheSize: 0
    };
    
    this.renderTimes = [];
    this.startTime = Date.now();
    
    this.logMetric('Performance metrics reset');
  }

  /**
   * Log metric if debugging is enabled
   * @param {string} message - Metric message
   */
  logMetric(message) {
    if (isDebugEnabled()) {

    }
  }

  /**
   * Format uptime for display
   * @param {number} ms - Uptime in milliseconds
   * @returns {string} Formatted uptime
   */
  formatUptime(ms) {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`;
    } else {
      return `${seconds}s`;
    }
  }

  /**
   * Auto-log performance stats periodically
   * @param {number} intervalMs - Interval in milliseconds (default: 30 seconds)
   */
  startAutoLogging(intervalMs = 30000) {
    if (!isDebugEnabled()) return;
    
    // Start automatic performance logging
    this.autoLogInterval = memoryLeakProtector.timerManager.safeSetInterval(() => {
      this.logMetric(`Performance stats: ${this.getSummary()}`);
    }, intervalMs);
  }

  /**
   * Stop auto-logging
   */
  stopAutoLogging() {
    if (this.autoLogInterval) {
      memoryLeakProtector.timerManager.clearInterval(this.autoLogInterval);
      this.autoLogInterval = null;
    }
  }
}

// Global performance monitor instance
export const performanceMonitor = new PerformanceMonitor();

// Start auto-logging in development
if (isDebugEnabled()) {
  performanceMonitor.startAutoLogging();
}

// Expose to window for debugging
if (typeof window !== 'undefined' && isDebugEnabled()) {
  window.tspPerformance = performanceMonitor;
}
