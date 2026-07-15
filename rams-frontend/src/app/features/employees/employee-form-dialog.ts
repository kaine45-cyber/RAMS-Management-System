import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import { ApiError } from '../../core/models/api-error.model';
import { EmployeeService } from '../../core/services/employee.service';
import { AppIcon } from '../../shared/components/app-icon/app-icon';

@Component({
  selector: 'app-employee-form-dialog',
  imports: [AppIcon, MatButtonModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule, ReactiveFormsModule],
  template: `
    <section class="form-dialog">
      <header class="dialog-header">
        <h2>Add Employee</h2>
        <button mat-icon-button type="button" aria-label="Close dialog" (click)="dialogRef.close()">
          <app-icon name="x" [size]="18" />
        </button>
      </header>

      <form [formGroup]="form" (ngSubmit)="submit()">
        <mat-dialog-content>
          <div class="form-grid">
            <div class="field">
              <label>Employee Code</label>
              <mat-form-field appearance="outline" subscriptSizing="dynamic">
                <input matInput formControlName="employeeCode" autocomplete="off" placeholder="EMP008" />
                @if (form.controls.employeeCode.touched && form.controls.employeeCode.hasError('required')) {
                  <mat-error>Employee code is required</mat-error>
                }
              </mat-form-field>
            </div>

            <div class="field">
              <label>Department</label>
              <mat-form-field appearance="outline" subscriptSizing="dynamic">
                <mat-select formControlName="department" placeholder="Select...">
                  <mat-option value="">Select...</mat-option>
                  @for (department of departments; track department) {
                    <mat-option [value]="department">{{ department }}</mat-option>
                  }
                </mat-select>
              </mat-form-field>
            </div>

            <div class="field full">
              <label>Full Name</label>
              <mat-form-field appearance="outline" subscriptSizing="dynamic">
                <input matInput formControlName="fullName" autocomplete="off" placeholder="Nguyen Van X" />
                @if (form.controls.fullName.touched && form.controls.fullName.hasError('required')) {
                  <mat-error>Full name is required</mat-error>
                }
              </mat-form-field>
            </div>

            <div class="field full">
              <label>Email</label>
              <mat-form-field appearance="outline" subscriptSizing="dynamic">
                <input matInput formControlName="email" autocomplete="off" placeholder="nguyen.vanx@fsoft.com.vn" />
                @if (form.controls.email.touched && form.controls.email.hasError('required')) {
                  <mat-error>Email is required</mat-error>
                }
                @if (form.controls.email.touched && form.controls.email.hasError('email')) {
                  <mat-error>Email is invalid</mat-error>
                }
              </mat-form-field>
            </div>

            <div class="field full">
              <label>Role</label>
              <mat-form-field appearance="outline" subscriptSizing="dynamic">
                <mat-select formControlName="role" placeholder="Select role...">
                  <mat-option value="">Select role...</mat-option>
                  @for (role of roles; track role) {
                    <mat-option [value]="role">{{ role }}</mat-option>
                  }
                </mat-select>
              </mat-form-field>
            </div>

            @if (errorMessage()) {
              <p class="error full">{{ errorMessage() }}</p>
            }
          </div>
        </mat-dialog-content>

        <mat-dialog-actions align="end" class="dialog-actions">
          <button mat-stroked-button type="button" [disabled]="submitting()" (click)="dialogRef.close()">Cancel</button>
          <button mat-flat-button type="submit" [disabled]="form.invalid || submitting()">
            <app-icon name="plus" [size]="15" />
            Add Employee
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
export class EmployeeFormDialog {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly employeeService = inject(EmployeeService);
  readonly dialogRef = inject(MatDialogRef<EmployeeFormDialog, boolean>);
  readonly submitting = signal(false);
  readonly errorMessage = signal('');
  readonly departments = ['FSOFT-Q1', 'FSOFT-Q2', 'FSOFT-Q3'];
  readonly roles = [
    'Senior Java Developer',
    'Backend Developer',
    'QA Engineer',
    'Java Developer',
    'Frontend Developer',
    'DevOps Engineer',
    'Tech Lead'
  ];
  readonly form = this.fb.group({
    employeeCode: ['', Validators.required],
    fullName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    role: [''],
    department: ['']
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    this.submitting.set(true);
    this.errorMessage.set('');
    this.employeeService.createEmployee({
      employeeCode: value.employeeCode.trim(),
      fullName: value.fullName.trim(),
      email: value.email.trim(),
      role: value.role.trim() || null,
      department: value.department.trim() || null
    }).subscribe({
      next: () => this.dialogRef.close(true),
      error: (error: ApiError) => {
        this.errorMessage.set(error.message);
        this.submitting.set(false);
      }
    });
  }
}
