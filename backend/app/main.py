"""
GateRail API - Contract-First FastAPI Backend
Serves DevSecOps pipeline verification results, runtime admission decisions,
and compliance evidence artifacts.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .config import settings
from .routers import (
    cves,
    health,
    summary,
    runs,
    findings,
    policy,
    evidence,
    stage_analysis,
)

app = FastAPI(
    title="GateRail API",
    version="1.0.0",
    description="Contract-first API for GateRail DevSecOps Pipeline with Policy-as-Code Dashboard.",
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS Middleware configuration
# Restricts access strictly to authorized frontend origins (http://localhost:5173)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API Routers under /api
app.include_router(cves.router, prefix="/api")
app.include_router(health.router, prefix="/api")
app.include_router(summary.router, prefix="/api")
app.include_router(runs.router, prefix="/api")
app.include_router(findings.router, prefix="/api")
app.include_router(policy.router, prefix="/api")
app.include_router(evidence.router, prefix="/api")
app.include_router(stage_analysis.router, prefix="/api")


@app.get("/", tags=["Root"])
async def root():
    """Root endpoint providing service metadata."""
    return {
        "product": "GateRail",
        "description": "DevSecOps Policy-as-Code Dashboard API",
        "version": "1.0.0",
        "docs": "/docs",
        "health": "/api/health",
    }

