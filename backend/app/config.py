from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    database_url: str
    supabase_url: str
    supabase_public_url: str
    supabase_service_role_key: str

    # "production" oculta la documentación interactiva (/docs); en local queda activa
    environment: str = "development"

    # Direcciones del frontend que pueden llamar a la API, separadas por comas
    cors_origins: str = "http://localhost:3000"
    
    # Patrón opcional para las URL de vista previa de Vercel (vacío = no se usa)
    cors_origin_regex: str = ""

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore",
    )

settings = Settings()