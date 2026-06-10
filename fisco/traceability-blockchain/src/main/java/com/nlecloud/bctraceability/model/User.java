package com.nlecloud.bctraceability.model;

import lombok.Data;
import java.io.Serializable;

@Data
public class User implements Serializable {
    private static final long serialVersionUID = 40447204336310997L;
    private String id;
    private String username;
    private String signUserId;
    private Integer type;
    private String address;
}