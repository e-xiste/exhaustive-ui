import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, model, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Button } from '@exhaustive-ui/core/button';
import { DatePicker } from '@exhaustive-ui/core/datepicker';
import { Dialog } from '@exhaustive-ui/core/dialog';
import { InputNumber } from '@exhaustive-ui/core/inputnumber';
import { Select } from '@exhaustive-ui/core/select';
import { StepperModule } from '@exhaustive-ui/core/stepper';
import { euro, PRODUCTS, TODAY } from '../data/dashboard-data';
import { PurchaseLine, Supplier } from './suppliers.data';

export interface PurchaseDraft {
    supplier: Supplier;
    lines: PurchaseLine[];
    delivery: Date;
    total: number;
}

/** "New purchase order" dialog: supplier, quantities, delivery date, review. */
@Component({
    selector: 'sup-purchase-order-dialog',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [DatePipe, FormsModule, Button, DatePicker, Dialog, InputNumber, Select, StepperModule],
    styles: `
        /* The dialog lives in the body, outside .dash: map the dashboard variables to the theme tokens. */
        .sup-ov {
            --dash-muted: var(--p-text-muted-color);
            --dash-line-strong: var(--p-content-border-color);
            color: var(--p-text-color);
            font-size: 14px;
        }
        .sup-ov label {
            display: block;
            margin-bottom: 6px;
            font-weight: 600;
            font-size: 13px;
        }
        .sup-ov p {
            margin: 0 0 12px;
        }
        .sup-panel {
            display: flex;
            flex-direction: column;
            gap: 14px;
            min-height: 14rem;
        }
        .sup-lines {
            display: flex;
            flex-direction: column;
            gap: 10px;
            margin: 0;
            padding: 0;
            list-style: none;
        }
        .sup-lines li {
            display: grid;
            grid-template-columns: 1fr auto;
            align-items: center;
            gap: 12px;
        }
        .sup-lines label {
            margin: 0;
        }
        .sup-nav {
            display: flex;
            justify-content: space-between;
            gap: 8px;
            margin-top: auto;
            padding-top: 16px;
        }
        .sup-review {
            display: grid;
            grid-template-columns: auto 1fr;
            gap: 8px 16px;
            margin: 0;
        }
        .sup-review dt {
            color: var(--p-text-muted-color);
        }
        .sup-review dd {
            margin: 0;
            font-weight: 600;
        }
        .sup-total {
            font-size: 18px;
            font-weight: 800;
        }
        @media (max-width: 560px) {
            :host ::ng-deep .p-step-title {
                display: none;
            }
        }
    `,
    template: `
        <p-dialog header="New purchase order" [(visible)]="visible" [modal]="true" appendTo="body" [style]="{ width: 'min(40rem, 96vw)' }" (onShow)="reset()">
            <div class="sup-ov">
                <p-stepper [(value)]="step" [linear]="true">
                    <p-step-list>
                        <p-step [value]="1">Supplier</p-step>
                        <p-step [value]="2">Products</p-step>
                        <p-step [value]="3">Delivery</p-step>
                        <p-step [value]="4">Review</p-step>
                    </p-step-list>
                    <p-step-panels>
                        <p-step-panel [value]="1">
                            <ng-template #content let-activateCallback="activateCallback">
                                <div class="sup-panel">
                                    <div>
                                        <label for="sup-po-supplier">Supplier</label>
                                        <p-select inputId="sup-po-supplier" [options]="suppliers()" [ngModel]="supplier()" (ngModelChange)="pickSupplier($event)" optionLabel="name" placeholder="Choose a supplier" appendTo="body" [fluid]="true" />
                                    </div>
                                    @if (supplier(); as s) {
                                        <p class="dash-muted">{{ s.speciality }}, {{ s.city }}. Delivers in {{ s.leadTime }} days, minimum order {{ euro(s.terms.minimum) }}.</p>
                                    }
                                    <div class="sup-nav">
                                        <span></span>
                                        <p-button label="Next" [disabled]="!supplier()" (onClick)="activateCallback(2)" />
                                    </div>
                                </div>
                            </ng-template>
                        </p-step-panel>
                        <p-step-panel [value]="2">
                            <ng-template #content let-activateCallback="activateCallback">
                                <div class="sup-panel">
                                    <p class="dash-muted">Quantities to order, at the purchase cost.</p>
                                    <ul class="sup-lines">
                                        @for (line of lines(); track line.productId) {
                                            <li>
                                                <label [for]="'sup-qty-' + line.productId"
                                                    >{{ line.name }} <span class="dash-muted">· {{ euro(line.cost) }} each</span></label
                                                >
                                                <p-input-number
                                                    [(ngModel)]="line.quantity"
                                                    (ngModelChange)="linesVersion.set(linesVersion() + 1)"
                                                    [inputId]="'sup-qty-' + line.productId"
                                                    [min]="0"
                                                    [max]="500"
                                                    [step]="10"
                                                    [showButtons]="true"
                                                    buttonLayout="horizontal"
                                                    size="small"
                                                    [inputStyle]="{ width: '4.5rem', 'text-align': 'center' }"
                                                />
                                            </li>
                                        }
                                    </ul>
                                    <div class="dash-muted">Total {{ euro(total()) }}</div>
                                    <div class="sup-nav">
                                        <p-button label="Back" severity="secondary" [outlined]="true" (onClick)="activateCallback(1)" />
                                        <p-button label="Next" [disabled]="!total()" (onClick)="activateCallback(3)" />
                                    </div>
                                </div>
                            </ng-template>
                        </p-step-panel>
                        <p-step-panel [value]="3">
                            <ng-template #content let-activateCallback="activateCallback">
                                <div class="sup-panel">
                                    <div>
                                        <label for="sup-po-date">Delivery date</label>
                                        <p-date-picker [(ngModel)]="delivery" inputId="sup-po-date" [minDate]="minDate()" [showIcon]="true" iconAriaLabel="Open the calendar" dateFormat="d M yy" appendTo="body" [fluid]="true" />
                                    </div>
                                    <p class="dash-muted">The earliest date is {{ minDate() | date: 'MMM d' }}, after the {{ supplier()?.leadTime }} days of lead time.</p>
                                    <div class="sup-nav">
                                        <p-button label="Back" severity="secondary" [outlined]="true" (onClick)="activateCallback(2)" />
                                        <p-button label="Next" [disabled]="!delivery()" (onClick)="activateCallback(4)" />
                                    </div>
                                </div>
                            </ng-template>
                        </p-step-panel>
                        <p-step-panel [value]="4">
                            <ng-template #content let-activateCallback="activateCallback">
                                <div class="sup-panel">
                                    <dl class="sup-review">
                                        <dt>Supplier</dt>
                                        <dd>{{ supplier()?.name }}</dd>
                                        <dt>Products</dt>
                                        <dd>
                                            @for (line of chosenLines(); track line.productId) {
                                                <div>{{ line.quantity }} × {{ line.name }}</div>
                                            }
                                        </dd>
                                        <dt>Delivery</dt>
                                        <dd>{{ delivery() | date: 'EEEE, MMMM d' }}</dd>
                                        <dt>Total</dt>
                                        <dd class="sup-total">{{ euro(total()) }}</dd>
                                    </dl>
                                    @if (supplier() && total() < supplier()!.terms.minimum) {
                                        <p class="dash-muted">Under the minimum order of {{ euro(supplier()!.terms.minimum) }}: the supplier may add a fee.</p>
                                    }
                                    <div class="sup-nav">
                                        <p-button label="Back" severity="secondary" [outlined]="true" (onClick)="activateCallback(3)" />
                                        <p-button label="Send the order" (onClick)="submit()" />
                                    </div>
                                </div>
                            </ng-template>
                        </p-step-panel>
                    </p-step-panels>
                </p-stepper>
            </div>
        </p-dialog>
    `
})
export class PurchaseOrderDialog {
    readonly suppliers = input<Supplier[]>([]);
    /** Supplier chosen when the dialog opens, if any. */
    readonly preset = input<Supplier | null>(null);
    readonly visible = model(false);
    readonly submitted = output<PurchaseDraft>();

