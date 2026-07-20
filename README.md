# KachraMitra ♻️

**An AI-powered waste management platform that helps waste pickers classify recyclable materials, get live price quotes, find nearby buyers, and track their earnings.**

Waste pickers photograph a material, a zero-shot CLIP model identifies it, and the platform quotes a per-kilogram price and CO₂ impact, matches them to scrap buyers within 5 km, and records every sale in a digital earnings ledger.

---

## Features

- **AI waste classification** — zero-shot image classification using OpenAI's CLIP model. Materials are defined as text prompts, so new categories can be added without retraining.
- **Live pricing & CO₂ impact** — each classified material returns its current per-kg rate and CO₂ offset from a rate-card table.
- **Nearest-buyer matching** — PostGIS geospatial queries find scrap buyers within a 5 km radius, sorted by distance.
- **Digital earnings ledger** — every completed sale is recorded with a frozen price snapshot; earnings and CO₂ saved are auto-calculated. Includes a monthly earnings chart.
- **Authentication & roles** — Supabase email/password auth with `picker` and `buyer` roles and row-level security.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React (Vite), Tailwind CSS, Recharts |
| **Backend** | FastAPI (Python) |
| **AI model** | CLIP (`openai/clip-vit-base-patch32`) via Hugging Face Transformers |
| **Database** | Supabase (PostgreSQL + PostGIS) |
| **Auth** | Supabase Auth |

---

## Architecture

```
React (Vite)  ──REST──►  FastAPI  ──►  CLIP (in-process inference)
                            │
                            └──►  Supabase (PostgreSQL + PostGIS, Auth)
```

The CLIP model is loaded once at backend startup and reused across requests. Geospatial matching and price/CO₂ lookups run in the database; the API layer orchestrates classification, pricing, buyer matching, and ledger writes.

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/classify` | Upload a waste image → returns `{ label, confidence, price_per_kg, co2_per_kg }` |
| `GET`  | `/buyers?lat=&lng=` | Returns buyers within 5 km, sorted by distance |
| `POST` | `/sale` | Records a sale → returns `{ material, weight_kg, price_per_kg, earnings, co2_saved_kg }` |
| `GET`  | `/ledger?picker_id=` | Returns a picker's past sales |

---

## Data Model

- **`users`** — shared identity with a `role` (`picker` / `buyer`), linked to Supabase Auth.
- **`buyers`** — buyer-only extension: shop location (`GEOGRAPHY` point) and accepted materials.
- **`material_prices`** — rate card: per-kg price and CO₂ value per material.
- **`waste_items`** — photo records with CLIP's predicted class and confidence.
- **`ledger_entries`** — completed sales with a **price snapshot** (the price is copied in, so historical earnings never change when the rate card is updated) and an auto-generated `earnings` column.

---

## Key Design Decisions

- **Zero-shot CLIP over a trained classifier** — no labelled dataset required; categories are text prompts, so new materials can be added by editing a list.
- **Price snapshotting** — the ledger copies the price at sale time rather than referencing the live rate, so past earnings remain accurate when prices change.
- **PostGIS with `ST_DWithin`** — the radius filter is index-accelerated, unlike a raw distance comparison.
- **Row-level security** — each user can only access their own rows (`owner_column = auth.uid()`), enforced at the database level.

---

## Local Setup

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
pip install fastapi uvicorn torch transformers pillow python-multipart supabase python-dotenv
```

Create `backend/.env`:

```
SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_service_role_key
```

Run:

```bash
uvicorn main:app --reload
```

### Frontend

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Run:

```bash
npm run dev
```

The app runs at `http://localhost:5173` and expects the backend at `http://127.0.0.1:8000`.

---

## Notes

- Material prices and CO₂ values are seeded as static rate-card data. A production version would pull live scrap rates from an external feed — the schema treats price as data, not code, so this requires no application changes.
- The CLIP model (~600 MB) loads at startup; the first run downloads and caches the weights.
