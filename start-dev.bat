@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Maiyemed 本地开发
echo.
echo 正在启动 Maiyemed（前台 + 配置工作台）...
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0start-dev.ps1" %*
if errorlevel 1 pause
