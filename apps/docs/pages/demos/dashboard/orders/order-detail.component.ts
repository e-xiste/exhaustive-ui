import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Avatar } from '@exhaustive-ui/core/avatar';
import { Button, ButtonDirective, ButtonIcon, ButtonLabel } from '@exhaustive-ui/core/button';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { Tag } from '@exhaustive-ui/core/tag';
import { Timeline } from '@exhaustive-ui/core/timeline';
import { check, envelope, print, replay, truck } from '@exhaustive-ui/icons/round';
import { DASHBOARD_BASE } from '../dashboard-shell.component';
import { Customer, euro, Order } from '../data/dashboard-data';
import { STATUS_SEVERITY } from '../overview/overview.page';
import { isLate, orderSteps, trackingNumber } from './orders.data';

/** Body of the order drawer: progress, lines, customer, carrier and actions. */
@Component({
    selector: 'dashboard-order-detail',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [DatePipe, RouterLink, Avatar, Button, ButtonDirective, ButtonIcon, ButtonLabel, SvgIcon, Tag, Timeline],
    styles: `
        :host {
            display: flex;
            flex-direction: column;
            gap: 18px;
        }
        :host ::ng-deep .p-timeline-event-opposite {
            flex: 0;
            padding: 0;
        }
        .od-head {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 8px;
        }
        .od-section h3 {
            margin: 0 0 10px;
            font-size: 13px;
            font-weight: 700;
        }
        .od-marker {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 22px;
            height: 22px;
            border-radius: 50%;
            border: 2px solid var(--p-content-border-color);
            background: var(--p-content-background);
            color: var(--p-primary-contrast-color);
        }
        .od-marker svg {
            width: 12px;
            height: 12px;
        }
        .od-marker.od-done {
            border-color: var(--p-primary-color);
            background: var(--p-primary-color);
        }
        .od-marker.od-refund {
            border-color: var(--p-red-500);
            background: var(--p-red-500);
            color: #fff;
        }
        .od-step-time {
            color: var(--p-text-muted-color);
            font-size: 12px;
        }
        .od-lines {
            list-style: none;
            margin: 0;
            padding: 0;
            border: 1px solid var(--p-content-border-color);
            border-radius: 12px;
        }
        .od-lines li {
            display: grid;
            grid-template-columns: 1fr auto;
            gap: 2px 12px;
            padding: 10px 12px;
        }
        .od-lines li + li {
            border-top: 1px solid var(--p-content-border-color);
        }
        .od-qty {
            color: var(--p-text-muted-color);
            font-size: 12px;
        }
        .od-total {
            display: flex;
            justify-content: space-between;
            padding: 10px 12px 0;
            font-weight: 700;
            font-size: 15px;
        }
        .od-card {
            display: flex;
            gap: 12px;
            padding: 12px;
            border: 1px solid var(--p-content-border-color);
            border-radius: 12px;
        }
        .od-card dl {
            display: grid;
            grid-template-columns: auto 1fr;
            gap: 4px 12px;
            margin: 8px 0 0;
            font-size: 12.5px;
        }
        .od-card dt {
            color: var(--p-text-muted-color);
        }
        .od-card dd {
            margin: 0;
            overflow-wrap: anywhere;
        }
        .od-name {
            font-weight: 700;
        }
        .od-mono {
            font-family: var(--font-mono, 'JetBrains Mono', monospace);
            font-size: 12px;
        }
        .od-actions {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
        }
        .od-sr {
            position: absolute;
            width: 1px;
            height: 1px;
            overflow: hidden;
            clip-path: inset(50%);
            white-space: nowrap;
        }
        .od-late {
            color: var(--p-amber-700);
            font-size: 12.5px;
            font-weight: 600;
        }
        :host-context(.p-dark) .od-late {
            color: var(--p-amber-300);
        }
    `,
    template: `
        <div class="od-head">
            <p-tag [value]="order().status" [severity]="severity()" [rounded]="true" />
            <span class="od-step-time">{{ order().date | date: 'EEE MMM d, HH:mm' }} · {{ order().channel }}</span>
        </div>
        @if (late()) {
            <p class="od-late" style="margin:0">Paid {{ order().date | date: 'MMM d' }} and still not shipped.</p>
        }

        <section class="od-section" aria-labelledby="od-progress">
            <h3 id="od-progress">Progress</h3>
            <p-timeline [value]="steps()" align="left" class="dash-timeline">
                <ng-template #marker let-step>
                    <span class="od-marker" [class.od-done]="step.done" [class.od-refund]="step.refund">
                        @if (step.done) {
                            <svg pIcon [icon]="step.refund ? replay : check" aria-hidden="true"></svg>
                        }
                    </span>
                </ng-template>
                <ng-template #content let-step>
                    <div [class.od-name]="step.done">
                        {{ step.label }}<span class="od-sr">{{ step.done ? ', done' : ', not yet' }}</span>
                    </div>
                    <div class="od-step-time">
                        @if (step.time) {
                            {{ step.time | date: 'MMM d, HH:mm' }}
                        } @else if (step.refund) {
                            Refund sent to the card
                        } @else {
                            Not yet
                        }
                    </div>
                </ng-template>
            </p-timeline>
        </section>

        <section class="od-section" aria-labelledby="od-items">
            <h3 id="od-items">Items</h3>
            <ul class="od-lines">
                @for (line of order().lines; track $index) {
                    <li>
                        <span>{{ line.name }}</span>
                        <span class="od-name">{{ euro(line.price * line.quantity, 2) }}</span>
                        <span class="od-qty">{{ line.quantity }} × {{ euro(line.price, 2) }}</span>
                    </li>
                }
            </ul>
            <div class="od-total">
                <span>Total</span>
                <span>{{ euro(order().total, 2) }}</span>
            </div>
        </section>

        <section class="od-section" aria-labelledby="od-customer">
            <h3 id="od-customer">Customer</h3>
            <div class="od-card">
                <p-avatar [label]="initials()" shape="circle" size="large" [ariaLabel]="order().customer" />
                <div style="min-width:0;flex:1">
                    <a class="od-name" [routerLink]="base + '/customers'" [queryParams]="{ customer: order().customerId }">{{ order().customer }}</a>
                    @if (customer(); as c) {
                        <dl>
                            <dt>Email</dt>
                            <dd>{{ c.email }}</dd>
                            <dt>Phone</dt>
                            <dd>{{ c.phone }}</dd>
                            <dt>City</dt>
                            <dd>{{ order().city }}</dd>
                            <dt>History</dt>
                            <dd>{{ c.orders }} orders · {{ euro(c.spent) }} · {{ c.tier }}</dd>
                        </dl>
                    }
                </div>
            </div>
        </section>

        <section class="od-section" aria-labelledby="od-carrier">
            <h3 id="od-carrier">Delivery</h3>
            <div class="od-card">
                <svg pIcon [icon]="truck" aria-hidden="true" style="width:1.25rem;height:1.25rem;flex:none;margin-top:2px"></svg>
                <div>
                    <div class="od-name">{{ order().carrier }}</div>
                    @if (tracking(); as number) {
                        <div class="od-mono">{{ number }}</div>
                    } @else {
                        <div class="od-step-time">The customer picks it up at the Paris showroom.</div>
                    }
                </div>
            </div>
        </section>

        <div class="od-actions">
            <p-button label="Print" severity="secondary" [outlined]="true" [rounded]="true" [icon]="print" (onClick)="printOrder.emit()" />
            <a pButton [outlined]="true" [rounded]="true" severity="secondary" [href]="mailto()">
                <svg pIcon pButtonIcon [icon]="envelope" aria-hidden="true"></svg>
                <span pButtonLabel>Contact customer</span>
            </a>
            <p-button label="Refund" severity="danger" [outlined]="true" [rounded]="true" [icon]="replay" [disabled]="order().status === 'Refunded' || order().status === 'Pending'" (onClick)="refund.emit($event)" />
        </div>
    `
})
export class OrderDetail {
    readonly order = input.required<Order>();
    readonly customer = input<Customer | undefined>();
    readonly refund = output<Event>();
    readonly printOrder = output<void>();

    readonly base = DASHBOARD_BASE;
    readonly euro = euro;
    readonly check = check;
    readonly replay = replay;
    readonly truck = truck;
    readonly print = print;
    readonly envelope = envelope;

    readonly steps = computed(() => orderSteps(this.order()));
    readonly severity = computed(() => STATUS_SEVERITY[this.order().status]);
    readonly late = computed(() => isLate(this.order()));
    readonly tracking = computed(() => trackingNumber(this.order()));
    readonly initials = computed(() =>
        this.order()
            .customer.split(' ')
            .map((part) => part[0])
            .join('')
    );
    readonly mailto = computed(() => {
        const email = this.customer()?.email ?? '';
        return `mailto:${email}?subject=${encodeURIComponent(`Your order ${this.order().id}`)}`;
    });
}
