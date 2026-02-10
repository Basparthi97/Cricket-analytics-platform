# Cricket Analytics Platform

This project consists of a FastAPI backend and a Vite/React frontend.

## How to Run

### Option 1: Using Batch Files (Windows)

#### **Backend**
Open a terminal in the root directory and run:
```cmd
cd backend
run_backend.bat
```

#### **Frontend**
Open a **separate** terminal in the root directory and run:
```cmd
cd frontend
run_frontend.bat
```

---

### Option 2: Manual Commands

#### **Backend**
1. `cd backend`
2. `python -m venv venv` (if not already created)
3. `venv\Scripts\activate`
4. `pip install -r requirements.txt`
5. `uvicorn main:app --reload --host 127.0.0.1 --port 8000`

#### **Frontend**
1. `cd frontend`
2. `npm install` (if node_modules not present)
3. `npm run dev`

---

## Access the App
- **Web UI:** [http://localhost:5173/](http://localhost:5173/)
- **API Docs:** [http://localhost:8000/docs](http://localhost:8000/docs)
