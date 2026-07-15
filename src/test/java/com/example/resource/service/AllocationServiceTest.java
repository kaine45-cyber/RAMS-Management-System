package com.example.resource.service;

import com.example.resource.dto.request.AllocationRequest;
import com.example.resource.dto.response.AllocationResponse;
import com.example.resource.entity.Allocation;
import com.example.resource.entity.Employee;
import com.example.resource.entity.Project;
import com.example.resource.entity.ProjectStatus;
import com.example.resource.exception.AllocationExceededException;
import com.example.resource.exception.CompletedProjectAllocationException;
import com.example.resource.repository.AllocationRepository;
import com.example.resource.repository.EmployeeRepository;
import com.example.resource.repository.ProjectRepository;
import com.example.resource.service.impl.AllocationServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AllocationServiceTest {

    @Mock
    private AllocationRepository allocationRepository;

    @Mock
    private EmployeeRepository employeeRepository;

    @Mock
    private ProjectRepository projectRepository;

    @InjectMocks
    private AllocationServiceImpl allocationService;

    @Test
    void createAllocation_whenCapacityIsAvailable_returnsSavedAllocation() {
        Employee employee = employee();
        Project project = activeProject();
        AllocationRequest request = request(1L, 1L, 40);

        when(employeeRepository.findById(1L)).thenReturn(Optional.of(employee));
        when(projectRepository.findById(1L)).thenReturn(Optional.of(project));
        when(allocationRepository.sumAllocationByEmployee(1L)).thenReturn(50L);
        when(allocationRepository.save(any(Allocation.class))).thenAnswer(invocation -> {
            Allocation allocation = invocation.getArgument(0);
            allocation.setAllocationId(10L);
            return allocation;
        });

        AllocationResponse response = allocationService.create(request);

        assertThat(response.allocationId()).isEqualTo(10L);
        assertThat(response.employeeId()).isEqualTo(1L);
        assertThat(response.projectId()).isEqualTo(1L);
        assertThat(response.allocationPercent()).isEqualTo(40);
    }

    @Test
    void createAllocation_whenTotalExceeds100_throwsAllocationExceeded() {
        Employee employee = employee();
        Project project = activeProject();
        AllocationRequest request = request(1L, 1L, 50);

        when(employeeRepository.findById(1L)).thenReturn(Optional.of(employee));
        when(projectRepository.findById(1L)).thenReturn(Optional.of(project));
        when(allocationRepository.sumAllocationByEmployee(1L)).thenReturn(60L);

        assertThatThrownBy(() -> allocationService.create(request))
                .isInstanceOf(AllocationExceededException.class)
                .hasMessage("Employee allocation exceeds 100%");

        verify(allocationRepository, never()).save(any(Allocation.class));
    }

    @Test
    void createAllocation_whenProjectCompleted_throwsCompletedProjectAllocation() {
        Employee employee = employee();
        Project project = completedProject();
        AllocationRequest request = request(1L, 2L, 20);

        when(employeeRepository.findById(1L)).thenReturn(Optional.of(employee));
        when(projectRepository.findById(2L)).thenReturn(Optional.of(project));

        assertThatThrownBy(() -> allocationService.create(request))
                .isInstanceOf(CompletedProjectAllocationException.class)
                .hasMessage("Cannot allocate resource to a completed project");

        verify(allocationRepository, never()).save(any(Allocation.class));
    }

    @Test
    void updateAllocation_excludesCurrentAllocationBeforeCheckingCapacity() {
        Employee employee = employee();
        Project project = activeProject();
        Allocation existing = new Allocation(5L, employee, project, 60, "Backend Developer",
                LocalDate.of(2026, 1, 1), LocalDate.of(2026, 6, 30));
        AllocationRequest request = request(1L, 1L, 80);

        when(allocationRepository.findById(5L)).thenReturn(Optional.of(existing));
        when(employeeRepository.findById(1L)).thenReturn(Optional.of(employee));
        when(projectRepository.findById(1L)).thenReturn(Optional.of(project));
        when(allocationRepository.sumAllocationByEmployeeExcludingAllocation(1L, 5L)).thenReturn(10L);
        when(allocationRepository.save(any(Allocation.class))).thenAnswer(invocation -> invocation.getArgument(0));

        AllocationResponse response = allocationService.update(5L, request);

        assertThat(response.allocationId()).isEqualTo(5L);
        assertThat(response.allocationPercent()).isEqualTo(80);
        verify(allocationRepository).sumAllocationByEmployeeExcludingAllocation(1L, 5L);
    }

    @Test
    void deleteAllocation_removesExistingAllocation() {
        Employee employee = employee();
        Project project = activeProject();
        Allocation existing = new Allocation(5L, employee, project, 40, "Backend Developer",
                LocalDate.of(2026, 1, 1), LocalDate.of(2026, 6, 30));

        when(allocationRepository.findById(5L)).thenReturn(Optional.of(existing));

        allocationService.delete(5L);

        verify(allocationRepository).delete(existing);
    }

    private AllocationRequest request(Long employeeId, Long projectId, Integer percent) {
        return new AllocationRequest(
                employeeId,
                projectId,
                percent,
                "Backend Developer",
                LocalDate.of(2026, 1, 1),
                LocalDate.of(2026, 6, 30)
        );
    }

    private Employee employee() {
        return new Employee(1L, "EMP001", "Tuan Ho Anh", "tuanha@company.com", "Senior Java Developer", "FSOFT-Q1");
    }

    private Project activeProject() {
        return new Project(1L, "NCG", "Next Core Gateway", "NCG Customer",
                LocalDate.of(2026, 1, 1), LocalDate.of(2026, 12, 31), ProjectStatus.ACTIVE);
    }

    private Project completedProject() {
        return new Project(2L, "INTAI", "Internal AI", "Internal",
                LocalDate.of(2026, 1, 1), LocalDate.of(2026, 12, 31), ProjectStatus.COMPLETED);
    }
}
