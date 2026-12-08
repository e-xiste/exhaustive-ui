import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MessageService } from '@exhaustive-ui/core/api';
import { Avatar } from '@exhaustive-ui/core/avatar';
import { Button } from '@exhaustive-ui/core/button';
import { Chip } from '@exhaustive-ui/core/chip';
import { CopyButton } from '@exhaustive-ui/core/copybutton';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { Inplace } from '@exhaustive-ui/core/inplace';
import { UIMap, MapMarker } from '@exhaustive-ui/core/map';
import { PhoneInput } from '@exhaustive-ui/core/phoneinput';
import { Rating } from '@exhaustive-ui/core/rating';
import { ScrollPanel } from '@exhaustive-ui/core/scrollpanel';
import { Tab, TabList, TabPanel, TabPanels, Tabs } from '@exhaustive-ui/core/tabs';
import { TableModule } from '@exhaustive-ui/core/table';
import { Tag } from '@exhaustive-ui/core/tag';
import { Textarea } from '@exhaustive-ui/core/textarea';
import { Timeline } from '@exhaustive-ui/core/timeline';
import { Tooltip } from '@exhaustive-ui/core/tooltip';
import { crown, envelope, mapMarker, pencil, phone } from '@exhaustive-ui/icons/round';
import { DASHBOARD_BASE } from '../dashboard-shell.component';
import { CITIES, Customer, CURRENT_USER, euro, ORDERS, OrderStatus } from '../data/dashboard-data';
import { CustomerNote, PROFILES } from './customers.data';

const STATUS_SEVERITY: Record<OrderStatus, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast'> = {
    Paid: 'info',
    Packed: 'secondary',
    Shipped: 'contrast',
    Delivered: 'success',
    Pending: 'warn',
    Refunded: 'danger'
};

export const TIER_SEVERITY: Record<Customer['tier'], 'info' | 'secondary' | 'contrast'> = {
    New: 'secondary',
    Regular: 'info',
    VIP: 'contrast'
};

