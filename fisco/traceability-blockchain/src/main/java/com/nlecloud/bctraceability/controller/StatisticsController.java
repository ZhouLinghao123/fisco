package com.nlecloud.bctraceability.controller;

import com.nlecloud.bctraceability.model.Result;
import com.nlecloud.bctraceability.repository.FoodRepository;
import com.nlecloud.bctraceability.repository.TraceInfoRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

/**
 * 统计信息控制器
 */
@Slf4j
@RestController
@RequestMapping("/api/statistics")
@RequiredArgsConstructor
public class StatisticsController {

    private final FoodRepository foodRepository;
    private final TraceInfoRepository traceInfoRepository;

    /**
     * 获取系统统计信息
     * 公开接口，无需认证
     */
    @GetMapping("/overview")
    public Result<Map<String, Object>> getOverview() {
        try {
            Map<String, Object> stats = new HashMap<>();
            
            // 食品总数
            stats.put("totalFoods", foodRepository.count());
            
            // 溯源记录总数
            stats.put("totalTraceRecords", traceInfoRepository.count());
            
            // 各角色操作统计
            Map<String, Long> roleStats = new HashMap<>();
            roleStats.put("producer", traceInfoRepository.countByRole("producer"));
            roleStats.put("distributor", traceInfoRepository.countByRole("distributor"));
            roleStats.put("retailer", traceInfoRepository.countByRole("retailer"));
            stats.put("roleStatistics", roleStats);
            
            return Result.succeed(stats, "获取统计信息成功");
        } catch (Exception e) {
            log.error("获取统计信息失败", e);
            return Result.failed("获取统计信息失败: " + e.getMessage());
        }
    }
}

