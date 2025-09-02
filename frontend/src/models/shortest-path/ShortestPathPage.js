import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import GraphVisualizer from './components/GraphVisualizer';
import StepVisualizer from './components/StepVisualizer';
import { getDefaultGraph, sampleGraphs } from './data/sampleGraphs';
import { getAvailableAlgorithms } from './algorithms';
import { getAvailableAlgorithms as getBackendAlgorithms, getSampleGraphs as getBackendSampleGraphs } from './services/api';
import useAlgorithm from './hooks/useAlgorithm';
import './styles/ShortestPathPage.css';

/**
 * Shortest Path Page Component
 * 
 * Main interface for the shortest path module. Provides:
 * - Graph visualization area
 * - Control panel for algorithm selection
 * - Path display and analysis
 */
const ShortestPathPage = () => {
  const navigate = useNavigate();
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('dijkstra');
  const [graphData, setGraphData] = useState(getDefaultGraph());
  const [selectedPath, setSelectedPath] = useState([]);
  const [startNode, setStartNode] = useState(null);
  const [endNode, setEndNode] = useState(null);

  // Algorithm hook
  const algorithmHook = useAlgorithm();
  const {
    isLoading,
    error,
    result,
    currentStep,
    totalSteps,
    runAlgorithm,
    nextStep,
    previousStep,
    goToStep,
    getCurrentStep,
    reset
  } = algorithmHook;

  const [algorithms, setAlgorithms] = useState([]);
  const [backendGraphs, setBackendGraphs] = useState({});
  const [useBackend, setUseBackend] = useState(true);

  const handleNodeClick = (node) => {
    if (!startNode) {
      setStartNode(node);
      setSelectedPath([node.id]);
    } else if (!endNode && node.id !== startNode.id) {
      setEndNode(node);
      setSelectedPath([startNode.id, node.id]);
    } else {
      // Reset selection
      setStartNode(null);
      setEndNode(null);
      setSelectedPath([]);
    }
  };

  const loadSampleGraph = (graphKey) => {
    // Always use frontend graphs for complex graph to ensure updated version
    const graphs = (graphKey === 'complex') ? sampleGraphs : (useBackend ? backendGraphs : sampleGraphs);
    const graphData = graphs[graphKey];
    
    if (graphData) {
      setGraphData(graphData);
      setStartNode(null);
      setEndNode(null);
      setSelectedPath([]);
      reset();
    }
  };

  const handleCalculatePath = async () => {
    if (!startNode || !endNode) return;
    
    try {
      const result = await runAlgorithm(
        selectedAlgorithm,
        graphData.nodes,
        graphData.edges,
        startNode.id,
        endNode.id
      );
      
      if (result.success) {
        setSelectedPath(result.path);
      }
    } catch (err) {
      console.error('Algorithm execution failed:', err);
    }
  };

  const handleStepChange = (stepIndex) => {
    goToStep(stepIndex);
  };

  const getCurrentStepData = () => {
    return getCurrentStep();
  };

  // Load algorithms and sample graphs from backend on component mount
  useEffect(() => {
    const loadBackendData = async () => {
      try {
        // Try to load from backend first with timeout
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Request timeout')), 5000)
        );
        
        const backendPromise = Promise.all([
          getBackendAlgorithms(),
          getBackendSampleGraphs()
        ]);
        
        const [backendAlgorithms, backendSampleGraphs] = await Promise.race([
          backendPromise,
          timeoutPromise
        ]);
        
        setAlgorithms(backendAlgorithms);
        setBackendGraphs(backendSampleGraphs);
        setUseBackend(true);
      } catch (error) {
        console.warn('Backend not available, using frontend fallback:', error.message);
        // Fallback to frontend algorithms
        setAlgorithms(getAvailableAlgorithms());
        setUseBackend(false);
      }
    };

    loadBackendData();
  }, []);

  return (
    <div className="shortest-path-page">
      {/* Navigation Header */}
      <div className="navigation-header">
        <button 
          className="nav-back-btn"
          onClick={() => navigate('/simulations')}
        >
          ← Back to Simulations
        </button>
        <button 
          className="nav-home-btn"
          onClick={() => navigate('/')}
        >
          🏠 Home
        </button>
      </div>
      
      <header className="page-header">
        <h1>Shortest Path Finder</h1>
        <p>Visualize and analyze pathfinding algorithms</p>
        <div className="backend-status">
          <span className={`status-indicator ${useBackend ? 'online' : 'offline'}`}>
            {useBackend ? '🟢 Backend Connected' : '🔴 Backend Offline (Frontend Mode)'}
          </span>
        </div>
      </header>
      
      <div className="main-content">
        <div className="control-panel">
          <h3>Algorithm Selection</h3>
          <div className="algorithm-selector">
            {algorithms.map(alg => (
              <button
                key={alg.id}
                className={`algorithm-btn ${selectedAlgorithm === alg.id ? 'active' : ''}`}
                onClick={() => setSelectedAlgorithm(alg.id)}
              >
                <strong>{alg.name}</strong>
                <small>{alg.description}</small>
              </button>
            ))}
          </div>

          <div className="graph-controls">
            <h3>Sample Graphs</h3>
            <div className="graph-selector">
              <button 
                className="graph-btn"
                onClick={() => loadSampleGraph('simple')}
              >
                Simple Graph
              </button>
              <button 
                className="graph-btn"
                onClick={() => loadSampleGraph('complex')}
              >
                Complex Graph
              </button>
            </div>
          </div>

          <div className="path-info">
            <h3>Path Selection</h3>
            <p>Click two nodes to select start and end points</p>
            {startNode && (
              <p><strong>Start:</strong> {startNode.label}</p>
            )}
            {endNode && (
              <p><strong>End:</strong> {endNode.label}</p>
            )}
            {startNode && endNode && (
              <div className="execution-controls">
                <button 
                  className="calculate-btn"
                  onClick={handleCalculatePath}
                  disabled={isLoading}
                >
                  {isLoading ? 'Calculating...' : 'Calculate Shortest Path'}
                </button>
                
                {result && result.steps && result.steps.length > 0 && (
                  <div className="step-controls">
                    <button 
                      className="step-btn"
                      onClick={() => goToStep(0)}
                      disabled={currentStep === 0}
                    >
                      ⏮️ First
                    </button>
                    <button 
                      className="step-btn"
                      onClick={previousStep}
                      disabled={currentStep === 0}
                    >
                      ⏪ Previous
                    </button>
                    <button 
                      className="step-btn"
                      onClick={nextStep}
                      disabled={currentStep >= totalSteps - 1}
                    >
                      Next ⏩
                    </button>
                    <button 
                      className="step-btn"
                      onClick={() => goToStep(totalSteps - 1)}
                      disabled={currentStep >= totalSteps - 1}
                    >
                      Last ⏭️
                    </button>
                  </div>
                )}
              </div>
            )}
            
            {error && (
              <div className="error-message">
                <strong>Error:</strong> {error}
              </div>
            )}
            
            {result && result.success && (
              <div className="result-info">
                <h4>Path Found!</h4>
                <p><strong>Cost:</strong> {result.cost}</p>
                <p><strong>Path:</strong> {result.path.map(id => {
                  const node = graphData.nodes.find(n => n.id === id);
                  return node ? node.label : id;
                }).join(' → ')}</p>
              </div>
            )}
          </div>
        </div>
        
        <div className="visualization-area">
          <GraphVisualizer
            nodes={graphData.nodes}
            edges={graphData.edges}
            selectedPath={selectedPath}
            onNodeClick={handleNodeClick}
            width={600}
            height={500}
            stepData={getCurrentStepData()}
          />
          
          {result && result.steps && result.steps.length > 0 && (
            <StepVisualizer
              currentStep={currentStep}
              totalSteps={totalSteps}
              onStepChange={handleStepChange}
              stepData={getCurrentStepData()}
              nodes={graphData.nodes}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default ShortestPathPage;

