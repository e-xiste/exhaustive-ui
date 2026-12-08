import { AppConfigService } from '@/service/appconfigservice';
import { DOCUMENT, isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, OnDestroy, OnInit, PLATFORM_ID, signal, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Meta, Title } from '@angular/platform-browser';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Exhaustive } from '@exhaustive-ui/core/config';
import { Avatar } from '@exhaustive-ui/core/avatar';
import { Badge } from '@exhaustive-ui/core/badge';
import { Button } from '@exhaustive-ui/core/button';
import { CommandPalette, CommandPaletteItem } from '@exhaustive-ui/core/commandpalette';
import { Drawer } from '@exhaustive-ui/core/drawer';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { Menu } from '@exhaustive-ui/core/menu';
import { OverlayBadge } from '@exhaustive-ui/core/overlaybadge';
import { Popover } from '@exhaustive-ui/core/popover';
import { ProgressCircle } from '@exhaustive-ui/core/progresscircle';
import { SelectButton } from '@exhaustive-ui/core/selectbutton';
import { Toast } from '@exhaustive-ui/core/toast';
import { ToggleSwitch } from '@exhaustive-ui/core/toggleswitch';
import { Tooltip } from '@exhaustive-ui/core/tooltip';
import { MessageService } from '@exhaustive-ui/core/api';
import { arrowLeft, bars, bell, box, chartBar, cog, comments, folder, home, inbox, moon, palette, plus, receipt, replay, search, shoppingBag, sparkles, sun, truck, users, calendar, signOut, user } from '@exhaustive-ui/icons/round';
import { filter, Subscription } from 'rxjs';
import { applyDashboardTheme, DashboardPresetName, restoreSiteTheme } from './dashboard-theme';
import { CURRENT_USER, CUSTOMERS, KPIS, NOTIFICATIONS, ORDERS, PRODUCTS } from './data/dashboard-data';

export const DASHBOARD_BASE = '/demos/dashboard';

interface NavLink {
    label: string;
    route: string;
    icon: any;
    count?: number;
    severity?: 'secondary' | 'danger' | 'info' | 'contrast';
}

interface NavGroup {
    label: string;
    links: NavLink[];
}

