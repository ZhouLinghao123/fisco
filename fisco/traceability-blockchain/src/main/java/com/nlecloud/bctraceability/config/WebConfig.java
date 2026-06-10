package com.nlecloud.bctraceability.config;

import com.nlecloud.bctraceability.interceptor.AuthInterceptor;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    private final AuthInterceptor authInterceptor;

    public WebConfig(AuthInterceptor authInterceptor) {
        this.authInterceptor = authInterceptor;
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(authInterceptor)
                .addPathPatterns("/**")
                // 排除静态资源
                .excludePathPatterns("/", "/index.html", "/test-vue.html", "/main.js", "/favicon.ico")
                .excludePathPatterns("/static/**", "/components/**")
                .excludePathPatterns("/*.js", "/*.css", "/*.html", "/*.ico", 
                                    "/*.png", "/*.jpg", "/*.jpeg", "/*.gif", "/*.svg",
                                    "/*.woff", "/*.woff2", "/*.ttf", "/*.eot")
                // 排除公开API
                .excludePathPatterns("/user/login", "/trace/getallfood");
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Spring Boot默认会处理classpath:/static/目录下的静态资源
        // 这里显式配置以确保静态资源能正确加载
        // 注意：Controller的映射优先级高于ResourceHandler，所以API路径不会被拦截
        registry.addResourceHandler("/static/**", "/components/**")
                .addResourceLocations("classpath:/static/", "classpath:/static/components/")
                .setCachePeriod(0);
        
        // 确保根路径下的静态资源也能访问（通过Spring Boot默认机制）
        // Spring Boot会自动处理classpath:/static/下的文件，无需额外配置
    }
}