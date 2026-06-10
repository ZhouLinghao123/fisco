package com.nlecloud.bctraceability.model.dto;

import lombok.Data;

@Data
public class FoodInfoDTO {
    private String foodName;
    private String foodDate;
    private String traceNumber;
    private String quality;
    private String qualityDate;
    private Integer type;
}