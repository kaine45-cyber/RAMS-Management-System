export interface AiRecommendRequest {
  query: string;
}

export interface RecommendedResource {
  employeeId: number;
  employee: string;
  role: string | null;
  available: number;
}

export interface AiRecommendResponse {
  recommendedResources: RecommendedResource[];
}

export interface AiRiskRequest {
  query: string;
}

export interface AiRiskResponse {
  risk: string;
  teamCapacityUsed: number;
  resourcesAvailableOver50: number;
  warnings: string[];
}
