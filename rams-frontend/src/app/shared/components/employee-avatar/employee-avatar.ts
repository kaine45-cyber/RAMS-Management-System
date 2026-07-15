import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-employee-avatar',
  template: `<span [class]="tone()">{{ initials() }}</span>`,
  styles: `
    span {
      align-items: center;
      border-radius: 999px;
      display: inline-grid;
      font-size: 12px;
      font-weight: 700;
      height: 32px;
      place-items: center;
      width: 32px;
    }

    .blue {
      background: #dbeafe;
      color: #2563eb;
    }

    .green {
      background: #d1fae5;
      color: #059669;
    }

    .red {
      background: #fee2e2;
      color: #dc2626;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EmployeeAvatar {
  readonly name = input.required<string>();
  readonly value = input<number | null>(null);
  readonly initials = computed(() => {
    const parts = this.name().trim().split(/\s+/).filter(Boolean);
    if (!parts.length) {
      return '?';
    }
    if (parts.length === 1) {
      return parts[0].slice(0, 2).toUpperCase();
    }
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  });
  readonly tone = computed(() => {
    const value = this.value();
    if (value != null && value > 90) {
      return 'red';
    }
    if (value != null && value < 60) {
      return 'green';
    }
    return 'blue';
  });
}
