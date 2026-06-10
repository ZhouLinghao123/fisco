package com.nlecloud.bctraceability.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@Getter
@ResponseStatus(HttpStatus.INTERNAL_SERVER_ERROR)
public class BlockchainException extends RuntimeException {
    private final String errorCode;

    public BlockchainException(String errorCode, String message) {
        super(message);
        this.errorCode = errorCode;
    }

    public BlockchainException(String errorCode, String message, Throwable cause) {
        super(message, cause);
        this.errorCode = errorCode;
    }
}