import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';

import { ApiError } from '../../core/models/api-error.model';
import { Employee } from '../../core/models/employee.model';
import { Project } from '../../core/models/project.model';
import { AvailableResourceRow, UtilizationRow } from '../../core/models/report.model';
import { EmployeeService } from '../../core/services/employee.service';
import { ProjectService } from '../../core/services/project.service';
import { ReportService } from '../../core/services/report.service';
import { AllocationBar } from '../../shared/components/allocation-bar/allocation-bar';
import { AppIcon } from '../../shared/components/app-icon/app-icon';
import { EmployeeAvatar } from '../../shared/components/employee-avatar/employee-avatar';
import { EmptyState } from '../../shared/components/empty-state/empty-state';
import { ErrorState } from '../../shared/components/error-state/error-state';
import { LoadingSkeleton } from '../../shared/components/loading-skeleton/loading-skeleton';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { StatCard } from '../../shared/components/stat-card/stat-card';
import { EmployeeFormDialog } from '../employees/employee-form-dialog';
import { ProjectFormDialog } from '../projects/project-form-dialog';

@Component({
  selector: 'app-dashboard',
  imports: [
    AllocationBar,
    AppIcon,
    EmployeeAvatar,
    EmptyState,
    ErrorState,
    LoadingSkeleton,
    MatButtonModule,
    MatDialogModule,
    MatSnackBarModule,
    PageHeader,
    RouterLink,
    StatCard
  ],
  template: `
    <app-page-header title="Dashboard" [description]="'Resource overview as of today - ' + todayLabel()" />

    @if (loading()) {
      <app-loading-skeleton [rows]="8" />
    } @else if (errorMessage()) {
      <app-error-state title="Unable to load dashboard" [message]="errorMessage()" (retry)="load()" />
    } @else {
      <section class="kpi-grid">
        <app-stat-card
          label="Total employees"
          [value]="employees().length"
          hint="Across all departments"
          icon="users"
          tone="primary" />
        <app-stat-card
          label="Active projects"
          [value]="activeProjects().length"
          [hint]="projects().length + ' total projects'"
          icon="briefcase"
          tone="success" />
        <app-stat-card
          label="Available resources"
          [value]="available().length"
          hint="Below 100% allocation"
          icon="user-check"
          tone="info" />
        <app-stat-card
          label="Overloaded employees"
          [value]="overloaded().length"
          hint="Above 90% allocation"
          icon="alert"
          tone="danger" />
      </section>

      <section class="dashboard-grid">
        <article class="surface chart-card workload-card">
          <h2>Workload Overview</h2>
          @if (!utilization().length) {
            <app-empty-state title="No workload data" description="No allocations have been reported yet." />
          } @else {
            <div class="bar-chart">
              <div class="axis">
                <span>100%</span>
                <span>75%</span>
                <span>50%</span>
                <span>25%</span>
                <span>0%</span>
              </div>
              <div class="plot">
                @for (row of utilization(); track row.employeeId) {
                  <div class="bar-column">
                    <div class="bar-space">
                      <span
                        class="bar {{ allocationTone(row.totalAllocation) }}"
                        [style.height.%]="clampedAllocation(row.totalAllocation)"
                        [attr.title]="row.employeeName + ': ' + row.totalAllocation + '%'"></span>
                    </div>
                    <span class="bar-label">{{ shortName(row.employeeName) }}</span>
                  </div>
                }
              </div>
            </div>
          }
        </article>

        <article class="surface chart-card capacity-card">
          <h2>Capacity Distribution</h2>
          <div class="donut" [style.background]="donutGradient()" aria-label="Capacity distribution"></div>
          <div class="legend">
            <span class="safe"><i></i> Safe (0-79%)</span>
            <span class="busy"><i></i> Near Overload (80-90%)</span>
            <span class="danger"><i></i> Overloaded (&gt;90%)</span>
          </div>
        </article>
      </section>

      <section class="two-column">
        <article class="surface list-card">
          <header class="card-heading">
            <h2><app-icon name="alert" [size]="20" /> Near Overload</h2>
            <span class="count warning">{{ overloaded().length }} employees</span>
          </header>
          @if (!overloaded().length) {
            <app-empty-state title="No overloaded employees" description="No employee is above 90% allocation." />
          } @else {
            <div class="resource-list compact-list">
              @for (row of pagedOverloaded(); track row.employeeId) {
                <article class="resource-row">
                  <app-employee-avatar [name]="row.employeeName" [value]="row.totalAllocation" />
                  <div>
                    <strong>{{ row.employeeName }}</strong>
                    <span>{{ employeeRole(row.employeeId) }}</span>
                    <app-allocation-bar [value]="row.totalAllocation" [compact]="true" [showStatus]="false" />
                  </div>
                  <span class="free danger-pill">{{ row.totalAllocation }}%</span>
                </article>
              }
            </div>
            @if (overloaded().length > dashboardListPageSize) {
              <footer class="pagination-bar list-pagination">
                <span>{{ pageRange(overloadedPage(), overloaded().length, dashboardListPageSize) }}</span>
                <div class="pagination-actions">
                  <button mat-stroked-button type="button" [disabled]="overloadedPage() === 1" (click)="changeOverloadedPage(-1)">
                    Previous
                  </button>
                  <span>Page {{ overloadedPage() }} of {{ overloadedTotalPages() }}</span>
                  <button mat-stroked-button type="button" [disabled]="overloadedPage() === overloadedTotalPages()" (click)="changeOverloadedPage(1)">
                    Next
                  </button>
                </div>
              </footer>
            }
          }
        </article>

        <article class="surface list-card">
          <header class="card-heading">
            <h2><app-icon name="activity" [size]="20" /> Available Capacity</h2>
            <span class="count success">{{ available().length }} employees</span>
          </header>
          @if (!available().length) {
            <app-empty-state title="No available capacity" description="All employees are fully allocated." />
          } @else {
            <div class="resource-list">
              @for (row of pagedAvailable(); track row.employeeId) {
                <article class="resource-row">
                  <app-employee-avatar [name]="row.employeeName" [value]="row.totalAllocation" />
                  <div>
                    <strong>{{ row.employeeName }}</strong>
                    <span>{{ employeeRole(row.employeeId) }}</span>
                    <app-allocation-bar [value]="row.totalAllocation" [compact]="true" [showStatus]="false" />
                  </div>
                  <span class="free">{{ row.available }}% free</span>
                </article>
              }
            </div>
            @if (available().length > dashboardListPageSize) {
              <footer class="pagination-bar list-pagination">
                <span>{{ pageRange(availablePage(), available().length, dashboardListPageSize) }}</span>
                <div class="pagination-actions">
                  <button mat-stroked-button type="button" [disabled]="availablePage() === 1" (click)="changeAvailablePage(-1)">
                    Previous
                  </button>
                  <span>Page {{ availablePage() }} of {{ availableTotalPages() }}</span>
                  <button mat-stroked-button type="button" [disabled]="availablePage() === availableTotalPages()" (click)="changeAvailablePage(1)">
                    Next
                  </button>
                </div>
              </footer>
            }
          }
        </article>
      </section>

      <section class="surface quick-actions">
        <h2>Quick Actions</h2>
        <div class="actions-row">
          <button mat-stroked-button type="button" (click)="openEmployeeDialog()">
            <app-icon name="plus" [size]="15" />
            Add Employee
          </button>
          <button mat-stroked-button type="button" (click)="openProjectDialog()">
            <app-icon name="plus" [size]="15" />
            Create Project
          </button>
          <a mat-stroked-button routerLink="/allocations/new">
            <app-icon name="plus" [size]="15" />
            Create Allocation
          </a>
          <a mat-stroked-button routerLink="/reports">
            <app-icon name="chart" [size]="15" />
            View Reports
          </a>
        </div>
      </section>
    }
  `,
  styles: `
    .kpi-grid {
      margin-bottom: 20px;
    }

    .dashboard-grid {
      display: grid;
      gap: 16px;
      grid-template-columns: minmax(0, 2fr) minmax(300px, 1fr);
      margin-bottom: 20px;
    }

    .chart-card,
    .list-card,
    .quick-actions {
      padding: 20px;
    }

    h2 {
      align-items: center;
      color: var(--color-text-primary);
      display: flex;
      font-size: 15px;
      font-weight: 700;
      gap: 8px;
      margin: 0;
    }

    .chart-card h2 {
      margin-bottom: 16px;
    }

    .bar-chart {
      display: grid;
      gap: 18px;
      grid-template-columns: 46px 1fr;
      min-height: 220px;
    }

    .axis {
      color: #70757d;
      display: grid;
      font-size: 12px;
      line-height: 1;
      padding: 0 0 24px;
      text-align: right;
    }

    .plot {
      align-items: end;
      display: grid;
      gap: 18px;
      grid-auto-flow: column;
      grid-auto-columns: minmax(32px, 1fr);
      min-width: 480px;
      overflow-x: auto;
      padding: 0 10px 0 0;
    }

    .bar-column {
      align-items: center;
      display: grid;
      gap: 8px;
      grid-template-rows: 180px auto;
      justify-items: center;
    }

    .bar-space {
      align-items: end;
      display: flex;
      height: 100%;
      justify-content: center;
      width: 100%;
    }

    .bar {
      border-radius: 5px 5px 0 0;
      display: block;
      min-height: 2px;
      width: 22px;
    }

    .bar.safe { background: var(--color-success); }
    .bar.busy { background: var(--color-warning); }
    .bar.danger { background: var(--color-danger); }

    .bar-label {
      color: #70757d;
      font-size: 12px;
      line-height: 1.2;
      max-width: 58px;
      overflow: hidden;
      text-align: center;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .capacity-card {
      align-items: center;
      display: grid;
      justify-items: center;
    }

    .capacity-card h2 {
      justify-self: start;
      margin-bottom: 14px;
    }

    .donut {
      aspect-ratio: 1;
      border-radius: 999px;
      margin: 2px auto 14px;
      max-width: 210px;
      position: relative;
      width: min(70%, 210px);
    }

    .donut::after {
      background: var(--color-surface);
      border-radius: 999px;
      content: '';
      inset: 34%;
      position: absolute;
    }

    .legend {
      align-items: center;
      display: flex;
      flex-wrap: wrap;
      font-size: 12px;
      gap: 8px 12px;
      justify-content: center;
      line-height: 1.25;
    }

    .legend span {
      align-items: center;
      display: inline-flex;
      gap: 8px;
      white-space: nowrap;
    }

    .legend i {
      border-radius: 999px;
      height: 10px;
      width: 10px;
    }

    .legend .safe { color: var(--color-success); }
    .legend .busy { color: var(--color-warning); }
    .legend .danger { color: var(--color-danger); }
    .legend .safe i { background: var(--color-success); }
    .legend .busy i { background: var(--color-warning); }
    .legend .danger i { background: var(--color-danger); }

    .card-heading {
      align-items: center;
      border-bottom: 1px solid var(--color-divider);
      display: flex;
      justify-content: space-between;
      margin: -20px -20px 0;
      padding: 16px 20px;
    }

    .count {
      border: 1px solid transparent;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 600;
      padding: 5px 9px;
    }

    .count.success {
      background: var(--color-success-soft);
      border-color: #a7f3d0;
      color: var(--color-success-strong);
    }

    .count.warning {
      background: var(--color-warning-soft);
      border-color: #fde68a;
      color: var(--color-warning);
    }

    .resource-list {
      display: grid;
    }

    .resource-row {
      align-items: center;
      border-bottom: 1px solid var(--color-divider);
      display: grid;
      gap: 12px;
      grid-template-columns: 32px minmax(0, 1fr) auto;
      min-height: 78px;
      padding: 14px 0;
    }

    .compact-list .resource-row {
      min-height: 70px;
    }

    .resource-row:last-child {
      border-bottom: 0;
    }

    .list-pagination {
      margin: 0 -20px -20px;
    }

    .resource-row strong,
    .resource-row span {
      display: block;
    }

    .resource-row strong {
      font-size: 14px;
      line-height: 1.2;
    }

    .resource-row span {
      color: var(--color-text-muted);
      font-size: 12px;
      margin: 2px 0 7px;
    }

    .free {
      background: var(--color-success-soft);
      border: 1px solid #a7f3d0;
      border-radius: 6px;
      color: var(--color-success-strong) !important;
      font-size: 12px !important;
      font-weight: 700;
      margin: 0 !important;
      padding: 5px 8px;
      white-space: nowrap;
    }

    .danger-pill {
      background: var(--color-danger-soft);
      border-color: #fecdd3;
      color: var(--color-danger) !important;
    }

    .quick-actions {
      margin-top: 20px;
    }

    .quick-actions h2 {
      margin-bottom: 12px;
    }

    .actions-row {
      align-items: center;
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .actions-row a,
    .actions-row button {
      min-height: 40px;
      padding: 0 16px;
    }

    .actions-row a app-icon,
    .actions-row button app-icon {
      margin-right: 4px;
    }

    @media (max-width: 1200px) {
      .dashboard-grid {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 760px) {
      .plot {
        min-width: 420px;
      }

      .two-column {
        grid-template-columns: 1fr;
      }

      .resource-row {
        grid-template-columns: 32px minmax(0, 1fr);
      }

      .free {
        grid-column: 2;
        width: fit-content;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Dashboard {
  private readonly employeeService = inject(EmployeeService);
  private readonly projectService = inject(ProjectService);
  private readonly reportService = inject(ReportService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  readonly employees = signal<Employee[]>([]);
  readonly projects = signal<Project[]>([]);
  readonly utilization = signal<UtilizationRow[]>([]);
  readonly available = signal<AvailableResourceRow[]>([]);
  readonly overloaded = signal<UtilizationRow[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal('');
  readonly dashboardListPageSize = 5;
  readonly overloadedPage = signal(1);
  readonly availablePage = signal(1);
  readonly todayLabel = signal(new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  }).format(new Date()));
  readonly activeProjects = computed(() => this.projects().filter((project) => project.status === 'ACTIVE'));
  readonly employeeById = computed(() => new Map(this.employees().map((employee) => [employee.employeeId, employee])));
  readonly overloadedTotalPages = computed(() => this.totalPages(this.overloaded().length, this.dashboardListPageSize));
  readonly availableTotalPages = computed(() => this.totalPages(this.available().length, this.dashboardListPageSize));
  readonly pagedOverloaded = computed(() => this.pageSlice(this.overloaded(), this.overloadedPage(), this.dashboardListPageSize));
  readonly pagedAvailable = computed(() => this.pageSlice(this.available(), this.availablePage(), this.dashboardListPageSize));
  readonly distribution = computed(() => {
    const rows = this.utilization();
    const total = Math.max(rows.length, 1);
    const safe = rows.filter((row) => row.totalAllocation < 80).length;
    const busy = rows.filter((row) => row.totalAllocation >= 80 && row.totalAllocation <= 90).length;
    const danger = rows.filter((row) => row.totalAllocation > 90).length;
    return {
      safe: (safe / total) * 100,
      busy: (busy / total) * 100,
      danger: (danger / total) * 100
    };
  });
  readonly donutGradient = computed(() => {
    const dist = this.distribution();
    const safeEnd = dist.safe;
    const busyEnd = dist.safe + dist.busy;
    return `conic-gradient(var(--color-success) 0 ${safeEnd}%, var(--color-warning) ${safeEnd}% ${busyEnd}%, var(--color-danger) ${busyEnd}% 100%)`;
  });

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    forkJoin({
      employees: this.employeeService.getEmployees(),
      projects: this.projectService.getProjects(),
      utilization: this.reportService.getUtilization(),
      available: this.reportService.getAvailable(),
      overloaded: this.reportService.getOverloaded()
    }).subscribe({
      next: ({ employees, projects, utilization, available, overloaded }) => {
        this.employees.set(employees);
        this.projects.set(projects);
        this.utilization.set(utilization);
        this.available.set(available);
        this.overloaded.set(overloaded);
        this.overloadedPage.set(1);
        this.availablePage.set(1);
        this.loading.set(false);
      },
      error: (error: ApiError) => {
        this.errorMessage.set(error.message);
        this.loading.set(false);
      }
    });
  }

  clampedAllocation(value: number): number {
    return Math.min(Math.max(value, 0), 100);
  }

  allocationTone(value: number): string {
    if (value > 90) {
      return 'danger';
    }
    if (value >= 80) {
      return 'busy';
    }
    return 'safe';
  }

  shortName(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    return parts.at(-1) ?? name;
  }

  employeeRole(employeeId: number): string {
    return this.employeeById().get(employeeId)?.role ?? 'Unassigned role';
  }

  changeOverloadedPage(delta: number): void {
    this.overloadedPage.update((page) => this.clampedPage(page + delta, this.overloadedTotalPages()));
  }

  changeAvailablePage(delta: number): void {
    this.availablePage.update((page) => this.clampedPage(page + delta, this.availableTotalPages()));
  }

  pageRange(page: number, total: number, size: number): string {
    if (!total) {
      return 'Showing 0 of 0';
    }
    const currentPage = this.clampedPage(page, this.totalPages(total, size));
    const start = (currentPage - 1) * size + 1;
    const end = Math.min(currentPage * size, total);
    return `Showing ${start}-${end} of ${total}`;
  }

  private pageSlice<T>(rows: T[], page: number, size: number): T[] {
    const currentPage = this.clampedPage(page, this.totalPages(rows.length, size));
    const start = (currentPage - 1) * size;
    return rows.slice(start, start + size);
  }

  private totalPages(total: number, size: number): number {
    return Math.max(Math.ceil(total / size), 1);
  }

  private clampedPage(page: number, totalPages: number): number {
    return Math.min(Math.max(page, 1), totalPages);
  }

  openEmployeeDialog(): void {
    const dialogRef = this.dialog.open(EmployeeFormDialog, {
      autoFocus: false,
      backdropClass: 'rams-dialog-backdrop',
      enterAnimationDuration: '0ms',
      exitAnimationDuration: '0ms',
      panelClass: 'rams-dialog-panel'
    });
    dialogRef.afterClosed().subscribe((created) => {
      if (created) {
        this.snackBar.open('Employee added', 'Close', { duration: 2500 });
        this.load();
      }
    });
  }

  openProjectDialog(): void {
    const dialogRef = this.dialog.open(ProjectFormDialog, {
      autoFocus: false,
      backdropClass: 'rams-dialog-backdrop',
      enterAnimationDuration: '0ms',
      exitAnimationDuration: '0ms',
      panelClass: 'rams-dialog-panel'
    });
    dialogRef.afterClosed().subscribe((created) => {
      if (created) {
        this.snackBar.open('Project created', 'Close', { duration: 2500 });
        this.load();
      }
    });
  }
}
