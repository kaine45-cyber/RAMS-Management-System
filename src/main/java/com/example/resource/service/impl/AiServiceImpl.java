package com.example.resource.service.impl;

import com.example.resource.dto.response.AiRecommendResponse;
import com.example.resource.dto.response.AiRiskResponse;
import com.example.resource.entity.Employee;
import com.example.resource.repository.AllocationRepository;
import com.example.resource.repository.EmployeeRepository;
import com.example.resource.service.AiService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.Normalizer;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
@Transactional(readOnly = true)
public class AiServiceImpl implements AiService {

    private static final Pattern NUMBER_PATTERN = Pattern.compile("(\\d{1,3})\\s*%?");
    private static final List<String> ROLE_KEYWORDS = List.of(
            "java", "backend", "frontend", "developer", "tester", "qa", "devops", "ba", "business analyst"
    );

    private final EmployeeRepository employeeRepository;
    private final AllocationRepository allocationRepository;

    public AiServiceImpl(EmployeeRepository employeeRepository, AllocationRepository allocationRepository) {
        this.employeeRepository = employeeRepository;
        this.allocationRepository = allocationRepository;
    }

    @Override
    public AiRecommendResponse recommend(String query) {
        int minimumAvailable = parseMinimumAvailable(query);
        String roleKeyword = parseRoleKeyword(query);

        List<AiRecommendResponse.RecommendedResource> resources = employeeRepository.findAll().stream()
                .map(employee -> toRecommendedResource(employee, minimumAvailable, roleKeyword))
                .flatMap(List::stream)
                .sorted(Comparator.comparing(AiRecommendResponse.RecommendedResource::available).reversed())
                .toList();

        return new AiRecommendResponse(resources);
    }

    @Override
    public AiRiskResponse detectRisk(String query) {
        List<Employee> employees = employeeRepository.findAll();
        if (employees.isEmpty()) {
            return new AiRiskResponse(
                    "No employee data available",
                    0,
                    0L,
                    List.of("Add employees before assessing team allocation risk")
            );
        }

        int totalAllocation = employees.stream()
                .mapToInt(employee -> totalAllocation(employee.getEmployeeId()))
                .sum();
        int capacityUsed = Math.round((totalAllocation * 100.0f) / (employees.size() * 100.0f));
        long availableOver50 = employees.stream()
                .filter(employee -> available(employee.getEmployeeId()) > 50)
                .count();

        List<String> warnings = new ArrayList<>();
        if (capacityUsed >= 90) {
            warnings.add("Team is using " + capacityUsed + "% capacity.");
        }
        if (availableOver50 < 2) {
            warnings.add("Only " + availableOver50 + " resource(s) are available over 50%.");
        }
        if (warnings.isEmpty()) {
            warnings.add("No major capacity risk detected for query: " + query);
        }

        return new AiRiskResponse(
                warnings.size() > 1 ? "HIGH" : "LOW",
                capacityUsed,
                availableOver50,
                warnings
        );
    }

    private List<AiRecommendResponse.RecommendedResource> toRecommendedResource(
            Employee employee,
            int minimumAvailable,
            String roleKeyword
    ) {
        int available = available(employee.getEmployeeId());
        if (available < minimumAvailable) {
            return List.of();
        }
        if (roleKeyword != null && !normalize(nullToEmpty(employee.getRole())).contains(roleKeyword)) {
            return List.of();
        }
        return List.of(new AiRecommendResponse.RecommendedResource(
                employee.getEmployeeId(),
                employee.getFullName(),
                employee.getRole(),
                available
        ));
    }

    private int parseMinimumAvailable(String query) {
        Matcher matcher = NUMBER_PATTERN.matcher(query);
        if (matcher.find()) {
            return Math.min(100, Integer.parseInt(matcher.group(1)));
        }
        return 0;
    }

    private String parseRoleKeyword(String query) {
        String normalizedQuery = normalize(query);
        return ROLE_KEYWORDS.stream()
                .filter(normalizedQuery::contains)
                .findFirst()
                .orElse(null);
    }

    private int totalAllocation(Long employeeId) {
        Long total = allocationRepository.sumAllocationByEmployee(employeeId);
        return total == null ? 0 : Math.toIntExact(total);
    }

    private int available(Long employeeId) {
        return Math.max(0, 100 - totalAllocation(employeeId));
    }

    private String normalize(String value) {
        String normalized = Normalizer.normalize(nullToEmpty(value), Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "");
        return normalized.toLowerCase(Locale.ROOT);
    }

    private String nullToEmpty(String value) {
        return value == null ? "" : value;
    }
}
