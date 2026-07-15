import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { AiRecommendResponse, AiRiskResponse } from '../../core/models/ai.model';
import { ApiError } from '../../core/models/api-error.model';
import { AiService } from '../../core/services/ai.service';
import { AllocationBar } from '../../shared/components/allocation-bar/allocation-bar';
import { AppIcon } from '../../shared/components/app-icon/app-icon';
import { EmployeeAvatar } from '../../shared/components/employee-avatar/employee-avatar';
import { EmptyState } from '../../shared/components/empty-state/empty-state';

@Component({
  selector: 'app-ai-insights',
  imports: [
    AllocationBar,
    AppIcon,
    EmployeeAvatar,
    EmptyState,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    ReactiveFormsModule
  ],
  template: `
    <header class="ai-header">
      <h1><app-icon name="sparkles" [size]="20" /> AI Insights</h1>
      <p>AI-assisted resource recommendations and delivery risk analysis</p>
    </header>

    <section class="two-column ai-grid">
      <form class="surface ai-card" [formGroup]="recommendForm" (ngSubmit)="recommend()">
        <header class="card-title">
          <span class="icon-tile primary"><app-icon name="activity" [size]="18" /></span>
          <div>
            <h2>Resource Recommendation</h2>
            <p>Find the best-fit employees for your needs</p>
          </div>
        </header>

        <label>Your query</label>
        <mat-form-field appearance="outline">
          <textarea
            matInput
            rows="4"
            formControlName="query"
            placeholder="Find Java Developer with at least 50% available"></textarea>
          @if (recommendForm.controls.query.touched && recommendForm.controls.query.hasError('required')) {
            <mat-error>Please enter a query</mat-error>
          }
        </mat-form-field>

        <button mat-flat-button type="submit" [disabled]="recommendForm.invalid || recommending()">
          <app-icon name="send" [size]="15" />
          Find Resources
        </button>

        @if (recommendError()) {
          <p class="error">{{ recommendError() }}</p>
        } @else if (recommendResult(); as result) {
          <h3>{{ result.recommendedResources.length }} Recommended Resources</h3>
          @if (!result.recommendedResources.length) {
            <app-empty-state title="No matching resources" description="Try lowering available capacity or changing the role." />
          } @else {
            @for (resource of result.recommendedResources; track resource.employeeId) {
              <article class="recommend-row">
                <app-employee-avatar [name]="resource.employee" [value]="100 - resource.available" />
                <div>
                  <strong>{{ resource.employee }}</strong>
                  <span>{{ resource.role }}</span>
                  <app-allocation-bar [value]="100 - resource.available" [compact]="true" [showStatus]="false" />
                </div>
                <strong class="available">{{ resource.available }}%<span>available</span></strong>
              </article>
            }
          }
        }
      </form>

      <form class="surface ai-card" [formGroup]="riskForm" (ngSubmit)="detectRisk()">
        <header class="card-title">
          <span class="icon-tile warning"><app-icon name="shield" [size]="18" /></span>
          <div>
            <h2>Delivery Risk Detection</h2>
            <p>Analyze upcoming resource demand against current capacity</p>
          </div>
        </header>

        <label>Demand scenario</label>
        <mat-form-field appearance="outline">
          <textarea
            matInput
            rows="4"
            formControlName="query"
            placeholder="Next sprint needs 2 more Java Developers"></textarea>
          @if (riskForm.controls.query.touched && riskForm.controls.query.hasError('required')) {
            <mat-error>Please enter a scenario</mat-error>
          }
        </mat-form-field>

        <button mat-stroked-button type="submit" [disabled]="riskForm.invalid || detecting()">
          <app-icon name="activity" [size]="15" />
          Analyze Risk
        </button>

        @if (riskError()) {
          <p class="error">{{ riskError() }}</p>
        } @else if (riskResult(); as result) {
          <section class="risk-banner">
            <app-icon name="shield" [size]="18" />
            <div>
              <strong>Risk Level: {{ result.risk }}</strong>
              <span>Based on current team allocation data</span>
            </div>
          </section>

          <div class="risk-metrics">
            <article>
              <strong>{{ result.teamCapacityUsed }}%</strong>
              <span>Avg. team capacity used</span>
            </article>
            <article class="success">
              <strong>{{ result.resourcesAvailableOver50 }}</strong>
              <span>Resources with >=50% free</span>
            </article>
          </div>

          @for (warning of result.warnings; track warning) {
            <p class="warning-message">
              <app-icon name="alert" [size]="16" />
              {{ warning }}
            </p>
          }
        }
      </form>
    </section>
  `,
  styles: `
    .ai-header {
      margin-bottom: 24px;
    }

    .ai-header h1 {
      align-items: center;
      color: var(--color-text-primary);
      display: flex;
      font-size: 20px;
      font-weight: 700;
      gap: 8px;
      margin: 0;
    }

    .ai-header h1 app-icon {
      color: var(--color-primary);
    }

    .ai-header p {
      color: var(--color-text-secondary);
      font-size: 15px;
      margin: 3px 0 0;
    }

    .ai-grid {
      align-items: stretch;
    }

    .ai-card {
      display: flex;
      flex-direction: column;
      gap: 16px;
      min-height: 420px;
      padding: 20px;
    }

    .card-title {
      align-items: center;
      display: flex;
      gap: 10px;
    }

    .icon-tile {
      align-items: center;
      border-radius: 9px;
      display: grid;
      height: 36px;
      place-items: center;
      width: 36px;
    }

    .icon-tile.primary {
      background: var(--color-primary-soft);
      color: var(--color-primary);
    }

    .icon-tile.warning {
      background: var(--color-warning-tint);
      color: var(--color-warning);
    }

    h2,
    h3,
    p {
      margin: 0;
    }

    h2 {
      font-size: 15px;
      font-weight: 700;
    }

    .card-title p,
    label {
      color: var(--color-text-secondary);
      font-size: 13px;
    }

    label {
      font-weight: 600;
      margin-bottom: -8px;
    }

    textarea {
      font-size: 14px !important;
    }

    button {
      align-self: flex-start;
      min-height: 40px;
      padding: 0 16px;
    }

    button app-icon {
      margin-right: 4px;
    }

    h3 {
      color: var(--color-text-muted);
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
    }

    .recommend-row {
      align-items: center;
      background: #f3f8ff;
      border: 1px solid #bfdbfe;
      border-radius: var(--radius-lg);
      display: grid;
      gap: 12px;
      grid-template-columns: 32px minmax(0, 1fr) auto;
      padding: 14px;
    }

    .recommend-row strong {
      display: block;
      font-size: 14px;
      line-height: 1.25;
    }

    .recommend-row span {
      color: var(--color-text-secondary);
      display: block;
      font-size: 12px;
      margin-bottom: 7px;
    }

    .available {
      color: var(--color-success-strong);
      font-size: 15px !important;
      text-align: right;
    }

    .available span {
      color: var(--color-text-muted);
      font-size: 12px;
      font-weight: 500;
      margin: 0;
    }

    .risk-banner,
    .warning-message {
      align-items: center;
      background: var(--color-warning-soft);
      border: 1px solid #fcd34d;
      border-radius: var(--radius-lg);
      color: var(--color-warning-strong);
      display: flex;
      gap: 10px;
      padding: 14px;
    }

    .risk-banner strong,
    .risk-banner span {
      display: block;
    }

    .risk-banner strong {
      font-size: 14px;
    }

    .risk-banner span {
      font-size: 12px;
      margin-top: 3px;
    }

    .risk-metrics {
      display: grid;
      gap: 12px;
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .risk-metrics article {
      background: #f8fafc;
      border-radius: var(--radius-lg);
      padding: 16px;
      text-align: center;
    }

    .risk-metrics article.success {
      background: #ecfdf5;
      color: var(--color-success-strong);
    }

    .risk-metrics strong {
      display: block;
      font-size: 20px;
      font-weight: 700;
      line-height: 1;
      margin-bottom: 7px;
    }

    .risk-metrics span {
      color: var(--color-text-muted);
      display: block;
      font-size: 12px;
    }

    .warning-message {
      font-size: 14px;
      line-height: 1.35;
    }

    .error {
      color: var(--color-danger);
      font-weight: 700;
    }

    @media (max-width: 900px) {
      .ai-card {
        min-height: 0;
      }

      .recommend-row,
      .risk-metrics {
        grid-template-columns: 1fr;
      }

      .available {
        text-align: left;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AiInsights {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly aiService = inject(AiService);
  readonly recommending = signal(false);
  readonly detecting = signal(false);
  readonly recommendResult = signal<AiRecommendResponse | null>(null);
  readonly riskResult = signal<AiRiskResponse | null>(null);
  readonly recommendError = signal('');
  readonly riskError = signal('');
  readonly recommendForm = this.fb.group({
    query: ['Find Java Developer with at least 50% available', Validators.required]
  });
  readonly riskForm = this.fb.group({
    query: ['Next sprint needs 2 more Java Developers', Validators.required]
  });

  recommend(): void {
    if (this.recommendForm.invalid) {
      this.recommendForm.markAllAsTouched();
      return;
    }
    this.recommending.set(true);
    this.recommendError.set('');
    this.aiService.recommend({ query: this.recommendForm.controls.query.value.trim() }).subscribe({
      next: (result) => {
        this.recommendResult.set(result);
        this.recommending.set(false);
      },
      error: (error: ApiError) => {
        this.recommendError.set(error.message);
        this.recommending.set(false);
      }
    });
  }

  detectRisk(): void {
    if (this.riskForm.invalid) {
      this.riskForm.markAllAsTouched();
      return;
    }
    this.detecting.set(true);
    this.riskError.set('');
    this.aiService.detectRisk({ query: this.riskForm.controls.query.value.trim() }).subscribe({
      next: (result) => {
        this.riskResult.set(result);
        this.detecting.set(false);
      },
      error: (error: ApiError) => {
        this.riskError.set(error.message);
        this.detecting.set(false);
      }
    });
  }
}
