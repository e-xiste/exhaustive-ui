import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MessageService, TreeNode } from '@exhaustive-ui/core/api';
import { AccordionModule } from '@exhaustive-ui/core/accordion';
import { Avatar } from '@exhaustive-ui/core/avatar';
import { Button } from '@exhaustive-ui/core/button';
import { UIChart } from '@exhaustive-ui/core/chart';
import { DataView } from '@exhaustive-ui/core/dataview';
import { Dialog } from '@exhaustive-ui/core/dialog';
import { Fieldset } from '@exhaustive-ui/core/fieldset';
import { InputMaskDirective } from '@exhaustive-ui/core/inputmask';
import { InputText } from '@exhaustive-ui/core/inputtext';
import { OrganizationChartModule } from '@exhaustive-ui/core/organizationchart';
import { PhoneInput } from '@exhaustive-ui/core/phoneinput';
import { ProgressCircle } from '@exhaustive-ui/core/progresscircle';
import { Rating } from '@exhaustive-ui/core/rating';
import { Tag } from '@exhaustive-ui/core/tag';
import { pencil, plus } from '@exhaustive-ui/icons/round';
import { AppConfigService } from '@/service/appconfigservice';
import { euro, TODAY } from '../data/dashboard-data';
import { PurchaseDraft, PurchaseOrderDialog } from './purchase-order-dialog.component';
import { NODE_SUPPLY_CHAIN, OPEN_STATUSES, PURCHASE_SEVERITY, PurchaseOrder, PurchaseStatus, Supplier, SUPPLIER_LIST } from './suppliers.data';

interface ContactForm {
    contact: string;
    phone: string;
    email: string;
    siret: string;
}