@Component({
    selector: 'dashboard-shell',
    standalone: true,
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,
    styleUrl: './dashboard.scss',
    imports: [RouterOutlet, NgTemplateOutlet, RouterLink, RouterLinkActive, FormsModule, SvgIcon, Avatar, Badge, Button, CommandPalette, Drawer, Menu, OverlayBadge, Popover, ProgressCircle, SelectButton, Toast, ToggleSwitch, Tooltip],
    providers: [MessageService],
    template: `
        <div class="dash" [class.dash-material]="preset() === 'Material'">
            <a class="dash-skip" href="#dash-content" (click)="skipToContent($event)">Skip to content</a>
            <span class="dash-blob dash-blob-1" aria-hidden="true"></span>
            <span class="dash-blob dash-blob-2" aria-hidden="true"></span>
            <span class="dash-blob dash-blob-3" aria-hidden="true"></span>

            <div class="dash-frame">
                <aside class="dash-card dash-sidebar" aria-label="Dashboard">
                    <ng-container *ngTemplateOutlet="sidebar"></ng-container>
                </aside>

                <div class="dash-main">
                    <header class="dash-card dash-topbar">
                        <p-button class="dash-menu-button" [text]="true" severity="secondary" ariaLabel="Open the menu" (onClick)="mobileMenu.set(true)">
                            <svg pIcon [icon]="bars"></svg>
                        </p-button>
                        <button type="button" class="dash-search" (click)="paletteVisible.set(true)" aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K">
                            <svg pIcon [icon]="search" aria-hidden="true"></svg>
                            <span>Search orders, products, customers…</span>
                            <kbd>Ctrl K</kbd>
                        </button>
                        <span class="dash-spacer"></span>
                        <p-button class="dash-new-order" label="New order" [rounded]="true" (onClick)="newOrder()">
                            <ng-template #icon><svg pIcon [icon]="plus" aria-hidden="true"></svg></ng-template>
                        </p-button>
                        <p-button [text]="true" severity="secondary" ariaLabel="Theme" pTooltip="Theme" tooltipPosition="bottom" (onClick)="themePanel.toggle($event)">
                            <svg pIcon [icon]="palette"></svg>
                        </p-button>
                        <p-button [text]="true" severity="secondary" [ariaLabel]="dark() ? 'Light mode' : 'Dark mode'" [pTooltip]="dark() ? 'Light mode' : 'Dark mode'" tooltipPosition="bottom" (onClick)="toggleDark()">
                            <svg pIcon [icon]="dark() ? sun : moon"></svg>
                        </p-button>
                        <p-overlay-badge [value]="unread()" severity="danger" badgeSize="small" [class.dash-badge-hidden]="!unread()">
                            <p-button [text]="true" severity="secondary" [ariaLabel]="'Notifications, ' + unread() + ' unread'" (onClick)="notificationPanel.toggle($event)">
                                <svg pIcon [icon]="bell"></svg>
                            </p-button>
                        </p-overlay-badge>
                        <button type="button" class="dash-user" (click)="userMenu.toggle($event)" aria-haspopup="menu">
                            <p-avatar [label]="user.initials" shape="circle" class="dash-avatar" />
                            <span class="dash-user-text">
                                <span class="dash-user-name">{{ user.name }}</span>
                                <span class="dash-user-role">{{ user.role }}</span>
                            </span>
                        </button>
                    </header>

                    <main id="dash-content" class="dash-content" tabindex="-1">
                        <router-outlet />
                    </main>
                </div>
            </div>

            <p-command-palette [items]="commands" [(visible)]="paletteVisible" placeholder="Search orders, products, customers, pages…" ariaLabel="Search the dashboard" recentStorageKey="exhaustive-ui-dashboard-recent" />

            <p-popover #themePanel styleClass="dash-popover">
                <div class="dash-theme-panel">
                    <span class="dash-panel-title" id="dash-preset-label">Preset</span>
                    <p-select-button [options]="presets" [ngModel]="preset()" (ngModelChange)="setPreset($event)" [allowEmpty]="false" ariaLabelledBy="dash-preset-label" size="small" />
                    <label class="dash-theme-row">
                        <span>Dark mode</span>
                        <p-toggle-switch [ngModel]="dark()" (ngModelChange)="toggleDark()" />
                    </label>
                </div>
            </p-popover>

            <p-popover #notificationPanel styleClass="dash-popover">
                <div class="dash-notifications">
                    <div class="dash-panel-head">
                        <span class="dash-panel-title">Notifications</span>
                        <p-button label="Mark all as read" [text]="true" size="small" (onClick)="readAll()" [disabled]="!unread()" />
                    </div>
                    <ul>
                        @for (item of notifications; track item.id) {
                            <li>
                                <span class="dash-dot" [attr.data-severity]="item.severity" aria-hidden="true"></span>
                                <span class="dash-notification-text">
                                    <span>{{ item.title }}</span>
                                    <span class="dash-muted">{{ item.time }}</span>
                                </span>
                            </li>
                        }
                    </ul>
                </div>
            </p-popover>

            <p-menu #userMenu [model]="userItems" [popup]="true" appendTo="body" />

            <p-drawer [(visible)]="mobileMenu" position="left" appendTo="body" styleClass="dash-portal dash-drawer" header="Dashboard">
                <ng-container *ngTemplateOutlet="sidebar"></ng-container>
            </p-drawer>

            <p-toast position="bottom-right" />

            <ng-template #sidebar>
                <a class="dash-brand" [routerLink]="base" aria-label="Dashboard home">
                    <svg width="30" height="30" viewBox="0 0 64 64" aria-hidden="true">
                        <rect x="2" y="2" width="60" height="60" rx="14" class="dash-brand-mark" />
                        <rect x="16" y="15" width="32" height="7" rx="3.5" class="dash-brand-bar" />
                        <rect x="16" y="28.5" width="24" height="7" rx="3.5" class="dash-brand-bar" />
                        <rect x="16" y="42" width="32" height="7" rx="3.5" class="dash-brand-bar" />
                    </svg>
                    <span>Dashboard</span>
                </a>
                <nav class="dash-nav" aria-label="Sections">
                    @for (group of nav; track group.label) {
                        <span class="dash-nav-group" [id]="'dash-group-' + $index">{{ group.label }}</span>
                        <ul [attr.aria-labelledby]="'dash-group-' + $index">
                            @for (link of group.links; track link.route) {
                                <li>
                                    <a [routerLink]="link.route" routerLinkActive="dash-active" [routerLinkActiveOptions]="{ exact: link.route === base }" ariaCurrentWhenActive="page" (click)="mobileMenu.set(false)">
                                        <svg pIcon [icon]="link.icon" aria-hidden="true"></svg>
                                        <span>{{ link.label }}</span>
                                        @if (link.count) {
                                            <p-badge [value]="link.count" [severity]="link.severity ?? 'secondary'" />
                                        }
                                    </a>
                                </li>
                            }
                        </ul>
                    }
                </nav>
                <div class="dash-shop-today">
                    <div class="dash-shop-today-head"><span>Shop today</span><span class="dash-live">live</span></div>
                    <div class="dash-shop-today-body">
                        <p-progress-circle [value]="kpis.onTime" style="--p-progresscircle-size: 2.75rem" [strokeWidth]="5" unit="%" ariaLabel="Parcels shipped on time" />
                        <div>
                            <div class="dash-strong">Shipped on time</div>
                            <div class="dash-muted">{{ kpis.toPrepare - kpis.shipped }} parcels left today</div>
                        </div>
                    </div>
                </div>
                <a class="dash-back" routerLink="/">
                    <svg pIcon [icon]="arrowLeft" aria-hidden="true"></svg>
                    Back to ExhaustiveUI
                </a>
            </ng-template>
        </div>
    `
})
export class DashboardShell implements OnInit, OnDestroy {
    private readonly configService = inject(AppConfigService);
    private readonly config = inject(Exhaustive);
    private readonly router = inject(Router);
    private readonly document = inject(DOCUMENT);
    private readonly platformId = inject(PLATFORM_ID);
    private readonly title = inject(Title);
    private readonly meta = inject(Meta);
    private subscription?: Subscription;
    private lastPath = '';
    private fontLink?: HTMLLinkElement;

