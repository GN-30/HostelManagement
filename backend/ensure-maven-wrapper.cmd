@echo off
REM Ensure Maven Wrapper runtime files exist by downloading them if missing.
mkdir "%~dp0.mvn\wrapper" 2>nul

if not exist "%~dp0.mvn\wrapper\maven-wrapper.jar" (
    echo Downloading maven-wrapper.jar...
    powershell -NoProfile -Command "Try { (New-Object System.Net.WebClient).DownloadFile('https://repo1.maven.org/maven2/org/apache/maven/wrapper/maven-wrapper/0.5.6/maven-wrapper-0.5.6.jar', '%~dp0.mvn\wrapper\maven-wrapper.jar'); exit 0 } Catch { Write-Error 'Download failed'; exit 1 }"
    if %errorlevel% neq 0 (
        echo Failed to download maven-wrapper.jar. Please ensure internet access or install Maven.
        exit /b 1
    )
)

if not exist "%~dp0.mvn\wrapper\maven-wrapper.properties" (
    echo Creating maven-wrapper.properties...
    echo distributionUrl=https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.8.8/apache-maven-3.8.8-bin.zip>"%~dp0.mvn\wrapper\maven-wrapper.properties"
)
exit /b 0
