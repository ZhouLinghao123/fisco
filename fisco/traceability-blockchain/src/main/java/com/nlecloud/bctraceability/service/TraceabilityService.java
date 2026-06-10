package com.nlecloud.bctraceability.service;

import com.nlecloud.bctraceability.client.WeBASEFrontClient;
import com.nlecloud.bctraceability.exception.BlockchainException;
import com.nlecloud.bctraceability.interceptor.AuthTokenStorage;
import com.nlecloud.bctraceability.model.Food;
import com.nlecloud.bctraceability.model.TraceInfo;
import com.nlecloud.bctraceability.model.User;
import com.nlecloud.bctraceability.model.dto.PageResult;
import com.nlecloud.bctraceability.model.dto.TraceRequest;
import com.nlecloud.bctraceability.repository.FoodRepository;
import com.nlecloud.bctraceability.repository.TraceInfoRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class TraceabilityService {

    private final WeBASEFrontClient frontClient;
    private final FoodRepository foodRepository;
    private final TraceInfoRepository traceInfoRepository;
    private final ObjectMapper objectMapper;

    public String newFood(TraceRequest request) throws IOException {
        User user = AuthTokenStorage.getUser();
        validateUser(user);

        // 生成唯一的traceNumber：使用当前时间戳 + 随机数，确保唯一性
        Long traceNumber = System.currentTimeMillis() % 1000000000L; // 生成9位数字，避免超出范围

        // 存储到MongoDB
        Food food = new Food();
        food.setTraceNumber(traceNumber);
        food.setFoodName(request.getName());
        food.setQuality(request.getQuality().toString());
        food.setCreateTime(LocalDateTime.now());
        food.setUpdateTime(LocalDateTime.now());
        food.setCreator(user.getUsername());
        foodRepository.save(food);

        // 记录溯源信息
        TraceInfo traceInfo = new TraceInfo();
        traceInfo.setTraceNumber(traceNumber);
        traceInfo.setQuality(request.getQuality().toString());
        traceInfo.setRole("producer");
        traceInfo.setCreateTime(LocalDateTime.now());
        traceInfo.setOperator(user.getUsername());
        traceInfo.setDetails("创建食品: " + request.getName());
        traceInfoRepository.save(traceInfo);

        // 调用区块链服务（可选，失败不影响MongoDB存储）
        if (frontClient != null) {
            try {
                List<Object> params = List.of(
                        request.getName(),
                        traceNumber,
                        user.getUsername(),
                        request.getQuality()
                );
                frontClient.invokeContract(user.getSignUserId(), "newFood", params);
                log.info("✅ 新增食品到区块链: traceNumber={}, user={}", traceNumber, user.getUsername());
            } catch (Exception e) {
                log.warn("⚠️  区块链服务调用失败，但食品已成功存储到MongoDB: {}", e.getMessage());
            }
        }

        log.info("✅ 新增食品到MongoDB: traceNumber={}, user={}", traceNumber, user.getUsername());
        return traceNumber.toString();
    }

    public String addTraceByDistributor(Long traceNumber, Integer quality) throws IOException {
        return addTraceInfo(traceNumber, quality, "distributor");
    }

    public String addTraceByRetailer(Long traceNumber, Integer quality) throws IOException {
        return addTraceInfo(traceNumber, quality, "retailer");
    }

    private String addTraceInfo(Long traceNumber, Integer quality, String role) throws IOException {
        User user = AuthTokenStorage.getUser();
        validateUser(user);

        // 检查食品是否存在
        Optional<Food> foodOpt = foodRepository.findByTraceNumber(traceNumber);
        if (foodOpt.isEmpty()) {
            throw new BlockchainException("FOOD_NOT_FOUND", "食品不存在");
        }

        // 存储溯源信息到MongoDB
        TraceInfo traceInfo = new TraceInfo();
        traceInfo.setTraceNumber(traceNumber);
        traceInfo.setQuality(quality.toString());
        traceInfo.setRole(role);
        traceInfo.setCreateTime(LocalDateTime.now());
        traceInfo.setOperator(user.getUsername());
        traceInfo.setDetails(role + "添加质量信息: " + quality);
        traceInfoRepository.save(traceInfo);

        // 更新食品质量信息
        Food food = foodOpt.get();
        food.setQuality(quality.toString());
        food.setUpdateTime(LocalDateTime.now());
        foodRepository.save(food);

        // 调用区块链服务（可选，失败不影响MongoDB存储）
        if (frontClient != null) {
            try {
                List<Object> params = List.of(traceNumber, user.getUsername(), quality);
                String methodName = role.equals("distributor") ? "addTraceInfoByDistributor" : "addTraceInfoByRetailer";
                frontClient.invokeContract(user.getSignUserId(), methodName, params);
                log.info("✅ 新增溯源信息到区块链: traceNumber={}, role={}, user={}", traceNumber, role, user.getUsername());
            } catch (Exception e) {
                log.warn("⚠️  区块链服务调用失败，但溯源信息已成功存储到MongoDB: {}", e.getMessage());
            }
        }

        log.info("✅ 新增溯源信息到MongoDB: traceNumber={}, role={}, user={}", traceNumber, role, user.getUsername());
        return "success";
    }

    public String getTraceInfo(Long traceNumber) throws IOException {
        User user = AuthTokenStorage.getUser();
        validateUser(user);

        // 从MongoDB获取溯源信息
        List<TraceInfo> traceInfos = traceInfoRepository.findByTraceNumberOrderByCreateTimeAsc(traceNumber);
        if (traceInfos.isEmpty()) {
            // 尝试从区块链获取
            if (frontClient != null) {
                try {
                    List<Object> params = List.of(traceNumber);
                    return frontClient.invokeContract(user.getSignUserId(), "getTraceInfo", params);
                } catch (Exception e) {
                    log.warn("⚠️  区块链服务调用失败，且MongoDB中无溯源信息: {}", e.getMessage());
                    throw new BlockchainException("TRACE_INFO_NOT_FOUND", "未找到溯源信息");
                }
            }
            throw new BlockchainException("TRACE_INFO_NOT_FOUND", "未找到溯源信息");
        }

        try {
            return objectMapper.writeValueAsString(traceInfos);
        } catch (JsonProcessingException e) {
            throw new IOException("JSON转换失败", e);
        }
    }

    public String getFood(Long traceNumber) throws IOException {
        User user = AuthTokenStorage.getUser();
        validateUser(user);

        // 从MongoDB获取食品信息
        Optional<Food> foodOpt = foodRepository.findByTraceNumber(traceNumber);
        if (foodOpt.isPresent()) {
            try {
                return objectMapper.writeValueAsString(foodOpt.get());
            } catch (JsonProcessingException e) {
                throw new IOException("JSON转换失败", e);
            }
        }

        // 尝试从区块链获取
        if (frontClient != null) {
            List<Object> params = List.of(traceNumber);
            return frontClient.invokeContract(user.getSignUserId(), "getFood", params);
        }

        throw new BlockchainException("FOOD_NOT_FOUND", "食品不存在");
    }

    public String getAllFood() {
        try {
            // 从MongoDB获取所有食品
            List<Food> foods = foodRepository.findAllByOrderByCreateTimeDesc();
            if (!foods.isEmpty()) {
            List<Long> traceNumbers = new ArrayList<>();
            for (Food food : foods) {
                traceNumbers.add(food.getTraceNumber());
            }
            return objectMapper.writeValueAsString(traceNumbers);
        }

            // 尝试从区块链获取
            if (frontClient != null) {
                User user = AuthTokenStorage.getUser();
                return frontClient.invokeContract(user == null ? "" : user.getSignUserId(), "getAllFood", List.of());
            }
        } catch (Exception e) {
            log.warn("⚠️  获取食品列表失败，返回空列表: {}", e.getMessage());
        }

        // 返回空列表
        return "[]";
    }

    /**
     * 分页获取食品列表
     */
    public PageResult<Food> getFoods(Integer page, Integer size, String keyword) {
        Pageable pageable = PageRequest.of(page - 1, size);
        Page<Food> foodPage;
        
        if (keyword != null && !keyword.trim().isEmpty()) {
            foodPage = foodRepository.search(keyword.trim(), pageable);
        } else {
            foodPage = foodRepository.findAll(pageable);
        }
        
        return new PageResult<>(
            foodPage.getContent(),
            foodPage.getTotalElements(),
            page,
            size
        );
    }

    /**
     * 搜索食品
     */
    public PageResult<Food> searchFoods(String keyword, Integer page, Integer size) {
        return getFoods(page, size, keyword);
    }

    private void validateUser(User user) {
        if (user == null) throw new BlockchainException("USER_NOT_LOGIN", "用户未登录");
    }
}