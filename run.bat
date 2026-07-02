@echo off
echo ====================================================================
echo    AI TRAFFIC SIGNAL OPTIMIZATION SYSTEM - AUTO INSTALLER
echo ====================================================================
echo.

echo [1/3] Installing Python packages...
echo This may take a few minutes...
pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo ERROR: Failed to install packages
    pause
    exit /b 1
)
echo ✓ Packages installed successfully!
echo.

echo [2/3] Training AI models...
echo This will take 5-10 minutes...
python train_models.py
if %errorlevel% neq 0 (
    echo ERROR: Failed to train models
    pause
    exit /b 1
)
echo ✓ Models trained successfully!
echo.

echo [3/3] Starting the application...
echo.
echo ====================================================================
echo   Open your browser and go to: http://localhost:5000
echo ====================================================================
echo.
python app.py
pause
