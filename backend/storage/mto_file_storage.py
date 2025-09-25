"""
MTO Dedicated File Storage Service

Permanent storage architecture:
- 2 permanent storage files (auto + custom)
- 1 group index file
- Auto cleanup (24 hours + 20 routes limit)
Note: Session storage has been removed - MTO uses pure memory state
"""

import json
import os
import uuid
from typing import Dict, List, Optional, Any
from datetime import datetime
from .models import MtoPermanentPathRecord, MtoGroupIndexRecord

class MtoFileStorage:
    """
    MTO Dedicated File Storage Manager
    """
    STORAGE_DIR = "../data"
    
    # Permanent storage files (complete data)
    AUTO_PERMANENT_FILE = "mto_auto_permanent.json"
    CUSTOM_PERMANENT_FILE = "mto_custom_permanent.json"
    
    # Group index file
    GROUP_INDEX_FILE = "mto_groups_index.json"
    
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
    def _save_json_file(cls, filename: str, data: Dict) -> bool:
        """Save data to JSON file"""
        try:
            cls._ensure_dir()
            file_path = cls._get_file_path(filename)
            with open(file_path, "w", encoding="utf-8") as f:
                json.dump(data, f, ensure_ascii=False, indent=2, default=str)
            return True
        except Exception as e:
            print(f"Error saving {filename}: {e}")
            return False
    
    # ============= Path ID and Group ID Generation =============
    @classmethod
    def generate_path_id(cls) -> str:
        """Generate unique path ID"""
        return f"mto_path_{uuid.uuid4().hex[:12]}_{int(datetime.now().timestamp())}"
    
    @classmethod
    def generate_group_id(cls) -> str:
        """Generate unique group ID"""
        return f"mto_group_{uuid.uuid4().hex[:8]}_{int(datetime.now().timestamp())}"
    
    # ============= Permanent Storage Operations =============
    @classmethod
    def save_auto_permanent_path(cls, path_record: MtoPermanentPathRecord) -> bool:
        """Save automatic path to permanent storage"""
        try:
            # Load existing data
            data = cls._load_json_file(cls.AUTO_PERMANENT_FILE)
            
            # Convert record to dict
            record_dict = path_record.model_dump()
            
            # Save path record
            data[path_record.id] = record_dict
            
            # Save to file
            success = cls._save_json_file(cls.AUTO_PERMANENT_FILE, data)
            
            if success:
                # Update group index
                cls._update_group_index(path_record.group_id, "auto", path_record.id)
                print(f"✅ MTO auto path saved: {path_record.id}")
            
            return success
            
        except Exception as e:
            print(f"❌ Error saving MTO auto path: {e}")
            return False
    
    @classmethod
    def save_custom_permanent_path(cls, path_record: MtoPermanentPathRecord) -> bool:
        """Save custom path to permanent storage"""
        try:
            # Load existing data
            data = cls._load_json_file(cls.CUSTOM_PERMANENT_FILE)
            
            # Convert record to dict
            record_dict = path_record.model_dump()
            
            # Save path record
            data[path_record.id] = record_dict
            
            # Save to file
            success = cls._save_json_file(cls.CUSTOM_PERMANENT_FILE, data)
            
            if success:
                # Update group index
                cls._update_group_index(path_record.group_id, "custom", path_record.id)
                print(f"✅ MTO custom path saved: {path_record.id}")
            
            return success
            
        except Exception as e:
            print(f"❌ Error saving MTO custom path: {e}")
            return False
    
    @classmethod
    def get_permanent_paths(cls, path_type: str = "all") -> Dict[str, Any]:
        """Get permanent paths by type"""
        try:
            result = {}
            
            if path_type in ["auto", "all"]:
                auto_data = cls._load_json_file(cls.AUTO_PERMANENT_FILE)
                result["auto"] = auto_data
            
            if path_type in ["custom", "all"]:
                custom_data = cls._load_json_file(cls.CUSTOM_PERMANENT_FILE)
                result["custom"] = custom_data
            
            return result
            
        except Exception as e:
            print(f"❌ Error loading MTO permanent paths: {e}")
            return {}
    
    @classmethod
    def delete_permanent_path(cls, path_id: str, path_type: str) -> bool:
        """Delete permanent path by ID and type"""
        try:
            filename = cls.AUTO_PERMANENT_FILE if path_type == "auto" else cls.CUSTOM_PERMANENT_FILE
            
            # Load data
            data = cls._load_json_file(filename)
            
            if path_id in data:
                # Get group_id before deletion
                group_id = data[path_id].get("group_id")
                
                # Delete path
                del data[path_id]
                
                # Save updated data
                success = cls._save_json_file(filename, data)
                
                if success and group_id:
                    # Update group index
                    cls._remove_from_group_index(group_id, path_type, path_id)
                    print(f"✅ MTO path deleted: {path_id}")
                
                return success
            else:
                print(f"⚠️ MTO path not found: {path_id}")
                return False
                
        except Exception as e:
            print(f"❌ Error deleting MTO path: {e}")
            return False
    
    @classmethod
    def clear_all_permanent_paths(cls, path_type: str = "all") -> bool:
        """Clear all permanent paths"""
        try:
            success = True
            
            if path_type in ["auto", "all"]:
                success &= cls._save_json_file(cls.AUTO_PERMANENT_FILE, {})
                print("✅ MTO auto paths cleared")
            
            if path_type in ["custom", "all"]:
                success &= cls._save_json_file(cls.CUSTOM_PERMANENT_FILE, {})
                print("✅ MTO custom paths cleared")
            
            if success:
                # Clear group index
                cls._save_json_file(cls.GROUP_INDEX_FILE, {})
                print("✅ MTO group index cleared")
            
            return success
            
        except Exception as e:
            print(f"❌ Error clearing MTO paths: {e}")
            return False
    
    # ============= Group Index Management =============
    @classmethod
    def _update_group_index(cls, group_id: str, path_type: str, path_id: str) -> bool:
        """Update group index"""
        try:
            # Load group index
            index_data = cls._load_json_file(cls.GROUP_INDEX_FILE)
            
            # Create group key
            group_key = f"{group_id}_{path_type}"
            
            if group_key not in index_data:
                # Create new group record
                group_record = MtoGroupIndexRecord(
                    group_id=group_id,
                    path_type=path_type,
                    path_ids=[path_id]
                )
                index_data[group_key] = group_record.model_dump()
            else:
                # Update existing group
                group_data = index_data[group_key]
                if path_id not in group_data["path_ids"]:
                    group_data["path_ids"].append(path_id)
                group_data["last_updated"] = datetime.now().isoformat()
            
            # Save updated index
            return cls._save_json_file(cls.GROUP_INDEX_FILE, index_data)
            
        except Exception as e:
            print(f"❌ Error updating MTO group index: {e}")
            return False
    
    @classmethod
    def _remove_from_group_index(cls, group_id: str, path_type: str, path_id: str) -> bool:
        """Remove path from group index"""
        try:
            # Load group index
            index_data = cls._load_json_file(cls.GROUP_INDEX_FILE)
            
            # Create group key
            group_key = f"{group_id}_{path_type}"
            
            if group_key in index_data:
                group_data = index_data[group_key]
                if path_id in group_data["path_ids"]:
                    group_data["path_ids"].remove(path_id)
                    group_data["last_updated"] = datetime.now().isoformat()
                    
                    # If no paths left, remove group
                    if not group_data["path_ids"]:
                        del index_data[group_key]
                    
                    # Save updated index
                    return cls._save_json_file(cls.GROUP_INDEX_FILE, index_data)
            
            return True
            
        except Exception as e:
            print(f"❌ Error removing from MTO group index: {e}")
            return False
    
    @classmethod
    def get_group_index(cls) -> Dict[str, Any]:
        """Get complete group index"""
        return cls._load_json_file(cls.GROUP_INDEX_FILE)
    
    # ============= Statistics and Maintenance =============
    @classmethod
    def get_storage_stats(cls) -> Dict[str, Any]:
        """Get storage statistics"""
        try:
            auto_data = cls._load_json_file(cls.AUTO_PERMANENT_FILE)
            custom_data = cls._load_json_file(cls.CUSTOM_PERMANENT_FILE)
            group_data = cls._load_json_file(cls.GROUP_INDEX_FILE)
            
            return {
                "auto_paths_count": len(auto_data),
                "custom_paths_count": len(custom_data),
                "total_paths_count": len(auto_data) + len(custom_data),
                "groups_count": len(group_data),
                "storage_files": {
                    "auto_permanent": cls.AUTO_PERMANENT_FILE,
                    "custom_permanent": cls.CUSTOM_PERMANENT_FILE,
                    "group_index": cls.GROUP_INDEX_FILE
                },
                "last_updated": datetime.now().isoformat()
            }
            
        except Exception as e:
            print(f"❌ Error getting MTO storage stats: {e}")
            return {}

