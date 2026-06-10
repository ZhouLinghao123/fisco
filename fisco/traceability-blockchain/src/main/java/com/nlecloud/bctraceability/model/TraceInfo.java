package com.nlecloud.bctraceability.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@Document(collection = "traceInfos")
public class TraceInfo implements Serializable {
    private static final long serialVersionUID = 1L;

    @Id
    private String id;
    private Long traceNumber;
    private String quality;
    private String role;
    private LocalDateTime createTime;
    private String operator;
    private String details;
}
