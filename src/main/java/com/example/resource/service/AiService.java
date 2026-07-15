package com.example.resource.service;

import com.example.resource.dto.response.AiRecommendResponse;
import com.example.resource.dto.response.AiRiskResponse;

public interface AiService {

    AiRecommendResponse recommend(String query);

    AiRiskResponse detectRisk(String query);
}
