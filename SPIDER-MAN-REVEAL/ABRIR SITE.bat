@echo off
setlocal
cd /d "%~dp0"
start "SpiderMan Localhost" /min cmd /c "cd /d ""%~dp0"" && python -m http.server 5174 --bind 127.0.0.1"
timeout /t 2 /nobreak >nul
start "" "http://localhost:5174"
exit /b
