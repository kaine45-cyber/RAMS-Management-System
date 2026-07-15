import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { AvailableResourceRow, UtilizationRow } from '../models/report.model';

@Injectable({ providedIn: 'root' })
export class ReportService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/reports';

  getUtilization(): Observable<UtilizationRow[]> {
    return this.http.get<UtilizationRow[]>(`${this.baseUrl}/utilization`);
  }

  getAvailable(): Observable<AvailableResourceRow[]> {
    return this.http.get<AvailableResourceRow[]>(`${this.baseUrl}/available`);
  }

  getOverloaded(): Observable<UtilizationRow[]> {
    return this.http.get<UtilizationRow[]>(`${this.baseUrl}/overloaded`);
  }
}
