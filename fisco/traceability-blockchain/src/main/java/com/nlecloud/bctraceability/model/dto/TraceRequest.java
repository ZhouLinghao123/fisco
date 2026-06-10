package com.nlecloud.bctraceability.model.dto;

import lombok.Data;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Min;

@Data
public class TraceRequest {
    @NotBlank(message = "食品名称不能为空")
    private String name;

    // 溯源号由后端自动生成，前端不需要传递
    private Long traceNumber;

    @NotNull(message = "质量等级不能为空")
    @Min(value = 0, message = "质量等级不能为负数")
    private Integer quality;
}