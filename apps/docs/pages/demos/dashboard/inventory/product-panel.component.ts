import { ChangeDetectionStrategy, Component, computed, inject, input, model, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MenuItem, MessageService } from '@exhaustive-ui/core/api';
import { Barcode } from '@exhaustive-ui/core/barcode';
import { Button } from '@exhaustive-ui/core/button';
import { ColorPicker } from '@exhaustive-ui/core/colorpicker';
import { Dialog } from '@exhaustive-ui/core/dialog';
import { Drawer } from '@exhaustive-ui/core/drawer';
import { ImageCompare } from '@exhaustive-ui/core/imagecompare';
import { InputChips } from '@exhaustive-ui/core/inputchips';
import { Knob } from '@exhaustive-ui/core/knob';
import { QRCode } from '@exhaustive-ui/core/qrcode';
import { SelectButton } from '@exhaustive-ui/core/selectbutton';
import { Slider } from '@exhaustive-ui/core/slider';
import { Sparkline } from '@exhaustive-ui/core/sparkline';
import { SplitButton } from '@exhaustive-ui/core/splitbutton';
import { Tag } from '@exhaustive-ui/core/tag';
import { print } from '@exhaustive-ui/icons/round';
import { DASHBOARD_BASE } from '../dashboard-shell.component';
import { euro, TODAY } from '../data/dashboard-data';
import { ProductDetails, STOCK_SEVERITY, stockStatus } from './inventory.data';
import { productArt } from './product-art';

