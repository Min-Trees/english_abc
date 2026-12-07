@echo off
title ABC English - Restore Full Database Snapshot
cd /d "%~dp0"
echo [INFO] Restoring full PostgreSQL database from database\abcenglish_full.sql...
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0run.ps1" import-db
pause
