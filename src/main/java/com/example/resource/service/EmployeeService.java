package com.example.resource.service;

import com.example.resource.dto.request.EmployeeRequest;
import com.example.resource.dto.response.EmployeeResponse;
import com.example.resource.dto.response.WorkloadResponse;

import java.util.List;

public interface EmployeeService {

    EmployeeResponse create(EmployeeRequest request);

    List<EmployeeResponse> findAll();

    EmployeeResponse findById(Long employeeId);

    WorkloadResponse getWorkload(Long employeeId);
}
