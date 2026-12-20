@echo off
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0Start-Daybook.ps1"
if errorlevel 1 (
  echo.
  echo Daybook could not start. Review the error above.
  pause
)
