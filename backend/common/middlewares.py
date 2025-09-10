# Middleware setup

from fastapi import FastAPI
from .error_handling import error_handler_middleware
from .logging import logging_middleware

def add_middlewares(app: FastAPI):
    """Add error handling and logging middleware"""
    # Enable error management
    app.middleware("http")(error_handler_middleware)
    
    # Enable performance monitoring
    app.middleware("http")(logging_middleware) 