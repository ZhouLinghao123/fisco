# 启动应用脚本
# 使用方法: .\start-app.ps1

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "启动区块链食品溯源系统" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 检查Java版本
Write-Host "检查Java版本..." -ForegroundColor Yellow
$javaVersion = java -version 2>&1 | Select-String "version"
if ($javaVersion) {
    Write-Host "  $javaVersion" -ForegroundColor Green
} else {
    Write-Host "  ✗ 未找到Java，请先安装Java 17或更高版本" -ForegroundColor Red
    exit 1
}
Write-Host ""

# 检查jar文件
$jarFile = "target\traceability-service-1.0.0.jar"
if (-not (Test-Path $jarFile)) {
    Write-Host "JAR文件不存在，尝试编译..." -ForegroundColor Yellow
    if (Test-Path "mvnw.cmd") {
        Write-Host "使用Maven包装器编译..." -ForegroundColor Yellow
        .\mvnw.cmd clean package -DskipTests
        if ($LASTEXITCODE -ne 0) {
            Write-Host "编译失败！" -ForegroundColor Red
            exit 1
        }
    } else {
        Write-Host "未找到Maven包装器，请手动编译项目" -ForegroundColor Red
        exit 1
    }
}

# 检查端口是否被占用
Write-Host "检查端口10001..." -ForegroundColor Yellow
$portInUse = Get-NetTCPConnection -LocalPort 10001 -ErrorAction SilentlyContinue
if ($portInUse) {
    Write-Host "  ⚠ 端口10001已被占用" -ForegroundColor Yellow
    Write-Host "  请先停止占用该端口的进程，或修改application.yml中的端口配置" -ForegroundColor Yellow
    $response = Read-Host "是否继续？(y/n)"
    if ($response -ne "y") {
        exit 0
    }
} else {
    Write-Host "  ✓ 端口10001可用" -ForegroundColor Green
}
Write-Host ""

# 启动应用
Write-Host "启动应用..." -ForegroundColor Yellow
Write-Host "应用将在 http://localhost:10001 启动" -ForegroundColor Cyan
Write-Host "按 Ctrl+C 停止应用" -ForegroundColor Yellow
Write-Host ""

java -jar $jarFile

