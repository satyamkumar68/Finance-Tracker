@echo off
title Finance Tracker
echo ================================
echo   Finance Tracker - Dev Server
echo ================================
echo.

:: Check if node_modules exists
if not exist "node_modules" (
    echo Installing dependencies...
    npm install
    echo.
)

echo Starting dev server...
echo Open http://localhost:5173 in your browser
echo Press Ctrl+C to stop
echo.
npm run dev
pause

