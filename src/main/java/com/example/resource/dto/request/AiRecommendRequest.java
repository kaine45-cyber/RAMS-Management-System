package com.example.resource.dto.request;

import jakarta.validation.constraints.NotBlank;

public record AiRecommendRequest(@NotBlank String query) {
}
