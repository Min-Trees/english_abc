# ============================================================
# ABC English - Quick Start & Full Database Restore Script
# Compatible with Windows PowerShell 5.1+ and PowerShell 7+
# ============================================================
param(
    [Parameter(Position = 0)]
    [ValidateSet("start", "stop", "status", "setup", "import-db", "help")]
    [string]$Action = "start",

    [switch]$ForceImportDb,
    [switch]$NoBrowser,
    [int]$FrontendPort = 3008
)

$ErrorActionPreference = "Continue"
$OutputEncoding = [System.Text.Encoding]::UTF8
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$PROJECT_ROOT = $PSScriptRoot
$FRONTEND_DIR = Join-Path $PROJECT_ROOT "frontend"
$BACKEND_DIR  = Join-Path $PROJECT_ROOT "backend"
$DB_DIR       = Join-Path $PROJECT_ROOT "database"
$DB_DUMP_FILE = Join-Path $DB_DIR "abcenglish_full.sql"
$FE_URL       = "http://localhost:$FrontendPort"

function Write-Step    { param([string]$Msg); Write-Host "[>>>] $Msg" -ForegroundColor Cyan }
function Write-Success { param([string]$Msg); Write-Host "[OK]  $Msg" -ForegroundColor Green }
function Write-Warn    { param([string]$Msg); Write-Host "[WARN] $Msg" -ForegroundColor Yellow }
function Write-Fail    { param([string]$Msg); Write-Host "[FAIL] $Msg" -ForegroundColor Red }

# ============================================================
# HELPERS: ENV FILE PARSING & SYNC
# ============================================================
function Read-EnvMap {
    param([string]$Path)
    $map = @{}
    if (Test-Path $Path) {
        Get-Content $Path -Encoding UTF8 | ForEach-Object {
            $line = $_.Trim()
            if ($line -and -not $line.StartsWith("#") -and $line -match "^([^=]+)=(.*)$") {
                $k = $matches[1].Trim()
                $v = $matches[2].Trim()
                $map[$k] = $v
            }
        }
    }
    return $map
}

function Sync-Environment {
    Write-Step "Checking environment configuration (.env)..."

    $frontendEnvPath = Join-Path $FRONTEND_DIR ".env"
    if (-not (Test-Path $frontendEnvPath)) {
        $frontendEnvContent = @"
REACT_APP_API_URL=http://localhost:8085/api
REACT_APP_WS_URL=http://localhost:8085
PORT=$FrontendPort
"@
        Set-Content -Path $frontendEnvPath -Value $frontendEnvContent -Encoding UTF8
        Write-Success "Created $frontendEnvPath"
    }

    $rootEnvPath    = Join-Path $PROJECT_ROOT ".env"
    $backendEnvPath = Join-Path $BACKEND_DIR ".env"
    $rootMap        = Read-EnvMap $rootEnvPath

    if (-not (Test-Path $backendEnvPath)) {
        $groqKey = if ($rootMap.ContainsKey("GROQ_API_KEY") -and $rootMap["GROQ_API_KEY"]) {
            $rootMap["GROQ_API_KEY"]
        } else {
            "your_groq_api_key_here"
        }
        $dbUrl = if ($rootMap.ContainsKey("DB_URL") -and $rootMap["DB_URL"]) {
            $rootMap["DB_URL"]
        } else {
            "jdbc:postgresql://nozomi.proxy.rlwy.net:27045/railway?sslmode=require"
        }
        $dbUser = if ($rootMap.ContainsKey("DB_USERNAME") -and $rootMap["DB_USERNAME"]) {
            $rootMap["DB_USERNAME"]
        } else {
            "postgres"
        }
        $dbPass = if ($rootMap.ContainsKey("DB_PASSWORD") -and $rootMap["DB_PASSWORD"]) {
            $rootMap["DB_PASSWORD"]
        } else {
            "dvKuJgcYddEcHoulSzQwagkyUBVOMEWH"
        }
        $jwtSecret = if ($rootMap.ContainsKey("JWT_SECRET") -and $rootMap["JWT_SECRET"]) {
            $rootMap["JWT_SECRET"]
        } else {
            "abcEnglishSecretKey2024VeryLongAndSecureKeyForJWTSigning"
        }

        $backendEnvContent = @"
PORT=8085
GROQ_API_KEY=$groqKey
GROQ_API_MODEL=qwen/qwen3.8-27b
GROQ_WHISPER_MODEL=whisper-large-v3-turbo
DB_URL=$dbUrl
DB_USERNAME=$dbUser
DB_PASSWORD=$dbPass
JWT_SECRET=$jwtSecret
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=noreply@example.com
MAIL_PASSWORD=your_email_password
REDIS_HOST=localhost
REDIS_PORT=6379
APP_BASE_URL=http://localhost:3008
"@
        Set-Content -Path $backendEnvPath -Value $backendEnvContent -Encoding UTF8
        Write-Success "Created $backendEnvPath"
    } else {
        Write-Success "Found $backendEnvPath"
    }
}

