package com.example.resource.service;

import com.example.resource.dto.response.AvailableResourceResponse;
import com.example.resource.dto.response.EmployeeAllocationReportResponse;

import java.util.List;

public interface ReportService {

    List<EmployeeAllocationReportResponse> getUtilization();

    List<AvailableResourceResponse> getAvailableResources();

    List<EmployeeAllocationReportResponse> getOverloadedEmployees();
}
