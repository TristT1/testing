/**
 * @fileoverview Graph Visualizer Wrapper Component
 * 
 * This wrapper component provides conditional rendering between Canvas and Library
 * graph visualizers based on the active tab. It ensures:
 * - Zero impact on existing functionality for Algorithm and Custom Path tabs
 * - Lab-style interactive editing only in the Graph Customize tab
 * - Proper prop forwarding and data structure adaptation
 * 
 * @module GraphVisualizerWrapper
 * @requires react
 * @requires ./GraphVisualizer
 * @requires ./LibraryGraphVisualizer
 */

import React from 'react';
import GraphVisualizer from './GraphVisualizer';
import LibraryGraphVisualizer from './LibraryGraphVisualizer';

/**
 * @typedef {Object} GraphVisualizerWrapperProps
 * @property {string} activeTab - Current active tab ('algorithm', 'custom', 'customize')
 * @property {Array} nodes - Array of graph nodes
 * @property {Array} edges - Array of graph edges
 * @property {Array} selectedPath - Algorithm-calculated shortest path
 * @property {Function} onNodeClick - Node click handler
 * @property {number} width - Canvas width
 * @property {number} height - Canvas height
 * @property {Object} stepData - Current algorithm step data
 * @property {Array} customPath - User-defined custom path
 * @property {Array} optimalPath - Optimal path for comparison
 * @property {boolean} showOptimalPath - Whether to show optimal path
 * @property {Function} setGraphData - Graph data setter (for Library mode)
 */

/**
 * Graph Visualizer Wrapper Component
 * 
 * This component provides conditional rendering between different graph visualization
 * implementations based on the active tab:
 * 
 * - Algorithm Mode & Custom Path tabs: Uses existing Canvas GraphVisualizer
 * - Graph Customize tab: Uses Library GraphVisualizer with full editing capabilities
 * 
 * The wrapper handles:
 * - Prop forwarding to appropriate visualizer
 * - Data structure adaptation between formats
 * - Mode-specific behavior configuration
 * 
 * @component
 * @param {GraphVisualizerWrapperProps} props - Component properties
 * @returns {JSX.Element} The appropriate graph visualizer component
 * 
 * @example
 * <GraphVisualizerWrapper
 *   activeTab="customize"
 *   nodes={graphData.nodes}
 *   edges={graphData.edges}
 *   selectedPath={selectedPath}
 *   onNodeClick={handleNodeClick}
 *   width={600}
 *   height={500}
 *   stepData={getCurrentStepData()}
 *   customPath={customPath}
 *   optimalPath={optimalPath}
 *   showOptimalPath={showOptimalPath}
 *   setGraphData={setGraphData}
 * />
 */
const GraphVisualizerWrapper = (props) => {
  const { activeTab, ...otherProps } = props;
  
  // Use Library GraphVisualizer only for the customize tab
  if (activeTab === 'customize') {
    // Transform edge data from Canvas format (from_) to Library format (from)
    const transformedEdges = props.edges.map((edge, index) => ({
      ...edge,
      from: edge.from_ || edge.from, // Convert from_ to from
      id: edge.id || `e${index}-${edge.from_ || edge.from}-${edge.to}` // Ensure unique edge ID
    }));
    
    return (
      <LibraryGraphVisualizer
        {...otherProps}
        // Transform props to match Library GraphVisualizer interface
        graph={{ nodes: props.nodes, edges: transformedEdges }}
        mode="edit"
        onPathChange={(path, cost) => {
          // For Library mode, we don't need the onNodeClick handler
          // The Library GraphVisualizer handles path changes internally
          console.log('Path changed in Library mode:', path, cost);
        }}
        shortestPath={props.selectedPath}
        userPath={props.customPath}
        setNodes={(newNodes) => {
          // Transform Library's setNodes to match existing setGraphData
          if (props.setGraphData) {
            props.setGraphData(prevData => ({
              ...prevData,
              nodes: newNodes
            }));
          }
        }}
        setEdges={(newEdges) => {
          // Transform Library's setEdges to match existing setGraphData
          if (props.setGraphData) {
            // Convert edges back from Library format (from) to Canvas format (from_)
            const transformedEdges = newEdges.map(edge => ({
              ...edge,
              from_: edge.from, // Convert from back to from_
              length: edge.length ?? 1 // Ensure length property
            }));
            props.setGraphData(prevData => ({
              ...prevData,
              edges: transformedEdges
            }));
          }
        }}
        currentStep={props.stepData}
      />
    );
  }
  
  // For all other tabs (algorithm, custom), use existing Canvas GraphVisualizer
  return <GraphVisualizer {...props} />;
};

export default GraphVisualizerWrapper;
