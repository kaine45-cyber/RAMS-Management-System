package com.example.resource.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record AllocationRequest(
        @NotNull Long employeeId,
        @NotNull Long projectId,
        @NotNull @Min(1) @Max(100) Integer allocationPercent,
        String roleInProject,
        LocalDate startDate,
        LocalDate endDate
) {
}
