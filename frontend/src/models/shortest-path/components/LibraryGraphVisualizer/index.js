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
const LibraryGraphVisualizer = ({ 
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
  
  // Track renders
  useEffect(() => {
    renderCountRef.current += 1;
  }, [graph]);

  // Suppress ResizeObserver errors
  useEffect(() => {
    const originalError = window.onerror;
    window.onerror = (message, source, lineno, colno, error) => {
      if (message && message.includes('ResizeObserver loop completed with undelivered notifications')) {
        return true; // Suppress this specific error
      }
      if (originalError) {
        return originalError(message, source, lineno, colno, error);
      }
      return false;
    };

    return () => {
      window.onerror = originalError;
    };
  }, []);

  /**
   * Synchronizes internal path state with external user path
   */
  useEffect(() => {
    setNodePath([...userPath]);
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
  
  // Track selection state
  useEffect(() => {
    // Selection state updated
  }, [selectedNode, isCreatingEdge]);
  
  /**
   * Sets up network event handlers for graph interactions
   */
  useEffect(() => {
    if (graphRef.current && graphRef.current.Network) {
      const network = graphRef.current.Network;
      
      // Network initialized
      
      // Clear existing event listeners
      network.off("doubleClick");
      network.off("dragEnd");
      network.off("dragStart");
      network.off("drag");
      network.off("click");
      
      const doubleClickHandler = (event) => {
        handleDoubleClick(
          event, mode, graphRef, graph, setNodes, setEdges
        );
      };
      
      const dragStartHandler = (params) => {
        // Silent - no logging needed
      };
      
      const dragHandler = (params) => {
        // Silent - no logging needed
      };
      
      const dragEndHandler = (params) => {
        if (params.nodes && params.nodes.length > 0) {
          const nodeId = params.nodes[0];
          const position = network.getPositions([nodeId])[nodeId];
          
          // Update node position in the graph data
          setNodes(prevNodes => 
            prevNodes.map(node => 
              node.id === nodeId 
                ? { ...node, x: position.x, y: position.y }
                : node
            )
          );
          console.log("Node", nodeId, "moved to position", position.x, position.y);
        }
      };
      
      // Bind events
      network.on("doubleClick", doubleClickHandler);
      network.on("dragStart", dragStartHandler);
      network.on("drag", dragHandler);
      network.on("dragEnd", dragEndHandler);
      network.on("click", (params) => {
        // Click event handled by React Graph events
      });
      
      return () => {
        if (network) {
          network.off("doubleClick");
          network.off("dragStart");
          network.off("drag");
          network.off("dragEnd");
          network.off("click");
        }
      };
    }
  }, [mode]); // Only depend on mode, not graph data

  /**
   * Event handlers for graph interactions
   * @type {Object}
   */
  const events = {
    click: (event) => {
      handleNodeClick(
        event, mode, selectedNode, isCreatingEdge, 
        setSelectedNode, setIsCreatingEdge, setNodePath,
        graph, onPathChange, userPath, nodePath, setEdges
      );
    },
    doubleClick: (event) => {
      handleDoubleClick(
        event, mode, graphRef, graph, setNodes, setEdges
      );
    }
  };

  // Get visualization options based on current mode
  const options = getOptions(mode);

  // Rendering LibraryGraphVisualizer

  return (
    <div 
      style={{ 
        height: '500px', 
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
          height: '500px', 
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

export default LibraryGraphVisualizer;
