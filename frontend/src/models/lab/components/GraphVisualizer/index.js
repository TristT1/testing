/**
 * @fileoverview Graph Visualization Component
 * 
 * This component provides an interactive visualization interface for network graphs
 * in the LogiSim laboratory environment. It supports:
 * - Graph visualization using react-graph-vis
 * - Interactive graph editing (add/remove nodes and edges)
 * - Path creation and visualization
 * - Algorithm step visualization
 * - Multiple interaction modes (edit, path creation)
 * 
 * The component manages complex state and interactions including:
 * - Node selection and edge creation
 * - Path tracking and updates
 * - Event handling for mouse and keyboard interactions
 * - Visual feedback for different graph states
 * 
 * @module GraphVisualizer
 * @requires react
 * @requires react-graph-vis
 */

import React, { useState, useEffect, useRef } from 'react';
import Graph from 'react-graph-vis';
import { getGraphData } from './graphDataFormatter';
import { addNewNode, deleteNode, deleteEdge, createEdge } from './nodeEdgeOperations';
import { handleNodeClick, handleDoubleClick, handleKeyDown } from './eventHandlers';
import { getOptions } from './graphOptions';
import { renderEditModeHelp, renderGraphLegend } from './uiComponents';

/**
 * @typedef {Object} GraphVisualizerProps
 * @property {Object} graph - Graph data containing nodes and edges
 * @property {Array} graph.nodes - Array of node objects
 * @property {Array} graph.edges - Array of edge objects
 * @property {Function} onPathChange - Callback when user path changes
 * @property {Array<number>} shortestPath - Algorithm-calculated shortest path
 * @property {Array<number>} userPath - User-created path
 * @property {string} mode - Current operation mode ('edit' or 'path')
 * @property {Function} setNodes - State setter for graph nodes
 * @property {Function} setEdges - State setter for graph edges
 * @property {Object} [currentStep] - Current algorithm step data for visualization
 */

/**
 * Graph visualization and interaction component
 * 
 * This component provides a full-featured interface for:
 * 1. Visualizing network graphs
 * 2. Editing graph structure
 * 3. Creating and visualizing paths
 * 4. Viewing algorithm execution steps
 * 
 * Features:
 * - Interactive node and edge creation/deletion
 * - Path highlighting and comparison
 * - Step-by-step algorithm visualization
 * - Keyboard shortcuts for common operations
 * - Visual feedback for user interactions
 * 
 * @component
 * @param {GraphVisualizerProps} props - Component properties
 * 
 * @example
 * return (
 *   <GraphVisualizer
 *     graph={{ nodes: [...], edges: [...] }}
 *     onPathChange={(path, cost) => {...}}
 *     shortestPath={[1, 2, 3]}
 *     userPath={[1, 4, 3]}
 *     mode="edit"
 *     setNodes={setNodes}
 *     setEdges={setEdges}
 *     currentStep={algorithmStep}
 *   />
 * );
 */
