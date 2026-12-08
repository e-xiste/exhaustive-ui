import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ConfirmationService } from '@exhaustive-ui/core/api';
import { ConfirmDialog } from '@exhaustive-ui/core/confirmdialog';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { StepperModule } from '@exhaustive-ui/core/stepper';
import { TabsModule } from '@exhaustive-ui/core/tabs';
import { check } from '@exhaustive-ui/icons/round';
import { SettingsAppearance } from './settings-appearance';
import { SettingsNotifications } from './settings-notifications';
import { SettingsPrivacy } from './settings-privacy';
import { SettingsSecurity } from './settings-security';
import { SettingsShop } from './settings-shop';
import { SettingsTeam } from './settings-team';

type SettingsTab = 'shop' | 'team' | 'notifications' | 'appearance' | 'security' | 'privacy';

interface ChecklistStep {
    value: number;
    label: string;
    tab: SettingsTab;
    done: boolean;
}

@Component({
    selector: 'dashboard-settings-page',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [ConfirmDialog, SvgIcon, StepperModule, TabsModule, SettingsAppearance, SettingsNotifications, SettingsPrivacy, SettingsSecurity, SettingsShop, SettingsTeam],
    providers: [ConfirmationService],
    styles: `
        .st-checklist-head {
            display: flex;
            flex-wrap: wrap;
            align-items: baseline;
            justify-content: space-between;
            gap: 8px;
        }
        .st-stepper {
            display: block;
            margin-top: 8px;
            overflow-x: auto;
        }
        .st-step-button {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            padding: 6px 4px;
            border: 0;
            border-radius: 10px;
            background: transparent;
            color: var(--dash-ink);
            font: inherit;
            font-size: 13px;
            font-weight: 600;
            white-space: nowrap;
            cursor: pointer;
        }
        .st-step-button:focus-visible {
            outline: 2px solid var(--dash-primary);
            outline-offset: 2px;
        }
        .st-step-marker {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 26px;
            height: 26px;
            flex: none;
            border: 2px solid var(--dash-line-strong);
            border-radius: 50%;
            color: var(--dash-muted);
            font-size: 12px;
        }
        .st-step-marker svg {
            width: 14px;
            height: 14px;
        }
        .st-step-done .st-step-marker {
            border-color: var(--dash-primary);
            background: var(--dash-primary);
            color: #fff;
        }
        .st-step-current .st-step-marker {
            border-color: var(--dash-primary);
            color: var(--dash-primary);
        }
        .st-tabs {
            margin-top: 18px;
            padding: 6px 8px 8px;
        }
        .st-panel {
            padding-top: 8px;
        }
    `,
    template: `
        <div class="dash-page-head">
            <div>
                <h1>Settings</h1>
                <p>The shop profile, the team, your alerts and the security of your account.</p>
            </div>
        </div>

        <article class="dash-card" aria-labelledby="st-checklist-title">
            <div class="st-checklist-head">
                <h2 class="dash-card-title" id="st-checklist-title">Shop setup checklist</h2>
                <span class="dash-muted">3 of 4 done. Turn on two-factor sign-in to finish.</span>
            </div>
            <p-stepper class="st-stepper" [value]="4">
                <p-step-list>
                    @for (step of steps; track step.value) {
                        <p-step [value]="step.value">
                            <ng-template #content let-active="active">
                                <button type="button" class="st-step-button" [class.st-step-current]="active" [class.st-step-done]="step.done" [attr.aria-current]="active ? 'step' : null" (click)="openStep(step)">
                                    <span class="st-step-marker" aria-hidden="true">
                                        @if (step.done) {
                                            <svg pIcon [icon]="check"></svg>
                                        } @else {
                                            {{ step.value }}
                                        }
                                    </span>
                                    <span class="st-step-label"
                                        >{{ step.label }}<span class="sr-only">{{ step.done ? ', done' : ', to do' }}</span></span
                                    >
                                </button>
                            </ng-template>
                        </p-step>
                    }
                </p-step-list>
            </p-stepper>
        </article>

        <div class="dash-card st-tabs">
            <p-tabs [value]="tab()" (valueChange)="tab.set($any($event))" [scrollable]="true">
                <p-tab-list>
                    <p-tab value="shop">Shop</p-tab>
                    <p-tab value="team">Team</p-tab>
                    <p-tab value="notifications">Notifications</p-tab>
                    <p-tab value="appearance">Appearance</p-tab>
                    <p-tab value="security">Security</p-tab>
                    <p-tab value="privacy">Privacy</p-tab>
                </p-tab-list>
                <p-tab-panels>
                    <p-tab-panel value="shop">
                        @defer (when tab() === 'shop') {
                            <dashboard-settings-shop class="st-panel" />
                        }
                    </p-tab-panel>
                    <p-tab-panel value="team">
                        @defer (when tab() === 'team') {
                            <dashboard-settings-team class="st-panel" />
                        }
                    </p-tab-panel>
                    <p-tab-panel value="notifications">
                        @defer (when tab() === 'notifications') {
                            <dashboard-settings-notifications class="st-panel" />
                        }
                    </p-tab-panel>
                    <p-tab-panel value="appearance">
                        @defer (when tab() === 'appearance') {
                            <dashboard-settings-appearance class="st-panel" />
                        }
                    </p-tab-panel>
                    <p-tab-panel value="security">
                        @defer (when tab() === 'security') {
                            <dashboard-settings-security class="st-panel" />
                        }
                    </p-tab-panel>
                    <p-tab-panel value="privacy">
                        @defer (when tab() === 'privacy') {
                            <dashboard-settings-privacy class="st-panel" />
                        }
                    </p-tab-panel>
                </p-tab-panels>
            </p-tabs>
        </div>

        <p-confirm-dialog [style]="{ width: 'min(28rem, 94vw)' }" />
    `
})
export class SettingsPage {
    readonly tab = signal<SettingsTab>('shop');
    readonly check = check;

    readonly steps: ChecklistStep[] = [
        { value: 1, label: 'Fill in the shop profile', tab: 'shop', done: true },
        { value: 2, label: 'Invite the team', tab: 'team', done: true },
        { value: 3, label: 'Choose your alerts', tab: 'notifications', done: true },
        { value: 4, label: 'Turn on two-factor sign-in', tab: 'security', done: false }
    ];

    openStep(step: ChecklistStep) {
        this.tab.set(step.tab);
    }
}
