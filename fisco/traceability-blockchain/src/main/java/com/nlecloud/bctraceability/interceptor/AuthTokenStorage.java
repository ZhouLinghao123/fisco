package com.nlecloud.bctraceability.interceptor;

import com.nlecloud.bctraceability.model.User;
import jakarta.servlet.http.HttpServletRequest;

public class AuthTokenStorage {
    private static final ThreadLocal<User> USER_HOLDER = new ThreadLocal<>();

    public static void setUser(User user) {
        USER_HOLDER.set(user);
    }

    public static User getUser() {
        return USER_HOLDER.get();
    }

    public static void clear() {
        USER_HOLDER.remove();
    }
}