/** Side panel of a product: picture, sales, reorder settings, variants, tags and the printable shelf label. */
@Component({
    selector: 'inv-product-panel',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormsModule, RouterLink, Barcode, Button, ColorPicker, Dialog, Drawer, ImageCompare, InputChips, Knob, QRCode, SelectButton, Slider, Sparkline, SplitButton, Tag],
    styles: `
        /* The drawer and the dialog live in the body, outside .dash: map the dashboard variables to the theme tokens. */
        .inv-ov {
            --dash-ink: var(--p-text-color);
            --dash-muted: var(--p-text-muted-color);
            --dash-line-strong: var(--p-content-border-color);
            --dash-data: var(--p-primary-color);
            --dash-warn: light-dark(#9a5b00, #f0b45a);
            display: flex;
            flex-direction: column;
            gap: 20px;
            color: var(--p-text-color);
            font-size: 14px;
        }
        .inv-ov h3 {
            margin: 0 0 8px;
            font-size: 13px;
            font-weight: 700;
        }
        .inv-ov p {
            margin: 0;
        }
        .inv-sr {
            position: absolute;
            width: 1px;
            height: 1px;
            overflow: hidden;
            clip-path: inset(50%);
            white-space: nowrap;
        }
        .inv-meta {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 8px 12px;
            color: var(--p-text-muted-color);
            font-size: 12.5px;
        }
        .inv-mono {
            font-family: var(--font-mono, 'JetBrains Mono', monospace);
            font-size: 12px;
        }
        .inv-compare {
            display: block;
            position: relative;
            width: 100%;
            aspect-ratio: 4 / 3;
            border-radius: 14px;
            overflow: hidden;
        }
        .inv-compare img {
            inset: 0;
            object-fit: cover;
        }
        .inv-caption {
            margin-top: 6px !important;
            color: var(--p-text-muted-color);
            font-size: 12px;
        }
        .inv-row {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
        }
        .inv-sales {
            display: flex;
            align-items: center;
            gap: 16px;
        }
        .inv-figure {
            font-size: 22px;
            font-weight: 800;
            letter-spacing: -0.02em;
        }
        .inv-settings {
            display: grid;
            grid-template-columns: auto 1fr;
            align-items: center;
            gap: 18px;
        }
        .inv-settings label,
        .inv-field label {
            display: block;
            font-size: 12.5px;
            font-weight: 600;
        }
        .inv-slider {
            margin: 14px 6px 8px;
        }
        .inv-variants {
            display: flex;
            flex-direction: column;
            gap: 8px;
            margin: 0;
            padding: 0;
            list-style: none;
        }
        .inv-variants li {
            display: grid;
            grid-template-columns: auto 1fr auto;
            align-items: center;
            gap: 10px;
        }
        .inv-variants label {
            font-weight: 600;
        }
        .inv-actions {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
        }
        .inv-label {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 10px;
            padding: 18px;
            border: 1px dashed #9aa0b4;
            border-radius: 12px;
            background: #ffffff;
            color: #1d1f2e;
        }
        .inv-label-name {
            font-weight: 800;
            font-size: 16px;
            text-align: center;
        }
        .inv-label-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 16px;
            width: 100%;
        }
        .inv-label-price {
            font-size: 26px;
            font-weight: 800;
        }
        .inv-label-small {
            color: #4a4f63;
            font-size: 12px;
        }
        @media (max-width: 480px) {
            .inv-settings {
                grid-template-columns: 1fr;
            }
        }
    `,
    template: `
        <p-drawer [(visible)]="visible" position="right" appendTo="body" [style]="{ width: 'min(34rem, 100vw)' }" [header]="details()?.product?.name" closeAriaLabel="Close the product panel">
            @if (details(); as d) {
                <div class="inv-ov">
                    <div class="inv-meta">
                        <span class="inv-mono">{{ d.product.sku }}</span>
                        <span>{{ d.product.category }}</span>
                        <a [routerLink]="base + '/suppliers'" style="color:var(--p-primary-color)">{{ d.product.supplier }}</a>
                        <p-tag [value]="status()" [severity]="severity()" [rounded]="true" />
                    </div>

                    <section aria-labelledby="inv-picture-title">
                        <div class="inv-row">
                            <h3 id="inv-picture-title" style="margin:0">Picture</h3>
                            <span id="inv-thumb-label" class="inv-sr">Thumbnail shown in the shop</span>
                            <p-select-button [options]="thumbnailOptions" [ngModel]="d.retouched" (ngModelChange)="setThumbnail($event)" optionLabel="label" optionValue="value" [allowEmpty]="false" size="small" ariaLabelledBy="inv-thumb-label" />
                        </div>
                        <p-image-compare class="inv-compare" style="margin-top:10px" ariaLabel="Slide to compare the retouched picture with the original shot">
                            <ng-template #left>
                                <img [src]="original()" alt="Original shot from the warehouse" />
                            </ng-template>
                            <ng-template #right>
                                <img [src]="retouched()" alt="Retouched studio picture" />
                            </ng-template>
                        </p-image-compare>
                        <p class="inv-caption">Retouched on the left, original shot on the right. The shop shows the {{ d.retouched ? 'retouched' : 'original' }} picture.</p>
                    </section>

                    <section aria-labelledby="inv-sales-title">
                        <h3 id="inv-sales-title">Sales, last 30 days</h3>
                        <div class="inv-sales">
                            <p-sparkline
                                [data]="d.sales"
                                width="11rem"
                                height="2.75rem"
                                curve="smooth"
                                [tooltip]="true"
                                [focusable]="true"
                                color="var(--p-primary-color)"
                                [strokeWidth]="2"
                                ariaLabel="Units sold per day over the last 30 days"
                                [valueFormatter]="unitsFormat"
                            />
                            <div>
                                <div class="inv-figure">{{ sold() }} sold</div>
                                <div class="dash-muted">About {{ perDay() }} a day. {{ coverText() }}</div>
                            </div>
                        </div>
                    </section>

                    <section aria-labelledby="inv-reorder-title">
                        <h3 id="inv-reorder-title">Reorder settings</h3>
                        <div class="inv-settings">
                            <div style="text-align:center">
                                <p-knob
                                    [(ngModel)]="d.reorderPoint"
                                    [min]="0"
                                    [max]="maxReorder()"
                                    [size]="110"
                                    [strokeWidth]="10"
                                    valueTemplate="{value} u."
                                    ariaLabelledBy="inv-knob-label"
                                    valueColor="var(--p-primary-color)"
                                    rangeColor="var(--p-content-border-color)"
                                    textColor="var(--p-text-color)"
                                />
                                <label id="inv-knob-label">Reorder point</label>
                            </div>
                            <div>
                                <label id="inv-safety-label">Safety stock: {{ d.safetyDays }} days</label>
                                <p-slider [(ngModel)]="d.safetyDays" [min]="0" [max]="30" ariaLabelledBy="inv-safety-label" class="inv-slider" />
                                <p class="dash-muted">Reorder when stock falls under {{ d.reorderPoint }} units. {{ d.safetyDays }} days of sales stay as a buffer, about {{ safetyUnits() }} units.</p>
                            </div>
                        </div>
                    </section>

                    <section aria-labelledby="inv-variants-title">
                        <h3 id="inv-variants-title">Variants</h3>
                        <ul class="inv-variants">
                            @for (variant of d.variants; track variant.id) {
                                <li>
                                    <p-color-picker [(ngModel)]="variant.color" (ngModelChange)="changed.emit()" [inputId]="'inv-color-' + variant.id" appendTo="body" />
                                    <label [for]="'inv-color-' + variant.id"
                                        >{{ variant.name }} <span class="dash-muted inv-mono">{{ variant.sku }}</span></label
                                    >
                                    <span class="dash-muted">{{ variant.stock }} in stock</span>
                                </li>
                            }
                        </ul>
                    </section>

                    <section class="inv-field">
                        <label for="inv-tags">Tags</label>
                        <p-input-chips [(ngModel)]="d.tags" inputId="inv-tags" placeholder="Add a tag" [fluid]="true" [addOnBlur]="true" separator="," style="margin-top:6px;display:block" />
                    </section>

                    <div class="inv-actions">
                        <p-split-button [label]="'Reorder ' + d.reorderQuantity + ' units'" [model]="reorderItems()" (onClick)="reorder(d.reorderQuantity)" appendTo="body" expandAriaLabel="More reorder options" />
                        <p-button label="Print label" [icon]="print" severity="secondary" [outlined]="true" (onClick)="labelVisible.set(true)" />
                    </div>
                </div>
            }
        </p-drawer>

        <p-dialog header="Shelf label" [(visible)]="labelVisible" [modal]="true" appendTo="body" [style]="{ width: 'min(26rem, 94vw)' }" [dismissableMask]="true">
            @if (details(); as d) {
                <div class="inv-ov">
                    <div class="inv-label">
                        <div class="inv-label-name">{{ d.product.name }}</div>
                        <div class="inv-label-row">
                            <div>
                                <div class="inv-label-price">{{ euro(d.product.price) }}</div>
                                <div class="inv-label-small">{{ d.variants.length }} variant{{ d.variants.length > 1 ? 's' : '' }} · {{ d.product.sku }}</div>
                            </div>
                            <p-qr-code [value]="d.url" [size]="96" [margin]="1" foreground="#1d1f2e" background="#ffffff" [ariaLabel]="'Link to the product page: ' + d.url" />
                        </div>
                        <p-barcode [value]="d.ean" format="ean13" [height]="56" [width]="2" [fontSize]="14" color="#1d1f2e" background="#ffffff" [ariaLabel]="'EAN-13 barcode ' + d.ean" />
                    </div>
                    <p class="dash-muted">Scan the QR code to open the product page. The barcode is the EAN-13 of the product.</p>
                </div>
            }
            <ng-template #footer>
                <p-button label="Done" severity="secondary" [text]="true" (onClick)="labelVisible.set(false)" />
                <p-button label="Print" [icon]="print" (onClick)="printLabel()" />
            </ng-template>
        </p-dialog>
    `
})
export class ProductPanel {
    private readonly messages = inject(MessageService);
    private readonly router = inject(Router);

