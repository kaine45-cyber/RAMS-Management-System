package com.example.resource.dto.response;

public record EmployeeAllocationReportResponse(
        Long employeeId,
        String employeeName,
        Integer totalAllocation
) {
}
