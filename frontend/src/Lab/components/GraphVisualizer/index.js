/**
 * Graph Visualizer Component
 * This is the main component for visualizing and interacting with graph data.
 * It supports different modes like edit and path creation, and handles various
 * user interactions with the graph elements.
 */
import React, { useState, useEffect, useRef } from 'react';
import Graph from 'react-graph-vis';
import { getGraphData } from './graphDataFormatter';
import { addNewNode, deleteNode, deleteEdge, createEdge } from './nodeEdgeOperations';
import { handleNodeClick, handleDoubleClick, handleKeyDown } from './eventHandlers';
import { getOptions } from './graphOptions';
import { renderEditModeHelp, renderGraphLegend } from './uiComponents';

/**
 * Main graph visualization component
 * @param {Object} props - Component properties
 * @param {Object} props.graph - Graph data with nodes and edges
 * @param {Function} props.onPathChange - Callback when user path changes
 * @param {Array<number>} props.shortestPath - Calculated shortest path
 * @param {Array<number>} props.userPath - User-created path
 * @param {string} props.mode - Current mode (edit, path)
 * @param {Function} props.setNodes - State setter for nodes
 * @param {Function} props.setEdges - State setter for edges
 * @param {Object} props.currentStep - Current algorithm step data (if viewing steps)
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
  const [nodePath, setNodePath] = useState([]);
  const graphRef = useRef(null);
  const [selectedNode, setSelectedNode] = useState(null); // Stores selected node for edge creation
  const [isCreatingEdge, setIsCreatingEdge] = useState(false);
  const [currentVisiblePath, setCurrentVisiblePath] = useState([]);

  // Track render count for debugging
  const renderCountRef = useRef(0);
  
  // Determine which path to show based on currentStep
  useEffect(() => {
    if (currentStep) {
      // We're viewing a step, calculate the partial path from the step data
      const partialPath = calculatePartialPath(currentStep, shortestPath);
      setCurrentVisiblePath(partialPath);
    } else {
      // We're not viewing steps, show the full path
      setCurrentVisiblePath(shortestPath);
    }
  }, [currentStep, shortestPath]);
  
  // Calculate partial path from step data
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
  
  useEffect(() => {
    renderCountRef.current += 1;
    console.log("GraphVisualizer render count:", renderCountRef.current);
    console.log("Current graph data:", graph);
  }, [graph]);

  // Sync with external userPath
  useEffect(() => {
    // Always keep nodePath in sync with userPath
    setNodePath([...userPath]);
    
    console.log("userPath updated in GraphVisualizer:", userPath);
  }, [userPath]);
  
  // Add keyboard event listeners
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
  
  // Log changes to selected node
  useEffect(() => {
    console.log("Selected node changed:", selectedNode, "Creating edge:", isCreatingEdge);
  }, [selectedNode, isCreatingEdge]);
  
  // Set up network events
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

  // Set up event handlers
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