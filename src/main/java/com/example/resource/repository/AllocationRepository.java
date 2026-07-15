package com.example.resource.repository;

import com.example.resource.entity.Allocation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface AllocationRepository extends JpaRepository<Allocation, Long> {

    @Query("""
            SELECT a
            FROM Allocation a
            JOIN FETCH a.employee
            JOIN FETCH a.project
            WHERE (:employeeId IS NULL OR a.employee.employeeId = :employeeId)
              AND (:projectId IS NULL OR a.project.projectId = :projectId)
            ORDER BY a.allocationId
            """)
    List<Allocation> findAllocations(@Param("employeeId") Long employeeId,
                                     @Param("projectId") Long projectId);

    @Query("SELECT COALESCE(SUM(a.allocationPercent), 0) FROM Allocation a WHERE a.employee.employeeId = :employeeId")
    Long sumAllocationByEmployee(@Param("employeeId") Long employeeId);

    @Query("""
            SELECT COALESCE(SUM(a.allocationPercent), 0)
            FROM Allocation a
            WHERE a.employee.employeeId = :employeeId
              AND a.allocationId <> :allocationId
            """)
    Long sumAllocationByEmployeeExcludingAllocation(@Param("employeeId") Long employeeId,
                                                    @Param("allocationId") Long allocationId);

    @Query("""
            SELECT e.employeeId AS employeeId,
                   e.fullName AS employeeName,
                   COALESCE(SUM(a.allocationPercent), 0) AS totalAllocation
            FROM Employee e
            LEFT JOIN e.allocations a
            GROUP BY e.employeeId, e.fullName
            ORDER BY e.employeeId
            """)
    List<EmployeeAllocationSummary> findEmployeeAllocationSummaries();
}