@Component({
    selector: 'dashboard-customer-profile',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [DatePipe, FormsModule, RouterLink, Avatar, Button, Chip, CopyButton, SvgIcon, Inplace, UIMap, PhoneInput, Rating, ScrollPanel, Tabs, TabList, Tab, TabPanels, TabPanel, TableModule, Tag, Textarea, Timeline, Tooltip],
    styles: `
        :host {
            display: block;
        }
        .cp-head {
            display: flex;
            align-items: center;
            gap: 12px;
        }
        .cp-head h2 {
            display: flex;
            align-items: center;
            gap: 6px;
            margin: 0;
            font-size: 17px;
            font-weight: 800;
        }
        .cp-crown {
            display: inline-flex;
            width: 1rem;
            height: 1rem;
            color: var(--dash-primary);
            border-radius: 4px;
        }
        .cp-crown svg {
            width: 100%;
            height: 100%;
        }
        .cp-crown:focus-visible {
            outline: 2px solid var(--dash-primary);
            outline-offset: 2px;
        }
        .cp-head p {
            margin: 2px 0 0;
            color: var(--dash-muted);
            font-size: 12px;
        }
        .cp-avatar.p-avatar {
            flex: none;
            background: var(--dash-ink);
            color: var(--p-content-background, #fff);
            font-weight: 700;
        }
        .cp-contact {
            display: flex;
            flex-direction: column;
            gap: 10px;
            margin-top: 14px;
        }
        .cp-row {
            display: flex;
            align-items: center;
            gap: 8px;
            min-width: 0;
        }
        .cp-row > svg {
            flex: none;
            width: 1rem;
            height: 1rem;
            color: var(--dash-muted);
        }
        .cp-email {
            flex: 1 1 auto;
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            font-weight: 600;
        }
        .cp-phone {
            flex: 1 1 auto;
            min-width: 0;
        }
        .cp-map {
            margin-top: 4px;
            border-radius: 14px;
            overflow: hidden;
        }
        .cp-chips {
            display: flex;
            flex-wrap: wrap;
            gap: 6px;
            margin-top: 12px;
        }
        .cp-stats {
            margin-top: 14px;
        }
        .cp-tabs {
            margin-top: 14px;
        }
        .cp-tabs .p-tab-panels {
            background: transparent;
            padding: 12px 0 0;
        }
        .cp-tabs .p-tab-list-tab-list,
        .cp-tabs .p-tab {
            background: transparent;
        }
        .cp-mono {
            font-family: var(--font-mono, 'JetBrains Mono', monospace);
            font-size: 12px;
        }
        .cp-empty {
            margin: 8px 0;
            color: var(--dash-muted);
        }
        .cp-pinned {
            padding: 10px 12px;
            border: 1px solid var(--dash-line-strong);
            border-radius: 12px;
        }
        .cp-pinned-text {
            display: flex;
            align-items: flex-start;
            justify-content: space-between;
            gap: 8px;
            line-height: 1.5;
        }
        .cp-pinned-text svg {
            flex: none;
            width: 0.9rem;
            height: 0.9rem;
            margin-top: 3px;
            color: var(--dash-muted);
        }
        .cp-note-edit {
            display: flex;
            flex-direction: column;
            gap: 8px;
        }
        .cp-note-edit textarea {
            width: 100%;
            box-sizing: border-box;
        }
        .cp-note-actions {
            display: flex;
            gap: 6px;
        }
        .cp-label {
            display: block;
            margin: 14px 0 6px;
            font-size: 12px;
            font-weight: 700;
        }
        .cp-notes {
            list-style: none;
            margin: 0;
            padding: 0 10px 0 0;
            display: flex;
            flex-direction: column;
            gap: 12px;
        }
        .cp-notes p {
            margin: 4px 0 0;
            line-height: 1.5;
        }
        .cp-add {
            display: flex;
            flex-direction: column;
            gap: 8px;
            margin-top: 12px;
        }
        .cp-add textarea {
            width: 100%;
            box-sizing: border-box;
        }
        .cp-reviews {
            list-style: none;
            margin: 0;
            padding: 0;
            display: flex;
            flex-direction: column;
            gap: 14px;
        }
        .cp-review-head {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            justify-content: space-between;
            gap: 6px;
        }
        .cp-reviews p {
            margin: 6px 0 0;
            line-height: 1.5;
        }
        .cp-time {
            color: var(--dash-muted);
            font-size: 12px;
        }
        .cp-visually-hidden {
            position: absolute;
            width: 1px;
            height: 1px;
            overflow: hidden;
            clip: rect(0 0 0 0);
            white-space: nowrap;
        }
    `,
    template: `
        @let c = customer();
        <div class="cp-head">
            <p-avatar [label]="c.initials" shape="circle" size="large" class="cp-avatar" aria-hidden="true" />
            <div>
                <h2 id="cp-title">
                    {{ c.name }}
                    @if (c.tier === 'VIP') {
                        <span class="cp-crown" tabindex="0" role="img" aria-label="VIP" pTooltip="VIP: more than 9 orders" tooltipPosition="top"><svg pIcon [icon]="crown" aria-hidden="true"></svg></span>
                    }
                </h2>
                <p>Customer since {{ c.since | date: 'MMMM y' }} · {{ c.city }}</p>
            </div>
            <p-tag [value]="c.tier" [severity]="tierSeverity[c.tier]" [rounded]="true" style="margin-left:auto" />
        </div>

        <div class="dash-stats cp-stats">
            <div>
                <div class="dash-muted">Orders</div>
                <div class="dash-stat-value">{{ c.orders }}</div>
            </div>
            <div>
                <div class="dash-muted">Spent</div>
                <div class="dash-stat-value">{{ euro(c.spent) }}</div>
            </div>
            <div>
                <div class="dash-muted">Basket</div>
                <div class="dash-stat-value">{{ euro(c.spent / c.orders) }}</div>
            </div>
        </div>

        <div class="cp-contact">
            <div class="cp-row">
                <svg pIcon [icon]="envelope" aria-hidden="true"></svg>
                <a class="cp-email" [href]="'mailto:' + c.email">{{ c.email }}</a>
                <p-copy-button [value]="c.email" [iconOnly]="true" variant="text" size="small" [rounded]="true" [tooltip]="true" ariaLabel="Copy the email address" />
            </div>
            <div class="cp-row">
                <svg pIcon [icon]="phone" aria-hidden="true"></svg>
                <p-phone-input class="cp-phone" [ngModel]="phoneValue()" defaultCountry="FR" [readonly]="true" [filter]="false" ariaLabel="Phone number" size="small" />
            </div>
            <div class="cp-row">
                <svg pIcon [icon]="mapMarker" aria-hidden="true"></svg>
                <span>{{ c.city }}, {{ c.country }}</span>
            </div>
            <div class="cp-map">
                <p-map [center]="center()" [zoom]="11" [markers]="markers()" height="9.5rem" list="none" [ariaLabel]="'Map of ' + c.city" />
            </div>
        </div>

        <div class="cp-chips" role="list" aria-label="Interests">
            @for (interest of profile().interests; track interest) {
                <p-chip [label]="interest" role="listitem" />
            }
        </div>

        <p-tabs [(value)]="tab" class="cp-tabs" [scrollable]="true">
            <p-tab-list>
                <p-tab value="orders">Orders</p-tab>
                <p-tab value="notes">Notes</p-tab>
                <p-tab value="reviews">Reviews</p-tab>
                <p-tab value="activity">Activity</p-tab>
            </p-tab-list>
            <p-tab-panels>
                <p-tab-panel value="orders">
                    @if (orders().length) {
                        <p-table [value]="orders()" size="small" [tableStyle]="{ 'min-width': '22rem' }">
                            <ng-template #header>
                                <tr>
                                    <th scope="col">Order</th>
                                    <th scope="col">Date</th>
                                    <th scope="col" style="text-align:right">Total</th>
                                    <th scope="col">Status</th>
                                </tr>
                            </ng-template>
                            <ng-template #body let-order>
                                <tr>
                                    <td>
                                        <a class="cp-mono" [routerLink]="base + '/orders'" [queryParams]="{ order: order.id }">{{ order.id }}</a>
                                    </td>
                                    <td>{{ order.date | date: 'MMM d' }}</td>
                                    <td style="text-align:right;font-weight:700">{{ euro(order.total, 2) }}</td>
                                    <td><p-tag [value]="order.status" [severity]="statusSeverity[order.status]" [rounded]="true" /></td>
                                </tr>
                            </ng-template>
                        </p-table>
                    } @else {
                        <p class="cp-empty">No order in the last 30 days.</p>
                    }
                </p-tab-panel>

                <p-tab-panel value="notes">
                    <div class="cp-pinned">
                        <div class="dash-muted" style="margin-bottom:4px">Pinned note for the team</div>
                        <p-inplace [(active)]="editing" (onActivate)="draft.set(pinned())">
                            <ng-template #display>
                                <span class="cp-pinned-text">
                                    <span>{{ pinned() }}</span>
                                    <svg pIcon [icon]="pencil" aria-hidden="true"></svg>
                                </span>
                            </ng-template>
                            <ng-template #content>
                                <div class="cp-note-edit">
                                    <label for="cp-pinned-input" class="cp-visually-hidden">Pinned note</label>
                                    <textarea id="cp-pinned-input" pTextarea rows="3" [ngModel]="draft()" (ngModelChange)="draft.set($event)"></textarea>
                                    <div class="cp-note-actions">
                                        <p-button label="Save" size="small" [rounded]="true" (onClick)="savePinned()" />
                                        <p-button label="Cancel" size="small" [rounded]="true" severity="secondary" [outlined]="true" (onClick)="editing.set(false)" />
                                    </div>
                                </div>
                            </ng-template>
                        </p-inplace>
                    </div>

                    <span class="cp-label" id="cp-history">History</span>
                    <p-scroll-panel style="display:block;width:100%;height:11rem" aria-labelledby="cp-history">
                        <ul class="cp-notes">
                            @for (note of notes(); track $index) {
                                <li>
                                    <div class="cp-time">{{ note.author }} · {{ note.date | date: 'MMM d, y' }}</div>
                                    <p>{{ note.text }}</p>
                                </li>
                            }
                        </ul>
                    </p-scroll-panel>

                    <div class="cp-add">
                        <label for="cp-new-note" class="dash-strong" style="font-size:12px">Add a note</label>
                        <textarea id="cp-new-note" pTextarea rows="2" [autoResize]="true" placeholder="What did the customer ask?" [ngModel]="newNote()" (ngModelChange)="newNote.set($event)"></textarea>
                        <div>
                            <p-button label="Add note" size="small" [rounded]="true" [disabled]="!newNote().trim()" (onClick)="addNote()" />
                        </div>
                    </div>
                </p-tab-panel>

                <p-tab-panel value="reviews">
                    <ul class="cp-reviews">
                        @for (review of profile().reviews; track $index) {
                            <li>
                                <div class="cp-review-head">
                                    <span class="dash-strong">{{ review.product }}</span>
                                    <p-rating [ngModel]="review.rating" [readonly]="true" /><span class="cp-visually-hidden">{{ review.rating }} stars out of 5</span>
                                </div>
                                <div class="cp-time">{{ review.date | date: 'MMM d, y' }}</div>
                                <p>{{ review.text }}</p>
                            </li>
                        } @empty {
                            <li class="cp-empty">No review yet.</li>
                        }
                    </ul>
                </p-tab-panel>

                <p-tab-panel value="activity">
                    <p-timeline [value]="profile().activity" align="left" class="dash-timeline">
                        <ng-template #content let-event>
                            <div>{{ event.title }}</div>
                            <div class="cp-time">{{ event.date | date: 'MMM d, y' }}</div>
                        </ng-template>
                    </p-timeline>
                </p-tab-panel>
            </p-tab-panels>
        </p-tabs>
    `
})
export class CustomerProfile {
    private readonly messages = inject(MessageService);

