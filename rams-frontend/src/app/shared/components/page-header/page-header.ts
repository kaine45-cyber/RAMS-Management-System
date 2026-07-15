import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-page-header',
  template: `
    <header class="page-header">
      <div>
        <h1>{{ title() }}</h1>
        @if (description()) {
          <p class="description">{{ description() }}</p>
        }
      </div>
      <ng-content />
    </header>
  `,
  styles: `
    .page-header {
      align-items: flex-start;
      display: flex;
      gap: 16px;
      justify-content: space-between;
      margin-bottom: 24px;
    }

    h1 {
      color: var(--color-text-primary);
      font-size: 20px;
      font-weight: 700;
      line-height: 1.2;
      margin: 0;
    }

    .description {
      color: var(--color-text-secondary);
      font-size: 15px;
      line-height: 1.45;
      margin: 3px 0 0;
      max-width: 760px;
    }

    @media (max-width: 640px) {
      .page-header {
        flex-direction: column;
      }

      h1 {
        font-size: 19px;
      }

      .description {
        font-size: 14px;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PageHeader {
  readonly title = input.required<string>();
  readonly description = input('');
}
