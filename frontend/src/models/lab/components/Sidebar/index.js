/**
 * @fileoverview Laboratory Sidebar Component
 * 
 * This module provides the main sidebar interface for the LogiSim laboratory
 * environment. It serves as a control panel for:
 * - Mode selection (edit/view)
 * - Path creation and visualization
 * - Algorithm selection and execution
 * - Graph manipulation tools
 * - Results comparison
 * 
 * The sidebar is resizable and maintains its width preference across sessions.
 * 
 * @module Sidebar
 * @requires react
 * @requires ./Header
 * @requires ./ModeSelector
 * @requires ./ManualPathSection
 * @requires ./ShortestPathSection
 * @requires ./ComparisonSection
 * @requires ./EditGuide
 */

import React, { useEffect, useRef, useState } from 'react';
import Header from './Header';
import ModeSelector from './ModeSelector';
import ManualPathSection from './ManualPathSection';
import ShortestPathSection from './ShortestPathSection';
import ComparisonSection from './ComparisonSection';
import EditGuide from './EditGuide';

/**
 * @typedef {Object} Modes
 * @property {string} EDIT - Edit mode identifier
 * @property {string} VIEW - View mode identifier
 */

/**
 * @typedef {Object} Algorithm
 * @property {string} id - Algorithm identifier
 * @property {string} name - Algorithm display name
 * @property {string} description - Algorithm description
 */

/**
 * @typedef {Object} ComparisonRow
 * @property {string} metric - Comparison metric name
 * @property {string|number} userValue - User path value
 * @property {string|number} shortestValue - Shortest path value
 * @property {string} difference - Difference or comparison result
 */

/**
 * @typedef {Object} SidebarProps
 * @property {string} mode - Current operation mode
 * @property {Modes} modes - Available operation modes
 * @property {Function} onModeChange - Mode change handler
 * @property {Array<number>} userPath - User-created path
 * @property {number} userCost - User path cost
 * @property {number} startNode - Path start node ID
 * @property {number} endNode - Path end node ID
 * @property {Function} setStartNode - Start node setter
 * @property {Function} setEndNode - End node setter
 * @property {Function} handleSubmit - Path submission handler
 * @property {Function} handleResetManual - Manual path reset handler
 * @property {Function} handleResetAuto - Auto path reset handler
 * @property {Function} handleResetAll - All paths reset handler
 * @property {Function} handleResetGraph - Graph reset handler
 * @property {Array<number>} shortestPath - Algorithm-generated shortest path
 * @property {number} shortestCost - Shortest path cost
 * @property {Array<ComparisonRow>} comparisonRows - Path comparison data
 * @property {Algorithm} algorithm - Selected algorithm
 * @property {Function} setAlgorithm - Algorithm setter
 * @property {Array<Algorithm>} availableAlgorithms - Available algorithms
 * @property {boolean} isLoading - Loading state flag
 * @property {string|null} error - Error message
 * @property {Function} onNewGraph - New graph handler
 * @property {Function} onSaveGraph - Graph save handler
 * @property {Function} onLoadGraph - Graph load handler
 * @property {Function} onResetGraph - Graph reset handler
 * @property {Array<Object>} steps - Algorithm steps data
 * @property {Function} onStepChange - Step change handler
 * @property {Function} onStepsToggle - Steps visibility toggle handler
 */

/**
 * Laboratory sidebar component providing control interface
 * 
 * This component serves as the main control panel for the laboratory
 * environment, providing interfaces for:
 * 1. Mode Selection
 *    - Switching between edit and view modes
 *    - Mode-specific controls
 * 
 * 2. Path Management
 *    - Manual path creation
 *    - Algorithm path generation
 *    - Path comparison
 * 
 * 3. Graph Management
 *    - Creating new graphs
 *    - Saving/loading graphs
 *    - Resetting graph state
 * 
 * 4. Algorithm Control
 *    - Algorithm selection
 *    - Parameter configuration
 *    - Step-by-step visualization
 * 
 * Features:
 * - Resizable interface with persistent width
 * - Context-aware control display
 * - Real-time feedback and error handling
 * - Comprehensive path comparison
 * 
 * @component
 * @param {SidebarProps} props - Component properties
 * 
 * @example
 * return (
 *   <Sidebar
 *     mode="view"
 *     modes={{ EDIT: 'edit', VIEW: 'view' }}
 *     onModeChange={handleModeChange}
 *     userPath={[1, 2, 3]}
 *     userCost={10}
 *     startNode={1}
 *     endNode={3}
 *     setStartNode={setStart}
 *     setEndNode={setEnd}
 *     handleSubmit={onSubmit}
 *     shortestPath={[1, 4, 3]}
 *     shortestCost={8}
 *     algorithm={selectedAlgorithm}
 *     availableAlgorithms={algorithms}
 *     // ... other props
 *   />
 * );
 */
