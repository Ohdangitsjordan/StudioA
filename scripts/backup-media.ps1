# Copies big media that GitHub doesn't store (videos/ and out/) to OneDrive.
# Only adds or updates files: deleting something here never deletes the backup.
# Run with: npm.cmd run backup
$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent
if (-not $env:OneDrive) { throw "OneDrive folder not found. Is OneDrive signed in?" }
$dest = Join-Path $env:OneDrive "Studio-A-media"

foreach ($folder in @("videos", "out")) {
  $src = Join-Path $root $folder
  if (-not (Test-Path $src)) { continue }
  Write-Host "Backing up $folder -> $dest\$folder"
  robocopy $src (Join-Path $dest $folder) /E /R:2 /W:5 /NP /NDL /NJH
  # robocopy exit codes 0-7 mean success, 8+ mean something failed.
  if ($LASTEXITCODE -ge 8) { throw "Backup of $folder failed (robocopy code $LASTEXITCODE)" }
}
Write-Host "Backup done: $dest"
exit 0
