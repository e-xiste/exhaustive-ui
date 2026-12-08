import { DatePipe, NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ConfirmationService, MessageService } from '@exhaustive-ui/core/api';
import { Avatar } from '@exhaustive-ui/core/avatar';
import { Button } from '@exhaustive-ui/core/button';
import { ConfirmPopup } from '@exhaustive-ui/core/confirmpopup';
import { DataView } from '@exhaustive-ui/core/dataview';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { Image } from '@exhaustive-ui/core/image';
import { Knob } from '@exhaustive-ui/core/knob';
import { Message } from '@exhaustive-ui/core/message';
import { MeterGroup } from '@exhaustive-ui/core/metergroup';
import { Rating } from '@exhaustive-ui/core/rating';
import { SelectButton } from '@exhaustive-ui/core/selectbutton';
import { Tag } from '@exhaustive-ui/core/tag';
import { box, check, infoCircle, list, replay, thLarge, times } from '@exhaustive-ui/icons/round';
import { DASHBOARD_BASE } from '../dashboard-shell.component';
import { euro } from '../data/dashboard-data';
import { RETURN_REASONS, RETURN_STATS, ReturnRequest, RETURNS, ReturnState } from './returns.data';

const STATE_SEVERITY: Record<ReturnState, 'info' | 'secondary' | 'danger' | 'contrast'> = {
    Requested: 'info',
    Received: 'secondary',
    Refunded: 'danger',
    Refused: 'contrast'
};

