FROM openjdk:17-jdk-alpine

# 设置工作目录
WORKDIR /app

# 复制jar文件到工作目录
COPY target/traceability-service-1.0.0.jar app.jar

# 暴露端口
EXPOSE 8080

# 设置环境变量
ENV SPRING_PROFILES_ACTIVE=prod

# 运行应用
ENTRYPOINT ["java", "-jar", "app.jar"]
