@echo off
REM ==============================================================
REM  Signal & Audio Filter Studio — First Run Setup (Windows)
REM ==============================================================
echo.
echo  ============================================
echo   Signal ^& Audio Filter Studio — Setup
echo  ============================================
echo.

REM --- Backend Setup ---
echo [1/5] Creating Python virtual environment...
cd backend
python -m venv venv
call venv\Scripts\activate

echo [2/5] Installing Python dependencies...
pip install -r requirements.txt

echo [3/5] Creating backend .env from template...
if not exist .env (
    copy .env.example .env
    echo       Created backend\.env
) else (
    echo       backend\.env already exists, skipping
)

REM --- Frontend Setup ---
echo [4/5] Installing frontend dependencies...
cd ..\frontend
call npm install

echo [5/5] Creating frontend .env.local from template...
if not exist .env.local (
    copy .env.local.example .env.local
    echo       Created frontend\.env.local
) else (
    echo       frontend\.env.local already exists, skipping
)

cd ..

echo.
echo  ============================================
echo   Setup Complete!
echo  ============================================
echo.
echo   To start the backend:
echo     cd backend
echo     venv\Scripts\activate
echo     python main.py
echo.
echo   To start the frontend:
echo     cd frontend
echo     npm run dev
echo.
echo   Then open http://localhost:3000
echo  ============================================
