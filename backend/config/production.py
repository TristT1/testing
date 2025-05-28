"""
Production Environment Configuration Module
This module defines the production environment settings,
extending the base Settings class with production-specific configurations.
"""

from .settings import Settings

class ProductionSettings(Settings):
    """
    Production environment configuration class.
    Extends base Settings with production-specific settings.
    """
    # Production mode settings
    DEBUG: bool = False
    RELOAD: bool = False
    
    # Thread and process settings
    WORKERS: int = 4
    
    # Production CORS settings
    CORS_ORIGINS: list = [
        "https://logisim.example.com",  # Production domain
        # Add other allowed frontend domains
    ]
    
    # Disable debug endpoints
    ENABLE_DEBUG_ENDPOINTS: bool = False
    
    class Config:
        env_prefix = "PROD_"  # Environment variable prefix


# Export production environment configuration
settings = ProductionSettings() 