"""
VRP Dedicated File Storage Service

Permanent storage architecture:
- 2 permanent storage files (auto + custom)
- 1 group index file
- Auto cleanup (24 hours + 20 routes limit)
Note: Session storage has been removed - VRP uses pure memory state
"""

import json
import os
import uuid
from typing import Dict, List, Optional, Any
from datetime import datetime
from .models import VrpPermanentPathRecord, VrpGroupIndexRecord

class VrpFileStorage:
    """
    VRP Dedicated File Storage Manager
    """
    STORAGE_DIR = "../data"
    
    # Permanent storage files (complete data)
    AUTO_PERMANENT_FILE = "vrp_auto_permanent.json"
    CUSTOM_PERMANENT_FILE = "vrp_custom_permanent.json"
    
    # Group index file
    GROUP_INDEX_FILE = "vrp_groups_index.json"
    
    @classmethod
    def _ensure_dir(cls):
        """Ensure storage directory exists"""
        os.makedirs(cls.STORAGE_DIR, exist_ok=True)
    
    @classmethod
    def _get_file_path(cls, filename: str) -> str:
        """Get complete file path"""
        return os.path.join(cls.STORAGE_DIR, filename)
    
    @classmethod
    def _load_json_file(cls, filename: str) -> Dict:
        """Load JSON file, return empty dict if file does not exist"""
        file_path = cls._get_file_path(filename)
        try:
            with open(file_path, "r", encoding="utf-8") as f:
                return json.load(f)
        except (FileNotFoundError, json.JSONDecodeError):
            return {}
    
    @classmethod
    def _save_json_file(cls, filename: str, data: Dict):
        """Save data to JSON file"""
        cls._ensure_dir()
        file_path = cls._get_file_path(filename)
        with open(file_path, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2, ensure_ascii=False, default=str)
    
    # Session storage has been removed - VRP uses pure memory state
    
    # ============= Permanent Storage Operations =============
    
    @classmethod
    def save_auto_permanent_path(cls, path_record: VrpPermanentPathRecord) -> bool:
        """Save automatic path to permanent storage"""
        try:
            # Check if cleanup is needed first
            cls._auto_cleanup_if_needed("auto")
            
            data = cls._load_json_file(cls.AUTO_PERMANENT_FILE)
            if "paths" not in data:
                data["paths"] = {}
            data["paths"][path_record.id] = path_record.dict()
            data["last_updated"] = datetime.now().isoformat()
            cls._save_json_file(cls.AUTO_PERMANENT_FILE, data)
            
            # Update group index at the same time
            cls._update_group_index(path_record.group_id, path_record.id, "auto")
            return True
        except Exception as e:
            print(f"Error saving auto permanent path: {e}")
            return False
    
    @classmethod
    def save_custom_permanent_path(cls, path_record: VrpPermanentPathRecord) -> bool:
        """Save custom path to permanent storage"""
        try:
            # Check if cleanup is needed first
            cls._auto_cleanup_if_needed("custom")
            
            data = cls._load_json_file(cls.CUSTOM_PERMANENT_FILE)
            if "paths" not in data:
                data["paths"] = {}
            data["paths"][path_record.id] = path_record.dict()
            data["last_updated"] = datetime.now().isoformat()
            cls._save_json_file(cls.CUSTOM_PERMANENT_FILE, data)
            
            # Update group index at the same time
            cls._update_group_index(path_record.group_id, path_record.id, "custom")
            return True
        except Exception as e:
            print(f"Error saving custom permanent path: {e}")
            return False
    
    @classmethod
    def get_auto_permanent_path(cls, path_id: str) -> Optional[VrpPermanentPathRecord]:
        """Get specified automatic path permanent data"""
        data = cls._load_json_file(cls.AUTO_PERMANENT_FILE)
        if path_id in data.get("paths", {}):
            return VrpPermanentPathRecord(**data["paths"][path_id])
        return None
    
    @classmethod
    def get_custom_permanent_path(cls, path_id: str) -> Optional[VrpPermanentPathRecord]:
        """Get specified custom path permanent data"""
        data = cls._load_json_file(cls.CUSTOM_PERMANENT_FILE)
        if path_id in data.get("paths", {}):
            return VrpPermanentPathRecord(**data["paths"][path_id])
        return None
    
    @classmethod
    def get_all_auto_permanent_paths(cls) -> List[VrpPermanentPathRecord]:
        """Get all automatic paths permanent data"""
        data = cls._load_json_file(cls.AUTO_PERMANENT_FILE)
        return [VrpPermanentPathRecord(**record) for record in data.get("paths", {}).values()]
    
    @classmethod
    def get_all_custom_permanent_paths(cls) -> List[VrpPermanentPathRecord]:
        """Get all custom paths permanent data"""
        data = cls._load_json_file(cls.CUSTOM_PERMANENT_FILE)
        return [VrpPermanentPathRecord(**record) for record in data.get("paths", {}).values()]
    
    # ============= Group Index Operations =============
    
    @classmethod
    def _update_group_index(cls, group_id: str, path_id: str, path_type: str):
        """Update group index"""
        try:
            data = cls._load_json_file(cls.GROUP_INDEX_FILE)
            if "groups" not in data:
                data["groups"] = {}
            
            # If group doesn't exist, create new group
            if group_id not in data["groups"]:
                data["groups"][group_id] = VrpGroupIndexRecord(
                    group_id=group_id,
                    path_type=path_type
                ).dict()
            
            # Add path ID to group
            if path_id not in data["groups"][group_id]["path_ids"]:
                data["groups"][group_id]["path_ids"].append(path_id)
                data["groups"][group_id]["last_updated"] = datetime.now().isoformat()
            
            data["last_updated"] = datetime.now().isoformat()
            cls._save_json_file(cls.GROUP_INDEX_FILE, data)
        except Exception as e:
            print(f"Error updating group index: {e}")
    
    @classmethod
    def get_group_paths(cls, group_id: str) -> List[str]:
        """Get all path IDs for specified group"""
        data = cls._load_json_file(cls.GROUP_INDEX_FILE)
        return data.get("groups", {}).get(group_id, {}).get("path_ids", [])
    
    @classmethod
    def get_all_groups(cls) -> List[VrpGroupIndexRecord]:
        """Get all group information"""
        data = cls._load_json_file(cls.GROUP_INDEX_FILE)
        return [VrpGroupIndexRecord(**group) for group in data.get("groups", {}).values()]
    
    @classmethod
    def delete_group(cls, group_id: str) -> int:
        """Delete specified group and all its paths, return number of deleted paths"""
        try:
            # Get group information
            data = cls._load_json_file(cls.GROUP_INDEX_FILE)
            if group_id not in data.get("groups", {}):
                return 0
            
            group_info = data["groups"][group_id]
            path_ids = group_info.get("path_ids", [])
            path_type = group_info.get("path_type", "auto")
            
            # Delete paths from permanent storage
            deleted_count = 0
            if path_type == "auto":
                auto_data = cls._load_json_file(cls.AUTO_PERMANENT_FILE)
                for path_id in path_ids:
                    if path_id in auto_data.get("paths", {}):
                        del auto_data["paths"][path_id]
                        deleted_count += 1
                if deleted_count > 0:
                    auto_data["last_updated"] = datetime.now().isoformat()
                    cls._save_json_file(cls.AUTO_PERMANENT_FILE, auto_data)
            else:
                custom_data = cls._load_json_file(cls.CUSTOM_PERMANENT_FILE)
                for path_id in path_ids:
                    if path_id in custom_data.get("paths", {}):
                        del custom_data["paths"][path_id]
                        deleted_count += 1
                if deleted_count > 0:
                    custom_data["last_updated"] = datetime.now().isoformat()
                    cls._save_json_file(cls.CUSTOM_PERMANENT_FILE, custom_data)
            
            # Delete group index
            del data["groups"][group_id]
            data["last_updated"] = datetime.now().isoformat()
            cls._save_json_file(cls.GROUP_INDEX_FILE, data)
            
            return deleted_count
        except Exception as e:
            print(f"Error deleting group: {e}")
            return 0
    
    # ============= Utility Methods =============
    
    @classmethod
    def generate_path_id(cls) -> str:
        """Generate unique path ID"""
        return f"path_{uuid.uuid4().hex[:16]}"
    
    @classmethod
    def generate_group_id(cls) -> str:
        """Generate unique group ID"""
        return f"vrp_{uuid.uuid4().hex[:16]}"
    
    @classmethod
    def get_storage_stats(cls) -> Dict[str, Any]:
        """Get storage statistics"""
        return {
            "auto_permanent_count": len(cls.get_all_auto_permanent_paths()),
            "custom_permanent_count": len(cls.get_all_custom_permanent_paths()),
            "groups_count": len(cls.get_all_groups()),
            "storage_files": {
                "auto_permanent": cls.AUTO_PERMANENT_FILE,
                "custom_permanent": cls.CUSTOM_PERMANENT_FILE,
                "group_index": cls.GROUP_INDEX_FILE
            }
        }
    
    # ============= Auto Cleanup Functions =============
    
    @classmethod
    def _auto_cleanup_if_needed(cls, path_type: str):
        """Execute auto cleanup as needed"""
        try:
            # Import cleanup manager (delayed import to avoid circular dependency)
            from .vrp_cleanup_manager import VrpCleanupManager
            
            # Check current route count
            if path_type == "auto":
                current_count = len(cls.get_all_auto_permanent_paths())
            else:
                current_count = len(cls.get_all_custom_permanent_paths())
            
            # If reaching or exceeding 19 routes, execute cleanup (leave space for new route)
            if current_count >= 19:
                print(f"🧹 {path_type} route count reached {current_count}, executing auto cleanup...")
                VrpCleanupManager.cleanup_expired_routes()
                
        except Exception as e:
            print(f"⚠️ Auto cleanup failed: {e}")
            # Cleanup failure does not affect normal save function
            pass
    
    @classmethod
    def manual_cleanup(cls) -> Dict[str, Any]:
        """Manually execute cleanup"""
        try:
            from .vrp_cleanup_manager import VrpCleanupManager
            return VrpCleanupManager.cleanup_expired_routes()
        except Exception as e:
            print(f"Manual cleanup failed: {e}")
            return {"error": str(e)}
    
    @classmethod
    def get_cleanup_status(cls) -> Dict[str, Any]:
        """Get cleanup status and limit information"""
        try:
            from .vrp_cleanup_manager import VrpCleanupManager
            return VrpCleanupManager.get_cleanup_status()
        except Exception as e:
            print(f"Failed to get cleanup status: {e}")
            return {"error": str(e)}


