from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.app.routes import user_routes, prediction_routes, advisory_routes, data_routes
from backend.app.database.db import db

app = FastAPI(
    title="Travel Health Advisory System",
    description="AI-powered health risk prediction for travel destinations in India",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(user_routes.router,       prefix="/api/users",      tags=["Users"])
app.include_router(prediction_routes.router, prefix="/api/prediction", tags=["Prediction"])
app.include_router(advisory_routes.router,   prefix="/api/advisory",   tags=["Advisory"])
app.include_router(data_routes.router,       prefix="/api/data",       tags=["Data"])


@app.get("/")
def root():
    return {"message": "Travel Health Advisory System API is running", "version": "1.0.0", "docs": "/docs"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}
