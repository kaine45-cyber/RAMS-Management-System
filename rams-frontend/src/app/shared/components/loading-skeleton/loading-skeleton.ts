import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-loading-skeleton',
  template: `
    <div class="skeleton-grid">
      @for (item of rowsArray(); track item) {
        <span></span>
      }
    </div>
  `,
  styles: `
    .skeleton-grid {
      display: grid;
      gap: 12px;
    }

    span {
      animation: shimmer 1.2s ease-in-out infinite;
      background: linear-gradient(90deg, #e2e8f0 0%, #f8fafc 50%, #e2e8f0 100%);
      background-size: 200% 100%;
      border-radius: var(--radius-md);
      display: block;
      height: 44px;
    }

    @keyframes shimmer {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LoadingSkeleton {
  readonly rows = input(4);

  rowsArray(): number[] {
    return Array.from({ length: this.rows() }, (_, index) => index);
  }
}
