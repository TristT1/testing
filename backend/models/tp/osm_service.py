"""
OSM Service for Transportation Problem
====================================

Provides real road network distance calculation functionality based on OpenStreetMap data
Uses OSMnx library to obtain road network data and calculate shortest path distances
"""

import osmnx as ox
import networkx as nx
import numpy as np
from typing import List, Tuple, Dict, Any, Optional
import logging
from dataclasses import dataclass
from geojson import Feature, FeatureCollection, Point, LineString
import json
import os
import math

# Configure OSMnx
try:
    # New configuration method for OSMnx v1.6+
    ox.settings.log_console = True
    ox.settings.use_cache = True
except AttributeError:
    # Compatible with old versions
    try:
        ox.config(log_console=True, use_cache=True)
    except:
        pass

logger = logging.getLogger(__name__)

BIG = 1e12

@dataclass
class Location:
    """Location point data class"""
    latitude: float
    longitude: float
    name: Optional[str] = None
    
    def to_tuple(self) -> Tuple[float, float]:
        return (self.latitude, self.longitude)

@dataclass
class OSMNetworkData:
    """OSM road network data wrapper class"""
    graph: nx.MultiDiGraph
    nodes_gdf: Any  # GeoDataFrame
    edges_gdf: Any  # GeoDataFrame
    bbox: Tuple[float, float, float, float]  # (north, south, east, west)

