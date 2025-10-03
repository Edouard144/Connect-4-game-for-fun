# Connect Four Backend (FastAPI)

## Quick start

```bash
# In a new terminal at project root
cd backend
python -m venv .venv
# Windows PowerShell
. .venv/Scripts/Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 5000
```

Frontend is already configured to call `http://localhost:5000` by default, or you can set `NEXT_PUBLIC_API_URL`.

## Endpoints
- GET `/new-game` → resets game
- POST `/move` { player: "X"|"O", column: number } → returns game state
- POST `/power-up` { player, type: "bomb"|"blocker", column } → returns game state
- GET `/scoreboard` → returns scoreboard

## Notes
- CORS is open for local dev. Tighten `allow_origins` in production.

