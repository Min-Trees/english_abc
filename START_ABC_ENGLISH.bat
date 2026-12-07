@echo off
title ABC English - One-Click Launcher
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0run.ps1" start
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERROR] Startup exited with code %ERRORLEVEL%.
    pause
)
