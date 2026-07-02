@echo off
echo ====================================================================
echo    FIXING INSTALLATION FOR PYTHON 3.13
echo ====================================================================
echo.

echo Step 1: Upgrading pip...
python -m pip install --upgrade pip
echo.

echo Step 2: Installing packages one by one...
echo.

echo Installing numpy...
pip install numpy
echo.

echo Installing pandas...
pip install pandas
echo.

echo Installing scikit-learn...
pip install scikit-learn
echo.

echo Installing flask and flask-cors...
pip install flask flask-cors
echo.

echo Installing matplotlib...
pip install matplotlib
echo.

echo Installing gymnasium (modern gym replacement)...
pip install gymnasium
echo.

echo Installing tensorflow...
pip install tensorflow
echo.

echo ====================================================================
echo    INSTALLATION COMPLETE!
echo ====================================================================
echo.
echo Now run: python train_models.py
echo.
pause
