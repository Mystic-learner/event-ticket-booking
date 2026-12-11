# Load with: . .\scripts\dev-helpers.ps1
function wf($p, $t) { $full = Join-Path $PWD $p; New-Item -Force -ItemType Directory (Split-Path -Parent $full) | Out-Null; $t = ($t -replace "`r`n", "`n"); if ($t.Length -gt 0 -and -not $t.EndsWith("`n")) { $t += "`n" }; [IO.File]::WriteAllText($full, $t) }
function cmt($s, $b) { $f = Join-Path $env:TEMP 'commitmsg.txt'; [IO.File]::WriteAllText($f, "$s`n`n$b`n`n`nCo-authored-by: Claude <noreply@anthropic.com>`n"); git commit -F $f --cleanup=verbatim }
function ok { if ($LASTEXITCODE -ne 0) { throw "step failed (exit $LASTEXITCODE)" } }
