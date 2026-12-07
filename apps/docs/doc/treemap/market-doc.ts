import { Component } from '@angular/core';
import { TreemapModule, TreemapNode, TreemapTileTemplateContext } from '@exhaustive-ui/core/treemap';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

interface Stock {
    name: string;
    change: number;
    price: number;
}

/** Blue for a rise, red for a fall, gray when flat: the text color of each tile is chosen by the treemap. */
function changeColor(change: number): string {
    if (change >= 2) return '#1e3a8a';
    if (change >= 0.5) return '#2563eb';
    if (change > -0.5) return '#64748b';
    if (change > -2) return '#dc2626';

    return '#7f1d1d';
}

function stock(ticker: string, name: string, cap: number, change: number, price: number): TreemapNode<Stock> {
    return { key: ticker, label: ticker, value: cap, color: changeColor(change), data: { name, change, price } };
}

@Component({
    selector: 'market-doc',
    standalone: true,
    imports: [TreemapModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                A market map of fictional companies: the area is the market capitalization and the color the change of the day, from the <i>color</i> of each node. The text of a tile is light or dark, whichever contrasts more with its color. The
                <i>tile</i> template displays the ticker and the change, the <i>tooltip</i> template the company, its price and its share of the sector. As the tiles display more than their label and value, <i>tileAriaLabel</i> gives them an
                accessible name that starts with their visible text. With <i>colorMode</i> set to value, the sectors stay neutral under a thin header.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-treemap [value]="market" colorMode="value" [valueFormat]="capitalization" [headerHeight]="20" [padding]="1" [tileAriaLabel]="tileLabel" ariaLabel="Market map" height="26rem">
                <ng-template #tile let-node let-height="height">
                    <div class="flex flex-col items-center justify-center h-full text-center leading-tight text-xs">
                        <span class="font-bold text-sm">{{ node.label }}</span>
                        {{ height >= 40 ? signed(node.data.change) : '' }}
                    </div>
                </ng-template>
                <ng-template #tooltip let-node let-formatted="formattedValue" let-share="formattedShare" let-parent="parent">
                    @if (node.data) {
                        <div class="font-semibold">{{ node.data.name }} ({{ node.label }})</div>
                        <div>{{ node.data.price }} USD, {{ signed(node.data.change) }}</div>
                        <div>Market cap {{ formatted }}, {{ share }} of {{ parent?.label }}</div>
                    } @else {
                        <div class="font-semibold">{{ node.label }}</div>
                        <div>Market cap {{ formatted }}</div>
                    }
                </ng-template>
            </p-treemap>
        </div>
        <app-code></app-code>
    `
})
export class MarketDoc {
    capitalization: Intl.NumberFormatOptions = { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 };

    market: TreemapNode<Stock>[] = [
        {
            label: 'Technology',
            children: [
                stock('NVX', 'Novex Systems', 3100, 2.4, 912.5),
                stock('QBT', 'Qubit Works', 2500, 0.8, 341.2),
                stock('LMN', 'Lumen Soft', 1800, -0.3, 178.9),
                stock('ARC', 'Arclight Chips', 920, -2.6, 96.4),
                stock('PXL', 'Pixelcraft', 410, 1.1, 54.3),
                stock('SYN', 'Synapse Data', 260, 3.2, 31.8)
            ]
        },
        {
            label: 'Health',
            children: [stock('VTL', 'Vitalis Pharma', 760, -1.2, 143.6), stock('MDX', 'Medix Labs', 540, 0.2, 88.1), stock('GNM', 'Genome One', 330, 2.1, 61.7), stock('CRA', 'Cura Devices', 190, -0.9, 27.5)]
        },
        {
            label: 'Finance',
            children: [stock('BKH', 'Bankhaus Global', 690, 0.6, 201.4), stock('PAYR', 'Payrail', 450, -3.1, 72.9), stock('ASR', 'Assura Group', 280, 0.1, 45.2)]
        },
        {
            label: 'Energy',
            children: [stock('SOLR', 'Solaris Power', 380, 1.7, 38.6), stock('GRD', 'Gridline', 240, -1.5, 22.1), stock('HYD', 'Hydra Fuels', 210, -0.2, 64.8)]
        },
        {
            label: 'Consumer',
            children: [stock('MRK', 'Marketa', 620, 0.4, 118.3), stock('BRW', 'Brewhouse', 170, -0.7, 19.4), stock('TRV', 'Travio', 150, 2.8, 41.0)]
        }
    ].map((sector) => ({ ...sector, children: sector.children.map((child) => ({ ...child, value: child.value! * 1e9 })) }));

    signed(change: number): string {
        return `${change > 0 ? '+' : ''}${change.toFixed(1)} %`;
    }

    tileLabel = (context: TreemapTileTemplateContext<Stock>) => {
        const data = context.node.data;

        return data ? `${context.node.label} ${this.signed(data.change)}, ${data.name}, market cap ${context.formattedValue}` : `${context.node.label}, ${context.formattedValue} market cap, ${context.formattedShare} of the market`;
    };
}