    readonly details = input<ProductDetails | null>(null);
    readonly visible = model(false);
    /** Emitted when something shown in the table changes (variant color, thumbnail). */
    readonly changed = output<void>();

    readonly base = DASHBOARD_BASE;
    readonly euro = euro;
    readonly print = print;
    readonly labelVisible = signal(false);
    readonly unitsFormat = (value: number) => (value === 1 ? '1 unit' : `${value} units`);
    readonly thumbnailOptions = [
        { label: 'Retouched', value: true },
        { label: 'Original', value: false }
    ];
    private readonly thumbnailVersion = signal(0);

    readonly original = computed(() => {
        const d = this.details();
        return d ? productArt(d.product.image, d.variants[0].color, false) : '';
    });
    readonly retouched = computed(() => {
        const d = this.details();
        return d ? productArt(d.product.image, d.variants[0].color, true) : '';
    });

    readonly stock = computed(() => (this.details()?.variants ?? []).reduce((sum, variant) => sum + variant.stock, 0));
    readonly status = computed(() => stockStatus(this.stock(), this.details()?.product.threshold ?? 0));
    readonly severity = computed(() => STOCK_SEVERITY[this.status()]);
    readonly sold = computed(() => (this.details()?.sales ?? []).reduce((sum, value) => sum + value, 0));
    readonly perDay = computed(() => Math.max(1, Math.round(this.sold() / 30)));
    readonly maxReorder = computed(() => Math.max(20, (this.details()?.product.threshold ?? 10) * 4));
    readonly coverText = computed(() => {
        const days = Math.floor(this.stock() / this.perDay());
        return days === 0 ? 'Nothing left to sell.' : `Stock lasts about ${days} days.`;
    });

    readonly reorderItems = computed<MenuItem[]>(() => {
        const d = this.details();
        if (!d) return [];
        return [
            { label: `Reorder ${d.reorderQuantity * 2} units`, command: () => this.reorder(d.reorderQuantity * 2) },
            { label: 'Snooze the alert for 7 days', command: () => this.messages.add({ severity: 'secondary', summary: 'Alert snoozed', detail: `${d.product.name}: no low stock alert until Dec 15.`, life: 3000 }) },
            { separator: true },
            { label: `Open ${d.product.supplier}`, command: () => this.router.navigate([this.base, 'suppliers']) }
        ];
    });

    safetyUnits() {
        return (this.details()?.safetyDays ?? 0) * this.perDay();
    }

    setThumbnail(retouched: boolean) {
        const d = this.details();
        if (!d) return;
        d.retouched = retouched;
        this.thumbnailVersion.update((v) => v + 1);
        this.changed.emit();
    }

    reorder(quantity: number) {
        const d = this.details();
        if (!d) return;
        const delivery = new Date(TODAY);
        delivery.setDate(delivery.getDate() + 7);
        const date = delivery.toLocaleDateString('en-IE', { month: 'short', day: 'numeric' });
        this.messages.add({ severity: 'success', summary: 'Purchase order sent', detail: `${quantity} × ${d.product.name} from ${d.product.supplier}, expected ${date}.`, life: 4000 });
    }

    printLabel() {
        if (typeof window !== 'undefined') window.print();
    }
}
