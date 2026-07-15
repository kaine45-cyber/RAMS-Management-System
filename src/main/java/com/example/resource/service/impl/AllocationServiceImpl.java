package com.example.resource.service.impl;

import com.example.resource.dto.request.AllocationRequest;
import com.example.resource.dto.response.AllocationResponse;
import com.example.resource.entity.Allocation;
import com.example.resource.entity.Employee;
import com.example.resource.entity.Project;
import com.example.resource.entity.ProjectStatus;
import com.example.resource.exception.AllocationExceededException;
import com.example.resource.exception.AllocationNotFoundException;
import com.example.resource.exception.CompletedProjectAllocationException;
import com.example.resource.exception.EmployeeNotFoundException;
import com.example.resource.exception.ProjectNotFoundException;
import com.example.resource.repository.AllocationRepository;
import com.example.resource.repository.EmployeeRepository;
import com.example.resource.repository.ProjectRepository;
import com.example.resource.service.AllocationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class AllocationServiceImpl implements AllocationService {

    private static final Logger log = LoggerFactory.getLogger(AllocationServiceImpl.class);

    private final AllocationRepository allocationRepository;
    private final EmployeeRepository employeeRepository;
    private final ProjectRepository projectRepository;

    public AllocationServiceImpl(AllocationRepository allocationRepository,
                                 EmployeeRepository employeeRepository,
                                 ProjectRepository projectRepository) {
        this.allocationRepository = allocationRepository;
        this.employeeRepository = employeeRepository;
        this.projectRepository = projectRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<AllocationResponse> findAll(Long employeeId, Long projectId) {
        return allocationRepository.findAllocations(employeeId, projectId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public AllocationResponse findById(Long allocationId) {
        Allocation allocation = allocationRepository.findById(allocationId)
                .orElseThrow(() -> new AllocationNotFoundException(allocationId));
        return toResponse(allocation);
    }

    @Override
    public AllocationResponse create(AllocationRequest request) {
        Employee employee = findEmployee(request.employeeId());
        Project project = findProject(request.projectId());
        rejectCompletedProject(project);
        validateEmployeeCapacity(employee.getEmployeeId(), request.allocationPercent(), null);

        Allocation allocation = new Allocation();
        applyRequest(allocation, employee, project, request);
        Allocation saved = allocationRepository.save(allocation);

        log.info("Create allocation: employeeId={}, projectId={}, percent={}",
                employee.getEmployeeId(), project.getProjectId(), request.allocationPercent());
        return toResponse(saved);
    }

    @Override
    public AllocationResponse update(Long allocationId, AllocationRequest request) {
        Allocation allocation = allocationRepository.findById(allocationId)
                .orElseThrow(() -> new AllocationNotFoundException(allocationId));
        Employee employee = findEmployee(request.employeeId());
        Project project = findProject(request.projectId());
        rejectCompletedProject(project);
        validateEmployeeCapacity(employee.getEmployeeId(), request.allocationPercent(), allocationId);

        applyRequest(allocation, employee, project, request);
        Allocation saved = allocationRepository.save(allocation);

        log.info("Update allocation: allocationId={}, employeeId={}, projectId={}, percent={}",
                allocationId, employee.getEmployeeId(), project.getProjectId(), request.allocationPercent());
        return toResponse(saved);
    }

    @Override
    public void delete(Long allocationId) {
        Allocation allocation = allocationRepository.findById(allocationId)
                .orElseThrow(() -> new AllocationNotFoundException(allocationId));
        allocationRepository.delete(allocation);

        log.info("Remove allocation: allocationId={}, employeeId={}, projectId={}, percent={}",
                allocationId,
                allocation.getEmployee().getEmployeeId(),
                allocation.getProject().getProjectId(),
                allocation.getAllocationPercent());
    }

    private void validateEmployeeCapacity(Long employeeId, Integer newPercent, Long currentAllocationId) {
        long currentTotal = currentAllocationId == null
                ? safeLong(allocationRepository.sumAllocationByEmployee(employeeId))
                : safeLong(allocationRepository.sumAllocationByEmployeeExcludingAllocation(employeeId, currentAllocationId));

        if (currentTotal + newPercent > 100) {
            throw new AllocationExceededException();
        }
    }

    private void rejectCompletedProject(Project project) {
        if (project.getStatus() == ProjectStatus.COMPLETED) {
            throw new CompletedProjectAllocationException();
        }
    }

    private void applyRequest(Allocation allocation, Employee employee, Project project, AllocationRequest request) {
        allocation.setEmployee(employee);
        allocation.setProject(project);
        allocation.setAllocationPercent(request.allocationPercent());
        allocation.setRoleInProject(request.roleInProject());
        allocation.setStartDate(request.startDate());
        allocation.setEndDate(request.endDate());
    }

    private Employee findEmployee(Long employeeId) {
        return employeeRepository.findById(employeeId)
                .orElseThrow(() -> new EmployeeNotFoundException(employeeId));
    }

    private Project findProject(Long projectId) {
        return projectRepository.findById(projectId)
                .orElseThrow(() -> new ProjectNotFoundException(projectId));
    }

    private AllocationResponse toResponse(Allocation allocation) {
        return new AllocationResponse(
                allocation.getAllocationId(),
                allocation.getEmployee().getEmployeeId(),
                allocation.getEmployee().getFullName(),
                allocation.getProject().getProjectId(),
                allocation.getProject().getProjectName(),
                allocation.getAllocationPercent(),
                allocation.getRoleInProject(),
                allocation.getStartDate(),
                allocation.getEndDate()
        );
    }

    private long safeLong(Long value) {
        return value == null ? 0L : value;
    }
}
