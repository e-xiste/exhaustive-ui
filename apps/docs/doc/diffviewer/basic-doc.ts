import { Component } from '@angular/core';
import { DiffViewerModule } from '@exhaustive-ui/core/diffviewer';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'basic-doc',
    standalone: true,
    imports: [DiffViewerModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                DiffViewer compares <i>oldValue</i> with <i>newValue</i> line by line and shows them side by side, with the changed words highlighted inside the modified lines. <i>oldTitle</i> and <i>newTitle</i> name the two columns. The header
                shows the number of added and removed lines, the number of changes, and buttons to move from one change to the next.
            </p>
        </app-docsectiontext>
        <div class="card">
            <p-diff-viewer [oldValue]="before" [newValue]="after" oldTitle="orders.service.ts (main)" newTitle="orders.service.ts (feature)" />
        </div>
        <app-code></app-code>
    `
})
export class BasicDoc {
    before = `import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface Order {
    id: number;
    total: number;
}

@Injectable({ providedIn: 'root' })
export class OrdersService {
    private http = inject(HttpClient);

    list() {
        return this.http.get<Order[]>('/api/orders');
    }

    total(orders: Order[]) {
        return orders.reduce((sum, order) => sum + order.total);
    }

    remove(id: number) {
        return this.http.delete('/api/orders/' + id);
    }
}
`;

    after = `import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';

export interface Order {
    id: number;
    total: number;
    status: 'open' | 'paid';
}

@Injectable({ providedIn: 'root' })
export class OrdersService {
    private http = inject(HttpClient);

    list(status?: Order['status']) {
        const params = status ? new HttpParams().set('status', status) : undefined;
        return this.http.get<Order[]>('/api/orders', { params });
    }

    total(orders: Order[]) {
        return orders.reduce((sum, order) => sum + order.total, 0);
    }
}
`;
}
