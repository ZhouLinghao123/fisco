# 区块链食品溯源系统部署指南

## 1. 项目概述

区块链食品溯源系统是一个基于Spring Boot和MongoDB开发的应用，用于实现食品的全流程溯源管理。该系统支持食品录入、分销信息录入、出售录入以及溯源信息查询等功能。

## 2. 部署要求

### 2.1 硬件要求
- CPU: 2核及以上
- 内存: 4GB及以上
- 存储空间: 50GB及以上

### 2.2 软件要求
- Java 17或更高版本
- Maven 3.6或更高版本
- Docker (推荐用于容器化部署)
- Nginx (推荐用于反向代理和负载均衡)
- MongoDB 4.4或更高版本

## 3. 构建应用

### 3.1 编译打包

在项目根目录下执行以下命令：

```bash
./mvnw.cmd clean package -DskipTests
```

构建成功后，将在`target`目录下生成`traceability-service-1.0.0.jar`文件。

## 4. 部署方式

### 4.1 直接运行jar文件

```bash
java -jar target/traceability-service-1.0.0.jar
```

### 4.2 Docker容器化部署

#### 4.2.1 构建Docker镜像

```bash
docker build -t traceability-blockchain .
```

#### 4.2.2 运行Docker容器

```bash
docker run -d -p 8080:8080 \
  --name traceability-blockchain \
  --restart always \
  -e SPRING_DATA_MONGODB_HOST=mongodb-host \
  -e SPRING_DATA_MONGODB_PORT=27017 \
  -e SPRING_DATA_MONGODB_DATABASE=bctraceability \
  traceability-blockchain
```

#### 4.2.3 使用Docker Compose

创建`docker-compose.yml`文件：

```yaml
version: '3.8'

services:
  mongodb:
    image: mongo:4.4
    container_name: mongodb
    restart: always
    volumes:
      - mongodb_data:/data/db
    ports:
      - "27017:27017"

  traceability:
    image: traceability-blockchain
    container_name: traceability-blockchain
    restart: always
    depends_on:
      - mongodb
    ports:
      - "8080:8080"
    environment:
      SPRING_DATA_MONGODB_HOST: mongodb
      SPRING_DATA_MONGODB_PORT: 27017
      SPRING_DATA_MONGODB_DATABASE: bctraceability

volumes:
  mongodb_data:
```

运行：

```bash
docker-compose up -d
```

## 5. 反向代理和负载均衡配置

### 5.1 Nginx配置

创建Nginx配置文件`/etc/nginx/conf.d/traceability.conf`：

```nginx
upstream traceability_backend {
    server 127.0.0.1:8080;
    # 可添加更多服务器实现负载均衡
    # server 127.0.0.1:8081;
    # server 127.0.0.1:8082;
}

server {
    listen 80;
    server_name your-domain.com;

    # SSL配置（推荐使用HTTPS）
    # listen 443 ssl;
    # ssl_certificate /path/to/ssl/cert.pem;
    # ssl_certificate_key /path/to/ssl/key.pem;

    location / {
        proxy_pass http://traceability_backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 静态资源缓存配置
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        proxy_pass http://traceability_backend;
        expires 7d;
        add_header Cache-Control "public, no-transform";
    }
}
```

重启Nginx：

```bash
systemctl restart nginx
```

## 6. 安全性配置

### 6.1 配置HTTPS

1. 申请SSL证书（推荐使用Let's Encrypt）
2. 在Nginx配置中启用SSL
3. 重定向HTTP到HTTPS

### 6.2 配置防火墙

```bash
# 允许HTTP和HTTPS访问
iptables -A INPUT -p tcp --dport 80 -j ACCEPT
iptables -A INPUT -p tcp --dport 443 -j ACCEPT

# 允许MongoDB内部访问（仅允许应用服务器访问）
iptables -A INPUT -p tcp --dport 27017 -s 127.0.0.1 -j ACCEPT
```

### 6.3 配置MongoDB安全认证

1. 创建MongoDB管理员用户：

```bash
mongo
use admin
db.createUser({
  user: "admin",
  pwd: "your_password",
  roles: [{ role: "root", db: "admin" }]
})
```

2. 修改MongoDB配置文件`/etc/mongod.conf`：

```yaml
security:
  authorization: enabled
```

3. 重启MongoDB：

```bash
systemctl restart mongod
```

4. 在应用配置中添加认证信息：

```yaml
spring:
  data:
    mongodb:
      host: localhost
      port: 27017
      database: bctraceability
      username: admin
      password: your_password
```

## 7. 监控与维护

### 7.1 应用日志

应用日志默认输出到控制台，可通过配置文件修改日志输出路径：

```yaml
logging:
  level:
    com.nlecloud.bctraceability: DEBUG
  file:
    name: /var/log/traceability-blockchain.log
```

### 7.2 健康检查

应用集成了Spring Boot Actuator，可通过以下端点进行健康检查：

```
http://localhost:8080/actuator/health
```

### 7.3 定期备份

定期备份MongoDB数据：

```bash
mongodump --db bctraceability --out /backup/$(date +%Y%m%d)
```

## 8. 扩展性设计

### 8.1 水平扩展

通过Docker Compose或Kubernetes可以轻松实现应用的水平扩展：

```yaml
# docker-compose.yml 示例
version: '3.8'

services:
  traceability:
    image: traceability-blockchain
    deploy:
      replicas: 3
    # 其他配置...
```

### 8.2 配置中心

推荐使用Spring Cloud Config或Nacos作为配置中心，实现配置的集中管理和动态更新。

### 8.3 服务注册与发现

推荐使用Eureka或Consul实现服务的注册与发现，便于微服务架构的扩展。

## 9. 访问应用

部署完成后，可通过以下方式访问应用：

- 直接访问：http://服务器IP:8080
- 通过域名访问：http://your-domain.com (需配置Nginx)
- 通过HTTPS访问：https://your-domain.com (需配置SSL证书)

## 10. 功能说明

### 10.1 主要功能

1. **食品录入**：添加新食品信息
2. **分销信息录入**：分销商添加溯源信息
3. **出售录入**：零售商添加溯源信息
4. **溯源信息查询**：查看食品的完整溯源记录
5. **个人信息管理**：查看和管理用户信息

### 10.2 API接口

| 接口路径 | 方法 | 功能描述 |
|---------|------|----------|
| /trace/newfood | POST | 添加新食品 |
| /trace/getallfood | GET | 获取所有食品 |
| /trace/getTraceInfo | GET | 获取溯源信息 |
| /trace/addTraceInfoByDistributor | POST | 分销商添加溯源信息 |
| /trace/addTraceInfoByRetailer | POST | 零售商添加溯源信息 |
| /user/login | POST | 用户登录 |
| /user/info | GET | 获取用户信息 |
| /user/logout | POST | 用户退出 |

## 11. 故障排查

### 11.1 常见问题

1. **MongoDB连接失败**
   - 检查MongoDB服务是否正常运行
   - 检查MongoDB连接配置是否正确
   - 检查网络连接和防火墙设置

2. **应用无法启动**
   - 检查Java版本是否符合要求
   - 检查端口是否被占用
   - 查看应用日志获取详细错误信息

3. **浏览器无法访问**
   - 检查应用是否正常运行
   - 检查防火墙设置
   - 检查Nginx配置是否正确

## 12. 联系方式

如有问题或建议，请联系开发团队。

---

**版本：v1.0.0**
**更新日期：2025-12-30**
