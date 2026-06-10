# 功能测试指南

## 📋 测试前准备

### 1. 启动MongoDB
确保MongoDB服务正在运行：
```bash
# Windows
net start MongoDB

# Linux/Mac
sudo systemctl start mongod
# 或
mongod
```

### 2. 编译项目
```bash
# Windows
.\mvnw.cmd clean package -DskipTests

# Linux/Mac
./mvnw clean package -DskipTests
```

### 3. 启动应用
```bash
# Windows
java -jar target\traceability-service-1.0.0.jar

# Linux/Mac
java -jar target/traceability-service-1.0.0.jar
```

应用将在 `http://localhost:10001` 启动

## 🧪 自动化测试

### PowerShell测试脚本（Windows）
```powershell
.\test-api.ps1
```

### Bash测试脚本（Linux/Mac）
```bash
chmod +x test-api.sh
./test-api.sh
```

## 🔍 手动测试

### 1. 前端页面测试

#### 访问主页
```
http://localhost:10001/
```
或
```
http://localhost:10001/index.html
```

**预期结果**: 显示食品列表页面

#### 测试功能
1. **查看食品列表**: 页面应显示所有食品
2. **登录功能**: 点击登录，输入用户名和密码
3. **添加食品**: 登录后可以添加新食品
4. **查看溯源信息**: 点击"查看详情"查看食品溯源信息

### 2. API接口测试

#### 2.1 公开接口（无需认证）

##### 获取所有食品
```bash
curl http://localhost:10001/trace/getallfood
```

**预期响应**:
```json
{
  "datas": "[1,2,3]",
  "resp_code": 0,
  "resp_msg": "操作成功"
}
```

##### 获取统计信息
```bash
curl http://localhost:10001/api/statistics/overview
```

**预期响应**:
```json
{
  "datas": {
    "totalFoods": 10,
    "totalTraceRecords": 25,
    "roleStatistics": {
      "producer": 10,
      "distributor": 8,
      "retailer": 7
    }
  },
  "resp_code": 0,
  "resp_msg": "获取统计信息成功"
}
```

##### 分页获取食品列表
```bash
curl "http://localhost:10001/trace/foods?page=1&size=10"
```

##### 搜索食品
```bash
curl "http://localhost:10001/trace/search?keyword=苹果&page=1&size=10"
```

#### 2.2 需要认证的接口

##### 用户登录
```bash
curl -X POST "http://localhost:10001/user/login" \
  -d "username=testuser&password=testuser" \
  -H "Content-Type: application/x-www-form-urlencoded"
```

**预期响应**:
```json
{
  "datas": "eyJhbGciOiJIUzI1NiJ9...",
  "resp_code": 0,
  "resp_msg": "登录成功"
}
```

**注意**: 保存返回的token用于后续请求

##### 添加新食品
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

**预期响应**:
```json
{
  "datas": "12345",
  "resp_code": 0,
  "resp_msg": "操作成功"
}
```

##### 获取溯源信息
```bash
curl "http://localhost:10001/trace/getTraceInfo?traceNumber=12345" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

##### 分销商添加溯源信息
```bash
curl -X POST "http://localhost:10001/trace/addTraceInfoByDistributor" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "traceNumber": 12345,
    "quality": 4
  }'
```

##### 零售商添加溯源信息
```bash
curl -X POST "http://localhost:10001/trace/addTraceInfoByRetailer" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "traceNumber": 12345,
    "quality": 3
  }'
```

##### 获取用户信息
```bash
curl "http://localhost:10001/user/info" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 3. Swagger API文档测试

访问Swagger UI:
```
http://localhost:10001/swagger-ui.html
```

**功能**:
- 查看所有API接口
- 在线测试API
- 查看请求/响应格式
- 查看数据模型

### 4. 功能测试清单

#### ✅ 基础功能
- [ ] 前端页面可以正常访问
- [ ] 食品列表可以正常显示
- [ ] 登录功能正常
- [ ] 添加食品功能正常
- [ ] 查看溯源信息正常

#### ✅ API功能
- [ ] 获取所有食品（公开接口）
- [ ] 获取统计信息（公开接口）
- [ ] 用户登录
- [ ] 添加新食品（需要认证）
- [ ] 获取溯源信息（需要认证）
- [ ] 分销商添加溯源信息（需要认证）
- [ ] 零售商添加溯源信息（需要认证）
- [ ] 获取用户信息（需要认证）
- [ ] 分页获取食品列表
- [ ] 搜索食品

#### ✅ 性能测试
- [ ] 分页查询性能
- [ ] 搜索功能性能
- [ ] 缓存功能（多次查询相同数据应更快）

#### ✅ 错误处理测试
- [ ] 未认证访问受保护接口应返回401
- [ ] 无效token应返回401
- [ ] 参数验证失败应返回错误信息
- [ ] 不存在的资源应返回404

## 🐛 常见问题排查

### 1. 服务无法启动
- 检查端口10001是否被占用
- 检查Java版本（需要Java 17+）
- 查看应用日志

### 2. MongoDB连接失败
- 检查MongoDB服务是否运行
- 检查连接配置（application.yml）
- 检查防火墙设置

### 3. 前端页面空白
- 检查浏览器控制台错误
- 检查Network标签，确认资源加载
- 检查静态资源配置

### 4. API返回401
- 检查token是否正确
- 检查token是否过期
- 确认请求头格式：`Authorization: Bearer TOKEN`

### 5. 区块链服务调用失败
- 这是正常的，如果区块链服务不可用
- 系统会降级到MongoDB存储
- 查看日志确认

## 📊 测试报告模板

```
测试日期: ___________
测试人员: ___________

基础功能测试:
- 前端访问: [ ] 通过 [ ] 失败
- 食品列表: [ ] 通过 [ ] 失败
- 登录功能: [ ] 通过 [ ] 失败
- 添加食品: [ ] 通过 [ ] 失败

API功能测试:
- 公开接口: [ ] 通过 [ ] 失败
- 认证接口: [ ] 通过 [ ] 失败
- 分页功能: [ ] 通过 [ ] 失败
- 搜索功能: [ ] 通过 [ ] 失败

性能测试:
- 响应时间: ___________
- 并发测试: [ ] 通过 [ ] 失败

问题记录:
1. ___________
2. ___________
```

## 🎯 测试重点

1. **功能完整性**: 所有功能是否正常工作
2. **数据一致性**: MongoDB和区块链数据是否一致
3. **性能**: 响应时间是否可接受
4. **安全性**: 认证和授权是否正常
5. **用户体验**: 前端交互是否流畅