const Sidebar = ({
  mode,
  modes,
  onModeChange,
  userPath,
  userCost,
  startNode,
  endNode,
  setStartNode,
  setEndNode,
  handleSubmit,
  handleResetManual,
  handleResetAuto,
  handleResetAll,
  handleResetGraph,
  shortestPath,
  shortestCost,
  comparisonRows,
  algorithm,
  setAlgorithm,
  availableAlgorithms,
  isLoading,
  error,
  onNewGraph,
  onSaveGraph,
  onLoadGraph,
  onResetGraph,
  steps,
  onStepChange,
  onStepsToggle
}) => {
  // Refs for resize functionality
  const sidebarRef = useRef(null);
  const sidebarContainerRef = useRef(null);
  const resizeHandleRef = useRef(null);
  
  // State for resize operation
  const [isResizing, setIsResizing] = useState(false);
  
  /**
   * Load saved sidebar width on mount
   * Retrieves and applies the previously saved width from localStorage
   */
  useEffect(() => {
    const savedWidth = localStorage.getItem('sidebarWidth');
    if (savedWidth && sidebarRef.current && sidebarContainerRef.current) {
      sidebarRef.current.style.width = savedWidth;
      sidebarContainerRef.current.style.width = savedWidth;
    }
  }, []);
  
  /**
   * Handle sidebar resize functionality
   * Implements:
   * - Mouse event handling
   * - Width constraints
   * - Width persistence
   * - Cleanup on unmount
   */
  useEffect(() => {
    const sidebar = sidebarRef.current;
    const sidebarContainer = sidebarContainerRef.current;
    const resizeHandle = resizeHandleRef.current;
    
    if (!sidebar || !sidebarContainer || !resizeHandle) return;
    
    const handleMouseDown = (e) => {
      e.preventDefault();
      setIsResizing(true);
      document.body.style.cursor = 'ew-resize';
      document.body.style.userSelect = 'none';
    };
    
    const handleMouseMove = (e) => {
      if (!isResizing) return;
      
      // Calculate new width based on mouse position
      const newWidth = e.clientX;
      
      // Apply min and max constraints
      const minWidth = 300;
      const maxWidth = window.innerWidth * 0.5; // 50% of viewport
      
      if (newWidth >= minWidth && newWidth <= maxWidth) {
        sidebar.style.width = `${newWidth}px`;
        sidebarContainer.style.width = `${newWidth}px`;
      }
    };
    
    const handleMouseUp = () => {
      if (isResizing) {
        setIsResizing(false);
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
        
        // Save width to localStorage
        localStorage.setItem('sidebarWidth', sidebar.style.width);
      }
    };
    
    // Add event listeners
    resizeHandle.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    
    // Clean up
    return () => {
      resizeHandle.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing]);
  
  return (
    <div className="sidebar-container" ref={sidebarContainerRef}>
      <div className="sidebar" ref={sidebarRef}>
        <Header mode={mode} onModeChange={onModeChange} />
        
        <ModeSelector 
          mode={mode} 
          modes={modes} 
          onModeChange={onModeChange}
          handleResetGraph={handleResetGraph}
        />
        
        {mode === modes.VIEW && (
          <>
            <ManualPathSection 
              userPath={userPath} 
              userCost={userCost} 
              handleResetManual={handleResetManual} 
            />
            
            <ShortestPathSection 
              startNode={startNode}
              endNode={endNode}
              setStartNode={setStartNode}
              setEndNode={setEndNode}
              handleSubmit={handleSubmit}
              handleResetAuto={handleResetAuto}
              shortestPath={shortestPath}
              shortestCost={shortestCost}
              algorithm={algorithm}
              setAlgorithm={setAlgorithm}
              availableAlgorithms={availableAlgorithms}
              isLoading={isLoading}
              error={error}
              steps={steps}
              onStepChange={onStepChange}
              onStepsToggle={onStepsToggle}
            />
            
            {(userPath.length > 0 || shortestPath.length > 0) && (
              <ComparisonSection 
                comparisonRows={comparisonRows}
                userPath={userPath}
                shortestPath={shortestPath}
                userCost={userCost}
                shortestCost={shortestCost}
                handleResetAll={handleResetAll}
              />
            )}
          </>
        )}
        
        {mode === modes.EDIT && (
          <EditGuide 
            onNewGraph={onNewGraph}
            onSaveGraph={onSaveGraph}
            onLoadGraph={onLoadGraph}
            onResetGraph={onResetGraph}
          />
        )}
      </div>
      <div className="resize-handle" ref={resizeHandleRef}></div>
    </div>
  );
};

export default Sidebar; 