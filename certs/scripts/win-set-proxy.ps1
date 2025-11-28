# scripts/win-set-proxy.ps1

Write-Host "Enforcing system proxy for DLP..."

$proxy = "127.0.0.1:8888"

# Enable WinHTTP proxy
netsh winhttp set proxy $proxy

# Enable IE/Chrome/Edge proxy (they all use WinINET)
$regPath = "HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings"
Set-ItemProperty -Path $regPath -Name ProxyEnable -Value 1
Set-ItemProperty -Path $regPath -Name ProxyServer -Value $proxy

Write-Host "Proxy enabled: $proxy"
