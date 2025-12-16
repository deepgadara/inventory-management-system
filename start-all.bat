@echo off
title Inventory Management System Startup

:: Check if XAMPP is installed
if not exist "C:\xampp\xampp-control.exe" (
    echo XAMPP is not installed at C:\xampp
    echo Please install XAMPP at the default location
    pause
    exit
)

:: Start XAMPP services silently without showing windows
start /min /B "" "C:\xampp\xampp-control.exe" -startApache
timeout /t 5 /nobreak > nul
start /min /B "" "C:\xampp\xampp-control.exe" -startMySQL

:: Wait for XAMPP services to start
timeout /t 10 /nobreak > nul

:: Start the Next.js project in a completely hidden window
cd /d "%~dp0"
start /min /B "" cmd /c "npm run dev"

:: Wait for Next.js to start
timeout /t 5 /nobreak > nul

:: Open Chrome with the application URL
start chrome http://localhost:3000

:: Exit the script immediately
exit 