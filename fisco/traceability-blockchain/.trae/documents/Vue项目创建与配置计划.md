## 项目实现计划

### 1. 异常处理模块

#### 1.1 创建BusinessException.java

* **功能**：自定义业务异常类

* **内容**：

  ```java
  public class BusinessException extends RuntimeException {
      private Integer code = 500;
      public BusinessException() {
          super();
      }
      public BusinessException(String message) {
          super(message);
      }
      public BusinessException(String message, Throwable cause) {
          super(message, cause);
      }
      public BusinessException(Integer code, String message) {
          super(message);
          this.code = code;
      }
      public Integer getCode() {
          return code;
      }
  }
  ```

* **文件**：src/main/java/com/nlecloud/bctraceability/exception/BusinessException.java

#### 1.2 创建ExceptionAdvice.java

* **功能**：统一异常处理类

* **内容**：

  ```java
  @RestControllerAdvice
  @Slf4j
  public class ExceptionAdvice {
      @ExceptionHandler(Exception.class)
      public Result exceptionHandler(HttpServletRequest request, Exception e) {
          String errorMsg;
          if (e instanceof BusinessException) {
              BusinessException businessException = (BusinessException) e;
              errorMsg = businessException.getMessage();
              return Result.failed(errorMsg);
          } else {
              log.error("Exception:{} {}", request.getRequestURI(), e.getMessage());
              return Result.failed("系统错误");
          }
      }
  }
  ```

* **文件**：src/main/java/com/nlecloud/bctraceability/exception/ExceptionAdvice.java

### 2. Model类更新

#### 2.1 创建CodeEnum.java

* **功能**：响应码枚举类

* **内容**：

  ```java
  public enum CodeEnum {
      SUCCESS(0),
      ERROR(1);
      private Integer code;
      CodeEnum(Integer code){
          this.code = code;
      }
      public Integer getCode() {
          return code;
      }
  }
  ```

* **文件**：src/main/java/com/nlecloud/bctraceability/model/CodeEnum.java

#### 2.2 更新Result.java

* **功能**：响应值封装对象

* **修改内容**：

  * 使用CodeEnum替代硬编码的状态码

  * 添加succeed(T model)方法

  * 添加failed(T model, String msg)方法

* **文件**：src/main/java/com/nlecloud/bctraceability/model/Result.java

#### 2.3 创建FoodInfo.java

* **功能**：合约映射的封装对象

* **内容**：

  ```java
  @Data
  public class FoodInfo {
      private String foodName;
      private String foodDate;
      private String traceNumber;
      private String[] quality;
      private String[] qualityDate;
  }
  ```

* **文件**：src/main/java/com/nlecloud/bctraceability/model/FoodInfo.java

#### 2.4 创建FoodInfoDTO.java

* **功能**：食品信息传输对象

* **内容**：

  ```java
  @Data
  public class FoodInfoDTO {
      private String foodName;
      private String foodDate;
      private String traceNumber;
      private String quality;
      private String qualityDate;
      private Integer type;
  }
  ```

* **文件**：src/main/java/com/nlecloud/bctraceability/model/dto/FoodInfoDTO.java

### 3. 服务层实现

#### 3.1 创建IUserService接口

* **功能**：用户操作的服务接口

* **内容**：

  ```java
  public interface IUserService {
      void register(String username, String password, Integer type) throws IOException;
      String login(String username, String password);
      User getUserInfo(String username);
      List<UserDTO> listAllUser();
      List<UserDTO> listAllUser(Integer type);
  }
  ```

* **文件**：src/main/java/com/nlecloud/bctraceability/service/IUserService.java

#### 3.2 创建UserService类

* **功能**：IUserService接口的实现类