const GraphVisualizer = ({ 
  graph, 
  onPathChange, 
  shortestPath, 
  userPath, 
  mode, 
  setNodes, 
  setEdges,
  currentStep
}) => {
  // Internal state for path creation and editing
  const [nodePath, setNodePath] = useState([]);
  const [selectedNode, setSelectedNode] = useState(null);
  const [isCreatingEdge, setIsCreatingEdge] = useState(false);
  const [currentVisiblePath, setCurrentVisiblePath] = useState([]);

  // Refs for network instance and render tracking
  const graphRef = useRef(null);
  const renderCountRef = useRef(0);
  
  /**
   * Updates visible path based on current algorithm step
   * Calculates partial path visualization for step-by-step view
   */
  useEffect(() => {
    if (currentStep) {
      const partialPath = calculatePartialPath(currentStep, shortestPath);
      setCurrentVisiblePath(partialPath);
    } else {
      setCurrentVisiblePath(shortestPath);
    }
  }, [currentStep, shortestPath]);
  
  /**
   * Calculates partial path for step visualization
   * 
   * @param {Object} step - Current algorithm step data
   * @param {Array} fullPath - Complete path to end node
   * @returns {Array} Partial path up to current step
   */
  const calculatePartialPath = (step, fullPath) => {
    if (!step || !fullPath || fullPath.length === 0) return [];
    
    // Get nodes that have been visited (have a previous node set)
    const visitedNodes = Object.keys(step.previous).map(Number);
    
    // Find the furthest node in the final path that has been visited
    let furthestVisitedIndex = -1;
    for (let i = 0; i < fullPath.length; i++) {
      if (visitedNodes.includes(fullPath[i])) {
        furthestVisitedIndex = i;
      }
    }
    
    // Return the path up to that point
    if (furthestVisitedIndex >= 0) {
      return fullPath.slice(0, furthestVisitedIndex + 1);
    }
    
    return [];
  };
  
  // Debug logging for renders
  useEffect(() => {
    renderCountRef.current += 1;
    console.log("GraphVisualizer render count:", renderCountRef.current);
    console.log("Current graph data:", graph);
  }, [graph]);

  /**
   * Synchronizes internal path state with external user path
   */
  useEffect(() => {
    setNodePath([...userPath]);
    console.log("userPath updated in GraphVisualizer:", userPath);
  }, [userPath]);
  
  /**
   * Sets up keyboard event handlers for graph interactions
   */
  useEffect(() => {
    const keyDownHandler = (event) => handleKeyDown(
      event, mode, graphRef, graph, selectedNode, 
      setSelectedNode, setIsCreatingEdge, setNodes, setEdges
    );
    
    document.addEventListener('keydown', keyDownHandler);
    
    return () => {
      document.removeEventListener('keydown', keyDownHandler);
    };
  }, [mode, graph.nodes, graph.edges, selectedNode, setNodes, setEdges]);
  
  // Debug logging for selection state
  useEffect(() => {
    console.log("Selected node changed:", selectedNode, "Creating edge:", isCreatingEdge);
  }, [selectedNode, isCreatingEdge]);
  
  /**
   * Sets up network event handlers for graph interactions
   */
  useEffect(() => {
    if (graphRef.current && graphRef.current.Network) {
      const network = graphRef.current.Network;
      
      console.log("Network object initialized:", !!network, "Current mode:", mode);
      
      network.off("doubleClick");
      
      const doubleClickHandler = (event) => {
        console.log("Double-click event triggered", event, "Current mode:", mode);
        handleDoubleClick(
          event, mode, graphRef, graph, setNodes, setEdges
        );
      };
      
      network.on("doubleClick", doubleClickHandler);
      
      console.log("Rebound double-click event listener");
      
      // Test if other events work properly
      network.on("click", (params) => {
        console.log("Click event triggered", params);
      });
      
      return () => {
        if (network) {
          network.off("doubleClick");
          network.off("click");
        }
      };
    } else {
      console.warn("Network object not initialized, graphRef.current:", graphRef.current);
    }
  }, [mode, graph.nodes, graph.edges, setNodes, setEdges]);

  /**
   * Event handlers for graph interactions
   * @type {Object}
   */
  const events = {
    click: (event) => {
      console.log("React Graph click event triggered", event);
      handleNodeClick(
        event, mode, selectedNode, isCreatingEdge, 
        setSelectedNode, setIsCreatingEdge, setNodePath,
        graph, onPathChange, userPath, nodePath, setEdges
      );
    },
    doubleClick: (event) => {
      console.log("React Graph doubleClick event triggered", event);
      handleDoubleClick(
        event, mode, graphRef, graph, setNodes, setEdges
      );
    }
  };

  // Get visualization options based on current mode
  const options = getOptions(mode);

  console.log("GraphVisualizer rendering, current mode:", mode, "graph data:", graph.nodes.length, "nodes", "edges:", graph.edges.length);

  return (
    <div 
      style={{ 
        height: '100%', 
        width: '100%', 
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {renderEditModeHelp(mode, isCreatingEdge)}
      {renderGraphLegend(userPath && userPath.length > 0, shortestPath && shortestPath.length > 0)}
      <Graph
        graph={getGraphData(graph, userPath, currentVisiblePath, selectedNode)}
        options={options}
        events={events}
        style={{ 
          height: '100%', 
          width: '100%',
          background: '#f9f9f9'
        }}
        getNetwork={network => {
          console.log("getNetwork callback called");
          graphRef.current = { Network: network };
        }}
        key={`graph-${graph.nodes.length}-${graph.edges.length}-${mode}-${currentVisiblePath.length}-${renderCountRef.current}`}
      />
    </div>
  );
};

export default GraphVisualizer; 