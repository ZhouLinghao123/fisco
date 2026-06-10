package com.nlecloud.bctraceability.interceptor;

import com.nlecloud.bctraceability.model.User;
import com.nlecloud.bctraceability.util.JwtUtil;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

@Slf4j
@Component
public class AuthInterceptor implements HandlerInterceptor {

    private final JwtUtil jwtUtil;

    public AuthInterceptor(JwtUtil jwtUtil) {
        this.jwtUtil = jwtUtil;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        // 允许OPTIONS请求通过，解决CORS预检问题
        if (request.getMethod().equals("OPTIONS")) {
            return true;
        }
        
        String path = request.getRequestURI();
        
        // 允许静态资源和公开接口直接访问
        if (path == null) {
            return true;
        }
        
        // 静态资源路径
        if (path.equals("/") || 
            path.equals("/index.html") ||
            path.startsWith("/static/") ||
            path.startsWith("/components/") ||
            path.endsWith(".js") ||
            path.endsWith(".css") ||
            path.endsWith(".html") ||
            path.endsWith(".ico") ||
            path.endsWith(".png") ||
            path.endsWith(".jpg") ||
            path.endsWith(".jpeg") ||
            path.endsWith(".gif") ||
            path.endsWith(".svg") ||
            path.endsWith(".woff") ||
            path.endsWith(".woff2") ||
            path.endsWith(".ttf") ||
            path.endsWith(".eot")) {
            return true;
        }
        
        // 公开API接口
        if (path.contains("/user/login") || 
            path.contains("/trace/getallfood") ||
            path.contains("/api/statistics/overview") ||
            path.contains("/swagger-ui") ||
            path.contains("/api-docs") ||
            path.contains("/actuator")) {
            return true;
        }
        
        // 检查token
        String token = request.getHeader("Authorization");
        if (token != null && token.startsWith("Bearer ")) {
            token = token.substring(7);
        }

        User user = jwtUtil.checkToken(token);
        if (user != null) {
            AuthTokenStorage.setUser(user);
            return true;
        }

        // 没有token且不是公开接口，返回401
        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        return false;
    }

    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response, Object handler, Exception ex) {
        AuthTokenStorage.clear();
    }
}