* **内容**：

  ```java
  @Service
  @Slf4j
  public class UserService implements IUserService {
      @Autowired
      private UserRepository userRepository;
      @Autowired
      private WeBASEFrontClient webaseFrontClient;
      
      @Override
      public void register(String username, String password, Integer type) throws IOException {
          User user = userRepository.findByUsername(username);
          if (user != null) {
              throw new BusinessException("用户名已存在");
          }
          RspUserInfo rspUserInfo = webaseFrontClient.getUser(username);
          if (rspUserInfo == null) {
              throw new BusinessException("区块链用户不存在");
          }
          User newUser = new User();
          newUser.setUsername(username);
          newUser.setPassword(password);
          newUser.setSignUserId(rspUserInfo.getSignUserId());
          newUser.setAddress(rspUserInfo.getAddress());
          newUser.setType(type);
          userRepository.save(newUser);
      }
      
      @Override
      public String login(String username, String password) {
          User user = userRepository.findByUsername(username);
          if (user == null) {
              throw new BusinessException("用户名不存在");
          }
          if (!user.getPassword().equals(password)) {
              throw new BusinessException("密码错误");
          }
          String token = JwtUtil.generateToken(user.getId(), user.getUsername(), user.getSignUserId());
          return token;
      }
      
      @Override
      public User getUserInfo(String username) {
          return userRepository.findByUsername(username);
      }
      
      @Override
      public List<UserDTO> listAllUser() {
          List<User> users = userRepository.findAll();
          return users.stream().map(user -> {
              UserDTO userDTO = new UserDTO();
              BeanUtils.copyProperties(user, userDTO);
              return userDTO;
          }).collect(Collectors.toList());
      }
      
      @Override
      public List<UserDTO> listAllUser(Integer type) {
          List<User> users = userRepository.findByType(type);
          return users.stream().map(user -> {
              UserDTO userDTO = new UserDTO();
              BeanUtils.copyProperties(user, userDTO);
              return userDTO;
          }).collect(Collectors.toList());
      }
  }
  ```

* **文件**：src/main/java/com/nlecloud/bctraceability/service/UserService.java

#### 3.3 创建TraceContract.java

* **功能**：区块链合约交互类

* **内容**：

  ```java
  @Service
  @Slf4j
  public class TraceContract {
      @Autowired
      private WeBASEFrontClient webaseFrontClient;
      
      public String getTraceInfo(Integer traceNumber) throws IOException {
          // 调用WeBASE SDK获取溯源信息
          // 这里需要根据实际WeBASE SDK的API进行实现
          // 暂时返回模拟数据
          return "{\"traceNumber\":\"" + traceNumber + "\",\"foodName\":\"测试食品\",\"foodDate\":\"2023-01-01\",\"quality\":[\"合格\",\"合格\",\"合格\"],\"qualityDate\":[\"2023-01-01\",\"2023-01-02\",\"2023-01-03\"]}";
      }
  }
  ```

* **文件**：src/main/java/com/nlecloud/bctraceability/client/TraceContract.java

#### 3.4 更新TraceabilityService.java

* **功能**：溯源服务实现类

* **修改内容**：

  * 更新实现，确保与TraceController的新API匹配

* **文件**：src/main/java/com/nlecloud/bctraceability/service/TraceabilityService.java

### 4. 控制器层更新

#### 4.1 更新TraceController.java

* **功能**：调用合约相关业务的API

* **修改内容**：

  * 替换实现，使用用户提供的新TraceController代码

* **文件**：src/main/java/com/nlecloud/bctraceability/controller/TraceController.java

#### 4.2 重写UserController.java

* **功能**：用户管理相关API

* **修改内容**：

  * 替换实现，使用用户提供的新UserController代码

  * 使用IUserService接口

* **文件**：src/main/java/com/nlecloud/bctraceability/controller/UserController.java

### 5. 拦截器更新

#### 5.1 更新AuthInterceptor.java

* **功能**：认证拦截器功能

* **修改内容**：

  * 替换实现，使用用户提供的新AuthInterceptor代码

  * 添加ResponseUtil类

* **文件**：src/main/java/com/nlecloud/bctraceability/interceptor/AuthInterceptor.java

#### 5.2 创建ResponseUtil.java

* **功能**：响应工具类

* **内容**：

  ```java
  public class ResponseUtil {
      public static void responseWriter(ObjectMapper objectMapper, HttpServletResponse response, String message, int statusCode) throws IOException {
          response.setStatus(statusCode);
          response.setContentType("application/json;charset=UTF-8");
          PrintWriter out = response.getWriter();
          Result result = Result.failed(message);
          out.write(objectMapper.writeValueAsString(result));
          out.flush();
          out.close();
      }
  }
  ```

* **文件**：src/main/java/com/nlecloud/bctraceability/util/ResponseUtil.java

### 6. 配置更新

#### 6.1 更新application.yml

* **修改**：服务端口为10001

* **文件**：src/main/resources/application.yml

#### 6.2 创建CorsConfig.java

* **功能**：配置跨域请求处理

* **内容**：

  ```java
  @Configuration
  public class CorsConfig implements WebMvcConfigurer {
      @Override
      public void addCorsMappings(CorsRegistry registry) {
          registry.addMapping("/**")
                  .allowedOrigins("*")
                  .allowedMethods("GET", "POST", "PUT", "DELETE")
                  .allowCredentials(true)
                  .maxAge(3600);
      }
  }
  ```

