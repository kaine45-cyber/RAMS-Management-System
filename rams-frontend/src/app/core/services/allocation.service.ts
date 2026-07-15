import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { Allocation, AllocationRequest } from '../models/allocation.model';

export interface AllocationFilter {
  employeeId?: number;
  projectId?: number;
}

@Injectable({ providedIn: 'root' })
export class AllocationService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/allocations';

  getAllocations(filter: AllocationFilter = {}): Observable<Allocation[]> {
    let params = new HttpParams();
    if (filter.employeeId != null) {
      params = params.set('employeeId', filter.employeeId);
    }
    if (filter.projectId != null) {
      params = params.set('projectId', filter.projectId);
    }
    return this.http.get<Allocation[]>(this.baseUrl, { params });
  }

  getAllocation(allocationId: number): Observable<Allocation> {
    return this.http.get<Allocation>(`${this.baseUrl}/${allocationId}`);
  }

  createAllocation(request: AllocationRequest): Observable<Allocation> {
    return this.http.post<Allocation>(this.baseUrl, request);
  }

  updateAllocation(allocationId: number, request: AllocationRequest): Observable<Allocation> {
    return this.http.put<Allocation>(`${this.baseUrl}/${allocationId}`, request);
  }

  deleteAllocation(allocationId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${allocationId}`);
  }
}
