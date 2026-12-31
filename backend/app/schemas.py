import uuid
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict

from app.auth import get_current_user, CurrentUser, require_moderator

class MediaOut(BaseModel):
    id: uuid.UUID
    url: str
    media_type: str

    model_config = ConfigDict(from_attributes=True)

class ObservationOut(BaseModel):
    id: uuid.UUID
    species_common_name: Optional[str] = None
    species_scientific_name: Optional[str] = None
    category: Optional[str] = None
    observed_at: datetime
    latitude: float
    longitude: float
    location_name: Optional[str] = None
    individual_count: Optional[str] = None
    behavior: Optional[str] = None
    confidence_level: str
    is_alert: bool
    is_verified: bool
    notes: Optional[str] = None
    species_id: Optional[uuid.UUID] = None
    is_hidden: bool = False
    reporter_name: Optional[str] = None
    media: list[MediaOut] = []

    model_config = ConfigDict(from_attributes=True)

class ObservationCreate(BaseModel):
    species_id: Optional[uuid.UUID] = None
    category: Optional[str] = None
    observed_at: datetime
    latitude: float
    longitude: float
    location_name: Optional[str] = None
    individual_count: Optional[str] = None
    behavior: Optional[str] = None
    confidence_level: str = "segura"
    conditions: Optional[dict] = None
    notes: Optional[str] = None
    is_alert: bool = False
    idempotency_key: Optional[uuid.UUID] = None

class ObservationUpdate(BaseModel):
    species_id: Optional[uuid.UUID] = None
    category: Optional[str] = None
    observed_at: Optional[datetime] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    location_name: Optional[str] = None
    individual_count: Optional[str] = None
    behavior: Optional[str] = None
    confidence_level: Optional[str] = None
    conditions: Optional[dict] = None
    notes: Optional[str] = None
    is_alert: Optional[bool] = None

class SpeciesOut(BaseModel):
    id: uuid.UUID
    common_name: str
    scientific_name: Optional[str] = None
    category: str

    model_config = ConfigDict(from_attributes=True)

class ObservationModeration(BaseModel):
    is_hidden: Optional[bool] = None
    is_verified: Optional[bool] = None

class ModerationStatusOut(BaseModel):
    is_hidden: bool
    is_verified: bool

