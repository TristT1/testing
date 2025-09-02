"""Implements automatic cleanup with time limit (24 hours) and quantity limit (20 routes)"""

import json
import os
from datetime import datetime, timedelta
from typing import Dict, List, Tuple
try:
    from .tsp_file_storage import TspFileStorage
except ImportError:
    # Import for standalone execution
    from tsp_file_storage import TspFileStorage


class TspCleanupManager:
    """
    TSP Route Cleanup Manager
    Responsible for maintaining time and quantity limits for routes
    """
    
    # Configuration parameters
    MAX_ROUTES_PER_TYPE = 20  # Maximum 20 routes per type
    TIME_LIMIT_HOURS = 24     # Only keep routes within 24 hours
    
    @classmethod
    def cleanup_expired_routes(cls):
        """Clean up expired and excess routes"""
        print("🧹 Starting TSP route cleanup...")
        
        # Clean up automatic routes
        auto_removed = cls._cleanup_routes_by_type("auto")
        
        # Clean up custom routes  
        custom_removed = cls._cleanup_routes_by_type("custom")
        
        # Update group index
        cls._cleanup_group_index()
        
        total_removed = auto_removed + custom_removed
        print(f"✅ Cleanup completed: deleted {total_removed} expired/excess routes")
        
        return {
            "auto_removed": auto_removed,
            "custom_removed": custom_removed,
            "total_removed": total_removed
        }
    
    @classmethod
    def _cleanup_routes_by_type(cls, path_type: str) -> int:
        """Clean up routes by type"""
        if path_type == "auto":
            filename = TspFileStorage.AUTO_PERMANENT_FILE
        else:
            filename = TspFileStorage.CUSTOM_PERMANENT_FILE
            
        data = TspFileStorage._load_json_file(filename)
        
        if "paths" not in data:
            return 0
            
        original_count = len(data["paths"])
        
        # 1. Filter by time (keep within 24 hours)
        time_filtered_paths = cls._filter_by_time(data["paths"])
        
        # 2. Filter by count (keep latest 20)
        final_paths = cls._filter_by_count(time_filtered_paths)
        
        # Update data
        data["paths"] = final_paths
        data["last_updated"] = datetime.now().isoformat()
        data["cleanup_info"] = {
            "last_cleanup": datetime.now().isoformat(),
            "original_count": original_count,
            "after_cleanup": len(final_paths),
            "removed_count": original_count - len(final_paths)
        }
        
        # Save cleaned data
        TspFileStorage._save_json_file(filename, data)
        
        removed_count = original_count - len(final_paths)
        if removed_count > 0:
            print(f"📋 {path_type} routes: deleted {removed_count} , kept {len(final_paths)} [Text]")
            
        return removed_count
    
    @classmethod
    def _filter_by_time(cls, paths: Dict) -> Dict:
        """Filter by time, only keep routes within 24 hours"""
        cutoff_time = datetime.now() - timedelta(hours=cls.TIME_LIMIT_HOURS)
        filtered_paths = {}
        
        for path_id, path_data in paths.items():
            try:
                # Parse creation time
                created_at_str = path_data.get("created_at", "")
                
                # Handle different time formats
                if "T" in created_at_str:
                    # ISO format: 2025-08-26T19:30:33.330612
                    created_at = datetime.fromisoformat(created_at_str.replace("T", " ").split(".")[0])
                else:
                    # Normal format: 2025-08-26 19:30:33.330612
                    created_at = datetime.fromisoformat(created_at_str.split(".")[0])
                
                # Check if within 24 hours
                if created_at >= cutoff_time:
                    filtered_paths[path_id] = path_data
                else:
                    print(f"⏰ Delete expired route: {path_id} (created at {created_at_str})")
                    
            except (ValueError, TypeError) as e:
                # If time parsing fails, conservatively keep this route
                print(f"⚠️ Time parsing failed, keeping route: {path_id} - {e}")
                filtered_paths[path_id] = path_data
                
        return filtered_paths
    
    @classmethod
    def _filter_by_count(cls, paths: Dict) -> Dict:
        """Filter by count, only keep latest 20 routes"""
        if len(paths) <= cls.MAX_ROUTES_PER_TYPE:
            return paths
            
        # Sort by creation time, keep latest 20
        sorted_paths = sorted(
            paths.items(),
            key=lambda x: cls._parse_datetime(x[1].get("created_at", "")),
            reverse=True  # Latest first
        )
        
        # Keep first 20
        kept_paths = dict(sorted_paths[:cls.MAX_ROUTES_PER_TYPE])
        
        # Report deleted routes
        removed_paths = sorted_paths[cls.MAX_ROUTES_PER_TYPE:]
        for path_id, path_data in removed_paths:
            created_at = path_data.get("created_at", "Unknown")
            print(f"📊 Delete excess route: {path_id} (created at {created_at})")
            
        return kept_paths
    
    @classmethod
    def _parse_datetime(cls, datetime_str: str) -> datetime:
        """Parse datetime string"""
        try:
            if "T" in datetime_str:
                return datetime.fromisoformat(datetime_str.replace("T", " ").split(".")[0])
            else:
                return datetime.fromisoformat(datetime_str.split(".")[0])
        except (ValueError, TypeError):
            # Return early time on parse failure, so it will be deleted first
            return datetime(1970, 1, 1)
    
    @classmethod
    def _cleanup_group_index(cls):
        """Clean up group index, delete non-existent route references"""
        index_data = TspFileStorage._load_json_file(TspFileStorage.GROUP_INDEX_FILE)
        
        if "groups" not in index_data:
            return
            
        # Get currently existing route IDs
        auto_data = TspFileStorage._load_json_file(TspFileStorage.AUTO_PERMANENT_FILE)
        custom_data = TspFileStorage._load_json_file(TspFileStorage.CUSTOM_PERMANENT_FILE)
        
        existing_auto_ids = set(auto_data.get("paths", {}).keys())
        existing_custom_ids = set(custom_data.get("paths", {}).keys())
        
        # Clean up group index
        groups_to_remove = []
        
        for group_id, group_data in index_data["groups"].items():
            path_ids = group_data.get("path_ids", [])
            path_type = group_data.get("path_type", "")
            
            if path_type == "auto":
                valid_ids = [pid for pid in path_ids if pid in existing_auto_ids]
            else:
                valid_ids = [pid for pid in path_ids if pid in existing_custom_ids]
                
            if not valid_ids:
                # If no valid routes in group, mark for deletion
                groups_to_remove.append(group_id)
            elif len(valid_ids) != len(path_ids):
                # If some routes were deleted, update group data
                group_data["path_ids"] = valid_ids
                
        # Delete empty groups
        for group_id in groups_to_remove:
            del index_data["groups"][group_id]
            print(f"🗂️ Delete empty groups: {group_id}")
            
        # Save updated index
        if groups_to_remove:
            index_data["last_updated"] = datetime.now().isoformat()
            TspFileStorage._save_json_file(TspFileStorage.GROUP_INDEX_FILE, index_data)
    
    @classmethod
    def get_cleanup_status(cls) -> Dict:
        """Get current cleanup status and statistics"""
        auto_data = TspFileStorage._load_json_file(TspFileStorage.AUTO_PERMANENT_FILE)
        custom_data = TspFileStorage._load_json_file(TspFileStorage.CUSTOM_PERMANENT_FILE)
        
        auto_count = len(auto_data.get("paths", {}))
        custom_count = len(custom_data.get("paths", {}))
        
        # Count routes within 24 hours
        cutoff_time = datetime.now() - timedelta(hours=cls.TIME_LIMIT_HOURS)
        
        auto_recent = cls._count_recent_routes(auto_data.get("paths", {}), cutoff_time)
        custom_recent = cls._count_recent_routes(custom_data.get("paths", {}), cutoff_time)
        
        return {
            "limits": {
                "max_routes_per_type": cls.MAX_ROUTES_PER_TYPE,
                "time_limit_hours": cls.TIME_LIMIT_HOURS
            },
            "current_status": {
                "auto_routes": {
                    "total": auto_count,
                    "recent_24h": auto_recent,
                    "limit_reached": auto_count >= cls.MAX_ROUTES_PER_TYPE
                },
                "custom_routes": {
                    "total": custom_count, 
                    "recent_24h": custom_recent,
                    "limit_reached": custom_count >= cls.MAX_ROUTES_PER_TYPE
                }
            },
            "last_cleanup": {
                "auto": auto_data.get("cleanup_info", {}).get("last_cleanup"),
                "custom": custom_data.get("cleanup_info", {}).get("last_cleanup")
            }
        }
    
    @classmethod
    def _count_recent_routes(cls, paths: Dict, cutoff_time: datetime) -> int:
        """Count routes after specified time"""
        count = 0
        for path_data in paths.values():
            try:
                created_at = cls._parse_datetime(path_data.get("created_at", ""))
                if created_at >= cutoff_time:
                    count += 1
            except:
                pass
        return count
    
    @classmethod
    def should_cleanup(cls) -> bool:
        """Check if cleanup is needed"""
        status = cls.get_cleanup_status()
        
        # Need cleanup if any type exceeds limit
        auto_over_limit = status["current_status"]["auto_routes"]["total"] > cls.MAX_ROUTES_PER_TYPE
        custom_over_limit = status["current_status"]["custom_routes"]["total"] > cls.MAX_ROUTES_PER_TYPE
        
        return auto_over_limit or custom_over_limit


# Function for manual testing
def test_cleanup():
    """Test cleanup functionality"""
    print("🧪 Testing TSP route cleanup functionality...")
    
    manager = TspCleanupManager()
    
    # Show pre-cleanup status
    print("\n📊 Pre-cleanup status:")
    status = manager.get_cleanup_status()
    print(f"Automatic routes: {status['current_status']['auto_routes']['total']} [Text]")
    print(f"Custom routes: {status['current_status']['custom_routes']['total']} [Text]")
    
    # Execute cleanup
    print("\n🧹 Execute cleanup...")
    result = manager.cleanup_expired_routes()
    
    # Show post-cleanup status
    print("\n📊 Post-cleanup status:")
    status = manager.get_cleanup_status()
    print(f"Automatic routes: {status['current_status']['auto_routes']['total']} [Text]")
    print(f"Custom routes: {status['current_status']['custom_routes']['total']} [Text]")
    
    return result


if __name__ == "__main__":
    test_cleanup()
