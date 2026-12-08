import { ChangeDetectionStrategy, Component, computed, model, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AutoComplete, AutoCompleteCompleteEvent } from '@exhaustive-ui/core/autocomplete';
import { Avatar } from '@exhaustive-ui/core/avatar';
import { Button } from '@exhaustive-ui/core/button';
import { Dialog } from '@exhaustive-ui/core/dialog';
import { FloatLabel } from '@exhaustive-ui/core/floatlabel';
import { IftaLabel } from '@exhaustive-ui/core/iftalabel';
import { InputNumber } from '@exhaustive-ui/core/inputnumber';
import { InputText } from '@exhaustive-ui/core/inputtext';
import { Select } from '@exhaustive-ui/core/select';
import { SelectButton } from '@exhaustive-ui/core/selectbutton';
import { Textarea } from '@exhaustive-ui/core/textarea';
import { plus, times } from '@exhaustive-ui/icons/round';
import { Channel, Customer, CUSTOMERS, euro, Order, Product, PRODUCTS, TODAY } from '../data/dashboard-data';
import { ORDER_CHANNELS } from './orders.data';

interface DraftLine {
    product: Product | null;
    quantity: number;
}

const POSTCODES: Record<string, string> = {
    Paris: '75011',
    Lyon: '69002',
    Bordeaux: '33000',
    Marseille: '13006',
    Nantes: '44000',
    Lille: '59800',
    Toulouse: '31000',
    Strasbourg: '67000',
    Annecy: '74000',
    Rennes: '35000'
};

