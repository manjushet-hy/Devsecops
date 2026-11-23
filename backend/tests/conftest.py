"""
Pytest Test Configuration and Fixtures
Sets up test client for FastAPI application.
"""

import pytest
from fastapi.testclient import TestClient
from app.main import app


@pytest.fixture(scope="session")
def client() -> TestClient:
    """Create a synchronous FastAPI test client."""
    with TestClient(app) as test_client:
        yield test_client

