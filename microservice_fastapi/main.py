from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import logging
from schemas.patient import PredictionRequest, PredictionResponse, HealthResponse
from utils.helpers import (
    load_model_components,
    preprocess_input,
    calculate_risk_level,
    format_shap_values,
    calculate_confidence
)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Diabetes Prediction API", version="1.0.0")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],  # Frontend URLs
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "Diabetes Prediction API", "status": "running"}

@app.get("/health", response_model=HealthResponse)
async def health_check():
    model, scaler, explainer = load_model_components()
    return HealthResponse(
        status="healthy",
        model_loaded=model is not None
    )

@app.post("/predict", response_model=PredictionResponse)
async def predict_diabetes(request: PredictionRequest):
    """
    Étape 4-7 : Réception, prétraitement, prédiction et calcul SHAP
    """
    logger.info("📨 Requête de prédiction reçue")
    
    try:
        # Étape 4 : Réception et prétraitement (FastAPI)
        logger.info("🔄 Étape 4: Prétraitement des données...")
        model, scaler, explainer = load_model_components()
        
        if model is None or scaler is None or explainer is None:
            logger.error("❌ Modèle non disponible")
            raise HTTPException(
                status_code=503, 
                detail="Modèle non disponible. Veuillez réessayer plus tard."
            )

        # Prétraitement des données
        features = preprocess_input(request.dict())
        logger.info(f"✅ Données prétraitées: {features}")

        # Normalisation des données
        features_scaled = scaler.transform(features)
        logger.info("✅ Données normalisées")

        # Étape 5 : Prédiction par le modèle IA
        logger.info("🤖 Étape 5: Exécution du modèle XGBoost...")
        prediction_proba = model.predict_proba(features_scaled)[0][1]  # Probabilité de classe positive
        logger.info(f"✅ Probabilité: {prediction_proba:.4f}")

        # Étape 6 : Calcul du niveau de risque
        logger.info("📊 Étape 6: Classification du risque...")
        risk_level = calculate_risk_level(prediction_proba)
        logger.info(f"✅ Niveau de risque: {risk_level}")

        # Étape 7 : Explication SHAP
        logger.info("🔍 Étape 7: Calcul des valeurs SHAP...")
        shap_values = explainer.shap_values(features_scaled)
        feature_names = ['glucose', 'imc', 'tension_sys', 'tension_dia', 'age', 'sexe']
        shap_dict = format_shap_values(shap_values, feature_names)
        logger.info(f"✅ Valeurs SHAP calculées")

        # Calcul de la confiance
        confidence = calculate_confidence(prediction_proba)
        logger.info(f"✅ Confiance: {confidence:.4f}")

        # Étape 9 : Préparation de la réponse
        logger.info("📤 Étape 9: Préparation de la réponse...")
        response = PredictionResponse(
            prediction=round(prediction_proba, 4),
            risk_level=risk_level,
            shap_values=shap_dict,
            confidence=round(confidence, 4),
            patient_data=request.dict()
        )
        logger.info("✅ Réponse préparée avec succès")
        
        return response

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"❌ Erreur lors de la prédiction: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=500, 
            detail=f"Erreur de prédiction: {str(e)}"
        )

