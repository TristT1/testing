/**
 * OSM Integration Hook
 * Provides unified OpenStreetMap functionality for all modules
 */

import { useState, useCallback } from 'react';
import OSMService from '../services/OSMService';
import { useRoadNetworkLayer } from '../components/RoadNetworkLayer';

export const useOSMIntegration = (map, mapReady) => {
  // OSM State
  const [osmData, setOsmData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showRoadNetwork, setShowRoadNetwork] = useState(false);

  // Road Network Layer
  const {
    updateRoadNetwork,
    toggleRoadNetwork,
    clearRoadNetwork: clearRoadNetworkLayer,
    layerReady
  } = useRoadNetworkLayer({ current: map }, mapReady);

  // Load Road Network
  const loadRoadNetwork = useCallback(async (options = {}) => {
    if (!mapReady) {
      console.warn('⚠️ Map not ready, unable to load road network');
      return;
    }

    setLoading(true);
    setError(null);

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
          timeout: 30,
          ...options
        });
      }

      setOsmData(geoJSON);
      
      // Update map display
      if (layerReady) {
        updateRoadNetwork(geoJSON);
        // Auto-show road network for immediate feedback
        console.log('🗺️ Auto-showing road network after data load');
        setShowRoadNetwork(true);
        toggleRoadNetwork(true);
      }

      console.log('✅ OSM road network loading completed', {
        roads: geoJSON.features.length,
        showRoadNetwork: true,
        message: 'Road network data ready! Toggle "Show Road Network" to display on map.'
      });

    } catch (err) {
      console.error('❌ OSM road network loading failed:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [mapReady, layerReady, updateRoadNetwork, toggleRoadNetwork, showRoadNetwork]);

  // Toggle Road Network Display
  const toggleRoadNetworkDisplay = useCallback((visible) => {
    console.log('🔄 Toggle road network display:', { visible, layerReady });
    setShowRoadNetwork(visible);
    if (layerReady) {
      toggleRoadNetwork(visible);
    } else {
      console.warn('⚠️ Layer not ready, cannot toggle visibility');
    }
  }, [layerReady, toggleRoadNetwork]);

  // Clear Road Network
  const clearRoadNetwork = useCallback(() => {
    setOsmData(null);
    setError(null);
    if (layerReady) {
      clearRoadNetworkLayer();
    }
  }, [layerReady, clearRoadNetworkLayer]);

  return {
    // State
    osmData,
    loading,
    error,
    showRoadNetwork,
    
    // Methods
    loadRoadNetwork,
    toggleRoadNetworkDisplay,
    clearRoadNetwork,
    
    // Layer state
    layerReady
  };
};

export default useOSMIntegration;
