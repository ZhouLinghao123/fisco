package com.nlecloud.bctraceability.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@Document(collection = "foods")
public class Food implements Serializable {
    private static final long serialVersionUID = 1L;

    @Id
    private String id;
    private Long traceNumber;
    private String foodName;
    private String quality;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
    private String creator;
}