/** "New order" dialog: customer, products and quantities, channel, shipping address and a note. */
@Component({
    selector: 'dashboard-new-order-dialog',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormsModule, AutoComplete, Avatar, Button, Dialog, FloatLabel, IftaLabel, InputNumber, InputText, Select, SelectButton, Textarea],
    styles: `
        .no-form {
            display: flex;
            flex-direction: column;
            gap: 18px;
        }
        .no-field {
            display: flex;
            flex-direction: column;
            gap: 6px;
        }
        .no-label {
            font-size: 13px;
            font-weight: 600;
        }
        .no-option {
            display: flex;
            align-items: center;
            gap: 8px;
        }
        .no-option small {
            color: var(--p-text-muted-color);
        }
        .no-lines {
            display: flex;
            flex-direction: column;
            gap: 8px;
        }
        .no-line {
            display: grid;
            grid-template-columns: minmax(0, 1fr) 8.5rem auto;
            gap: 8px;
            align-items: center;
        }
        .no-address {
            display: grid;
            grid-template-columns: 8rem minmax(0, 1fr);
            gap: 8px;
        }
        .no-address .no-street {
            grid-column: 1 / -1;
        }
        .no-footer {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 8px;
            width: 100%;
        }
        .no-total {
            margin-right: auto;
            font-weight: 700;
        }
        .no-hint {
            color: var(--p-text-muted-color);
            font-size: 12px;
            font-weight: 400;
            margin-left: 6px;
        }
        @media (max-width: 520px) {
            .no-line {
                grid-template-columns: minmax(0, 1fr) auto;
            }
            .no-line p-select {
                grid-column: 1 / -1;
            }
            .no-address {
                grid-template-columns: minmax(0, 1fr);
            }
        }
    `,
    template: `
        <p-dialog header="New order" [(visible)]="visible" [modal]="true" [style]="{ width: '40rem' }" [breakpoints]="{ '700px': '95vw' }" [draggable]="false" (onHide)="reset()">
            <form class="no-form" id="no-form" (ngSubmit)="create()">
                <div class="no-field">
                    <label class="no-label" for="no-customer">Customer</label>
                    <p-auto-complete
                        inputId="no-customer"
                        name="customer"
                        [ngModel]="customer()"
                        (ngModelChange)="setCustomer($event)"
                        [suggestions]="suggestions()"
                        (completeMethod)="search($event)"
                        optionLabel="name"
                        [forceSelection]="true"
                        [dropdown]="true"
                        dropdownAriaLabel="Show all customers"
                        placeholder="Type a name or a city"
                        [fluid]="true"
                        appendTo="body"
                    >
                        <ng-template #item let-option>
                            <div class="no-option">
                                <p-avatar [label]="option.initials" shape="circle" aria-hidden="true" />
                                <span>{{ option.name }}</span>
                                <small>{{ option.city }} · {{ option.orders }} orders</small>
                            </div>
                        </ng-template>
                    </p-auto-complete>
                </div>

                <fieldset class="no-field" style="border:0;margin:0;padding:0">
                    <legend class="no-label" style="margin-bottom:6px">Products</legend>
                    <div class="no-lines">
                        @for (line of lines(); track $index) {
                            <div class="no-line">
                                <p-select
                                    [inputId]="'no-product-' + $index"
                                    [name]="'product-' + $index"
                                    [options]="products"
                                    optionLabel="name"
                                    [ngModel]="line.product"
                                    (ngModelChange)="setLine($index, { product: $event })"
                                    placeholder="Choose a product"
                                    [ariaLabel]="'Product ' + ($index + 1)"
                                    [filter]="true"
                                    filterBy="name,sku"
                                    appendTo="body"
                                    [fluid]="true"
                                >
                                    <ng-template #item let-option>
                                        <div class="no-option">
                                            <span>{{ option.name }}</span>
                                            <small>{{ euro(option.price) }} · {{ option.stock ? option.stock + ' in stock' : 'Out of stock' }}</small>
                                        </div>
                                    </ng-template>
                                </p-select>
                                <p-input-number
                                    [inputId]="'no-qty-' + $index"
                                    [name]="'qty-' + $index"
                                    [ngModel]="line.quantity"
                                    (ngModelChange)="setLine($index, { quantity: $event ?? 1 })"
                                    [showButtons]="true"
                                    buttonLayout="horizontal"
                                    [min]="1"
                                    [max]="20"
                                    [ariaLabel]="'Quantity of product ' + ($index + 1)"
                                    [inputStyle]="{ width: '3rem', textAlign: 'center' }"
                                />
                                <p-button [icon]="times" [text]="true" [rounded]="true" severity="secondary" [ariaLabel]="'Remove product ' + ($index + 1)" [disabled]="lines().length === 1" (onClick)="removeLine($index)" />
                            </div>
                        }
                    </div>
                    <div>
                        <p-button label="Add a product" [icon]="plus" [text]="true" size="small" (onClick)="addLine()" />
                    </div>
                </fieldset>

                <div class="no-field">
                    <span class="no-label" id="no-channel-label">Channel</span>
                    <p-select-button name="channel" [options]="channels" [ngModel]="channel()" (ngModelChange)="channel.set($event)" [allowEmpty]="false" ariaLabelledBy="no-channel-label" />
                </div>

                <fieldset class="no-field" style="border:0;margin:0;padding:0">
                    <legend class="no-label" style="margin-bottom:6px">
                        Shipping address
                        @if (channel() === 'Paris showroom') {
                            <span class="no-hint">Not needed for a showroom pickup</span>
                        }
                    </legend>
                    <div class="no-address">
                        <p-ifta-label class="no-street">
                            <input pInputText id="no-street" name="street" [ngModel]="street()" (ngModelChange)="street.set($event)" autocomplete="street-address" [disabled]="channel() === 'Paris showroom'" [fluid]="true" />
                            <label for="no-street">Street</label>
                        </p-ifta-label>
                        <p-ifta-label>
                            <input pInputText id="no-postcode" name="postcode" [ngModel]="postcode()" (ngModelChange)="postcode.set($event)" autocomplete="postal-code" inputmode="numeric" [disabled]="channel() === 'Paris showroom'" [fluid]="true" />
                            <label for="no-postcode">Postal code</label>
                        </p-ifta-label>
                        <p-ifta-label>
                            <input pInputText id="no-city" name="city" [ngModel]="city()" (ngModelChange)="city.set($event)" autocomplete="address-level2" [disabled]="channel() === 'Paris showroom'" [fluid]="true" />
                            <label for="no-city">City</label>
                        </p-ifta-label>
                    </div>
                </fieldset>

                <p-float-label variant="on">
                    <textarea pTextarea id="no-note" name="note" rows="3" [ngModel]="note()" (ngModelChange)="note.set($event)" [autoResize]="true" [fluid]="true"></textarea>
                    <label for="no-note">Note for the team (gift wrap, delivery slot…)</label>
                </p-float-label>
            </form>

            <ng-template #footer>
                <div class="no-footer">
                    <span class="no-total">Total {{ euro(total(), 2) }}</span>
                    <p-button label="Cancel" severity="secondary" [text]="true" (onClick)="visible.set(false)" />
                    <p-button label="Create order" [disabled]="!valid()" (onClick)="create()" />
                </div>
            </ng-template>
        </p-dialog>
    `
})
export class NewOrderDialog {
    readonly visible = model(false);
    readonly created = output<Order>();

