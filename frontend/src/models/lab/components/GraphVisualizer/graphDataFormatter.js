/**
 * @fileoverview Graph Data Formatting Module
 * 
 * This module provides functionality for formatting graph data for visualization
 * in the LogiSim laboratory environment. It handles:
 * - Node styling and highlighting
 * - Edge styling and path visualization
 * - Visual feedback for user interactions
 * 
 * The module implements a consistent visual language:
 * Colors:
 * - Regular nodes: White with gray border
 * - Selected node: Gold (#ffd700)
 * - Highlighted nodes: Light blue (#d2e5ff)
 * - Regular edges: Gray (#848484)
 * - User path: Blue (#1976d2)
 * - Shortest path: Green (#44b700)
 * - Overlapping paths: Purple (#AA00FF)
 * 
 * @module graphDataFormatter
 */

/**
 * @typedef {Object} Node
 * @property {number|string} id - Unique node identifier
 * @property {string} label - Node label text
 * @property {number} x - X coordinate
 * @property {number} y - Y coordinate
 */

/**
 * @typedef {Object} Edge
 * @property {string} id - Unique edge identifier
 * @property {number|string} from - Source node ID
 * @property {number|string} to - Target node ID
 * @property {string} label - Edge label (typically weight/cost)
 */

/**
 * @typedef {Object} FormattedNode
 * @property {number|string} id - Node identifier
 * @property {string} label - Node label
 * @property {number} x - X coordinate
 * @property {number} y - Y coordinate
 * @property {boolean} fixed - Whether node position is fixed
 * @property {string} shape - Node shape ('circle')
 * @property {Object} color - Node color configuration
 * @property {string} color.background - Background color
 * @property {string} color.border - Border color
 * @property {Object} color.highlight - Highlight colors
 * @property {Object} font - Font configuration
 */

/**
 * @typedef {Object} FormattedEdge
 * @property {string} id - Edge identifier
 * @property {number|string} from - Source node ID
 * @property {number|string} to - Target node ID
 * @property {string} label - Edge label
 * @property {string} color - Edge color
 * @property {number} width - Edge width
 * @property {Object} font - Font configuration
 */

/**
 * @typedef {Object} GraphData
 * @property {Array<Node>} nodes - Array of graph nodes
 * @property {Array<Edge>} edges - Array of graph edges
 */

/**
 * @typedef {Object} FormattedGraphData
 * @property {Array<FormattedNode>} nodes - Formatted nodes with styling
 * @property {Array<FormattedEdge>} edges - Formatted edges with styling
 */

/**
 * Formats graph data for visualization with appropriate styling
 * 
 * This function applies visual styling to graph elements based on their state:
 * - Highlights nodes in paths
 * - Shows selected nodes
 * - Styles edges based on path membership
 * - Applies consistent visual styling
 * 
 * @function getGraphData
 * @param {GraphData} graph - Raw graph data
 * @param {Array<number>} userPath - Node IDs in user-defined path
 * @param {Array<number>} shortestPath - Node IDs in shortest path
 * @param {number|null} selectedNode - Currently selected node ID
 * @returns {FormattedGraphData} Formatted graph data with styling
 * 
 * @example
 * const formattedData = getGraphData(
 *   { nodes: [{id: 1, label: "A"}, ...], edges: [{from: 1, to: 2}, ...] },
 *   [1, 2, 3],  // User path
 *   [1, 4, 3],  // Shortest path
 *   2           // Selected node
 * );
 */
export const getGraphData = (graph, userPath, shortestPath, selectedNode) => {
  // Format nodes with appropriate styling
  const nodes = graph.nodes.map(node => {
    let highlight = false;
    
    if (userPath.includes(node.id) || 
        shortestPath.includes(node.id) || 
        selectedNode === node.id) {
      highlight = true;
    }
    
    return {
      id: node.id,
      label: node.label,
      x: node.x,
      y: node.y,
      fixed: selectedNode !== node.id,
      shape: 'circle',
      color: {
        background: selectedNode === node.id ? '#ffd700' : (highlight ? '#d2e5ff' : '#ffffff'),
        border: highlight ? '#2B7CE9' : '#666666',
        highlight: {
          background: '#d2e5ff',
          border: '#2B7CE9'
        }
      },
      font: { size: 16 }
    };
  });

  // Create sets of edges in paths for efficient lookup
  const shortestPathEdges = new Set();
  if (shortestPath && shortestPath.length > 1) {
    for (let i = 0; i < shortestPath.length - 1; i++) {
      const edgeKey1 = `${shortestPath[i]}-${shortestPath[i+1]}`;
      const edgeKey2 = `${shortestPath[i+1]}-${shortestPath[i]}`;
      shortestPathEdges.add(edgeKey1);
      shortestPathEdges.add(edgeKey2);
    }
  }

  const userPathEdges = new Set();
  if (userPath && userPath.length > 1) {
    for (let i = 0; i < userPath.length - 1; i++) {
      const edgeKey1 = `${userPath[i]}-${userPath[i+1]}`;
      const edgeKey2 = `${userPath[i+1]}-${userPath[i]}`;
      userPathEdges.add(edgeKey1);
      userPathEdges.add(edgeKey2);
    }
  }

  // Format edges with appropriate styling
  const edges = graph.edges.map(edge => {
    let color = '#848484'; // Default gray color for regular edges
    let width = 2;         // Default width

    const edgeKey1 = `${edge.from}-${edge.to}`;
    const edgeKey2 = `${edge.to}-${edge.from}`;

    const isInShortestPath = shortestPathEdges.has(edgeKey1) || shortestPathEdges.has(edgeKey2);
    const isInUserPath = userPathEdges.has(edgeKey1) || userPathEdges.has(edgeKey2);

    if (isInShortestPath && isInUserPath) {
      // Edge is in both paths - purple for overlap
      color = '#AA00FF';
      width = 4;
    } else if (isInShortestPath) {
      // Edge is only in shortest path - green
      color = '#44b700';
      width = 4;
    } else if (isInUserPath) {
      // Edge is only in user path - blue
      color = '#1976d2';
      width = 3;
    }

    return {
      id: edge.id,
      from: edge.from,
      to: edge.to,
      label: edge.label,
      color: color,
      width: width,
      font: {
        size: 14,
        align: 'middle'
      }
    };
  });

  return { nodes, edges };
}; 