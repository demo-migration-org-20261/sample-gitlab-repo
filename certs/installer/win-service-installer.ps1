# installer/win-service-installer.ps1
# Install DLP Agent as Windows Service

param(
  [string]$ServiceName = "DlpAgent",
  [string]$DisplayName = "DLP Proxy Agent",
  [string]$ExePath = "C:\Program Files\SecureAgent\dlp-agent.exe"
)

Write-Host "Installing service $ServiceName at $ExePath"

if (-Not (Test-Path $ExePath)) {
  Write-Host "ERROR: Exe not found at $ExePath"
  exit 1
}

# Create service
sc.exe create $ServiceName binPath= "`"$ExePath`"" start= auto DisplayName= "$DisplayName"

# Start service
sc.exe start $ServiceName

Write-Host "Service installed and started."
