import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-error-state',
  imports: [MatButtonModule],
  template: `
    <section class="state" role="alert">
      <strong>{{ title() }}</strong>
      <p>{{ message() }}</p>
      <button mat-stroked-button type="button" (click)="retry.emit()">Try again</button>
    </section>
  `,
  styles: `
    .state {
      align-items: center;
      background: var(--color-danger-soft);
      border: 1px solid #fecaca;
      border-radius: var(--radius-lg);
      color: var(--color-text-secondary);
      display: grid;
      gap: 10px;
      justify-items: center;
      padding: 28px 20px;
      text-align: center;
    }

    strong {
      color: var(--color-danger);
      font-size: 17px;
    }

    p {
      margin: 0;
      max-width: 560px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ErrorState {
  readonly title = input('Unable to load data');
  readonly message = input('Please check the connection and try again.');
  readonly retry = output<void>();
}