@Component({
    selector: 'dashboard-suppliers-page',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [DatePipe, FormsModule, AccordionModule, Avatar, Button, UIChart, DataView, Dialog, Fieldset, InputMaskDirective, InputText, OrganizationChartModule, PhoneInput, ProgressCircle, Rating, Tag, PurchaseOrderDialog],
    styles: `
        :host {
            display: flex;
            flex-direction: column;
            gap: 18px;
        }
        .sup-spend {
            display: flex;
            flex-direction: column;
        }
        .sup-chart {
            position: relative;
            flex: 1 1 auto;
            min-height: 15rem;
            margin-top: 12px;
        }
        .sup-chart p-chart {
            position: absolute;
            inset: 0;
        }
        .sup-next {
            display: flex;
            flex-direction: column;
            gap: 10px;
            margin: 12px 0 0;
            padding: 0;
            list-style: none;
        }
        .sup-next li {
            display: grid;
            grid-template-columns: 1fr auto;
            gap: 2px 10px;
            padding: 10px 12px;
            border: 1px solid var(--dash-line-strong);
            border-radius: 14px;
        }
        .sup-mono {
            font-family: var(--font-mono, 'JetBrains Mono', monospace);
            font-size: 12px;
        }
        .sup-grid {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 18px;
        }
        :host ::ng-deep .sup-dataview .p-dataview-content,
        :host ::ng-deep .sup-dataview .p-dataview-header {
            background: transparent;
            border: 0;
            padding: 0;
        }
        .sup-card {
            display: flex;
            flex-direction: column;
            gap: 14px;
        }
        .sup-head {
            display: flex;
            align-items: center;
            gap: 12px;
        }
        .sup-head h3 {
            margin: 0;
            font-size: 15px;
            font-weight: 700;
        }
        .sup-figures {
            display: grid;
            grid-template-columns: auto 1fr 1fr;
            align-items: center;
            gap: 14px;
            padding: 10px 12px;
            border: 1px solid var(--dash-line-strong);
            border-radius: 14px;
        }
        .sup-figure-value {
            font-size: 18px;
            font-weight: 700;
        }
        .sup-circle {
            --p-progresscircle-size: 3.6rem;
        }
        .sup-contact {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            font-size: 13px;
        }
        .sup-contact a {
            color: var(--dash-primary);
        }
        .sup-terms {
            display: grid;
            grid-template-columns: auto 1fr;
            gap: 6px 12px;
            margin: 0;
            font-size: 12.5px;
        }
        .sup-terms dt {
            color: var(--dash-muted);
        }
        .sup-terms dd {
            margin: 0;
            font-weight: 600;
        }
        :host ::ng-deep .sup-card .p-fieldset,
        :host ::ng-deep .sup-card .p-accordion-panel,
        :host ::ng-deep .sup-card .p-accordion-header,
        :host ::ng-deep .sup-card .p-accordion-content {
            background: transparent;
        }
        .sup-po-head {
            display: flex;
            flex: 1;
            flex-wrap: wrap;
            align-items: center;
            justify-content: space-between;
            gap: 6px;
            margin-right: 8px;
            font-size: 13px;
        }
        .sup-po-lines {
            margin: 0;
            padding: 0;
            list-style: none;
            font-size: 12.5px;
        }
        .sup-po-lines li {
            display: flex;
            justify-content: space-between;
            gap: 8px;
            padding: 3px 0;
        }
        .sup-org {
            margin-top: 12px;
            overflow-x: auto;
        }
        :host ::ng-deep .sup-org .p-organizationchart-node {
            background: var(--dash-soft);
            border-color: var(--dash-line-strong);
            border-radius: 14px;
            color: var(--dash-ink);
        }
        .sup-org-node {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 4px;
            min-width: 8rem;
            font-size: 12.5px;
        }
        .sup-org-node strong {
            font-size: 13px;
        }
        .sup-org-avatars {
            display: flex;
            gap: 2px;
            margin-top: 4px;
        }
        .sup-form {
            display: flex;
            flex-direction: column;
            gap: 14px;
            color: var(--p-text-color);
        }
        .sup-form label {
            display: block;
            margin-bottom: 6px;
            font-size: 13px;
            font-weight: 600;
        }
        .sup-form input {
            width: 100%;
        }
        .sup-hint {
            margin: 4px 0 0;
            color: var(--p-text-muted-color);
            font-size: 12px;
        }
        @media (max-width: 1200px) {
            .sup-grid {
                grid-template-columns: repeat(2, minmax(0, 1fr));
            }
        }
        @media (max-width: 720px) {
            .sup-grid {
                grid-template-columns: 1fr;
            }
        }
    `,
    template: `
        <div class="dash-page-head">
            <div>
                <h1>Suppliers</h1>
                <p>Six workshops make our products. Follow their orders, delays and terms.</p>
            </div>
            <p-button label="New purchase order" [icon]="plus" [rounded]="true" (onClick)="newOrder(null)" />
        </div>

        <section class="dash-grid">
            <article class="dash-card dash-span-2 sup-spend" aria-labelledby="sup-spend-title">
                <div class="dash-card-head">
                    <div>
                        <h2 class="dash-card-title" id="sup-spend-title">Spend per supplier</h2>
                        <p class="dash-card-subtitle">Purchases of the last 12 months, {{ euro(totalSpend()) }} in all</p>
                    </div>
                </div>
                <div class="sup-chart">
                    <p-chart type="bar" [data]="spendData()" [options]="spendOptions()" height="100%" ariaLabel="Bar chart of the spend per supplier over the last 12 months" />
                </div>
            </article>

            <article class="dash-card" aria-labelledby="sup-next-title">
                <h2 class="dash-card-title" id="sup-next-title">Next deliveries</h2>
                <p class="dash-card-subtitle">{{ openOrders().length }} open purchase orders</p>
                <ul class="sup-next">
                    @for (entry of openOrders().slice(0, 4); track entry.order.id) {
                        <li>
                            <span class="dash-strong">{{ entry.supplier.name }}</span>
                            <p-tag [value]="entry.order.status" [severity]="severity(entry.order.status)" [rounded]="true" />
                            <span class="dash-muted"
                                ><span class="sup-mono">{{ entry.order.id }}</span> · {{ euro(entry.order.total) }}</span
                            >
                            <span class="dash-muted" [class.dash-warn-text]="entry.order.status === 'Late'">{{ entry.order.status === 'Late' ? 'was due' : 'due' }} {{ entry.order.expected | date: 'MMM d' }}</span>
                        </li>
                    }
                </ul>
            </article>
        </section>

        <section aria-labelledby="sup-list-title">
            <h2 id="sup-list-title" class="dash-card-title" style="margin:4px 4px 12px">All suppliers</h2>
            <p-data-view [value]="suppliers()" layout="grid" class="sup-dataview">
                <ng-template #grid let-items>
                    <div class="sup-grid">
                        @for (s of items; track s.id) {
                            <article class="dash-card sup-card" [attr.aria-labelledby]="'sup-name-' + s.id">
                                <div class="sup-head">
                                    <p-avatar [label]="s.initials" shape="circle" size="large" [style]="{ background: 'var(--dash-data-3)', color: 'var(--dash-ink)' }" [ariaLabel]="s.name" />
                                    <div style="flex:1;min-width:0">
                                        <h3 [id]="'sup-name-' + s.id">{{ s.name }}</h3>
                                        <div class="dash-muted">{{ s.speciality }} · {{ s.city }}</div>
                                    </div>
                                </div>
                                <div style="display:flex;align-items:center;gap:8px">
                                    <span class="dash-muted" [id]="'sup-quality-' + s.id">Quality</span>
                                    <p-rating [ngModel]="s.quality" [readonly]="true" [attr.aria-labelledby]="'sup-quality-' + s.id" />
                                    <span class="dash-muted">{{ s.quality }}/5</span>
                                </div>
                                <div class="sup-figures">
                                    <p-progress-circle class="sup-circle" [value]="s.onTime" [strokeWidth]="8" unit="%" [color]="s.onTime < 85 ? 'var(--dash-warn)' : 'var(--dash-data)'" [ariaLabel]="'On-time deliveries of ' + s.name" />
                                    <div>
                                        <div class="dash-muted">Lead time</div>
                                        <div class="sup-figure-value">{{ s.leadTime }} days</div>
                                    </div>
                                    <div>
                                        <div class="dash-muted">Open orders</div>
                                        <div class="sup-figure-value">{{ openCount(s) }}</div>
                                    </div>
                                </div>
                                <div class="sup-contact">
                                    <span>
                                        <span class="dash-strong">{{ s.contact }}</span
                                        ><br />
                                        <a [href]="'tel:' + s.phone">{{ formatPhone(s.phone) }}</a>
                                    </span>
                                    <p-button [icon]="pencil" [text]="true" [rounded]="true" severity="secondary" [ariaLabel]="'Edit the contact of ' + s.name" (onClick)="editContact(s)" />
                                </div>
                                <p-fieldset legend="Terms" [toggleable]="true" [collapsed]="true">
                                    <dl class="sup-terms">
                                        <dt>Payment</dt>
                                        <dd>{{ s.terms.payment }}</dd>
                                        <dt>Minimum</dt>
                                        <dd>{{ euro(s.terms.minimum) }}</dd>
                                        <dt>Shipping</dt>
                                        <dd>{{ s.terms.shipping }}</dd>
                                        <dt>Returns</dt>
                                        <dd>{{ s.terms.returns }}</dd>
                                    </dl>
                                </p-fieldset>
                                <div>
                                    <div class="dash-muted" style="margin-bottom:4px">Purchase orders</div>
                                    <p-accordion [value]="null">
                                        @for (order of s.orders; track order.id) {
                                            <p-accordion-panel [value]="order.id">
                                                <p-accordion-header>
                                                    <span class="sup-po-head">
                                                        <span
                                                            ><span class="sup-mono">{{ order.id }}</span> · {{ order.date | date: 'MMM d' }}</span
                                                        >
                                                        <span style="display:inline-flex;gap:8px;align-items:center">
                                                            <span class="dash-strong">{{ euro(order.total) }}</span>
                                                            <p-tag [value]="order.status" [severity]="severity(order.status)" [rounded]="true" />
                                                        </span>
                                                    </span>
                                                </p-accordion-header>
                                                <p-accordion-content>
                                                    <ul class="sup-po-lines">
                                                        @for (line of order.lines; track line.productId) {
                                                            <li>
                                                                <span>{{ line.quantity }} × {{ line.name }}</span>
                                                                <span class="dash-muted">{{ euro(line.quantity * line.cost) }}</span>
                                                            </li>
                                                        }
                                                    </ul>
                                                    <p class="dash-muted" style="margin:6px 0 0">Expected {{ order.expected | date: 'MMM d' }}</p>
                                                </p-accordion-content>
                                            </p-accordion-panel>
                                        }
                                    </p-accordion>
                                </div>
                                <p-button label="Order from this supplier" severity="secondary" [outlined]="true" [rounded]="true" size="small" (onClick)="newOrder(s)" />
                            </article>
                        }
                    </div>
                </ng-template>
            </p-data-view>
        </section>

        <section class="dash-card" aria-labelledby="sup-chain-title">
            <h2 class="dash-card-title" id="sup-chain-title">Supply chain</h2>
            <p class="dash-card-subtitle">From the workshops to the customers. Collapse a step to simplify the view.</p>
            <div class="sup-org">
                <p-organization-chart [value]="chain" [collapsible]="true">
                    <ng-template let-node pTemplate="default">
                        <div class="sup-org-node">
                            <strong>{{ node.label }}</strong>
                            <span class="dash-muted">{{ node.data?.detail }}</span>
                            @if (node.data?.avatars) {
                                <span class="sup-org-avatars">
                                    @for (s of suppliers(); track s.id) {
                                        <p-avatar [label]="s.initials" shape="circle" [style]="{ background: 'var(--dash-data-3)', color: 'var(--dash-ink)', width: '1.75rem', height: '1.75rem', 'font-size': '10px' }" [ariaLabel]="s.name" />
                                    }
                                </span>
                            }
                        </div>
                    </ng-template>
                </p-organization-chart>
            </div>
        </section>

        <sup-purchase-order-dialog [suppliers]="suppliers()" [preset]="preset()" [(visible)]="orderVisible" (submitted)="placeOrder($event)" />

        <p-dialog [header]="'Contact of ' + (editing()?.name ?? '')" [(visible)]="contactVisible" [modal]="true" appendTo="body" [style]="{ width: 'min(28rem, 94vw)' }">
            <div class="sup-form">
                <div>
                    <label for="sup-contact-name">Name</label>
                    <input pInputText id="sup-contact-name" [(ngModel)]="form.contact" autocomplete="name" />
                </div>
                <div>
                    <label for="sup-contact-phone">Phone</label>
                    <p-phone-input [(ngModel)]="form.phone" inputId="sup-contact-phone" defaultCountry="FR" [preferredCountries]="['FR', 'BE', 'IT']" appendTo="body" />
                </div>
                <div>
                    <label for="sup-contact-email">Email</label>
                    <input pInputText id="sup-contact-email" type="email" [(ngModel)]="form.email" autocomplete="email" />
                </div>
                <div>
                    <label for="sup-contact-siret">SIRET</label>
                    <input pInputText pInputMask="999 999 999 99999" id="sup-contact-siret" [(ngModel)]="form.siret" placeholder="123 456 789 00012" aria-describedby="sup-siret-hint" />
                    <p class="sup-hint" id="sup-siret-hint">14 digits, on the supplier's invoices.</p>
                </div>
            </div>
            <ng-template #footer>
                <p-button label="Cancel" severity="secondary" [text]="true" (onClick)="contactVisible.set(false)" />
                <p-button label="Save" (onClick)="saveContact()" />
            </ng-template>
        </p-dialog>
    `
})
export class SuppliersPage {
    private readonly messages = inject(MessageService);
    private readonly configService = inject(AppConfigService);

