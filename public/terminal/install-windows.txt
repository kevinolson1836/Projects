# Installs or updates K-Square Terminal on Windows, then fetches the shared settings.
#   irm https://www.kevinolson.org/install | iex
# Saved hosts, logs and this computer's own settings are left alone. No administrator rights needed.
& {
    $ErrorActionPreference = 'Stop'
    $ProgressPreference = 'SilentlyContinue'
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
    $repo = if ($env:KSQ_REPO) { $env:KSQ_REPO } else { 'kevinolson1836/ksq-terminal' }
    $base = if ($env:KSQ_BASE) { $env:KSQ_BASE } else { "https://github.com/$repo/releases/latest/download" }
    $settings = if ($env:KSQ_SETTINGS) { $env:KSQ_SETTINGS } else { 'https://www.kevinolson.org/terminal/settings.json' }
    $file = 'ksq-windows-x64-setup.exe'

    if (Get-Process ksq -ErrorAction SilentlyContinue) {
        Write-Host 'K-Square Terminal is open. Close it, then run this again.' -ForegroundColor Yellow
        return
    }
    $tmp = Join-Path ([IO.Path]::GetTempPath()) ([Guid]::NewGuid())
    New-Item -ItemType Directory $tmp | Out-Null
    try {
        Write-Host "Downloading $file"
        Invoke-WebRequest "$base/$file" -OutFile "$tmp\$file" -UseBasicParsing
        Invoke-WebRequest "$base/SHA256SUMS" -OutFile "$tmp\SHA256SUMS" -UseBasicParsing
        $line = Get-Content "$tmp\SHA256SUMS" | Where-Object { ($_ -split '\s+\*?')[1] -eq $file }
        $want = "$line".Split(' ')[0]
        $got = (Get-FileHash "$tmp\$file" -Algorithm SHA256).Hash
        if (-not $want -or $want -ne $got) { throw "The download doesn't match its checksum, so nothing was installed." }
        $p = Start-Process "$tmp\$file" -ArgumentList '/S' -Wait -PassThru
        if ($p.ExitCode -ne 0) { throw "The installer stopped with code $($p.ExitCode)." }

        $config = Join-Path $env:APPDATA 'ksq-terminal'
        New-Item -ItemType Directory -Force $config | Out-Null
        try {
            Invoke-WebRequest $settings -OutFile "$config\shared.json" -UseBasicParsing
            Write-Host 'Fetched the shared settings. They apply the next time it starts.'
        } catch {
            Write-Host 'Could not fetch the shared settings, so yours stay as they are.'
        }
        Write-Host 'Installed. Find K-Square Terminal in the Start menu.' -ForegroundColor Green
    } finally {
        Remove-Item -Recurse -Force $tmp -ErrorAction SilentlyContinue
    }
}
