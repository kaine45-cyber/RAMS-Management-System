import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-allocation-bar',
  template: `
    <div class="allocation-bar" [class.compact]="compact()">
      @if (!compact()) {
        <div class="bar-header">
          <span>{{ label() }}</span>
          <strong [class]="tone()">{{ value() }}%</strong>
        </div>
      }
      <div
        class="track"
        role="progressbar"
        [attr.aria-label]="label()"
        [attr.aria-valuenow]="value()"
        aria-valuemin="0"
        aria-valuemax="100">
        <span [class]="tone()" [style.width.%]="barWidth()"></span>
      </div>
      @if (compact()) {
        <strong [class]="tone()">{{ value() }}%</strong>
      } @else if (showStatus()) {
        <p class="status">{{ statusText() }}</p>
      }
    </div>
  `,
  styles: `
    .allocation-bar {
      min-width: 0;
    }

    .allocation-bar.compact {
      align-items: center;
      display: grid;
      gap: 9px;
      grid-template-columns: minmax(70px, 112px) auto;
      width: fit-content;
    }

    .bar-header {
      align-items: center;
      display: flex;
      justify-content: space-between;
      margin-bottom: 8px;
    }

    .bar-header span,
    .status {
      color: var(--color-text-muted);
      font-size: 13px;
    }

    .bar-header strong,
    strong {
      font-family: var(--font-display);
      font-size: 13px;
      font-weight: 700;
    }

    .track {
      background: var(--color-track);
      border-radius: 999px;
      height: 7px;
      overflow: hidden;
    }

    .track span {
      border-radius: 999px;
      display: block;
      height: 100%;
      transition: width 500ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .safe { color: var(--color-success); }
    .busy { color: var(--color-warning); }
    .danger { color: var(--color-danger); }

    .track .safe { background: var(--color-success); }
    .track .busy { background: var(--color-warning); }
    .track .danger { background: var(--color-danger); }

    .status {
      margin: 8px 0 0;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AllocationBar {
  readonly value = input.required<number>();
  readonly label = input('Allocation');
  readonly compact = input(false);
  readonly showStatus = input(true);
  readonly barWidth = computed(() => Math.min(Math.max(this.value(), 0), 100));
  readonly tone = computed(() => {
    if (this.value() > 90) {
      return 'danger';
    }
    if (this.value() >= 80) {
      return 'busy';
    }
    return 'safe';
  });
  readonly statusText = computed(() => {
    if (this.value() > 90) {
      return 'Overloaded';
    }
    if (this.value() >= 80) {
      return 'Near limit';
    }
    return 'Available';
  });
}
