import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import accuracy_score, classification_report
import xgboost as xgb
import shap
import pickle
import os

def load_data():
    """Load sample diabetes data matching API features."""
    # Sample data matching the API schema: glucose, imc, tension_sys, tension_dia, age, sexe
    data = {
        'glucose': [148, 85, 183, 89, 137, 116, 78, 115, 197, 125, 110, 168, 139, 189, 166, 100, 118, 107, 103, 115],
        'imc': [33.6, 26.6, 23.3, 28.1, 43.1, 25.6, 31.0, 35.3, 30.5, 22.0, 37.6, 38.0, 27.1, 30.1, 25.8, 30.0, 45.8, 29.6, 43.3, 34.6],
        'tension_sys': [120, 110, 130, 115, 125, 118, 105, 122, 135, 128, 112, 140, 118, 138, 126, 108, 132, 116, 108, 124],
        'tension_dia': [80, 70, 85, 75, 82, 78, 68, 80, 88, 82, 74, 90, 76, 86, 80, 72, 84, 78, 72, 78],
        'age': [50, 31, 32, 21, 33, 30, 26, 29, 53, 54, 30, 34, 57, 59, 51, 32, 31, 31, 33, 32],
        'sexe': [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],  # 0=Female, 1=Male
        'Outcome': [1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 1, 0, 0, 1]
    }

    df = pd.DataFrame(data)
    return df

def preprocess_data(df):
    """Preprocess the data."""
    X = df.drop('Outcome', axis=1)
    y = df['Outcome']

    # Split the data
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    # Scale the features
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    return X_train_scaled, X_test_scaled, y_train, y_test, scaler

def train_xgboost_model(X_train, y_train):
    """Train XGBoost model."""
    model = xgb.XGBClassifier(
        objective='binary:logistic',
        n_estimators=100,
        max_depth=6,
        learning_rate=0.1,
        random_state=42
    )

    model.fit(X_train, y_train)
    return model

def create_shap_explainer(model, X_train):
    """Create SHAP explainer."""
    explainer = shap.TreeExplainer(model)
    return explainer

def save_model_components(model, scaler, explainer):
    """Save model, scaler, and explainer to files."""
    os.makedirs('model', exist_ok=True)

    # Save XGBoost model
    model.save_model('model/xgboost_model.json')

    # Save scaler
    with open('model/scaler.pkl', 'wb') as f:
        pickle.dump(scaler, f)

    # Save SHAP explainer
    with open('model/shap_explainer.pkl', 'wb') as f:
        pickle.dump(explainer, f)

    print("Model components saved successfully!")

def main():
    """Main training function."""
    print("Loading diabetes data...")
    df = load_data()

    print("Preprocessing data...")
    X_train, X_test, y_train, y_test, scaler = preprocess_data(df)

    print("Training XGBoost model...")
    model = train_xgboost_model(X_train, y_train)

    print("Evaluating model...")
    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    print(f"Test Accuracy: {accuracy:.4f}")
    print(classification_report(y_test, y_pred))

    print("Creating SHAP explainer...")
    explainer = create_shap_explainer(model, X_train)

    print("Saving model components...")
    save_model_components(model, scaler, explainer)

    print("Training completed successfully!")

if __name__ == "__main__":
    main()
