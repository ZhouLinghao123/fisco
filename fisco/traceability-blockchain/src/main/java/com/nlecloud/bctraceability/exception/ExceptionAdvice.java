package com.nlecloud.bctraceability.exception;

import com.nlecloud.bctraceability.model.Result;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import jakarta.servlet.http.HttpServletRequest;
import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
@Slf4j
public class ExceptionAdvice {
    
    @ExceptionHandler(BusinessException.class)
    public Result<?> handleBusinessException(BusinessException e) {
        log.warn("业务异常: {}", e.getMessage());
        return Result.failed(e.getMessage());
    }
    
    @ExceptionHandler(BlockchainException.class)
    public Result<?> handleBlockchainException(BlockchainException e) {
        log.error("区块链异常: {} - {}", e.getErrorCode(), e.getMessage());
        return Result.failed(e.getMessage());
    }
    
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public Result<Map<String, String>> handleValidationException(MethodArgumentNotValidException e) {
        Map<String, String> errors = new HashMap<>();
        e.getBindingResult().getAllErrors().forEach(error -> {
            String fieldName = ((FieldError) error).getField();
            String errorMessage = error.getDefaultMessage();
            errors.put(fieldName, errorMessage);
        });
        log.warn("参数验证失败: {}", errors);
        return Result.failed("参数验证失败: " + errors.toString());
    }
    
    @ExceptionHandler(Exception.class)
    public Object exceptionHandler(HttpServletRequest request, Exception e) {
        String requestURI = request.getRequestURI();
        
        // 忽略静态资源相关的异常，让Spring Boot的默认处理器处理
        if (requestURI != null && (
            requestURI.endsWith(".ico") || 
            requestURI.endsWith(".js") || 
            requestURI.endsWith(".css") || 
            requestURI.endsWith(".html") ||
            requestURI.endsWith(".png") ||
            requestURI.endsWith(".jpg") ||
            requestURI.endsWith(".gif") ||
            requestURI.endsWith(".svg")
        )) {
            // 对于静态资源请求，返回404而不是JSON错误
            return ResponseEntity.notFound().build();
        }
        
        // 对于IOException（通常是静态资源不存在），不记录错误日志
        if (!(e instanceof IOException)) {
            log.error("未处理的异常: {} - {}", requestURI, e.getMessage(), e);
        }
        return Result.failed("系统错误: " + e.getMessage());
    }
}