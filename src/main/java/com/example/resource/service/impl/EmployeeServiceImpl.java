package com.example.resource.service.impl;

import com.example.resource.dto.request.EmployeeRequest;
import com.example.resource.dto.response.EmployeeResponse;
import com.example.resource.dto.response.WorkloadResponse;
import com.example.resource.entity.Employee;
import com.example.resource.exception.EmployeeNotFoundException;
import com.example.resource.repository.AllocationRepository;
import com.example.resource.repository.EmployeeRepository;
import com.example.resource.service.EmployeeService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class EmployeeServiceImpl implements EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final AllocationRepository allocationRepository;

    public EmployeeServiceImpl(EmployeeRepository employeeRepository, AllocationRepository allocationRepository) {
        this.employeeRepository = employeeRepository;
        this.allocationRepository = allocationRepository;
    }

    @Override
    @Transactional
    public EmployeeResponse create(EmployeeRequest request) {
        Employee employee = new Employee();
        employee.setEmployeeCode(request.employeeCode());
        employee.setFullName(request.fullName());
        employee.setEmail(request.email());
        employee.setRole(request.role());
        employee.setDepartment(request.department());
        return toResponse(employeeRepository.save(employee));
    }

    @Override
    public List<EmployeeResponse> findAll() {
        return employeeRepository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    public EmployeeResponse findById(Long employeeId) {
        return toResponse(getEmployee(employeeId));
    }

    @Override
    public WorkloadResponse getWorkload(Long employeeId) {
        Employee employee = getEmployee(employeeId);
        int totalAllocation = toInt(allocationRepository.sumAllocationByEmployee(employeeId));
        return new WorkloadResponse(
                employee.getEmployeeId(),
                employee.getFullName(),
                totalAllocation,
                Math.max(0, 100 - totalAllocation)
        );
    }

    private Employee getEmployee(Long employeeId) {
        return employeeRepository.findById(employeeId)
                .orElseThrow(() -> new EmployeeNotFoundException(employeeId));
    }

    private EmployeeResponse toResponse(Employee employee) {
        return new EmployeeResponse(
                employee.getEmployeeId(),
                employee.getEmployeeCode(),
                employee.getFullName(),
                employee.getEmail(),
                employee.getRole(),
                employee.getDepartment()
        );
    }

    private int toInt(Long value) {
        return value == null ? 0 : Math.toIntExact(value);
    }
}
