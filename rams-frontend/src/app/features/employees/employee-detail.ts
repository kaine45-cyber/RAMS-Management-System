import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';

import { Allocation } from '../../core/models/allocation.model';
import { ApiError } from '../../core/models/api-error.model';
import { Employee, Workload } from '../../core/models/employee.model';
import { AllocationService } from '../../core/services/allocation.service';
import { EmployeeService } from '../../core/services/employee.service';
import { AllocationBar } from '../../shared/components/allocation-bar/allocation-bar';
import { AppIcon } from '../../shared/components/app-icon/app-icon';
import { EmptyState } from '../../shared/components/empty-state/empty-state';
import { ErrorState } from '../../shared/components/error-state/error-state';
import { LoadingSkeleton } from '../../shared/components/loading-skeleton/loading-skeleton';

@Component({
  selector: 'app-employee-detail',
  imports: [AllocationBar, AppIcon, EmptyState, ErrorState, LoadingSkeleton, MatButtonModule, RouterLink],
  template: `
    @if (loading()) {
      <app-loading-skeleton [rows]="7" />
    } @else if (errorMessage()) {
      <app-error-state
        title="Unable to load employee detail"
        [message]="errorMessage()"
        (retry)="load()" />
    } @else if (employee(); as item) {
      <header class="detail-header">
        <a class="back-link" routerLink="/employees" aria-label="Back to employees">
          <app-icon name="arrow-left" [size]="20" />
        </a>
        <div>
          <h1>{{ item.fullName }}</h1>
          <p>{{ item.employeeCode }} · {{ item.role || 'Unassigned role' }} · {{ item.department || 'Unassigned department' }}</p>
        </div>
      </header>

      <section class="detail-grid">
        <article class="surface profile-card">
          <div class="large-avatar">{{ initials(item.fullName) }}</div>
          <h2>{{ item.fullName }}</h2>
          <p>{{ item.role || 'Unassigned role' }}</p>
          <span>{{ item.email }}</span>
          <hr />

          @if (workload(); as load) {
            <div class="workload-heading">
              <span>Workload</span>
              <strong [class]="allocationTone(load.totalAllocation)">{{ load.totalAllocation }}% allocated</strong>
            </div>
            <div class="workload-track">
              <i [class]="allocationTone(load.totalAllocation)" [style.width.%]="clamped(load.totalAllocation)"></i>
            </div>
            <div class="metric-grid">
              <article>
                <span>Allocated</span>
                <strong [class]="allocationTone(load.totalAllocation)">{{ load.totalAllocation }}%</strong>
              </article>
              <article class="available">
                <span>Available</span>
                <strong>{{ load.available }}%</strong>
              </article>
            </div>
          }
        </article>

        <article class="surface history-card">
          <header>
            <h2>Allocation History</h2>
          </header>

          @if (!allocations().length) {
            <div class="empty-wrap">
              <app-empty-state
                title="No allocation history"
                description="This employee has not been allocated to any project yet." />
            </div>
          } @else {
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Project</th>
                    <th>Role in project</th>
                    <th>Allocation %</th>
                    <th>Start date</th>
                    <th>End date</th>
                  </tr>
                </thead>
                <tbody>
                  @for (allocation of allocations(); track allocation.allocationId) {
                    <tr>
                      <td>
                        <strong class="project-name">{{ allocation.projectName }}</strong>
                        <span class="project-code">{{ projectCode(allocation.projectName) }}</span>
                      </td>
                      <td>{{ allocation.roleInProject || 'Unassigned' }}</td>
                      <td>
                        <app-allocation-bar
                          [value]="allocation.allocationPercent"
                          [compact]="true"
                          [showStatus]="false" />
                      </td>
                      <td class="date">{{ formatDate(allocation.startDate) }}</td>
                      <td class="date">{{ formatDate(allocation.endDate) }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </article>
      </section>
    }
  `,
  styles: `
    .detail-header {
      align-items: center;
      display: flex;
      gap: 14px;
      margin: 6px 0 24px;
    }

    .back-link {
      align-items: center;
      color: var(--color-text-muted);
      display: inline-flex;
      height: 32px;
      justify-content: center;
      width: 32px;
    }

    .back-link:hover {
      color: var(--color-text-primary);
    }

    h1,
    h2,
    p {
      margin: 0;
    }

    h1 {
      font-size: 20px;
      font-weight: 700;
      line-height: 1.2;
    }

    .detail-header p {
      color: var(--color-text-muted);
      font-size: 15px;
      margin-top: 4px;
    }

    .detail-grid {
      display: grid;
      gap: 16px;
      grid-template-columns: minmax(320px, 420px) minmax(0, 1fr);
    }

    .profile-card {
      padding: 30px;
      text-align: center;
    }

    .large-avatar {
      align-items: center;
      background: #dbeafe;
      border-radius: 999px;
      color: var(--color-primary);
      display: inline-grid;
      font-size: 24px;
      font-weight: 700;
      height: 78px;
      margin-bottom: 20px;
      place-items: center;
      width: 78px;
    }

    .profile-card h2 {
      font-size: 18px;
      font-weight: 700;
    }

    .profile-card p,
    .profile-card > span {
      color: var(--color-text-muted);
      display: block;
      font-size: 14px;
      line-height: 1.45;
    }

    .profile-card hr {
      border: 0;
      border-top: 1px solid var(--color-divider);
      margin: 22px 0 18px;
    }

    .workload-heading {
      align-items: center;
      display: flex;
      justify-content: space-between;
      margin-bottom: 8px;
      text-align: left;
    }

    .workload-heading span {
      color: var(--color-text-muted);
      font-size: 14px;
    }

    .workload-heading strong {
      font-size: 14px;
      font-weight: 700;
    }

    .workload-track {
      background: var(--color-track);
      border-radius: 999px;
      height: 10px;
      overflow: hidden;
    }

    .workload-track i {
      border-radius: inherit;
      display: block;
      height: 100%;
    }

    .safe { color: var(--color-success); }
    .busy { color: var(--color-warning); }
    .danger { color: var(--color-danger); }
    .workload-track .safe { background: var(--color-success); }
    .workload-track .busy { background: var(--color-warning); }
    .workload-track .danger { background: var(--color-danger); }

    .metric-grid {
      display: grid;
      gap: 10px;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      margin-top: 14px;
    }

    .metric-grid article {
      background: #f8fafc;
      border-radius: var(--radius-md);
      padding: 14px;
    }

    .metric-grid .available {
      background: var(--color-success-soft);
    }

    .metric-grid span,
    .metric-grid strong {
      display: block;
    }

    .metric-grid span {
      color: var(--color-text-muted);
      font-size: 13px;
    }

    .metric-grid strong {
      font-size: 20px;
      font-weight: 700;
      margin-top: 4px;
    }

    .metric-grid .available strong {
      color: var(--color-success-strong);
    }

    .history-card {
      overflow: hidden;
    }

    .history-card header {
      border-bottom: 1px solid var(--color-divider);
      padding: 20px 18px;
    }

    .history-card h2 {
      font-size: 16px;
      font-weight: 700;
    }

    .project-name,
    .project-code {
      display: block;
    }

    .project-name {
      font-size: 14px;
      font-weight: 600;
    }

    .project-code,
    .date {
      color: var(--color-text-muted);
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 12px;
    }

    .empty-wrap {
      padding: 32px;
    }

    @media (max-width: 1100px) {
      .detail-grid {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 640px) {
      .detail-header {
        align-items: flex-start;
      }

      .profile-card {
        padding: 22px;
      }

      .metric-grid {
        grid-template-columns: 1fr;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EmployeeDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly employeeService = inject(EmployeeService);
  private readonly allocationService = inject(AllocationService);
  readonly employee = signal<Employee | null>(null);
  readonly workload = signal<Workload | null>(null);
  readonly allocations = signal<Allocation[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal('');
  readonly employeeId = computed(() => Number(this.route.snapshot.paramMap.get('id')));

  constructor() {
    this.load();
  }

  load(): void {
    const employeeId = this.employeeId();
    this.loading.set(true);
    this.errorMessage.set('');
    forkJoin({
      employee: this.employeeService.getEmployee(employeeId),
      workload: this.employeeService.getWorkload(employeeId),
      allocations: this.allocationService.getAllocations({ employeeId })
    }).subscribe({
      next: ({ employee, workload, allocations }) => {
        this.employee.set(employee);
        this.workload.set(workload);
        this.allocations.set(allocations);
        this.loading.set(false);
      },
      error: (error: ApiError) => {
        this.errorMessage.set(error.message);
        this.loading.set(false);
      }
    });
  }

  initials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (!parts.length) {
      return '?';
    }
    if (parts.length === 1) {
      return parts[0].slice(0, 2).toUpperCase();
    }
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }

  clamped(value: number): number {
    return Math.min(Math.max(value, 0), 100);
  }

  allocationTone(value: number): 'safe' | 'busy' | 'danger' {
    if (value > 90) {
      return 'danger';
    }
    if (value >= 80) {
      return 'busy';
    }
    return 'safe';
  }

  projectCode(projectName: string): string {
    return projectName
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => part[0])
      .join('')
      .slice(0, 5)
      .toUpperCase();
  }

  formatDate(value: string | null): string {
    if (!value) {
      return 'Unassigned';
    }
    return new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }).format(new Date(value));
  }
}
