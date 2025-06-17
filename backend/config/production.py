"""
Production Environment Settings
Configures the system for live production deployment.
Optimizes performance and enhances security for real-world usage.
"""

from .settings import Settings

class ProductionSettings(Settings):
    """
    Production Mode Configuration
    
    Features:
    - Enhanced Security: Strict access controls
    - Performance Optimization: Multi-worker support
    - Resource Management: Controlled debugging
    """
    # Security Features
    DEBUG: bool = False
    RELOAD: bool = False
    
    # Performance Settings
    WORKERS: int = 4
    
    # Access Control
    CORS_ORIGINS: list = [
        "https://logisim.example.com",  # Main service domain
        # Additional authorized domains
    ]
    
    # Resource Management
    ENABLE_DEBUG_ENDPOINTS: bool = False
    
    class Config:
        env_prefix = "PROD_"  # Production environment variables


# Use production configuration
settings = ProductionSettings() 