    readonly base = DASHBOARD_BASE;
    readonly user = CURRENT_USER;
    readonly kpis = KPIS;
    readonly notifications = NOTIFICATIONS;

    readonly bars = bars;
    readonly search = search;
    readonly plus = plus;
    readonly palette = palette;
    readonly bell = bell;
    readonly sun = sun;
    readonly moon = moon;
    readonly arrowLeft = arrowLeft;

    readonly presets: DashboardPresetName[] = ['Aura', 'Lara', 'Nora', 'Material'];
    readonly preset = signal<DashboardPresetName>('Aura');
    readonly dark = computed(() => this.configService.appState().darkTheme);
    readonly paletteVisible = signal(false);
    readonly mobileMenu = signal(false);
    readonly unread = signal(NOTIFICATIONS.length);

    readonly nav: NavGroup[] = [
        {
            label: 'Sell',
            links: [
                { label: 'Overview', route: DASHBOARD_BASE, icon: home },
                { label: 'Orders', route: `${DASHBOARD_BASE}/orders`, icon: shoppingBag, count: 24 },
                { label: 'Returns', route: `${DASHBOARD_BASE}/returns`, icon: replay, count: 5, severity: 'danger' },
                { label: 'AI assistant', route: `${DASHBOARD_BASE}/assistant`, icon: sparkles, count: 3, severity: 'info' }
            ]
        },
        {
            label: 'Stock',
            links: [
                { label: 'Inventory', route: `${DASHBOARD_BASE}/inventory`, icon: box },
                { label: 'Suppliers', route: `${DASHBOARD_BASE}/suppliers`, icon: truck },
                { label: 'Planning', route: `${DASHBOARD_BASE}/planning`, icon: calendar }
            ]
        },
        {
            label: 'Customers',
            links: [
                { label: 'Customers', route: `${DASHBOARD_BASE}/customers`, icon: users },
                { label: 'Inbox', route: `${DASHBOARD_BASE}/inbox`, icon: inbox, count: 2, severity: 'contrast' },
                { label: 'Reports', route: `${DASHBOARD_BASE}/reports`, icon: chartBar }
            ]
        },
        {
            label: 'Workspace',
            links: [
                { label: 'Files', route: `${DASHBOARD_BASE}/files`, icon: folder },
                { label: 'Settings', route: `${DASHBOARD_BASE}/settings`, icon: cog }
            ]
        }
    ];

