# Run Agro Sense backend using the venv Python (so sklearn is available)
Set-Location $PSScriptRoot
Write-Host "Starting Agro Sense backend..."
& "$PSScriptRoot\venv\Scripts\python.exe" app.py
