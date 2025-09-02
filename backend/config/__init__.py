"""
System Configuration Service
Manages system settings and environment-specific configurations.
Automatically adapts system behavior based on the deployment environment.
"""

import os
from .settings import Settings

# Select environment
ENVIRONMENT = os.getenv("ENVIRONMENT", "development").lower()

# Load appropriate configuration
if ENVIRONMENT == "production":
    from .production import ProductionSettings
    settings = ProductionSettings()
elif ENVIRONMENT == "development":
    from .development import DevelopmentSettings
    settings = DevelopmentSettings()
else:
    # Use default configuration
    settings = Settings() 