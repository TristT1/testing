/**
 * Unified VRP Color Management System
 * Centralized color assignment and management for vehicle routing paths
 * Supports accessibility, theming, and user preferences
 */

/**
 * Accessibility-friendly color palette
 * Colors chosen for maximum contrast and color-blind compatibility
 */
export const ACCESSIBLE_COLOR_PALETTE = [
  { hex: '#1f77b4', name: 'Strong Blue', contrast: 'high' },
  { hex: '#ff7f0e', name: 'Strong Orange', contrast: 'high' },
  { hex: '#2ca02c', name: 'Strong Green', contrast: 'high' },
  { hex: '#d62728', name: 'Strong Red', contrast: 'high' },
  { hex: '#9467bd', name: 'Strong Purple', contrast: 'high' },
  { hex: '#8c564b', name: 'Strong Brown', contrast: 'high' },
  { hex: '#e377c2', name: 'Strong Pink', contrast: 'high' },
  { hex: '#7f7f7f', name: 'Strong Gray', contrast: 'high' },
  { hex: '#bcbd22', name: 'Strong Olive', contrast: 'high' },
  { hex: '#17becf', name: 'Strong Cyan', contrast: 'high' }
];

/**
 * Legacy color palette for backward compatibility
 */
export const LEGACY_COLOR_PALETTE = [
  '#4285F4', // Google Blue
  '#EA4335', // Google Red
  '#FBBC05', // Google Yellow
  '#34A853', // Google Green
  '#9C27B0', // Purple
  '#FF9800', // Orange
  '#00BCD4', // Cyan
  '#E91E63', // Pink
  '#673AB7', // Deep Purple
  '#009688'  // Teal
];

/**
 * Semantic color mapping for business logic
 */
export const SEMANTIC_COLORS = {
  efficiency: {
    high: '#2e7d32',    // Dark Green
    medium: '#1976d2',  // Blue
    low: '#d32f2f'      // Red
  },
  priority: {
    urgent: '#d32f2f',     // Red
    high: '#f57c00',       // Orange
    medium: '#1976d2',     // Blue
    low: '#388e3c'         // Green
  },
  load: {
    full: '#d32f2f',       // Red
    heavy: '#f57c00',      // Orange
    medium: '#1976d2',     // Blue
    light: '#388e3c'       // Green
  }
};

/**
 * Main Color Manager Class
 */
export class VRPColorManager {
  constructor(options = {}) {
    this.options = {
      useAccessibleColors: true,
      enableSemanticMapping: false,
      colorBlindMode: false,
      theme: 'light',
      ...options
    };
    
    this.usedColors = new Set();
    this.vehicleColorMap = new Map();
    this.userPreferences = {};
  }

  /**
   * Get the active color palette based on settings
   */
  getActivePalette() {
    return this.options.useAccessibleColors 
      ? ACCESSIBLE_COLOR_PALETTE.map(c => c.hex)
      : LEGACY_COLOR_PALETTE;
  }

  /**
   * Generate a distinct color for a vehicle
   * @param {number|string} vehicleId - Vehicle identifier
   * @param {Object} vehicleData - Vehicle data for semantic mapping
   * @returns {string} Hex color code
   */
  getVehicleColor(vehicleId, vehicleData = {}) {
    // 1. Check user preferences first
    if (this.userPreferences[vehicleId]) {
      return this.userPreferences[vehicleId];
    }

    // 2. Check if color already assigned
    if (this.vehicleColorMap.has(vehicleId)) {
      return this.vehicleColorMap.get(vehicleId);
    }

    // 3. Semantic mapping if enabled
    if (this.options.enableSemanticMapping && vehicleData) {
      const semanticColor = this.getSemanticColor(vehicleData);
      if (semanticColor) {
        this.vehicleColorMap.set(vehicleId, semanticColor);
        return semanticColor;
      }
    }

    // 4. Generate distinct color
    const color = this.generateDistinctColor(vehicleId);
    this.vehicleColorMap.set(vehicleId, color);
    this.usedColors.add(color);
    
    return color;
  }

  /**
   * Generate a color based on semantic rules
   * @param {Object} vehicleData - Vehicle performance data
   * @returns {string|null} Semantic color or null if not applicable
   */
  getSemanticColor(vehicleData) {
    const { efficiency, priority, loadRatio } = vehicleData;
    
    // Priority-based coloring
    if (priority) {
      return SEMANTIC_COLORS.priority[priority] || null;
    }
    
    // Efficiency-based coloring
    if (typeof efficiency === 'number') {
      if (efficiency >= 0.8) return SEMANTIC_COLORS.efficiency.high;
      if (efficiency >= 0.5) return SEMANTIC_COLORS.efficiency.medium;
      return SEMANTIC_COLORS.efficiency.low;
    }
    
    // Load-based coloring
    if (typeof loadRatio === 'number') {
      if (loadRatio >= 0.9) return SEMANTIC_COLORS.load.full;
      if (loadRatio >= 0.7) return SEMANTIC_COLORS.load.heavy;
      if (loadRatio >= 0.4) return SEMANTIC_COLORS.load.medium;
      return SEMANTIC_COLORS.load.light;
    }
    
    return null;
  }

