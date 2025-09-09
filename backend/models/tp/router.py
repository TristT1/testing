from fastapi import APIRouter, HTTPException
from typing import List
from models.tp.solver import solve_transport
from models.tp.schemas import (
    TransportSolveReq, TransportSolveRes,
    OSMDistanceMatrixRequest, OSMDistanceMatrixResponse,
    OSMTransportRequest, OSMTransportResponse,
    LocationData
)
from models.tp.osm_service import OSMService, Location, OSMNetworkData
from common.logging import logger

router = APIRouter(prefix="/tp", tags=["tp"])

@router.post("/solve", response_model=TransportSolveRes)
def solve_tp(req: TransportSolveReq):
    costs = [row[:] for row in req.costs]
    if req.forbidden:
        M = 10**9
        for (i, j) in req.forbidden:
            try:
                costs[i][j] = M
            except IndexError:
                raise HTTPException(status_code=400, detail=f"forbidden index out of range: {(i,j)}")

    try:
        out = solve_transport(
            costs=costs,
            supply=req.supply,
            demand=req.demand,
            method=req.method,
            use_lp_if_available=True,
            log=req.log
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"solver error: {e}")

    notes: List[str] = []
    if abs(sum(req.supply) - sum(req.demand)) > 1e-9:
        notes.append("Auto-balanced with a dummy row/column.")
    if req.forbidden:
        notes.append("Forbidden routes enforced via Big-M.")

    return {
        "method": out["method"],
        "allocations": out["allocations"],
        "total_cost": out["total_cost"],
        "steps": out.get("steps", []),
        "lp_optimal_cost": out.get("lp_optimal_cost"),
        "lp_optimal_allocations": out.get("lp_optimal_allocations"),
        "notes": notes or None
    }

