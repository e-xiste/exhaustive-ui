import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MessageService } from '@exhaustive-ui/core/api';
import { Button } from '@exhaustive-ui/core/button';
import { Checkbox } from '@exhaustive-ui/core/checkbox';
import { DatePicker } from '@exhaustive-ui/core/datepicker';
import { Fieldset } from '@exhaustive-ui/core/fieldset';
import { ToggleSwitch } from '@exhaustive-ui/core/toggleswitch';
import { NOTIFICATION_GROUPS, NotificationGroup, NotificationSetting } from './settings.data';

@Component({
    selector: 'dashboard-settings-notifications',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormsModule, Button, Checkbox, DatePicker, Fieldset, ToggleSwitch],
    styles: `
        .st-groups {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
            gap: 14px;
            margin-top: 14px;
        }
        .st-rows {
            display: flex;
            flex-direction: column;
            gap: 14px;
        }
        .st-row {
            display: grid;
            grid-template-columns: auto 1fr;
            gap: 4px 12px;
            align-items: start;
        }
        .st-row label {
            font-weight: 600;
        }
        .st-row-hint {
            grid-column: 2;
            font-size: 12.5px;
        }
        .st-channels {
            grid-column: 2;
            display: flex;
            gap: 16px;
            font-size: 12.5px;
        }
        .st-channels span {
            display: inline-flex;
            align-items: center;
            gap: 6px;
        }
        .st-quiet {
            display: flex;
            flex-wrap: wrap;
            align-items: flex-end;
            gap: 14px;
            margin-top: 18px;
        }
        .st-quiet-field {
            display: flex;
            flex-direction: column;
            gap: 6px;
        }
        .st-quiet-field label {
            font-weight: 600;
        }
    `,
    template: `
        <h2 class="dash-card-title">Notifications</h2>
        <p class="dash-card-subtitle">Choose what reaches you, and where.</p>
        <div class="st-groups">
            @for (group of groups(); track group.title; let g = $index) {
                <p-fieldset [legend]="group.title">
                    <div class="st-rows">
                        @for (item of group.items; track item.id) {
                            <div class="st-row">
                                <p-toggle-switch [inputId]="'st-n-' + item.id" [ngModel]="item.enabled" (ngModelChange)="update(g, item, { enabled: $event })" />
                                <label [for]="'st-n-' + item.id">{{ item.label }}</label>
                                <span class="dash-muted st-row-hint">{{ item.hint }}</span>
                                <div class="st-channels">
                                    <span>
                                        <p-checkbox [inputId]="'st-n-mail-' + item.id" [binary]="true" [ngModel]="item.email" (ngModelChange)="update(g, item, { email: $event })" [disabled]="!item.enabled" />
                                        <label [for]="'st-n-mail-' + item.id"
                                            >Email<span class="sr-only"> for {{ item.label }}</span></label
                                        >
                                    </span>
                                    <span>
                                        <p-checkbox [inputId]="'st-n-push-' + item.id" [binary]="true" [ngModel]="item.push" (ngModelChange)="update(g, item, { push: $event })" [disabled]="!item.enabled" />
                                        <label [for]="'st-n-push-' + item.id"
                                            >Push<span class="sr-only"> for {{ item.label }}</span></label
                                        >
                                    </span>
                                </div>
                            </div>
                        }
                    </div>
                </p-fieldset>
            }
        </div>

        <div class="st-quiet">
            <div class="st-quiet-field">
                <label for="st-quiet-from">Quiet hours from</label>
                <p-date-picker inputId="st-quiet-from" [(ngModel)]="quietFrom" [timeOnly]="true" hourFormat="24" [showIcon]="true" appendTo="body" />
            </div>
            <div class="st-quiet-field">
                <label for="st-quiet-to">to</label>
                <p-date-picker inputId="st-quiet-to" [(ngModel)]="quietTo" [timeOnly]="true" hourFormat="24" [showIcon]="true" appendTo="body" />
            </div>
            <p class="dash-muted" style="margin:0 0 8px">Push notifications wait until the morning. Out of stock alerts still come through.</p>
        </div>
        <div style="margin-top:16px">
            <p-button label="Save notifications" [rounded]="true" (onClick)="save()" />
        </div>
    `
})
export class SettingsNotifications {
    private readonly messages = inject(MessageService);

    readonly groups = signal<NotificationGroup[]>(NOTIFICATION_GROUPS.map((group) => ({ ...group, items: group.items.map((item) => ({ ...item })) })));
    readonly quietFrom = signal(new Date(2026, 11, 8, 21, 0));
    readonly quietTo = signal(new Date(2026, 11, 8, 8, 0));

    update(groupIndex: number, item: NotificationSetting, change: Partial<NotificationSetting>) {
        this.groups.update((groups) => groups.map((group, index) => (index === groupIndex ? { ...group, items: group.items.map((entry) => (entry.id === item.id ? { ...entry, ...change } : entry)) } : group)));
    }

    save() {
        const active = this.groups().reduce((sum, group) => sum + group.items.filter((item) => item.enabled).length, 0);
        const time = (date: Date) => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' }).format(date);
        this.messages.add({ severity: 'success', summary: 'Notifications saved', detail: `${active} alerts on, quiet from ${time(this.quietFrom())} to ${time(this.quietTo())}.`, life: 3000 });
    }
}
