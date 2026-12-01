# Maiyemed 本地启动脚本
# 用法：右键「使用 PowerShell 运行」，或在项目根目录执行：.\start-dev.ps1
# 可选参数：
#   -NoBrowser   不自动打开浏览器
#   -Port 5173   指定端口（需与 server 一致）

param(
  [switch]$NoBrowser,
  [int]$Port = 5173
)

$ErrorActionPreference = "Stop"
Set-Location -Path $PSScriptRoot

$publicUrl = "http://localhost:$Port/"
$adminUrl = "http://localhost:$Port/admin"

Write-Host ""
Write-Host "Maiyemed 麦叶医疗 · 本地开发启动" -ForegroundColor Cyan
Write-Host ("-" * 48)

# 确保本地 tsx / npm 可用（Cursor 内置 node 兜底）
$cursorHelper = Join-Path $env:LOCALAPPDATA "Programs\cursor\resources\app\resources\helpers"
if (Test-Path $cursorHelper) {
  $env:Path = "$cursorHelper;" + $env:Path
}

if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
  Write-Host "未找到 npm，请先安装 Node.js 或确认 PATH。" -ForegroundColor Red
  exit 1
}

# 释放占用端口的旧进程
try {
  $owners = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue |
    Select-Object -ExpandProperty OwningProcess -Unique
  foreach ($procId in $owners) {
    if ($procId) {
      Write-Host "结束占用端口 $Port 的进程 PID=$procId"
      Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue
    }
  }
  if ($owners) { Start-Sleep -Seconds 1 }
} catch {
  # 忽略查询失败
}

Write-Host "前台  $publicUrl"
Write-Host "工作台 $adminUrl"
Write-Host "按 Ctrl+C 停止服务"
Write-Host ("-" * 48)
Write-Host ""

if (-not $NoBrowser) {
  Start-Job -ScriptBlock {
    param($Url, $WaitPort)
    for ($i = 0; $i -lt 40; $i++) {
      try {
        $tcp = New-Object System.Net.Sockets.TcpClient
        $tcp.Connect("127.0.0.1", $WaitPort)
        $tcp.Close()
        Start-Process $Url
        return
      } catch {
        Start-Sleep -Milliseconds 500
      }
    }
  } -ArgumentList $adminUrl, $Port | Out-Null
}

npm run dev
