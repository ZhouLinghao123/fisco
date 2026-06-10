package com.nlecloud.bctraceability.util;

import com.nlecloud.bctraceability.model.User;
import io.jsonwebtoken.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Date;

@Slf4j
@Component
public class JwtUtil {
    
    @Value("${jwt.secret:traceability-secret-key-2025-change-in-production}")
    private String secret;
    
    @Value("${jwt.expire-time:86400000}")
    private long expireTime;
    
    private String getSecretKey() {
        return Base64.getEncoder().encodeToString(
                secret.getBytes(StandardCharsets.UTF_8)
        );
    }

    public String generateToken(String id, String username, String signUserId) {
        Date validity = new Date(System.currentTimeMillis() + expireTime);

        return Jwts.builder()
                .setSubject(id)
                .setIssuer("traceability-system")
                .setIssuedAt(new Date())
                .claim("id", id)
                .claim("username", username)
                .claim("signUserId", signUserId)
                .signWith(SignatureAlgorithm.HS256, getSecretKey())
                .setExpiration(validity)
                .compact();
    }

    public User checkToken(String token) {
        if (token == null || token.trim().isEmpty()) {
            return null;
        }

        try {
            Claims claims = Jwts.parser()
                    .setSigningKey(getSecretKey())
                    .build()
                    .parseClaimsJws(token)
                    .getBody();

            String id = claims.get("id", String.class);
            String username = claims.get("username", String.class);
            String signUserId = claims.get("signUserId", String.class);

            User user = new User();
            user.setId(id);
            user.setUsername(username);
            user.setSignUserId(signUserId);

            return user;
        } catch (Exception e) {
            log.error("无效的token：" + token, e);
            return null;
        }
    }
}