@Component({
    selector: 'dashboard-returns-page',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [ConfirmationService],
    imports: [DatePipe, NgTemplateOutlet, FormsModule, RouterLink, Avatar, Button, ConfirmPopup, DataView, SvgIcon, Image, Knob, Message, MeterGroup, Rating, SelectButton, Tag],
    styles: `
        .rt-rate {
            display: flex;
            align-items: center;
            gap: 18px;
            margin-top: 12px;
        }
        .rt-rate dl {
            flex: 1;
            display: grid;
            grid-template-columns: 1fr auto;
            gap: 8px 12px;
            margin: 0;
            font-size: 12.5px;
        }
        .rt-rate dt {
            color: var(--dash-muted);
        }
        .rt-rate dd {
            margin: 0;
            font-weight: 700;
            text-align: right;
        }
        .rt-policy ul {
            margin: 12px 0 0;
            padding-left: 18px;
            font-size: 12.5px;
            line-height: 1.7;
        }
        .rt-toggle-label {
            position: absolute;
            width: 1px;
            height: 1px;
            overflow: hidden;
            clip-path: inset(50%);
            white-space: nowrap;
        }
        .rt-list {
            display: flex;
            flex-direction: column;
        }
        .rt-item {
            display: grid;
            grid-template-columns: auto minmax(0, 1fr) auto;
            gap: 18px;
            align-items: start;
            padding: 16px 0;
        }
        .rt-item + .rt-item {
            border-top: 1px solid var(--dash-line-strong);
        }
        .rt-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(17rem, 1fr));
            gap: 14px;
            padding-top: 12px;
        }
        .rt-tile {
            display: flex;
            flex-direction: column;
            gap: 10px;
            padding: 14px;
            border: 1px solid var(--dash-line-strong);
            border-radius: 16px;
        }
        :host ::ng-deep .p-dataview,
        :host ::ng-deep .p-dataview-header,
        :host ::ng-deep .p-dataview-content {
            background: transparent;
        }
        :host ::ng-deep .p-dataview-header {
            padding: 0 0 12px;
            border-color: var(--dash-line-strong);
        }
        .rt-photos {
            display: flex;
            gap: 6px;
        }
        .rt-item .rt-photos {
            width: 174px;
        }
        .rt-photos ::ng-deep img {
            display: block;
            width: 84px;
            height: 63px;
            border-radius: 10px;
            object-fit: cover;
        }
        .rt-tile .rt-photos ::ng-deep img {
            width: 100%;
            height: auto;
            aspect-ratio: 4 / 3;
        }
        .rt-tile .rt-photos > * {
            flex: 0 0 calc(50% - 3px);
            min-width: 0;
        }
        .rt-title {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 8px;
            margin: 0;
            font-size: 14px;
            font-weight: 700;
        }
        .rt-meta {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 6px 12px;
            margin-top: 4px;
            font-size: 12.5px;
            color: var(--dash-muted);
        }
        .rt-meta a {
            color: var(--dash-primary);
            font-weight: 600;
        }
        .rt-customer {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            color: var(--dash-ink);
            font-weight: 600;
        }
        .rt-comment {
            margin: 8px 0 0;
            font-size: 13px;
            line-height: 1.5;
        }
        .rt-experience {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-top: 8px;
            font-size: 12px;
            color: var(--dash-muted);
        }
        .rt-side {
            display: flex;
            flex-direction: column;
            align-items: flex-end;
            gap: 8px;
        }
        .rt-tile .rt-side {
            flex-direction: row;
            flex-wrap: wrap;
            align-items: center;
            justify-content: space-between;
        }
        .rt-amount {
            font-size: 18px;
            font-weight: 800;
        }
        .rt-actions {
            display: flex;
            flex-wrap: wrap;
            justify-content: flex-end;
            gap: 6px;
        }
        .rt-done {
            font-size: 12px;
            color: var(--dash-muted);
        }
        @media (max-width: 720px) {
            .rt-item {
                grid-template-columns: minmax(0, 1fr);
            }
            .rt-side {
                align-items: flex-start;
            }
            .rt-actions {
                justify-content: flex-start;
            }
        }
    `,
    template: `
        <div class="dash-page-head">
            <div>
                <h1>Returns</h1>
                <p>{{ open() }} open {{ open() === 1 ? 'return' : 'returns' }}. Check the photos, then refund or refuse.</p>
            </div>
        </div>

        <section class="dash-grid" aria-label="Return figures">
            <article class="dash-card" aria-labelledby="rt-rate-title">
                <h2 class="dash-card-title" id="rt-rate-title">Return rate</h2>
                <p class="dash-card-subtitle">Share of the orders of the last 90 days sent back</p>
                <div class="rt-rate">
                    <p-knob
                        [ngModel]="stats.rate"
                        [readonly]="true"
                        [min]="0"
                        [max]="10"
                        [step]="0.1"
                        [size]="120"
                        [strokeWidth]="10"
                        valueTemplate="{value}%"
                        valueColor="var(--dash-data)"
                        rangeColor="var(--dash-track)"
                        textColor="var(--dash-ink)"
                        ariaLabel="Return rate, in percent"
                    />
                    <dl>
                        <dt>Last quarter</dt>
                        <dd>{{ stats.previousRate }}%</dd>
                        <dt>Our limit</dt>
                        <dd>{{ stats.target }}%</dd>
                        <dt>Returns</dt>
                        <dd>{{ stats.returns90 }}</dd>
                        <dt>Refunded</dt>
                        <dd class="dash-danger-text">{{ euro(stats.refunded90) }}</dd>
                    </dl>
                </div>
            </article>

            <article class="dash-card" aria-labelledby="rt-reasons-title">
                <h2 class="dash-card-title" id="rt-reasons-title">Why customers return</h2>
                <p class="dash-card-subtitle">Last 90 days. Breakage in transit comes first: the packing of ceramics needs work.</p>
                <p-meter-group [value]="reasons" labelOrientation="vertical" ariaLabelledBy="rt-reasons-title" style="margin-top:16px;display:block" />
            </article>

            <article class="dash-card rt-policy" aria-labelledby="rt-policy-title">
                <h2 class="dash-card-title" id="rt-policy-title">Return policy</h2>
                <p-message severity="info" [icon]="infoCircle" style="margin-top:12px;display:block">Refund within 5 days of receiving the item back.</p-message>
                <ul>
                    <li>30 days to return, from the delivery date.</li>
                    <li>Free return label for damaged or wrong items.</li>
                    <li>Furniture: pickup at home, booked by customer care.</li>
                    <li>Refuse only with a reason the customer can read.</li>
                </ul>
            </article>
        </section>

        <article class="dash-card" aria-labelledby="rt-list-title">
            <p-data-view [value]="returns()" [layout]="layout()" emptyMessage="No return to handle.">
                <ng-template #header>
                    <div class="dash-card-head" style="align-items:center">
                        <div>
                            <h2 class="dash-card-title" id="rt-list-title">Open returns</h2>
                            <p class="dash-card-subtitle">Newest first. Select a photo to zoom in.</p>
                        </div>
                        <span id="rt-layout-label" class="rt-toggle-label">Layout</span>
                        <p-select-button [options]="layouts" [ngModel]="layout()" (ngModelChange)="layout.set($event)" optionValue="value" [allowEmpty]="false" ariaLabelledBy="rt-layout-label" size="small">
                            <ng-template #item let-option>
                                <svg pIcon [icon]="option.icon" aria-hidden="true"></svg>
                                <span class="rt-toggle-label">{{ option.label }}</span>
                            </ng-template>
                        </p-select-button>
                    </div>
                </ng-template>

                <ng-template #list let-items>
                    <div class="rt-list">
                        @for (item of items; track item.id) {
                            <div class="rt-item">
                                <ng-container *ngTemplateOutlet="photos; context: { $implicit: item }" />
                                <div>
                                    <ng-container *ngTemplateOutlet="summary; context: { $implicit: item }" />
                                </div>
                                <div class="rt-side">
                                    <ng-container *ngTemplateOutlet="side; context: { $implicit: item }" />
                                </div>
                            </div>
                        }
                    </div>
                </ng-template>

                <ng-template #grid let-items>
                    <div class="rt-grid">
                        @for (item of items; track item.id) {
                            <div class="rt-tile">
                                <ng-container *ngTemplateOutlet="photos; context: { $implicit: item }" />
                                <div>
                                    <ng-container *ngTemplateOutlet="summary; context: { $implicit: item }" />
                                </div>
                                <div class="rt-side">
                                    <ng-container *ngTemplateOutlet="side; context: { $implicit: item }" />
                                </div>
                            </div>
                        }
                    </div>
                </ng-template>
            </p-data-view>
        </article>

        <ng-template #photos let-item>
            <div class="rt-photos">
                @for (photo of item.photos; track $index) {
                    <p-image [src]="photo.src" [alt]="photo.alt" [preview]="true" [previewAriaLabel]="'Zoom on: ' + photo.alt" />
                }
            </div>
        </ng-template>

        <ng-template #summary let-item>
            <h3 class="rt-title">
                {{ item.product }}
                <p-tag [value]="item.state" [severity]="stateSeverity(item.state)" [rounded]="true" />
            </h3>
            <div class="rt-meta">
                <span class="rt-customer"><p-avatar [label]="item.initials" shape="circle" aria-hidden="true" />{{ item.customer }}</span>
                <a [routerLink]="base + '/orders'" [queryParams]="{ order: item.orderId }">{{ item.orderId }}</a>
                <span>{{ item.id }} · {{ item.requested | date: 'MMM d' }}</span>
            </div>
            <p class="rt-comment">
                <span class="dash-strong">{{ item.reason }}.</span> {{ item.comment }}
            </p>
            <div class="rt-experience">
                <span [id]="'rt-exp-' + item.id">Customer care rating</span>
                <p-rating [ngModel]="item.experience" [readonly]="true" [attr.aria-labelledby]="'rt-exp-' + item.id" />
            </div>
        </ng-template>

        <ng-template #side let-item>
            <span class="rt-amount">{{ euro(item.refund) }}</span>
            @switch (item.state) {
                @case ('Requested') {
                    <div class="rt-actions">
                        <p-button label="Mark received" [icon]="box" size="small" [rounded]="true" severity="secondary" [outlined]="true" (onClick)="receive(item)" />
                        <p-button label="Refuse" [icon]="times" size="small" [rounded]="true" severity="secondary" [text]="true" (onClick)="refuse($event, item)" />
                    </div>
                }
                @case ('Received') {
                    <div class="rt-actions">
                        <p-button [label]="'Refund ' + euro(item.refund)" [icon]="replay" size="small" [rounded]="true" severity="danger" (onClick)="refund(item)" />
                        <p-button label="Refuse" [icon]="times" size="small" [rounded]="true" severity="secondary" [text]="true" (onClick)="refuse($event, item)" />
                    </div>
                }
                @case ('Refunded') {
                    <span class="rt-done">Refunded today</span>
                }
                @default {
                    <span class="rt-done">Refused, the customer was told why</span>
                }
            }
        </ng-template>

        <p-confirm-popup />
    `
})
export class ReturnsPage {
    private readonly messages = inject(MessageService);
    private readonly confirmation = inject(ConfirmationService);

