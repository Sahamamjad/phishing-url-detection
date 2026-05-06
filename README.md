# Phishing URL Detection System

A portfolio-grade **cybersecurity + machine learning** web application that predicts whether a URL is **Legitimate** or **Phishing** using hand-crafted lexical features and a trained `scikit-learn` model (`joblib`). A React dashboard talks to a Flask JSON API — ideal for learning how phishing classifiers encode URLs.

## Why phishing detection matters

Phishing links remain one of the most common intrusion paths. Quickly triaging URLs with transparent, inspectable signals helps defenders — and students — reason about abuse patterns (urgency language, odd hosts, IP literals, shorteners) before malware or credential harvesting succeeds.

## Features

- **React + Vite** single-page dashboard with routed sections and a cyber-inspired visual design.
- **Tailwind CSS** responsive layout optimized for phones and desktops.
- **Flask REST API** with `/api/predict`, `/api/health`, and `/api/model-info`.
- **Model comparison** inside `train_model.py` (**Logistic Regression** vs **Random Forest**).
- **Explainability**: numeric feature breakdown returned with every inference.
- **Persistence**: classifier + scalers + metric snapshot saved under `backend/models/`.
- **Recent checks** tracked client-side (`localStorage`).



## Tech stack


| Layer    | Choices                                         |
| -------- | ----------------------------------------------- |
| Frontend | React 18 · Vite 5 · React Router · Tailwind CSS |
| Backend  | Python 3 · Flask · flask-cors                   |
| ML       | scikit-learn · pandas · numpy · joblib          |
| Tooling  | python-dotenv, npm scripts, git-ready layout    |


## Project structure

```text
phishing-url-detection/
├── README.md
├── .gitignore
├── backend/
│   ├── app.py                 # Flask API (loads artefacts)
│   ├── train_model.py         # Dataset → models + metrics.json
│   ├── requirements.txt
│   ├── .env.example
│   ├── data/
│   │   └── phishing_urls.csv  # Synthetic demo corpus
│   ├── models/
│   │   ├── phishing_model.pkl
│   │   ├── feature_names.pkl
│   │   └── metrics.json
│   └── utils/
│       └── feature_extraction.py
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── index.html
    ├── .env.example
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        ├── components/
        │   ├── UrlChecker.jsx
        │   ├── ResultCard.jsx
        │   ├── FeatureList.jsx
        │   ├── MetricsCard.jsx
        │   ├── Navbar.jsx
        │   └── Footer.jsx
        ├── pages/
        │   ├── HomePage.jsx
        │   ├── AboutPage.jsx
        │   ├── HowItWorksPage.jsx
        │   ├── MetricsPage.jsx
        │   └── NotFoundPage.jsx
        └── services/
            └── api.js
```

## How the ML model works

1. **Dataset**: `data/phishing_urls.csv` contains `url` and `label` (`0` legitimate, `1` phishing). The shipped file is **synthetic** so the repo runs anywhere.
2. **Feature engineering**: each URL becomes a 15-dimensional numeric vector (lengths, counts, TLS usage, dictionary hits, etc.) — see the next section.
3. **Training**: `train_model.py` fits two estimators, compares accuracy / precision / recall / F1 on a held-out split, and serializes the **best** model to `models/phishing_model.pkl`.
4. **Inference**: Flask rebuilds the feature vector at request time and runs `predict` / `predict_proba`.

## Extracted URL features


| Feature                           | Description                                          |
| --------------------------------- | ---------------------------------------------------- |
| `url_length`                      | Characters in submitted string                       |
| `domain_length`                   | Hostname length                                      |
| `num_dots`                        | Dot count in host                                    |
| `num_hyphens`                     | Hyphen count in host                                 |
| `num_digits`                      | Digits inside host                                   |
| `num_special_chars`               | Symbols excluding alphanumerics, dots, hyphens       |
| `uses_https`                      | `1` when scheme is HTTPS                             |
| `has_ip_address`                  | `1` when host resembles IPv4/IPv6                    |
| `has_suspicious_word`             | `1` if lure keywords (`login`, `verify`, ...) appear |
| `num_subdomains`                  | Simple heuristic subdomain depth                     |
| `is_shortener`                    | `1` for known shortener hosts / risky `.ly` usage    |
| `has_at_symbol`                   | `1` if `@` is present                                |
| `has_double_slash_after_protocol` | `1` for suspicious duplicate slash patterns          |
| `path_length`                     | Length of `/...` portion                             |
| `query_length`                    | Query string length                                  |


## Installation instructions

### Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate          # Windows: .venv\\Scripts\\activate
pip install -r requirements.txt
cp .env.example .env               # optional tuning
python train_model.py              # regenerates artefacts (see below)
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env.local         # optional
```

## How to train the model

```bash
cd backend
source .venv/bin/activate          # if using a virtualenv
python train_model.py
```

Artifacts written:

- `models/phishing_model.pkl` — winning estimator pipeline / forest
- `models/feature_names.pkl` — consistent column ordering
- `models/metrics.json` — comparative metrics surfaced in `/api/model-info`

## How to run the Flask backend

```bash
cd backend
source .venv/bin/activate
export FLASK_PORT=5000             # optional
python app.py
```

Service listens on `http://127.0.0.1:5000` by default. Enable additional browser origins via `CORS_ORIGINS` (comma-separated URLs) inside `.env`.

## How to run the React frontend

```bash
cd frontend
npm run dev           # launches Vite on http://localhost:5173
```

During development Vite proxies `/api/*` to `http://127.0.0.1:5000` (`VITE_PROXY_TARGET` overrides).

Production build:

```bash
npm run build
npm run preview
```

For hosting the static build against a remote API set `VITE_API_URL=https://your.domain`.

## API endpoints


| Verb   | Path              | Purpose                                 |
| ------ | ----------------- | --------------------------------------- |
| `GET`  | `/api/health`     | Liveness + model artefact discovery     |
| `GET`  | `/api/model-info` | Training comparison + exported metadata |
| `POST` | `/api/predict`    | JSON `{ "url": "<string>" }` → verdict  |


### Example prediction

```bash
curl -s http://127.0.0.1:5000/api/predict \
  -H "Content-Type: application/json" \
  -d '{"url":"https://github.com"}' | jq .
```

Abbreviated JSON:

```json
{
  "url": "https://github.com/...",
  "prediction": "Legitimate",
  "confidence": 0.92,
  "phishing_probability": 0.08,
  "risk_level": "Low",
  "features": [
    {"key":"url_length","label":"URL length","value":22.0,"description":"Total characters..."}
  ]
}
```

## Sample URLs for demos

Try these directly in the UI quick-test chips:


| URL                                                     |
| ------------------------------------------------------- |
| `https://www.google.com`                                |
| `https://github.com`                                    |
| `http://secure-login-verify-account.example.com/update` |
| `http://192.168.1.1/login/verify`                       |
| `http://paypal-security-confirm.fake-domain.com`        |


## Screenshots



<img width="2880" height="1800" alt="home" src="https://github.com/user-attachments/assets/f7e66b37-f246-49f7-873e-ef80427c880f" />

<img width="2095" height="939" alt="phishing " src="https://github.com/user-attachments/assets/016dae6e-673f-4d92-9c5d-fac3e2e089c1" />

<img width="2091" height="948" alt="reliable " src="https://github.com/user-attachments/assets/57d29089-8aba-4729-8f7e-79e6fdf80d05" />

<img width="2880" height="1800" alt="Screenshot 2026-05-06 at 17 02 28" src="https://github.com/user-attachments/assets/36ebc9dd-c2a3-42d1-a8f9-ec1624c7f55c" />



```

> Tip: export PNGs (`⌘⇧5` macOS / Snipping Tool Windows) once the UI reflects your styling tweaks.

## Limitations

- The bundled dataset is **synthetic**, so accuracy is **not** representative of enterprise phishing telemetry.
- Heuristic features can miss camouflaged phishing (cloaking, time-delayed payloads, first-hop benign redirects).
- **Never** browse unknown malicious URLs directly on trusted workstations — analyse them inside isolated tooling.

## Future improvements

- Swap in public datasets such as PhiUSIIL/CICURL2016-style corpora **with licenses verified**.
- Add temporal validation, TLS certificate metadata, VirusTotal lookups (with compliant API usage).
- Introduce ONNX export + edge deployment patterns.
- Add authentication + persisted audit trails for SOC-style workflows.

## What I learned *(template for your portfolio reflections)*

- Building an end-to-end ML microservice reinforces the discipline of freezing feature order and artefacts.
- Communicating phishing risk requires both **confidence** and **risk bands** grounded in calibrated probabilities (or disclaimers).
- Shipping React + Flask locally clarifies practical CORS, proxying, and environment separation concerns.

---

### GitHub-ready workflow

After reviewing `git status`, commit everything (optionally uncomment model ignores in `.gitignore` if you prefer CI retraining):

```bash
git add .
git commit -m "feat: phishing URL detection full stack demo"
git branch -M main
git remote add origin https://github.com/<your-user>/<your-repo>.git
git push -u origin main
```




Happy hunting — responsibly.
