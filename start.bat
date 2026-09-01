@echo off
echo Starting HireArchy Ecosystem...

:: Start the Python FastAPI Backend in a new command window
echo Starting Backend...
start "HireArchy Backend" cmd /k "cd backend && .\venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000"

:: Wait a couple of seconds to ensure the backend spins up
timeout /t 3 /nobreak >nul

:: Start the React Frontend in a new command window
echo Starting Frontend...
start "HireArchy Frontend" cmd /k "cd frontend && npm run dev"

echo Both servers are starting in separate windows!
echo Once they load, your browser should open or you can visit http://localhost:5173/
pause
