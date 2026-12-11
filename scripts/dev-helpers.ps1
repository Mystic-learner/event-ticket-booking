# Load from the repo root with: . .\scripts\dev-helpers.ps1
$global:Root = (git rev-parse --show-toplevel).Trim()
function wf($p, $t) { $full = Join-Path $PWD $p; New-Item -Force -ItemType Directory (Split-Path -Parent $full) | Out-Null; $t = ($t -replace "`r`n", "`n"); if ($t.Length -gt 0 -and -not $t.EndsWith("`n")) { $t += "`n" }; [IO.File]::WriteAllText($full, $t) }
function ok { if ($LASTEXITCODE -ne 0) { throw "step failed (exit $LASTEXITCODE)" } }
function stage { git -C $global:Root add -A }
function cmt($s, $b) { $f = Join-Path $env:TEMP 'commitmsg.txt'; [IO.File]::WriteAllText($f, "$s`n`n$b`n`n`nCo-authored-by: Claude <noreply@anthropic.com>`n"); git -C $global:Root commit -F $f --cleanup=verbatim }
function lint {
  Push-Location "$global:Root/backend"
  try { black -q .; ok; ruff check --fix -q .; ok } finally { Pop-Location }
}
# Commits a RED step only if the target tests fail for a behavioural reason.
function red($target, $s, $b) {
  lint
  Push-Location "$global:Root/backend"
  try { $out = pytest $target -q --tb=short 2>&1 | Out-String; $code = $LASTEXITCODE } finally { Pop-Location }
  Write-Host "`n===== RED: $s =====" -ForegroundColor Yellow
  Write-Host $out
  if ($code -eq 0) { throw 'expected RED but the tests passed' }
  if ($out -match 'ModuleNotFoundError|ImportError|SyntaxError|errors? during collection') { throw 'RED failed for the wrong reason (import or collection error)' }
  stage; cmt $s $b
}
# Commits a GREEN or REFACTOR step only if the whole suite and linters pass.
function green($s, $b) {
  lint
  Push-Location "$global:Root/backend"
  try { pytest -q --tb=short; ok } finally { Pop-Location }
  stage; cmt $s $b
}
# Installs runtime packages and appends only the newly installed pins to requirements.txt.
function dep($pkgs, $s, $b) {
  Push-Location "$global:Root/backend"
  try {
    $known = @(Get-Content requirements.txt) + @(Get-Content requirements-dev.txt)
    pip install @pkgs; ok
    $new = @(pip freeze | Where-Object { $_ -notin $known })
    if ($new.Count -gt 0) { Add-Content -Encoding ascii requirements.txt $new }
  } finally { Pop-Location }
  stage; cmt $s $b
}
