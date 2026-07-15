import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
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
import { EmployeeFormDialog } from './employee-form-dialog';

interface EmployeeTableRow {
  employee: Employee;
  allocation: number;
  available: number;
}

@Component({
  selector: 'app-employees',
  imports: [
    AllocationBar,
    AppIcon,
    EmployeeAvatar,
    EmptyState,
    ErrorState,
    FormsModule,
    LoadingSkeleton,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSnackBarModule,
    MatTooltipModule,
    PageHeader,
    RouterLink
  ],
  template: `
    <app-page-header
      title="Employee Management"
      [description]="employees().length + ' total employees across all departments'" />

    <section class="surface page-section">
      <div class="toolbar-row table-toolbar">
        <mat-form-field appearance="outline" class="search-field" subscriptSizing="dynamic">
          <mat-label>Search</mat-label>
          <app-icon matPrefix name="search" [size]="16" />
          <input
            matInput
            [ngModel]="searchTerm()"
            (ngModelChange)="updateSearch($event)"
            placeholder="Search by name, code, email" />
        </mat-form-field>

        <mat-form-field appearance="outline" subscriptSizing="dynamic">
          <mat-label>Department</mat-label>
          <mat-select [ngModel]="departmentFilter()" (ngModelChange)="updateDepartment($event)">
            <mat-option value="">All Departments</mat-option>
            @for (department of departments(); track department) {
              <mat-option [value]="department">{{ department }}</mat-option>
            }
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline" subscriptSizing="dynamic">
          <mat-label>Role</mat-label>
          <mat-select [ngModel]="roleFilter()" (ngModelChange)="updateRole($event)">
            <mat-option value="">All Roles</mat-option>
            @for (role of roles(); track role) {
              <mat-option [value]="role">{{ role }}</mat-option>
            }
          </mat-select>
        </mat-form-field>

        <button mat-flat-button type="button" (click)="openCreateDialog()">
          <app-icon name="plus" [size]="15" />
          Add Employee
        </button>
      </div>

      @if (loading()) {
        <div class="state-pad"><app-loading-skeleton [rows]="6" /></div>
      } @else if (errorMessage()) {
        <div class="state-pad">
          <app-error-state title="Unable to load employees" [message]="errorMessage()" (retry)="load()" />
        </div>
      } @else if (!employees().length) {
        <div class="state-pad">
          <app-empty-state title="No employees yet" description="Add the first employee to start managing resources." />
        </div>
      } @else if (!filteredRows().length) {
        <div class="state-pad">
          <app-empty-state title="No results found" description="Try another search term or remove filters." />
        </div>
      } @else {
        <div class="table-wrap">
          <table class="data-table employee-table">
            <thead>
              <tr>
                <th>Employee code</th>
                <th>Full name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Department</th>
                <th>Allocation</th>
                <th>Available</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              @for (row of pagedRows(); track row.employee.employeeId) {
                <tr>
                  <td><strong class="code">{{ row.employee.employeeCode }}</strong></td>
                  <td>
                    <div class="person">
                      <app-employee-avatar [name]="row.employee.fullName" [value]="row.allocation" />
                      <strong>{{ row.employee.fullName }}</strong>
                    </div>
                  </td>
                  <td><span class="truncate" [matTooltip]="row.employee.email">{{ row.employee.email }}</span></td>
                  <td>{{ row.employee.role || 'Unassigned' }}</td>
                  <td><span class="dept-pill">{{ row.employee.department || 'Unassigned' }}</span></td>
                  <td><app-allocation-bar [value]="row.allocation" [compact]="true" [showStatus]="false" /></td>
                  <td><span class="available-pill" [class.danger]="row.available < 10">{{ row.available }}% free</span></td>
                  <td>
                    <a mat-button class="view-link" [routerLink]="['/employees', row.employee.employeeId]">
                      <app-icon name="eye" [size]="15" />
                      View
                    </a>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        <footer class="pagination-bar">
          <span>Showing {{ pageStart() }}-{{ pageEnd() }} of {{ filteredRows().length }} employees</span>
          <div class="pagination-actions">
            <button mat-stroked-button type="button" [disabled]="currentPage() === 1" (click)="changePage(-1)">
              Previous
            </button>
            <span>Page {{ currentPage() }} of {{ totalPages() }}</span>
            <button mat-stroked-button type="button" [disabled]="currentPage() === totalPages()" (click)="changePage(1)">
              Next
            </button>
          </div>
        </footer>
      }
    </section>
  `,
  styles: `
    .page-section {
      padding: 0;
    }

    .table-toolbar {
      align-items: center;
      padding: 18px;
    }

    .table-toolbar mat-form-field {
      width: 200px;
    }

    .table-toolbar .search-field {
      width: 320px;
    }

    .table-toolbar button {
      align-self: center;
      margin-left: auto;
      min-height: 40px;
      padding: 0 16px;
    }

    .table-toolbar button app-icon {
      margin-right: 4px;
    }

    .state-pad {
      padding: 20px;
    }

    .employee-table th:first-child,
    .employee-table td:first-child {
      width: 150px;
    }

    .person {
      align-items: center;
      display: flex;
      gap: 10px;
      min-width: 180px;
    }

    .person strong {
      font-size: 14px;
      line-height: 1.25;
    }

    .code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-weight: 600;
    }

    .dept-pill,
    .available-pill {
      border-radius: 6px;
      display: inline-flex;
      font-size: 12px;
      font-weight: 700;
      line-height: 1;
      padding: 5px 9px;
      white-space: nowrap;
    }

    .dept-pill {
      background: #f3f4f6;
      border: 1px solid var(--color-border);
      color: var(--color-text-secondary);
    }

    .available-pill {
      background: var(--color-success-soft);
      border: 1px solid #a7f3d0;
      color: var(--color-success-strong);
    }

    .available-pill.danger {
      background: var(--color-danger-soft);
      border-color: #fecdd3;
      color: var(--color-danger);
    }

    .view-link {
      color: var(--color-text-secondary);
      gap: 5px;
    }

    @media (max-width: 900px) {
      .table-toolbar {
        align-items: stretch;
        flex-direction: column;
      }

      .table-toolbar mat-form-field,
      .table-toolbar .search-field,
      .table-toolbar button {
        margin-left: 0;
        width: 100%;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Employees {
  private readonly employeeService = inject(EmployeeService);
  private readonly reportService = inject(ReportService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  readonly employees = signal<Employee[]>([]);
  readonly utilization = signal<UtilizationRow[]>([]);
  readonly available = signal<AvailableResourceRow[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal('');
  readonly searchTerm = signal('');
  readonly departmentFilter = signal('');
  readonly roleFilter = signal('');
  readonly pageSize = 7;
  readonly currentPage = signal(1);
  readonly departments = computed(() =>
    [...new Set(this.employees().map((employee) => employee.department).filter((value): value is string => !!value))]
  );
  readonly roles = computed(() =>
    [...new Set(this.employees().map((employee) => employee.role).filter((value): value is string => !!value))]
  );
  readonly utilizationById = computed(() => new Map(this.utilization().map((row) => [row.employeeId, row.totalAllocation])));
  readonly availableById = computed(() => new Map(this.available().map((row) => [row.employeeId, row.available])));
  readonly rows = computed<EmployeeTableRow[]>(() =>
    this.employees().map((employee) => {
      const allocation = this.utilizationById().get(employee.employeeId) ?? 0;
      return {
        employee,
        allocation,
        available: this.availableById().get(employee.employeeId) ?? Math.max(100 - allocation, 0)
      };
    })
  );
  readonly filteredRows = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const department = this.departmentFilter();
    const role = this.roleFilter();
    return this.rows().filter((row) => {
      const employee = row.employee;
      const matchesTerm = !term ||
        employee.fullName.toLowerCase().includes(term) ||
        employee.employeeCode.toLowerCase().includes(term) ||
        employee.email.toLowerCase().includes(term);
      const matchesDepartment = !department || employee.department === department;
      const matchesRole = !role || employee.role === role;
      return matchesTerm && matchesDepartment && matchesRole;
    });
  });
  readonly totalPages = computed(() => Math.max(Math.ceil(this.filteredRows().length / this.pageSize), 1));
  readonly pagedRows = computed(() => {
    const currentPage = Math.min(this.currentPage(), this.totalPages());
    const start = (currentPage - 1) * this.pageSize;
    return this.filteredRows().slice(start, start + this.pageSize);
  });
  readonly pageStart = computed(() => {
    const total = this.filteredRows().length;
    if (!total) {
      return 0;
    }
    return (Math.min(this.currentPage(), this.totalPages()) - 1) * this.pageSize + 1;
  });
  readonly pageEnd = computed(() =>
    Math.min(Math.min(this.currentPage(), this.totalPages()) * this.pageSize, this.filteredRows().length)
  );

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    forkJoin({
      employees: this.employeeService.getEmployees(),
      utilization: this.reportService.getUtilization(),
      available: this.reportService.getAvailable()
    }).subscribe({
      next: ({ employees, utilization, available }) => {
        this.employees.set(employees);
        this.utilization.set(utilization);
        this.available.set(available);
        this.currentPage.set(1);
        this.loading.set(false);
      },
      error: (error: ApiError) => {
        this.errorMessage.set(error.message);
        this.loading.set(false);
      }
    });
  }

  openCreateDialog(): void {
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

  updateSearch(value: string): void {
    this.searchTerm.set(value);
    this.currentPage.set(1);
  }

  updateDepartment(value: string): void {
    this.departmentFilter.set(value);
    this.currentPage.set(1);
  }

  updateRole(value: string): void {
    this.roleFilter.set(value);
    this.currentPage.set(1);
  }

  changePage(delta: number): void {
    this.currentPage.update((page) => Math.min(Math.max(page + delta, 1), this.totalPages()));
  }
}
