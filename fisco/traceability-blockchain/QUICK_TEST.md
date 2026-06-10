# 快速测试指南

## 🚀 快速启动

### Windows
```powershell
# 1. 启动应用
.\start-app.ps1

# 2. 在另一个终端运行测试
.\test-api.ps1
```

### Linux/Mac
```bash
# 1. 启动应用
java -jar target/traceability-service-1.0.0.jar

# 2. 在另一个终端运行测试
chmod +x test-api.sh
./test-api.sh
```

## 📝 快速测试清单

### 1. 基础功能测试（5分钟）

#### ✅ 前端页面
1. 打开浏览器访问: `http://localhost:10001/`
2. 检查页面是否正常加载
3. 检查食品列表是否显示

#### ✅ 公开API
```bash
# 测试获取所有食品
curl http://localhost:10001/trace/getallfood

# 测试统计信息
curl http://localhost:10001/api/statistics/overview
```

#### ✅ Swagger文档
访问: `http://localhost:10001/swagger-ui.html`
- 检查页面是否加载
- 查看API列表

### 2. 认证功能测试（5分钟）

#### ✅ 用户登录
```bash
curl -X POST "http://localhost:10001/user/login" \
  -d "username=testuser&password=testuser" \
  -H "Content-Type: application/x-www-form-urlencoded"
```

**注意**: 
- 如果返回"用户不存在"，这是正常的（需要先创建用户）
- 保存返回的token用于后续测试

#### ✅ 使用Token访问受保护接口
```bash
# 替换YOUR_TOKEN为实际token
curl "http://localhost:10001/user/info" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 3. 核心功能测试（10分钟）

#### ✅ 添加食品
```bash
curl -X POST "http://localhost:10001/trace/newfood" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "测试食品",
    "traceNumber": 12345,
    "quality": 5
  }'
```

#### ✅ 查看溯源信息
```bash
curl "http://localhost:10001/trace/getTraceInfo?traceNumber=12345" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

#### ✅ 分页和搜索
```bash
# 分页查询
curl "http://localhost:10001/trace/foods?page=1&size=10"

# 搜索
curl "http://localhost:10001/trace/search?keyword=测试&page=1&size=10"
```

## 🎯 预期结果

### 成功标志
- ✅ 前端页面正常显示
- ✅ API返回200状态码
- ✅ 响应包含`resp_code: 0`
- ✅ Swagger UI可以访问

### 常见问题

#### 问题1: 服务无法启动
**解决方案**:
- 检查端口10001是否被占用
- 检查Java版本（需要17+）
- 查看控制台错误信息

#### 问题2: MongoDB连接失败
**解决方案**:
- 确保MongoDB服务运行
- 检查`application.yml`中的MongoDB配置
- 如果MongoDB不可用，某些功能可能受限，但基础功能仍可用

#### 问题3: 用户登录失败
**解决方案**:
- 这是正常的，如果用户不存在
- 系统使用模拟用户，需要区块链服务支持
- 可以跳过登录测试，直接测试公开接口

#### 问题4: 区块链服务调用失败
**解决方案**:
- 这是正常的，如果区块链服务不可用
- 系统会自动降级到MongoDB存储
- 查看日志确认降级是否成功

## 📊 测试结果记录

```
测试日期: ___________
测试人员: ___________

基础功能:
- 前端访问: [ ] 通过 [ ] 失败
- 公开API: [ ] 通过 [ ] 失败
- Swagger: [ ] 通过 [ ] 失败

认证功能:
- 用户登录: [ ] 通过 [ ] 失败
- Token验证: [ ] 通过 [ ] 失败

核心功能:
- 添加食品: [ ] 通过 [ ] 失败
- 查看溯源: [ ] 通过 [ ] 失败
- 分页查询: [ ] 通过 [ ] 失败
- 搜索功能: [ ] 通过 [ ] 失败

问题记录:
_________________________________
_________________________________
```

## 💡 测试技巧

1. **使用Swagger UI**: 最方便的测试方式，支持在线测试
2. **使用浏览器开发者工具**: 查看网络请求和响应
3. **查看应用日志**: 了解详细的执行过程
4. **逐步测试**: 先测试公开接口，再测试需要认证的接口

## 🔗 有用的链接

- 前端页面: http://localhost:10001/
- Swagger UI: http://localhost:10001/swagger-ui.html
- API文档: http://localhost:10001/api-docs
- 健康检查: http://localhost:10001/actuator/health

