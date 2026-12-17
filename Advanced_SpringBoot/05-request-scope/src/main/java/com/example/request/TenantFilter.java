package com.example.request;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Objects;
import java.util.UUID;

/** Fills in the context once, at the edge of the app. */
@Component
public class TenantFilter extends OncePerRequestFilter {
    private final RequestContext context;

    public TenantFilter(RequestContext context) {
        this.context = context;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {
        // A real app takes the tenant from the logged-in user. A header keeps the demo short.
        context.setTenant(Objects.requireNonNullElse(request.getHeader("X-Tenant"), "public"));
        context.setRequestId(UUID.randomUUID().toString());
        response.setHeader("X-Request-Id", context.getRequestId());
        chain.doFilter(request, response);
    }
}
