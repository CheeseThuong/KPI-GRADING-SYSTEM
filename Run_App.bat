@echo off
chcp 65001 >nul
REM ========================================
REM KPI Grading System - Auto Start Script
REM Dai hoc Thai Binh Duong
REM ========================================

echo.
echo ========================================
echo   KPI GRADING SYSTEM - AUTO START
echo   Dai hoc Thai Binh Duong
echo ========================================
echo.

REM Chuyen den thu muc hien tai (noi file BAT duoc chay)
cd /d "%~dp0"

echo [1/5] Kiem tra thu muc du an...
if not exist "package.json" (
    echo [X] Loi: Khong tim thay file package.json
    echo Vui long kiem tra duong dan thu muc!
    pause
    exit /b 1
)
echo [OK] Thu muc du an hop le!
echo.

echo [2/5] Kiem tra file .env...
if exist ".env" (
    echo [OK] File .env da ton tai!
    goto :env_ok
)

echo [!] File .env khong ton tai
echo [*] Dang tao file .env tu .env.example...

if not exist ".env.example" (
    echo [X] Loi: Khong tim thay file .env.example
    echo [i] Vui long tao file .env.example truoc
    pause
    exit /b 1
)

copy ".env.example" ".env" >nul 2>&1

if errorlevel 1 (
    echo [X] Loi: Khong the copy file .env.example
    echo [i] Vui long copy thu cong: copy .env.example .env
    pause
    exit /b 1
)

echo [OK] Da tao file .env thanh cong!
echo [i] LUU Y: Vui long kiem tra va cap nhat cau hinh trong file .env
echo     neu can thiet (MongoDB URI, Session Secret, etc.)
echo.

:env_ok
echo.

echo [3/5] Kiem tra Node.js va npm...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [X] Loi: Node.js chua duoc cai dat
    echo [i] Vui long cai dat Node.js tu: https://nodejs.org
    pause
    exit /b 1
)
echo [OK] Node.js: 
node --version
echo.

echo [4/5] Kiem tra dependencies...
if not exist "node_modules" (
    echo [!] Thu muc node_modules khong ton tai
    echo [*] Dang cai dat dependencies...
    call npm install
    if %errorlevel% neq 0 (
        echo [X] Loi khi cai dat dependencies
        pause
        exit /b 1
    )
    echo [OK] Cai dat dependencies thanh cong!
    echo.
)
echo.

echo [5/5] Kiem tra MongoDB...
REM Kiem tra neu MongoDB service co ton tai (chi tren Windows)
sc query MongoDB >nul 2>&1
if %errorlevel% equ 0 (
    REM Service ton tai, kiem tra trang thai
    sc query MongoDB | find "RUNNING" >nul
    if %errorlevel% neq 0 (
        echo [!] MongoDB service chua chay. Dang khoi dong...
        net start MongoDB >nul 2>&1
        if %errorlevel% neq 0 (
            echo [!] Khong the khoi dong MongoDB service
            echo [i] Vui long khoi dong MongoDB thu cong hoac su dung MongoDB Atlas
        ) else (
            echo [OK] MongoDB service da duoc khoi dong!
        )
        timeout /t 2 /nobreak >nul
    ) else (
        echo [OK] MongoDB service dang chay!
    )
) else (
    echo [i] MongoDB service khong ton tai hoac su dung MongoDB Atlas
    echo [i] Dam bao MongoDB dang chay hoac da cau hinh MongoDB Atlas trong .env
)
echo.

echo ========================================
echo  KHOI DONG SERVER
echo ========================================
echo  [i] De SEED du lieu moi, chay: npm run seed
echo  [i] Trinh duyet se tu dong mo: http://localhost:3000
echo ========================================
echo.

REM Chay ung dung Node.js trong che do nen
start /B npm start

REM Doi server khoi dong (7 giay)
echo Dang khoi dong server, vui long cho...
timeout /t 7 /nobreak >nul

echo.
echo ========================================
echo  [OK] SERVER DANG CHAY THANH CONG!
echo ========================================

