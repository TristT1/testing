/**
 * @fileoverview Graph Visualization Options Configuration
 * 
 * This module defines the configuration options for the graph visualization
 * component in the LogiSim laboratory environment. It provides:
 * - Mode-specific interaction settings
 * - Visual styling configuration
 * - Physics and layout settings
 * - User interaction controls
 * 
 * The configuration adapts based on the current operation mode to provide
 * appropriate interaction capabilities and visual feedback.
 * 
 * @module graphOptions
 */

/**
 * @typedef {Object} PhysicsOptions
 * @property {boolean} enabled - Whether physics simulation is enabled
 * @property {Object} stabilization - Physics stabilization settings
 * @property {boolean} stabilization.enabled - Whether stabilization is enabled
 * @property {number} stabilization.iterations - Number of stabilization iterations
 */

/**
 * @typedef {Object} InteractionOptions
 * @property {boolean} hover - Whether hover effects are enabled
 * @property {boolean} hoverConnectedEdges - Whether to highlight connected edges on hover
 * @property {boolean} navigationButtons - Whether to show navigation buttons
 * @property {boolean} keyboard - Whether keyboard shortcuts are enabled
 * @property {boolean} zoomView - Whether zooming is enabled
 * @property {boolean} dragView - Whether panning is enabled
 * @property {boolean} multiselect - Whether multiple selection is enabled
 * @property {boolean} selectConnectedEdges - Whether to select connected edges with nodes
 * @property {number} tooltipDelay - Delay before showing tooltips (ms)
 * @property {boolean} dragNodes - Whether nodes can be dragged
 */

/**
 * @typedef {Object} EdgeOptions
 * @property {Object} arrows - Edge arrow configuration
 * @property {Object} smooth - Edge smoothing configuration
 * @property {number} width - Default edge width
 * @property {Function} selectionWidth - Function to calculate selected edge width
 */

/**
 * @typedef {Object} NodeOptions
 * @property {string} shape - Node shape type
 * @property {number} size - Node size in pixels
 * @property {Object} font - Node label font configuration
 * @property {number} borderWidth - Node border width
 * @property {boolean} shadow - Whether to show node shadows
 * @property {boolean} fixed - Whether nodes are fixed in position
 * @property {Object} chosen - Node selection styling configuration
 */

/**
 * @typedef {Object} GraphOptions
 * @property {boolean} autoResize - Whether to automatically resize
 * @property {string} height - Container height
 * @property {string} width - Container width
 * @property {string} locale - Localization setting
 * @property {boolean} clickToUse - Whether to require click to activate
 * @property {PhysicsOptions} physics - Physics simulation configuration
 * @property {InteractionOptions} interaction - User interaction configuration
 * @property {Object} manipulation - Graph manipulation settings
 * @property {EdgeOptions} edges - Edge styling configuration
 * @property {NodeOptions} nodes - Node styling configuration
 */

/**
 * Generates graph visualization options based on current mode
 * 
 * This function returns a comprehensive configuration object that controls
 * the behavior and appearance of the graph visualization. The configuration
 * adapts based on the current mode to provide appropriate interaction
 * capabilities.
 * 
 * Key features controlled by options:
 * - Physics simulation and stabilization
 * - User interaction capabilities
 * - Visual styling of nodes and edges
 * - Selection and hover behaviors
 * - Layout and positioning
 * 
 * @function getOptions
 * @param {string} mode - Current operation mode ('edit' or 'path')
 * @returns {GraphOptions} Complete graph visualization configuration
 * 
 * @example
 * // Get options for edit mode
 * const editOptions = getOptions('edit');
 * 
 * // Get options for path creation mode
 * const pathOptions = getOptions('path');
 */
export const getOptions = (mode) => {
  return {
    autoResize: false,
    height: '500px',
    width: '100%',
    locale: 'en',
    clickToUse: false,
    physics: {
      enabled: false,
      stabilization: {
        enabled: true,
        iterations: 100
      }
    },
    interaction: {
      hover: true,
      hoverConnectedEdges: true,
      navigationButtons: true,
      keyboard: true,
      zoomView: true,
      dragView: true,
      multiselect: false,
      selectConnectedEdges: true,
      tooltipDelay: 300,
      dragNodes: true,  // Always allow node dragging
      selectable: true, // Ensure nodes are selectable
      zoomSpeed: 1.2,   // Zoom speed multiplier
      zoomMin: 0.2,     // Minimum zoom level (1/5 = 0.2)
      zoomMax: 5.0,     // Maximum zoom level (5x)
    },
    manipulation: {
      enabled: false, // Disable built-in manipulation features
    },
    edges: {
      arrows: { to: false },
      smooth: {
        type: 'continuous',
        forceDirection: 'none',
        roundness: 0.5
      },
      width: 2,
      selectionWidth: function (width) { return width*2; }
    },
    nodes: {
      shape: 'circle',
      size: 25,
      font: {
        size: 16,
        face: 'arial',
        color: '#333333'
      },
      borderWidth: 2,
      shadow: true,
      fixed: false, // Allow dragging in all modes
      chosen: {
        node: function(values, id, selected, hovering) {
          values.borderWidth = 3;
          values.shadow = true;
          if (selected) {
            values.borderColor = '#FFA500';
          }
        }
      }
    }
  };
};
