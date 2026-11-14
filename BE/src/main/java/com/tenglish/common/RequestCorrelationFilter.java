package com.tenglish.common;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.UUID;
import java.util.regex.Pattern;
import org.slf4j.MDC;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
public class RequestCorrelationFilter extends OncePerRequestFilter {
    public static final String HEADER = "X-Request-ID";
    private static final Pattern SAFE_ID = Pattern.compile("[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}");

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String incoming = request.getHeader(HEADER);
        var headers = request.getHeaders(HEADER);
        if (headers.hasMoreElements()) headers.nextElement();
        String id = incoming != null && !headers.hasMoreElements() && SAFE_ID.matcher(incoming).matches()
                ? incoming.toLowerCase(java.util.Locale.ROOT) : UUID.randomUUID().toString();
        response.setHeader(HEADER, id);
        String previous = MDC.get("request_id");
        MDC.put("request_id", id);
        try {
            chain.doFilter(request, response);
        } catch (Exception failure) {
            RequestLog.failed(request, failure);
            RequestLog.problem(response);
        } finally {
            try {
                RequestLog.completed(request, response);
            } finally {
                if (previous == null) MDC.remove("request_id"); else MDC.put("request_id", previous);
            }
        }
    }
}
