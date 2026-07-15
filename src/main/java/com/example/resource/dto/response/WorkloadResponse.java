package com.example.resource.dto.response;

public record WorkloadResponse(
        Long employeeId,
        String employeeName,
        Integer totalAllocation,
        Integer available
) {
}
