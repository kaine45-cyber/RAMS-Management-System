package com.example.resource.dto.response;

import java.util.List;

public record AiRecommendResponse(List<RecommendedResource> recommendedResources) {

    public record RecommendedResource(
            Long employeeId,
            String employee,
            String role,
            Integer available
    ) {
    }
}