    readonly commands: CommandPaletteItem[] = [
        {
            label: 'Pages',
            items: this.nav.flatMap((group) => group.links).map((link) => ({ id: 'page-' + link.route, label: link.label, icon: link.icon, command: () => this.router.navigateByUrl(link.route) }))
        },
        {
            label: 'Actions',
            items: [
                { id: 'new-order', label: 'Create an order', icon: plus, shortcut: 'mod+shift+o', command: () => this.newOrder() },
                { id: 'toggle-dark', label: 'Switch light or dark mode', icon: moon, command: () => this.toggleDark() },
                { id: 'ask-ai', label: 'Ask the AI assistant', icon: sparkles, command: () => this.router.navigateByUrl(`${DASHBOARD_BASE}/assistant`) }
            ]
        },
        {
            label: 'Orders',
            items: ORDERS.slice(0, 30).map((order) => ({
                id: 'order-' + order.id,
                label: `${order.id} · ${order.customer}`,
                description: `${order.status}, €${order.total.toFixed(2)}`,
                icon: receipt,
                keywords: [order.city, order.channel],
                command: () => this.router.navigate([DASHBOARD_BASE, 'orders'], { queryParams: { order: order.id } })
            }))
        },
        {
            label: 'Products',
            items: PRODUCTS.map((product) => ({
                id: 'product-' + product.id,
                label: product.name,
                description: `${product.sku} · ${product.stock} in stock`,
                icon: box,
                keywords: [product.category, product.supplier],
                command: () => this.router.navigate([DASHBOARD_BASE, 'inventory'], { queryParams: { product: product.id } })
            }))
        },
        {
            label: 'Customers',
            items: CUSTOMERS.slice(0, 20).map((customer) => ({
                id: 'customer-' + customer.id,
                label: customer.name,
                description: `${customer.city} · ${customer.orders} orders`,
                icon: user,
                keywords: [customer.email],
                command: () => this.router.navigate([DASHBOARD_BASE, 'customers'], { queryParams: { customer: customer.id } })
            }))
        }
    ];

    readonly userItems = [
        { label: 'Profile', icon: user, routerLink: `${DASHBOARD_BASE}/settings` },
        { label: 'Messages', icon: comments, routerLink: `${DASHBOARD_BASE}/inbox` },
        { separator: true },
        { label: 'Back to ExhaustiveUI', icon: signOut, routerLink: '/' }
    ];

    ngOnInit() {
        this.title.setTitle('Dashboard demo - ExhaustiveUI');
        this.meta.updateTag({ name: 'description', content: 'A complete e-commerce dashboard built only with ExhaustiveUI components: charts, tables, maps, planning, inbox, files and settings, with mock data.' });

        if (isPlatformBrowser(this.platformId)) {
            applyDashboardTheme(this.preset());
            this.fontLink = this.document.createElement('link');
            this.fontLink.rel = 'stylesheet';
            this.fontLink.href = 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap';
            this.document.head.appendChild(this.fontLink);
            this.subscription = this.router.events.pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd)).subscribe((event) => {
                this.mobileMenu.set(false);
                // Only the content area scrolls, so the router's own scroll reset does not reach it
                const path = event.urlAfterRedirects.split(/[?#]/)[0];

                if (path !== this.lastPath) this.document.getElementById('dash-content')?.scrollTo({ top: 0 });
                this.lastPath = path;
            });
        }
    }

    ngOnDestroy() {
        this.subscription?.unsubscribe();
        if (isPlatformBrowser(this.platformId)) {
            this.fontLink?.remove();
            this.document.body.classList.remove('material');
            this.config.ripple.set(false);
            restoreSiteTheme();
            this.configService.themeChanged = true;
        }
    }

    setPreset(preset: DashboardPresetName) {
        this.preset.set(preset);
        const material = preset === 'Material';
        this.document.body.classList.toggle('material', material);
        this.config.ripple.set(material);
        applyDashboardTheme(preset);
    }

    toggleDark() {
        this.configService.appState.update((state) => ({ ...state, darkTheme: !state.darkTheme }));
    }

    newOrder() {
        this.router.navigate([DASHBOARD_BASE, 'orders'], { queryParams: { new: 1 } });
    }

    readAll() {
        this.unread.set(0);
    }

    skipToContent(event: Event) {
        event.preventDefault();
        this.document.getElementById('dash-content')?.focus();
    }
}
