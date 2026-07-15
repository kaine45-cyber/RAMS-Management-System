package com.example.resource.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.info.Info;
import org.springframework.context.annotation.Configuration;

@Configuration
@OpenAPIDefinition(
        info = @Info(
                title = "Resource Allocation Management System API",
                version = "1.0",
                description = "APIs for employees, projects, resource allocations, reports, and AI demo features"
        )
)
public class OpenApiConfig {
}
