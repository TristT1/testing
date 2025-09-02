import React, { useState, useCallback } from 'react';
import LocationList from '../../LocationList';
import { useTp } from '../../../context/TpContext';
import { 
  OSMControls,
  OSMService,
  useRoadNetworkLayer 
} from '../../../../common/osm';
import { 
  solveOsmTransport,
  calculateOsmDistanceMatrix 
} from '../../../Services/PathServices/ApiService';

/**
 * Auto Mode component for TP - Enhanced with OSM integration
 */
export default function AutoMode() {
  const { 
    locations, 
    setLocations,
    mapRef
  } = useTp();
  
  const [showHelp, setShowHelp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [solution, setSolution] = useState(null);


  // OSM Integration using common modules
  const mapReady = mapRef?.current && mapRef.current.isStyleLoaded && mapRef.current.isStyleLoaded();
  
  // OSM State
  const [osmLoading, setOsmLoading] = useState(false);
  const [osmError, setOsmError] = useState(null);
  const [showRoadNetwork, setShowRoadNetwork] = useState(false);

  // Road Network Layer
  const {
    updateRoadNetwork,
    toggleRoadNetwork,
    clearRoadNetwork: clearRoadNetworkLayer,
    layerReady
  } = useRoadNetworkLayer(mapRef?.current, mapReady);
  
  // OSM Configuration
  const [osmConfig, setOsmConfig] = useState({
    place_name: "Melbourne, Australia",
    bbox: null,
    network_type: "drive"
  });
  
  // Transport Problem Configuration
  const [tpConfig, setTpConfig] = useState({
    supply: [],
    demand: [],
    method: "vam",
    weight: "length"
  });
  
  // Auto-configure OSM region based on location data
  const autoConfigureOsmRegion = useCallback(() => {
    if (locations.length === 0) return;
    
    // Calculate bounding box from location coordinates
    const lats = locations.map(loc => loc.latitude);
    const lngs = locations.map(loc => loc.longitude);
    
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    
    // Add padding (about 0.01 degrees ≈ 1km)
    const padding = 0.01;
    const bbox = [
      minLat - padding,  // south
      minLng - padding,  // west  
      maxLat + padding,  // north
      maxLng + padding   // east
    ];
    
    // Determine region name based on location coordinates
    let place_name = "Custom Region";
    
    // Check if locations are in Melbourne area (rough bounds)
    if (minLat > -38.2 && maxLat < -37.4 && minLng > 144.5 && maxLng < 145.5) {
      place_name = "Melbourne, Australia";
    }
    // Check if locations are in Sydney area  
    else if (minLat > -34.2 && maxLat < -33.4 && minLng > 150.8 && maxLng < 151.5) {
      place_name = "Sydney, Australia";
    }
    // Check if locations are in Brisbane area
    else if (minLat > -27.8 && maxLat < -27.0 && minLng > 152.7 && maxLng < 153.4) {
      place_name = "Brisbane, Australia";
    }
    
    setOsmConfig(prev => ({
      ...prev,
      place_name: place_name,
      bbox: bbox
    }));
    
    console.log('🗺️ Auto-configured OSM region:', {
      place_name,
      bbox,
      locationCount: locations.length
    });
  }, [locations]);

  // Auto-extract supply and demand from uploaded CSV data
  const extractSupplyDemandFromLocations = useCallback(() => {
    const supplies = [];
    const demands = [];
    
    locations.forEach(location => {
      if (location.tpType === 'supply' && location.quantity) {
        supplies.push(location.quantity);
      } else if (location.tpType === 'demand' && location.quantity) {
        demands.push(location.quantity);
      }
    });
    
    if (supplies.length > 0 || demands.length > 0) {
      setTpConfig(prev => ({
        ...prev,
        supply: supplies,
        demand: demands
      }));
      
      console.log('📊 Automatically extracted supply and demand data:', {
        supply: supplies,
        demand: demands,
        supplyLocations: locations.filter(l => l.tpType === 'supply').length,
        demandLocations: locations.filter(l => l.tpType === 'demand').length
      });
    }
  }, [locations]);
  
  // Auto-extract when locations change
  React.useEffect(() => {
    if (locations.length > 0) {
      console.log('🔍 AutoMode received location data details:', locations.map(loc => ({
        id: loc.id,
        name: loc.name,
        latitude: loc.latitude,
        longitude: loc.longitude,
        tpType: loc.tpType,
        quantity: loc.quantity
      })));
      
      // Auto-configure OSM region based on locations
      autoConfigureOsmRegion();
      
      // Extract supply and demand data
      extractSupplyDemandFromLocations();
    }
  }, [locations, extractSupplyDemandFromLocations, autoConfigureOsmRegion]);
  
  const toggleHelp = () => {
    setShowHelp(!showHelp);
  };
  


  // OSM Control Functions
  const loadRoadNetwork = useCallback(async () => {
    if (!mapReady) {
      console.warn('⚠️ Map not ready, unable to load road network');
      return;
    }

    setOsmLoading(true);
    setOsmError(null);

    try {
      console.log('🗺️ Starting to load OSM road network...');
      
      // Try loading from local file first
      let geoJSON;
      try {
        geoJSON = await OSMService.loadFromLocalFile('melbourne_roads_simplified.geojson');
        console.log('✅ Successfully loaded OSM data from local file');
      } catch (localError) {
        console.log('📡 Local file does not exist, loading OSM data from network...');
        // Load from network
        geoJSON = await OSMService.loadRoadNetwork({
          bbox: [-37.9, 144.8, -37.7, 145.1], // Melbourne area
          roadTypes: ['motorway', 'trunk', 'primary', 'secondary'],
          timeout: 30
        });
      }

      // OSM data loaded (stored in layer)
      
      // Update map display
      if (layerReady) {
        updateRoadNetwork(geoJSON);
        if (showRoadNetwork) {
          toggleRoadNetwork(true);
        }
      }

      // OSM data loaded successfully

      console.log('✅ OSM road network loading completed', {
        roads: geoJSON.features.length
      });

    } catch (err) {
      console.error('❌ OSM road network loading failed:', err);
      setOsmError(err.message);
    } finally {
      setOsmLoading(false);
    }
  }, [mapReady, layerReady, updateRoadNetwork, toggleRoadNetwork, showRoadNetwork]);

  const toggleRoadNetworkDisplay = useCallback((visible) => {
    setShowRoadNetwork(visible);
    if (layerReady) {
      toggleRoadNetwork(visible);
    }
  }, [layerReady, toggleRoadNetwork]);

  const clearRoadNetwork = useCallback(() => {
    setOsmError(null);
    if (layerReady) {
      clearRoadNetworkLayer();
    }
  }, [layerReady, clearRoadNetworkLayer]);

  // OSM Control handlers - removed sample locations functionality
  

  
  // Calculate distance matrix
  const handleCalculateDistanceMatrix = useCallback(async () => {
    if (locations.length < 2) {
      setError('At least 2 location points are required to calculate distance matrix');
      return;
    }
    
    console.log('🚀 Preparing to calculate distance matrix, data check:');
    console.log('Number of locations:', locations.length);
    console.log('osmConfig:', osmConfig);
    
    setLoading(true);
    setError(null);
    
    try {
      const networkConfig = {
        place_name: osmConfig.place_name,
        bbox: osmConfig.bbox,
        network_type: osmConfig.network_type
      };
      
      const locationData = locations.map(loc => ({
        latitude: loc.latitude,
        longitude: loc.longitude,
        name: loc.name
      }));
      
      console.log('🚀 Sending distance matrix request:', {
        locationCount: locationData.length,
        locations: locationData,
        networkConfig: networkConfig,
        weight: tpConfig.weight
      });
      
      const response = await calculateOsmDistanceMatrix(locationData, networkConfig, tpConfig.weight);
      
      console.log('✅ Distance matrix calculated:', response);
      
      // Display distance matrix in console for now
      console.table(response.distance_matrix);
      
    } catch (err) {
      console.error('❌ Error calculating distance matrix:', err);
      setError(`Distance matrix calculation failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [locations, osmConfig, tpConfig.weight]);
  
  // Solve transport problem with OSM
  const handleSolveOsmTransport = useCallback(async () => {
    if (locations.length < 2) {
      setError('At least 2 location points are required to solve transportation problem');
      return;
    }
    
    if (tpConfig.supply.length === 0 || tpConfig.demand.length === 0) {
      setError('Please set supply and demand quantities first');
      return;
    }
    
    setLoading(true);
    setError(null);
    setSolution(null);
    
    try {
      const networkConfig = {
        place_name: osmConfig.place_name,
        bbox: osmConfig.bbox,
        network_type: osmConfig.network_type
      };
      
      // Use actual supply and demand locations from CSV data
      const supplyLocationData = locations.filter(loc => loc.tpType === 'supply');
      const demandLocationData = locations.filter(loc => loc.tpType === 'demand');
      
      if (supplyLocationData.length !== tpConfig.supply.length) {
        setError(`Supply point count mismatch: found ${supplyLocationData.length}, needed ${tpConfig.supply.length}`);
        return;
      }
      
      if (demandLocationData.length !== tpConfig.demand.length) {
        setError(`Demand point count mismatch: found ${demandLocationData.length}, needed ${tpConfig.demand.length}`);
        return;
      }
      
      const supplyLocations = supplyLocationData.map(loc => ({
        latitude: loc.latitude,
        longitude: loc.longitude,
        name: loc.name || `Supply ${loc.number}`
      }));
      
      const demandLocations = demandLocationData.map(loc => ({
        latitude: loc.latitude,
        longitude: loc.longitude,
        name: loc.name || `Demand ${loc.number}`
      }));
      
      // Debug info: check data format
      console.log('🔍 Debug OSM transport solving data:');
      console.log('Supply points:', supplyLocations);
      console.log('Demand points:', demandLocations);
      console.log('Supply quantities:', tpConfig.supply);
      console.log('Demand quantities:', tpConfig.demand);
      console.log('Network configuration:', networkConfig);
      
      const response = await solveOsmTransport(
        supplyLocations,
        demandLocations,
        tpConfig.supply,
        tpConfig.demand,
        networkConfig,
        tpConfig.method,
        tpConfig.weight,
        null, // forbidden routes
        true  // log steps
      );
      
      setSolution(response);
      console.log('✅ OSM Transport problem solved:', response);
      console.log('🔍 Solution status after setting:', { solutionExists: !!response, totalCost: response?.total_cost });
      
      // Analyze allocation matrix
      if (response.allocations) {
        console.log('📊 Allocation matrix analysis:');
        response.allocations.forEach((supplyRow, i) => {
          supplyRow.forEach((quantity, j) => {
            if (quantity > 0) {
              console.log(`  Supply point ${i+1} → Demand point ${j+1}: ${quantity} units`);
            }
          });
        });
      }
      
    } catch (err) {
      console.error('❌ Error solving OSM transport:', err);
      setError(`OSM transportation problem solving failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [locations, osmConfig, tpConfig]);
  
  return (
    <div className="auto-mode-container">
      <div className="mode-description">
        <div className="mode-title-container">
          <h3>OSM Auto Transport Solver</h3>
          <button 
            className="mode-help-button"
            onClick={toggleHelp}
            title="Help for OSM Auto Transport mode"
          >
            ?
          </button>
        </div>
        <p>Automatic transportation problem solver based on real road network data</p>
      </div>
      
      {/* Help tooltip */}
      {showHelp && (
        <div className="mode-help-overlay">
          <div className="mode-help-content">
            <h4>OSM Auto Transport Help</h4>
            <button className="close-button" onClick={() => setShowHelp(false)}>×</button>
            <div className="help-text">
              <p>This mode uses real road network data from OpenStreetMap to automatically solve transportation problems.</p>
              <ul>
                <li>Generate sample location points</li>
                <li>Calculate real road network distance matrix</li>
                <li>Configure supply and demand</li>
                <li>Solve optimal transportation plan</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Error display */}
      {error && (
        <div className="error-message" style={{
          backgroundColor: '#fee', 
          border: '1px solid #fcc', 
          padding: '8px', 
          borderRadius: '4px',
          margin: '8px 0',
          color: '#c00'
        }}>
          {error}
          <button 
            onClick={() => setError(null)}
            style={{float: 'right', background: 'none', border: 'none', cursor: 'pointer'}}
          >
            ×
          </button>
        </div>
      )}

      {/* OSM Configuration */}
      <div className="osm-config-section">
        <div className="osm-config-panel" style={{
          border: '1px solid #ddd',
          padding: '12px',
          borderRadius: '4px',
          margin: '8px 0'
        }}>
          {osmConfig.bbox ? (
            <div className="auto-config-display">
              <div style={{marginBottom: '8px'}}>
                <label style={{fontWeight: 'bold', color: '#2c5aa0'}}>Auto-detected Region:</label>
                <div style={{
                  background: '#f0f8ff',
                  border: '1px solid #4caf50',
                  borderRadius: '4px',
                  padding: '8px',
                  marginTop: '4px'
                }}>
                  <div style={{fontSize: '14px', fontWeight: 'bold'}}>📍 {osmConfig.place_name}</div>
                  <div style={{fontSize: '12px', color: '#666', marginTop: '2px'}}>
                    Network Type: Car Roads (drive)
                  </div>
                  <div style={{fontSize: '11px', color: '#888', marginTop: '2px'}}>
                    ✅ Automatically configured from {locations.length} uploaded location(s)
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div style={{
              background: '#fff3e0',
              border: '1px solid #ff9800',
              borderRadius: '4px',
              padding: '8px',
              fontSize: '14px',
              color: '#e65100'
            }}>
              📋 Please upload location data in Setup Mode first to auto-configure the region
            </div>
          )}
        </div>
      </div>

      {/* OSM Controls */}
      <OSMControls
        loading={osmLoading}
        error={osmError}
        showRoadNetwork={showRoadNetwork}
        onLoadRoadNetwork={loadRoadNetwork}
        onToggleRoadNetwork={toggleRoadNetworkDisplay}
        onClearRoadNetwork={clearRoadNetwork}
      />
      
      {/* Display location list */}
      <LocationList 
        locations={locations}
        mode="OSM Auto Transport"
        readOnly={false}
        showActions={true}
        allowDelete={false}
        onLocationChange={setLocations}
      />

      {/* Transport Problem Configuration */}
      {locations.length > 0 && (
        <div className="tp-config-section" style={{margin: '12px 0'}}>
          <h4>Transportation Problem Configuration</h4>
          
          <div className="config-panel" style={{
            border: '1px solid #ddd',
            padding: '12px',
            borderRadius: '4px'
          }}>
            {/* Auto-extracted supply and demand display */}
            {(tpConfig.supply.length > 0 || tpConfig.demand.length > 0) && (
              <div className="auto-extracted-data" style={{marginBottom: '12px'}}>
                <div style={{
                  backgroundColor: '#e8f5e8',
                  border: '1px solid #4caf50',
                  borderRadius: '4px',
                  padding: '8px',
                  fontSize: '14px'
                }}>
                  <div style={{fontWeight: 'bold', color: '#2e7d32', marginBottom: '4px'}}>
                    ✅ Automatically extracted from uploaded file:
                  </div>
                  {tpConfig.supply.length > 0 && (
                    <div>• Supply quantities: {tpConfig.supply.join(', ')} ({tpConfig.supply.length} supply points)</div>
                  )}
                  {tpConfig.demand.length > 0 && (
                    <div>• Demand quantities: {tpConfig.demand.join(', ')} ({tpConfig.demand.length} demand points)</div>
                  )}
                </div>
              </div>
            )}
            
            {/* No data message */}
            {tpConfig.supply.length === 0 && tpConfig.demand.length === 0 && (
              <div style={{
                backgroundColor: '#fff3e0',
                border: '1px solid #ff9800',
                borderRadius: '4px',
                padding: '8px',
                fontSize: '14px',
                color: '#e65100'
              }}>
                📋 Please upload a CSV file containing supply and demand data in Setup Mode first
              </div>
            )}
            
            <div className="config-row" style={{marginBottom: '8px'}}>
              <label>Solution Method:</label>
              <select
                value={tpConfig.method}
                onChange={(e) => setTpConfig({...tpConfig, method: e.target.value})}
                style={{width: '100%', padding: '4px'}}
              >
                <option value="vam">VAM (Vogel)</option>
                <option value="nw">Northwest Corner</option>
                <option value="lc">Least Cost</option>
                <option value="vam+modi">VAM + MODI</option>
                <option value="lp">Linear Programming</option>
              </select>
            </div>
            
            <div className="config-row" style={{marginBottom: '8px'}}>
              <label>Weight Type:</label>
              <select
                value={tpConfig.weight}
                onChange={(e) => setTpConfig({...tpConfig, weight: e.target.value})}
                style={{width: '100%', padding: '4px'}}
              >
                <option value="length">Distance (meters)</option>
                <option value="travel_time">Time (seconds)</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      {locations.length > 0 && (
        <div className="action-buttons" style={{margin: '12px 0'}}>
          <button
            onClick={handleCalculateDistanceMatrix}
            disabled={loading || locations.length < 2}
            style={{
              width: '100%',
              padding: '8px',
              marginBottom: '8px',
              backgroundColor: '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? 'Calculating...' : 'Calculate Distance Matrix'}
          </button>
          
          <button
            onClick={handleSolveOsmTransport}
            disabled={loading || locations.length < 2 || tpConfig.supply.length === 0 || tpConfig.demand.length === 0}
            style={{
              width: '100%',
              padding: '8px',
              backgroundColor: '#dc3545',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? 'Solving...' : 'Solve Transportation Problem'}
          </button>
        </div>
      )}

      {/* Solution Display */}
      {solution && (
        <div className="solution-display" style={{
          border: '1px solid #28a745',
          padding: '12px',
          borderRadius: '4px',
          margin: '12px 0',
          backgroundColor: '#f8fff8'
        }}>
          <h4>✅ Solution Results</h4>
          <div>
            <p><strong>Method:</strong> {solution.method}</p>
            <p><strong>Total Cost:</strong> {solution.total_cost.toFixed(2)} {tpConfig.weight === 'length' ? 'meters' : 'seconds'}</p>
            <p><strong>Network Info:</strong> {solution.network_info.nodes_count} nodes, {solution.network_info.edges_count} edges</p>
            {solution.lp_optimal_cost && (
              <p><strong>LP Optimal Cost:</strong> {solution.lp_optimal_cost.toFixed(2)}</p>
            )}
          </div>
          
          {/* Route Details */}
          {solution.routes && solution.routes.length > 0 && (
            <details style={{marginTop: '8px'}}>
              <summary style={{cursor: 'pointer'}}>🚛 Transportation Routes ({solution.routes.length} routes)</summary>
              <div style={{marginTop: '8px'}}>
                {solution.routes.map((route, index) => {
                  // Find corresponding location numbers based on indices from backend
                  let fromDisplay = route.from_location;
                  let toDisplay = route.to_location;
                  
                  // If route has supply_index and demand_index, use them to find locations
                  if (route.supply_index !== undefined && route.demand_index !== undefined) {
                    const supplyLocations = locations.filter(loc => loc.tpType === 'supply');
                    const demandLocations = locations.filter(loc => loc.tpType === 'demand');
                    
                    const fromLocation = supplyLocations[route.supply_index];
                    const toLocation = demandLocations[route.demand_index];
                    
                    fromDisplay = fromLocation?.number || fromLocation?.name || route.from_location;
                    toDisplay = toLocation?.number || toLocation?.name || route.to_location;
                  } else {
                    // Fallback: try to match by name/address
                    const fromLocation = locations.find(loc => 
                      loc.name === route.from_location || 
                      loc.address === route.from_location ||
                      (loc.tpType === 'supply' && route.from_location.includes('Supply'))
                    );
                    const toLocation = locations.find(loc => 
                      loc.name === route.to_location || 
                      loc.address === route.to_location ||
                      (loc.tpType === 'demand' && route.to_location.includes('Demand'))
                    );
                    
                    fromDisplay = fromLocation?.number || fromLocation?.name || route.from_location;
                    toDisplay = toLocation?.number || toLocation?.name || route.to_location;
                  }
                  
                  return (
                  <div key={index} style={{
                    border: '1px solid #ddd',
                    padding: '8px',
                    marginBottom: '8px',
                    borderRadius: '4px',
                    backgroundColor: '#fdfdfd'
                  }}>
                    <div style={{fontWeight: 'bold', color: '#2c5aa0'}}>
                      Point {fromDisplay} → Point {toDisplay}
                    </div>
                    <div style={{fontSize: '12px', color: '#666', marginTop: '4px'}}>
                      Quantity: <span style={{color: '#e74c3c'}}>{route.quantity}</span> | 
                      Distance: <span style={{color: '#27ae60'}}>{route.distance.toFixed(0)}m</span> |
                      Path: <span style={{color: '#8e44ad'}}>{route.path_coordinates.length} nodes</span>
                    </div>
                  </div>
                  );
                })}
              </div>
            </details>
          )}
          
          <details style={{marginTop: '8px'}}>
            <summary style={{cursor: 'pointer'}}>📋 Detailed Allocation Matrix</summary>
            <pre style={{
              background: '#f5f5f5',
              padding: '8px',
              borderRadius: '4px',
              fontSize: '12px',
              overflow: 'auto'
            }}>
              {JSON.stringify(solution.allocations, null, 2)}
            </pre>
          </details>
        </div>
      )}
    </div>
  );
}