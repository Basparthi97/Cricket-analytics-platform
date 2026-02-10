@echo off
echo Starting Frontend...

if not exist node_modules (
    echo Installing dependencies...
    call npm install
    if %errorlevel% neq 0 (
        echo Failed to install dependencies
        exit /b %errorlevel%
    )
)

echo Starting Vite development server...
npm run dev
