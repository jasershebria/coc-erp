@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is not installed. Install Node 22 LTS from https://nodejs.org && pause && exit /b 1)
node -v
if not exist node_modules\.bin\ng.cmd (
  echo Installing packages...
  call npm ci || (echo Install failed. && pause && exit /b 1)
)
call npm start -- --open
pause
