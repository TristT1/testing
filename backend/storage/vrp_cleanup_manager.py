"""
VRP Path Auto Cleanup Manager

Manages automatic cleanup of VRP paths:
- Time limit: Paths older than 24 hours are automatically cleaned
- Quantity limit: Maximum 20 paths per type
- Smart cleanup: Priority given to cleaning oldest paths
"""

from datetime import datetime, timedelta
from typing import Dict, List, Any
from .vrp_file_storage import VrpFileStorage

class VrpCleanupManager:
    """VRP Path Cleanup Manager"""
    
    # Cleanup configuration
    MAX_ROUTES_PER_TYPE = 20  # Maximum paths per type
    EXPIRY_HOURS = 24        # Path expiry time (hours)
    
    @classmethod
    def cleanup_expired_routes(cls) -> Dict[str, Any]:
        """
        Clean up expired paths
        
        Returns:
            Cleanup result statistics
        """
        try:
            print("🧹 Starting VRP path auto cleanup...")
            
            # Clean up automatic paths
            auto_cleaned = cls._cleanup_paths_by_type("auto")
            
            # Clean up custom paths
            custom_cleaned = cls._cleanup_paths_by_type("custom")
            
            total_cleaned = auto_cleaned + custom_cleaned
            
            result = {
                "success": True,
                "total_cleaned": total_cleaned,
                "auto_cleaned": auto_cleaned,
                "custom_cleaned": custom_cleaned,
                "cleanup_time": datetime.now().isoformat(),
                "cleanup_rules": {
                    "max_routes_per_type": cls.MAX_ROUTES_PER_TYPE,
                    "expiry_hours": cls.EXPIRY_HOURS
                }
            }
            
            print(f"✅ VRP cleanup completed: cleaned {total_cleaned} paths (auto: {auto_cleaned}, custom: {custom_cleaned})")
            return result
            
        except Exception as e:
            error_result = {
                "success": False,
                "error": str(e),
                "cleanup_time": datetime.now().isoformat()
            }
            print(f"❌ VRP cleanup failed: {e}")
            return error_result
    
    @classmethod
    def _cleanup_paths_by_type(cls, path_type: str) -> int:
        """
        Clean up paths by type
        
        Args:
            path_type: Path type ("auto" or "custom")
            
        Returns:
            Number of cleaned paths
        """
        try:
            # Get all paths
            if path_type == "auto":
                all_paths = VrpFileStorage.get_all_auto_permanent_paths()
            else:
                all_paths = VrpFileStorage.get_all_custom_permanent_paths()
            
            if not all_paths:
                return 0
            
            # Sort by creation time (oldest first)
            all_paths.sort(key=lambda x: x.created_at)
            
            cleaned_count = 0
            current_time = datetime.now()
            
            # 1. Clean up expired paths (over 24 hours)
            expired_paths = []
            for path in all_paths:
                age_hours = (current_time - path.created_at).total_seconds() / 3600
                if age_hours > cls.EXPIRY_HOURS:
                    expired_paths.append(path)
            
            # Delete expired paths
            for path in expired_paths:
                if cls._delete_path_and_update_index(path.id, path.group_id, path_type):
                    cleaned_count += 1
                    print(f"  🗑️ Delete expired path: {path.id} (created at {path.created_at}, expired {(current_time - path.created_at).total_seconds() / 3600:.1f} hours)")
            
            # 2. If path count still exceeds limit, clean up oldest paths
            remaining_paths = [p for p in all_paths if p not in expired_paths]
            if len(remaining_paths) > cls.MAX_ROUTES_PER_TYPE:
                excess_count = len(remaining_paths) - cls.MAX_ROUTES_PER_TYPE
                paths_to_remove = remaining_paths[:excess_count]
                
                for path in paths_to_remove:
                    if cls._delete_path_and_update_index(path.id, path.group_id, path_type):
                        cleaned_count += 1
                        print(f"  🗑️ Delete excess path: {path.id} (exceeds quantity limit)")
            
            return cleaned_count
            
        except Exception as e:
            print(f"Error cleaning {path_type} type paths: {e}")
            return 0
    
    @classmethod
    def _delete_path_and_update_index(cls, path_id: str, group_id: str, path_type: str) -> bool:
        """
        Delete path and update index
        
        Args:
            path_id: Path ID
            group_id: Group ID  
            path_type: Path type
            
        Returns:
            Whether deletion was successful
        """
        try:
            # Delete paths in group (this will delete both path files and group index)
            deleted_count = VrpFileStorage.delete_group(group_id)
            return deleted_count > 0
            
        except Exception as e:
            print(f"Error deleting path {path_id}: {e}")
            return False
    
    @classmethod
    def get_cleanup_status(cls) -> Dict[str, Any]:
        """
        Get cleanup status and statistics
        
        Returns:
            Cleanup status information
        """
        try:
            # Get current path statistics
            auto_paths = VrpFileStorage.get_all_auto_permanent_paths()
            custom_paths = VrpFileStorage.get_all_custom_permanent_paths()
            
            current_time = datetime.now()
            
            # Count expired paths
            auto_expired = sum(1 for p in auto_paths 
                             if (current_time - p.created_at).total_seconds() / 3600 > cls.EXPIRY_HOURS)
            custom_expired = sum(1 for p in custom_paths 
                               if (current_time - p.created_at).total_seconds() / 3600 > cls.EXPIRY_HOURS)
            
            # Count paths that need cleanup
            auto_excess = max(0, len(auto_paths) - cls.MAX_ROUTES_PER_TYPE)
            custom_excess = max(0, len(custom_paths) - cls.MAX_ROUTES_PER_TYPE)
            
            status = {
                "cleanup_config": {
                    "max_routes_per_type": cls.MAX_ROUTES_PER_TYPE,
                    "expiry_hours": cls.EXPIRY_HOURS
                },
                "current_status": {
                    "auto_paths_count": len(auto_paths),
                    "custom_paths_count": len(custom_paths),
                    "auto_expired_count": auto_expired,
                    "custom_expired_count": custom_expired,
                    "auto_excess_count": auto_excess,
                    "custom_excess_count": custom_excess
                },
                "cleanup_needed": {
                    "auto_cleanup_needed": auto_expired > 0 or auto_excess > 0,
                    "custom_cleanup_needed": custom_expired > 0 or custom_excess > 0,
                    "total_cleanup_needed": auto_expired + custom_expired + auto_excess + custom_excess
                },
                "next_cleanup_trigger": {
                    "auto_trigger_at": cls.MAX_ROUTES_PER_TYPE - len(auto_paths) if len(auto_paths) < cls.MAX_ROUTES_PER_TYPE else 0,
                    "custom_trigger_at": cls.MAX_ROUTES_PER_TYPE - len(custom_paths) if len(custom_paths) < cls.MAX_ROUTES_PER_TYPE else 0
                },
                "check_time": current_time.isoformat()
            }
            
            return status
            
        except Exception as e:
            return {
                "error": str(e),
                "check_time": datetime.now().isoformat()
            }
    
    @classmethod
    def force_cleanup_all(cls) -> Dict[str, Any]:
        """
        Force cleanup of all paths (dangerous operation, only for testing or reset)
        
        Returns:
            Cleanup result
        """
        try:
            print("⚠️ Force cleanup of all VRP paths...")
            
            # Get all groups
            all_groups = VrpFileStorage.get_all_groups()
            
            total_cleaned = 0
            for group in all_groups:
                deleted_count = VrpFileStorage.delete_group(group.group_id)
                total_cleaned += deleted_count
            
            result = {
                "success": True,
                "total_cleaned": total_cleaned,
                "groups_cleaned": len(all_groups),
                "cleanup_time": datetime.now().isoformat(),
                "warning": "This was a force cleanup - all VRP paths have been removed"
            }
            
            print(f"🧹 Force cleanup completed: deleted {total_cleaned} paths from {len(all_groups)} groups")
            return result
            
        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "cleanup_time": datetime.now().isoformat()
            }