  /**
   * Generate a distinct color using algorithmic approach
   * @param {number|string} vehicleId - Vehicle identifier
   * @returns {string} Hex color code
   */
  generateDistinctColor(vehicleId) {
    const palette = this.getActivePalette();
    const availableColors = palette.filter(color => !this.usedColors.has(color));
    
    // If we have available colors, use them
    if (availableColors.length > 0) {
      // Use deterministic selection based on vehicle ID for consistency
      const index = this.hashCode(vehicleId.toString()) % availableColors.length;
      return availableColors[index];
    }
    
    // If all colors are used, generate using HSL space
    return this.generateHSLColor(vehicleId);
  }

  /**
   * Generate color using HSL color space for unlimited distinct colors
   * @param {number|string} vehicleId - Vehicle identifier
   * @returns {string} Hex color code
   */
  generateHSLColor(vehicleId) {
    const hash = this.hashCode(vehicleId.toString());
    const hue = (hash * 137.508) % 360; // Golden angle approximation
    const saturation = 65 + (hash % 20); // 65-85%
    const lightness = this.options.theme === 'dark' ? 65 : 45; // Adjust for theme
    
    return this.hslToHex(hue, saturation, lightness);
  }

  /**
   * Convert HSL to Hex color
   * @param {number} h - Hue (0-360)
   * @param {number} s - Saturation (0-100)
   * @param {number} l - Lightness (0-100)
   * @returns {string} Hex color code
   */
  hslToHex(h, s, l) {
    l /= 100;
    const a = s * Math.min(l, 1 - l) / 100;
    const f = n => {
      const k = (n + h / 30) % 12;
      const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
      return Math.round(255 * color).toString(16).padStart(2, '0');
    };
    return `#${f(0)}${f(8)}${f(4)}`;
  }

  /**
   * Simple hash function for consistent color assignment
   * @param {string} str - String to hash
   * @returns {number} Hash code
   */
  hashCode(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash);
  }

  /**
   * Batch assign colors to multiple vehicles
   * @param {Array} vehiclePaths - Array of vehicle path objects
   * @returns {Array} Vehicle paths with assigned colors
   */
  assignVehicleColors(vehiclePaths) {
    return vehiclePaths.map(vehicle => ({
      ...vehicle,
      color: this.getVehicleColor(
        vehicle.vehicle_id || vehicle.id, 
        {
          distance: vehicle.distance,
          efficiency: vehicle.efficiency,
          priority: vehicle.priority,
          loadRatio: vehicle.loadRatio
        }
      )
    }));
  }

  /**
   * Set user color preference for a vehicle
   * @param {number|string} vehicleId - Vehicle identifier
   * @param {string} color - Hex color code
   */
  setUserPreference(vehicleId, color) {
    this.userPreferences[vehicleId] = color;
    this.vehicleColorMap.set(vehicleId, color);
  }

  /**
   * Clear all color assignments and start fresh
   */
  reset() {
    this.usedColors.clear();
    this.vehicleColorMap.clear();
  }

  /**
   * Update manager options
   * @param {Object} newOptions - New option values
   */
  updateOptions(newOptions) {
    this.options = { ...this.options, ...newOptions };
    
    // If switching palettes, reset assignments
    if (newOptions.useAccessibleColors !== undefined || 
        newOptions.theme !== undefined) {
      this.reset();
    }
  }

  /**
   * Get color statistics
   * @returns {Object} Color usage statistics
   */
  getStatistics() {
    return {
      totalVehicles: this.vehicleColorMap.size,
      colorsUsed: this.usedColors.size,
      availableColors: this.getActivePalette().length - this.usedColors.size,
      userPreferences: Object.keys(this.userPreferences).length
    };
  }
}

/**
 * Global color manager instance
 */
export const globalColorManager = new VRPColorManager();

/**
 * Utility functions for common color operations
 */
export const ColorUtils = {
  /**
   * Check if a color meets accessibility contrast requirements
   * @param {string} color - Hex color code
   * @param {string} background - Background hex color
   * @returns {boolean} True if accessible
   */
  isAccessible(color, background = '#ffffff') {
    // Simplified contrast ratio check
    const getLuminance = (hex) => {
      const rgb = parseInt(hex.slice(1), 16);
      const r = (rgb >> 16) & 0xff;
      const g = (rgb >> 8) & 0xff;
      const b = (rgb >> 0) & 0xff;
      return 0.299 * r + 0.587 * g + 0.114 * b;
    };
    
    const colorLum = getLuminance(color);
    const bgLum = getLuminance(background);
    const ratio = Math.abs(colorLum - bgLum) / 255;
    
    return ratio > 0.5; // Simplified threshold
  },

  /**
   * Get complementary color
   * @param {string} color - Hex color code
   * @returns {string} Complementary hex color
   */
  getComplementary(color) {
    const rgb = parseInt(color.slice(1), 16);
    const r = (rgb >> 16) & 0xff;
    const g = (rgb >> 8) & 0xff;
    const b = (rgb >> 0) & 0xff;
    
    const compR = 255 - r;
    const compG = 255 - g;
    const compB = 255 - b;
    
    return `#${compR.toString(16).padStart(2, '0')}${compG.toString(16).padStart(2, '0')}${compB.toString(16).padStart(2, '0')}`;
  }
};

export default VRPColorManager;
