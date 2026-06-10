package com.nlecloud.bctraceability.model;

import lombok.Data;

@Data
public class FoodInfo {
    private String foodName;
    private String foodDate;
    private String traceNumber;
    private String[] quality;
    private String[] qualityDate;
}