import joblib
import os
import numpy as np

from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report


class RandomForestRiskModel:
    """
    Wrapper class for the Random Forest risk prediction model.
    Handles train / save / load / predict lifecycle.
    """

    def __init__(self):
        self.model = RandomForestClassifier(
            n_estimators=200,
            max_depth=15,
            min_samples_split=5,
            min_samples_leaf=2,
            class_weight="balanced",
            random_state=42,
            n_jobs=-1
        )
        self.model_path = "backend/app/ml/model.pkl"
        self.is_trained = False

    # ----------------------------
    # TRAIN
    # ----------------------------
    def train(self, X_train, y_train):
        print("🌳 Training Random Forest Model...")
        self.model.fit(X_train, y_train)
        self.is_trained = True
        print("✅ Training Completed")

    # ----------------------------
    # EVALUATE
    # ----------------------------
    def evaluate(self, X_test, y_test):
        if not self.is_trained:
            raise Exception("Model not trained yet.")

        y_pred = self.model.predict(X_test)
        acc = accuracy_score(y_test, y_pred)

        print(f"\n📊 Accuracy: {acc * 100:.2f}%")
        print(classification_report(y_test, y_pred))

        return acc

    # ----------------------------
    # SAVE
    # ----------------------------
    def save_model(self):
        os.makedirs(os.path.dirname(self.model_path), exist_ok=True)
        joblib.dump(self.model, self.model_path)
        print(f"✅ Model saved → {self.model_path}")

    # ----------------------------
    # LOAD
    # ----------------------------
    def load_model(self):
        if not os.path.exists(self.model_path):
            raise FileNotFoundError(
                f"Model not found at {self.model_path}. Run train_model.py first."
            )
        self.model = joblib.load(self.model_path)
        self.is_trained = True
        print("✅ Model loaded successfully")

    # ----------------------------
    # PREDICT
    # BUG FIX: return prediction was over-indented inside the if block.
    # It is now correctly placed at the method level.
    # ----------------------------
    def predict(self, X) -> np.ndarray:
        if not self.is_trained:
            raise Exception("Model not loaded. Call load_model() first.")

        prediction = self.model.predict(X)
        return prediction   # ← FIXED: was indented 3 extra levels

    # ----------------------------
    # PREDICT PROBA
    # ----------------------------
    def predict_proba(self, X) -> np.ndarray:
        if not self.is_trained:
            raise Exception("Model not loaded.")
        return self.model.predict_proba(X)

    # ----------------------------
    # FEATURE IMPORTANCES
    # ----------------------------
    def feature_importances(self, feature_names: list) -> dict:
        if not self.is_trained:
            raise Exception("Model not trained.")
        importances = dict(zip(feature_names, self.model.feature_importances_))
        return dict(sorted(importances.items(), key=lambda x: -x[1]))