function Load-BackendEnvToProcess {
    $map = Read-EnvMap (Join-Path $BACKEND_DIR ".env")
    foreach ($k in $map.Keys) {
        [Environment]::SetEnvironmentVariable($k, $map[$k], "Process")
    }
    return $map
}

# ============================================================
# PREREQUISITES
# ============================================================
function Check-Prerequisites {
    Write-Step "Checking prerequisites (Node.js, Java, Maven)..."

    $nodeVer = node --version 2>$null
    if (-not $nodeVer) {
        Write-Fail "Node.js is not installed. Please install Node.js 18+."
        return $false
    }
    Write-Success "Node.js: $nodeVer"

    $javaCmd = Get-Command "java" -ErrorAction SilentlyContinue
    if (-not $javaCmd) {
        Write-Fail "Java 17+ is not installed or not in PATH."
        return $false
    }
    $javaOut = @(& cmd /c "java -version 2>&1")
    $javaVer = if ($javaOut.Count -gt 0) { "$($javaOut[0])" } else { $javaCmd.Source }
    Write-Success "Java: $javaVer"

    $mvnCmd = Get-Command "mvn" -ErrorAction SilentlyContinue
    if (-not $mvnCmd) {
        Write-Fail "Apache Maven is not installed or not in PATH."
        return $false
    }
    $mvnOut = @(& cmd /c "mvn -version 2>&1")
    $mvnVer = if ($mvnOut.Count -gt 0) { "$($mvnOut[0])" } else { $mvnCmd.Source }
    Write-Success "Maven: $mvnVer"

    return $true
}

# ============================================================
# POSTGRESQL LOCATE & AUTO-RESTORE DATABASE
# ============================================================
function Find-PsqlExecutable {
    $cmd = Get-Command "psql" -ErrorAction SilentlyContinue
    if ($cmd) { return $cmd.Source }

    $pgRoots = @(
        "C:\Program Files\PostgreSQL",
        "C:\Program Files (x86)\PostgreSQL"
    )
    foreach ($root in $pgRoots) {
        if (Test-Path $root) {
            $candidates = Get-ChildItem -Path $root -Directory -ErrorAction SilentlyContinue |
                Sort-Object {
                    if ($_.Name -match '^\d+') { [int]$matches[0] } else { 0 }
                } -Descending
            foreach ($dir in $candidates) {
                $psql = Join-Path $dir.FullName "bin\psql.exe"
                if (Test-Path $psql) { return $psql }
            }
        }
    }
    return $null
}

function Ensure-PostgresService {
    $svc = Get-Service -Name "*postgres*" -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($svc) {
        if ($svc.Status -ne "Running") {
            Write-Step "Starting PostgreSQL service ($($svc.Name))..."
            try {
                Start-Service -Name $svc.Name -ErrorAction Stop
                Start-Sleep -Seconds 2
                Write-Success "PostgreSQL service started."
            } catch {
                Write-Warn "Could not start service automatically (try running as Administrator): $($_.Exception.Message)"
            }
        } else {
            Write-Success "PostgreSQL service ($($svc.Name)): Running"
        }
    }
}

