import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { ProjectStatus } from '../../../core/models/project.model';

@Component({
  selector: 'app-status-badge',
  template: `<span class="{{ tone() }}">{{ status() }}</span>`,
  styles: `
    span {
      align-items: center;
      border: 1px solid transparent;
      border-radius: 5px;
      display: inline-flex;
      font-size: 12px;
      font-weight: 600;
      line-height: 1;
      padding: 5px 9px;
      white-space: nowrap;
    }

    .planning {
      background: var(--color-primary-soft);
      border-color: #bfdbfe;
      color: var(--color-primary);
    }

    .active {
      background: var(--color-success-soft);
      border-color: #a7f3d0;
      color: var(--color-success-strong);
    }

    .completed {
      background: #f3f4f6;
      border-color: var(--color-border);
      color: var(--color-text-muted);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StatusBadge {
  readonly status = input.required<ProjectStatus>();
  readonly tone = computed(() => this.status().toLowerCase());
}
