package com.example.resource.dto.response;

import com.example.resource.entity.ProjectStatus;

import java.time.LocalDate;

public record ProjectResponse(
        Long projectId,
        String projectCode,
        String projectName,
        String customer,
        LocalDate startDate,
        LocalDate endDate,
        ProjectStatus status
) {
}