function Parse-DbConfig {
    $envMap = Read-EnvMap (Join-Path $BACKEND_DIR ".env")
    $dbUrl  = if ($envMap.ContainsKey("DB_URL"))      { $envMap["DB_URL"] }      else { "jdbc:postgresql://localhost:5432/abcenglish" }
    $dbUser = if ($envMap.ContainsKey("DB_USERNAME")) { $envMap["DB_USERNAME"] } else { "postgres" }
    $dbPass = if ($envMap.ContainsKey("DB_PASSWORD")) { $envMap["DB_PASSWORD"] } else { "postgres" }
    # Railway sometimes exposes DATABASE_URL (postgresql://user:pass@host:port/db)
    if (-not $envMap.ContainsKey("DB_URL") -and $envMap.ContainsKey("DATABASE_URL")) {
        $dbUrl = $envMap["DATABASE_URL"]
    }

    $pgHost = "localhost"
    $pgPort = "5432"
    $dbName = "abcenglish"
    # Strip JDBC prefix and query params, then parse [user:pass@]host:port/db
    $clean = $dbUrl -replace '^jdbc:postgresql://', '' -replace '^postgresql://', ''
    $clean = ($clean -split '\?')[0]
    if ($clean -match '^(?:([^:@/]+):([^@/]+)@)?([^:/]+):(\d+)/([^/?]+)') {
        if ($matches[1]) { $dbUser = $matches[1] }
        if ($matches[2]) { $dbPass = $matches[2] }
        $pgHost = $matches[3]
        $pgPort = $matches[4]
        $dbName = $matches[5]
    } else {
        Write-Warn "Could not parse DB_URL '$dbUrl'; falling back to ${pgHost}:${pgPort}/${dbName}."
    }
    return @{
        Host     = $pgHost
        Port     = $pgPort
        Database = $dbName
        User     = $dbUser
        Password = $dbPass
        Url      = $dbUrl
    }
}

