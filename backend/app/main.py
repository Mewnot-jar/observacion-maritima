from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.routers import observations
from app.routers import species

app = FastAPI(title="Observacion Maritima Api")

# Convierte "a.com,b.com" en una lista, ignorando espacios y valores vacíos
origins = [o.strip() for o in settings.cors_origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_origin_regex=settings.cors_origin_regex or None,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(observations.router)
app.include_router(species.router)

@app.api_route("/health", methods=["GET", "HEAD"])
def health():
    return {"status": "ok"}