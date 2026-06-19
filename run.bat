@echo off
cd /d "%~dp0"
echo Installing dependencies...
call npm install
echo.
echo Before start make sure XAMPP/MySQL is running and database.sql is imported.
echo.
echo Starting project...
call npm start
pause
