"""
Laboratory Module
Contains various algorithms for experimentation and demonstration.
This module provides a collection of algorithms and their implementations for educational purposes.
"""

# Export main router
from .router import router

# Export submodules
from . import algorithms

# Export services and models
from .shortest_path_service import ShortestPathService
from .shortest_path import Node, Edge, ShortestPathRequest, PathResult
from .response import LabResponse 