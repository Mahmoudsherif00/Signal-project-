#!/usr/bin/env bash
# ==============================================================
#  Signal & Audio Filter Studio — First Run Setup (Linux/Mac)
# ==============================================================
set -e

echo ""
echo " ============================================"
echo "  Signal & Audio Filter Studio — Setup"
echo " ============================================"
echo ""

# --- Backend Setup ---
echo "[1/5] Creating Python virtual environment..."
cd backend
python3 -m venv venv
source venv/bin/activate

echo "[2/5] Installing Python dependencies..."
pip install -r requirements.txt

echo "[3/5] Creating backend .env from template..."
if [ ! -f .env ]; then
    cp .env.example .env
    echo "      Created backend/.env"
else
    echo "      backend/.env already exists, skipping"
fi

# --- Frontend Setup ---
echo "[4/5] Installing frontend dependencies..."
cd ../frontend
npm install

echo "[5/5] Creating frontend .env.local from template..."
if [ ! -f .env.local ]; then
    cp .env.local.example .env.local
    echo "      Created frontend/.env.local"
else
    echo "      frontend/.env.local already exists, skipping"
fi

cd ..

echo ""
echo " ============================================"
echo "  Setup Complete!"
echo " ============================================"
echo ""
echo "  To start the backend:"
echo "    cd backend"
echo "    source venv/bin/activate"
echo "    python main.py"
echo ""
echo "  To start the frontend:"
echo "    cd frontend"
echo "    npm run dev"
echo ""
echo "  Then open http://localhost:3000"
echo " ============================================"
