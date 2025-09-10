// Interactive graph visualization component for lab

import React, { useState, useEffect, useRef } from 'react';
import Graph from 'react-graph-vis';
import { getGraphData } from './graphDataFormatter';
import { addNewNode, deleteNode, deleteEdge, createEdge } from './nodeEdgeOperations';
import { handleNodeClick, handleDoubleClick, handleKeyDown } from './eventHandlers';
import { getOptions } from './graphOptions';
import { renderEditModeHelp, renderGraphLegend } from './uiComponents';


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

  }, [graph]);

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
  
  // Debug logging for selection state
  useEffect(() => {

  }, [selectedNode, isCreatingEdge]);
  
  /**
   * Sets up network event handlers for graph interactions
   */
  useEffect(() => {
    if (graphRef.current && graphRef.current.Network) {
      const network = graphRef.current.Network;

      network.off("doubleClick");
      
      const doubleClickHandler = (event) => {

        handleDoubleClick(
          event, mode, graphRef, graph, setNodes, setEdges
        );
      };
      
      network.on("doubleClick", doubleClickHandler);

      // Test if other events work properly
      network.on("click", (params) => {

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

          graphRef.current = { Network: network };
        }}
        key={`graph-${graph.nodes.length}-${graph.edges.length}-${mode}-${currentVisiblePath.length}-${renderCountRef.current}`}
      />
    </div>
  );
};

export default GraphVisualizer; 