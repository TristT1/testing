/**
 * Color Manager Test Suite
 * Tests for unified VRP color management system
 */

import { VRPColorManager, globalColorManager, ACCESSIBLE_COLOR_PALETTE, LEGACY_COLOR_PALETTE } from '../ColorManager';

describe('VRPColorManager', () => {
  let colorManager;

  beforeEach(() => {
    colorManager = new VRPColorManager();
  });

  afterEach(() => {
    colorManager.reset();
  });

  describe('Basic Color Assignment', () => {
    test('should assign consistent colors for same vehicle ID', () => {
      const color1 = colorManager.getVehicleColor(1);
      const color2 = colorManager.getVehicleColor(1);
      
      expect(color1).toBe(color2);
      expect(color1).toMatch(/^#[0-9A-Fa-f]{6}$/); // Valid hex color
    });

    test('should assign different colors for different vehicles', () => {
      const color1 = colorManager.getVehicleColor(1);
      const color2 = colorManager.getVehicleColor(2);
      
      expect(color1).not.toBe(color2);
    });

    test('should use accessible colors by default', () => {
      const accessibleHexes = ACCESSIBLE_COLOR_PALETTE.map(c => c.hex);
      const color = colorManager.getVehicleColor(1);
      
      expect(accessibleHexes).toContain(color);
    });

    test('should use legacy colors when configured', () => {
      colorManager.updateOptions({ useAccessibleColors: false });
      const color = colorManager.getVehicleColor(1);
      
      expect(LEGACY_COLOR_PALETTE).toContain(color);
    });
  });

  describe('User Preferences', () => {
    test('should respect user color preferences', () => {
      const customColor = '#ff0000';
      colorManager.setUserPreference(1, customColor);
      
      const assignedColor = colorManager.getVehicleColor(1);
      expect(assignedColor).toBe(customColor);
    });

    test('should override default colors with user preferences', () => {
      const vehicleData = { efficiency: 0.9 }; // Would normally get high efficiency color
      colorManager.updateOptions({ enableSemanticMapping: true });
      
      const customColor = '#ff0000';
      colorManager.setUserPreference(1, customColor);
      
      const assignedColor = colorManager.getVehicleColor(1, vehicleData);
      expect(assignedColor).toBe(customColor);
    });
  });

  describe('Semantic Color Mapping', () => {
    beforeEach(() => {
      colorManager.updateOptions({ enableSemanticMapping: true });
    });

    test('should assign colors based on efficiency', () => {
      const highEfficiencyColor = colorManager.getVehicleColor(1;
      const lowEfficiencyColor = colorManager.getVehicleColor(2;
      
      expect(highEfficiencyColor).toBe('#2e7d32'); // High efficiency green
      expect(lowEfficiencyColor).toBe('#d32f2f');  // Low efficiency red
    });

    test('should assign colors based on priority', () => {
      const urgentColor = colorManager.getVehicleColor(1;
      const lowColor = colorManager.getVehicleColor(2;
      
      expect(urgentColor).toBe('#d32f2f'); // Urgent red
      expect(lowColor).toBe('#388e3c');    // Low priority green
    });

    test('should assign colors based on load ratio', () => {
      const fullLoadColor = colorManager.getVehicleColor(1;
      const lightLoadColor = colorManager.getVehicleColor(2;
      
      expect(fullLoadColor).toBe('#d32f2f');  // Full load red
      expect(lightLoadColor).toBe('#388e3c'); // Light load green
    });
  });

  describe('Color Generation Algorithm', () => {
    test('should generate unlimited distinct colors using HSL', () => {
      // Test with more vehicles than palette size
      const paletteSize = ACCESSIBLE_COLOR_PALETTE.length;
      const colors = [];
      
      for (let i = 1; i <= paletteSize + 5; i++) {
        colors.push(colorManager.getVehicleColor(i));
      }
      
      // Should have colors for all vehicles
      expect(colors.length).toBe(paletteSize + 5);
      
      // All should be valid hex colors
      colors.forEach(color => {
        expect(color).toMatch(/^#[0-9A-Fa-f]{6}$/);
      });
    });

    test('should be deterministic for same vehicle ID', () => {
      const manager1 = new VRPColorManager();
      const manager2 = new VRPColorManager();
      
      // Test with vehicle ID beyond palette size to trigger HSL generation
      const color1 = manager1.generateDistinctColor(15);
      const color2 = manager2.generateDistinctColor(15);
      
      expect(color1).toBe(color2);
    });
  });

  describe('Batch Operations', () => {
    test('should assign colors to multiple vehicles', () => {
      const vehiclePaths = [
        { vehicle_id: 1, distance: 10 },
        { vehicle_id: 2, distance: 20 },
        { vehicle_id: 3, distance: 15 }
      ];
      
      const coloredPaths = colorManager.assignVehicleColors(vehiclePaths);
      
      expect(coloredPaths).toHaveLength(3);
      coloredPaths.forEach((vehicle, index) => {
        expect(vehicle.color).toBeDefined();
        expect(vehicle.color).toMatch(/^#[0-9A-Fa-f]{6}$/);
        expect(vehicle.vehicle_id).toBe(index + 1);
      });
    });

    test('should maintain existing colors when present', () => {
      const vehiclePaths = [
        { vehicle_id: 1, distance: 10, color: '#ff0000' },
        { vehicle_id: 2, distance: 20 }
      ];
      
      const coloredPaths = colorManager.assignVehicleColors(vehiclePaths);
      
      expect(coloredPaths[0].color).toBe('#ff0000'); // Existing color preserved
      expect(coloredPaths[1].color).toBeDefined();   // New color assigned
      expect(coloredPaths[1].color).not.toBe('#ff0000');
    });
  });

  describe('Reset and Statistics', () => {
    test('should reset all assignments', () => {
      colorManager.getVehicleColor(1);
      colorManager.getVehicleColor(2);
      colorManager.setUserPreference(3, '#ff0000');
      
      let stats = colorManager.getStatistics();
      expect(stats.totalVehicles).toBeGreaterThan(0);
      
      colorManager.reset();
      stats = colorManager.getStatistics();
      expect(stats.totalVehicles).toBe(0);
      expect(stats.colorsUsed).toBe(0);
      expect(stats.userPreferences).toBe(1); // User preferences persist
    });

    test('should provide accurate statistics', () => {
      colorManager.getVehicleColor(1);
      colorManager.getVehicleColor(2);
      colorManager.setUserPreference(3, '#ff0000');
      
      const stats = colorManager.getStatistics();
      expect(stats.totalVehicles).toBe(2);
      expect(stats.colorsUsed).toBe(2);
      expect(stats.userPreferences).toBe(1);
      expect(stats.availableColors).toBe(ACCESSIBLE_COLOR_PALETTE.length - 2);
    });
  });

  describe('Theme Support', () => {
    test('should adjust colors for dark theme', () => {
      const lightManager = new VRPColorManager({ theme: 'light' });
      const darkManager = new VRPColorManager({ theme: 'dark' });
      
      // Using vehicle ID that triggers HSL generation
      const lightColor = lightManager.generateHSLColor(15);
      const darkColor = darkManager.generateHSLColor(15);
      
      // Colors should be different due to different lightness values
      expect(lightColor).not.toBe(darkColor);
    });
  });
});

describe('Global Color Manager', () => {
  afterEach(() => {
    globalColorManager.reset();
  });

  test('should maintain singleton behavior', () => {
    const color1 = globalColorManager.getVehicleColor(1);
    const color2 = globalColorManager.getVehicleColor(1);
    
    expect(color1).toBe(color2);
  });

  test('should persist state across function calls', () => {
    globalColorManager.getVehicleColor(1);
    globalColorManager.getVehicleColor(2);
    
    const stats = globalColorManager.getStatistics();
    expect(stats.totalVehicles).toBe(2);
  });
});

describe('Color Utilities', () => {
  test('should validate hex color format', () => {
    const manager = new VRPColorManager();
    
    for (let i = 1; i <= 5; i++) {
      const color = manager.getVehicleColor(i);
      expect(color).toMatch(/^#[0-9A-Fa-f]{6}$/);
    }
  });

  test('should handle edge cases', () => {
    const manager = new VRPColorManager();
    
    // Test with string vehicle ID
    const color1 = manager.getVehicleColor('vehicle_1');
    const color2 = manager.getVehicleColor('vehicle_1');
    expect(color1).toBe(color2);
    
    // Test with zero
    const color3 = manager.getVehicleColor(0);
    expect(color3).toMatch(/^#[0-9A-Fa-f]{6}$/);
    
    // Test with negative number
    const color4 = manager.getVehicleColor(-1);
    expect(color4).toMatch(/^#[0-9A-Fa-f]{6}$/);
  });
});
