import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  template: `
    <section class="state">
      <strong>{{ title() }}</strong>
      <p>{{ description() }}</p>
      <ng-content />
    </section>
  `,
  styles: `
    .state {
      align-items: center;
      border: 1px dashed var(--color-border);
      border-radius: var(--radius-lg);
      color: var(--color-text-secondary);
      display: grid;
      gap: 8px;
      justify-items: center;
      padding: 32px 20px;
      text-align: center;
    }

    strong {
      color: var(--color-text-primary);
      font-size: 17px;
    }

    p {
      margin: 0;
      max-width: 520px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EmptyState {
  readonly title = input.required<string>();
  readonly description = input('');
}
