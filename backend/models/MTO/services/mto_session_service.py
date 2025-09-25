# MTO session management service

from typing import List, Dict, Any, Optional
from datetime import datetime
from storage.mto_file_storage import MtoFileStorage
from storage.models import MtoPermanentPathRecord

class MtoSessionService:
    """MTO session service using permanent storage."""
    
    @staticmethod
    def save_auto_path(path: List[str], distance: float, duration: float = 0.0, 
                      transport_modes: Optional[List[str]] = None, vehicle_count: Optional[int] = None, max_capacity: Optional[int] = None,
                      min_vehicles_needed: Optional[int] = None, vehicle_paths: Optional[List[Dict[str, Any]]] = None,
                      geojson: Optional[Dict[str, Any]] = None, metadata: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """
        Save MTO automatic path to permanent storage
        """
        try:
            # Generate unique IDs
            path_id = MtoFileStorage.generate_path_id()
            group_id = MtoFileStorage.generate_group_id()
            
            # Create permanent path record
            path_record = MtoPermanentPathRecord(
                id=path_id,
                group_id=group_id,
                path_type="auto",
                path=path,
                distance=distance,
                duration=duration,
                transport_modes=transport_modes,
                vehicle_count=vehicle_count,
                max_capacity=max_capacity,
                min_vehicles_needed=min_vehicles_needed,
                vehicle_paths=vehicle_paths,
                geojson=geojson,
                metadata=metadata
            )
            
            # Save to permanent storage
            success = MtoFileStorage.save_auto_permanent_path(path_record)
            
            if success:
                return {
                    "id": path_id,
                    "group_id": group_id,
                    "path": path,
                    "distance": distance,
                    "duration": duration,
                    "vehicle_count": vehicle_count,
                    "vehiclePaths": vehicle_paths,
                    "saved_to": "permanent_storage",
                    "created_at": path_record.created_at.isoformat()
                }
            else:
                raise Exception("Failed to save to permanent storage")
                
        except Exception as e:
            print(f"Error saving auto path: {e}")
            # Return basic data on failure
            return {
                "path": path,
                "distance": distance,
                "error": str(e)
            }
    
    @staticmethod
    def save_custom_path(path: List[str], distance: float, duration: float = 0.0,
                        transport_modes: Optional[List[str]] = None, vehicle_count: Optional[int] = None, max_capacity: Optional[int] = None,
                        min_vehicles_needed: Optional[int] = None, vehicle_paths: Optional[List[Dict[str, Any]]] = None,
                        geojson: Optional[Dict[str, Any]] = None, metadata: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """
        Save MTO custom path to permanent storage
        """
        try:
            # Generate unique IDs
            path_id = MtoFileStorage.generate_path_id()
            group_id = MtoFileStorage.generate_group_id()
            
            # Create permanent path record
            path_record = MtoPermanentPathRecord(
                id=path_id,
                group_id=group_id,
                path_type="custom",
                path=path,
                distance=distance,
                duration=duration,
                transport_modes=transport_modes,
                vehicle_count=vehicle_count,
                max_capacity=max_capacity,
                min_vehicles_needed=min_vehicles_needed,
                vehicle_paths=vehicle_paths,
                geojson=geojson,
                metadata=metadata
            )
            
            # Save to permanent storage
            success = MtoFileStorage.save_custom_permanent_path(path_record)
            
            if success:
                return {
                    "id": path_id,
                    "group_id": group_id,
                    "path": path,
                    "distance": distance,
                    "duration": duration,
                    "vehicle_count": vehicle_count,
                    "vehiclePaths": vehicle_paths,
                    "saved_to": "permanent_storage",
                    "created_at": path_record.created_at.isoformat()
                }
            else:
                raise Exception("Failed to save to permanent storage")
                
        except Exception as e:
            print(f"Error saving custom path: {e}")
            # Return basic data on failure
            return {
                "path": path,
                "distance": distance,
                "vehiclePaths": vehicle_paths,
                "error": str(e)
            }
    
    @staticmethod
    def get_session_paths() -> Dict[str, Any]:
        """
        Get VRP session paths from permanent storage (latest paths)
        """
        try:
            # Get latest automatic path
            auto_paths = MtoFileStorage.get_all_auto_permanent_paths()
            latest_auto = auto_paths[-1] if auto_paths else None
            
            # Get latest custom path
            custom_paths = MtoFileStorage.get_all_custom_permanent_paths()
            latest_custom = custom_paths[-1] if custom_paths else None
            
            result = {
                "auto": None,
                "custom": None
            }
            
            if latest_auto:
                result["auto"] = {
                    "id": latest_auto.id,
                    "path": latest_auto.path,
                    "distance": latest_auto.distance,
                    "duration": latest_auto.duration,
                    "vehicle_count": latest_auto.vehicle_count,
                    "vehiclePaths": latest_auto.vehicle_paths,
                    "created_at": latest_auto.created_at.isoformat()
                }
            
            if latest_custom:
                result["custom"] = {
                    "id": latest_custom.id,
                    "path": latest_custom.path,
                    "distance": latest_custom.distance,
                    "duration": latest_custom.duration,
                    "vehicle_count": latest_custom.vehicle_count,
                    "vehiclePaths": latest_custom.vehicle_paths,
                    "created_at": latest_custom.created_at.isoformat()
                }
            
            return result
            
        except Exception as e:
            print(f"Error getting session paths: {e}")
            return {"auto": None, "custom": None, "error": str(e)}
    
    @staticmethod
    def clear_session() -> bool:
        """
        Clear VRP session data - WARNING: This deletes ALL permanent VRP paths!
        """
        try:
            from storage.vrp_cleanup_manager import VrpCleanupManager
            result = VrpCleanupManager.force_cleanup_all()
            return result.get("success", False)
        except Exception as e:
            print(f"Error clearing session: {e}")
            return False
    
    @staticmethod
    def clear_auto_path() -> bool:
        """
        Clear VRP automatic path - deletes the latest auto path
        """
        try:
            auto_paths = MtoFileStorage.get_all_auto_permanent_paths()
            if auto_paths:
                latest_auto = auto_paths[-1]
                deleted_count = MtoFileStorage.delete_group(latest_auto.group_id)
                return deleted_count > 0
            return True
        except Exception as e:
            print(f"Error clearing auto path: {e}")
            return False
    
    @staticmethod
    def clear_custom_path() -> bool:
        """
        Clear VRP custom path - deletes the latest custom path
        """
        try:
            custom_paths = MtoFileStorage.get_all_custom_permanent_paths()
            if custom_paths:
                latest_custom = custom_paths[-1]
                deleted_count = MtoFileStorage.delete_group(latest_custom.group_id)
                return deleted_count > 0
            return True
        except Exception as e:
            print(f"Error clearing custom path: {e}")
            return False
    
    @staticmethod
    def get_storage_stats() -> Dict[str, Any]:
        """Get VRP storage statistics"""
        try:
            return MtoFileStorage.get_storage_stats()
        except Exception as e:
            return {"error": str(e)}
    
    @staticmethod
    def get_cleanup_status() -> Dict[str, Any]:
        """Get VRP cleanup status"""
        try:
            return MtoFileStorage.get_cleanup_status()
        except Exception as e:
            return {"error": str(e)} 