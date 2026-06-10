package com.nlecloud.bctraceability.controller;

import com.nlecloud.bctraceability.model.Result;
import com.nlecloud.bctraceability.service.TraceabilityService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;

/**
 * 溯源REST接口控制器
 */
@Slf4j
@RestController
@RequestMapping("/trace")
@RequiredArgsConstructor
@Validated
public class TraceController {

    private final TraceabilityService traceabilityService;

    @PostMapping("/newfood")
    public Result<String> newFood(@Valid @RequestBody com.nlecloud.bctraceability.model.dto.TraceRequest request) {
        try {
            String result = traceabilityService.newFood(request);
            return Result.succeed(result);
        } catch (Exception e) {
            log.error("新增食品失败", e);
            return Result.failed(e.getMessage());
        }
    }

    @GetMapping("/getallfood")
    public Result<String> getAllFood() {
        try {
            // 显式指定两个参数，避免方法重载导致的问题
            return Result.succeed(traceabilityService.getAllFood(), "操作成功");
        } catch (Exception e) {
            log.error("获取食品列表失败", e);
            return Result.failed(e.getMessage());
        }
    }

    /**
     * 分页获取食品列表
     */
    @GetMapping("/foods")
    public Result<com.nlecloud.bctraceability.model.dto.PageResult<com.nlecloud.bctraceability.model.Food>> getFoods(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(required = false) String keyword) {
        try {
            return Result.succeed(traceabilityService.getFoods(page, size, keyword), "获取食品列表成功");
        } catch (Exception e) {
            log.error("获取食品列表失败", e);
            return Result.failed(e.getMessage());
        }
    }

    /**
     * 搜索食品
     */
    @GetMapping("/search")
    public Result<com.nlecloud.bctraceability.model.dto.PageResult<com.nlecloud.bctraceability.model.Food>> searchFoods(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        try {
            return Result.succeed(traceabilityService.searchFoods(keyword, page, size), "搜索成功");
        } catch (Exception e) {
            log.error("搜索食品失败", e);
            return Result.failed(e.getMessage());
        }
    }

    @GetMapping("/getTraceInfo")
    public Result<String> getTraceInfo(@RequestParam @Min(1) Long traceNumber) {
        try {
            return Result.succeed(traceabilityService.getTraceInfo(traceNumber));
        } catch (Exception e) {
            log.error("获取溯源信息失败", e);
            return Result.failed(e.getMessage());
        }
    }

    @PostMapping("/addTraceInfoByDistributor")
    public Result<String> addTraceByDistributor(@Valid @RequestBody com.nlecloud.bctraceability.model.dto.TraceRequest request) {
        try {
            return Result.succeed(traceabilityService.addTraceByDistributor(
                    request.getTraceNumber(), request.getQuality()));
        } catch (Exception e) {
            log.error("分销商添加信息失败", e);
            return Result.failed(e.getMessage());
        }
    }

    @PostMapping("/addTraceInfoByRetailer")
    public Result<String> addTraceByRetailer(@Valid @RequestBody com.nlecloud.bctraceability.model.dto.TraceRequest request) {
        try {
            return Result.succeed(traceabilityService.addTraceByRetailer(
                    request.getTraceNumber(), request.getQuality()));
        } catch (Exception e) {
            log.error("零售商添加信息失败", e);
            return Result.failed(e.getMessage());
        }
    }
}