import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import { ApiError } from '../../core/models/api-error.model';
import { ProjectStatus } from '../../core/models/project.model';
import { ProjectService } from '../../core/services/project.service';
import { AppIcon } from '../../shared/components/app-icon/app-icon';
import { dateRangeValidator } from '../../shared/validators/date-range.validator';

@Component({
  selector: 'app-project-form-dialog',
  imports: [AppIcon, MatButtonModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule, ReactiveFormsModule],
  template: `
    <section class="form-dialog">
      <header class="dialog-header">
        <h2>Create Project</h2>
        <button mat-icon-button type="button" aria-label="Close dialog" (click)="dialogRef.close()">
          <app-icon name="x" [size]="18" />
        </button>
      </header>

      <form [formGroup]="form" (ngSubmit)="submit()">
        <mat-dialog-content>
          <div class="form-grid">
            <div class="field">
              <label>Project Code</label>
              <mat-form-field appearance="outline" subscriptSizing="dynamic">
                <input matInput formControlName="projectCode" autocomplete="off" placeholder="PRJ001" />
                @if (form.controls.projectCode.touched && form.controls.projectCode.hasError('required')) {
                  <mat-error>Project code is required</mat-error>
                }
              </mat-form-field>
            </div>

            <div class="field">
              <label>Status</label>
              <mat-form-field appearance="outline" subscriptSizing="dynamic">
                <mat-select formControlName="status">
                  @for (status of statuses; track status) {
                    <mat-option [value]="status">{{ status }}</mat-option>
                  }
                </mat-select>
                @if (form.controls.status.touched && form.controls.status.hasError('required')) {
                  <mat-error>Status is required</mat-error>
                }
              </mat-form-field>
            </div>

            <div class="field full">
              <label>Project Name</label>
              <mat-form-field appearance="outline" subscriptSizing="dynamic">
                <input matInput formControlName="projectName" autocomplete="off" placeholder="Project display name" />
                @if (form.controls.projectName.touched && form.controls.projectName.hasError('required')) {
                  <mat-error>Project name is required</mat-error>
                }
              </mat-form-field>
            </div>

            <div class="field full">
              <label>Customer</label>
              <mat-form-field appearance="outline" subscriptSizing="dynamic">
                <input matInput formControlName="customer" autocomplete="off" placeholder="Customer / client name" />
              </mat-form-field>
            </div>

            <div class="field">
              <label>Start Date</label>
              <mat-form-field appearance="outline" subscriptSizing="dynamic">
                <input matInput type="date" formControlName="startDate" />
              </mat-form-field>
            </div>

            <div class="field">
              <label>End Date</label>
              <mat-form-field appearance="outline" subscriptSizing="dynamic">
                <input matInput type="date" formControlName="endDate" />
              </mat-form-field>
            </div>

            @if (form.hasError('dateRange')) {
              <p class="error full">End date must be after start date</p>
            }
            @if (errorMessage()) {
              <p class="error full">{{ errorMessage() }}</p>
            }
          </div>
        </mat-dialog-content>

        <mat-dialog-actions align="end" class="dialog-actions">
          <button mat-stroked-button type="button" [disabled]="submitting()" (click)="dialogRef.close()">Cancel</button>
          <button mat-flat-button type="submit" [disabled]="form.invalid || submitting()">
            <app-icon name="plus" [size]="15" />
            Create Project
          </button>
        </mat-dialog-actions>
      </form>
    </section>
  `,
  styles: `
    .form-dialog {
      background: var(--color-surface);
      width: min(560px, calc(100vw - 32px));
    }

    .dialog-header {
      align-items: center;
      border-bottom: 1px solid var(--color-divider);
      display: flex;
      justify-content: space-between;
      padding: 18px 22px;
    }

    h2 {
      font-size: 18px;
      font-weight: 700;
      line-height: 1.2;
      margin: 0;
    }

    mat-dialog-content {
      padding: 20px 22px 0;
    }

    .field {
      display: grid;
      gap: 7px;
    }

    label {
      color: var(--color-text-primary);
      font-size: 13px;
      font-weight: 600;
    }

    mat-form-field {
      width: 100%;
    }

    .dialog-actions {
      gap: 8px;
      padding: 18px 22px 22px;
    }

    .dialog-actions button app-icon {
      margin-right: 4px;
    }

    .error {
      color: var(--color-danger);
      font-size: 13px;
      margin: 0;
    }

    @media (max-width: 640px) {
      mat-dialog-content {
        padding-inline: 18px;
      }

      .dialog-header,
      .dialog-actions {
        padding-inline: 18px;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProjectFormDialog {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly projectService = inject(ProjectService);
  readonly dialogRef = inject(MatDialogRef<ProjectFormDialog, boolean>);
  readonly submitting = signal(false);
  readonly errorMessage = signal('');
  readonly statuses: ProjectStatus[] = ['PLANNING', 'ACTIVE', 'COMPLETED'];
  readonly form = this.fb.group({
    projectCode: ['', Validators.required],
    projectName: ['', Validators.required],
    customer: [''],
    startDate: [''],
    endDate: [''],
    status: ['PLANNING' as ProjectStatus, Validators.required]
  }, { validators: dateRangeValidator() });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    this.submitting.set(true);
    this.errorMessage.set('');
    this.projectService.createProject({
      projectCode: value.projectCode.trim(),
      projectName: value.projectName.trim(),
      customer: value.customer.trim() || null,
      startDate: value.startDate || null,
      endDate: value.endDate || null,
      status: value.status
    }).subscribe({
      next: () => this.dialogRef.close(true),
      error: (error: ApiError) => {
        this.errorMessage.set(error.message);
        this.submitting.set(false);
      }
    });
  }
}
