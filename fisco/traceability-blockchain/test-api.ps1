# 区块链食品溯源系统 API 测试脚本
# 使用方法: .\test-api.ps1

$baseUrl = "http://localhost:10001"
$token = ""

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "区块链食品溯源系统 API 测试" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 测试1: 检查服务是否运行
Write-Host "1. 检查服务状态..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "$baseUrl/trace/getallfood" -Method GET -UseBasicParsing
    Write-Host "   ✓ 服务运行正常 (状态码: $($response.StatusCode))" -ForegroundColor Green
} catch {
    Write-Host "   ✗ 服务未运行或无法访问: $_" -ForegroundColor Red
    Write-Host "   请确保应用已启动在端口 10001" -ForegroundColor Yellow
    exit 1
}
Write-Host ""

# 测试2: 获取所有食品（公开接口）
Write-Host "2. 测试获取所有食品（公开接口）..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/trace/getallfood" -Method GET
    Write-Host "   ✓ 获取成功" -ForegroundColor Green
    Write-Host "   响应: $($response | ConvertTo-Json -Depth 3)" -ForegroundColor Gray
} catch {
    Write-Host "   ✗ 获取失败: $_" -ForegroundColor Red
}
Write-Host ""

# 测试3: 获取统计信息（公开接口）
Write-Host "3. 测试获取统计信息..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/statistics/overview" -Method GET
    Write-Host "   ✓ 获取成功" -ForegroundColor Green
    Write-Host "   统计信息: $($response | ConvertTo-Json -Depth 3)" -ForegroundColor Gray
} catch {
    Write-Host "   ✗ 获取失败: $_" -ForegroundColor Red
}
Write-Host ""

# 测试4: 用户登录
Write-Host "4. 测试用户登录..." -ForegroundColor Yellow
try {
    $body = @{
        username = "testuser"
        password = "testuser"
    }
    $response = Invoke-RestMethod -Uri "$baseUrl/user/login" -Method POST -Body $body -ContentType "application/x-www-form-urlencoded"
    if ($response.resp_code -eq 0) {
        $token = $response.datas
        Write-Host "   ✓ 登录成功" -ForegroundColor Green
        Write-Host "   Token: $($token.Substring(0, [Math]::Min(50, $token.Length)))..." -ForegroundColor Gray
    } else {
        Write-Host "   ✗ 登录失败: $($response.resp_msg)" -ForegroundColor Red
    }
} catch {
    Write-Host "   ✗ 登录失败: $_" -ForegroundColor Red
    Write-Host "   注意: 如果用户不存在，这是正常的（需要先创建用户）" -ForegroundColor Yellow
}
Write-Host ""

# 测试5: 分页获取食品列表
Write-Host "5. 测试分页获取食品列表..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/trace/foods?page=1&size=10" -Method GET
    Write-Host "   ✓ 获取成功" -ForegroundColor Green
    Write-Host "   响应: $($response | ConvertTo-Json -Depth 3)" -ForegroundColor Gray
} catch {
    Write-Host "   ✗ 获取失败: $_" -ForegroundColor Red
}
Write-Host ""

# 测试6: 搜索食品
Write-Host "6. 测试搜索食品..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/trace/search?keyword=test&page=1&size=10" -Method GET
    Write-Host "   ✓ 搜索成功" -ForegroundColor Green
    Write-Host "   响应: $($response | ConvertTo-Json -Depth 3)" -ForegroundColor Gray
} catch {
    Write-Host "   ✗ 搜索失败: $_" -ForegroundColor Red
}
Write-Host ""

# 测试7: 添加新食品（需要认证）
if ($token) {
    Write-Host "7. 测试添加新食品（需要认证）..." -ForegroundColor Yellow
    try {
        $headers = @{
            "Authorization" = "Bearer $token"
            "Content-Type" = "application/json"
        }
        $body = @{
            name = "测试食品"
            traceNumber = (Get-Random -Minimum 1000 -Maximum 9999)
            quality = 5
        } | ConvertTo-Json
        
        $response = Invoke-RestMethod -Uri "$baseUrl/trace/newfood" -Method POST -Headers $headers -Body $body
        if ($response.resp_code -eq 0) {
            Write-Host "   ✓ 添加成功" -ForegroundColor Green
            Write-Host "   溯源编号: $($response.datas)" -ForegroundColor Gray
        } else {
            Write-Host "   ✗ 添加失败: $($response.resp_msg)" -ForegroundColor Red
        }
    } catch {
        Write-Host "   ✗ 添加失败: $_" -ForegroundColor Red
    }
    Write-Host ""
}

# 测试8: 获取用户信息（需要认证）
if ($token) {
    Write-Host "8. 测试获取用户信息（需要认证）..." -ForegroundColor Yellow
    try {
        $headers = @{
            "Authorization" = "Bearer $token"
        }
        $response = Invoke-RestMethod -Uri "$baseUrl/user/info" -Method GET -Headers $headers
        if ($response.resp_code -eq 0) {
            Write-Host "   ✓ 获取成功" -ForegroundColor Green
            Write-Host "   用户信息: $($response | ConvertTo-Json -Depth 3)" -ForegroundColor Gray
        } else {
            Write-Host "   ✗ 获取失败: $($response.resp_msg)" -ForegroundColor Red
        }
    } catch {
        Write-Host "   ✗ 获取失败: $_" -ForegroundColor Red
    }
    Write-Host ""
}

# 测试9: 访问Swagger UI
Write-Host "9. 检查Swagger API文档..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "$baseUrl/swagger-ui.html" -Method GET -UseBasicParsing
    Write-Host "   ✓ Swagger UI 可访问" -ForegroundColor Green
    Write-Host "   访问地址: $baseUrl/swagger-ui.html" -ForegroundColor Gray
} catch {
    Write-Host "   ✗ Swagger UI 不可访问: $_" -ForegroundColor Red
}
Write-Host ""

# 测试10: 访问前端页面
Write-Host "10. 检查前端页面..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "$baseUrl/" -Method GET -UseBasicParsing
    Write-Host "   ✓ 前端页面可访问" -ForegroundColor Green
    Write-Host "   访问地址: $baseUrl/" -ForegroundColor Gray
} catch {
    Write-Host "   ✗ 前端页面不可访问: $_" -ForegroundColor Red
}
Write-Host ""

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "测试完成！" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "提示:" -ForegroundColor Yellow
Write-Host "- 如果某些测试失败，请检查应用日志" -ForegroundColor Yellow
Write-Host "- 确保MongoDB服务正在运行" -ForegroundColor Yellow
Write-Host "- 访问 http://localhost:10001/swagger-ui.html 查看API文档" -ForegroundColor Yellow

