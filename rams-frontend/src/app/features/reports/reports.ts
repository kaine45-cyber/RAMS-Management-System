import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { forkJoin } from 'rxjs';

import { ApiError } from '../../core/models/api-error.model';
import { Employee } from '../../core/models/employee.model';
import { AvailableResourceRow, UtilizationRow } from '../../core/models/report.model';
import { EmployeeService } from '../../core/services/employee.service';
import { ReportService } from '../../core/services/report.service';
import { AllocationBar } from '../../shared/components/allocation-bar/allocation-bar';
import { AppIcon } from '../../shared/components/app-icon/app-icon';
import { EmployeeAvatar } from '../../shared/components/employee-avatar/employee-avatar';
import { EmptyState } from '../../shared/components/empty-state/empty-state';
import { ErrorState } from '../../shared/components/error-state/error-state';
import { LoadingSkeleton } from '../../shared/components/loading-skeleton/loading-skeleton';
import { PageHeader } from '../../shared/components/page-header/page-header';

@Component({
  selector: 'app-reports',
  imports: [AllocationBar, AppIcon, EmployeeAvatar, EmptyState, ErrorState, LoadingSkeleton, MatButtonModule, MatTabsModule, PageHeader],
  template: `
    <app-page-header title="Reports" description="Resource utilization and capacity analysis" />

    @if (loading()) {
      <section class="surface surface-pad"><app-loading-skeleton [rows]="7" /></section>
    } @else if (errorMessage()) {
      <app-error-state title="Unable to load reports" [message]="errorMessage()" (retry)="load()" />
    } @else {
      <mat-tab-group class="report-tabs">
        <mat-tab>
          <ng-template mat-tab-label>
            <app-icon name="trend" [size]="15" />
            Utilization Report
          </ng-template>
          <section class="surface report-panel">
            <header>
              <h2>Utilization Report</h2>
              <p>Overall allocation percentage per employee</p>
            </header>
            @if (!utilization().length) {
              <div class="state-pad">
                <app-empty-state title="No utilization data" description="No allocations have been summarized yet." />
              </div>
            } @else {
              <div class="table-wrap">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Employee</th>
                      <th>Role</th>
                      <th>Department</th>
                      <th>Total allocation</th>
                      <th>Workload</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (row of pagedUtilization(); track row.employeeId) {
                      <tr>
                        <td>
                          <div class="person">
                            <app-employee-avatar [name]="row.employeeName" [value]="row.totalAllocation" />
                            <strong>{{ row.employeeName }}</strong>
                          </div>
                        </td>
                        <td>{{ employeeRole(row.employeeId) }}</td>
                        <td><span class="dept-pill">{{ employeeDepartment(row.employeeId) }}</span></td>
                        <td><strong class="{{ allocationTone(row.totalAllocation) }}">{{ row.totalAllocation }}%</strong></td>
                        <td><app-allocation-bar [value]="row.totalAllocation" [compact]="true" [showStatus]="false" /></td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
              @if (sortedUtilization().length > reportPageSize) {
                <footer class="pagination-bar">
                  <span>{{ pageRange(utilizationPage(), sortedUtilization().length, reportPageSize) }}</span>
                  <div class="pagination-actions">
                    <button mat-stroked-button type="button" [disabled]="utilizationPage() === 1" (click)="changeUtilizationPage(-1)">
                      Previous
                    </button>
                    <span>Page {{ utilizationPage() }} of {{ utilizationTotalPages() }}</span>
                    <button mat-stroked-button type="button" [disabled]="utilizationPage() === utilizationTotalPages()" (click)="changeUtilizationPage(1)">
                      Next
                    </button>
                  </div>
                </footer>
              }
            }
          </section>
        </mat-tab>

        <mat-tab>
          <ng-template mat-tab-label>
            <app-icon name="user-check" [size]="15" />
            Available Resources
          </ng-template>
          <section class="surface report-panel">
            <header>
              <h2>Available Resources</h2>
              <p>Employees with remaining capacity</p>
            </header>
            @if (!available().length) {
              <div class="state-pad">
                <app-empty-state title="No available employees" description="All employees are currently fully allocated." />
              </div>
            } @else {
              <div class="table-wrap">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Employee</th>
                      <th>Role</th>
                      <th>Department</th>
                      <th>Allocated</th>
                      <th>Available</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (row of pagedAvailable(); track row.employeeId) {
                      <tr>
                        <td>
                          <div class="person">
                            <app-employee-avatar [name]="row.employeeName" [value]="row.totalAllocation" />
                            <strong>{{ row.employeeName }}</strong>
                          </div>
                        </td>
                        <td>{{ employeeRole(row.employeeId) }}</td>
                        <td><span class="dept-pill">{{ employeeDepartment(row.employeeId) }}</span></td>
                        <td><app-allocation-bar [value]="row.totalAllocation" [compact]="true" [showStatus]="false" /></td>
                        <td><strong class="available-text">{{ row.available }}% free</strong></td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
              @if (sortedAvailable().length > reportPageSize) {
                <footer class="pagination-bar">
                  <span>{{ pageRange(availablePage(), sortedAvailable().length, reportPageSize) }}</span>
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
          </section>
        </mat-tab>

        <mat-tab>
          <ng-template mat-tab-label>
            <app-icon name="alert" [size]="15" />
            Overloaded Employees
          </ng-template>
          <section class="surface report-panel">
            <header>
              <h2>Overloaded Employees</h2>
              <p>Employees allocated above 90%</p>
            </header>
            @if (!overloaded().length) {
              <div class="state-pad">
                <app-empty-state title="No overloaded employees" description="No employee is currently above 90% allocation." />
              </div>
            } @else {
              <div class="table-wrap">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Employee</th>
                      <th>Role</th>
                      <th>Department</th>
                      <th>Total allocation</th>
                      <th>Risk level</th>
                      <th>Workload</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (row of pagedOverloaded(); track row.employeeId) {
                      <tr>
                        <td>
                          <div class="person">
                            <app-employee-avatar [name]="row.employeeName" [value]="row.totalAllocation" />
                            <strong>{{ row.employeeName }}</strong>
                          </div>
                        </td>
                        <td>{{ employeeRole(row.employeeId) }}</td>
                        <td><span class="dept-pill">{{ employeeDepartment(row.employeeId) }}</span></td>
                        <td><strong class="danger">{{ row.totalAllocation }}%</strong></td>
                        <td><span class="risk-badge"><app-icon name="alert" [size]="12" /> High Risk</span></td>
                        <td><app-allocation-bar [value]="row.totalAllocation" [compact]="true" [showStatus]="false" /></td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
              @if (overloaded().length > reportPageSize) {
                <footer class="pagination-bar">
                  <span>{{ pageRange(overloadedPage(), overloaded().length, reportPageSize) }}</span>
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
          </section>
        </mat-tab>
      </mat-tab-group>
    }
  `,
  styles: `
    .report-tabs {
      display: block;
      max-width: 100%;
    }

    :host ::ng-deep .mat-mdc-tab-label-content {
      align-items: center;
      display: inline-flex;
      font-size: 14px;
      font-weight: 600;
      gap: 6px;
    }

    .report-panel {
      margin-top: 20px;
    }

    .report-panel header {
      padding: 18px;
    }

    .report-panel h2,
    .report-panel p {
      margin: 0;
    }

    .report-panel h2 {
      font-size: 15px;
      font-weight: 700;
    }

    .report-panel p {
      color: var(--color-text-muted);
      font-size: 13px;
      margin-top: 4px;
    }

    .state-pad {
      padding: 20px;
    }

    .person {
      align-items: center;
      display: flex;
      gap: 10px;
      min-width: 180px;
    }

    .person strong {
      font-size: 14px;
    }

    .dept-pill {
      background: #f3f4f6;
      border: 1px solid var(--color-border);
      border-radius: 6px;
      color: var(--color-text-secondary);
      display: inline-flex;
      font-size: 12px;
      font-weight: 600;
      line-height: 1;
      padding: 5px 9px;
      white-space: nowrap;
    }

    strong.safe,
    .available-text {
      color: var(--color-success-strong);
    }

    strong.busy {
      color: var(--color-warning);
    }

    strong.danger,
    .danger {
      color: var(--color-danger);
    }

    .risk-badge {
      align-items: center;
      background: var(--color-danger-soft);
      border: 1px solid #fecdd3;
      border-radius: 6px;
      color: var(--color-danger);
      display: inline-flex;
      font-size: 12px;
      font-weight: 600;
      gap: 5px;
      line-height: 1;
      padding: 5px 9px;
      white-space: nowrap;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Reports {
  private readonly reportService = inject(ReportService);
  private readonly employeeService = inject(EmployeeService);
  readonly employees = signal<Employee[]>([]);
  readonly utilization = signal<UtilizationRow[]>([]);
  readonly available = signal<AvailableResourceRow[]>([]);
  readonly overloaded = signal<UtilizationRow[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal('');
  readonly reportPageSize = 7;
  readonly utilizationPage = signal(1);
  readonly availablePage = signal(1);
  readonly overloadedPage = signal(1);
  readonly employeeById = computed(() => new Map(this.employees().map((employee) => [employee.employeeId, employee])));
  readonly sortedUtilization = computed(() => [...this.utilization()].sort((a, b) => b.totalAllocation - a.totalAllocation));
  readonly sortedAvailable = computed(() => [...this.available()].sort((a, b) => b.available - a.available));
  readonly utilizationTotalPages = computed(() => this.totalPages(this.sortedUtilization().length, this.reportPageSize));
  readonly availableTotalPages = computed(() => this.totalPages(this.sortedAvailable().length, this.reportPageSize));
  readonly overloadedTotalPages = computed(() => this.totalPages(this.overloaded().length, this.reportPageSize));
  readonly pagedUtilization = computed(() => this.pageSlice(this.sortedUtilization(), this.utilizationPage(), this.reportPageSize));
  readonly pagedAvailable = computed(() => this.pageSlice(this.sortedAvailable(), this.availablePage(), this.reportPageSize));
  readonly pagedOverloaded = computed(() => this.pageSlice(this.overloaded(), this.overloadedPage(), this.reportPageSize));

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    forkJoin({
      employees: this.employeeService.getEmployees(),
      utilization: this.reportService.getUtilization(),
      available: this.reportService.getAvailable(),
      overloaded: this.reportService.getOverloaded()
    }).subscribe({
      next: ({ employees, utilization, available, overloaded }) => {
        this.employees.set(employees);
        this.utilization.set(utilization);
        this.available.set(available);
        this.overloaded.set(overloaded);
        this.utilizationPage.set(1);
        this.availablePage.set(1);
        this.overloadedPage.set(1);
        this.loading.set(false);
      },
      error: (error: ApiError) => {
        this.errorMessage.set(error.message);
        this.loading.set(false);
      }
    });
  }

  employeeRole(employeeId: number): string {
    return this.employeeById().get(employeeId)?.role ?? 'Unassigned';
  }

  employeeDepartment(employeeId: number): string {
    return this.employeeById().get(employeeId)?.department ?? 'Unassigned';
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

  changeUtilizationPage(delta: number): void {
    this.utilizationPage.update((page) => this.clampedPage(page + delta, this.utilizationTotalPages()));
  }

  changeAvailablePage(delta: number): void {
    this.availablePage.update((page) => this.clampedPage(page + delta, this.availableTotalPages()));
  }

  changeOverloadedPage(delta: number): void {
    this.overloadedPage.update((page) => this.clampedPage(page + delta, this.overloadedTotalPages()));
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
}
