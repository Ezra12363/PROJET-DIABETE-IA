import pickle
import numpy as np
import xgboost as xgb
from typing import Dict, Any

def load_model_components():
    """Load trained model, scaler, and explainer"""
    try:
        # Load XGBoost model
        model = xgb.XGBClassifier()
        model.load_model('model/xgboost_model.json')

        # Load scaler
        with open('model/scaler.pkl', 'rb') as f:
            scaler = pickle.load(f)

        # Load SHAP explainer
        with open('model/shap_explainer.pkl', 'rb') as f:
            explainer = pickle.load(f)

        return model, scaler, explainer
    except FileNotFoundError:
        return None, None, None

def preprocess_input(data: Dict[str, Any]) -> np.ndarray:
    """Preprocess input data for prediction"""
    # Encode sex
    sexe_encoded = 1 if data['sexe'].upper() == 'M' else 0

    # Create feature array
    features = np.array([[
        data['glucose'],
        data['imc'],
        data['tension_sys'],
        data['tension_dia'],
        data['age'],
        sexe_encoded
    ]])

    return features

def calculate_risk_level(probability: float) -> str:
    """Determine risk level based on prediction probability"""
    if probability < 0.3:
        return "Faible"
    elif probability < 0.7:
        return "Moyen"
    else:
        return "Élevé"

def format_shap_values(shap_values: np.ndarray, feature_names: list) -> Dict[str, float]:
    """Format SHAP values as dictionary"""
    if len(shap_values.shape) > 2:
        # For XGBoost, shap_values might be 3D
        shap_dict = {feature_names[i]: float(shap_values[1][0][i]) for i in range(len(feature_names))}
    else:
        # For other models
        shap_dict = {feature_names[i]: float(shap_values[0][i]) for i in range(len(feature_names))}

    return shap_dict

def calculate_confidence(probability: float) -> float:
    """Calculate confidence score from prediction probability"""
    return max(probability, 1 - probability)
