package com.nlecloud.bctraceability.model.dto;

import lombok.Data;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Max;

/**
 * 分页请求DTO
 */
@Data
public class PageRequest {
    @Min(value = 1, message = "页码必须大于0")
    private Integer page = 1;
    
    @Min(value = 1, message = "每页数量必须大于0")
    @Max(value = 100, message = "每页数量不能超过100")
    private Integer size = 10;
    
    private String keyword; // 搜索关键词
    
    public Integer getSkip() {
        return (page - 1) * size;
    }
}

