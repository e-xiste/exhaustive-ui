import { Component, signal } from '@angular/core';
import { DockLayoutLabels, DockLayoutModule, DockLayoutState } from '@exhaustive-ui/core/docklayout';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'rtl-doc',
    standalone: true,
    imports: [DockLayoutModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                In a right-to-left page the layout is mirrored: the first panel is on the right, and the arrow keys follow the screen. A saved layout only says <i>start</i> and <i>end</i>, so the same one works in both directions, while the menu and
                the announcements say left and right as the user sees them. The texts come from the Arabic translation of <i>&#64;exhaustive-ui/locale</i>, here given to <i>labels</i>.
            </p>
        </app-docsectiontext>
        <div class="card">
            <div dir="rtl" lang="ar" style="height: 24rem">
                <p-dock-layout [layout]="layout" [labels]="labels()" ariaLabel="طلبات المقهى">
                    <ng-template pDockPanel="orders" header="الطلبات">
                        <ul class="list-none m-0 p-4 flex flex-col gap-3">
                            <li>مقهى النور، 4 أكياس</li>
                            <li>مخبز الزيتون، 12 كيسًا</li>
                        </ul>
                    </ng-template>
                    <ng-template pDockPanel="details" header="التفاصيل"><p class="m-0 p-4">حبوب قهوة، 1 كغ، خصم 10% ابتداءً من 10 أكياس</p></ng-template>
                    <ng-template pDockPanel="preview" header="معاينة"><p class="m-0 p-4">فاتورة رقم 1042</p></ng-template>
                    <ng-template pDockPanel="messages" header="الرسائل"><p class="m-0 p-4">لا توجد رسائل جديدة</p></ng-template>
                </p-dock-layout>
            </div>
        </div>
        <app-code></app-code>
    `
})
export class RtlDoc {
    /** The Arabic texts, loaded with the page; an application usually sets the whole translation with provideExhaustive. */
    labels = signal<Partial<DockLayoutLabels> | undefined>(undefined);

    constructor() {
        import('@exhaustive-ui/locale/ar.json').then((file) => this.labels.set(file.default.ar.dockLayout as Partial<DockLayoutLabels>));
    }

    layout: DockLayoutState = {
        version: 1,
        root: {
            direction: 'row',
            sizes: [0.3, 0.4, 0.3],
            children: [{ panels: ['orders'] }, { panels: ['details', 'messages'] }, { panels: ['preview'] }]
        }
    };
}