    readonly euro = euro;
    readonly plus = plus;
    readonly pencil = pencil;

    readonly suppliers = signal<Supplier[]>(SUPPLIER_LIST.map((s) => ({ ...s, orders: [...s.orders] })));
    readonly orderVisible = signal(false);
    readonly preset = signal<Supplier | null>(null);
    readonly contactVisible = signal(false);
    readonly editing = signal<Supplier | null>(null);
    form: ContactForm = { contact: '', phone: '', email: '', siret: '' };

    readonly totalSpend = computed(() => this.suppliers().reduce((sum, s) => sum + s.spend, 0));

    readonly openOrders = computed(() =>
        this.suppliers()
            .flatMap((supplier) => supplier.orders.filter((order) => OPEN_STATUSES.includes(order.status)).map((order) => ({ supplier, order })))
            .sort((a, b) => (a.order.status === 'Late' ? -1 : b.order.status === 'Late' ? 1 : a.order.expected.localeCompare(b.order.expected)))
    );

    readonly spendData = computed(() => {
        const dark = this.configService.appState().darkTheme;
        const list = [...this.suppliers()].sort((a, b) => b.spend - a.spend);
        return {
            labels: list.map((s) => s.name),
            datasets: [{ label: 'Spend', data: list.map((s) => s.spend), backgroundColor: dark ? '#7aa2f4' : '#3b6fd8', borderRadius: 6, barThickness: 18 }]
        };
    });

