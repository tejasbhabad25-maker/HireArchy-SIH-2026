import time
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.config import settings
from app.db.supabase_client import SupabaseNotConfigured
from app.routers import analytics, assessments, auth, jobs, noc, profiles, students


@asynccontextmanager
async def lifespan(app: FastAPI):
    print(f"Starting HireArchy API [{settings.ENVIRONMENT}]...")
    print(f"Supabase configured: {settings.supabase_configured}")
    yield
    print("Shutting down HireArchy API...")


app = FastAPI(
    title="HireArchy API",
    description="Unified Academia-Industry Intelligence & Placement Ecosystem",
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL, "http://localhost:5173", "http://localhost:3000"]
    if settings.ENVIRONMENT == "production"
    else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(SupabaseNotConfigured)
async def supabase_not_configured_handler(request, exc: SupabaseNotConfigured):
    return JSONResponse(status_code=503, content={"detail": str(exc)})


@app.get("/")
async def root():
    return {
        "name": "HireArchy API",
        "version": "2.0.0",
        "status": "operational",
        "supabase_configured": settings.supabase_configured,
    }


@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": time.time()}


app.include_router(auth.router, prefix="/api/v1/auth", tags=["Auth"])
app.include_router(profiles.router, prefix="/api/v1/profiles", tags=["Profiles"])
app.include_router(students.router, prefix="/api/v1/students", tags=["Students"])
app.include_router(jobs.router, prefix="/api/v1/jobs", tags=["Jobs"])
app.include_router(assessments.router, prefix="/api/v1/assessments", tags=["Assessments"])
app.include_router(noc.router, prefix="/api/v1/noc", tags=["NOC"])
app.include_router(analytics.router, prefix="/api/v1/analytics", tags=["Analytics (TPO)"])


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
