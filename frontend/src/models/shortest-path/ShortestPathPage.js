import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import GraphVisualizerWrapper from './components/GraphVisualizerWrapper';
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
  const [graphVersion, setGraphVersion] = useState(0);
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
  
  // Tab state
  const [activeTab, setActiveTab] = useState('algorithm');
  
  // Custom path state
  const [customStartNode, setCustomStartNode] = useState(null);
  const [customEndNode, setCustomEndNode] = useState(null);
  const [customPath, setCustomPath] = useState([]);
  const [isBuildingPath, setIsBuildingPath] = useState(false);
  const [optimalPath, setOptimalPath] = useState([]);
  const [showOptimalPath, setShowOptimalPath] = useState(true);
  
  // Graph editing state
  const [nextNodeId, setNextNodeId] = useState(1);
  const [edgeForm, setEdgeForm] = useState({
    source: '',
    target: '',
    weight: 1
  });

  const handleNodeClick = (node) => {
    // Handle custom path building when in custom tab
    if (activeTab === 'custom' && isBuildingPath) {
      addNodeToPath(node.id);
      return;
    }
    
    // Original algorithm mode logic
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
      
      // Backend expects edges with from_ property (Canvas format)
      // Ensure all edges have the required properties for the API
      const apiEdges = graphData.edges.map(edge => ({
        from_: parseInt(edge.from_ || edge.from), // Ensure from_ property exists and is integer
        to: parseInt(edge.to), // Ensure to is integer
        length: parseInt(edge.length) ?? 1, // Ensure length property and is integer
        label: edge.label || `${edge.from_ || edge.from}-${edge.to}` // Ensure label property
      }));
      
      // Ensure node IDs are integers
      const apiNodes = graphData.nodes.map(node => ({
        id: parseInt(node.id), // Ensure id is integer
        label: node.label,
        x: parseInt(node.x) ?? 0,
        y: parseInt(node.y) ?? 0,
        fixed: Boolean(node.fixed)
      }));
      
      
      const result = await runAlgorithm(
        selectedAlgorithm,
        apiNodes,
        apiEdges,
        parseInt(startNode.id),
        parseInt(endNode.id)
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

  // Custom path helper functions
  const areNodesConnected = (node1Id, node2Id) => {
    return graphData.edges.some(edge => 
      (edge.from_ === node1Id && edge.to === node2Id) ||
      (edge.from_ === node2Id && edge.to === node1Id)
    );
  };

  const getConnectedNodes = (nodeId) => {
    return graphData.edges
      .filter(edge => edge.from_ === nodeId || edge.to === nodeId)
      .map(edge => edge.from_ === nodeId ? edge.to : edge.from_);
  };

  const startPathBuilding = () => {
    if (!customStartNode || !customEndNode) {
      alert('Please select both start and end nodes first.');
      return;
    }
    setIsBuildingPath(true);
    setCustomPath([customStartNode.id]);
  };

  const addNodeToPath = (nodeId) => {
    if (!isBuildingPath) return;
    
    const lastNodeId = customPath[customPath.length - 1];
    
    // Check if the node is connected to the last node in the path
    if (!areNodesConnected(lastNodeId, nodeId)) {
      alert(`Node ${graphData.nodes.find(n => n.id === nodeId)?.label} is not connected to the last node in your path.`);
      return;
    }
    
    // Check if we've reached the end node
    if (nodeId === customEndNode.id) {
      setCustomPath([...customPath, nodeId]);
      setIsBuildingPath(false);
      alert('Path completed!');
      return;
    }
    
    // Add node to path
    setCustomPath([...customPath, nodeId]);
  };

  const resetCustomPath = () => {
    setCustomPath([]);
    setIsBuildingPath(false);
  };

  // Calculate optimal path using Dijkstra's algorithm
  const calculateOptimalPath = async () => {
    if (!customStartNode || !customEndNode) return;
    
    try {
      const result = await runAlgorithm(
        selectedAlgorithm,
        graphData.nodes,
        graphData.edges,
        customStartNode.id,
        customEndNode.id
      );
      
      if (result.success) {
        setOptimalPath(result.path);
      } else {
        setOptimalPath([]);
      }
    } catch (err) {
      console.error('Failed to calculate optimal path:', err);
      setOptimalPath([]);
    }
  };

  // Export graph as JSON file
  const exportGraph = () => {
    try {
      // Create export data with metadata
      const exportData = {
        name: "Custom Graph",
        description: "Exported from LogiSim Shortest Path Module",
        timestamp: new Date().toISOString(),
        version: "1.0",
        data: {
          nodes: graphData.nodes,
          edges: graphData.edges
        }
      };

      // Convert to JSON string
      const jsonString = JSON.stringify(exportData, null, 2);
      
      // Create blob and download
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      // Create download link
      const link = document.createElement('a');
      link.href = url;
      link.download = `graph-${new Date().toISOString().split('T')[0]}.json`;
      
      // Trigger download
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Clean up
      URL.revokeObjectURL(url);
      
      console.log('Graph exported successfully');
    } catch (error) {
      console.error('Failed to export graph:', error);
      alert('Failed to export graph. Please try again.');
    }
  };

  // Import graph from JSON file
  const importGraph = () => {
    // Create file input element
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.style.display = 'none';
    
    input.onchange = (event) => {
      const file = event.target.files[0];
      if (!file) return;
      
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const jsonData = JSON.parse(e.target.result);
          
          // Validate the imported data structure
          if (!jsonData.data || !jsonData.data.nodes || !jsonData.data.edges) {
            throw new Error('Invalid graph file format. Expected nodes and edges in data property.');
          }
          
          // Validate nodes structure
          if (!Array.isArray(jsonData.data.nodes)) {
            throw new Error('Nodes must be an array.');
          }
          
          // Validate edges structure
          if (!Array.isArray(jsonData.data.edges)) {
            throw new Error('Edges must be an array.');
          }
          
          // Basic validation of node structure
          jsonData.data.nodes.forEach((node, index) => {
            if (!node.id || !node.label || node.x === undefined || node.y === undefined) {
              throw new Error(`Invalid node at index ${index}. Required: id, label, x, y`);
            }
          });
          
          // Basic validation of edge structure
          jsonData.data.edges.forEach((edge, index) => {
            if (!edge.from_ || !edge.to || edge.length === undefined) {
              throw new Error(`Invalid edge at index ${index}. Required: from_, to, length`);
            }
          });
          
          // Update graph data
          setGraphData({
            nodes: jsonData.data.nodes,
            edges: jsonData.data.edges
          });
          
          // Reset all path-related states
          setStartNode(null);
          setEndNode(null);
          setSelectedPath([]);
          setCustomStartNode(null);
          setCustomEndNode(null);
          setCustomPath([]);
          setIsBuildingPath(false);
          setOptimalPath([]);
          reset();
          
          console.log('Graph imported successfully:', jsonData.name || 'Unknown');
          alert(`Graph imported successfully! Loaded ${jsonData.data.nodes.length} nodes and ${jsonData.data.edges.length} edges.`);
          
        } catch (error) {
          console.error('Failed to import graph:', error);
          alert(`Failed to import graph: ${error.message}`);
        }
      };
      
      reader.onerror = () => {
        alert('Failed to read the file. Please try again.');
      };
      
      reader.readAsText(file);
    };
    
    // Trigger file selection
    document.body.appendChild(input);
    input.click();
    document.body.removeChild(input);
  };

  // Add a new node to the graph
  const addNode = () => {
    try {
      // Calculate next available ID
      const maxId = Math.max(...graphData.nodes.map(n => n.id), 0);
      const newNodeId = maxId + 1;
      
      // Generate node label (N1, N2, N3, etc.)
      const nodeLabel = `N${newNodeId}`;
      
      // Calculate default position (center of canvas with some offset)
      const canvasWidth = 600;
      const canvasHeight = 500;
      const centerX = canvasWidth / 2;
      const centerY = canvasHeight / 2;
      
      // Add some randomness to avoid overlapping
      const offsetX = (Math.random() - 0.5) * 200;
      const offsetY = (Math.random() - 0.5) * 200;
      
      const newNode = {
        id: newNodeId,
        label: nodeLabel,
        x: centerX + offsetX,
        y: centerY + offsetY
      };
      
      // Update graph data
      setGraphData(prevData => ({
        ...prevData,
        nodes: [...prevData.nodes, newNode]
      }));
      
      // Update next node ID
      setNextNodeId(newNodeId + 1);
      
      console.log('Node added successfully:', newNode);
      
    } catch (error) {
      console.error('Failed to add node:', error);
      alert('Failed to add node. Please try again.');
    }
  };

  // Add an edge between two nodes
  const addEdge = () => {
    try {
      // Validate form data
      if (!edgeForm.source || !edgeForm.target) {
        alert('Please select both source and target nodes.');
        return;
      }
      
      if (edgeForm.source === edgeForm.target) {
        alert('Source and target nodes must be different.');
        return;
      }
      
      if (!edgeForm.weight || edgeForm.weight < 1) {
        alert('Please enter a valid weight (minimum 1).');
        return;
      }
      
      // Check if edge already exists
      const edgeExists = graphData.edges.some(edge => 
        (edge.from_ === parseInt(edgeForm.source) && edge.to === parseInt(edgeForm.target)) ||
        (edge.from_ === parseInt(edgeForm.target) && edge.to === parseInt(edgeForm.source))
      );
      
      if (edgeExists) {
        alert('An edge already exists between these nodes.');
        return;
      }
      
      // Create new edge
      const newEdge = {
        from_: parseInt(edgeForm.source),
        to: parseInt(edgeForm.target),
        length: parseInt(edgeForm.weight),
        label: `${graphData.nodes.find(n => n.id === parseInt(edgeForm.source))?.label}-${graphData.nodes.find(n => n.id === parseInt(edgeForm.target))?.label}`
      };
      
      // Update graph data
      setGraphData(prevData => ({
        ...prevData,
        edges: [...prevData.edges, newEdge]
      }));
      
      // Reset form
      setEdgeForm({
        source: '',
        target: '',
        weight: 1
      });
      
      console.log('Edge added successfully:', newEdge);
      
    } catch (error) {
      console.error('Failed to add edge:', error);
      alert('Failed to add edge. Please try again.');
    }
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

  // Calculate optimal path when start and end nodes are selected
  useEffect(() => {
    if (customStartNode && customEndNode) {
      calculateOptimalPath();
    } else {
      setOptimalPath([]);
    }
  }, [customStartNode, customEndNode, selectedAlgorithm, graphData]);

  // Initialize nextNodeId based on current graph data
  useEffect(() => {
    if (graphData.nodes.length > 0) {
      const maxId = Math.max(...graphData.nodes.map(n => n.id));
      setNextNodeId(maxId + 1);
    } else {
      setNextNodeId(1);
    }
  }, [graphData.nodes]);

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
      
      {/* Tab Navigation */}
      <div className="tab-navigation">
        <button 
          className={`tab-btn ${activeTab === 'algorithm' ? 'active' : ''}`}
          onClick={() => setActiveTab('algorithm')}
        >
          Algorithm Mode
        </button>
        <button 
          className={`tab-btn ${activeTab === 'custom' ? 'active' : ''}`}
          onClick={() => setActiveTab('custom')}
        >
          Custom Path
        </button>
        <button 
          className={`tab-btn ${activeTab === 'customize' ? 'active' : ''}`}
          onClick={() => setActiveTab('customize')}
        >
          Graph Customize
        </button>
      </div>
      
      <div className="main-content">
        {activeTab === 'algorithm' && (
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
        )}
        
        {activeTab === 'custom' && (
          <div className="control-panel">
            <h3>Custom Path Builder</h3>
            
            <div className="node-selection">
              <h4>Select Start and End Nodes</h4>
              
              <div className="selection-group">
                <label htmlFor="start-node">Start Node:</label>
                <select 
                  id="start-node"
                  value={customStartNode?.id || ''}
                  onChange={(e) => {
                    const nodeId = parseInt(e.target.value);
                    const node = graphData.nodes.find(n => n.id === nodeId);
                    setCustomStartNode(node);
                  }}
                  className="node-select"
                >
                  <option value="">Select start node...</option>
                  {graphData.nodes.map(node => (
                    <option key={node.id} value={node.id}>
                      {node.label} (ID: {node.id})
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="selection-group">
                <label htmlFor="end-node">End Node:</label>
                <select 
                  id="end-node"
                  value={customEndNode?.id || ''}
                  onChange={(e) => {
                    const nodeId = parseInt(e.target.value);
                    const node = graphData.nodes.find(n => n.id === nodeId);
                    setCustomEndNode(node);
                  }}
                  className="node-select"
                >
                  <option value="">Select end node...</option>
                  {graphData.nodes.map(node => (
                    <option key={node.id} value={node.id}>
                      {node.label} (ID: {node.id})
                    </option>
                  ))}
                </select>
              </div>
              
              {customStartNode && customEndNode && (
                <div className="selection-info">
                  <p><strong>Selected Path:</strong> {customStartNode.label} → {customEndNode.label}</p>
                </div>
              )}
            </div>
            
            {/* Path Building Controls */}
            {customStartNode && customEndNode && (
              <div className="path-building">
                <h4>Build Your Path</h4>
                
                {!isBuildingPath ? (
                  <div className="building-controls">
                    <button 
                      className="start-building-btn"
                      onClick={startPathBuilding}
                    >
                      Start Building Path
                    </button>
                    <p className="building-instructions">
                      Click "Start Building Path" then click on connected nodes to build your path from {customStartNode.label} to {customEndNode.label}.
                    </p>
                  </div>
                ) : (
                  <div className="building-controls">
                    <div className="building-status">
                      <p><strong>Building Path:</strong> Click on connected nodes to continue your path.</p>
                      <p><strong>Current Path:</strong> {customPath.map(id => {
                        const node = graphData.nodes.find(n => n.id === id);
                        return node ? node.label : id;
                      }).join(' → ')}</p>
                    </div>
                    
                    {customPath.length > 1 && (
                      <div className="connected-nodes">
                        <p><strong>Next possible nodes:</strong></p>
                        <div className="node-list">
                          {getConnectedNodes(customPath[customPath.length - 1])
                            .filter(nodeId => !customPath.includes(nodeId))
                            .map(nodeId => {
                              const node = graphData.nodes.find(n => n.id === nodeId);
                              return (
                                <span key={nodeId} className="connected-node">
                                  {node?.label || nodeId}
                                </span>
                              );
                            })}
                        </div>
                      </div>
                    )}
                    
                    <button 
                      className="reset-path-btn"
                      onClick={resetCustomPath}
                    >
                      Reset Path
                    </button>
                  </div>
                )}
                
                {customPath.length > 0 && !isBuildingPath && (
                  <div className="path-completed">
                    <h5>✅ Path Completed!</h5>
                    <p><strong>Your Path:</strong> {customPath.map(id => {
                      const node = graphData.nodes.find(n => n.id === id);
                      return node ? node.label : id;
                    }).join(' → ')}</p>
                    <button 
                      className="reset-path-btn"
                      onClick={resetCustomPath}
                    >
                      Build New Path
                    </button>
                  </div>
                )}
              </div>
            )}
            
            {/* Path Comparison */}
            {customStartNode && customEndNode && (customPath.length > 0 || optimalPath.length > 0) && (
              <div className="path-comparison">
                <h4>Path Comparison</h4>
                
                <div className="comparison-controls">
                  <button 
                    className={`toggle-btn ${showOptimalPath ? 'active' : ''}`}
                    onClick={() => setShowOptimalPath(!showOptimalPath)}
                  >
                    {showOptimalPath ? 'Hide' : 'Show'} Optimal Solution
                  </button>
                </div>
                
                <div className="comparison-results">
                  {customPath.length > 0 && (
                    <div className="path-result custom-path">
                      <h5>🎯 Your Custom Path</h5>
                      <p><strong>Path:</strong> {customPath.map(id => {
                        const node = graphData.nodes.find(n => n.id === id);
                        return node ? node.label : id;
                      }).join(' → ')}</p>
                      <p><strong>Length:</strong> {customPath.length - 1} edges</p>
                    </div>
                  )}
                  
                  {optimalPath.length > 0 && showOptimalPath && (
                    <div className="path-result optimal-path">
                      <h5>⚡ Optimal Solution</h5>
                      <p><strong>Path:</strong> {optimalPath.map(id => {
                        const node = graphData.nodes.find(n => n.id === id);
                        return node ? node.label : id;
                      }).join(' → ')}</p>
                      <p><strong>Length:</strong> {optimalPath.length - 1} edges</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
        
        {activeTab === 'customize' && (
          <div className="control-panel">
            <h3>Graph Customize</h3>
            
            <div className="customization-section">
              <h4>Visual Settings</h4>
              
              <div className="setting-group">
                <label htmlFor="node-size">Node Size:</label>
                <input 
                  type="range" 
                  id="node-size"
                  min="20" 
                  max="50" 
                  defaultValue="35"
                  className="customize-input"
                />
              </div>
              
              <div className="setting-group">
                <label htmlFor="edge-width">Edge Width:</label>
                <input 
                  type="range" 
                  id="edge-width"
                  min="1" 
                  max="8" 
                  defaultValue="3"
                  className="customize-input"
                />
              </div>
              
              <div className="setting-group">
                <label htmlFor="node-color">Node Color:</label>
                <select id="node-color" className="customize-select">
                  <option value="white">White</option>
                  <option value="lightblue">Light Blue</option>
                  <option value="lightgreen">Light Green</option>
                  <option value="lightyellow">Light Yellow</option>
                </select>
              </div>
            </div>
            
            <div className="graph-editing-section">
              <h4>Graph Editing</h4>
              
              <div className="add-node-controls">
                <button className="add-node-btn" onClick={addNode}>
                  ➕ Add Node
                </button>
                <p className="add-node-info">Click to add a new node to the graph</p>
              </div>
              
              <div className="add-edge-controls">
                <h5>Add Edge</h5>
                
                <div className="edge-form">
                  <div className="form-group">
                    <label htmlFor="edge-source">Source Node:</label>
                    <select 
                      id="edge-source"
                      value={edgeForm.source}
                      onChange={(e) => setEdgeForm({...edgeForm, source: e.target.value})}
                      className="edge-select"
                    >
                      <option value="">Select source node...</option>
                      {graphData.nodes.map(node => (
                        <option key={node.id} value={node.id}>
                          {node.label} (ID: {node.id})
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="edge-target">Target Node:</label>
                    <select 
                      id="edge-target"
                      value={edgeForm.target}
                      onChange={(e) => setEdgeForm({...edgeForm, target: e.target.value})}
                      className="edge-select"
                    >
                      <option value="">Select target node...</option>
                      {graphData.nodes.map(node => (
                        <option key={node.id} value={node.id}>
                          {node.label} (ID: {node.id})
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="edge-weight">Weight/Length:</label>
                    <input 
                      type="number"
                      id="edge-weight"
                      value={edgeForm.weight}
                      onChange={(e) => setEdgeForm({...edgeForm, weight: parseInt(e.target.value) || 1})}
                      min="1"
                      className="edge-input"
                    />
                  </div>
                  
                  <button className="add-edge-btn" onClick={addEdge}>
                    🔗 Add Edge
                  </button>
                </div>
              </div>
            </div>
            
            <div className="import-export-section">
              <h4>Import & Export</h4>
              
              <div className="file-controls">
                <button className="export-btn" onClick={exportGraph}>
                  📁 Export Graph
                </button>
                <button className="import-btn" onClick={importGraph}>
                  📂 Import Graph
                </button>
              </div>
              
              <div className="file-info">
                <p>Export current graph as JSON or import a new graph file.</p>
              </div>
            </div>
            
            <div className="graph-info-section">
              <h4>Graph Information</h4>
              <div className="info-stats">
                <p><strong>Nodes:</strong> {graphData.nodes.length}</p>
                <p><strong>Edges:</strong> {graphData.edges.length}</p>
                <p><strong>Graph Type:</strong> Undirected</p>
              </div>
            </div>
            
            <div className="update-graph-section">
              <h4>Finalize Changes</h4>
              <div className="update-controls">
                <button 
                  className="update-graph-btn" 
                  onClick={() => {
                    // Force a re-render by creating new object references
                    setGraphData(prevData => ({
                      nodes: [...prevData.nodes],
                      edges: [...prevData.edges]
                    }));
                    // Also increment version for additional re-render trigger
                    setGraphVersion(prev => prev + 1);
                    console.log('Graph updated - nodes:', graphData.nodes.length, 'edges:', graphData.edges.length);
                    alert('Graph updated successfully! Changes are now visible in all tabs.');
                  }}
                  style={{
                    backgroundColor: '#28a745',
                    color: 'white',
                    border: 'none',
                    padding: '10px 20px',
                    borderRadius: '5px',
                    cursor: 'pointer',
                    fontSize: '16px',
                    fontWeight: 'bold'
                  }}
                >
                  ✅ Update Graph
                </button>
                <p className="update-info">
                  Click to finalize all changes and make them visible in Algorithm Mode and Custom Path tabs.
                </p>
              </div>
            </div>
          </div>
        )}
        
        <div className="visualization-area">
          <GraphVisualizerWrapper
            key={`graph-${graphVersion}`}
            activeTab={activeTab}
            nodes={graphData.nodes}
            edges={graphData.edges}
            selectedPath={selectedPath}
            onNodeClick={handleNodeClick}
            width={600}
            height={500}
            stepData={getCurrentStepData()}
            customPath={customPath}
            optimalPath={optimalPath}
            showOptimalPath={showOptimalPath}
            setGraphData={setGraphData}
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
