@echo off
echo Updating backup time from 02:00 AM to 22:00 PM...

:: Update the task schedule
schtasks /change /tn "Inventory Management Backup" /st 22:00

if %ERRORLEVEL% EQU 0 (
    echo Backup time updated successfully to 22:00 PM
) else (
    echo Failed to update backup time. Please check if the task exists.
)

pause 