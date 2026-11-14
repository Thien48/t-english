package com.tenglish.common;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.servlet.HandlerMapping;

final class RequestLog {
    private static final Logger log = LoggerFactory.getLogger(RequestLog.class);
    private static final String ERROR_LOGGED = RequestLog.class.getName() + ".errorLogged";
    private RequestLog() {}

    static String route(HttpServletRequest request) {
        Object pattern = request.getAttribute(HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE);
        // Never log the raw URL: even path segments (or an unmatched path) may contain personal data.
        return pattern == null ? "[unmapped]" : pattern.toString();
    }

    static void failed(HttpServletRequest request, Exception failure) {
        if (Boolean.TRUE.equals(request.getAttribute(ERROR_LOGGED))) return;
        request.setAttribute(ERROR_LOGGED, true);
        log.atError().addKeyValue("event", "request_failed").addKeyValue("path", route(request))
                .addKeyValue("exception_type", failure.getClass().getName())
                .log("Unhandled server error");
    }

    static void completed(HttpServletRequest request, HttpServletResponse response) {
        log.atInfo().addKeyValue("event", "request_completed").addKeyValue("path", route(request))
                .addKeyValue("status", response.getStatus()).log("Request completed");
    }

    static void problem(HttpServletResponse response) throws IOException {
        if (response.isCommitted()) return;
        response.resetBuffer();
        response.setStatus(500);
        response.setContentType("application/problem+json");
        response.setHeader("Cache-Control", "no-store");
        response.getWriter().write("{\"type\":\"about:blank\",\"title\":\"Internal Server Error\",\"status\":500,\"detail\":\"An unexpected server error occurred.\"}");
    }
}
