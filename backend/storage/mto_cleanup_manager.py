# MTO cleanup manager - keeps storage from getting too messy

from datetime import datetime, timedelta
from typing import Dict, List, Any
from .mto_file_storage import MtoFileStorage

class MtoCleanupManager:
    """MTO Path Cleanup Manager"""
    
    # Cleanup configuration
    MAX_ROUTES_PER_TYPE = 20  # Maximum paths per type
    EXPIRY_HOURS = 24        # Path expiry time (hours)
    
    @classmethod
    def cleanup_expired_routes(cls) -> Dict[str, Any]:
        """
        Clean up expired paths
        """
        try:
            print("🧹 Starting MTO path auto cleanup...")
            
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
            
            print(f"✅ MTO cleanup completed: cleaned {total_cleaned} paths (auto: {auto_cleaned}, custom: {custom_cleaned})")
            return result
            
        except Exception as e:
            error_result = {
                "success": False,
                "error": str(e),
                "cleanup_time": datetime.now().isoformat()
            }
            print(f"❌ MTO cleanup failed: {e}")
            return error_result
    
    @classmethod
    def _cleanup_paths_by_type(cls, path_type: str) -> int:
        """
        Clean up paths by type (auto/custom)
        Returns number of paths cleaned
        """
        try:
            # Get all paths of this type
            all_paths = MtoFileStorage.get_permanent_paths(path_type)
            
            if path_type not in all_paths or not all_paths[path_type]:
                return 0
            
            paths_data = all_paths[path_type]
            
            # Convert to list of (path_id, created_at) for sorting
            paths_with_time = []
            current_time = datetime.now()
            
            for path_id, path_data in paths_data.items():
                try:
                    # Parse creation time
                    created_at_str = path_data.get("created_at", "")
                    if isinstance(created_at_str, str):
                        created_at = datetime.fromisoformat(created_at_str.replace("Z", "+00:00"))
                    else:
                        created_at = current_time  # Fallback for invalid dates
                    
                    paths_with_time.append((path_id, created_at, path_data))
                except Exception as e:
                    print(f"⚠️ Error parsing time for MTO path {path_id}: {e}")
                    # Use current time as fallback
                    paths_with_time.append((path_id, current_time, path_data))
            
            # Sort by creation time (oldest first)
            paths_with_time.sort(key=lambda x: x[1])
            
            cleaned_count = 0
            
            # Rule 1: Remove expired paths (older than EXPIRY_HOURS)
            expiry_threshold = current_time - timedelta(hours=cls.EXPIRY_HOURS)
            
            for path_id, created_at, path_data in paths_with_time[:]:
                if created_at < expiry_threshold:
                    # Delete expired path
                    if MtoFileStorage.delete_permanent_path(path_id, path_type):
                        cleaned_count += 1
                        paths_with_time.remove((path_id, created_at, path_data))
                        print(f"🗑️ Deleted expired MTO {path_type} path: {path_id} (age: {current_time - created_at})")
            
            # Rule 2: Keep only MAX_ROUTES_PER_TYPE most recent paths
            if len(paths_with_time) > cls.MAX_ROUTES_PER_TYPE:
                # Calculate how many to remove
                excess_count = len(paths_with_time) - cls.MAX_ROUTES_PER_TYPE
                
                # Remove oldest excess paths
                for i in range(excess_count):
                    path_id, created_at, path_data = paths_with_time[i]
                    if MtoFileStorage.delete_permanent_path(path_id, path_type):
                        cleaned_count += 1
                        print(f"🗑️ Deleted excess MTO {path_type} path: {path_id} (kept {cls.MAX_ROUTES_PER_TYPE} most recent)")
            
            return cleaned_count
            
        except Exception as e:
            print(f"❌ Error cleaning MTO {path_type} paths: {e}")
            return 0
    
    @classmethod
    def get_cleanup_stats(cls) -> Dict[str, Any]:
        """
        Get cleanup statistics and status
        """
        try:
            # Get storage stats
            storage_stats = MtoFileStorage.get_storage_stats()
            
            # Calculate cleanup status
            auto_count = storage_stats.get("auto_paths_count", 0)
            custom_count = storage_stats.get("custom_paths_count", 0)
            
            # Check if cleanup is needed
            auto_needs_cleanup = auto_count > cls.MAX_ROUTES_PER_TYPE
            custom_needs_cleanup = custom_count > cls.MAX_ROUTES_PER_TYPE
            
            # Get oldest path times
            current_time = datetime.now()
            oldest_auto_age = cls._get_oldest_path_age("auto", current_time)
            oldest_custom_age = cls._get_oldest_path_age("custom", current_time)
            
            return {
                "cleanup_config": {
                    "max_routes_per_type": cls.MAX_ROUTES_PER_TYPE,
                    "expiry_hours": cls.EXPIRY_HOURS
                },
                "current_status": {
                    "auto_paths_count": auto_count,
                    "custom_paths_count": custom_count,
                    "auto_needs_cleanup": auto_needs_cleanup,
                    "custom_needs_cleanup": custom_needs_cleanup,
                    "oldest_auto_age_hours": oldest_auto_age,
                    "oldest_custom_age_hours": oldest_custom_age
                },
                "recommendations": {
                    "should_cleanup_auto": auto_needs_cleanup or (oldest_auto_age and oldest_auto_age > cls.EXPIRY_HOURS),
                    "should_cleanup_custom": custom_needs_cleanup or (oldest_custom_age and oldest_custom_age > cls.EXPIRY_HOURS),
                    "total_cleanup_needed": auto_needs_cleanup or custom_needs_cleanup
                },
                "last_checked": current_time.isoformat()
            }
            
        except Exception as e:
            return {
                "error": str(e),
                "last_checked": datetime.now().isoformat()
            }
    
    @classmethod
    def _get_oldest_path_age(cls, path_type: str, current_time: datetime) -> Optional[float]:
        """Get age of oldest path in hours"""
        try:
            all_paths = MtoFileStorage.get_permanent_paths(path_type)
            
            if path_type not in all_paths or not all_paths[path_type]:
                return None
            
            paths_data = all_paths[path_type]
            oldest_time = None
            
            for path_id, path_data in paths_data.items():
                try:
                    created_at_str = path_data.get("created_at", "")
                    if isinstance(created_at_str, str):
                        created_at = datetime.fromisoformat(created_at_str.replace("Z", "+00:00"))
                        if oldest_time is None or created_at < oldest_time:
                            oldest_time = created_at
                except Exception:
                    continue
            
            if oldest_time:
                age_delta = current_time - oldest_time
                return age_delta.total_seconds() / 3600  # Convert to hours
            
            return None
            
        except Exception as e:
            print(f"❌ Error getting oldest MTO path age: {e}")
            return None
    
    @classmethod
    def force_cleanup_all(cls) -> Dict[str, Any]:
        """
        Force cleanup of all paths (emergency cleanup)
        """
        try:
            print("🚨 Starting MTO emergency cleanup...")
            
            # Clear all paths
            success = MtoFileStorage.clear_all_permanent_paths("all")
            
            result = {
                "success": success,
                "cleanup_type": "emergency_full_cleanup",
                "cleanup_time": datetime.now().isoformat(),
                "message": "All MTO paths have been cleared"
            }
            
            if success:
                print("✅ MTO emergency cleanup completed - all paths cleared")
            else:
                print("❌ MTO emergency cleanup failed")
            
            return result
            
        except Exception as e:
            error_result = {
                "success": False,
                "error": str(e),
                "cleanup_type": "emergency_full_cleanup",
                "cleanup_time": datetime.now().isoformat()
            }
            print(f"❌ MTO emergency cleanup failed: {e}")
            return error_result

