/**
 * Road Network Layer Component
 * Display OSM road network on map
 */

import { useEffect, useRef } from 'react';

const ROAD_NETWORK_SOURCE_ID = 'osm-road-network';
const ROAD_NETWORK_LAYER_ID = 'osm-road-network-layer';

export const useRoadNetworkLayer = (map, mapReady) => {
  const layerInitialized = useRef(false);

  useEffect(() => {
    if (!map.current || !mapReady || layerInitialized.current) return;

    try {
      // Check if source already exists before adding
      if (!map.current.getSource(ROAD_NETWORK_SOURCE_ID)) {
        // Add road network data source
        map.current.addSource(ROAD_NETWORK_SOURCE_ID, {
          type: 'geojson',
          data: {
            type: 'FeatureCollection',
            features: []
          }
        });
      }

      // Check if layer already exists before adding
      if (!map.current.getLayer(ROAD_NETWORK_LAYER_ID)) {
        // Add road network layer
        map.current.addLayer({
          id: ROAD_NETWORK_LAYER_ID,
          type: 'line',
          source: ROAD_NETWORK_SOURCE_ID,
          layout: {
            'line-join': 'round',
            'line-cap': 'round'
          },
          paint: {
            'line-color': [
              'case',
              ['==', ['get', 'highway'], 'motorway'], '#E8437A',     // Highway - Red
              ['==', ['get', 'highway'], 'trunk'], '#FF8C00',        // Trunk - Orange  
              ['==', ['get', 'highway'], 'primary'], '#FFD700',      // Primary - Gold
              ['==', ['get', 'highway'], 'secondary'], '#32CD32',    // Secondary - Green
              ['==', ['get', 'highway'], 'tertiary'], '#87CEEB',     // Tertiary - Light Blue
              '#CCCCCC'  // Default color - Gray
            ],
            'line-width': [
              'case',
              ['==', ['get', 'highway'], 'motorway'], 4,
              ['==', ['get', 'highway'], 'trunk'], 3,
              ['==', ['get', 'highway'], 'primary'], 2.5,
              ['==', ['get', 'highway'], 'secondary'], 2,
              ['==', ['get', 'highway'], 'tertiary'], 1.5,
              1  // Default width
            ],
            'line-opacity': 0.8
          }
        });
      }

      // Check if label layer already exists before adding
      if (!map.current.getLayer(`${ROAD_NETWORK_LAYER_ID}-labels`)) {
        // Add road name label layer
        map.current.addLayer({
          id: `${ROAD_NETWORK_LAYER_ID}-labels`,
          type: 'symbol',
          source: ROAD_NETWORK_SOURCE_ID,
          filter: ['has', 'name'],  // Only show roads with names
          layout: {
            'text-field': ['get', 'name'],
            'text-font': ['Open Sans Regular', 'Arial Unicode MS Regular'],
            'text-size': 12,
            'text-placement': 'line',
            'text-rotation-alignment': 'map',
            'text-pitch-alignment': 'viewport'
          },
          paint: {
            'text-color': '#333333',
            'text-halo-color': '#FFFFFF',
            'text-halo-width': 1
          }
        });
      }

      // Add click event handler
      map.current.on('click', ROAD_NETWORK_LAYER_ID, (e) => {
        const feature = e.features[0];
        const popup = new window.mapboxgl.Popup()
          .setLngLat(e.lngLat)
          .setHTML(`
            <div style="padding: 8px;">
              <strong>${feature.properties.name}</strong><br/>
              <small>Road Type: ${feature.properties.highway}</small><br/>
              ${feature.properties.maxspeed ? `<small>Speed Limit: ${feature.properties.maxspeed}</small><br/>` : ''}
              ${feature.properties.lanes ? `<small>Lanes: ${feature.properties.lanes}</small>` : ''}
            </div>
          `)
          .addTo(map.current);
      });

      // Mouse hover effects
      map.current.on('mouseenter', ROAD_NETWORK_LAYER_ID, () => {
        map.current.getCanvas().style.cursor = 'pointer';
      });

      map.current.on('mouseleave', ROAD_NETWORK_LAYER_ID, () => {
        map.current.getCanvas().style.cursor = '';
      });

      layerInitialized.current = true;
      console.log('✅ Road network layer initialization completed');

    } catch (error) {
      console.error('❌ Road network layer initialization failed:', error);
    }
  }, [map, mapReady]);

  const updateRoadNetwork = (geoJSON) => {
    if (!map.current || !layerInitialized.current) return;

    try {
      const source = map.current.getSource(ROAD_NETWORK_SOURCE_ID);
      if (source) {
        source.setData(geoJSON);
        console.log(`🗺️ Road network updated, contains ${geoJSON.features.length} roads`);
      }
    } catch (error) {
      console.error('❌ Road network update failed:', error);
    }
  };

  const toggleRoadNetwork = (visible) => {
    if (!map.current || !layerInitialized.current) return;

    try {
      const visibility = visible ? 'visible' : 'none';
      map.current.setLayoutProperty(ROAD_NETWORK_LAYER_ID, 'visibility', visibility);
      map.current.setLayoutProperty(`${ROAD_NETWORK_LAYER_ID}-labels`, 'visibility', visibility);
      console.log(`🗺️ Road network layer ${visible ? 'shown' : 'hidden'}`);
    } catch (error) {
      console.error('❌ Failed to toggle road network display state:', error);
    }
  };

  const clearRoadNetwork = () => {
    if (!map.current || !layerInitialized.current) return;

    try {
      updateRoadNetwork({
        type: 'FeatureCollection',
        features: []
      });
      console.log('🗺️ Road network cleared');
    } catch (error) {
      console.error('❌ Failed to clear road network:', error);
    }
  };

  return {
    updateRoadNetwork,
    toggleRoadNetwork,
    clearRoadNetwork,
    layerReady: layerInitialized.current
  };
};

export default useRoadNetworkLayer;

