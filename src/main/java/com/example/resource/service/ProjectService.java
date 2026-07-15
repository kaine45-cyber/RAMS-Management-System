package com.example.resource.service;

import com.example.resource.dto.request.ProjectRequest;
import com.example.resource.dto.response.ProjectResponse;

import java.util.List;

public interface ProjectService {

    ProjectResponse create(ProjectRequest request);

    List<ProjectResponse> findAll();

    ProjectResponse findById(Long projectId);
}
