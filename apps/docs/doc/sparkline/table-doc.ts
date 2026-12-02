import { Component } from '@angular/core';
import { SparklineModule } from '@exhaustive-ui/core/sparkline';
import { TableModule } from '@exhaustive-ui/core/table';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

interface Stock {
    symbol: string;
    price: number;
    history: number[];
    change: number[];
}

@Component({
    selector: 'table-doc',
    standalone: true,
    imports: [SparklineModule, TableModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                In a table, a sparkline shows a trend per row next to the figures. It needs no observer, no canvas and no timer: each one is a few SVG paths computed once per data change, and listens to the pointer only while the tooltip is on. The
                table below has 100 rows, one line and one bar chart each, and <i>min</i> and <i>max</i> are left to scale every row on its own.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-table [value]="stocks" [paginator]="true" [rows]="10" [tableStyle]="{ 'min-width': '32rem' }">
                <ng-template #header>
                    <tr>
                        <th>Symbol</th>
                        <th>Price</th>
                        <th>Last 30 days</th>
                        <th>Daily change</th>
                    </tr>
                </ng-template>
                <ng-template #body let-stock>
                    <tr>
                        <td>{{ stock.symbol }}</td>
                        <td>{{ stock.price }}</td>
                        <td><p-sparkline [data]="stock.history" [tooltip]="true" showMarkers="last" width="8rem" [ariaLabel]="stock.symbol + ' price'" /></td>
                        <td><p-sparkline [data]="stock.change" type="bar" width="8rem" [ariaLabel]="stock.symbol + ' daily change'" /></td>
                    </tr>
                </ng-template>
            </p-table>
        </div>
        <app-code></app-code>
    `
})
export class TableDoc {
    stocks: Stock[] = Array.from({ length: 100 }, (_, row) => {
        let seed = row + 1;
        const random = () => {
            seed = (seed * 16807) % 2147483647;

            return seed / 2147483647;
        };
        let price = 50 + random() * 150;
        const history: number[] = [];

        for (let day = 0; day < 30; day++) {
            price = Math.max(5, price + (random() - 0.48) * 6);
            history.push(Math.round(price * 100) / 100);
        }

        return {
            symbol: 'EX' + String(row + 1).padStart(3, '0'),
            price: history[history.length - 1],
            history,
            change: history.slice(-10).map((value, i, values) => (i ? Math.round((value - values[i - 1]) * 100) / 100 : 0))
        };
    });
}
