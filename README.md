# JobMatcher
React (Vite) frontend and FastAPI backend that ranks jobs against a PDF resume.

## Run
1. In MySQL: `CREATE DATABASE jobmatcherdb1;`
2. Backend:
       cd backend
       python -m venv venv
       venv\Scripts\activate
       pip install -r requirements.txt
       uvicorn app:app --reload
3. Frontend (new terminal, project root): `npm install` then `npm run dev`, then open http://localhost:5173

Admin login: `admin` / `admin123` (new databases only; set `ADMIN_PASSWORD` first to change it).

Optional environment variables: `DB_URL`, `SECRET_KEY` (keeps logins valid across restarts), `CORS_ORIGINS`, `VITE_API_URL`.

The first match downloads the language model, so it needs internet and takes longer.