    readonly base = DASHBOARD_BASE;
    readonly euro = euro;
    readonly box = box;
    readonly check = check;
    readonly times = times;
    readonly replay = replay;
    readonly infoCircle = infoCircle;
    readonly stats = RETURN_STATS;

    readonly reasons = RETURN_REASONS.map((reason, i) => ({ label: reason.label, value: reason.value, color: ['#3b6fd8', '#2b2bb0', '#7aa2f4', '#a9c2f0', '#d3e0f8'][i] }));

    readonly layouts = [
        { label: 'List', value: 'list', icon: list },
        { label: 'Grid', value: 'grid', icon: thLarge }
    ];
    readonly layout = signal<'list' | 'grid'>('list');

    readonly returns = signal<ReturnRequest[]>(RETURNS);
    readonly open = computed(() => this.returns().filter((item) => item.state === 'Requested' || item.state === 'Received').length);

    stateSeverity(state: ReturnState) {
        return STATE_SEVERITY[state];
    }

    receive(item: ReturnRequest) {
        this.setState(item, 'Received');
        this.messages.add({ severity: 'info', summary: `${item.id} received`, detail: `${item.product} is back at the warehouse. You can refund it now.`, life: 3000 });
    }

    refund(item: ReturnRequest) {
        this.setState(item, 'Refunded');
        this.messages.add({ severity: 'success', summary: 'Refund sent', detail: `${euro(item.refund)} refunded to ${item.customer} for ${item.orderId}.`, life: 4000 });
    }

    refuse(event: Event, item: ReturnRequest) {
        this.confirmation.confirm({
            target: event.currentTarget as EventTarget,
            message: `Refuse the return of the ${item.product}? ${item.customer.split(' ')[0]} gets an email with the reason.`,
            icon: infoCircle,
            rejectButtonProps: { label: 'Keep it open', severity: 'secondary', text: true, size: 'small' },
            acceptButtonProps: { label: 'Refuse', severity: 'contrast', size: 'small' },
            accept: () => {
                this.setState(item, 'Refused');
                this.messages.add({ severity: 'secondary', summary: `${item.id} refused`, detail: `${item.customer} has been told why.`, life: 3000 });
            }
        });
    }

    private setState(item: ReturnRequest, state: ReturnState) {
        this.returns.update((list) => list.map((entry) => (entry.id === item.id ? { ...entry, state } : entry)));
    }
}
