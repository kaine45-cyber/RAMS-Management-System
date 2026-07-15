package com.example.resource.dto.response;

import java.util.List;

public record AiRiskResponse(
        String risk,
        Integer teamCapacityUsed,
        Long resourcesAvailableOver50,
        List<String> warnings
) {
}
