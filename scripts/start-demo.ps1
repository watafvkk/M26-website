# Jalankan server demo M26 + Cloudflare Tunnel (link publik untuk client)
# Usage: .\scripts\start-demo.ps1

$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
Set-Location $ProjectRoot

$Port = 3000
$BindHost = "0.0.0.0"

function Get-LocalIp {
    (Get-NetIPAddress -AddressFamily IPv4 |
        Where-Object { $_.IPAddress -notlike "127.*" -and $_.PrefixOrigin -ne "WellKnown" } |
        Select-Object -First 1 -ExpandProperty IPAddress)
}

Write-Host ""
Write-Host "=== M26 Demo Server ===" -ForegroundColor Cyan
Write-Host ""

$conn = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
if ($conn) {
    $pidListen = ($conn | Select-Object -First 1).OwningProcess
    Write-Host "Port $Port dipakai PID $pidListen - menghentikan..." -ForegroundColor Yellow
    Stop-Process -Id $pidListen -Force -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 2
}

$localIp = Get-LocalIp
if ($localIp) {
    $lanUrl = "http://${localIp}:${Port}"
} else {
    $lanUrl = "(IP LAN tidak terdeteksi)"
}

Write-Host "Memulai Next.js di ${BindHost}:${Port}..." -ForegroundColor Green
$devJob = Start-Job -ScriptBlock {
    param($root, $port, $hostName)
    Set-Location $root
    npx next dev -H $hostName -p $port 2>&1
} -ArgumentList $ProjectRoot, $Port, $BindHost

Start-Sleep -Seconds 10

$ready = $false
for ($i = 0; $i -lt 30; $i++) {
    try {
        $r = Invoke-WebRequest -Uri "http://127.0.0.1:${Port}/demo" -UseBasicParsing -TimeoutSec 3
        if ($r.StatusCode -eq 200) { $ready = $true; break }
    } catch {
        Start-Sleep -Seconds 2
    }
}

if (-not $ready) {
    Write-Host "Server belum merespons. Cek log: Receive-Job -Id $($devJob.Id)" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Server lokal siap." -ForegroundColor Green
Write-Host "  Panduan demo : http://127.0.0.1:${Port}/demo" -ForegroundColor White
Write-Host "  Jaringan LAN  : ${lanUrl}/demo" -ForegroundColor White
Write-Host "    (client harus satu WiFi/LAN yang sama)" -ForegroundColor DarkGray
Write-Host ""

$tunnelUrl = $null
$cf = Get-Command cloudflared -ErrorAction SilentlyContinue
if ($cf) {
    Write-Host "Membuka Cloudflare Tunnel (link publik HTTPS)..." -ForegroundColor Green
    $tunnelLog = Join-Path $ProjectRoot ".demo-tunnel.log"
    if (Test-Path $tunnelLog) { Remove-Item $tunnelLog -Force }

    $null = Start-Job -ScriptBlock {
        param($port, $log)
        & cloudflared tunnel --url "http://127.0.0.1:$port" 2>&1 | Tee-Object -FilePath $log
    } -ArgumentList $Port, $tunnelLog

    for ($i = 0; $i -lt 45; $i++) {
        Start-Sleep -Seconds 2
        if (Test-Path $tunnelLog) {
            $content = Get-Content $tunnelLog -Raw -ErrorAction SilentlyContinue
            if ($content -match "(https://[a-z0-9-]+\.trycloudflare\.com)") {
                $tunnelUrl = $Matches[1]
                break
            }
        }
    }
}

$baseUrl = if ($tunnelUrl) { $tunnelUrl } else { $lanUrl }
$linkCustomer = "$baseUrl/"
$linkAdmin = "$baseUrl/admin/login"

$infoPath = Join-Path $ProjectRoot "DEMO-LINK.txt"
@"
M26 Racing Jogja - Link Demo
Dibuat: $(Get-Date -Format 'yyyy-MM-dd HH:mm')

=== KIRIM 2 LINK INI KE CLIENT ===

1. PEMBELI (Homepage + login/daftar dari menu akun):
$linkCustomer

2. ADMIN Owner & Staff (login panel admin):
$linkAdmin

Alternatif LAN (WiFi sama):
  Pembeli : ${lanUrl}/
  Admin   : ${lanUrl}/admin/login

Akun Owner:
  owner@m26racing.id / M26Admin2024!

Akun Staff:
  staff@m26racing.id / Staff2024!

Pembeli baru: daftar sendiri di homepage -> menu akun -> Login -> tab Daftar
"@ | Set-Content -Path $infoPath -Encoding UTF8

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "2 LINK UNTUK CLIENT:" -ForegroundColor Yellow
Write-Host ""
Write-Host "1. PEMBELI (Homepage):" -ForegroundColor White
Write-Host "   $linkCustomer" -ForegroundColor Green
Write-Host ""
Write-Host "2. ADMIN (Owner & Staff):" -ForegroundColor White
Write-Host "   $linkAdmin" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Info lengkap: DEMO-LINK.txt" -ForegroundColor DarkGray
Write-Host "Tekan Ctrl+C untuk menghentikan." -ForegroundColor DarkGray
Write-Host ""

try {
    Receive-Job -Job $devJob -Wait
} finally {
    Get-Job | Stop-Job -ErrorAction SilentlyContinue
    Get-Job | Remove-Job -Force -ErrorAction SilentlyContinue
}
