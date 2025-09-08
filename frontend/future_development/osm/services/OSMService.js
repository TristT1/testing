/**
 * OpenStreetMap Data Service
 * Provides OSM road network data loading and processing functionality
 */

export class OSMService {
  static async loadRoadNetwork(options = {}) {
    const {
      bbox = [-37.9, 144.8, -37.7, 145.1], // Default Melbourne bounds [south, west, north, east]
      roadTypes = ['motorway', 'trunk', 'primary', 'secondary'],
      timeout = 30
    } = options;

    // Try to load from local file first
    try {
      console.log('📁 Trying to load from local file...');
      return await this.loadFromLocalFile('melbourne_roads_simplified.geojson');
    } catch (localError) {
      console.log('📡 Local file not found, loading from OSM network...');
    }

    // Fallback to Overpass API with multiple server attempts
    const overpassServers = [
      'https://overpass-api.de/api/interpreter',
      'https://lz4.overpass-api.de/api/interpreter',
      'https://z.overpass-api.de/api/interpreter'
    ];
    
    const query = this.buildOverpassQuery(bbox, roadTypes, Math.min(timeout, 60)); // Max 60s timeout
    
    let lastError = null;
    
    for (const server of overpassServers) {
      try {
        console.log(`🗺️ Trying OSM server: ${server}...`);
        console.log('🔍 Query:', query);
        
        const response = await fetch(server, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: `data=${encodeURIComponent(query)}`,
          signal: AbortSignal.timeout(timeout * 1000) // Convert to milliseconds
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.warn(`❌ Server ${server} error:`, response.status, errorText);
          lastError = new Error(`Server ${server} error: ${response.status}`);
          continue; // Try next server
        }

        const osmData = await response.json();
        
        if (!osmData.elements || osmData.elements.length === 0) {
          console.warn(`⚠️ Server ${server} returned no data`);
          lastError = new Error(`No road data found from ${server}`);
          continue; // Try next server
        }
        
        console.log(`✅ OSM data loaded successfully from ${server}`, { elements: osmData.elements.length });
        
        const geoJSON = this.convertToGeoJSON(osmData);
        
        // Try to save to local storage for future use
        try {
          localStorage.setItem('osm_road_cache', JSON.stringify(geoJSON));
          console.log('💾 Cached OSM data to localStorage');
        } catch (e) {
          console.warn('⚠️ Could not cache OSM data:', e);
        }
        
        return geoJSON;
        
      } catch (serverError) {
        console.warn(`❌ Server ${server} failed:`, serverError.message);
        lastError = serverError;
        continue; // Try next server
      }
    }
    
    // All servers failed - try localStorage cache as last resort
    console.error('❌ All OSM servers failed:', lastError?.message);
    
    try {
      console.log('🔄 Trying cached data from localStorage...');
      const cached = localStorage.getItem('osm_road_cache');
      if (cached) {
        console.log('✅ Using cached OSM data from localStorage');
        return JSON.parse(cached);
      }
    } catch (cacheError) {
      console.warn('⚠️ Cache retrieval failed:', cacheError);
    }
    
    throw lastError || new Error('All OSM servers failed and no cache available');
  }

  static buildOverpassQuery(bbox, roadTypes, timeout) {
    const [south, west, north, east] = bbox;
    const roadTypeFilter = roadTypes.join('|');
    
    return `[out:json][timeout:${timeout}];
(
  way["highway"~"^(${roadTypeFilter})$"](bbox:${south},${west},${north},${east});
);
out geom;`;
  }

  static convertToGeoJSON(osmData) {
    const features = [];

    osmData.elements.forEach(element => {
      if (element.type === 'way' && element.geometry) {
        const coordinates = element.geometry.map(node => [node.lon, node.lat]);
        
        if (coordinates.length >= 2) {
          features.push({
            type: 'Feature',
            properties: {
              id: element.id,
              highway: element.tags?.highway,
              name: element.tags?.name || 'Unnamed Road',
              oneway: element.tags?.oneway === 'yes',
              maxspeed: element.tags?.maxspeed,
              lanes: element.tags?.lanes ? parseInt(element.tags.lanes) : null
            },
            geometry: {
              type: 'LineString',
              coordinates: coordinates
            }
          });
        }
      }
    });

    return {
      type: 'FeatureCollection',
      features: features,
      properties: {
        source: 'OpenStreetMap',
        timestamp: new Date().toISOString(),
        count: features.length
      }
    };
  }

  static async loadFromLocalFile(filename) {
    try {
      console.log(`📁 Loading local OSM file: ${filename}`);
      const response = await fetch(`/data/${filename}`);
      
      if (!response.ok) {
        throw new Error(`Unable to load file: ${filename}`);
      }

      const geoJSON = await response.json();
      console.log('✅ Local OSM file loaded successfully', { features: geoJSON.features?.length });
      
      return geoJSON;
    } catch (error) {
      console.error('❌ Local OSM file loading failed:', error);
      throw error;
    }
  }

  /**
   * Extract intersections from road network as accessible location points
   */
  static extractIntersections(roadGeoJSON, maxPoints = 50) {
    const intersections = new Map();
    const coordinateOccurrence = new Map();

    // Count occurrences of each coordinate point
    roadGeoJSON.features.forEach(feature => {
      if (feature.geometry.type === 'LineString') {
        feature.geometry.coordinates.forEach(coord => {
          const key = `${coord[0].toFixed(6)},${coord[1].toFixed(6)}`;
          coordinateOccurrence.set(key, (coordinateOccurrence.get(key) || 0) + 1);
        });
      }
    });

    // Extract coordinate points that appear multiple times (intersections)
    let intersectionCount = 0;
    for (const [coordKey, count] of coordinateOccurrence.entries()) {
      if (count > 1 && intersectionCount < maxPoints) {
        const [lng, lat] = coordKey.split(',').map(Number);
        intersections.set(coordKey, {
          id: `intersection_${intersectionCount + 1}`,
          name: `Intersection ${intersectionCount + 1}`,
          latitude: lat,
          longitude: lng,
          roadCount: count
        });
        intersectionCount++;
      }
    }

    return Array.from(intersections.values());
  }

  /**
   * Create sample location data suitable for LogiSim use
   */
  static createSampleLocations(roadGeoJSON, count = 20) {
    const locations = [];
    const features = roadGeoJSON.features;

    if (features.length === 0) {
      return locations;
    }

    // Randomly select points from road network
    for (let i = 0; i < count && i < features.length * 2; i++) {
      const randomFeature = features[Math.floor(Math.random() * features.length)];
      const coordinates = randomFeature.geometry.coordinates;
      
      if (coordinates.length > 0) {
        const randomCoord = coordinates[Math.floor(Math.random() * coordinates.length)];
        
        locations.push({
          id: `osm_loc_${i + 1}`,
          name: `Location ${i + 1}`,
          latitude: randomCoord[1],
          longitude: randomCoord[0],
          address: randomFeature.properties.name || 'Unknown Address'
        });
      }
    }

    return locations;
  }
}

export default OSMService;

