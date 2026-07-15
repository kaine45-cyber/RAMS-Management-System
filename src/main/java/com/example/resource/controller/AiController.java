package com.example.resource.controller;

import com.example.resource.dto.request.AiRecommendRequest;
import com.example.resource.dto.request.AiRiskRequest;
import com.example.resource.dto.response.AiRecommendResponse;
import com.example.resource.dto.response.AiRiskResponse;
import com.example.resource.service.AiService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/ai")
@Tag(name = "AI Demo")
public class AiController {

    private final AiService aiService;

    public AiController(AiService aiService) {
        this.aiService = aiService;
    }

    @PostMapping("/recommend")
    @Operation(summary = "Recommend available resources with rule-based parsing")
    public AiRecommendResponse recommend(@Valid @RequestBody AiRecommendRequest request) {
        return aiService.recommend(request.query());
    }

    @PostMapping("/risk")
    @Operation(summary = "Detect allocation risk with rule-based capacity analysis")
    public AiRiskResponse detectRisk(@Valid @RequestBody AiRiskRequest request) {
        return aiService.detectRisk(request.query());
    }
}
