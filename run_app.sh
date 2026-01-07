#!/bin/bash
# ========================================
# KPI Grading System - Auto Start Script
# Đại học Thái Bình Dương
# For Linux/Mac
# ========================================

echo ""
echo "========================================"
echo "   KPI GRADING SYSTEM - AUTO START"
echo "   Dai hoc Thai Binh Duong"
echo "========================================"
echo ""

# Chuyển đến thư mục hiện tại (nơi file script được chạy)
cd "$(dirname "$0")"

echo "[1/5] Kiem tra thu muc du an..."
if [ ! -f "package.json" ]; then
    echo "❌ Loi: Khong tim thay file package.json"
    echo "Vui long kiem tra duong dan thu muc!"
    exit 1
fi
echo "✅ Thu muc du an hop le!"
echo ""

echo "[2/5] Kiem tra file .env..."
if [ ! -f ".env" ]; then
    echo "⚠️  Khong tim thay file .env"
    if [ -f ".env.example" ]; then
        echo "📋 Dang sao chep .env.example thanh .env..."
        cp ".env.example" ".env"
        echo "✅ Da tao file .env thanh cong!"
        echo "💡 LUU Y: Vui long kiem tra va cap nhat cau hinh trong file .env"
        echo "   neu can thiet (MongoDB URI, Session Secret, etc.)"
        echo ""
        read -p "Nhan Enter de tiep tuc..."
    else
        echo "❌ Loi: Khong tim thay file .env.example"
        echo "💡 Vui long tao file .env voi cau hinh phu hop"
        exit 1
    fi
else
    echo "✅ File .env da ton tai!"
fi
echo ""

echo "[3/5] Kiem tra Node.js va npm..."
if ! command -v node &> /dev/null; then
    echo "❌ Loi: Node.js chua duoc cai dat"
    echo "💡 Vui long cai dat Node.js tu: https://nodejs.org"
    exit 1
fi
echo "✅ Node.js: $(node --version)"
echo ""

echo "[4/5] Kiem tra dependencies..."
if [ ! -d "node_modules" ]; then
    echo "⚠️  Thu muc node_modules khong ton tai"
    echo "📦 Dang cai dat dependencies..."
    npm install
    if [ $? -ne 0 ]; then
        echo "❌ Loi khi cai dat dependencies"
        exit 1
    fi
    echo "✅ Cai dat dependencies thanh cong!"
    echo ""
fi
echo ""

echo "[5/5] Kiem tra MongoDB..."
# Kiểm tra MongoDB có đang chạy không
if pgrep -x "mongod" > /dev/null; then
    echo "✅ MongoDB dang chay!"
elif systemctl is-active --quiet mongod 2>/dev/null; then
    echo "✅ MongoDB service dang chay!"
else
    echo "⚠️  Khong tim thay MongoDB dang chay"
    echo "💡 Vui long:"
    echo "   - Khoi dong MongoDB: sudo systemctl start mongod (Linux)"
    echo "   - Hoac: brew services start mongodb-community (Mac)"
    echo "   - Hoac su dung MongoDB Atlas (cloud) trong file .env"
    echo ""
    read -p "Nhan Enter neu ban da cau hinh MongoDB Atlas..."
fi
echo ""

echo "========================================"
echo "  🚀 KHOI DONG SERVER"
echo "========================================"
echo "  💡 De SEED du lieu moi, chay: npm run seed"
echo "  🌐 Server se chay tai: http://localhost:3000"
echo "========================================"
echo ""

# Khởi động server
echo "Dang khoi dong server..."
npm start &

# Lưu PID của process
SERVER_PID=$!

# Đợi server khởi động
sleep 5

echo ""
echo "========================================"
echo "  ✅ SERVER DANG CHAY THANH CONG!"
echo "========================================"
echo "  🌐 Truy cap: http://localhost:3000"
echo "  📝 Nhan Ctrl+C de dung server"
echo "========================================"
echo ""

# Mở trình duyệt (tùy theo hệ điều hành)
if [[ "$OSTYPE" == "darwin"* ]]; then
    # Mac OS
    open http://localhost:3000 2>/dev/null
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    # Linux
    if command -v xdg-open &> /dev/null; then
        xdg-open http://localhost:3000 2>/dev/null
    elif command -v gnome-open &> /dev/null; then
        gnome-open http://localhost:3000 2>/dev/null
    fi
fi

# Giữ script chạy và hiển thị logs
wait $SERVER_PID
