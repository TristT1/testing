"""
Session Storage Module
Provides session-level storage functionality for TSP and VRP path data.
This module handles the persistence of path data during user sessions.
"""

import json
import os
from typing import Dict, List, Optional, Any
from datetime import datetime
import shutil

class TspSessionStorage:
    """
    TSP Module Session-level Path Storage
    Manages the storage of TSP path data during user sessions.
    """
    
    SESSION_FILE = "../data/tsp_session.json"
    
    @classmethod
    def _ensure_dir(cls):
        """Ensure the storage directory exists"""
        os.makedirs(os.path.dirname(cls.SESSION_FILE), exist_ok=True)
    
    @classmethod
    def init_session(cls):
        """Initialize session file, clear if exists"""
        cls._ensure_dir()
        # Create empty session file
        cls.save_session_data({
            "auto": None,
            "custom": None,
            "created_at": datetime.now().isoformat()
        })
    
    @classmethod
    def save_session_data(cls, data: Dict[str, Any]):
        """Save session data to file"""
        cls._ensure_dir()
        
        with open(cls.SESSION_FILE, "w") as f:
            json.dump(data, f, indent=2)
    
    @classmethod
    def get_session_data(cls):
        """Get session data"""
        try:
            with open(cls.SESSION_FILE, "r") as f:
                return json.load(f)
        except (FileNotFoundError, json.JSONDecodeError):
            # If file doesn't exist or format is invalid, initialize session
            cls.init_session()
            return {
                "auto": None,
                "custom": None,
                "created_at": datetime.now().isoformat()
            }
    
    @classmethod
    def save_auto_path(cls, path_data: Dict[str, Any]):
        """Save automatic path data"""
        session_data = cls.get_session_data()
        session_data["auto"] = {
            "path": path_data["path"],
            "distance": path_data["distance"],
            "updated_at": datetime.now().isoformat()
        }
        cls.save_session_data(session_data)
    
    @classmethod
    def save_custom_path(cls, path_data: Dict[str, Any]):
        """Save custom path data"""
        session_data = cls.get_session_data()
        session_data["custom"] = {
            "path": path_data["path"],
            "distance": path_data["distance"],
            "updated_at": datetime.now().isoformat()
        }
        cls.save_session_data(session_data)
    
    @classmethod
    def get_auto_path(cls):
        """Get automatic path data"""
        session_data = cls.get_session_data()
        return session_data.get("auto")
    
    @classmethod
    def get_custom_path(cls):
        """Get custom path data"""
        session_data = cls.get_session_data()
        return session_data.get("custom")
    
    @classmethod
    def clear_session(cls):
        """Clear session data"""
        cls.init_session()
    
    @classmethod
    def clear_auto_path(cls):
        """Clear automatic path data"""
        session_data = cls.get_session_data()
        session_data["auto"] = None
        cls.save_session_data(session_data)
    
    @classmethod
    def clear_custom_path(cls):
        """Clear custom path data"""
        session_data = cls.get_session_data()
        session_data["custom"] = None
        cls.save_session_data(session_data)


class VrpSessionStorage:
    """
    VRP Module Session-level Path Storage
    Manages the storage of VRP path data during user sessions.
    """
    
    SESSION_FILE = "../data/vrp_session.json"
    
    @classmethod
    def _ensure_dir(cls):
        """Ensure the storage directory exists"""
        os.makedirs(os.path.dirname(cls.SESSION_FILE), exist_ok=True)
    
    @classmethod
    def init_session(cls):
        """Initialize session file, clear if exists"""
        cls._ensure_dir()
        # Create empty session file
        cls.save_session_data({
            "auto": None,
            "custom": None,
            "created_at": datetime.now().isoformat()
        })
    
    @classmethod
    def save_session_data(cls, data: Dict[str, Any]):
        """Save session data to file"""
        cls._ensure_dir()
        
        with open(cls.SESSION_FILE, "w") as f:
            json.dump(data, f, indent=2)
    
    @classmethod
    def get_session_data(cls):
        """Get session data"""
        try:
            with open(cls.SESSION_FILE, "r") as f:
                return json.load(f)
        except (FileNotFoundError, json.JSONDecodeError):
            # If file doesn't exist or format is invalid, initialize session
            cls.init_session()
            return {
                "auto": None,
                "custom": None,
                "created_at": datetime.now().isoformat()
            }
    
    @classmethod
    def save_auto_path(cls, path_data: Dict[str, Any]):
        """Save automatic path data"""
        session_data = cls.get_session_data()
        session_data["auto"] = {
            "path": path_data["path"],
            "distance": path_data["distance"],
            "updated_at": datetime.now().isoformat()
        }
        cls.save_session_data(session_data)
    
    @classmethod
    def save_custom_path(cls, path_data: Dict[str, Any]):
        """Save custom path data"""
        session_data = cls.get_session_data()
        
        # Create custom path data object
        custom_path_data = {
            "path": path_data["path"],
            "distance": path_data["distance"],
            "updated_at": datetime.now().isoformat()
        }
        
        # If vehiclePaths metadata is provided, add to path data
        if "vehiclePaths" in path_data:
            custom_path_data["vehiclePaths"] = path_data["vehiclePaths"]
        
        # If customVehicleCount metadata is provided, add to path data
        if "customVehicleCount" in path_data:
            custom_path_data["customVehicleCount"] = path_data["customVehicleCount"]
        # 如果没有提供customVehicleCount但有vehiclePaths，则从vehiclePaths长度计算
        elif "vehiclePaths" in path_data and isinstance(path_data["vehiclePaths"], list):
            custom_path_data["customVehicleCount"] = len(path_data["vehiclePaths"])
        
        session_data["custom"] = custom_path_data
        cls.save_session_data(session_data)
    
    @classmethod
    def get_auto_path(cls):
        """Get automatic path data"""
        session_data = cls.get_session_data()
        return session_data.get("auto")
    
    @classmethod
    def get_custom_path(cls):
        """Get custom path data"""
        session_data = cls.get_session_data()
        return session_data.get("custom")
    
    @classmethod
    def clear_session(cls):
        """Clear session data"""
        cls.init_session()
    
    @classmethod
    def clear_auto_path(cls):
        """Clear automatic path data"""
        session_data = cls.get_session_data()
        session_data["auto"] = None
        cls.save_session_data(session_data)
    
    @classmethod
    def clear_custom_path(cls):
        """Clear custom path data"""
        session_data = cls.get_session_data()
        session_data["custom"] = None
        cls.save_session_data(session_data) 