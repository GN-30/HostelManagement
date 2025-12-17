@echo off
echo Starting Hostel Management Backend...
echo.
echo Make sure:
echo 1. MySQL is running
echo 2. Database 'hostel_management' exists
echo 3. MySQL username/password in application.properties is correct
echo.
cd /d "%~dp0"
cd /d "%~dp0"

REM Prefer system Maven if available
where mvn >nul 2>&1
if %errorlevel%==0 goto USE_SYSTEM_MVN

REM If an extracted Maven distribution already exists, use it
if exist "%~dp0.mvn\wrapper\apache-maven-3.8.8\bin\mvn.cmd" goto USE_LOCAL_MVN

REM Attempt to download and extract Maven using PowerShell helper
echo Attempting to download Apache Maven locally...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0download-maven.ps1" "%~dp0.mvn\wrapper\apache-maven-3.8.8-bin.zip" "%~dp0.mvn\wrapper"
if %errorlevel% neq 0 goto FAIL_PREPARE_MVN

if exist "%~dp0.mvn\wrapper\apache-maven-3.8.8\bin\mvn.cmd" goto USE_LOCAL_MVN

goto FAIL_PREPARE_MVN

:USE_SYSTEM_MVN
echo Using system Maven (mvn)...
mvn clean spring-boot:run
goto :eof

:USE_LOCAL_MVN
echo Using bundled/downloaded Maven...
call "%~dp0.mvn\wrapper\apache-maven-3.8.8\bin\mvn.cmd" clean spring-boot:run
goto :eof

:FAIL_PREPARE_MVN
echo Failed to prepare a local Maven. Install Maven manually or ensure internet access and re-run.
exit /b 1

