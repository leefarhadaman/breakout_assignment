# Breakout — Full-Stack Assignment

Both the **Backend** and **Frontend** assignments completed in a single repository.

```
Breakout_Assignment/
├── backend/     ← Python + FastAPI REST API
└── frontend/    ← React Native + Expo mobile dashboard
```

---

## Backend (Python + FastAPI)

REST API that powers Closira's enquiry-handling pipeline.

```bash
cd backend
python3 -m venv venv && source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
# API: http://localhost:8000
# Docs: http://localhost:8000/docs
```

**Run tests:**
```bash
pytest tests/ -v   # 36 tests, all passing
```

See [`backend/README.md`](backend/README.md) for full details.

---

## Frontend (React Native + Expo)

Mobile dashboard for business owners.

```bash
cd frontend
npm install
npx expo start
```

Press `i` for iOS Simulator, `a` for Android, or scan QR with Expo Go.

See [`frontend/README.md`](frontend/README.md) for full details.

---
