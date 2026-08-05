# PowerShell launcher for Bloom Filter Spring Boot Backend
$ErrorActionPreference = "Stop"

$MavenPath = "C:\Users\Sankey\.m2\wrapper\dists\apache-maven-3.9.6-bin\439sdfsg2nbdob9ciift5h5nse\apache-maven-3.9.6\bin\mvn.cmd"

if (Test-Path $MavenPath) {
    Write-Host "Starting Spring Boot Backend using Maven..." -ForegroundColor Cyan
    Set-Location -Path "$PSScriptRoot\backend"
    & $MavenPath spring-boot:run
} else {
    Write-Host "Starting Spring Boot Backend using system mvn..." -ForegroundColor Cyan
    Set-Location -Path "$PSScriptRoot\backend"
    mvn spring-boot:run
}
