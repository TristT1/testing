"""
Performance Monitoring Service
Tracks service performance and provides insights into system behavior.
Ensures optimal response times and helps identify potential improvements.
"""

from fastapi import Request
import time
import logging
from typing import Callable, Awaitable

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def logging_middleware(request: Request, call_next: Callable[[Request], Awaitable]):
    """
    Monitors service performance and tracks request processing.
    
    Features:
    - Measures response times for all operations
    - Tracks request progress and completion
    - Provides performance metrics in response headers
    - Maintains detailed activity logs
    
    Performance Metrics:
    - X-Process-Time: Time taken to process the request (in seconds)
    """
    start_time = time.time()
    
    # Track request initiation
    logger.info(f"Processing request: {request.method} {request.url.path}")
    
    # Handle request
    response = await call_next(request)
    
    # Calculate performance metrics
    process_time = time.time() - start_time
    
    # Record completion status
    logger.info(
        f"Request completed: {request.method} {request.url.path} "
        f"(Processing time: {process_time:.4f}s)"
    )
    
    # Add performance metrics to response
    response.headers["X-Process-Time"] = f"{process_time:.4f}"
    
    return response 