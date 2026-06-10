package com.nlecloud.bctraceability.controller;

import com.nlecloud.bctraceability.model.Result;
import com.nlecloud.bctraceability.model.User;
import com.nlecloud.bctraceability.model.dto.UserDTO;
import com.nlecloud.bctraceability.service.UserManagementService;
import com.nlecloud.bctraceability.util.JwtUtil;
import com.nlecloud.bctraceability.interceptor.AuthTokenStorage;
import com.webank.webase.app.sdk.dto.rsp.RspUserInfo;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

/**
 * 用户控制器
 */
@Slf4j
@RestController
@RequestMapping("/user")
@RequiredArgsConstructor
public class UserController {

    private final UserManagementService userManagementService;
    private final JwtUtil jwtUtil;

    @PostMapping("/login")
    public Result<String> login(@RequestParam String username, @RequestParam String password) {
        if (!username.equals(password)) {
            return Result.failed("密码错误");
        }

        RspUserInfo rspUserInfo = userManagementService.getUser(username);
        if (rspUserInfo == null) {
            return Result.failed("用户不存在");
        }

        User user = new User();
        user.setId(rspUserInfo.getSignUserId());
        user.setUsername(username);
        user.setSignUserId(rspUserInfo.getSignUserId());
        user.setType(1);
        user.setAddress(rspUserInfo.getAddress());

        String token = jwtUtil.generateToken(
                user.getId(),
                user.getUsername(),
                user.getSignUserId()
        );

        return Result.succeed(token, "登录成功");
    }

    @GetMapping("/info")
    public Result<UserDTO> getUserInfo() {
        User user = AuthTokenStorage.getUser();
        if (user == null) {
            return Result.failed("用户未登录");
        }

        UserDTO dto = new UserDTO();
        dto.setId(user.getId());
        dto.setUsername(user.getUsername());
        dto.setSignUserId(user.getSignUserId());
        dto.setType(user.getType());
        dto.setAddress(user.getAddress());

        return Result.succeed(dto, "获取用户信息成功");
    }

    @PostMapping("/logout")
    public Result<String> logout() {
        AuthTokenStorage.clear();
        return Result.succeed("退出成功");
    }
}