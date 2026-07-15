package com.example.resource.service.impl;

import com.example.resource.dto.request.ProjectRequest;
import com.example.resource.dto.response.ProjectResponse;
import com.example.resource.entity.Project;
import com.example.resource.exception.ProjectNotFoundException;
import com.example.resource.repository.ProjectRepository;
import com.example.resource.service.ProjectService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class ProjectServiceImpl implements ProjectService {

    private final ProjectRepository projectRepository;

    public ProjectServiceImpl(ProjectRepository projectRepository) {
        this.projectRepository = projectRepository;
    }

    @Override
    @Transactional
    public ProjectResponse create(ProjectRequest request) {
        Project project = new Project();
        project.setProjectCode(request.projectCode());
        project.setProjectName(request.projectName());
        project.setCustomer(request.customer());
        project.setStartDate(request.startDate());
        project.setEndDate(request.endDate());
        project.setStatus(request.status());
        return toResponse(projectRepository.save(project));
    }

    @Override
    public List<ProjectResponse> findAll() {
        return projectRepository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    public ProjectResponse findById(Long projectId) {
        return toResponse(getProject(projectId));
    }

    private Project getProject(Long projectId) {
        return projectRepository.findById(projectId)
                .orElseThrow(() -> new ProjectNotFoundException(projectId));
    }

    private ProjectResponse toResponse(Project project) {
        return new ProjectResponse(
                project.getProjectId(),
                project.getProjectCode(),
                project.getProjectName(),
                project.getCustomer(),
                project.getStartDate(),
                project.getEndDate(),
                project.getStatus()
        );
    }
}
