import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ConfirmationService, MessageService } from '@exhaustive-ui/core/api';
import { Button } from '@exhaustive-ui/core/button';
import { CookieConsentChangeEvent, CookieConsentModule, CookieConsentService, provideCookieConsent } from '@exhaustive-ui/core/cookieconsent';
import { download } from '@exhaustive-ui/icons/round';
import { SHOP_NAME } from './settings.data';

@Component({
    selector: 'dashboard-settings-privacy',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [Button, CookieConsentModule],
    // A consent of its own, kept in memory: the preview never touches the consent of the documentation site.
    providers: [
        provideCookieConsent({
            storage: 'memory',
            activateScripts: false,
            clearCookies: false,
            categories: [
                { id: 'necessary', label: 'Strictly necessary', description: 'Basket, sign-in and payment. Always on.', required: true },
                { id: 'analytics', label: 'Audience measurement', description: 'Which products and pages visitors look at.' },
                { id: 'marketing', label: 'Advertising', description: 'Retargeting on social networks.' }
            ]
        })
    ],
    styles: `
        .st-privacy {
            display: grid;
            grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
            gap: 22px;
            margin-top: 14px;
        }
        @media (max-width: 900px) {
            .st-privacy {
                grid-template-columns: minmax(0, 1fr);
            }
        }
        .st-section-title {
            margin: 0 0 6px;
            font-size: 14px;
            font-weight: 700;
        }
        .st-shop-frame {
            position: relative;
            height: 22rem;
            margin-top: 10px;
            overflow: hidden;
            border: 1px solid var(--dash-line-strong);
            border-radius: 14px;
            background: var(--dash-soft);
        }
        .st-shop-fake {
            display: flex;
            flex-direction: column;
            gap: 10px;
            padding: 18px;
        }
        .st-shop-fake span {
            display: block;
            height: 10px;
            border-radius: 5px;
            background: var(--dash-track);
        }
        .st-shop-fake .st-shop-brand {
            width: 30%;
            height: 16px;
            background: var(--dash-line-strong);
        }
        .st-consent-status {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            margin-top: 10px;
        }
        .st-side {
            display: flex;
            flex-direction: column;
            gap: 22px;
        }
        .st-danger {
            padding: 14px;
            border: 1px solid var(--dash-line-strong);
            border-radius: 14px;
        }
        .st-danger p {
            margin: 0 0 12px;
            font-size: 12.5px;
        }
    `,
    template: `
        <h2 class="dash-card-title">Privacy</h2>
        <p class="dash-card-subtitle">What visitors of the web shop are asked, and the data of your shop.</p>
        <div class="st-privacy">
            <div>
                <h3 class="st-section-title">Cookie banner of the web shop</h3>
                <p class="dash-muted" style="margin:0">A preview of what a first-time visitor sees. Choices made here are not stored.</p>
                <div class="st-shop-frame">
                    <div class="st-shop-fake" aria-hidden="true">
                        <span class="st-shop-brand"></span>
                        <span style="width:80%"></span>
                        <span style="width:65%"></span>
                        <span style="width:72%"></span>
                    </div>
                    <p-cookie-consent [inline]="true" layout="box" position="bottom-end" (consentChange)="changed($event)" />
                </div>
                <div class="st-consent-status">
                    <span class="dash-muted" role="status">{{ status() }}</span>
                    <p-button label="Show the banner again" size="small" severity="secondary" [outlined]="true" [rounded]="true" [disabled]="!consent.hasDecided()" (onClick)="consent.reset()" />
                </div>
            </div>

            <div class="st-side">
                <div>
                    <h3 class="st-section-title">Export your data</h3>
                    <p class="dash-muted" style="margin:0 0 12px">Orders, customers, products and invoices as CSV files in one archive.</p>
                    <p-button label="Request an export" [icon]="download" severity="secondary" [outlined]="true" [rounded]="true" [disabled]="exportRequested()" (onClick)="requestExport()" />
                </div>
                <div class="st-danger">
                    <h3 class="st-section-title dash-danger-text">Danger zone</h3>
                    <p class="dash-muted">Closing the shop hides the web shop, stops the marketplaces and cancels the subscription at the end of the month. Your data stays exportable for 90 days.</p>
                    <p-button label="Close the shop" severity="danger" [rounded]="true" [disabled]="closed()" (onClick)="closeShop()" />
                </div>
            </div>
        </div>
    `
})
export class SettingsPrivacy {
    private readonly messages = inject(MessageService);
    private readonly confirmation = inject(ConfirmationService);
    readonly consent = inject(CookieConsentService);

    readonly download = download;
    readonly exportRequested = signal(false);
    readonly closed = signal(false);
    readonly lastChoice = signal<string | null>(null);

    readonly status = computed(() => (this.consent.hasDecided() ? (this.lastChoice() ?? 'The visitor made a choice.') : 'Waiting for the visitor to choose.'));

    changed(event: CookieConsentChangeEvent) {
        if (!event.record) return;
        const accepted = event.granted.filter((id) => id !== 'necessary').map((id) => (id === 'analytics' ? 'audience measurement' : 'advertising'));
        this.lastChoice.set(accepted.length ? `The visitor accepted ${accepted.join(' and ')}.` : 'The visitor kept the strictly necessary cookies only.');
    }

    requestExport() {
        this.exportRequested.set(true);
        this.messages.add({ severity: 'info', summary: 'Export requested', detail: 'You will get a download link by email within 10 minutes.', life: 3500 });
    }

    closeShop() {
        this.confirmation.confirm({
            header: `Close ${SHOP_NAME}?`,
            message: 'The web shop goes offline right away and open orders must still be shipped. You can reopen within 90 days.',
            acceptButtonProps: { label: 'Close the shop', severity: 'danger' },
            rejectButtonProps: { label: 'Keep it open', severity: 'secondary', outlined: true },
            accept: () => {
                this.closed.set(true);
                this.messages.add({ severity: 'warn', summary: 'Shop closed', detail: 'Demo only: nothing was closed.', life: 3500 });
            }
        });
    }
}
