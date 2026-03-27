@echo off
echo Starting Mental Health AI Assistant...

set NODE_ENV=development
set VITE_API_BASE_URL=http://localhost:3000

echo Starting backend server...
start powershell -NoExit -Command "cd backend; node server.js"

echo Waiting for backend to start...
timeout /t 3 /nobreak >nul

echo Starting frontend server...
start powershell -NoExit -Command "cd code\ai-vue; node node_modules\vite\bin\vite.js"

echo All services started!
echo Backend: http://localhost:3000
echo Frontend: http://localhost:5173

pause
