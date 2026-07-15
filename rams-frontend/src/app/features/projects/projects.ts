import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { RouterLink } from '@angular/router';

import { ApiError } from '../../core/models/api-error.model';
import { Project, ProjectStatus } from '../../core/models/project.model';
import { ProjectService } from '../../core/services/project.service';
import { AppIcon } from '../../shared/components/app-icon/app-icon';
import { EmptyState } from '../../shared/components/empty-state/empty-state';
import { ErrorState } from '../../shared/components/error-state/error-state';
import { LoadingSkeleton } from '../../shared/components/loading-skeleton/loading-skeleton';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { StatusBadge } from '../../shared/components/status-badge/status-badge';
import { ProjectFormDialog } from './project-form-dialog';

@Component({
  selector: 'app-projects',
  imports: [
    AppIcon,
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
    PageHeader,
    RouterLink,
    StatusBadge
  ],
  template: `
    <app-page-header title="Project Management" [description]="projects().length + ' total projects'" />

    <section class="surface page-section">
      <div class="toolbar-row table-toolbar">
        <mat-form-field appearance="outline" class="search-field" subscriptSizing="dynamic">
          <mat-label>Search</mat-label>
          <app-icon matPrefix name="search" [size]="16" />
          <input
            matInput
            [ngModel]="searchTerm()"
            (ngModelChange)="updateSearch($event)"
            placeholder="Search by name, code, customer" />
        </mat-form-field>

        <mat-form-field appearance="outline" subscriptSizing="dynamic">
          <mat-label>Status</mat-label>
          <mat-select [ngModel]="statusFilter()" (ngModelChange)="updateStatus($event)">
            <mat-option value="">All Statuses</mat-option>
            @for (status of statuses; track status) {
              <mat-option [value]="status">{{ status }}</mat-option>
            }
          </mat-select>
        </mat-form-field>

        <button mat-flat-button type="button" (click)="openCreateDialog()">
          <app-icon name="plus" [size]="15" />
          Create Project
        </button>
      </div>

      @if (loading()) {
        <div class="state-pad"><app-loading-skeleton [rows]="6" /></div>
      } @else if (errorMessage()) {
        <div class="state-pad">
          <app-error-state title="Unable to load projects" [message]="errorMessage()" (retry)="load()" />
        </div>
      } @else if (!projects().length) {
        <div class="state-pad">
          <app-empty-state title="No projects yet" description="Create the first project to start allocating resources." />
        </div>
      } @else if (!filteredProjects().length) {
        <div class="state-pad">
          <app-empty-state title="No results found" description="Try another search term or remove filters." />
        </div>
      } @else {
        <div class="table-wrap">
          <table class="data-table project-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Project name</th>
                <th>Customer</th>
                <th>Start date</th>
                <th>End date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              @for (project of pagedProjects(); track project.projectId) {
                <tr>
                  <td><strong class="code">{{ project.projectCode }}</strong></td>
                  <td><strong class="project-name">{{ project.projectName }}</strong></td>
                  <td class="muted">{{ project.customer || 'Unassigned' }}</td>
                  <td class="date">{{ formatDate(project.startDate) }}</td>
                  <td class="date">{{ formatDate(project.endDate) }}</td>
                  <td><app-status-badge [status]="project.status" /></td>
                  <td>
                    <a mat-button class="view-link" [routerLink]="['/projects', project.projectId]">
                      <app-icon name="eye" [size]="15" />
                      View
                    </a>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        @if (filteredProjects().length > pageSize) {
          <footer class="pagination-bar">
            <span>Showing {{ pageStart() }}-{{ pageEnd() }} of {{ filteredProjects().length }} projects</span>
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

    .table-toolbar {
      align-items: center;
      padding: 18px;
    }

    .table-toolbar mat-form-field {
      width: 190px;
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

    .project-name {
      font-size: 14px;
      font-weight: 600;
    }

    .code,
    .date {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-weight: 600;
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
export class Projects {
  private readonly projectService = inject(ProjectService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  readonly projects = signal<Project[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal('');
  readonly searchTerm = signal('');
  readonly statusFilter = signal<ProjectStatus | ''>('');
  readonly pageSize = 7;
  readonly currentPage = signal(1);
  readonly statuses: ProjectStatus[] = ['PLANNING', 'ACTIVE', 'COMPLETED'];
  readonly filteredProjects = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const status = this.statusFilter();
    return this.projects().filter((project) => {
      const matchesTerm = !term ||
        project.projectCode.toLowerCase().includes(term) ||
        project.projectName.toLowerCase().includes(term) ||
        (project.customer ?? '').toLowerCase().includes(term);
      const matchesStatus = !status || project.status === status;
      return matchesTerm && matchesStatus;
    });
  });
  readonly totalPages = computed(() => Math.max(Math.ceil(this.filteredProjects().length / this.pageSize), 1));
  readonly pagedProjects = computed(() => {
    const currentPage = Math.min(this.currentPage(), this.totalPages());
    const start = (currentPage - 1) * this.pageSize;
    return this.filteredProjects().slice(start, start + this.pageSize);
  });
  readonly pageStart = computed(() => {
    const total = this.filteredProjects().length;
    if (!total) {
      return 0;
    }
    return (Math.min(this.currentPage(), this.totalPages()) - 1) * this.pageSize + 1;
  });
  readonly pageEnd = computed(() =>
    Math.min(Math.min(this.currentPage(), this.totalPages()) * this.pageSize, this.filteredProjects().length)
  );

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    this.projectService.getProjects().subscribe({
      next: (projects) => {
        this.projects.set(projects);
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

  updateSearch(value: string): void {
    this.searchTerm.set(value);
    this.currentPage.set(1);
  }

  updateStatus(value: ProjectStatus | ''): void {
    this.statusFilter.set(value);
    this.currentPage.set(1);
  }

  changePage(delta: number): void {
    this.currentPage.update((page) => Math.min(Math.max(page + delta, 1), this.totalPages()));
  }
}