    readonly customer = input.required<Customer>();

    readonly base = DASHBOARD_BASE;
    readonly euro = euro;
    readonly crown = crown;
    readonly envelope = envelope;
    readonly phone = phone;
    readonly mapMarker = mapMarker;
    readonly pencil = pencil;
    readonly statusSeverity = STATUS_SEVERITY;
    readonly tierSeverity = TIER_SEVERITY;

    readonly tab = signal<string | number | undefined>('orders');
    readonly editing = signal(false);
    readonly draft = signal('');
    readonly newNote = signal('');

    /** Notes edited in this session, by customer id. */
    private readonly pinnedEdits = signal<Record<string, string>>({});
    private readonly addedNotes = signal<Record<string, CustomerNote[]>>({});

    readonly profile = computed(() => PROFILES[this.customer().id]);
    readonly orders = computed(() => ORDERS.filter((order) => order.customerId === this.customer().id));
    readonly pinned = computed(() => this.pinnedEdits()[this.customer().id] ?? this.profile().pinned);
    readonly notes = computed(() => [...(this.addedNotes()[this.customer().id] ?? []), ...this.profile().notes]);
    readonly phoneValue = computed(() => this.customer().phone.replace(/\s/g, ''));

    private readonly city = computed(() => CITIES.find((city) => city.name === this.customer().city) ?? CITIES[0]);
    readonly center = linkedSignal(() => ({ lat: this.city().lat, lng: this.city().lng }));
    readonly markers = computed<MapMarker[]>(() => [{ id: this.customer().id, lat: this.city().lat, lng: this.city().lng, title: this.customer().city, description: `Delivery city of ${this.customer().name}` }]);

    savePinned() {
        const text = this.draft().trim();
        if (text) {
            this.pinnedEdits.update((edits) => ({ ...edits, [this.customer().id]: text }));
            this.messages.add({ severity: 'success', summary: 'Note saved', detail: `The team sees it on ${this.customer().name}'s orders.`, life: 3000 });
        }
        this.editing.set(false);
    }

    addNote() {
        const text = this.newNote().trim();
        if (!text) return;
        const note: CustomerNote = { author: CURRENT_USER.name, date: '2026-12-08', text };
        this.addedNotes.update((all) => ({ ...all, [this.customer().id]: [note, ...(all[this.customer().id] ?? [])] }));
        this.newNote.set('');
    }
}
