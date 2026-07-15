import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import {
  AiRecommendRequest,
  AiRecommendResponse,
  AiRiskRequest,
  AiRiskResponse
} from '../models/ai.model';

@Injectable({ providedIn: 'root' })
export class AiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/ai';

  recommend(request: AiRecommendRequest): Observable<AiRecommendResponse> {
    return this.http.post<AiRecommendResponse>(`${this.baseUrl}/recommend`, request);
  }

  detectRisk(request: AiRiskRequest): Observable<AiRiskResponse> {
    return this.http.post<AiRiskResponse>(`${this.baseUrl}/risk`, request);
  }
}
