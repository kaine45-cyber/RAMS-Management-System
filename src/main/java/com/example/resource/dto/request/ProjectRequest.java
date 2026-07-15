package com.example.resource.dto.request;

import com.example.resource.entity.ProjectStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record ProjectRequest(
        @NotBlank String projectCode,
        @NotBlank String projectName,
        String customer,
        LocalDate startDate,
        LocalDate endDate,
        @NotNull ProjectStatus status
) {
}
