import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';

import { Allocation } from '../../core/models/allocation.model';
import { ApiError } from '../../core/models/api-error.model';
import { UtilizationRow } from '../../core/models/report.model';
import { AllocationService } from '../../core/services/allocation.service';
import { ReportService } from '../../core/services/report.service';
import { AllocationBar } from '../../shared/components/allocation-bar/allocation-bar';
import { AppIcon } from '../../shared/components/app-icon/app-icon';
import { ConfirmDialog } from '../../shared/components/confirm-dialog/confirm-dialog';
import { EmptyState } from '../../shared/components/empty-state/empty-state';
import { ErrorState } from '../../shared/components/error-state/error-state';
import { LoadingSkeleton } from '../../shared/components/loading-skeleton/loading-skeleton';
import { PageHeader } from '../../shared/components/page-header/page-header';

@Component({
  selector: 'app-allocations',
  imports: [
    AllocationBar,
    AppIcon,
    EmptyState,
    ErrorState,
    LoadingSkeleton,
    MatButtonModule,
    MatDialogModule,
    MatSnackBarModule,
    PageHeader,
    RouterLink
  ],
  template: `
    <app-page-header title="Resource Allocations" [description]="allocations().length + ' total allocations'" />

    <section class="surface page-section">
      <header class="section-heading">
        <h2>All Allocations</h2>
        <a mat-flat-button routerLink="/allocations/new">
          <app-icon name="plus" [size]="15" />
          Create Allocation
        </a>
      </header>

      @if (loading()) {
        <div class="state-pad"><app-loading-skeleton [rows]="6" /></div>
      } @else if (errorMessage()) {
        <div class="state-pad">
          <app-error-state title="Unable to load allocations" [message]="errorMessage()" (retry)="load()" />
        </div>
      } @else if (!allocations().length) {
        <div class="state-pad">
          <app-empty-state title="No allocations yet" description="Create the first allocation to track workload." />
        </div>
      } @else {
        <div class="table-wrap">
          <table class="data-table allocation-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Project</th>
                <th>Allocation %</th>
                <th>Role in project</th>
                <th>Start date</th>
                <th>End date</th>
                <th>Risk</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (allocation of pagedAllocations(); track allocation.allocationId) {
                <tr>
                  <td>
                    <strong class="primary-text">{{ allocation.employeeName }}</strong>
                    <span class="subtle">EMP{{ allocation.employeeId.toString().padStart(3, '0') }}</span>
                  </td>
                  <td>
                    <strong class="primary-text">{{ allocation.projectName }}</strong>
                  </td>
                  <td>
                    <app-allocation-bar
                      [value]="allocation.allocationPercent"
                      [compact]="true"
                      [showStatus]="false" />
                  </td>
                  <td>{{ allocation.roleInProject || 'Unassigned' }}</td>
                  <td class="date">{{ formatDate(allocation.startDate) }}</td>
                  <td class="date">{{ formatDate(allocation.endDate) }}</td>
                  <td>
                    <span class="risk-badge {{ riskTone(allocation) }}">
                      @if (riskTone(allocation) === 'high') {
                        <app-icon name="alert" [size]="12" />
                      }
                      {{ riskLabel(allocation) }}
                    </span>
                  </td>
                  <td>
                    <div class="row-actions">
                      <a mat-icon-button [routerLink]="['/allocations', allocation.allocationId, 'edit']" aria-label="Edit allocation">
                        <app-icon name="edit" [size]="18" />
                      </a>
                      <button mat-icon-button class="delete-button" type="button" (click)="confirmDelete(allocation)" aria-label="Delete allocation">
                        <app-icon name="trash" [size]="18" />
                      </button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        @if (allocations().length > pageSize) {
          <footer class="pagination-bar">
            <span>Showing {{ pageStart() }}-{{ pageEnd() }} of {{ allocations().length }} allocations</span>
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
      }
    </section>
  `,
  styles: `
    .page-section {
      padding: 0;
    }

    .section-heading {
      align-items: center;
      display: flex;
      justify-content: space-between;
      padding: 18px;
    }

    .section-heading h2 {
      font-size: 15px;
      font-weight: 700;
      margin: 0;
    }

    .section-heading a {
      min-height: 40px;
      padding: 0 16px;
    }

    .section-heading a app-icon {
      margin-right: 4px;
    }

    .state-pad {
      padding: 20px;
    }

    .primary-text,
    .subtle {
      display: block;
    }

    .primary-text {
      font-size: 14px;
      font-weight: 600;
      line-height: 1.25;
    }

    .subtle {
      color: var(--color-text-muted);
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 12px;
      margin-top: 4px;
    }

    .date {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-weight: 600;
      white-space: nowrap;
    }

    .risk-badge {
      align-items: center;
      border: 1px solid transparent;
      border-radius: 6px;
      display: inline-flex;
      font-size: 12px;
      font-weight: 600;
      gap: 4px;
      line-height: 1;
      padding: 5px 9px;
      white-space: nowrap;
    }

    .risk-badge.safe {
      background: var(--color-success-soft);
      border-color: #a7f3d0;
      color: var(--color-success-strong);
    }

    .risk-badge.near {
      background: var(--color-warning-soft);
      border-color: #fde68a;
      color: var(--color-warning);
    }

    .risk-badge.high {
      background: var(--color-danger-soft);
      border-color: #fecdd3;
      color: var(--color-danger);
    }

    .row-actions {
      align-items: center;
      display: flex;
      gap: 8px;
    }

    .row-actions a {
      color: var(--color-text-muted);
    }

    .delete-button {
      border: 1px solid #fecdd3;
      color: var(--color-danger);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Allocations {
  private readonly allocationService = inject(AllocationService);
  private readonly reportService = inject(ReportService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  readonly allocations = signal<Allocation[]>([]);
  readonly utilization = signal<UtilizationRow[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal('');
  readonly pageSize = 7;
  readonly currentPage = signal(1);
  readonly utilizationByEmployeeId = computed(() =>
    new Map(this.utilization().map((row) => [row.employeeId, row.totalAllocation]))
  );
  readonly totalPages = computed(() => Math.max(Math.ceil(this.allocations().length / this.pageSize), 1));
  readonly pagedAllocations = computed(() => {
    const currentPage = Math.min(this.currentPage(), this.totalPages());
    const start = (currentPage - 1) * this.pageSize;
    return this.allocations().slice(start, start + this.pageSize);
  });
  readonly pageStart = computed(() => {
    const total = this.allocations().length;
    if (!total) {
      return 0;
    }
    return (Math.min(this.currentPage(), this.totalPages()) - 1) * this.pageSize + 1;
  });
  readonly pageEnd = computed(() =>
    Math.min(Math.min(this.currentPage(), this.totalPages()) * this.pageSize, this.allocations().length)
  );

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    forkJoin({
      allocations: this.allocationService.getAllocations(),
      utilization: this.reportService.getUtilization()
    }).subscribe({
      next: ({ allocations, utilization }) => {
        this.allocations.set(allocations);
        this.utilization.set(utilization);
        this.currentPage.set(1);
        this.loading.set(false);
      },
      error: (error: ApiError) => {
        this.errorMessage.set(error.message);
        this.loading.set(false);
      }
    });
  }

  confirmDelete(allocation: Allocation): void {
    const ref = this.dialog.open(ConfirmDialog, {
      data: {
        title: 'Delete allocation',
        message: `Delete ${allocation.allocationPercent}% allocation for ${allocation.employeeName}?`,
        confirmLabel: 'Delete allocation'
      }
    });
    ref.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.delete(allocation.allocationId);
      }
    });
  }

  delete(allocationId: number): void {
    this.allocationService.deleteAllocation(allocationId).subscribe({
      next: () => {
        this.snackBar.open('Allocation deleted', 'Close', { duration: 2500 });
        this.load();
      },
      error: (error: ApiError) => this.snackBar.open(error.message, 'Close', { duration: 3500 })
    });
  }

  changePage(delta: number): void {
    this.currentPage.update((page) => Math.min(Math.max(page + delta, 1), this.totalPages()));
  }

  riskTone(allocation: Allocation): 'safe' | 'near' | 'high' {
    const total = this.utilizationByEmployeeId().get(allocation.employeeId) ?? allocation.allocationPercent;
    if (total > 90) {
      return 'high';
    }
    if (total >= 80) {
      return 'near';
    }
    return 'safe';
  }

  riskLabel(allocation: Allocation): string {
    switch (this.riskTone(allocation)) {
      case 'high':
        return 'High Risk';
      case 'near':
        return 'Near Limit';
      default:
        return 'Safe';
    }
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