    readonly spendOptions = computed(() => {
        const dark = this.configService.appState().darkTheme;
        const text = dark ? '#a9aec4' : '#636880';
        const grid = dark ? 'rgba(255,255,255,0.06)' : 'rgba(43,45,66,0.07)';
        return {
            indexAxis: 'y',
            maintainAspectRatio: false,
            plugins: { legend: { display: false }, tooltip: { callbacks: { label: (context: any) => euro(context.parsed.x) } } },
            scales: {
                x: { ticks: { color: text, callback: (value: number) => `€${value / 1000}k` }, grid: { color: grid }, border: { display: false } },
                y: { ticks: { color: text }, grid: { display: false }, border: { display: false } }
            }
        };
    });

    readonly chain: TreeNode[] = [
        {
            label: '6 suppliers',
            expanded: true,
            data: { detail: 'Workshops in France', avatars: true },
            children: [
                {
                    label: NODE_SUPPLY_CHAIN.warehouse.name,
                    expanded: true,
                    data: { detail: NODE_SUPPLY_CHAIN.warehouse.detail },
                    children: [
                        { label: NODE_SUPPLY_CHAIN.showroom.name, data: { detail: NODE_SUPPLY_CHAIN.showroom.detail } },
                        {
                            label: 'Carriers',
                            expanded: true,
                            data: { detail: 'Home deliveries' },
                            children: NODE_SUPPLY_CHAIN.carriers.map((carrier) => ({ label: carrier, data: { detail: carrier === 'DHL' ? 'Abroad' : 'France' } }))
                        }
                    ]
                }
            ]
        }
    ];

