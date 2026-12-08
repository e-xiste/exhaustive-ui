import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MessageService } from '@exhaustive-ui/core/api';
import { Button } from '@exhaustive-ui/core/button';
import { DiffViewerHunkEvent, DiffViewerModule } from '@exhaustive-ui/core/diffviewer';
import { Tag } from '@exhaustive-ui/core/tag';
import { PRICES_AFTER, PRICES_BEFORE } from './reports.data';

@Component({
    selector: 'dashboard-reports-prices',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [Button, DiffViewerModule, Tag],
    styles: `
        .rp-prices-foot {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 10px;
            margin-top: 14px;
        }
        /* the line numbers of the changed rows are too faint on the dark glass card */
        :host-context(.p-dark) ::ng-deep .p-diffviewer-line-number {
            color: var(--dash-ink);
        }
        .rp-prices-diff {
            display: block;
            margin-top: 14px;
            overflow-x: auto;
        }
    `,
    template: `
        <article class="dash-card" aria-labelledby="rp-prices-title">
            <div class="dash-card-head">
                <div>
                    <h2 class="dash-card-title" id="rp-prices-title">Winter price update</h2>
                    <p class="dash-card-subtitle">Proposed by Théo Martin for December 15. Accept or reject each change, then publish.</p>
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap">
                    <p-tag [value]="accepted() + ' accepted'" severity="info" [rounded]="true" />
                    <p-tag [value]="rejected() + ' rejected'" severity="secondary" [rounded]="true" />
                </div>
            </div>
            <p-diff-viewer
                class="rp-prices-diff"
                [oldValue]="before"
                [newValue]="after"
                review
                view="unified"
                [contextLines]="1"
                oldTitle="Autumn price list"
                newTitle="Winter price list"
                ariaLabel="Changes of the price list"
                (resultChange)="result.set($event)"
                (hunkAccept)="decide($event, 'accepted')"
                (hunkReject)="decide($event, 'rejected')"
            />
            <div class="rp-prices-foot">
                <p-button label="Publish the price list" size="small" [disabled]="!changed()" (onClick)="publish()" />
                <span class="dash-muted" aria-live="polite">{{ lastDecision() }}</span>
            </div>
        </article>
    `
})
export class ReportsPrices {
    private readonly messages = inject(MessageService);

    readonly before = PRICES_BEFORE;
    readonly after = PRICES_AFTER;
    readonly result = signal(PRICES_BEFORE);
    readonly accepted = signal(0);
    readonly rejected = signal(0);
    readonly lastDecision = signal('');
    readonly changed = computed(() => this.result() !== this.before);

    decide(event: DiffViewerHunkEvent, decision: 'accepted' | 'rejected') {
        (decision === 'accepted' ? this.accepted : this.rejected).update((count) => count + 1);
        this.lastDecision.set(`Change ${event.index + 1} ${decision}.`);
    }

    publish() {
        const lines = this.result().split('\n').length;
        this.messages.add({ severity: 'success', summary: 'Price list published', detail: `${lines} products, ${this.accepted()} new prices live on December 15.`, life: 3500 });
    }
}
