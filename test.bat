@echo off
echo Current directory: %CD%
echo.
echo Checking files:
if exist ".env" (echo [OK] .env found) else (echo [X] .env NOT found)
if exist ".env.example" (echo [OK] .env.example found) else (echo [X] .env.example NOT found)
echo.
dir /b .env*
pause
