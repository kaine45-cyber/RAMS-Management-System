import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';

import { Allocation } from '../../core/models/allocation.model';
import { ApiError } from '../../core/models/api-error.model';
import { Employee, Workload } from '../../core/models/employee.model';
import { Project } from '../../core/models/project.model';
import { AllocationService } from '../../core/services/allocation.service';
import { EmployeeService } from '../../core/services/employee.service';
import { ProjectService } from '../../core/services/project.service';
import { AllocationBar } from '../../shared/components/allocation-bar/allocation-bar';
import { ErrorState } from '../../shared/components/error-state/error-state';
import { LoadingSkeleton } from '../../shared/components/loading-skeleton/loading-skeleton';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { dateRangeValidator } from '../../shared/validators/date-range.validator';

@Component({
  selector: 'app-allocation-form',
  imports: [
    AllocationBar,
    ErrorState,
    LoadingSkeleton,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSnackBarModule,
    PageHeader,
    ReactiveFormsModule,
    RouterLink
  ],
  template: `
    <app-page-header
      [title]="isEdit() ? 'Edit Allocation' : 'Create Allocation'"
      description="Choose an employee, project, and allocation percentage. The system warns when capacity is exceeded.">
      <a mat-stroked-button routerLink="/allocations">Back to list</a>
    </app-page-header>

    @if (loading()) {
      <app-loading-skeleton [rows]="7" />
    } @else if (errorMessage()) {
      <app-error-state title="Unable to load allocation form" [message]="errorMessage()" (retry)="load()" />
    } @else {
      <form class="surface surface-pad page-grid" [formGroup]="form" (ngSubmit)="submit()">
        <div class="form-grid">
          <mat-form-field appearance="outline">
            <mat-label>Employee</mat-label>
            <mat-select formControlName="employeeId">
              @for (employee of employees(); track employee.employeeId) {
                <mat-option [value]="employee.employeeId">{{ employee.fullName }} · {{ employee.employeeCode }}</mat-option>
              }
            </mat-select>
            @if (form.controls.employeeId.touched && form.controls.employeeId.hasError('required')) {
              <mat-error>Please choose an employee</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Project</mat-label>
            <mat-select formControlName="projectId">
              @for (project of activeProjects(); track project.projectId) {
                <mat-option [value]="project.projectId">{{ project.projectName }}</mat-option>
              }
            </mat-select>
            @if (form.controls.projectId.touched && form.controls.projectId.hasError('required')) {
              <mat-error>Please choose a project</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Allocation percentage</mat-label>
            <input matInput type="number" min="1" max="100" formControlName="allocationPercent" />
            @if (form.controls.allocationPercent.touched && form.controls.allocationPercent.hasError('required')) {
              <mat-error>Please enter an allocation percentage</mat-error>
            }
            @if (form.controls.allocationPercent.touched && form.controls.allocationPercent.hasError('min')) {
              <mat-error>Allocation must be greater than 0</mat-error>
            }
            @if (form.controls.allocationPercent.touched && form.controls.allocationPercent.hasError('max')) {
              <mat-error>Allocation cannot exceed 100</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Role in project</mat-label>
            <input matInput formControlName="roleInProject" />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Start date</mat-label>
            <input matInput type="date" formControlName="startDate" />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>End date</mat-label>
            <input matInput type="date" formControlName="endDate" />
          </mat-form-field>
        </div>

        @if (form.hasError('dateRange')) {
          <p class="warning">End date must be after or equal to start date.</p>
        }

        @if (selectedWorkload(); as load) {
          <section class="workload-panel">
            <app-allocation-bar [value]="load.totalAllocation" label="Current workload" />
            <p>Available capacity: <strong>{{ effectiveAvailable() }}%</strong></p>
            @if (capacityWarning()) {
              <p class="warning">{{ capacityWarning() }}</p>
            }
          </section>
        }

        <div class="actions">
          <button mat-flat-button type="submit" [disabled]="form.invalid || submitting() || !!capacityWarning()">
            {{ isEdit() ? 'Save Changes' : 'Create Allocation' }}
          </button>
          <a mat-button routerLink="/allocations">Cancel</a>
        </div>
      </form>
    }
  `,
  styles: `
    .workload-panel {
      background: var(--color-primary-soft);
      border: 1px solid #bfdbfe;
      border-radius: var(--radius-lg);
      display: grid;
      gap: 10px;
      padding: 16px;
    }

    .workload-panel p,
    .warning {
      margin: 0;
    }

    .warning {
      color: var(--color-warning);
      font-weight: 650;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AllocationForm {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);
  private readonly employeeService = inject(EmployeeService);
  private readonly projectService = inject(ProjectService);
  private readonly allocationService = inject(AllocationService);
  readonly employees = signal<Employee[]>([]);
  readonly projects = signal<Project[]>([]);
  readonly currentAllocation = signal<Allocation | null>(null);
  readonly selectedWorkload = signal<Workload | null>(null);
  readonly loading = signal(true);
  readonly submitting = signal(false);
  readonly errorMessage = signal('');
  readonly allocationId = computed(() => {
    const value = this.route.snapshot.paramMap.get('id');
    return value ? Number(value) : null;
  });
  readonly isEdit = computed(() => this.allocationId() != null);
  readonly activeProjects = computed(() => this.projects().filter((project) => {
    const current = this.currentAllocation();
    return project.status !== 'COMPLETED' || current?.projectId === project.projectId;
  }));
  readonly effectiveAvailable = computed(() => {
    const workload = this.selectedWorkload();
    if (!workload) {
      return 0;
    }
    const current = this.currentAllocation();
    const selectedEmployeeId = this.form.controls.employeeId.value;
    const currentPercent = current && current.employeeId === selectedEmployeeId ? current.allocationPercent : 0;
    return workload.available + currentPercent;
  });
  readonly capacityWarning = computed(() => {
    const percent = this.form.controls.allocationPercent.value;
    const available = this.effectiveAvailable();
    if (!this.selectedWorkload() || percent <= available) {
      return '';
    }
    return `Allocation exceeds current available capacity (${available}%).`;
  });
  readonly form = this.fb.group({
    employeeId: [0, [Validators.required, Validators.min(1)]],
    projectId: [0, [Validators.required, Validators.min(1)]],
    allocationPercent: [1, [Validators.required, Validators.min(1), Validators.max(100)]],
    roleInProject: [''],
    startDate: [''],
    endDate: ['']
  }, { validators: dateRangeValidator() });

  constructor() {
    this.form.controls.employeeId.valueChanges.subscribe((employeeId) => {
      if (employeeId > 0) {
        this.loadWorkload(employeeId);
      }
    });
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    const allocationId = this.allocationId();
    if (allocationId) {
      forkJoin({
        employees: this.employeeService.getEmployees(),
        projects: this.projectService.getProjects(),
        allocation: this.allocationService.getAllocation(allocationId)
      }).subscribe({
        next: ({ employees, projects, allocation }) => {
          this.employees.set(employees);
          this.projects.set(projects);
          this.currentAllocation.set(allocation);
          this.form.patchValue({
            employeeId: allocation.employeeId,
            projectId: allocation.projectId,
            allocationPercent: allocation.allocationPercent,
            roleInProject: allocation.roleInProject ?? '',
            startDate: allocation.startDate ?? '',
            endDate: allocation.endDate ?? ''
          });
          this.loading.set(false);
        },
        error: (error: ApiError) => {
          this.errorMessage.set(error.message);
          this.loading.set(false);
        }
      });
      return;
    }

    forkJoin({
      employees: this.employeeService.getEmployees(),
      projects: this.projectService.getProjects()
    }).subscribe({
      next: ({ employees, projects }) => {
        this.employees.set(employees);
        this.projects.set(projects);
        this.loading.set(false);
      },
      error: (error: ApiError) => {
        this.errorMessage.set(error.message);
        this.loading.set(false);
      }
    });
  }

  loadWorkload(employeeId: number): void {
    this.employeeService.getWorkload(employeeId).subscribe({
      next: (workload) => this.selectedWorkload.set(workload),
      error: () => this.selectedWorkload.set(null)
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const request = {
      employeeId: value.employeeId,
      projectId: value.projectId,
      allocationPercent: value.allocationPercent,
      roleInProject: value.roleInProject.trim() || null,
      startDate: value.startDate || null,
      endDate: value.endDate || null
    };

    this.submitting.set(true);
    const allocationId = this.allocationId();
    const save$ = allocationId
      ? this.allocationService.updateAllocation(allocationId, request)
      : this.allocationService.createAllocation(request);

    save$.subscribe({
      next: () => {
        this.snackBar.open(this.isEdit() ? 'Allocation updated' : 'Allocation created', 'Close', { duration: 2500 });
        this.router.navigate(['/allocations']);
      },
      error: (error: ApiError) => {
        this.snackBar.open(error.message, 'Close', { duration: 3500 });
        this.submitting.set(false);
      }
    });
  }
}
