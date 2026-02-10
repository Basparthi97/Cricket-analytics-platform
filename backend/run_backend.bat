@echo off
echo Creating virtual environment...

REM Check if 'py' launcher is available
py --version >nul 2>&1
if %errorlevel% equ 0 (
    set PYTHON_CMD=py
) else (
    set PYTHON_CMD=python
)

echo Using Python command: %PYTHON_CMD%
%PYTHON_CMD% -m venv venv
if %errorlevel% neq 0 (
    echo Failed to create venv. 
    echo If you see a Microsoft Store error, please try turning off the "App execution aliases" for Python in Windows Settings, or install Python from python.org and ensure "Add to PATH" is checked.
    exit /b %errorlevel%
)

echo Activating venv...
call venv\Scripts\activate.bat

echo Installing requirements...
pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo Failed to install requirements
    exit /b %errorlevel%
)

echo Running server...
uvicorn main:app --reload --host 127.0.0.1 --port 8000
