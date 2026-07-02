@echo off
echo ====================================================================
echo    AI TRAFFIC SIGNAL - SIMPLIFIED VERSION (NO TRAINING NEEDED!)
echo ====================================================================
echo.

echo Installing only 3 simple packages...
pip install flask flask-cors numpy
echo.

echo ====================================================================
echo Starting the application...
echo Open your browser to: http://localhost:5000
echo ====================================================================
echo.

python app.py
pause
