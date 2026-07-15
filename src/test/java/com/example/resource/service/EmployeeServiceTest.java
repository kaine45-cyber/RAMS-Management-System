package com.example.resource.service;

import com.example.resource.dto.response.WorkloadResponse;
import com.example.resource.entity.Employee;
import com.example.resource.repository.AllocationRepository;
import com.example.resource.repository.EmployeeRepository;
import com.example.resource.service.impl.EmployeeServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EmployeeServiceTest {

    @Mock
    private EmployeeRepository employeeRepository;

    @Mock
    private AllocationRepository allocationRepository;

    @InjectMocks
    private EmployeeServiceImpl employeeService;

    @Test
    void getWorkload_returnsTotalAllocationAndAvailablePercent() {
        Employee employee = new Employee(1L, "EMP001", "Tuan Ho Anh", "tuanha@company.com",
                "Senior Java Developer", "FSOFT-Q1");

        when(employeeRepository.findById(1L)).thenReturn(Optional.of(employee));
        when(allocationRepository.sumAllocationByEmployee(1L)).thenReturn(75L);

        WorkloadResponse response = employeeService.getWorkload(1L);

        assertThat(response.employeeId()).isEqualTo(1L);
        assertThat(response.employeeName()).isEqualTo("Tuan Ho Anh");
        assertThat(response.totalAllocation()).isEqualTo(75);
        assertThat(response.available()).isEqualTo(25);
    }
}
