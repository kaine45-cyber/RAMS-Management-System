package com.example.resource.dto.response;

public record AvailableResourceResponse(
        Long employeeId,
        String employeeName,
        Integer totalAllocation,
        Integer available
) {
}
