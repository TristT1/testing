"""
Core System Settings
Defines the fundamental configuration options that control system behavior.
These settings ensure consistent and reliable service operation.
"""

from pydantic_settings import BaseSettings
from typing import List, Optional
import os


class Settings(BaseSettings):
    """
    System Configuration Options
    
    Core Settings:
    - Application Identity: Name and operational mode
    - Network Configuration: Host and port settings
    - Security Settings: Access control and protection
    
    Feature Settings:
    - Route Optimization: Default algorithms and parameters
    - Storage Management: Data retention and organization
    - External Services: Integration configurations
    """
    # Application Identity
    APP_NAME: str = "LogiSim API"
    DEBUG: bool = False
    API_PREFIX: str = "/api"
    RELOAD: bool = False
    
    # Network Configuration
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    
    # Security Settings
    CORS_ORIGINS: List[str] = ["*"]
    
    # Data Storage (Future Enhancement)
    DATABASE_URL: Optional[str] = None
    
    # Route Optimization Settings
    TSP_DEFAULT_ALGORITHM: str = "nearest_neighbor"
    TSP_AVERAGE_SPEED: float = 40.0  # km/h
    
    # VRP algorithm settings
    VRP_DEFAULT_ALGORITHM: str = "capacitated_savings"  # Use capacitated savings algorithm as default VRP algorithm
    VRP_AVERAGE_SPEED: float = 40.0  # km/h
    VRP_DEFAULT_CAPACITY: float = 100.0  # Default vehicle capacity
    VRP_DEFAULT_VEHICLES: int = 3  # Default number of vehicles
    
    # Storage Management
    STORAGE_DIRECTORY: str = "./storage"
    SESSION_EXPIRE_DAYS: int = 7
    
    # External Services
    MAPBOX_API_KEY: Optional[str] = None
    
    class Config:
        # Allow loading from environment variables
        env_file = ".env"
        env_file_encoding = "utf-8" 