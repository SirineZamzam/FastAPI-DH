from fastapi import FastAPI
from sqlalchemy import text
from fastapi.middleware.cors import CORSMiddleware

from app.database.database import Base, engine
from app.models.user import User

from app.routes.auth import router as auth_router
from app.routes.users import router as users_router
from app.routes.admin_users import router as admin_users_router
from app.routes.stats import router as stats_router
from app.routes.ai import router as ai_router


Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="FastAPI",
    description="Authentication and User Management API",
    version="1.0.0",
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(auth_router)
app.include_router(users_router)
app.include_router(admin_users_router)
app.include_router(stats_router)
app.include_router(ai_router)


@app.get("/")
def root():
    return {
        "message": "Welcome to KINDA API"
    }


@app.get("/test-db")
def test_database():
    with engine.connect() as connection:
        connection.execute(text("SELECT 1"))

    return {
        "message": "Database connection successful"
    }