# 心理健康AI助手 - 开发环境启动脚本
# 同时启动前端和后端服务

Write-Host "Starting Mental Health AI Assistant..." -ForegroundColor Green

# 设置环境变量
$env:NODE_ENV = "development"
$env:VITE_API_BASE_URL = "http://localhost:3000"

# 获取当前脚本所在目录
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $scriptPath

# 启动后端服务
Write-Host "Starting backend server..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'backend'; node server.js" -WindowStyle Normal

# 等待后端启动
Write-Host "Waiting for backend to start (3 seconds)..." -ForegroundColor Yellow
Start-Sleep -Seconds 3

# 启动前端服务
Write-Host "Starting frontend server..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'code\ai-vue'; node node_modules\vite\bin\vite.js" -WindowStyle Normal

Write-Host "All services started!" -ForegroundColor Green
Write-Host "Backend: http://localhost:3000" -ForegroundColor Blue
Write-Host "Frontend: http://localhost:5173" -ForegroundColor Blue
Write-Host "`nTip: Closing this window will not stop the services. Please close the PowerShell windows manually." -ForegroundColor Gray

# 保持窗口打开
Read-Host "Press Enter to close this window"
