#!/bin/bash
# 区块链食品溯源系统 API 测试脚本
# 使用方法: chmod +x test-api.sh && ./test-api.sh

BASE_URL="http://localhost:10001"
TOKEN=""

echo "========================================"
echo "区块链食品溯源系统 API 测试"
echo "========================================"
echo ""

# 测试1: 检查服务是否运行
echo "1. 检查服务状态..."
if curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/trace/getallfood" | grep -q "200"; then
    echo "   ✓ 服务运行正常"
else
    echo "   ✗ 服务未运行或无法访问"
    echo "   请确保应用已启动在端口 10001"
    exit 1
fi
echo ""

# 测试2: 获取所有食品（公开接口）
echo "2. 测试获取所有食品（公开接口）..."
RESPONSE=$(curl -s "$BASE_URL/trace/getallfood")
echo "   响应: $RESPONSE"
echo ""

# 测试3: 获取统计信息（公开接口）
echo "3. 测试获取统计信息..."
RESPONSE=$(curl -s "$BASE_URL/api/statistics/overview")
echo "   统计信息: $RESPONSE"
echo ""

# 测试4: 用户登录
echo "4. 测试用户登录..."
RESPONSE=$(curl -s -X POST "$BASE_URL/user/login" \
    -d "username=testuser&password=testuser" \
    -H "Content-Type: application/x-www-form-urlencoded")
TOKEN=$(echo $RESPONSE | grep -o '"datas":"[^"]*"' | cut -d'"' -f4)
if [ ! -z "$TOKEN" ]; then
    echo "   ✓ 登录成功"
    echo "   Token: ${TOKEN:0:50}..."
else
    echo "   ✗ 登录失败"
    echo "   注意: 如果用户不存在，这是正常的（需要先创建用户）"
fi
echo ""

# 测试5: 分页获取食品列表
echo "5. 测试分页获取食品列表..."
RESPONSE=$(curl -s "$BASE_URL/trace/foods?page=1&size=10")
echo "   响应: $RESPONSE"
echo ""

# 测试6: 搜索食品
echo "6. 测试搜索食品..."
RESPONSE=$(curl -s "$BASE_URL/trace/search?keyword=test&page=1&size=10")
echo "   响应: $RESPONSE"
echo ""

# 测试7: 添加新食品（需要认证）
if [ ! -z "$TOKEN" ]; then
    echo "7. 测试添加新食品（需要认证）..."
    TRACE_NUMBER=$((RANDOM % 9000 + 1000))
    RESPONSE=$(curl -s -X POST "$BASE_URL/trace/newfood" \
        -H "Authorization: Bearer $TOKEN" \
        -H "Content-Type: application/json" \
        -d "{\"name\":\"测试食品\",\"traceNumber\":$TRACE_NUMBER,\"quality\":5}")
    echo "   响应: $RESPONSE"
    echo ""
fi

# 测试8: 获取用户信息（需要认证）
if [ ! -z "$TOKEN" ]; then
    echo "8. 测试获取用户信息（需要认证）..."
    RESPONSE=$(curl -s -X GET "$BASE_URL/user/info" \
        -H "Authorization: Bearer $TOKEN")
    echo "   响应: $RESPONSE"
    echo ""
fi

# 测试9: 访问Swagger UI
echo "9. 检查Swagger API文档..."
if curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/swagger-ui.html" | grep -q "200"; then
    echo "   ✓ Swagger UI 可访问"
    echo "   访问地址: $BASE_URL/swagger-ui.html"
else
    echo "   ✗ Swagger UI 不可访问"
fi
echo ""

# 测试10: 访问前端页面
echo "10. 检查前端页面..."
if curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/" | grep -q "200"; then
    echo "   ✓ 前端页面可访问"
    echo "   访问地址: $BASE_URL/"
else
    echo "   ✗ 前端页面不可访问"
fi
echo ""

echo "========================================"
echo "测试完成！"
echo "========================================"
echo ""
echo "提示:"
echo "- 如果某些测试失败，请检查应用日志"
echo "- 确保MongoDB服务正在运行"
echo "- 访问 http://localhost:10001/swagger-ui.html 查看API文档"

