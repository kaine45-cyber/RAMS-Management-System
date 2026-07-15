package com.example.resource.controller;

import com.example.resource.dto.request.AllocationRequest;
import com.example.resource.dto.response.AllocationResponse;
import com.example.resource.service.AllocationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/allocations")
@Tag(name = "Allocations")
public class AllocationController {

    private final AllocationService allocationService;

    public AllocationController(AllocationService allocationService) {
        this.allocationService = allocationService;
    }

    @GetMapping
    @Operation(summary = "List allocations with optional employee or project filter")
    public List<AllocationResponse> findAll(@RequestParam(required = false) Long employeeId,
                                            @RequestParam(required = false) Long projectId) {
        return allocationService.findAll(employeeId, projectId);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get allocation by id")
    public AllocationResponse findById(@PathVariable("id") Long id) {
        return allocationService.findById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create allocation")
    public AllocationResponse create(@Valid @RequestBody AllocationRequest request) {
        return allocationService.create(request);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update allocation")
    public AllocationResponse update(@PathVariable("id") Long id, @Valid @RequestBody AllocationRequest request) {
        return allocationService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete allocation")
    public void delete(@PathVariable("id") Long id) {
        allocationService.delete(id);
    }
}
