package com.example.resource.dto.response;

public record EmployeeResponse(
        Long employeeId,
        String employeeCode,
        String fullName,
        String email,
        String role,
        String department
) {
}