function Ensure-Database {
    param([switch]$ForceImport)

    Write-Step "Checking PostgreSQL database & seed data..."
    Ensure-PostgresService

    $psql = Find-PsqlExecutable
    if (-not $psql) {
        Write-Warn "psql.exe not found in PATH or C:\Program Files\PostgreSQL. Skipping automated SQL dump import (Spring Boot SeedDataImporter will still run if needed)."
        return $true
    }

    $cfg = Parse-DbConfig
    $env:PGPASSWORD = $cfg.Password

    Write-Step "Target DB from backend\.env: $($cfg.Host):$($cfg.Port)/$($cfg.Database) (user '$($cfg.User)')"

    # Verify PostgreSQL connectivity (connect directly to target DB; Railway proxy exposes only that DB)
    $null = & $psql -U $cfg.User -h $cfg.Host -p $cfg.Port -d $cfg.Database -tAc "SELECT 1;" 2>$null
    if ($LASTEXITCODE -ne 0) {
        Write-Fail "Cannot connect to PostgreSQL at $($cfg.Host):$($cfg.Port)/$($cfg.Database) as user '$($cfg.User)'. Check DB_URL / DB_USERNAME / DB_PASSWORD in backend\.env."
        Write-Warn "If using Railway, DB_URL must be: jdbc:postgresql://<proxy-domain>:<proxy-port>/railway?sslmode=require (or postgres.railway.internal:5432 when backend runs inside Railway)."
        return $false
    }

    # Ensure target database exists (local PostgreSQL only; Railway already provides 'railway' DB)
    $isLocalDb = ($cfg.Host -eq "localhost" -or $cfg.Host -eq "127.0.0.1")
    $createdNew = $false
    if ($isLocalDb) {
        $dbExists = & $psql -U $cfg.User -h $cfg.Host -p $cfg.Port -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='$($cfg.Database)';" 2>$null
        if ($dbExists.Trim() -ne "1") {
            Write-Step "Creating database '$($cfg.Database)'..."
            & $psql -U $cfg.User -h $cfg.Host -p $cfg.Port -d postgres -c "CREATE DATABASE $($cfg.Database) WITH ENCODING 'UTF8';"
            if ($LASTEXITCODE -ne 0) {
                Write-Fail "Failed to create database '$($cfg.Database)'."
                return $false
            }
            $createdNew = $true
            Write-Success "Created database '$($cfg.Database)'."
        }
    }

    # Check if database already has vocabulary data
    $vocabCountRaw = & $psql -U $cfg.User -h $cfg.Host -p $cfg.Port -d $cfg.Database -tAc "SELECT COUNT(*) FROM vocabulary_words;" 2>$null
    $vocabCount = 0
    if ($LASTEXITCODE -eq 0 -and ($vocabCountRaw.Trim() -match '^\d+$')) {
        $vocabCount = [int]$vocabCountRaw.Trim()
    }

    $needImport = $ForceImport -or $createdNew -or ($vocabCount -eq 0)

    if ($needImport) {
        if (-not (Test-Path $DB_DUMP_FILE)) {
            Write-Warn "Dump file not found: $DB_DUMP_FILE. Spring Boot will seed basic data on boot."
            return $true
        }

        if ($ForceImport -and $vocabCount -gt 0) {
            Write-Warn "Force re-importing full database from database\abcenglish_full.sql..."
        } else {
            Write-Step "Database is empty/fresh -> Importing full dataset from database\abcenglish_full.sql..."
        }

        & $psql -U $cfg.User -h $cfg.Host -p $cfg.Port -d $cfg.Database -v ON_ERROR_STOP=1 -q -f $DB_DUMP_FILE | Out-Null
        if ($LASTEXITCODE -ne 0) {
            Write-Fail "Database restore encountered an error."
            return $false
        }

        $summary = & $psql -U $cfg.User -h $cfg.Host -p $cfg.Port -d $cfg.Database -tAc "SELECT (SELECT count(*) FROM vocabulary_words) || ' vocab | ' || (SELECT count(*) FROM courses) || ' courses | ' || (SELECT count(*) FROM lessons) || ' lessons | ' || (SELECT count(*) FROM exercise_questions) || ' questions | ' || (SELECT count(*) FROM users) || ' users';" 2>$null
        Write-Success "Full database restored: $($summary.Trim())"
    } else {
        Write-Success "Database '$($cfg.Database)' is ready ($vocabCount vocabulary words already loaded). Run '.\run.ps1 import-db' to restore snapshot anytime."
    }

    return $true
}

# ============================================================
# DEPENDENCIES & PORT MANAGEMENT
# ============================================================
function Install-Dependencies {
    Write-Step "Installing frontend npm dependencies (first-time setup)..."
    Push-Location $FRONTEND_DIR
    try {
        & cmd /c "npm install"
        if ($LASTEXITCODE -eq 0) {
            Write-Success "Frontend dependencies installed."
        } else {
            Write-Warn "npm install returned non-zero exit code ($LASTEXITCODE)."
        }
    } finally {
        Pop-Location
    }
}

function Kill-Ports {
    Write-Step "Clearing ports 8085 (Backend) and $FrontendPort (Frontend)..."
    foreach ($port in @(8085, $FrontendPort)) {
        $pids = @()
        try {
            $pids = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue |
                Select-Object -ExpandProperty OwningProcess -Unique
        } catch { }

        if (-not $pids) {
            $lines = netstat -ano 2>$null | Select-String ":$port\s+.*LISTENING"
            foreach ($line in $lines) {
                $parts = ($line.Line.Trim()) -split '\s+'
                if ($parts[-1] -match '^\d+$') { $pids += [int]$parts[-1] }
            }
        }

        foreach ($procId in ($pids | Select-Object -Unique)) {
            if ($procId -and $procId -ne 0) {
                try {
                    Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue
                    Write-Success "  Stopped PID $procId on port $port"
                } catch { }
            }
        }
    }
    Start-Sleep -Seconds 1
}

