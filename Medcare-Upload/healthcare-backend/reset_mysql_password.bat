@echo off
:: Run this file as Administrator to reset MySQL root password
echo ============================================
echo  MedCare HMS - MySQL Root Password Reset
echo ============================================
echo.

set NEW_PASS=MedCare@2026
set MYSQL_BIN=C:\Program Files\MySQL\MySQL Server 8.0\bin
set DATA_DIR=C:\ProgramData\MySQL\MySQL Server 8.0
set INIT_FILE=%DATA_DIR%\mysql_reset.sql

:: Write the reset SQL
echo ALTER USER 'root'@'localhost' IDENTIFIED BY '%NEW_PASS%'; > "%INIT_FILE%"
echo FLUSH PRIVILEGES; >> "%INIT_FILE%"
echo.
echo [1/4] Reset SQL written to: %INIT_FILE%

:: Stop MySQL
echo [2/4] Stopping MySQL80...
net stop MySQL80
timeout /t 3 /nobreak > nul

:: Start with init-file
echo [3/4] Applying password reset...
"%MYSQL_BIN%\mysqld.exe" --defaults-file="%DATA_DIR%\my.ini" --init-file="%INIT_FILE%" --console
timeout /t 8 /nobreak > nul
taskkill /F /IM mysqld.exe > nul 2>&1
timeout /t 2 /nobreak > nul

:: Restart normally
echo [4/4] Starting MySQL normally...
net start MySQL80
timeout /t 3 /nobreak > nul

:: Delete the reset file
del "%INIT_FILE%" > nul 2>&1

echo.
echo ============================================
echo  Done! New root password: %NEW_PASS%
echo  Now update .env: DB_PASSWORD=MedCare@2026
echo  Then run: node setup.js
echo ============================================
pause