* **文件**：src/main/java/com/nlecloud/bctraceability/config/CorsConfig.java

#### 6.3 更新WebConfig.java

* **功能**：配置拦截器和资源处理器

* **修改内容**：

  * 添加file-save-path配置项

  * 配置资源处理器

  * 调整拦截器排除路径

* **文件**：src/main/java/com/nlecloud/bctraceability/config/WebConfig.java

### 7. 数据访问层

#### 7.1 创建UserRepository接口

* **功能**：用户数据持久化层

* **内容**：

  ```java
  public interface UserRepository extends MongoRepository<User, String> {
      User findByUsername(String username);
      List<User> findByType(Integer type);
  }
  ```

* **文件**：src/main/java/com/nlecloud/bctraceability/repository/UserRepository.java

### 8. Vue前端项目创建

#### 8.1 创建Vue项目

* **命令**：`vue create frontend`

* **选项**：Vue 3 + JavaScript + Vue Router

* **位置**：项目根目录下

#### 8.2 配置vue.config.js

* **端口**：8020

* **代理配置**：

  ```javascript
  const vueConfig = {
    css: {
      loaderOptions: {
        sass: {
          implementation: require("sass"),
        },
      },
    },
    devServer: {
      port: 8020,
      proxy: {
        "/api": {
          target: "http://127.0.0.1:10001/",
          changeOrigin: true,
          pathRewrite: {
            "^/api": "/",
          },
        },
      },
    },
  };
  module.exports = vueConfig;
  ```

* **文件**：frontend/vue.config.js

### 9. 前端页面实现

#### 9.1 登录页面 (Login.vue)

* 用户名密码输入

* 登录按钮

* 表单验证

* 登录状态管理

#### 9.2 食品录入页面 (AddFood.vue)

* 食品基本信息表单

* 录入按钮

* 表单验证

* 成功提示

#### 9.3 食品分销信息录入页面 (DistributeFood.vue)

* 分销信息表单

* 录入按钮

* 表单验证

* 成功提示

#### 9.4 食品出售录入页面 (SellFood.vue)

* 出售信息表单

* 录入按钮

* 表单验证

* 成功提示

#### 9.5 溯源信息列表页面 (TraceList.vue)

* 溯源信息表格

* 搜索功能

* 分页功能

* 查看详情按钮

#### 9.6 具体溯源信息页面 (TraceDetail.vue)

* 溯源信息详情

* 时间线展示

* 相关信息展示

#### 9.7 个人信息页面 (UserInfo.vue)

* 用户基本信息

* 修改密码功能

* 操作记录

### 10. API服务实现

#### 10.1 检查现有API

* **确认**：现有API端点是否满足前端需求

* **调整**：若需要，添加或修改API端点

* **文件**：所有Controller类

### 11. 依赖管理

#### 11.1 更新pom.xml

* **添加**：Jackson Databind依赖

* **添加**：Spring Boot Validation依赖

* **添加**：Spring Boot MongoDB依赖

* **添加**：WeBASE SDK依赖

* **添加**：JWT依赖

* **添加**：Lombok依赖

* **文件**：pom.xml

### 12. 功能测试

#### 12.1 后端服务测试

* **启动**：后端服务，端口10001

* **测试**：API端点是否可访问

* **验证**：MongoDB连接是否正常

#### 12.2 前端项目测试

* **启动**：前端项目，端口8020

* **测试**：页面是否正常访问

* **验证**：API代理是否正常工作

#### 12.3 功能测试

* 登录功能

* 食品录入功能

* 分销信息录入功能

* 出售信息录入功能

* 溯源信息查询功能

* 溯源详情查看功能

* 个人信息功能

### 13. 部署方案

#### 13.1 前端构建

* **命令**：`npm run build`

* **输出目录**：dist

#### 13.2 后端构建

* **命令**：`mvn clean package`

* **输出文件**：target/traceability-service-1.0.0.jar

#### 13.3 部署方式

* **前后端分离部署**：

  * 后端：`java -jar traceability-service-1.0.0.jar`

  * 前端：Nginx部署dist目录

* **前后端集成部署**：

  * 将前端dist目录复制到后端src/main/resources/static

  * 构建后端：`mvn clean package`

  * 运行jar包：`java -jar traceability-service-1.0.0.jar`