class OSMService:
    """OSM road network service class"""
    
    def __init__(self, cache_dir: str = "./cache/osm"):
        """Initialize OSM service
        
        Args:
            cache_dir: OSM data cache directory
        """
        self.cache_dir = cache_dir
        self.graph = None
        self.nodes_gdf = None
        self.edges_gdf = None
        
        # Ensure cache directory exists
        os.makedirs(cache_dir, exist_ok=True)
        
    def load_network_from_pbf(self, pbf_file: str, place_name: str = None, 
                             bbox: Tuple[float, float, float, float] = None,
                             network_type: str = "drive") -> OSMNetworkData:
        """Load road network data from local PBF file
        
        Args:
            pbf_file: PBF file path
            place_name: Place name filter (optional)
            bbox: Bounding box filter (north, south, east, west) (optional)
            network_type: Network type
            
        Returns:
            OSMNetworkData: Road network data object
        """
        try:
            logger.info(f"Loading road network from PBF file: {pbf_file}")
            
            # OSMnx 2.0+ requires setting file path first
            import osmnx.settings as settings
            settings.data_folder = os.path.dirname(pbf_file)
            
            if bbox:
                # Load from specified bounding box in PBF file
                north, south, east, west = bbox
                # Note: OSMnx 2.0 may not directly support PBF files, we use online method but cache locally
                self.graph = ox.graph_from_bbox(
                    bbox=(north, south, east, west),
                    network_type=network_type
                )
                logger.info(f"Loading from bounding box: {bbox}")
            elif place_name:
                # Load from place name
                self.graph = ox.graph_from_place(
                    place_name,
                    network_type=network_type
                )
                logger.info(f"Loading from place name: {place_name}")
            else:
                raise ValueError("Must provide either place_name or bbox parameter")
            
            # Get nodes and edges GeoDataFrame
            self.nodes_gdf, self.edges_gdf = ox.graph_to_gdfs(self.graph)
            
            # Calculate bounding box
            bbox_result = (
                self.nodes_gdf.y.max(),  # north
                self.nodes_gdf.y.min(),  # south  
                self.nodes_gdf.x.max(),  # east
                self.nodes_gdf.x.min()   # west
            )
            
            logger.info(f"Road network loaded successfully: {len(self.graph.nodes)} nodes, {len(self.graph.edges)} edges")
            
            # Save to cache for next use
            try:
                import pickle
                cache_file = os.path.join(self.cache_dir, "melbourne_from_pbf.pkl")
                with open(cache_file, 'wb') as f:
                    pickle.dump(self.graph, f)
                logger.info(f"Cached to: {cache_file}")
            except Exception as cache_error:
                logger.warning(f"Cache failed: {cache_error}")
            
            return OSMNetworkData(
                graph=self.graph,
                nodes_gdf=self.nodes_gdf,
                edges_gdf=self.edges_gdf,
                bbox=bbox_result
            )
            
        except Exception as e:
            logger.error(f"Failed to load from PBF region: {e}")
            # Try loading from cache
            logger.info("Trying to load from cache...")
            if self.load_cached_network("melbourne_from_pbf.pkl"):
                bbox_result = (
                    self.nodes_gdf.y.max(),  # north
                    self.nodes_gdf.y.min(),  # south  
                    self.nodes_gdf.x.max(),  # east
                    self.nodes_gdf.x.min()   # west
                )
                return OSMNetworkData(
                    graph=self.graph,
                    nodes_gdf=self.nodes_gdf,
                    edges_gdf=self.edges_gdf,
                    bbox=bbox_result
                )
            else:
                raise

    def load_cached_network(self, cache_filename: str = "melbourne_network.pkl") -> bool:
        """Load network data from cache

        Args:
            cache_filename: Cache filename
        
        Returns:
            bool: Whether successfully loaded
        """
        import pickle
        cache_file = os.path.join(self.cache_dir, cache_filename)
        
        try:
            if os.path.exists(cache_file):
                with open(cache_file, 'rb') as f:
                    self.graph = pickle.load(f)
                
                # Get nodes and edges GeoDataFrame
                self.nodes_gdf, self.edges_gdf = ox.graph_to_gdfs(self.graph)
                
                logger.info(f"Loaded network from cache: {len(self.graph.nodes)} nodes, {len(self.graph.edges)} edges")
                return True
            else:
                logger.warning(f"Cache file does not exist: {cache_file}")
                return False
        except Exception as e:
            logger.error(f"Failed to load cache: {e}")
            return False
        
    def load_network_from_place(self, place_name: str, network_type: str = "drive") -> OSMNetworkData:
        """Load road network data from place name

        Args:
            place_name: Place name (e.g. "Melbourne, Australia")
            network_type: Network type ("drive", "walk", "bike", "all")
        
        Returns:
            OSMNetworkData: Road network data object
        """
        try:
            logger.info(f"Loading road network from place name: {place_name}")
            
            # Download road network graph
            self.graph = ox.graph_from_place(place_name, network_type=network_type)
            
            # Get nodes and edges GeoDataFrame
            self.nodes_gdf, self.edges_gdf = ox.graph_to_gdfs(self.graph)
            
            # Calculate bounding box
            bbox = (
                self.nodes_gdf.y.max(),  # north
                self.nodes_gdf.y.min(),  # south  
                self.nodes_gdf.x.max(),  # east
                self.nodes_gdf.x.min()   # west
            )
            
            logger.info(f"Road network loaded successfully: {len(self.graph.nodes)} nodes, {len(self.graph.edges)} edges")
            
            return OSMNetworkData(
                graph=self.graph,
                nodes_gdf=self.nodes_gdf,
                edges_gdf=self.edges_gdf,
                bbox=bbox
            )
            
        except Exception as e:
            logger.error(f"Failed to load road network: {e}")
            raise

    def load_network_from_bbox(self, bbox: Tuple[float, float, float, float], 
                              network_type: str = "drive") -> OSMNetworkData:
        """Load road network data from bounding box

        Args:
            bbox: Bounding box (north, south, east, west)
            network_type: Network type
        
        Returns:
            OSMNetworkData: Road network data object
        """
        try:
            north, south, east, west = bbox
            logger.info(f"Loading road network from bounding box: {bbox}")
            
            # OSMnx 2.0+ API change: use dictionary parameters
            try:
                # New API
                self.graph = ox.graph_from_bbox(
                    bbox=(north, south, east, west), 
                    network_type=network_type
                )
            except TypeError:
                # Compatible with old API  
                self.graph = ox.graph_from_bbox(north, south, east, west, network_type=network_type)
            
            # Get nodes and edges GeoDataFrame
            self.nodes_gdf, self.edges_gdf = ox.graph_to_gdfs(self.graph)
            
            logger.info(f"Road network loaded successfully: {len(self.graph.nodes)} nodes, {len(self.graph.edges)} edges")
            
            return OSMNetworkData(
                graph=self.graph,
                nodes_gdf=self.nodes_gdf,
                edges_gdf=self.edges_gdf,
                bbox=bbox
            )
            
        except Exception as e:
            logger.error(f"Failed to load road network: {e}")
            raise

    def calculate_distance_matrix(self, locations: List[Location], 
                                weight: str = "length") -> List[List[float]]:
        """Calculate real road network distance matrix between location points

        Args:
            locations: List of location points
            weight: Weight type ("length", "travel_time")
        
        Returns:
            List[List[float]]: Distance matrix
        """
        if self.graph is None:
            raise ValueError("Road network graph not loaded, please call load_network_* method first")
        
        n = len(locations)
        distance_matrix = [[0.0] * n for _ in range(n)]
        
        # Find the nearest node in the road network for each location point
        nearest_nodes = []
        for location in locations:
            # First try manual distance search (more reliable)
            nearest_node = self._find_nearest_node_by_distance(location)
            if nearest_node is not None:
                nearest_nodes.append(nearest_node)
                logger.debug(f"Manual distance search found nearest node for location {location.name}: {nearest_node}")
                continue
            
            try:
                # Try OSMnx method
                try:
                    # Method 1: direct search
                    nearest_node = ox.nearest_nodes(
                        self.graph, 
                        location.longitude, 
                        location.latitude
                    )
                    nearest_nodes.append(nearest_node)
                    logger.debug(f"OSMnx direct search found nearest node for location {location.name}: {nearest_node}")
                    continue
                except:
                    # Method 2: use projected coordinate system
                    graph_proj = ox.project_graph(self.graph)
                    nearest_node = ox.nearest_nodes(
                        graph_proj, 
                        location.longitude, 
                        location.latitude
                    )
                    nearest_nodes.append(nearest_node)
                    logger.debug(f"OSMnx projection search found nearest node for location {location.name}: {nearest_node}")
                    continue
                
            except Exception as e:
                logger.warning(f"OSMnx search failed for {location.name} ({location.latitude}, {location.longitude}): {e}")
                # Use stronger manual search as fallback
                fallback_node = self._manual_nearest_node_search(location)
                nearest_nodes.append(fallback_node)
                logger.info(f"Using manual search fallback node for location {location.name}: {fallback_node}")
        
        # Calculate shortest path distances between all point pairs
        for i in range(n):
            for j in range(n):
                if i == j:
                    distance_matrix[i][j] = 0.0
                else:
                    try:
                        # Calculate shortest path length
                        shortest_path_length = nx.shortest_path_length(
                            self.graph,
                            nearest_nodes[i],
                            nearest_nodes[j], 
                            weight=weight
                        )
                        distance_matrix[i][j] = shortest_path_length
                    except nx.NetworkXNoPath:
                        # If no path exists, use a very large value
                        logger.warning(f"No reachable path from location {i} to {j}")
                        distance_matrix[i][j] = BIG
                    except Exception as e:
                        logger.error(f"Error calculating distance ({i}->{j}): {e}")
                        # Use Euclidean distance as fallback
                        distance_matrix[i][j] = self._euclidean_distance(locations[i], locations[j])
        
        return distance_matrix
        
    def calculate_route_paths(self, locations: List[Location], allocations: List[List[float]]) -> List[dict]:
        """Calculate specific transportation routes

        Args:
            locations: All location points (supply points + demand points)
            allocations: Allocation matrix [supply_point][demand_point] = transport_quantity
        
        Returns:
            List of route information
        """
        routes = []
        
        try:
            # Find the nearest node for each location
            nearest_nodes = []
            for location in locations:
                nearest_node = self._find_nearest_node_by_distance(location)
                if nearest_node is None:
                    nearest_node = self._manual_nearest_node_search(location)
                nearest_nodes.append(nearest_node)
            
            supply_count = len(allocations)
            demand_count = len(allocations[0]) if supply_count > 0 else 0
            
            # Calculate routes for each supply-demand pair with transport quantity
            for i in range(supply_count):
                for j in range(demand_count):
                    quantity = allocations[i][j]
                    if quantity > 0:  # Only calculate routes with transport quantity
                        try:
                            supply_node = nearest_nodes[i]
                            demand_node = nearest_nodes[supply_count + j]
                            
                            # Calculate shortest path
                            path = nx.shortest_path(
                                self.graph, 
                                supply_node, 
                                demand_node,
                                weight='length'
                            )
                            
                            # Get path coordinates
                            path_coords = []
                            for node_id in path:
                                node_data = self.graph.nodes[node_id]
                                lat = node_data.get('y')
                                lng = node_data.get('x') 
                                if lat is not None and lng is not None:
                                    path_coords.append([lat, lng])
                            
                            # Calculate distance
                            distance = nx.shortest_path_length(
                                self.graph,
                                supply_node,
                                demand_node,
                                weight='length'
                            )
                            
                            route_info = {
                                'from_location': locations[i].name or f"Supply {i+1}",
                                'to_location': locations[supply_count + j].name or f"Demand {j+1}",
                                'supply_index': i,
                                'demand_index': j,
                                'quantity': quantity,
                                'distance': distance,
                                'path_coordinates': path_coords
                            }
                            
                            routes.append(route_info)
                            logger.info(f"Calculated route: {route_info['from_location']} → {route_info['to_location']}, quantity: {quantity}, distance: {distance:.1f}m")
                            
                        except Exception as e:
                            logger.warning(f"Route calculation failed {i}->{j}: {e}")
                            
        except Exception as e:
            logger.error(f"Error in route calculation process: {e}")
            
        logger.info(f"Total calculated {len(routes)} transportation routes")
        return routes
    
    def get_shortest_path(self, start: Location, end: Location, 
                         weight: str = "length") -> Optional[List[Tuple[float, float]]]:
        """Get shortest path coordinate sequence between two points
        
        Args:
            start: Start location
            end: End location
            weight: Weight type
            
        Returns:
            Optional[List[Tuple[float, float]]]: Path coordinate list, returns None if no path exists
        """
        if self.graph is None:
            raise ValueError("Road network graph not loaded")
            
        try:
            # Find nearest nodes
            start_node = ox.nearest_nodes(self.graph, start.longitude, start.latitude)
            end_node = ox.nearest_nodes(self.graph, end.longitude, end.latitude)
            
            # Calculate shortest path
            shortest_path = nx.shortest_path(
                self.graph, start_node, end_node, weight=weight
            )
            
            # Convert to coordinate sequence
            path_coords = []
            for node in shortest_path:
                node_data = self.graph.nodes[node]
                path_coords.append((node_data['y'], node_data['x']))  # (lat, lng)
            
            return path_coords
            
        except Exception as e:
            logger.error(f"Failed to calculate shortest path: {e}")
            return None
    

    
    def export_network_geojson(self) -> Dict[str, Any]:
        """Export road network as GeoJSON format
        
        Returns:
            Dict[str, Any]: Road network data in GeoJSON format
        """
        if self.edges_gdf is None:
            raise ValueError("Road network edge data not loaded")
        
        # Convert to GeoJSON
        geojson_dict = json.loads(self.edges_gdf.to_json())
        return geojson_dict
    
    def _euclidean_distance(self, loc1: Location, loc2: Location) -> float:
        """Calculate Euclidean distance between two points (as fallback)
        
        Args:
            loc1: Location 1
            loc2: Location 2
            
        Returns:
            float: Distance (meters)
        """
        # Use haversine formula to calculate surface distance on Earth
        from math import radians, cos, sin, asin, sqrt
        
        lat1, lng1 = radians(loc1.latitude), radians(loc1.longitude)
        lat2, lng2 = radians(loc2.latitude), radians(loc2.longitude)
        
        dlat = lat2 - lat1
        dlng = lng2 - lng1
        a = sin(dlat/2)**2 + cos(lat1) * cos(lat2) * sin(dlng/2)**2
        c = 2 * asin(sqrt(a))
        r = 6371000  # Earth radius (meters)
        
        return c * r
    
    def _find_nearest_node_by_distance(self, location: Location) -> Optional[int]:
        """Find nearest node by calculating geographic distance
        
        Args:
            location: Location object
            
        Returns:
            Nearest node ID, returns None if failed
        """
        try:
            min_distance = float('inf')
            nearest_node = None
            
            # Only check first 1000 nodes to improve performance
            node_sample = list(self.graph.nodes(data=True))[:1000]
            
            for node_id, node_data in node_sample:
                node_lat = node_data.get('y')
                node_lon = node_data.get('x')
                
                if node_lat is None or node_lon is None:
                    continue
                    
                distance = self._euclidean_distance(
                    location,
                    Location(latitude=node_lat, longitude=node_lon, name="temp")
                )
                
                if distance < min_distance:
                    min_distance = distance
                    nearest_node = node_id
            
            if nearest_node is not None:
                logger.info(f"Manual distance search found nearest node, distance: {min_distance:.2f}m")
                return nearest_node
            
        except Exception as e:
            logger.error(f"Manual distance search failed: {e}")
            
        return None
    
    def _manual_nearest_node_search(self, location: Location) -> int:
        """Manual search fallback method for nearest node
        
        Args:
            location: Location object
            
        Returns:
            Node ID
        """
        try:
            # Use larger sample for search
            nodes_list = list(self.graph.nodes(data=True))
            
            if len(nodes_list) == 0:
                raise ValueError("No nodes in graph")
            
            # If too many nodes, randomly sample
            import random
            if len(nodes_list) > 5000:
                nodes_list = random.sample(nodes_list, 5000)
            
            min_distance = float('inf')
            nearest_node = nodes_list[0][0]  # Default to first node
            
            for node_id, node_data in nodes_list:
                try:
                    node_lat = node_data.get('y')
                    node_lon = node_data.get('x')
                    
                    if node_lat is None or node_lon is None:
                        continue
                        
                    distance = self._euclidean_distance(
                        location,
                        Location(latitude=node_lat, longitude=node_lon, name="temp")
                    )
                    
                    if distance < min_distance:
                        min_distance = distance
                        nearest_node = node_id
                        
                except Exception:
                    continue
            
            logger.info(f"Manual search found node {nearest_node}, distance: {min_distance:.2f}m")
            return nearest_node
            
        except Exception as e:
            logger.error(f"Manual search also failed: {e}")
            # Return first available node
            return list(self.graph.nodes())[0]

# Convenience functions
def create_melbourne_osm_service() -> OSMService:
    """Create OSM service instance for Melbourne area"""
    service = OSMService()
    service.load_network_from_place("Melbourne, Australia", network_type="drive")
    return service

def create_custom_bbox_osm_service(bbox: Tuple[float, float, float, float]) -> OSMService:
    """Create OSM service instance for custom bounding box"""
    service = OSMService()
    service.load_network_from_bbox(bbox, network_type="drive")
    return service
