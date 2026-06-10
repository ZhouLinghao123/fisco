package com.nlecloud.bctraceability.model.dto;

import lombok.Data;
import java.io.Serializable;

@Data
public class UserDTO implements Serializable {
    private static final long serialVersionUID = 4248209783881318715L;
    private String id;
    private String username;
    private String signUserId;
    private Integer type;
    private String address;
}