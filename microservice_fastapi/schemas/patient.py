from pydantic import BaseModel, Field
from typing import Optional

class PatientBase(BaseModel):
    glucose: float = Field(..., ge=0, description="Glucose level")
    imc: float = Field(..., ge=0, le=100, description="Body Mass Index")
    tension_sys: float = Field(..., ge=0, description="Systolic blood pressure")
    tension_dia: float = Field(..., ge=0, description="Diastolic blood pressure")
    age: int = Field(..., ge=0, le=150, description="Age in years")
    sexe: str = Field(..., pattern="^[MF]$", description="Sex (M or F)")

class PatientCreate(PatientBase):
    nom: str
    prenom: str

class PatientResponse(PatientBase):
    id: str
    nom: Optional[str] = None
    prenom: Optional[str] = None

    class Config:
        from_attributes = True

class PredictionRequest(PatientBase):
    pass

class PredictionResponse(BaseModel):
    prediction: float = Field(..., ge=0, le=1, description="Prediction probability")
    risk_level: str = Field(..., description="Risk level (Faible, Moyen, Élevé)")
    shap_values: dict = Field(..., description="SHAP values for feature importance")
    confidence: float = Field(..., ge=0, le=1, description="Model confidence")
    patient_data: dict = Field(..., description="Patient data used in prediction")

class HealthResponse(BaseModel):
    status: str
    model_loaded: bool
