package com.tenglish.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {
    private final String[] allowedOrigins;

    public WebConfig(@Value("${app.cors.allowed-origins}") String[] allowedOrigins) {
        this.allowedOrigins = allowedOrigins.clone();
        for (String value : this.allowedOrigins) {
            var origin = java.net.URI.create(value);
            if (!("http".equals(origin.getScheme()) || "https".equals(origin.getScheme()))
                    || origin.getHost() == null || origin.getUserInfo() != null
                    || !origin.getPath().isEmpty() || origin.getQuery() != null || origin.getFragment() != null)
                throw new IllegalArgumentException("app.cors.allowed-origins must contain exact HTTP origins");
        }
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins(allowedOrigins)
                .allowedMethods("GET", "HEAD", "PUT", "PATCH", "POST", "DELETE", "OPTIONS")
                .allowedHeaders("Content-Type", "Accept", "X-XSRF-TOKEN")
                .allowCredentials(true)
                .maxAge(3600);
    }
}
