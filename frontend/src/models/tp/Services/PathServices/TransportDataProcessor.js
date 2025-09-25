// Process transport solution data

// Color configuration
const supplyColors = [
  '#2196F3', '#FF9800', '#4CAF50', '#E91E63', '#9C27B0', '#FF5722',
  '#00BCD4', '#795548', '#607D8B', '#FFC107', '#3F51B5', '#8BC34A'
];

// Process transport solution results
export function processTransportSolution(apiResponse, supplies, demands, locations) {
  if (!apiResponse) {
    return {
      sidebarData: null,
      mapData: null,
      isolationInfo: null
    };
  }

  // Validate input parameters
  if (!supplies || !Array.isArray(supplies)) {
    console.error('Invalid supplies array:', supplies);
    supplies = [];
  }
  if (!demands || !Array.isArray(demands)) {
    console.error('Invalid demands array:', demands);
    demands = [];
  }
  if (!locations || !Array.isArray(locations)) {
    console.error('Invalid locations array:', locations);
    locations = [];
  }

  // 1. Process sidebar data (maintain original data integrity)
  const sidebarData = {
    ...apiResponse,
    // Additional processing logic can be added here
    processedAt: new Date().toISOString()
  };

  // 2. Analyze isolation information
  const isolationInfo = analyzeIsolation(apiResponse.allocations || [], supplies, demands);

  // 3. Process map data
  const mapData = createMapVisualizationData(apiResponse.routes || [], supplies, demands, locations);

  // 4. Generate route analysis information
  const routeAnalysis = generateRouteAnalysis(apiResponse.routes || [], supplies, demands);

  return {
    sidebarData,
    mapData,
    isolationInfo,
    routeAnalysis,
    // Metadata
    metadata: {
      totalSupplies: supplies.length,
      totalDemands: demands.length,
      totalRoutes: apiResponse.routes?.length || 0,
      isBalanced: Math.abs(
        supplies.reduce((sum, s) => sum + Number(s.quantity || 0), 0) -
        demands.reduce((sum, d) => sum + Number(d.quantity || 0), 0)
      ) < 0.01
    }
  };
}

/**
 * Create map visualization data
 */
function createMapVisualizationData(routes, supplies, demands, locations) {
  if (!routes || routes.length === 0) {
    return {
      type: 'FeatureCollection',
      features: []
    };
  }

  // Parameter validation
  if (!supplies || !Array.isArray(supplies)) supplies = [];
  if (!demands || !Array.isArray(demands)) demands = [];
  if (!locations || !Array.isArray(locations)) locations = [];

  // Filter real supply to real demand routes (exclude virtual supply and demand)
  const realSupplyToRealDemandRoutes = routes.filter(route => 
    route.quantity > 0 && 
    route.supply_index < supplies.length && 
    route.demand_index < demands.length
  );

  // Group by supply points
  const routesBySupply = {};
  realSupplyToRealDemandRoutes.forEach(route => {
    const supplyIndex = route.supply_index;
    if (!routesBySupply[supplyIndex]) {
      routesBySupply[supplyIndex] = [];
    }
    routesBySupply[supplyIndex].push(route);
  });

  // Create GeoJSON features
  const features = Object.entries(routesBySupply).map(([supplyIndex, supplyRoutes]) => {
    const supplyIndexNum = parseInt(supplyIndex);
    const supply = supplies[supplyIndexNum];
    const routeColor = supplyColors[supplyIndexNum % supplyColors.length];

    // Build path coordinates
    const pathCoordinates = buildPathCoordinates(supplyRoutes);

    return {
      type: 'Feature',
      properties: {
        supplyIndex: supplyIndexNum,
        supply_number: supply?.number || supply?.name || `S${supplyIndexNum + 1}`,
        demand_numbers: supplyRoutes.map(route => {
          // Ensure consistent demand point naming logic with boundary checks
          const actualDemand = route.demand_index < demands.length ? demands[route.demand_index] : null;
          return actualDemand?.number || actualDemand?.name || route.to_location || `D${route.demand_index + 1}`;
        }).join(', '),
        total_quantity: supplyRoutes.reduce((sum, route) => sum + route.quantity, 0),
        total_distance: supplyRoutes.reduce((sum, route) => sum + route.distance, 0),
        route_count: supplyRoutes.length,
        route_color: routeColor,
        pathType: 'auto'
      },
      geometry: {
        type: 'LineString',
        coordinates: pathCoordinates
      }
    };
  });

  return {
    type: 'FeatureCollection',
    features: features
  };
}

/**
 * Build path coordinates
 */
