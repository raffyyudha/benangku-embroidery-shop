@echo off
echo ================================================
echo    DEVITA ELECTRONICS - EXACT COPY WEBSITE
echo ================================================
echo.
echo Website ini adalah copy 100%% sama dengan asli
echo Sudah dirapikan untuk kemudahan editing
echo.
echo Starting local web server...
echo Website akan terbuka di: http://localhost:8080
echo.
echo Tekan Ctrl+C untuk stop server
echo ================================================
echo.

cd /d "%~dp0"
npx http-server -p 8080 -o

pause
