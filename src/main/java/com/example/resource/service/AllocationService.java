package com.example.resource.service;

import com.example.resource.dto.request.AllocationRequest;
import com.example.resource.dto.response.AllocationResponse;

import java.util.List;

public interface AllocationService {

    List<AllocationResponse> findAll(Long employeeId, Long projectId);

    AllocationResponse findById(Long allocationId);

    AllocationResponse create(AllocationRequest request);

    AllocationResponse update(Long allocationId, AllocationRequest request);

    void delete(Long allocationId);
}
