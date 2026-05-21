from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.db.database import engine, Base, SessionLocal
from app.api.routes import router
from app.db.seed import seed_database

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="NectarAgrow API", version="1.0.0", docs_url="/swagger-ui.html")

app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origins_list, allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

app.include_router(router)

@app.on_event("startup")
def startup():
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()

@app.get("/health")
def health():
    return {"status": "ok"}