    severity(status: PurchaseStatus) {
        return PURCHASE_SEVERITY[status];
    }

    openCount(supplier: Supplier) {
        return supplier.orders.filter((order) => OPEN_STATUSES.includes(order.status)).length;
    }

    formatPhone(phone: string) {
        const digits = phone.replace('+33', '0');
        return digits.replace(/(\d{2})(?=\d)/g, '$1 ');
    }

    newOrder(supplier: Supplier | null) {
        this.preset.set(supplier);
        this.orderVisible.set(true);
    }

    placeOrder(draft: PurchaseDraft) {
        const order: PurchaseOrder = {
            id: `PO-${2401 + this.suppliers().reduce((sum, s) => sum + s.orders.filter((o) => o.date === this.today).length, 0)}`,
            date: this.today,
            expected: `${draft.delivery.getFullYear()}-${String(draft.delivery.getMonth() + 1).padStart(2, '0')}-${String(draft.delivery.getDate()).padStart(2, '0')}`,
            status: 'Sent',
            lines: draft.lines,
            total: draft.total
        };
        this.suppliers.update((list) => list.map((s) => (s.id === draft.supplier.id ? { ...s, orders: [order, ...s.orders] } : s)));
        const date = draft.delivery.toLocaleDateString('en-IE', { month: 'short', day: 'numeric' });
        this.messages.add({ severity: 'success', summary: `${order.id} sent`, detail: `${draft.supplier.name}: ${euro(draft.total)}, expected ${date}.`, life: 4000 });
    }

    editContact(supplier: Supplier) {
        this.editing.set(supplier);
        this.form = { contact: supplier.contact, phone: supplier.phone, email: supplier.email, siret: supplier.siret.replace(/^(\d{3})(\d{3})(\d{3})(\d{5})$/, '$1 $2 $3 $4') };
        this.contactVisible.set(true);
    }

    saveContact() {
        const supplier = this.editing();
        if (!supplier) return;
        const siret = this.form.siret.replace(/\D/g, '');
        if (siret.length !== 14) {
            this.messages.add({ severity: 'warn', summary: 'Check the SIRET', detail: 'A SIRET has 14 digits.', life: 3000 });
            return;
        }
        this.suppliers.update((list) => list.map((s) => (s.id === supplier.id ? { ...s, contact: this.form.contact, phone: this.form.phone || s.phone, email: this.form.email, siret } : s)));
        this.contactVisible.set(false);
        this.messages.add({ severity: 'success', summary: 'Contact saved', detail: `${supplier.name}: ${this.form.contact}.`, life: 3000 });
    }

    private readonly today = `${TODAY.getFullYear()}-${String(TODAY.getMonth() + 1).padStart(2, '0')}-${String(TODAY.getDate()).padStart(2, '0')}`;
}
