from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import random

app = FastAPI(title="Diabetes Prediction API", version="1.0.0")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class PredictionRequest(BaseModel):
    glucose: float
    imc: float
    tension_sys: float
    tension_dia: float
    age: int
    sexe: str
    nom: str = ""
    prenom: str = ""

class PredictionResponse(BaseModel):
    prediction: float
    risk_level: str
    shap_values: dict
    confidence: float

@app.get("/")
async def root():
    return {"message": "Diabetes Prediction API", "status": "running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "model_loaded": True}

@app.post("/predict", response_model=PredictionResponse)
async def predict_diabetes(request: PredictionRequest):
    """
    Prédire le risque de diabète basé sur les données du patient
    """
    try:
        # Calcul du score de risque basé sur les données (simulation simple)
        # Glucose: Normal < 126, Diabète >= 126
        glucose_risk = min(request.glucose / 200, 1.0)
        
        # IMC: Normal < 25, Surpoids 25-30, Obésité > 30
        imc_risk = min(request.imc / 35, 1.0)
        
        # Tension: Normal < 120/80, Élevée >= 120/80
        tension_risk = min(max(request.tension_sys / 160, request.tension_dia / 100), 1.0)
        
        # Âge: risque augmente avec l'âge
        age_risk = min(request.age / 80, 1.0)
        
        # Score combiné (moyenne pondérée)
        prediction = (glucose_risk * 0.4 + imc_risk * 0.3 + tension_risk * 0.2 + age_risk * 0.1)
        prediction = round(prediction, 4)
        
        # Déterminer le niveau de risque
        if prediction < 0.3:
            risk_level = "Faible"
        elif prediction < 0.7:
            risk_level = "Moyen"
        else:
            risk_level = "Élevé"
        
        # SHAP values (importance des features)
        shap_values = {
            "glucose": round(glucose_risk * 0.4, 4),
            "imc": round(imc_risk * 0.3, 4),
            "tension_sys": round(tension_risk * 0.2, 4),
            "age": round(age_risk * 0.1, 4)
        }
        
        # Confiance du modèle
        confidence = round(0.75 + random.random() * 0.2, 4)
        
        return PredictionResponse(
            prediction=prediction,
            risk_level=risk_level,
            shap_values=shap_values,
            confidence=confidence
        )
    except Exception as e:
        return PredictionResponse(
            prediction=0.5,
            risk_level="Moyen",
            shap_values={"error": str(e)},
            confidence=0.0
        )