function buildPathCoordinates(supplyRoutes) {
  const pathCoordinates = [];
  
  if (supplyRoutes.length > 0 && supplyRoutes[0].path_coordinates && supplyRoutes[0].path_coordinates.length > 0) {
    const firstRoute = supplyRoutes[0];
    // Starting point
    pathCoordinates.push([
      firstRoute.path_coordinates[0][1], 
      firstRoute.path_coordinates[0][0]
    ]);
    
    // Demand points
    supplyRoutes.forEach(route => {
      if (route.path_coordinates && route.path_coordinates.length >= 2) {
        const demandCoord = route.path_coordinates[1];
        pathCoordinates.push([demandCoord[1], demandCoord[0]]);
      }
    });
    
    // Return to starting point (closed loop)
    if (firstRoute.path_coordinates && firstRoute.path_coordinates.length > 0) {
      pathCoordinates.push([
        firstRoute.path_coordinates[0][1], 
        firstRoute.path_coordinates[0][0]
      ]);
    }
  }
  
  return pathCoordinates;
}

/**
 * Analyze isolation situations
 */
function analyzeIsolation(allocations, supplies, demands) {
  if (!allocations || !Array.isArray(allocations) || !supplies || !demands) {
    console.warn('Invalid parameters for analyzeIsolation:', { allocations, supplies, demands });
    return null;
  }
  
  const isolatedSupplies = [];
  const isolatedDemands = [];
  const partiallyUnmetDemands = [];
  const unusedSupplies = [];
  
  // Check supply points
  if (allocations && Array.isArray(allocations)) {
    allocations.forEach((row, supplyIndex) => {
      if (supplyIndex >= supplies.length) return;
    
    const supply = supplies[supplyIndex];
    if (!supply) return; // Skip invalid supply points
    
    const totalAllocated = row.reduce((sum, alloc) => sum + alloc, 0);
    const supplyQuantity = Number(supply.quantity || 0);
    
    if (totalAllocated === 0) {
      isolatedSupplies.push({
        index: supplyIndex,
        location: supply,
        quantity: supplyQuantity,
        allocated: 0,
        reason: 'No demand allocated to this supply point'
      });
    } else if (totalAllocated < supplyQuantity) {
      unusedSupplies.push({
        index: supplyIndex,
        location: supply,
        quantity: supplyQuantity,
        allocated: totalAllocated,
        unused: supplyQuantity - totalAllocated,
        reason: 'Supply partially unused'
      });
    }
    });
  }
  
  // Check demand points
  const demandColumns = (allocations && allocations[0]) ? allocations[0].length : 0;
  for (let demandIndex = 0; demandIndex < Math.min(demandColumns, demands.length); demandIndex++) {
    const demand = demands[demandIndex];
    if (!demand) continue; // Skip invalid demand points
    
    const totalReceived = allocations ? allocations.reduce((sum, row) => sum + (row[demandIndex] || 0), 0) : 0;
    const demandQuantity = Number(demand.quantity || 0);
    
    if (totalReceived === 0) {
      isolatedDemands.push({
        index: demandIndex,
        location: demand,
        quantity: demandQuantity,
        received: 0,
        reason: 'No supply allocated to this demand point'
      });
    } else if (totalReceived < demandQuantity) {
      partiallyUnmetDemands.push({
        index: demandIndex,
        location: demand,
        quantity: demandQuantity,
        received: totalReceived,
        unmet: demandQuantity - totalReceived,
        reason: 'Demand partially unmet'
      });
    }
  }
  
  return {
    isolatedSupplies,
    isolatedDemands,
    partiallyUnmetDemands,
    unusedSupplies,
    hasIsolation: isolatedSupplies.length > 0 || isolatedDemands.length > 0
  };
}

/**
 * Generate route analysis information
 */
function generateRouteAnalysis(routes, supplies, demands) {
  if (!routes) return null;
  
  const virtualSupplyRoutes = routes.filter(route => 
    route.supply_index >= supplies.length && route.quantity > 0
  );
  
  return {
    totalRoutes: routes.length,
    actualSuppliesCount: supplies.length,
    actualDemandsCount: demands.length,
    virtualRoutes: virtualSupplyRoutes,
    realRoutes: routes.filter(route => 
      route.supply_index < supplies.length && route.quantity > 0
    ),
    routesBySupply: groupRoutesBySupply(routes, supplies),
    demandLocationsMapping: demands.map((d, idx) => ({
      index: idx,
      locationNumber: d.number || d.name,
      id: d.id,
      tpType: d.tpType
    }))
  };
}

/**
 * Group routes by supply points
 */
function groupRoutesBySupply(routes, supplies) {
  const grouped = {};
  
  routes.forEach(route => {
    if (route.quantity > 0) {
      const supplyIndex = route.supply_index;
      if (!grouped[supplyIndex]) {
        grouped[supplyIndex] = {
          isVirtual: supplyIndex >= supplies.length,
          routes: []
        };
      }
      grouped[supplyIndex].routes.push(route);
    }
  });
  
  return grouped;
}

/**
 * Validate processing results
 */
export function validateProcessedData(processedData) {
  const errors = [];
  
  if (!processedData.sidebarData) {
    errors.push('Missing sidebar data');
  }
  
  if (!processedData.mapData || !processedData.mapData.features) {
    errors.push('Invalid map data format');
  }
  
  if (processedData.mapData.features.length === 0) {
    console.warn('No map features generated - this may be normal for problems with no feasible routes');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

// Export constants
export { supplyColors };
