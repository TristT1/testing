/**
 * Graph Options Configuration
 * This file defines the visual and interaction options for the graph visualization component.
 * Options vary based on the current mode (edit or view).
 */

/**
 * Returns configuration options for the graph based on current mode
 * @param {string} mode - Current operation mode ('edit', 'path', etc.)
 * @returns {Object} Graph visualization options
 */
export const getOptions = (mode) => {
  return {
    autoResize: true,
    height: '100%',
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
      dragNodes: mode === 'edit',  // Only allow node dragging in edit mode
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
      fixed: mode !== 'edit', // Fix nodes in view mode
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