function Stop-All {
    Write-Step "Stopping ABC English services..."
    Kill-Ports

    Get-Process -Name "node", "java" -ErrorAction SilentlyContinue | ForEach-Object {
        try {
            $cmd = (Get-CimInstance Win32_Process -Filter "ProcessId=$($_.Id)" -ErrorAction SilentlyContinue).CommandLine
            if ($cmd -and ($cmd -match "abc-english|abcenglish") -and ($cmd -match "spring-boot|react-scripts")) {
                Stop-Process -Id $_.Id -Force -ErrorAction SilentlyContinue
                Write-Success "  Stopped $($_.ProcessName) PID $($_.Id)"
            }
        } catch { }
    }
    Write-Success "All ABC English services stopped."
}

function Test-HttpOk {
    param([string]$Url)
    try {
        $resp = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 5 -ErrorAction Stop
        return ($resp.StatusCode -ge 200 -and $resp.StatusCode -lt 400)
    } catch {
        return $false
    }
}

function Show-Status {
    $beUp = Test-HttpOk "http://localhost:8085/api/health"
    $feUp = Test-HttpOk $FE_URL

    Write-Host ""
    if ($beUp) { Write-Success "Backend  (http://localhost:8085/api): RUNNING" }
    else       { Write-Warn    "Backend  (http://localhost:8085/api): STOPPED / STARTING" }

    if ($feUp) { Write-Success "Frontend ($FE_URL):     RUNNING" }
    else       { Write-Warn    "Frontend ($FE_URL):     STOPPED / STARTING" }
    Write-Host ""
}

# ============================================================
# START BACKEND & FRONTEND
# ============================================================
function Clear-MavenStatus {
    $statusDir = Join-Path $BACKEND_DIR "target\maven-status"
    if (Test-Path $statusDir) {
        Remove-Item -Recurse -Force $statusDir -ErrorAction SilentlyContinue
        Write-Success "Cleared stale Maven mojo status ($statusDir)."
    }
}

function Start-Backend {
    Write-Step "Starting Backend (Spring Boot on port 8085)..."
    Clear-MavenStatus
    $envMap = Load-BackendEnvToProcess
    if ($envMap.ContainsKey("GROQ_API_KEY") -and $envMap["GROQ_API_KEY"] -ne "your_groq_api_key_here") {
        Write-Success "GROQ_API_KEY loaded from backend\.env"
    } else {
        Write-Warn "GROQ_API_KEY is using placeholder (AI endpoints will use offline fallback)."
    }

    $beCmd = "Set-Location '$BACKEND_DIR'; Get-Content .env -Encoding UTF8 | ForEach-Object { if (`$_ -match '^([^=#]+)=(.*)$') { [Environment]::SetEnvironmentVariable(`$matches[1].Trim(), `$matches[2].Trim(), 'Process') } }; mvn spring-boot:run"
    $null = Start-Process powershell.exe -WorkingDirectory $BACKEND_DIR -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-Command", $beCmd -PassThru -WindowStyle Normal

    Write-Step "Waiting for Backend API health (http://localhost:8085/api/health)..."
    $maxWait = 120
    $waited  = 0
    while ($waited -lt $maxWait) {
        if (Test-HttpOk "http://localhost:8085/api/health") {
            Write-Success "Backend is UP and healthy! (${waited}s)"
            return $true
        }
        Start-Sleep -Seconds 3
        $waited += 3
        Write-Host "  Waiting for Backend... (${waited}/${maxWait}s)" -ForegroundColor DarkGray
    }
    Write-Warn "Backend is taking longer than expected; check the Backend terminal window."
    return $false
}