    readonly euro = euro;
    readonly plus = plus;
    readonly times = times;
    readonly products = PRODUCTS;
    readonly channels = ORDER_CHANNELS;

    readonly customer = signal<Customer | null>(null);
    readonly suggestions = signal<Customer[]>([]);
    readonly lines = signal<DraftLine[]>([{ product: null, quantity: 1 }]);
    readonly channel = signal<Channel>('Web shop');
    readonly street = signal('');
    readonly postcode = signal('');
    readonly city = signal('');
    readonly note = signal('');

    readonly total = computed(() => this.lines().reduce((sum, line) => sum + (line.product ? line.product.price * line.quantity : 0), 0));
    readonly valid = computed(() => {
        const hasProducts = this.lines().some((line) => line.product && line.quantity > 0);
        const hasAddress = this.channel() === 'Paris showroom' || (this.street().trim() !== '' && this.city().trim() !== '');
        return !!this.customer() && hasProducts && hasAddress;
    });

    private nextNumber = 10433;

    search(event: AutoCompleteCompleteEvent) {
        const query = event.query.trim().toLowerCase();
        this.suggestions.set(CUSTOMERS.filter((customer) => !query || customer.name.toLowerCase().includes(query) || customer.city.toLowerCase().includes(query)).slice(0, 8));
    }

    setCustomer(value: Customer | string | null) {
        const customer = value && typeof value === 'object' ? value : null;
        this.customer.set(customer);
        if (customer) {
            this.city.set(customer.city);
            this.postcode.set(POSTCODES[customer.city] ?? '');
        }
    }

    setLine(index: number, change: Partial<DraftLine>) {
        this.lines.update((lines) => lines.map((line, i) => (i === index ? { ...line, ...change } : line)));
    }

    addLine() {
        this.lines.update((lines) => [...lines, { product: null, quantity: 1 }]);
    }

    removeLine(index: number) {
        this.lines.update((lines) => lines.filter((_, i) => i !== index));
    }

    create() {
        const customer = this.customer();
        if (!this.valid() || !customer) return;
        const lines = this.lines()
            .filter((line): line is { product: Product; quantity: number } => !!line.product && line.quantity > 0)
            .map((line) => ({ productId: line.product.id, name: line.product.name, quantity: line.quantity, price: line.product.price }));
        const now = new Date(TODAY);
        now.setHours(new Date().getHours(), new Date().getMinutes());
        const pickup = this.channel() === 'Paris showroom';
        this.created.emit({
            id: `MS-${this.nextNumber++}`,
            date: now.toISOString(),
            customerId: customer.id,
            customer: customer.name,
            city: pickup ? 'Paris' : this.city().trim(),
            channel: this.channel(),
            status: 'Paid',
            lines,
            total: Math.round(lines.reduce((sum, line) => sum + line.quantity * line.price, 0) * 100) / 100,
            carrier: pickup ? 'Showroom pickup' : 'Colissimo'
        });
        this.visible.set(false);
    }

    reset() {
        this.customer.set(null);
        this.lines.set([{ product: null, quantity: 1 }]);
        this.channel.set('Web shop');
        this.street.set('');
        this.postcode.set('');
        this.city.set('');
        this.note.set('');
    }
}
