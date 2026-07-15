import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { AppIcon, AppIconName } from '../app-icon/app-icon';

export type StatTone = 'primary' | 'success' | 'warning' | 'danger' | 'info';

@Component({
  selector: 'app-stat-card',
  imports: [AppIcon],
  template: `
    <section class="stat-card {{ tone() }}">
      <div class="icon" aria-hidden="true">
        <app-icon [name]="icon()" [size]="22" />
      </div>
      <div>
        <p>{{ label() }}</p>
        <strong>{{ value() }}</strong>
        <span>{{ hint() }}</span>
      </div>
    </section>
  `,
  styles: `
    :host {
      display: block;
      height: 100%;
    }

    .stat-card {
      align-items: flex-start;
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-sm);
      display: flex;
      gap: 16px;
      height: 100%;
      min-height: 118px;
      padding: 20px;
    }

    p,
    span {
      color: var(--color-text-muted);
      margin: 0;
    }

    p {
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.03em;
      line-height: 1.25;
      text-transform: uppercase;
    }

    strong {
      color: var(--color-text-primary);
      display: block;
      font-family: var(--font-display);
      font-size: 28px;
      font-weight: 700;
      line-height: 1;
      margin: 7px 0 6px;
      letter-spacing: 0;
    }

    span {
      display: block;
      font-size: 13px;
      line-height: 1.35;
    }

    .icon {
      align-items: center;
      border-radius: 10px;
      display: grid;
      flex: 0 0 auto;
      height: 42px;
      place-items: center;
      width: 42px;
    }

    .primary .icon { background: #eef4ff; color: var(--color-primary); }
    .success .icon { background: #eafaf0; color: var(--color-success); }
    .warning .icon { background: #fff7ed; color: var(--color-warning); }
    .danger .icon  { background: var(--color-danger-soft); color: var(--color-danger); }
    .info .icon    { background: #f5ecff; color: #7c3aed; }

    @media (max-width: 1300px) {
      .stat-card {
        gap: 14px;
        padding: 18px;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StatCard {
  readonly label = input.required<string>();
  readonly value = input.required<string | number>();
  readonly hint = input('');
  readonly icon = input<AppIconName>('dashboard');
  readonly tone = input<StatTone>('primary');
}
