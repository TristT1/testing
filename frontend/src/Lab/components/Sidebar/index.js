import React, { useEffect, useRef, useState } from 'react';
import Header from './Header';
import ModeSelector from './ModeSelector';
import ManualPathSection from './ManualPathSection';
import ShortestPathSection from './ShortestPathSection';
import ComparisonSection from './ComparisonSection';
import EditGuide from './EditGuide';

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
  const sidebarRef = useRef(null);
  const sidebarContainerRef = useRef(null);
  const resizeHandleRef = useRef(null);
  const [isResizing, setIsResizing] = useState(false);
  
  // Load saved width from localStorage on component mount
  useEffect(() => {
    const savedWidth = localStorage.getItem('sidebarWidth');
    if (savedWidth && sidebarRef.current && sidebarContainerRef.current) {
      sidebarRef.current.style.width = savedWidth;
      sidebarContainerRef.current.style.width = savedWidth;
    }
  }, []);
  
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