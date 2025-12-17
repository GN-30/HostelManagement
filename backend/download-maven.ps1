param(
    [string]$ZipPath,
    [string]$Destination
)
try {
    if (-not (Test-Path -Path (Split-Path -Path $ZipPath -Parent))) {
        New-Item -ItemType Directory -Path (Split-Path -Path $ZipPath -Parent) -Force | Out-Null
    }
    Write-Host "Downloading Apache Maven to $ZipPath ..."
    Invoke-WebRequest -Uri 'https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.8.8/apache-maven-3.8.8-bin.zip' -OutFile $ZipPath -UseBasicParsing
    Write-Host "Extracting to $Destination ..."
    if (-not (Test-Path -Path $Destination)) { New-Item -ItemType Directory -Path $Destination -Force | Out-Null }
    Expand-Archive -Path $ZipPath -DestinationPath $Destination -Force
    exit 0
} catch {
    Write-Error "Failed to download or extract Maven: $_"
    exit 1
}
