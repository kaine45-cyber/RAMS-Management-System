package com.example.resource.dto.response;

import java.time.LocalDate;

public record AllocationResponse(
        Long allocationId,
        Long employeeId,
        String employeeName,
        Long projectId,
        String projectName,
        Integer allocationPercent,
        String roleInProject,
        LocalDate startDate,
        LocalDate endDate
) {
}
