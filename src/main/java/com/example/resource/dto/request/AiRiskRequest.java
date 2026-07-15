package com.example.resource.dto.request;

import jakarta.validation.constraints.NotBlank;

public record AiRiskRequest(@NotBlank String query) {
}
