package com.nlecloud.bctraceability.controller;

import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 静态资源控制器
 */
@Slf4j
@RestController
public class StaticController {

    /**
     * 返回HTML主页
     */
    @GetMapping(value = {"/", "/index.html"}, produces = MediaType.TEXT_HTML_VALUE)
    public ResponseEntity<Resource> getHome() {
        try {
            Resource resource = new ClassPathResource("static/index-vue.html");
            if (!resource.exists()) {
                log.warn("静态资源不存在: static/index-vue.html");
                return ResponseEntity.notFound().build();
            }
            log.debug("返回主页: index-vue.html");
            return ResponseEntity.ok()
                    .contentType(MediaType.TEXT_HTML)
                    .body(resource);
        } catch (Exception e) {
            log.error("加载主页失败", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * 返回测试页面
     */
    @GetMapping(value = "/test-vue.html", produces = MediaType.TEXT_HTML_VALUE)
    public ResponseEntity<Resource> getTestVue() {
        try {
            Resource resource = new ClassPathResource("static/test-vue.html");
            if (!resource.exists()) {
                log.warn("静态资源不存在: static/test-vue.html");
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok()
                    .contentType(MediaType.TEXT_HTML)
                    .body(resource);
        } catch (Exception e) {
            log.error("加载测试页面失败", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * 返回JavaScript文件
     */
    @GetMapping(value = "/main.js", produces = "application/javascript")
    public ResponseEntity<Resource> getMainJs() {
        try {
            Resource resource = new ClassPathResource("static/main.js");
            if (!resource.exists()) {
                log.warn("静态资源不存在: static/main.js");
                return ResponseEntity.notFound().build();
            }
            log.debug("返回JavaScript文件: main.js");
            return ResponseEntity.ok()
                    .contentType(MediaType.valueOf("application/javascript"))
                    .body(resource);
        } catch (Exception e) {
            log.error("加载JavaScript文件失败", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * 处理favicon.ico请求，返回空响应避免错误日志
     */
    @GetMapping("/favicon.ico")
    public ResponseEntity<Void> getFavicon() {
        return ResponseEntity.notFound().build();
    }
}