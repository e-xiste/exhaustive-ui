import { Component, signal, viewChild } from '@angular/core';
import { DockLayout, DockLayoutModule, DockLayoutState, DockPanelItem } from '@exhaustive-ui/core/docklayout';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

interface Customer {
    city: string;
    orders: number;
}

@Component({
    selector: 'ondemand-doc',
    standalone: true,
    imports: [DockLayoutModule, ButtonModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                <i>panels</i> declares panels from data, such as the open files of an editor or the records a user looks at. They share one template, <i>pDockPanelItem</i>, whose <i>let-data="data"</i> has the type of your items. When you add an item
                its panel opens; when you remove it, it goes. <i>onClose</i> tells you which one the user closed, to remove it from the data.
            </p>
            <p>
                <i>open</i> takes a place: <i>beside</i> another panel, on a <i>side</i> of it or of the whole layout, with a <i>size</i> between 0 and 1. It can be called before the panel is declared: it opens as soon as it is. Without a place, a
                panel goes back where it was, or to the largest group.
            </p>
        </app-docsectiontext>
        <div class="card">
            <div style="height: 24rem">
                <p-dock-layout #dock [panels]="open()" [layout]="layout" (onClose)="close($event.panel)" ariaLabel="Customers">
                    <ng-template pDockPanel="customers" header="Customers" [closable]="false" [movable]="false">
                        <div class="p-3 flex flex-col gap-1">
                            @for (customer of customers; track customer.id) {
                                <p-button [label]="customer.header" text severity="secondary" size="small" (onClick)="show(customer)" />
                            }
                        </div>
                    </ng-template>
                    <ng-template [pDockPanelItem]="open()" let-item let-data="data">
                        <dl class="m-0 p-4">
                            <dt class="text-muted-color">City</dt>
                            <dd class="m-0 mb-3">{{ data.city }}</dd>
                            <dt class="text-muted-color">Orders</dt>
                            <dd class="m-0">{{ data.orders }}</dd>
                        </dl>
                    </ng-template>
                </p-dock-layout>
            </div>
        </div>
        <app-code></app-code>
    `
})
export class OnDemandDoc {
    dock = viewChild.required<DockLayout>('dock');

    layout: DockLayoutState = {
        version: 1,
        root: {
            direction: 'row',
            sizes: [0.3, 0.7],
            children: [{ panels: ['customers'] }, { panels: ['nord'] }]
        }
    };

    customers: DockPanelItem<Customer>[] = [
        { id: 'nord', header: 'Atelier Nord', data: { city: 'Lille', orders: 12 } },
        { id: 'lumen', header: 'Café Lumen', data: { city: 'Lyon', orders: 31 } },
        { id: 'pavot', header: 'Studio Pavot', data: { city: 'Nantes', orders: 4 } }
    ];

    open = signal<DockPanelItem<Customer>[]>([this.customers[0]]);

    show(customer: DockPanelItem<Customer>) {
        const [other] = this.open();
        if (!this.open().includes(customer)) {
            this.open.update((open) => [...open, customer]);
        }
        this.dock().open(customer.id, other ? { beside: other.id } : { side: 'right', size: 0.7 });
    }

    close(id: string) {
        this.open.update((open) => open.filter((customer) => customer.id !== id));
    }
}
