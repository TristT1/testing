"""
Middleware Module
This module provides essential middleware components for the FastAPI application,
including global error handling and request logging functionality.

The module contains:
- error_handler_middleware: Global error handling middleware that catches unhandled exceptions
- logging_middleware: Request logging middleware that records request details and processing time
- add_middlewares: Function to register all middlewares with the FastAPI application
"""

from fastapi import Request, FastAPI
from fastapi.responses import JSONResponse
import time
import logging
from typing import Callable, Awaitable

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def error_handler_middleware(request: Request, call_next: Callable[[Request], Awaitable]):
    """
    Global error handling middleware that catches all unhandled exceptions
    and returns standardized error responses.

    Args:
        request (Request): The incoming request
        call_next (Callable): The next middleware or route handler

    Returns:
        Response: A standardized JSON error response with appropriate status code
    """
    try:
        return await call_next(request)
    except Exception as e:
        # Log the error
        logger.error(f"Unhandled exception: {str(e)}", exc_info=True)
        
        # Determine error type and return appropriate status code
        status_code = 500
        error_type = "Internal Server Error"
        
        if isinstance(e, ValueError):
            status_code = 400
            error_type = "Bad Request"
        
        # Return standardized error response
        return JSONResponse(
            status_code=status_code,
            content={
                "success": False,
                "error": error_type,
                "details": str(e)
            }
        )

async def logging_middleware(request: Request, call_next: Callable[[Request], Awaitable]):
    """
    Request logging middleware that records request details and processing time.

    Args:
        request (Request): The incoming request
        call_next (Callable): The next middleware or route handler

    Returns:
        Response: The original response with added processing time header
    """
    start_time = time.time()
    
    # Log request start
    logger.info(f"Request started: {request.method} {request.url.path}")
    
    # Process request
    response = await call_next(request)
    
    # Calculate processing time
    process_time = time.time() - start_time
    
    # Log request completion
    logger.info(f"Request completed: {request.method} {request.url.path} - Took: {process_time:.4f}s")
    
    # Add processing time to response headers
    response.headers["X-Process-Time"] = f"{process_time:.4f}"
    
    return response

def add_middlewares(app: FastAPI):
    """
    Register all middlewares with the FastAPI application.

    Args:
        app (FastAPI): The FastAPI application instance
    """
    # Add error handling middleware
    app.middleware("http")(error_handler_middleware)
    
    # Add logging middleware
    app.middleware("http")(logging_middleware) 