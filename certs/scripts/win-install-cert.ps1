# scripts/win-install-cert.ps1
param(
    [string]$CertPath = "..\agent\certs\rootCA.pem"
)

Write-Host "Installing Root CA into Trusted Root Store..."

$cert = New-Object System.Security.Cryptography.X509Certificates.X509Certificate2
$cert.Import($CertPath)

$store = New-Object System.Security.Cryptography.X509Certificates.X509Store(
    "Root", "LocalMachine"
)

$store.Open("ReadWrite")
$store.Add($cert)
$store.Close()

Write-Host "Root CA Installed Successfully."