REM Mo trinh duyet
echo [*] Mo trinh duyet...
timeout /t 2 /nobreak >nul
start http://localhost:3000
echo [OK] Trinh duyet da duoc mo!

REM Mo MongoDB Compass - Tim trong cac duong dan pho bien
echo.
echo [*] Tim va mo MongoDB Compass...
set "COMPASS_FOUND=0"

REM Phuong phap 1: Tim qua Start Menu shortcut (lien ket)
REM Tim trong Start Menu cua user hien tai
if exist "%APPDATA%\Microsoft\Windows\Start Menu\Programs\MongoDB Inc\MongoDB Compass.lnk" (
    echo [i] Tim thay shortcut trong Start Menu...
    start "" "%APPDATA%\Microsoft\Windows\Start Menu\Programs\MongoDB Inc\MongoDB Compass.lnk"
    echo [OK] MongoDB Compass da duoc mo qua Start Menu shortcut
    set "COMPASS_FOUND=1"
    timeout /t 2 /nobreak >nul
    goto :compass_done
)

REM Tim trong Start Menu cua tat ca nguoi dung
if exist "%ProgramData%\Microsoft\Windows\Start Menu\Programs\MongoDB Inc\MongoDB Compass.lnk" (
    echo [i] Tim thay shortcut trong Start Menu (All Users)...
    start "" "%ProgramData%\Microsoft\Windows\Start Menu\Programs\MongoDB Inc\MongoDB Compass.lnk"
    echo [OK] MongoDB Compass da duoc mo qua Start Menu shortcut
    set "COMPASS_FOUND=1"
    timeout /t 2 /nobreak >nul
    goto :compass_done
)

REM Phuong phap 2: Tim file .exe truc tiep - LocalAppData\Programs
if exist "%LOCALAPPDATA%\Programs\MongoDBCompass\MongoDBCompass.exe" (
    start "" "%LOCALAPPDATA%\Programs\MongoDBCompass\MongoDBCompass.exe" "mongodb://localhost:27017"
    echo [OK] MongoDB Compass da duoc mo tu: LocalAppData\Programs
    set "COMPASS_FOUND=1"
    goto :compass_done
)

REM Phuong phap 3: Tim file .exe - Program Files
if exist "%ProgramFiles%\MongoDB Compass\MongoDBCompass.exe" (
    start "" "%ProgramFiles%\MongoDB Compass\MongoDBCompass.exe" "mongodb://localhost:27017"
    echo [OK] MongoDB Compass da duoc mo tu: Program Files
    set "COMPASS_FOUND=1"
    goto :compass_done
)

REM Phuong phap 4: Tim file .exe - Program Files (x86)
if exist "%ProgramFiles(x86)%\MongoDB Compass\MongoDBCompass.exe" (
    start "" "%ProgramFiles(x86)%\MongoDB Compass\MongoDBCompass.exe" "mongodb://localhost:27017"
    echo [OK] MongoDB Compass da duoc mo tu: Program Files (x86)
    set "COMPASS_FOUND=1"
    goto :compass_done
)

:compass_done
if "%COMPASS_FOUND%"=="0" (
    echo [!] Khong tim thay MongoDB Compass
    echo.
    echo ========================================
    echo  HUONG DAN CAI DAT MONGODB COMPASS
    echo ========================================
    echo  MongoDB Compass la cong cu quan ly database truc quan
    echo.
    echo  Cach 1: Tai tu trang chinh thuc
    echo    ^> https://www.mongodb.com/try/download/compass
    echo.
    echo  Cach 2: Tai truc tiep phien ban Windows
    echo    ^> https://downloads.mongodb.com/compass/mongodb-compass-1.44.5-win32-x64.exe
    echo.
    echo  Sau khi cai dat, chay lai file nay de tu dong mo MongoDB Compass
    echo ========================================
)
echo.
echo ========================================
echo  [*] Server dang chay! Nhan Ctrl+C de dung
echo  [!] Luu y: Dung dong cua so nay!
echo ========================================
echo.

REM Giu cua so mo de xem logs
pause