    readonly euro = euro;
    readonly step = signal<number | undefined>(1);
    readonly supplier = signal<Supplier | null>(null);
    readonly lines = signal<PurchaseLine[]>([]);
    readonly linesVersion = signal(0);
    readonly delivery = signal<Date | null>(null);

    readonly minDate = computed(() => {
        const date = new Date(TODAY);
        date.setDate(date.getDate() + (this.supplier()?.leadTime ?? 0));
        return date;
    });
    readonly chosenLines = computed(() => {
        this.linesVersion();
        return this.lines().filter((line) => line.quantity > 0);
    });
    readonly total = computed(() => this.chosenLines().reduce((sum, line) => sum + line.quantity * line.cost, 0));

    reset() {
        this.step.set(1);
        this.pickSupplier(this.preset());
    }

    pickSupplier(supplier: Supplier | null) {
        this.supplier.set(supplier);
        this.lines.set(
            supplier
                ? PRODUCTS.filter((product) => product.supplier === supplier.name).map((product) => ({ productId: product.id, name: product.name, quantity: product.stock < product.threshold ? 40 : 0, cost: Math.round(product.price * 0.42) }))
                : []
        );
        this.delivery.set(supplier ? this.minDate() : null);
    }

    submit() {
        const supplier = this.supplier();
        const delivery = this.delivery();
        if (!supplier || !delivery) return;
        this.submitted.emit({ supplier, lines: this.chosenLines(), delivery, total: this.total() });
        this.visible.set(false);
    }
}
