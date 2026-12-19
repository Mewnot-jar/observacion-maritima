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
<<<<<<< HEAD
    allow_origins=["https://observacion-maritima.vercel.app"],
=======
    allow_origins=origins,
    allow_origin_regex=settings.cors_origin_regex or None,
>>>>>>> 0932dc6 (feat(backend): orígenes CORS desde variable de entorno)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(observations.router)
app.include_router(species.router)

@app.get("/health")
def health():
    return {"status":"ok"}