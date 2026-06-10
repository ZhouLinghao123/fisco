package com.nlecloud.bctraceability.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/**
 * 区块链配置类
 */
@Data
@Component
@ConfigurationProperties(prefix = "blockchain.webase")
public class BlockchainProperties {
    private String groupId = "1";
    private String nodeManagerUrl;
    private String frontUrl;
    private String appKey;
    private String appSecret;
    private String adminId;
    private boolean transferEncrypt = true;

    private Contract contract = new Contract();

    @Data
    public static class Contract {
        private String name;
        private String path;
        private String address;
        private String abi;
    }
}