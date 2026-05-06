"""
Train phishing vs legitimate classifiers from data/phishing_urls.csv.
Compares Logistic Regression and Random Forest; saves the best model + metrics via joblib/JSON.
Run from backend/:  python train_model.py
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

import joblib
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

# Allow imports when executing as script
_BACKEND_ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(_BACKEND_ROOT))
from utils.feature_extraction import (  # noqa: E402
    FEATURE_ORDER,
    extract_feature_vector,
)

DATA_PATH = _BACKEND_ROOT / "data" / "phishing_urls.csv"
MODEL_DIR = _BACKEND_ROOT / "models"
MODEL_PATH = MODEL_DIR / "phishing_model.pkl"
FEATURE_NAMES_PATH = MODEL_DIR / "feature_names.pkl"
METRICS_PATH = MODEL_DIR / "metrics.json"


def build_feature_matrix(df: pd.DataFrame) -> pd.DataFrame:
    """Turn raw URLs into a numeric frame with stable column order."""
    rows = []
    for u in df["url"].astype(str):
        vec = extract_feature_vector(u).ravel()
        rows.append(vec)
    return pd.DataFrame(rows, columns=FEATURE_ORDER)


def evaluate_model(name: str, model, X_test, y_test) -> dict:
    preds = model.predict(X_test)
    return {
        "name": name,
        "accuracy": float(accuracy_score(y_test, preds)),
        "precision": float(precision_score(y_test, preds, zero_division=0)),
        "recall": float(recall_score(y_test, preds, zero_division=0)),
        "f1": float(f1_score(y_test, preds, zero_division=0)),
    }


def main() -> None:
    MODEL_DIR.mkdir(parents=True, exist_ok=True)

    if not DATA_PATH.exists():
        raise FileNotFoundError(f"Dataset not found: {DATA_PATH}")

    df = pd.read_csv(DATA_PATH)
    if "url" not in df.columns or "label" not in df.columns:
        raise ValueError("CSV must contain 'url' and 'label' columns (0 legit, 1 phishing).")

    X = build_feature_matrix(df)
    y = df["label"].astype(int)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.25, random_state=42, stratify=y
    )

    # Scale numeric features — keeps column order deterministic for logistic regression.
    lr = Pipeline(
        [
            ("prep", StandardScaler()),
            ("clf", LogisticRegression(max_iter=2000, random_state=42)),
        ]
    )
    rf = RandomForestClassifier(
        n_estimators=200,
        max_depth=12,
        random_state=42,
        class_weight="balanced",
    )

    lr.fit(X_train, y_train)
    rf.fit(X_train, y_train)

    lr_metrics = evaluate_model("Logistic Regression", lr, X_test, y_test)
    rf_metrics = evaluate_model("Random Forest Classifier", rf, X_test, y_test)

    # Pick winner by F1 (balanced view for imbalanced phishing data)
    best = rf if rf_metrics["f1"] >= lr_metrics["f1"] else lr
    best_name = rf_metrics["name"] if best is rf else lr_metrics["name"]

    joblib.dump(best, MODEL_PATH)
    joblib.dump(FEATURE_ORDER, FEATURE_NAMES_PATH)

    payload = {
        "best_model": best_name,
        "comparison": {
            "logistic_regression": {k: v for k, v in lr_metrics.items() if k != "name"},
            "random_forest": {k: v for k, v in rf_metrics.items() if k != "name"},
        },
        "feature_names": FEATURE_ORDER,
        "class_labels": {"0": "Legitimate", "1": "Phishing"},
    }
    METRICS_PATH.write_text(json.dumps(payload, indent=2))

    print("Training complete.")
    print(json.dumps(payload, indent=2))
    print(f"\nSaved model -> {MODEL_PATH}")
    print(f"Saved features -> {FEATURE_NAMES_PATH}")
    print(f"Saved metrics -> {METRICS_PATH}")


if __name__ == "__main__":
    main()
