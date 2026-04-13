# 🤖 AI Smart Attendance System

A production-grade, full-stack face-recognition attendance platform built with **Next.js**, **FastAPI**, and **DeepFace**.

---

## 📁 Project Structure

```
smart-attendance/
├── frontend/               # Next.js app (Vercel-deployable)
│   ├── app/
│   │   ├── page.tsx        # Landing page
│   │   ├── home/           # Live camera + auto-recognition
│   │   ├── students/       # Student roster grid
│   │   ├── attendance/     # History table with filters
│   │   └── register/       # Multi-step registration flow
│   ├── components/
│   │   ├── Navbar.tsx      # Top navigation
│   │   ├── CameraFeed.tsx  # Reusable camera component
│   │   └── Toast.tsx       # Notification system
│   └── lib/
│       └── api.ts          # Centralized API client
│
└── backend/                # FastAPI server (Render-deployable)
    ├── main.py             # App entry point + CORS
    ├── database/
    │   └── db.py           # SQLite ORM models + session
    ├── models/
    │   └── schemas.py      # Pydantic request/response types
    ├── routes/
    │   ├── students.py     # POST /register, GET /students
    │   ├── recognition.py  # POST /recognize
    │   └── attendance.py   # GET /attendance
    └── services/
        ├── face_service.py      # DeepFace ML logic
        └── attendance_service.py # Business logic
```

---

## 🚀 Quick Start

### Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env: set FRONTEND_URL=http://localhost:3000

# Run
uvicorn main:app --reload --port 8000
```

Visit: http://localhost:8000/docs for interactive API docs.

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env.local
# Edit .env.local: NEXT_PUBLIC_API_URL=http://localhost:8000

# Run
npm run dev
```

Visit: http://localhost:3000

---

## 🌐 API Endpoints

| Method | Endpoint               | Description                         |
|--------|------------------------|-------------------------------------|
| POST   | `/students/register`   | Register student with face image    |
| GET    | `/students/`           | List all students                   |
| GET    | `/students/{id}`       | Get single student                  |
| GET    | `/students/image/{id}` | Serve student face image            |
| DELETE | `/students/{id}`       | Remove student                      |
| POST   | `/recognize`           | Identify face + mark attendance     |
| GET    | `/attendance/`         | List records (with filters)         |
| GET    | `/attendance/today`    | Today's summary                     |
| GET    | `/health`              | Liveness probe                      |

---

## ☁️ Deployment

### Frontend → Vercel

1. Push `frontend/` to a GitHub repo
2. Import project in [vercel.com](https://vercel.com)
3. Add environment variable: `NEXT_PUBLIC_API_URL` = your backend URL
4. Deploy

### Backend → Render

1. Push `backend/` to a GitHub repo
2. Create a new **Web Service** on [render.com](https://render.com)
3. Set:
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn main:app --host 0.0.0.0 --port $PORT`
4. Add env var: `FRONTEND_URL` = your Vercel URL
5. Add a **Disk** (1 GB) mounted at `/opt/render/project/src/uploads`

Alternatively, use the included `render.yaml` for one-click deploy.

---

## ⚙️ Configuration

| Variable           | Location       | Default                   | Description                  |
|--------------------|----------------|---------------------------|------------------------------|
| `NEXT_PUBLIC_API_URL` | frontend `.env.local` | `http://localhost:8000` | Backend API URL |
| `FRONTEND_URL`     | backend `.env` | `http://localhost:3000`   | CORS allowed origin          |
| `ENV`              | backend `.env` | `development`             | Runtime environment          |

---

## 🧠 ML Pipeline

1. Frame arrives as base64 JPEG from browser
2. Decoded to NumPy array + resized to ≤480×360
3. DeepFace checks for a face (opencv detector)
4. FaceNet embeddings extracted for each registered student
5. Cosine distance computed — threshold: **0.40**
6. Best match (lowest distance) returned
7. Attendance marked once per student per day (DB unique constraint)

---

## 🔒 Error Handling

- Camera permission denied → user-friendly error with retry button
- No face in frame → returns `"No face detected"` without crashing
- Invalid base64 → `422 Unprocessable Entity` with clear message
- Duplicate student ID → `409 Conflict`
- Missing registered images → skipped gracefully
- DB race conditions → handled via `IntegrityError` rollback

---

## 🛠 Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Frontend | Next.js 14, React, TypeScript       |
| Styling  | Tailwind CSS, Framer Motion         |
| Backend  | FastAPI, Uvicorn                    |
| ML       | DeepFace (FaceNet model)            |
| Database | SQLite via SQLAlchemy               |
| Deploy   | Vercel (FE) + Render (BE)           |
