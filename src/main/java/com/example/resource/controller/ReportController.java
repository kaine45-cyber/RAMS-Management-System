package com.example.resource.controller;

import com.example.resource.dto.response.AvailableResourceResponse;
import com.example.resource.dto.response.EmployeeAllocationReportResponse;
import com.example.resource.service.ReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/reports")
@Tag(name = "Reports")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/utilization")
    @Operation(summary = "Employee utilization report")
    public List<EmployeeAllocationReportResponse> getUtilization() {
        return reportService.getUtilization();
    }

    @GetMapping("/available")
    @Operation(summary = "Available resource report")
    public List<AvailableResourceResponse> getAvailableResources() {
        return reportService.getAvailableResources();
    }

    @GetMapping("/overloaded")
    @Operation(summary = "Overloaded employee report")
    public List<EmployeeAllocationReportResponse> getOverloadedEmployees() {
        return reportService.getOverloadedEmployees();
    }
}