function Start-Frontend {
    Write-Step "Starting Frontend (React on port $FrontendPort)..."
    $feCmd = "Set-Location '$FRONTEND_DIR'; `$env:PORT='$FrontendPort'; `$env:BROWSER='none'; npx cross-env PORT=$FrontendPort react-scripts start"
    $null = Start-Process powershell.exe -WorkingDirectory $FRONTEND_DIR -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-Command", $feCmd -PassThru -WindowStyle Normal

    Write-Step "Waiting for Frontend dev server ($FE_URL)..."
    $maxWait = 90
    $waited  = 0
    while ($waited -lt $maxWait) {
        if (Test-HttpOk $FE_URL) {
            Write-Success "Frontend is UP and ready! (${waited}s)"
            return $true
        }
        Start-Sleep -Seconds 3
        $waited += 3
        Write-Host "  Waiting for Frontend... (${waited}/${maxWait}s)" -ForegroundColor DarkGray
    }
    Write-Warn "Frontend is still compiling; check the Frontend terminal window."
    return $false
}

function Start-All {
    Write-Host ""
    Write-Host "======================================================" -ForegroundColor Cyan
    Write-Host "  ABC ENGLISH - ONE-CLICK STARTUP" -ForegroundColor Cyan
    Write-Host "======================================================" -ForegroundColor Cyan
    Write-Host ""

    if (-not (Check-Prerequisites)) { return }
    Clear-MavenStatus
    Sync-Environment

    if (-not (Ensure-Database -ForceImport:$ForceImportDb)) {
        Write-Fail "Database initialization failed. Startup aborted."
        return
    }

    if (-not (Test-Path (Join-Path $FRONTEND_DIR "node_modules"))) {
        Install-Dependencies
    }

    Kill-Ports

    $beReady = Start-Backend
    $feReady = Start-Frontend

    Write-Host ""
    Write-Host "======================================================" -ForegroundColor Green
    Write-Host "  ABC ENGLISH IS READY!" -ForegroundColor Green
    Write-Host "======================================================" -ForegroundColor Green
    Write-Host "  Frontend : $FE_URL"
    Write-Host "  Backend  : http://localhost:8085/api"
    Write-Host "  Demo Admin   : admin / admin123"
    Write-Host "  Demo Student : student / student123"
    Write-Host "======================================================" -ForegroundColor Green
    Write-Host ""

    Show-Status

    if (-not $NoBrowser -and $feReady) {
        Write-Step "Opening $FE_URL in default browser..."
        Start-Process $FE_URL
    }
}

# ============================================================
# MAIN DISPATCH
# ============================================================
switch ($Action) {
    "start"     { Start-All }
    "stop"      { Stop-All }
    "status"    { Show-Status }
    "setup"     {
        if (-not (Check-Prerequisites)) { return }
        Clear-MavenStatus
        Sync-Environment
        Ensure-Database -ForceImport:$ForceImportDb | Out-Null
        if (-not (Test-Path (Join-Path $FRONTEND_DIR "node_modules"))) { Install-Dependencies }
    }
    "import-db" {
        Sync-Environment
        Ensure-Database -ForceImport | Out-Null
    }
    default {
        Write-Host ""
        Write-Host "Usage: .\run.ps1 [start|stop|status|setup|import-db] [-ForceImportDb] [-NoBrowser] [-FrontendPort 3008]"
        Write-Host "  start      - Setup env, auto-import DB if empty, start BE+FE, open browser"
        Write-Host "  import-db  - Force restore full PostgreSQL snapshot (database\abcenglish_full.sql)"
        Write-Host "  stop       - Stop Backend (8085) and Frontend ($FrontendPort)"
        Write-Host "  status     - Check Backend & Frontend health"
        Write-Host "  setup      - Setup .env, DB, and npm dependencies without starting servers"
        Write-Host ""
    }
}
