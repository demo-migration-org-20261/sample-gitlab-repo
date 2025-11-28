# scripts/win-unset-proxy.ps1

Write-Host "Disabling system proxy..."

netsh winhttp reset proxy

$regPath = "HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings"
Set-ItemProperty -Path $regPath -Name ProxyEnable -Value 0

Write-Host "Proxy disabled."
