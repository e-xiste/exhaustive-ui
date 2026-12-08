import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MessageService } from '@exhaustive-ui/core/api';
import { Button } from '@exhaustive-ui/core/button';
import { CopyButton } from '@exhaustive-ui/core/copybutton';
import { Markdown } from '@exhaustive-ui/core/markdown';
import { downloadXlsx } from '@exhaustive-ui/core/xlsx';
import { fileExcel } from '@exhaustive-ui/icons/round';
import { MONTHLY, NOVEMBER_MARKDOWN, buildReport } from './reports.data';

@Component({
    selector: 'dashboard-reports-monthly',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [Button, CopyButton, Markdown],
    styles: `
        .rp-doc-actions {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 8px;
        }
        .rp-doc {
            margin-top: 14px;
            padding: 8px 22px 18px;
            border: 1px solid var(--dash-line);
            border-radius: 14px;
            background: var(--dash-soft);
            overflow-x: auto;
        }
    `,
    template: `
        <article class="dash-card" aria-labelledby="rp-monthly-title">
            <div class="dash-card-head">
                <div>
                    <h2 class="dash-card-title" id="rp-monthly-title">November 2026 report</h2>
                    <p class="dash-card-subtitle">Sent to the team on December 1. Copy it as Markdown or export the figures of every month.</p>
                </div>
                <div class="rp-doc-actions">
                    <p-copy-button [value]="copyText" variant="outlined" ariaLabel="Copy the report as Markdown" (copied)="onCopied()" />
                    <p-button label="Export to Excel" [icon]="fileExcel" size="small" [loading]="exporting()" (onClick)="exportExcel()" />
                </div>
            </div>
            <div class="rp-doc">
                <p-markdown [value]="markdown" [headingIds]="true" headingIdPrefix="rp-report-" />
            </div>
        </article>
    `
})
export class ReportsMonthly {
    private readonly messages = inject(MessageService);

    readonly markdown = NOVEMBER_MARKDOWN;
    readonly copyText = `# November 2026 report\n\n${NOVEMBER_MARKDOWN}`;
    readonly fileExcel = fileExcel;
    readonly exporting = signal(false);

    onCopied() {
        this.messages.add({ severity: 'info', summary: 'Copied', detail: 'The November report is in your clipboard.', life: 2500 });
    }

    async exportExcel() {
        this.exporting.set(true);
        const november = buildReport({ from: new Date(2026, 10, 1), to: new Date(2026, 10, 30), comparison: 'lastYear' });
        try {
            await downloadXlsx(
                {
                    sheets: [
                        {
                            name: 'Monthly figures 2026',
                            columns: [
                                { header: 'Month', key: 'month' },
                                { header: 'Revenue', key: 'revenue', type: 'currency', currency: '€' },
                                { header: 'Revenue 2025', key: 'lastYear', type: 'currency', currency: '€' },
                                { header: 'Orders', key: 'orders', type: 'number' },
                                { header: 'Average basket', key: 'basket', type: 'currency', currency: '€', numFmt: '"€"#,##0.00' },
                                { header: 'Visitors', key: 'visitors', type: 'number' },
                                { header: 'Conversion', key: 'conversion', type: 'percent', numFmt: '0.00%' },
                                { header: 'Returns rate', key: 'returnsRate', type: 'percent', numFmt: '0.0%' }
                            ],
                            rows: MONTHLY
                        },
                        {
                            name: 'November by channel',
                            columns: [
                                { header: 'Channel', key: 'channel' },
                                { header: 'Revenue', key: 'revenue', type: 'currency', currency: '€' },
                                { header: 'Share', key: 'share', type: 'percent' }
                            ],
                            rows: november.channels.map((channel) => ({ ...channel, share: channel.share / 100 }))
                        }
                    ]
                },
                'shop-report-2026'
            );
            this.messages.add({ severity: 'success', summary: 'Exported', detail: 'shop-report-2026.xlsx is in your downloads.', life: 3000 });
        } catch {
            this.messages.add({ severity: 'error', summary: 'Export failed', detail: 'The browser could not create the file.', life: 4000 });
        } finally {
            this.exporting.set(false);
        }
    }
}
