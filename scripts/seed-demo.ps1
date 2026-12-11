# Seeds demo events with realistic, distinct start times. Needs the backend running.
# Usage: $env:ADMIN_PASSWORD = '...'; .\scripts\seed-demo.ps1
param(
    [string]$Base = 'http://localhost:8000',
    [string]$Email = 'admin@example.com',
    [string]$Password = $env:ADMIN_PASSWORD
)
$ErrorActionPreference = 'Stop'
if (-not $Password) { $Password = Read-Host 'Admin password' }

$login = Invoke-RestMethod "$Base/api/auth/login" -Method Post -ContentType 'application/json' -Body (@{ email = $Email; password = $Password } | ConvertTo-Json)
$headers = @{ Authorization = "Bearer $($login.access_token)" }

function At($days, $hour, $minute) {
    (Get-Date).Date.AddDays($days).AddHours($hour).AddMinutes($minute).ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ssZ')
}

$events = @(
    @{ code = 'ROCK-1'; name = 'Rock Night'; venue = 'Grand Arena'; category = 'concert'; starts_at = (At 14 20 0); price = 1499; seats_available = 120 },
    @{ code = 'JAZZ-1'; name = 'Jazz Evening'; venue = 'Blue Hall'; category = 'concert'; starts_at = (At 21 19 30); price = 899; seats_available = 60 },
    @{ code = 'PLAY-1'; name = 'Hamlet'; venue = 'City Theatre'; category = 'theatre'; starts_at = (At 30 18 45); price = 650; seats_available = 5 },
    @{ code = 'CONF-1'; name = 'Dev Conference'; venue = 'Expo Centre'; category = 'conference'; starts_at = (At 45 9 30); price = 4999; seats_available = 300 },
    @{ code = 'COMEDY-1'; name = 'Stand-up Saturday'; venue = 'Laugh Lounge'; category = 'comedy'; starts_at = (At 1 21 15); price = 499; seats_available = 40 },
    @{ code = 'SPORT-1'; name = 'City Derby Screening'; venue = 'Fan Park'; category = 'sports'; starts_at = (At 3 19 0); price = 299; seats_available = 18 },
    @{ code = 'WORK-1'; name = 'Design Systems Workshop'; venue = 'Studio 9'; category = 'workshop'; starts_at = (At 9 10 0); price = 2499; seats_available = 8 },
    @{ code = 'SUFI-1'; name = 'Sufi Night'; venue = 'Open Air Amphitheatre'; category = 'concert'; starts_at = (At 60 20 30); price = 799; seats_available = 200 }
)

# Windows PowerShell 5.1 can hand a JSON array back as ONE object; += flattens it either way.
$response = Invoke-RestMethod "$Base/api/events" -Headers $headers
$existing = @()
foreach ($item in $response) { $existing += $item }
foreach ($event in $events) {
    $match = $existing | Where-Object { $_.code -eq $event.code } | Select-Object -First 1
    if ($match) {
        $body = $event.Clone()
        $body.Remove('seats_available')
        Invoke-RestMethod "$Base/api/events/$($match.id)" -Method Put -Headers $headers -ContentType 'application/json' -Body ($body | ConvertTo-Json) | Out-Null
        "updated $($event.name)"
    } else {
        Invoke-RestMethod "$Base/api/events" -Method Post -Headers $headers -ContentType 'application/json' -Body ($event | ConvertTo-Json) | Out-Null
        "created $($event.name)"
    }
}
