/**
 * @fileoverview Graph Operations Utility Module
 * 
 * This module provides utility functions for managing network graphs in the
 * LogiSim laboratory environment. It includes functionality for:
 * - Creating new graphs
 * - Saving graphs to JSON files
 * - Loading graphs from JSON files
 * - Processing and validating graph data
 * 
 * The module ensures data consistency and proper formatting of graph elements
 * while providing user feedback through the UI.
 * 
 * @module graphOperations
 */

/**
 * Creates a new empty graph after user confirmation
 * Clears all existing nodes and edges from the graph
 * 
 * @function handleNewGraph
 * @param {Function} setNodes - State setter for graph nodes
 * @param {Function} setEdges - State setter for graph edges
 * 
 * @example
 * handleNewGraph(setNodes, setEdges);
 */
export const handleNewGraph = (setNodes, setEdges) => {
  if (window.confirm("Are you sure you want to create a new network graph? This will clear all current nodes and edges.")) {
    setNodes([]);
    setEdges([]);
  }
};

/**
 * Saves the current graph to a JSON file
 * Exports the graph data in a standardized format
 * 
 * @function handleSaveGraph
 * @param {Array} nodes - Array of graph nodes
 * @param {Array} edges - Array of graph edges
 * @throws {Error} When serialization or file creation fails
 * 
 * @example
 * handleSaveGraph(graphNodes, graphEdges);
 */
export const handleSaveGraph = (nodes, edges) => {
  try {
    const graphData = { nodes, edges };
    const jsonData = JSON.stringify(graphData, null, 2);
    const blob = new Blob([jsonData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'network_graph.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error("Failed to save graph:", error.message || "Unknown error");
    alert("Failed to save graph: " + (error.message || "Unknown error"));
  }
};

/**
 * Processes and standardizes edge data
 * Ensures all required properties are present and properly formatted
 * 
 * @function processEdges
 * @private
 * @param {Array} edges - Array of edge objects to process
 * @returns {Array} Processed edge objects with standardized properties
 * 
 * @typedef {Object} ProcessedEdge
 * @property {string} id - Unique edge identifier
 * @property {number} from - Source node ID (rounded)
 * @property {number} to - Target node ID (rounded)
 * @property {string} label - Edge weight as string
 * @property {number} length - Edge weight as number
 * 
 * @example
 * const processedEdges = processEdges([
 *   { from: "1", to: "2", label: "5" }
 * ]);
 */
const processEdges = (edges) => {
  return edges.map(edge => {
    const edgeId = edge.id || `e${Math.random().toString(36).substring(2, 10)}`;
    const from = typeof edge.from === 'number' ? Math.round(edge.from) : 
                (typeof edge.from_ === 'number' ? Math.round(edge.from_) : 
                Math.round(Number(edge.from || edge.from_ || "0")));
    const to = typeof edge.to === 'number' ? Math.round(edge.to) : Math.round(Number(edge.to || "0"));
    let weight = 1;
    if (edge.label && !isNaN(Number(edge.label))) {
      weight = Math.round(Number(edge.label));
    } else if (edge.length && !isNaN(Number(edge.length))) {
      weight = Math.round(Number(edge.length));
    }
    
    return {
      id: edgeId,
      from: from,
      to: to,
      label: String(weight),
      length: weight
    };
  });
};

/**
 * Processes and standardizes node data
 * Ensures all required properties are present and properly formatted
 * 
 * @function processNodes
 * @private
 * @param {Array} nodes - Array of node objects to process
 * @returns {Array} Processed node objects with standardized properties
 * 
 * @typedef {Object} ProcessedNode
 * @property {number} id - Node identifier (rounded)
 * @property {string} label - Node label
 * @property {number} x - X coordinate (rounded)
 * @property {number} y - Y coordinate (rounded)
 * 
 * @example
 * const processedNodes = processNodes([
 *   { id: "1", x: 100.5, y: 200.5 }
 * ]);
 */
const processNodes = (nodes) => {
  return nodes.map(node => {
    const id = typeof node.id === 'number' ? Math.round(node.id) : Math.round(Number(node.id || 0));
    const x = Math.round(Number(node.x || 0));
    const y = Math.round(Number(node.y || 0));
    
    return {
      id: id,
      label: node.label || String(id),
      x: x,
      y: y
    };
  });
};

/**
 * Loads a graph from a JSON file
 * Handles file selection, reading, and data processing
 * 
 * @function handleLoadGraph
 * @param {Function} setNodes - State setter for graph nodes
 * @param {Function} setEdges - State setter for graph edges
 * @param {Function} resetAll - Function to reset all graph-related states
 * @throws {Error} When file reading or data processing fails
 * 
 * @example
 * handleLoadGraph(setNodes, setEdges, resetAllStates);
 */
export const handleLoadGraph = (setNodes, setEdges, resetAll) => {
  try {
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.json';
    
    fileInput.onchange = (event) => {
      const file = event.target.files[0];
      if (!file) return;
      
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const graphData = JSON.parse(e.target.result);
          
          if (!graphData.nodes || !graphData.edges || 
              !Array.isArray(graphData.nodes) || !Array.isArray(graphData.edges)) {
            throw new Error("Invalid graph file format. Please ensure the file contains valid network graph data.");
          }
          
          const processedEdges = processEdges(graphData.edges);
          const processedNodes = processNodes(graphData.nodes);
          
          setNodes(processedNodes);
          setEdges(processedEdges);
          resetAll();
          
          alert(`Graph loaded successfully: ${processedNodes.length} nodes, ${processedEdges.length} edges`);
        } catch (error) {
          console.error("Failed to process graph file:", error.message || "Unknown error");
          alert("Failed to process graph file: " + (error.message || "Unknown error"));
        }
      };
      
      reader.readAsText(file);
    };
    
    fileInput.click();
  } catch (error) {
    console.error("Failed to load graph:", error.message || "Unknown error");
    alert("Failed to load graph: " + (error.message || "Unknown error"));
  }
}; 