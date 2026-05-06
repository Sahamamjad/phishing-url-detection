"""
Flask API for phishing URL classification.
Loads the trained sklearn model from disk (train with train_model.py first).
"""

from __future__ import annotations

import json
import os
from pathlib import Path

import joblib
import pandas as pd
from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS

from utils.feature_extraction import (
    FEATURE_ORDER,
    extract_feature_vector,
    feature_dict_for_display,
)

load_dotenv()

BACKEND_ROOT = Path(__file__).resolve().parent
MODEL_PATH = BACKEND_ROOT / "models" / "phishing_model.pkl"
FEATURE_NAMES_PATH = BACKEND_ROOT / "models" / "feature_names.pkl"
METRICS_PATH = BACKEND_ROOT / "models" / "metrics.json"

app = Flask(__name__)

# Allow local Vite dev server and optional production origin via env
_default_origins = "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000"
CORS(
    app,
    resources={r"/api/*": {"origins": os.getenv("CORS_ORIGINS", _default_origins).split(",")}},
)

_model = None
_feature_names = None


def load_artifacts():
    """Lazy-load model and feature list; raises clear errors if training was skipped."""
    global _model, _feature_names
    if _model is not None:
        return
    if not MODEL_PATH.exists():
        raise FileNotFoundError(
            f"Model not found at {MODEL_PATH}. Run: python train_model.py"
        )
    _model = joblib.load(MODEL_PATH)
    _feature_names = joblib.load(FEATURE_NAMES_PATH) if FEATURE_NAMES_PATH.exists() else None


def risk_from_proba(phishing_probability: float) -> str:
    """Map phishing probability to a simple Low / Medium / High bucket."""
    if phishing_probability >= 0.7:
        return "High"
    if phishing_probability >= 0.35:
        return "Medium"
    return "Low"


def validate_url(raw: str) -> tuple[bool, str]:
    candidate = (raw or "").strip()
    if not candidate:
        return False, "URL is empty."
    if len(candidate) > 4096:
        return False, "URL is too long."
    lowered = candidate.lower()
    # Minimal shape check — not full RFC3986 validation on purpose for accessibility
    if not (
        lowered.startswith("http://")
        or lowered.startswith("https://")
        or "." in lowered
    ):
        return False, "That does not look like a URL. Include a domain or http(s) prefix."
    return True, candidate


@app.route("/api/health")
def health():
    try:
        load_artifacts()
        status = "ok"
        model_loaded = True
    except FileNotFoundError:
        status = "degraded"
        model_loaded = False
    return jsonify(
        {
            "status": status,
            "service": "phishing-url-detection",
            "model_loaded": model_loaded,
        }
    )


@app.route("/api/model-info")
def model_info():
    if not METRICS_PATH.exists():
        return (
            jsonify(
                {
                    "error": "metrics.json missing; run python train_model.py",
                }
            ),
            503,
        )
    return jsonify(json.loads(METRICS_PATH.read_text()))


@app.route("/api/predict", methods=["POST"])
def predict():
    load_artifacts()

    payload = request.get_json(silent=True) or {}
    raw_url = payload.get("url")

    ok, msg = validate_url("" if raw_url is None else str(raw_url))
    if not ok:
        return jsonify({"error": msg}), 400

    url = msg
    columns = _feature_names or FEATURE_ORDER
    # DataFrame keeps feature names aligned with the estimators trained on pandas inputs.
    X = pd.DataFrame(extract_feature_vector(url), columns=columns)

    # sklearn class order: probabilities align with model.classes_
    proba_row = None
    if hasattr(_model, "predict_proba"):
        proba_row = _model.predict_proba(X)[0]
        classes = list(getattr(_model, "classes_", [0, 1]))
        # Map class index -> phishing probability (class 1)
        phishing_idx = classes.index(1) if 1 in classes else -1
        legit_idx = classes.index(0) if 0 in classes else 0
        phish_prob = float(proba_row[phishing_idx]) if phishing_idx >= 0 else float(proba_row[-1])
    else:
        pred_only = _model.predict(X)[0]
        phish_prob = 1.0 if int(pred_only) == 1 else 0.0

    pred_class = int(_model.predict(X)[0])
    label = "Phishing" if pred_class == 1 else "Legitimate"
    confidence = float(phish_prob if pred_class == 1 else (1.0 - phish_prob))

    response = {
        "url": url,
        "prediction": label,
        "prediction_code": pred_class,
        "confidence": round(confidence, 4),
        "phishing_probability": round(float(phish_prob), 4),
        "risk_level": risk_from_proba(float(phish_prob)),
        "features": feature_dict_for_display(url),
    }
    return jsonify(response)


if __name__ == "__main__":
    port = int(os.getenv("FLASK_PORT", "5000"))
    debug = os.getenv("FLASK_DEBUG", "1") == "1"
    app.run(host="0.0.0.0", port=port, debug=debug)
