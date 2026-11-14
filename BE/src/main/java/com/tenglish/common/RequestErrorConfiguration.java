package com.tenglish.common;

import java.util.List;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.HandlerExceptionResolver;
import org.springframework.web.servlet.ModelAndView;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class RequestErrorConfiguration implements WebMvcConfigurer {
    @Override
    public void extendHandlerExceptionResolvers(List<HandlerExceptionResolver> resolvers) {
        // Last resort only: keep controller advice and framework 4xx handling intact.
        resolvers.add((request, response, handler, failure) -> {
            RequestLog.failed(request, failure);
            try {
                RequestLog.problem(response);
                return new ModelAndView();
            } catch (java.io.IOException unavailable) {
                // Let the outer correlation filter handle a transport failure without logging the error twice.
                return null;
            }
        });
    }
}
