package com.example.resource.exception;

public class AllocationNotFoundException extends RuntimeException {

    public AllocationNotFoundException(Long allocationId) {
        super("Allocation not found with id: " + allocationId);
    }
}
