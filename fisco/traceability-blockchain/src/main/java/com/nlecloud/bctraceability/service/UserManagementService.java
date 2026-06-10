package com.nlecloud.bctraceability.service;

import com.nlecloud.bctraceability.config.BlockchainProperties;
import com.nlecloud.bctraceability.exception.BlockchainException;
import com.webank.webase.app.sdk.client.AppClient;
import com.webank.webase.app.sdk.dto.req.ReqGetUserList;
import com.webank.webase.app.sdk.dto.req.ReqNewUser;
import com.webank.webase.app.sdk.dto.rsp.RspUserInfo;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.lang3.tuple.Pair;
import org.springframework.stereotype.Service;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserManagementService {

    private final BlockchainProperties props;
    
    // 由于WeBASE-APP-SDK API不匹配，暂时使用模拟实现
    // 当区块链服务可用时，可以根据实际SDK API进行修改
    
    public RspUserInfo createUser(String username, String description) {
        // 模拟创建用户，当区块链服务不可用时
        RspUserInfo mockUser = new RspUserInfo();
        mockUser.setSignUserId("mock-sign-user-id");
        mockUser.setAddress("mock-address");
        mockUser.setUserName(username);
        return mockUser;
    }

    public RspUserInfo getUser(String username) {
        // 模拟获取用户，当区块链服务不可用时
        RspUserInfo mockUser = new RspUserInfo();
        mockUser.setSignUserId("mock-sign-user-id");
        mockUser.setAddress("mock-address");
        mockUser.setUserName(username);
        return mockUser;
    }

    public RspUserInfo getOrCreateUser(String username, String description) {
        RspUserInfo user = getUser(username);
        if (user == null) {
            user = createUser(username, description);
            log.info("✅ 用户已创建: {}", username);
        }
        return user;
    }
}