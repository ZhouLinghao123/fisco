# WeBASE-APP-SDK 集成计划

## 1. 下载并编译 WeBASE-APP-SDK

### 1.1 拉取 SDK 源码
```bash
git clone https://github.com/WeBankBlockchain/WeBASE-APP-SDK.git
cd WeBASE-APP-SDK
```

### 1.2 编译生成 JAR 包
```bash
# 使用 gradlew 编译
chmod +x ./gradlew
./gradlew build -x test
```

### 1.3 查找生成的 JAR 包
编译完成后，JAR 包将位于 `./build/libs/` 目录下

## 2. 项目配置

### 2.1 创建 lib 文件夹
在项目根目录创建 lib 文件夹：
```bash
mkdir -p c:\Users\herb7\Desktop\fisco\fisco\traceability-blockchain\lib
```

### 2.2 复制 JAR 包到 lib 文件夹
将编译生成的 `webase-app-sdk-1.5.6-SNAPSHOT.jar` 复制到项目的 lib 文件夹中

### 2.3 更新 pom.xml 依赖
修改 `traceability-blockchain/pom.xml` 文件，添加 system 依赖：
```xml
<dependency>
    <groupId>com.webank.webase.app.sdk</groupId>
    <artifactId>webase-app-sdk</artifactId>
    <version>1.5.6</version>
    <scope>system</scope>
    <systemPath>${basedir}/lib/webase-app-sdk-1.5.6-SNAPSHOT.jar</systemPath>
</dependency>
```

## 3. 更新合约文件

### 3.1 更新 TraceContract.java
将 `src/main/java/com/nlecloud/bctraceability/client/TraceContract.java` 文件更新为用户提供的内容，包括：
- 合约地址配置
- 合约方法调用
- 合约初始化方法
- 各种合约操作方法

### 3.2 配置文件更新
确保 `application.yml` 中的区块链配置与合约文件中的配置一致

## 4. 验证集成

### 4.1 编译项目
```bash
cd c:\Users\herb7\Desktop\fisco\fisco\traceability-blockchain
./mvnw clean compile
```

### 4.2 运行项目
```bash
./mvnw spring-boot:run
```

### 4.3 测试接口
使用 Postman 或浏览器测试 API 接口，确保合约调用正常

## 5. 注意事项

- 确保 JDK 版本为 17
- 确保 Gradle 版本为 4.10 或以上
- 确保合约地址和配置信息正确
- 编译前检查网络连接，确保依赖下载正常

## 6. 预期结果

- 项目成功编译
- 服务正常启动
- API 接口可正常访问
- 合约方法可正常调用