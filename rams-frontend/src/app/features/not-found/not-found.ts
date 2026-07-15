import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [MatButtonModule, RouterLink],
  template: `
    <main class="not-found surface surface-pad">
      <p>404</p>
      <h1>Page not found</h1>
      <span>This path does not exist in RAMS.</span>
      <a mat-flat-button routerLink="/dashboard">Back to dashboard</a>
    </main>
  `,
  styles: `
    .not-found {
      display: grid;
      gap: 12px;
      justify-items: center;
      margin: 64px auto;
      max-width: 520px;
      text-align: center;
    }

    p {
      color: var(--color-primary);
      font-size: 14px;
      font-weight: 800;
      margin: 0;
    }

    h1 {
      margin: 0;
    }

    span {
      color: var(--color-text-muted);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NotFound {
}
