# 🛡️ TravelShield — AI-Based Travel Health Advisory System

An end-to-end AI system that predicts health risk levels for Indian tourist destinations using real environmental datasets and a Random Forest ML model.

---

## 📁 Project Structure

```
travel-health-advisory-system/
├── backend/
│   ├── app/
│   │   ├── main.py                  ← FastAPI entry point
│   │   ├── advisory/
│   │   │   └── rule_engine.py       ← Rule-based advisory generator
│   │   ├── database/
│   │   │   ├── db.py                ← MongoDB connection
│   │   │   ├── user_collection.py   ← User CRUD
│   │   │   └── trip_collection.py   ← Trip history CRUD
│   │   ├── ml/
│   │   │   ├── merge_datasets.py    ← Merges your 3 CSVs
│   │   │   ├── train_model.py       ← Trains Random Forest
│   │   │   ├── predict.py           ← Inference logic
│   │   │   ├── model.pkl            ← (generated after training)
│   │   │   ├── encoders.pkl         ← (generated after training)
│   │   │   └── feature_cols.pkl     ← (generated after training)
│   │   ├── models/
│   │   │   ├── random_forest_model.py
│   │   │   ├── user_model.py
│   │   │   └── risk_model.py
│   │   ├── routes/
│   │   │   ├── user_routes.py       ← /api/users
│   │   │   ├── prediction_routes.py ← /api/prediction
│   │   │   ├── advisory_routes.py   ← /api/advisory
│   │   │   └── data_routes.py       ← /api/data (city lookup)
│   │   ├── schemas/
│   │   │   ├── user_schema.py
│   │   │   ├── prediction_schema.py
│   │   │   └── advisory_schema.py
│   │   ├── services/
│   │   │   ├── api_fetch_service.py ← Reads from CSV datasets
│   │   │   ├── precaution_service.py
│   │   │   └── risk_calculator.py   ← Weighted score engine
│   │   ├── utils/
│   │   │   ├── helpers.py           ← Password hashing
│   │   │   └── config.py            ← App settings
│   │   └── data/
│   │       ├── weather_data.csv     ← Your weather dataset
│   │       ├── pollution_data.csv   ← Your pollution dataset
│   │       └── disease_data.csv     ← Your disease dataset
│   ├── requirements.txt
│   └── .env.example
│
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── context/
        │   └── AuthContext.jsx
        ├── services/
        │   └── api.js
        ├── styles/
        │   └── global.css
        ├── components/
        │   ├── Navbar.jsx
        │   └── RiskGauge.jsx
        └── pages/
            ├── LandingPage.jsx    ← Public landing page
            ├── LoginPage.jsx      ← User login
            ├── RegisterPage.jsx   ← User registration
            ├── DashboardPage.jsx  ← Home after login
            ├── PredictPage.jsx    ← Risk prediction form
            ├── ResultPage.jsx     ← Prediction result + advisory
            ├── HistoryPage.jsx    ← All saved trip predictions
            └── AdvisoryPage.jsx   ← Browse disease advisory database
```

---

## ⚙️ Backend Setup

### 1. Prerequisites
- Python 3.10+
- MongoDB running locally (`mongodb://localhost:27017`)

### 2. Create virtual environment
```bash
cd backend
python -m venv venv
source venv/bin/activate        # Linux/Mac
venv\Scripts\activate           # Windows
```

### 3. Install dependencies
```bash
pip install -r requirements.txt
```

### 4. Configure environment
```bash
cp .env.example .env
# Edit .env — set MONGO_URL and DB_NAME if needed
```

### 5. Add your datasets
Place your CSV files inside `backend/app/data/`:
```
backend/app/data/weather_data.csv
backend/app/data/pollution_data.csv
backend/app/data/disease_data.csv
```

Expected columns:
- **weather_data.csv**: `state, city, tourist_place, category, date_recorded, temperature, humidity, altitude, wind_speed, climate_type, season, climate_change_risk, rainfall_mm, uv_index`
- **pollution_data.csv**: `city, AQI, PM2.5, PM10, NO2, SO2, CO, pollution_level`
- **disease_data.csv**: `disease_name, severity, medications, safety_tips, precautions, risk_level`

### 6. Merge datasets
```bash
python -m backend.app.ml.merge_datasets
```
Generates: `backend/app/data/final_merged_dataset.csv`

### 7. Train ML model
```bash
python -m backend.app.ml.train_model
```
Generates: `model.pkl`, `encoders.pkl`, `feature_cols.pkl` in `backend/app/ml/`

### 8. Run the backend
```bash
uvicorn backend.app.main:app --reload --port 8000
```

API docs available at: http://localhost:8000/docs

---

## 🖥️ Frontend Setup

### 1. Prerequisites
- Node.js 18+

### 2. Install dependencies
```bash
cd frontend
npm install
```

### 3. Run development server
```bash
npm run dev
```

Frontend runs at: http://localhost:3000

The Vite proxy forwards `/api/*` → `http://localhost:8000` automatically.

### 4. Build for production
```bash
npm run build
```

---

## 🔗 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/users/register` | Register new user |
| POST | `/api/users/login` | Login user |
| GET  | `/api/users/profile/{id}` | Get user profile |
| POST | `/api/prediction/predict-risk` | Run health risk prediction |
| GET  | `/api/prediction/trips/{user_id}` | Get user trip history |
| POST | `/api/advisory/get-advisory` | Get disease advisory |
| GET  | `/api/advisory/diseases` | List all diseases |
| GET  | `/api/data/cities` | List cities from CSV |
| GET  | `/api/data/city/{city}` | Get city environmental data |

Full interactive docs: http://localhost:8000/docs

---

## 🤖 ML Model Details

- **Algorithm**: Random Forest Classifier (scikit-learn)
- **Features (9)**: City, Month, Temperature, Humidity, AQI, Disease Cases, Age, Altitude, Duration
- **Target classes**: Low / Medium / High
- **Training**: 80/20 train-test split, stratified
- **Estimators**: 200 trees, max_depth=15, class_weight=balanced

---

## 🗺️ Frontend Pages

| Page | Route | Description |
|------|-------|-------------|
| Landing | `/` | Public marketing page |
| Login | `/login` | Email + password login |
| Register | `/register` | Create account |
| Dashboard | `/dashboard` | Overview + recent trips |
| Predict | `/predict` | Risk prediction form (auto-fills city data) |
| Result | `/result` | Animated gauge + advisory tips |
| History | `/history` | All trips with charts |
| Advisory | `/advisory` | Browse disease database |

---

## 🚀 Quick Start (both servers)

```bash
# Terminal 1 — Backend
cd backend
python -m backend.app.ml.merge_datasets
python -m backend.app.ml.train_model
uvicorn backend.app.main:app --reload --port 8000

# Terminal 2 — Frontend
cd frontend
npm install && npm run dev
```

Open http://localhost:3000
