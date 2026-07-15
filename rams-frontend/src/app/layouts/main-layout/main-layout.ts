import { BreakpointObserver } from '@angular/cdk/layout';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';

import { AppIcon, AppIconName } from '../../shared/components/app-icon/app-icon';

interface NavItem {
  label: string;
  path: string;
  icon: AppIconName;
}

@Component({
  selector: 'app-main-layout',
  imports: [
    AppIcon,
    MatButtonModule,
    MatSidenavModule,
    MatToolbarModule,
    RouterLink,
    RouterLinkActive,
    RouterOutlet
  ],
  template: `
    <mat-sidenav-container class="shell" [autosize]="true" [class.is-collapsed]="collapsed()">
      <mat-sidenav
        #drawer
        class="sidebar"
        [mode]="isMobile() ? 'over' : 'side'"
        [opened]="!isMobile()"
        [fixedInViewport]="isMobile()">
        <div class="brand">
          <span class="brand-mark">R</span>
          @if (!collapsed() || isMobile()) {
            <div class="brand-copy">
              <strong>RAMS</strong>
              <small>Resource Manager</small>
            </div>
          }
        </div>

        <nav aria-label="Main navigation">
          @for (item of navItems; track item.path) {
            <a
              [routerLink]="item.path"
              routerLinkActive="active"
              [routerLinkActiveOptions]="{ exact: item.path === '/dashboard' }"
              (click)="isMobile() ? drawer.close() : null">
              <app-icon [name]="item.icon" [size]="18" />
              @if (!collapsed() || isMobile()) {
                <span>{{ item.label }}</span>
              }
            </a>
          }
        </nav>

        <button class="collapse-button" type="button" (click)="toggleCollapsed()">
          <app-icon name="menu" [size]="18" />
          @if (!collapsed() || isMobile()) {
            <span>Collapse</span>
          }
        </button>
      </mat-sidenav>

      <mat-sidenav-content>
        <mat-toolbar class="topbar">
          <button
            mat-icon-button
            type="button"
            aria-label="Open navigation"
            class="mobile-toggle"
            (click)="drawer.toggle()">
            <app-icon name="menu" [size]="18" />
          </button>

          <div class="breadcrumb" aria-label="Breadcrumb">
            <span>RAMS</span>
            <app-icon name="chevron-right" [size]="15" />
            <strong>{{ currentTitle() }}</strong>
          </div>

          <span class="spacer"></span>

          <button mat-icon-button type="button" aria-label="Notifications" class="top-icon">
            <app-icon name="bell" [size]="18" />
          </button>
          <button mat-icon-button type="button" aria-label="Settings" class="top-icon">
            <app-icon name="settings" [size]="18" />
          </button>
          <div class="avatar" aria-label="Current account">PM</div>
        </mat-toolbar>

        <main class="content">
          <router-outlet />
        </main>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: `
    .shell {
      min-height: 100vh;
      background: var(--color-background);
    }

    :host ::ng-deep .mat-drawer-inner-container {
      display: flex;
      flex-direction: column;
      height: 100%;
      overflow: hidden;
    }

    .sidebar {
      background: var(--color-sidebar);
      border-right: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 0 !important;
      color: #d1d5db;
      transition: width 160ms ease;
      width: 224px;
    }

    .is-collapsed .sidebar {
      width: 58px;
    }

    .mat-sidenav-content {
      transition: margin-left 160ms ease;
    }

    .shell.is-collapsed .mat-sidenav-content {
      margin-left: 58px !important;
    }

    .brand {
      align-items: center;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      display: flex;
      gap: 10px;
      min-height: 64px;
      padding: 14px 16px;
    }

    .brand-mark {
      align-items: center;
      background: #2f73ff;
      border-radius: 6px;
      color: #fff;
      display: grid;
      flex: 0 0 auto;
      font-size: 13px;
      font-weight: 800;
      height: 32px;
      place-items: center;
      width: 32px;
    }

    .brand-copy strong,
    .brand-copy small {
      display: block;
      line-height: 1.15;
    }

    .brand-copy strong {
      color: #fff;
      font-size: 16px;
      font-weight: 700;
    }

    .brand-copy small {
      color: var(--color-sidebar-muted);
      font-size: 12px;
      margin-top: 2px;
    }

    nav {
      display: grid;
      gap: 4px;
      padding: 14px 8px;
    }

    nav a,
    .collapse-button {
      align-items: center;
      border: 0;
      border-radius: 8px;
      color: #cbd5e1;
      display: flex;
      font-size: 14px;
      font-weight: 600;
      gap: 10px;
      min-height: 40px;
      padding: 0 10px;
      text-align: left;
      transition: background 160ms ease, color 160ms ease;
      width: 100%;
    }

    nav a:hover,
    .collapse-button:hover {
      background: rgba(255, 255, 255, 0.05);
      color: #fff;
    }

    nav a.active {
      background: var(--color-sidebar-active);
      color: #fff;
    }

    .is-collapsed nav a,
    .is-collapsed .collapse-button {
      justify-content: center;
      padding: 0;
    }

    .collapse-button {
      background: transparent;
      border-radius: 0;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      cursor: pointer;
      margin-top: auto;
      min-height: 56px;
    }

    .topbar {
      background: var(--color-surface);
      border-bottom: 1px solid var(--color-border);
      box-shadow: none;
      color: var(--color-text-primary);
      font-family: var(--font-sans);
      gap: 10px;
      height: 52px;
      min-height: 52px;
      padding: 0 20px;
      position: sticky;
      top: 0;
      z-index: 10;
    }

    .breadcrumb {
      align-items: center;
      color: var(--color-text-muted);
      display: flex;
      font-family: var(--font-sans);
      font-size: 14px;
      gap: 8px;
      min-width: 0;
    }

    .breadcrumb strong {
      color: var(--color-text-primary);
      font-family: var(--font-sans);
      font-size: 14px;
      font-weight: 600;
    }

    .spacer {
      flex: 1;
    }

    .top-icon {
      color: var(--color-text-muted);
    }

    .avatar {
      align-items: center;
      background: #1f64ff;
      border-radius: 999px;
      color: #fff;
      display: grid;
      font-size: 12px;
      font-weight: 700;
      height: 30px;
      margin-left: 4px;
      place-items: center;
      width: 30px;
    }

    .mobile-toggle {
      display: none;
    }

    .content {
      padding: 20px;
      width: 100%;
    }

    @media (max-width: 960px) {
      .is-collapsed .sidebar,
      .sidebar {
        width: 224px;
      }

      .mobile-toggle {
        display: inline-flex;
      }

      .topbar {
        padding: 0 16px;
      }

      .content {
        padding: 18px 14px 36px;
      }
    }

    @media (max-width: 640px) {
      .breadcrumb {
        font-size: 13px;
        gap: 8px;
      }

      .breadcrumb strong {
        font-size: 13px;
      }

      .top-icon {
        display: none;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MainLayout {
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly router = inject(Router);
  readonly isMobile = signal(false);
  readonly collapsed = signal(false);
  readonly currentUrl = signal(this.router.url);
  readonly navItems: NavItem[] = [
    { label: 'Dashboard', path: '/dashboard', icon: 'dashboard' },
    { label: 'Employees', path: '/employees', icon: 'users' },
    { label: 'Projects', path: '/projects', icon: 'briefcase' },
    { label: 'Allocations', path: '/allocations', icon: 'route' },
    { label: 'Reports', path: '/reports', icon: 'chart' },
    { label: 'AI Insights', path: '/ai', icon: 'sparkles' }
  ];
  readonly currentTitle = computed(() => {
    const url = this.currentUrl();
    return this.navItems.find((item) => url.startsWith(item.path))?.label ?? 'Dashboard';
  });

  constructor() {
    this.breakpointObserver.observe('(max-width: 960px)').subscribe((state) => {
      this.isMobile.set(state.matches);
      if (state.matches) {
        this.collapsed.set(false);
      }
    });
    this.router.events.pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd)).subscribe((event) => {
      this.currentUrl.set(event.urlAfterRedirects);
    });
  }

  toggleCollapsed(): void {
    if (!this.isMobile()) {
      this.collapsed.update((value) => !value);
    }
  }
}
