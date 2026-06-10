package com.nlecloud.bctraceability;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan("com.nlecloud.bctraceability.config")
public class TraceabilityBlockchainApplication {
    public static void main(String[] args) {
        SpringApplication.run(TraceabilityBlockchainApplication.class, args);
        System.out.println("🚀 区块链溯源服务启动成功！");
        System.out.println("访问地址: http://localhost:10001/trace/getallfood");
    }
}