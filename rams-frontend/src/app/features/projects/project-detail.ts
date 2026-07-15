import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';

import { Allocation } from '../../core/models/allocation.model';
import { ApiError } from '../../core/models/api-error.model';
import { Project } from '../../core/models/project.model';
import { AllocationService } from '../../core/services/allocation.service';
import { ProjectService } from '../../core/services/project.service';
import { EmptyState } from '../../shared/components/empty-state/empty-state';
import { ErrorState } from '../../shared/components/error-state/error-state';
import { LoadingSkeleton } from '../../shared/components/loading-skeleton/loading-skeleton';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { StatusBadge } from '../../shared/components/status-badge/status-badge';

@Component({
  selector: 'app-project-detail',
  imports: [EmptyState, ErrorState, LoadingSkeleton, MatButtonModule, PageHeader, RouterLink, StatusBadge],
  template: `
    @if (loading()) {
      <app-loading-skeleton [rows]="7" />
    } @else if (errorMessage()) {
      <app-error-state
        title="Unable to load project detail"
        [message]="errorMessage()"
        (retry)="load()" />
    } @else if (project(); as item) {
      <app-page-header
        [title]="item.projectName"
        [description]="item.projectCode + ' · ' + (item.customer || 'Customer not updated')">
        <a mat-stroked-button routerLink="/projects">Back to list</a>
      </app-page-header>

      <section class="surface surface-pad page-grid">
        <div class="toolbar-row">
          <div>
            <h2>Project Information</h2>
            <p class="muted">Timeline: {{ item.startDate || '...' }} - {{ item.endDate || '...' }}</p>
          </div>
          <app-status-badge [status]="item.status" />
        </div>
        @if (item.status === 'COMPLETED') {
          <p class="readonly">This project is completed. New allocations cannot be created for it.</p>
        }
      </section>

      <section class="surface surface-pad page-grid">
        <div class="toolbar-row">
          <h2>Project Members</h2>
          @if (item.status !== 'COMPLETED') {
            <a mat-flat-button routerLink="/allocations/new">Create Allocation</a>
          }
        </div>

        @if (!allocations().length) {
          <app-empty-state title="No members yet" description="This project does not have any employee allocations yet." />
        } @else {
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Allocation</th>
                  <th>Role</th>
                  <th>Timeline</th>
                </tr>
              </thead>
              <tbody>
                @for (allocation of allocations(); track allocation.allocationId) {
                  <tr>
                    <td>{{ allocation.employeeName }}</td>
                    <td>{{ allocation.allocationPercent }}%</td>
                    <td>{{ allocation.roleInProject || 'Unassigned' }}</td>
                    <td>{{ allocation.startDate || '...' }} - {{ allocation.endDate || '...' }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </section>
    }
  `,
  styles: `
    h2 {
      font-size: 18px;
      margin: 0;
    }

    .readonly {
      background: #f1f5f9;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      color: var(--color-text-secondary);
      margin: 0;
      padding: 12px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProjectDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly projectService = inject(ProjectService);
  private readonly allocationService = inject(AllocationService);
  readonly project = signal<Project | null>(null);
  readonly allocations = signal<Allocation[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal('');
  readonly projectId = computed(() => Number(this.route.snapshot.paramMap.get('id')));

  constructor() {
    this.load();
  }

  load(): void {
    const projectId = this.projectId();
    this.loading.set(true);
    this.errorMessage.set('');
    forkJoin({
      project: this.projectService.getProject(projectId),
      allocations: this.allocationService.getAllocations({ projectId })
    }).subscribe({
      next: ({ project, allocations }) => {
        this.project.set(project);
        this.allocations.set(allocations);
        this.loading.set(false);
      },
      error: (error: ApiError) => {
        this.errorMessage.set(error.message);
        this.loading.set(false);
      }
    });
  }
}
