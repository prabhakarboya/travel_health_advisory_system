import pandas as pd
import joblib
import os

from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import classification_report, accuracy_score

DATA_PATH     = "backend/app/data/final_merged_dataset.csv"
MODEL_PATH    = "backend/app/ml/model.pkl"
ENCODERS_PATH = "backend/app/ml/encoders.pkl"
FEATURES_PATH = "backend/app/ml/feature_cols.pkl"


def train_model():
    print("📂 Loading dataset...")

    if not os.path.exists(DATA_PATH):
        print(f"❌ Not found: {DATA_PATH}")
        print("   Run merge_datasets.py first.")
        return

    df = pd.read_csv(DATA_PATH)
    df = df.dropna()
    print(f"   Rows: {len(df)}")
    print(f"   Columns: {list(df.columns)}")
    print(f"   Risk distribution:\n{df['Risk_Level'].value_counts()}")

    # ── Encode categorical columns ────────────────────────────────────
    # Must match the keys used in predict.py: "City" and "Month"
    encoders = {}
    for col in ["City", "Month"]:
        if col in df.columns:
            le = LabelEncoder()
            df[col] = le.fit_transform(df[col].astype(str))
            encoders[col] = le
            print(f"   Encoded '{col}': {len(le.classes_)} classes")

    # ── Feature columns — MUST match predict.py feature_map keys ─────
    feature_cols = [
        "City",
        "Month",
        "Temperature",
        "Humidity",
        "AQI",
        "Disease_Cases",
        "Age",
        "Altitude",
        "Duration",
    ]
    feature_cols = [c for c in feature_cols if c in df.columns]
    print(f"\n   Training features ({len(feature_cols)}): {feature_cols}")

    X = df[feature_cols]
    y = df["Risk_Level"]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    # ── Train ─────────────────────────────────────────────────────────
    print("\n🌳 Training Random Forest...")
    model = RandomForestClassifier(
        n_estimators=200,
        max_depth=15,
        min_samples_split=5,
        min_samples_leaf=2,
        class_weight="balanced",
        random_state=42,
        n_jobs=-1
    )
    model.fit(X_train, y_train)

    # ── Evaluate ──────────────────────────────────────────────────────
    y_pred   = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    print(f"\n✅ Accuracy: {accuracy * 100:.2f}%")
    print(classification_report(y_test, y_pred))

    print("\nFeature Importances:")
    for feat, imp in sorted(
        zip(feature_cols, model.feature_importances_),
        key=lambda x: -x[1]
    ):
        print(f"   {feat:<20} {imp:.4f}")

    # ── Save ──────────────────────────────────────────────────────────
    os.makedirs(os.path.dirname(MODEL_PATH), exist_ok=True)
    joblib.dump(model,        MODEL_PATH)
    joblib.dump(encoders,     ENCODERS_PATH)
    joblib.dump(feature_cols, FEATURES_PATH)

    print(f"\n✅ model.pkl       → {MODEL_PATH}")
    print(f"✅ encoders.pkl    → {ENCODERS_PATH}")
    print(f"✅ feature_cols    → {FEATURES_PATH}")
    print(f"\n   Risk classes: {sorted(model.classes_)}")


if __name__ == "__main__":
    train_model()