@router.post("/osm/distance-matrix", response_model=OSMDistanceMatrixResponse)
def calculate_osm_distance_matrix(req: OSMDistanceMatrixRequest):
    """Calculate distance matrix based on OSM real road network"""
    try:
        # Create OSM service instance
        osm_service = OSMService()
        
        # Load road network
        if req.network_config.place_name:
            network_data = osm_service.load_network_from_place(
                req.network_config.place_name, 
                req.network_config.network_type
            )
        else:
            network_data = osm_service.load_network_from_bbox(
                req.network_config.bbox,
                req.network_config.network_type
            )
        
        # Convert location data
        locations = [
            Location(latitude=loc.latitude, longitude=loc.longitude, name=loc.name)
            for loc in req.locations
        ]
        
        # Calculate distance matrix
        distance_matrix = osm_service.calculate_distance_matrix(locations, req.weight)
        
        # Prepare network information
        network_info = {
            "nodes_count": len(network_data.graph.nodes),
            "edges_count": len(network_data.graph.edges),
            "bbox": network_data.bbox,
            "network_type": req.network_config.network_type,
            "weight": req.weight
        }
        
        return OSMDistanceMatrixResponse(
            distance_matrix=distance_matrix,
            locations=req.locations,
            network_info=network_info,
            unit="meters" if req.weight == "length" else "seconds"
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Distance matrix calculation failed: {str(e)}")

@router.post("/osm/solve", response_model=OSMTransportResponse)
def solve_osm_transport(req: OSMTransportRequest):
    """Solve transportation problem based on OSM real road network"""
    try:
        # Create OSM service instance
        osm_service = OSMService()
        
        # Try to load from cache first to avoid duplicate downloads
        cache_key = f"{req.network_config.place_name or 'bbox'}_{req.network_config.network_type}.pkl"
        if osm_service.load_cached_network(cache_key):
            # Successfully loaded from cache, build return data
            bbox_result = (
                osm_service.nodes_gdf.y.max(),  # north
                osm_service.nodes_gdf.y.min(),  # south  
                osm_service.nodes_gdf.x.max(),  # east
                osm_service.nodes_gdf.x.min()   # west
            )
            network_data = OSMNetworkData(
                graph=osm_service.graph,
                nodes_gdf=osm_service.nodes_gdf,
                edges_gdf=osm_service.edges_gdf,
                bbox=bbox_result
            )
        else:
            # Cache does not exist, re-download and cache
            if req.network_config.place_name:
                network_data = osm_service.load_network_from_place(
                    req.network_config.place_name,
                    req.network_config.network_type
                )
            else:
                network_data = osm_service.load_network_from_bbox(
                    req.network_config.bbox,
                    req.network_config.network_type  
                )
            
            # Save to cache
            try:
                import pickle
                import os
                cache_file = os.path.join(osm_service.cache_dir, cache_key)
                with open(cache_file, 'wb') as f:
                    pickle.dump(osm_service.graph, f)
                logger.info(f"New network cached to: {cache_file}")
            except Exception as cache_error:
                logger.warning(f"Cache save failed: {cache_error}")
        
        # Merge all location points
        all_locations = []
        for loc in req.supply_locations:
            all_locations.append(Location(
                latitude=loc.latitude, 
                longitude=loc.longitude, 
                name=loc.name or f"Supply_{len(all_locations)}"
            ))
        for loc in req.demand_locations:
            all_locations.append(Location(
                latitude=loc.latitude,
                longitude=loc.longitude, 
                name=loc.name or f"Demand_{len(all_locations) - len(req.supply_locations)}"
            ))
        
        # Calculate distance matrix
        distance_matrix = osm_service.calculate_distance_matrix(all_locations, req.weight)
        
        # Build cost matrix for transportation problem (supply points x demand points)
        m, n = len(req.supply_locations), len(req.demand_locations)
        costs = [[0.0] * n for _ in range(m)]
        for i in range(m):
            for j in range(n):
                costs[i][j] = distance_matrix[i][m + j]  # Distance from supply point to demand point
        
        # Apply forbidden paths
        if req.forbidden:
            M = 10**9
            for (i, j) in req.forbidden:
                try:
                    costs[i][j] = M
                except IndexError:
                    raise HTTPException(
                        status_code=400, 
                        detail=f"forbidden index out of range: {(i,j)}"
                    )
        
        # Solve transportation problem
        try:
            out = solve_transport(
                costs=costs,
                supply=req.supply,
                demand=req.demand,
                method=req.method,
                use_lp_if_available=True,
                log=req.log
            )
        except ValueError as e:
            raise HTTPException(status_code=400, detail=str(e))
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"solver error: {e}")
        
        # Calculate specific transportation routes
        routes = osm_service.calculate_route_paths(all_locations, out["allocations"])
        
        # Prepare response
        notes: List[str] = []
        if abs(sum(req.supply) - sum(req.demand)) > 1e-9:
            notes.append("Auto-balanced with a dummy row/column.")
        if req.forbidden:
            notes.append("Forbidden routes enforced via Big-M.")
        
        network_info = {
            "nodes_count": len(network_data.graph.nodes),
            "edges_count": len(network_data.graph.edges),
            "bbox": network_data.bbox,
            "network_type": req.network_config.network_type,
            "weight": req.weight
        }
        
        return OSMTransportResponse(
            method=out["method"],
            allocations=out["allocations"],
            total_cost=out["total_cost"],
            distance_matrix=distance_matrix,
            supply_locations=req.supply_locations,
            demand_locations=req.demand_locations,
            network_info=network_info,
            routes=routes,
            steps=out.get("steps", []),
            lp_optimal_cost=out.get("lp_optimal_cost"),
            lp_optimal_allocations=out.get("lp_optimal_allocations"),
            notes=notes or None
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"OSM transport solving failed: {str(e)}")



@router.get("/osm/network/geojson")
def get_osm_network_geojson(
    place_name: str = None,
    bbox: str = None,  # Format: "north,south,east,west"
    network_type: str = "drive"
):
    """Get OSM network GeoJSON data for frontend display"""
    try:
        osm_service = OSMService()
        
        # Load road network
        if place_name:
            network_data = osm_service.load_network_from_place(place_name, network_type)
        elif bbox:
            bbox_coords = [float(x.strip()) for x in bbox.split(",")]
            if len(bbox_coords) != 4:
                raise ValueError("bbox must have 4 coordinates: north,south,east,west")
            network_data = osm_service.load_network_from_bbox(tuple(bbox_coords), network_type)
        else:
            raise ValueError("Either place_name or bbox must be provided")
        
        # Export GeoJSON
        geojson = osm_service.export_network_geojson()
        
        return {
            "geojson": geojson,
            "network_info": {
                "nodes_count": len(network_data.graph.nodes),
                "edges_count": len(network_data.graph.edges),
                "bbox": network_data.bbox,
                "network_type": network_type
            }
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get network GeoJSON: {str(e)}")

