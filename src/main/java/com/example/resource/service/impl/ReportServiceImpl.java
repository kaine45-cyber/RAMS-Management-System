package com.example.resource.service.impl;

import com.example.resource.dto.response.AvailableResourceResponse;
import com.example.resource.dto.response.EmployeeAllocationReportResponse;
import com.example.resource.repository.AllocationRepository;
import com.example.resource.repository.EmployeeAllocationSummary;
import com.example.resource.service.ReportService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class ReportServiceImpl implements ReportService {

    private final AllocationRepository allocationRepository;

    public ReportServiceImpl(AllocationRepository allocationRepository) {
        this.allocationRepository = allocationRepository;
    }

    @Override
    public List<EmployeeAllocationReportResponse> getUtilization() {
        return summaries().stream()
                .map(summary -> new EmployeeAllocationReportResponse(
                        summary.getEmployeeId(),
                        summary.getEmployeeName(),
                        total(summary)
                ))
                .toList();
    }

    @Override
    public List<AvailableResourceResponse> getAvailableResources() {
        return summaries().stream()
                .map(summary -> new AvailableResourceResponse(
                        summary.getEmployeeId(),
                        summary.getEmployeeName(),
                        total(summary),
                        Math.max(0, 100 - total(summary))
                ))
                .filter(response -> response.totalAllocation() < 100)
                .toList();
    }

    @Override
    public List<EmployeeAllocationReportResponse> getOverloadedEmployees() {
        return summaries().stream()
                .filter(summary -> total(summary) > 90)
                .map(summary -> new EmployeeAllocationReportResponse(
                        summary.getEmployeeId(),
                        summary.getEmployeeName(),
                        total(summary)
                ))
                .toList();
    }

    private List<EmployeeAllocationSummary> summaries() {
        return allocationRepository.findEmployeeAllocationSummaries();
    }

    private int total(EmployeeAllocationSummary summary) {
        return summary.getTotalAllocation() == null ? 0 : Math.toIntExact(summary.getTotalAllocation());
    }
}
