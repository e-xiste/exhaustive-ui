# Angular Dock Layout Component

DockLayout is a workspace whose panels the user arranges: tabs, splits, floating windows, minimized and maximized panels, with the pointer, by touch or with the keyboard. The content of a panel is kept when it moves, and the layout is plain JSON to save and restore.

## Basic

Each panel is an ng-template with pDockPanel , its identifier, and a header . layout says where the panels are: a row or a column of children with their sizes , down to groups of panels . It is plain JSON, and with [(layout)] it follows what the user does. DockLayout fills the height of its container, so give the container one. Drag a tab to a side of a group to split it, to its middle or to its tabs to join it, or to an edge of the whole layout. Drag a separator to resize, or double-click it to share the room equally. The menu of each group does the same without dragging. The content of a panel is created when it is first shown, then kept wherever the panel goes: the text in its fields, its scroll position and an iframe are still there after a move.

```typescript
import { Component, signal } from '@angular/core';
import { DockLayoutModule, DockLayoutState } from '@exhaustive-ui/core/docklayout';
import { TextareaModule } from '@exhaustive-ui/core/textarea';

@Component({
    template: `
        <div class="card">
            <div style="height: 26rem">
                <p-dock-layout [(layout)]="layout" ariaLabel="Orders">
                    <ng-template pDockPanel="orders" header="Orders">
                        <ul class="list-none m-0 p-4 flex flex-col gap-3">
                            @for (order of orders; track order.id) {
                                <li class="flex justify-between gap-4">
                                    <span>{{ order.customer }}</span
                                    ><span class="text-muted-color">{{ order.status }}</span>
                                </li>
                            }
                        </ul>
                    </ng-template>
                    <ng-template pDockPanel="notes" header="Notes">
                        <div class="p-4">
                            <label for="dock-basic-note" class="block mb-2">Note for the driver</label>
                            <textarea pTextarea id="dock-basic-note" rows="4" class="w-full" placeholder="Move this panel: your text stays"></textarea>
                        </div>
                    </ng-template>
                    <ng-template pDockPanel="customer" header="Customer"><p class="m-0 p-4">Atelier Nord, 12 orders since March.</p></ng-template>
                    <ng-template pDockPanel="history" header="History"><p class="m-0 p-4">Packed at 9:40, picked up at 11:15.</p></ng-template>
                </p-dock-layout>
            </div>
        </div>
    `,
    standalone: true,
    imports: [DockLayoutModule, TextareaModule]
})
export class DocklayoutBasicDemo {
    layout = signal<DockLayoutState | undefined>({
        version: 1,
        root: {
            direction: 'row',
            sizes: [0.4, 0.6],
            children: [
                { panels: ['orders'] },
                {
                    direction: 'column',
                    sizes: [0.6, 0.4],
                    children: [{ panels: ['notes', 'customer'] }, { panels: ['history'] }]
                }
            ]
        }
    });

    orders = [
        { id: 1042, customer: 'Atelier Nord', status: 'On its way' },
        { id: 1043, customer: 'Café Lumen', status: 'Packed' },
        { id: 1044, customer: 'Studio Pavot', status: 'Waiting' }
    ];
}
```

## Code Workspace

A shop edits its order form. The files open as tabs from the list, a mark shows those with changes, and a problem opens its file on the right line. The preview works, and follows the prices written in pricing.ts . Each editor is a CodeEditor : move one to another group, and its text, its scroll position and its undo history go with it. The choice of layouts, the list of panels and the button that saves belong to the page. They only read and write layout , and call open and close .

```typescript
import { CurrencyPipe } from '@angular/common';
import { afterNextRender, Component, computed, inject, Injector, signal, viewChild, viewChildren } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MenuItem } from '@exhaustive-ui/core/api';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { CodeEditor, CodeEditorDiagnostic, CodeEditorModule } from '@exhaustive-ui/core/codeeditor';
import { DockLayout, DockLayoutChangeEvent, DockLayoutModule, DockLayoutState, DockPanelItem } from '@exhaustive-ui/core/docklayout';
import { MenuModule } from '@exhaustive-ui/core/menu';
import { SelectModule } from '@exhaustive-ui/core/select';
import { check } from '@exhaustive-ui/icons/round';

interface SourceFile {
    name: string;
    language: string;
}

interface Problem extends CodeEditorDiagnostic {
    file: string;
    line: number;
}

const LAYOUTS: Record<string, DockLayoutState> = {
    Code: {
        version: 1,
        root: {
            direction: 'row',
            sizes: [0.19, 0.55, 0.26],
            children: [
                { panels: ['files', 'changes'] },
                {
                    direction: 'column',
                    sizes: [0.68, 0.32],
                    children: [{ panels: ['order-form.ts', 'order-form.html'] }, { panels: ['console', 'problems'] }]
                },
                { panels: ['preview'] }
            ]
        },
        closed: ['order-form.css', 'pricing.ts']
    },
    'Code and preview': {
        version: 1,
        root: {
            direction: 'row',
            sizes: [0.55, 0.45],
            children: [
                { panels: ['order-form.html', 'order-form.css', 'order-form.ts'] },
                {
                    direction: 'column',
                    sizes: [0.68, 0.32],
                    children: [{ panels: ['preview'] }, { panels: ['console'] }]
                }
            ]
        },
        closed: ['files', 'changes', 'pricing.ts', 'problems']
    },
    Focus: {
        version: 1,
        root: {
            direction: 'row',
            sizes: [0.2, 0.8],
            children: [{ panels: ['files'] }, { panels: ['order-form.ts', 'order-form.html', 'pricing.ts', 'preview'] }]
        },
        closed: ['changes', 'order-form.css', 'console', 'problems']
    }
};

/** What the editors show at first. */
const SOURCES: Record<string, string> = {
    'order-form.ts': `import { CurrencyPipe } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { Button } from '@exhaustive-ui/core/button';
import { orderTotal } from './pricing';

@Component({
  imports: [Button, CurrencyPipe],
  templateUrl: './order-form.html',
  styleUrl: './order-form.css'
})
export class OrderForm {
  private coupon = '';

  readonly quantity = signal(2);
  readonly total = computed(() => orderTotal(this.quantity()));

  change(event: Event) {
    this.quantity.set((event.target as HTMLInputElement).valueAsNumber);
  }

  place(event: Event) {
    event.preventDefault();
    console.log('order placed', this.total());
  }
}`,
    'order-form.html': `<form class="order" (submit)="place($event)">
  <img src="/beans.webp" width="64" height="64">

  <label for="quantity">Quantity</label>
  <input
    id="quantity"
    type="number"
    min="1"
    [value]="quantity()"
    (input)="change($event)"
  >

  <p class="total">{{ total() | currency: 'EUR' }}</p>
  <p-button type="submit" label="Place the order" />
</form>`,
    'order-form.css': `.order {
  display: grid;
  gap: 1rem;
  max-width: 20rem;
}

.total {
  font-size: 1.5rem;
  font-weight: 600;
}`,
    'pricing.ts': `const UNIT_PRICE = 12.5;
const BULK_FROM = 10;
const BULK_RATE = 0.9;

/** Total in euros, with 10% off from 10 bags. */
export function orderTotal(quantity: number): number {
  const total = quantity * UNIT_PRICE;
  return quantity >= BULK_FROM ? total * BULK_RATE : total;
}`
};

@Component({
    template: `
        <div class="card">
            <div class="flex flex-wrap items-center gap-2 mb-3">
                <label for="dock-workspace-layout" class="p-hidden-accessible">Layout</label>
                <p-select inputId="dock-workspace-layout" [options]="layoutNames()" [ngModel]="layoutName()" (ngModelChange)="choose($event)" size="small" class="w-48" />
                <p-menu #menu [model]="panelItems()" popup appendTo="body" />
                <button type="button" pButton size="small" severity="secondary" outlined aria-haspopup="menu" (click)="menu.toggle($event)"><span pButtonLabel>Panels</span></button>
                <p-button label="Save layout" size="small" severity="secondary" outlined (onClick)="save()" />
                <span class="text-sm text-muted-color" role="status">{{ status() }}</span>
            </div>
            <div style="height: 40rem">
                <p-dock-layout #dock [(layout)]="layout" [panels]="editors()" (onLayoutChange)="changed($event)" ariaLabel="Order form workspace">
                    <ng-template pDockPanel="files" header="Files">
                        <ul class="list-none m-0 p-2">
                            @for (file of files; track file.name) {
                                <li>
                                    <button type="button" class="dock-row" [attr.aria-current]="dock.activePanel() === file.name ? 'true' : null" (click)="open(file.name)">{{ file.name }}</button>
                                </li>
                            }
                        </ul>
                    </ng-template>
                    <ng-template pDockPanel="changes" header="Changes">
                        <ul class="list-none m-0 p-2">
                            @for (name of changes(); track name) {
                                <li>
                                    <button type="button" class="dock-row" (click)="open(name)">{{ name }}</button>
                                </li>
                            } @empty {
                                <li class="p-2 text-muted-color">No change yet</li>
                            }
                        </ul>
                    </ng-template>
                    <ng-template [pDockPanelItem]="editors()" let-file let-data="data">
                        <p-code-editor
                            [ariaLabel]="file.id"
                            [value]="sources()[file.id]"
                            (valueChange)="edit(file.id, $event)"
                            [language]="data.language"
                            [diagnostics]="problemsOf(file.id)"
                            [showProblems]="false"
                            [showToolbar]="false"
                            [showStatusBar]="false"
                            [dt]="editorTokens"
                            height="100%"
                        />
                    </ng-template>
                    <ng-template pDockPanel="preview" header="Preview" [minSize]="{ width: 200, height: 160 }">
                        <form class="p-5 flex flex-col gap-4" style="max-width: 22rem" (ngSubmit)="order()">
                            <div>
                                <div class="font-semibold">Coffee beans, 1 kg</div>
                                <div class="text-muted-color">{{ price() | currency: 'EUR' }} each</div>
                            </div>
                            <div class="flex items-center gap-2" role="group" aria-label="Quantity">
                                <span class="flex-1">Quantity</span>
                                <p-button label="−" ariaLabel="Decrease" size="small" severity="secondary" outlined [disabled]="quantity() < 2" (onClick)="quantity.set(quantity() - 1)" />
                                <output class="w-8 text-center">{{ quantity() }}</output>
                                <p-button label="+" ariaLabel="Increase" size="small" severity="secondary" outlined (onClick)="quantity.set(quantity() + 1)" />
                            </div>
                            <div class="flex items-baseline justify-between">
                                <span>Total</span><span class="text-2xl font-semibold">{{ total() | currency: 'EUR' }}</span>
                            </div>
                            @if (quantity() >= 10) {
                                <div class="text-muted-color">10% off from 10 bags</div>
                            }
                            <p-button type="submit" label="Place the order" fluid />
                        </form>
                    </ng-template>
                    <ng-template pDockPanel="console" header="Console">
                        <div class="flex items-start">
                            <div class="flex-1 p-3 font-mono text-sm">
                                @for (line of log(); track $index) {
                                    <div>{{ line }}</div>
                                }
                            </div>
                            <p-button label="Clear" size="small" text severity="secondary" (onClick)="log.set([])" class="m-2" />
                        </div>
                    </ng-template>
                    <ng-template pDockPanel="problems" header="Problems" [badge]="problems().length || null">
                        <ul class="list-none m-0 p-2">
                            @for (problem of problems(); track problem.file) {
                                <li>
                                    <button type="button" class="dock-row" (click)="open(problem.file, problem.line)">
                                        {{ problem.message }} <span class="text-muted-color">{{ problem.file }}, line {{ problem.line }}</span>
                                    </button>
                                </li>
                            } @empty {
                                <li class="p-2 text-muted-color">No problem</li>
                            }
                        </ul>
                    </ng-template>
                </p-dock-layout>
            </div>
        </div>
    `,
    standalone: true,
    imports: [DockLayoutModule, CodeEditorModule, ButtonModule, MenuModule, SelectModule, FormsModule, CurrencyPipe]
})
export class DocklayoutWorkspaceDemo {
    injector = inject(Injector);

    dock = viewChild.required<DockLayout>('dock');

    codeEditors = viewChildren(CodeEditor);

    files: SourceFile[] = [
        { name: 'order-form.ts', language: 'typescript' },
        { name: 'order-form.html', language: 'html' },
        { name: 'order-form.css', language: 'css' },
        { name: 'pricing.ts', language: 'typescript' }
    ];

    /** The group already has a border. */
    editorTokens = { borderColor: 'transparent', hoverBorderColor: 'transparent', focusBorderColor: 'transparent', borderRadius: '0', shadow: 'none' };

    sources = signal(SOURCES);

    changes = computed(() => this.files.map((file) => file.name).filter((name) => this.sources()[name] !== SOURCES[name]));

    editors = computed<DockPanelItem<SourceFile>[]>(() => this.files.map((file) => ({ id: file.name, header: file.name, unsaved: this.changes().includes(file.name), minSize: 200, data: file })));

    layout = signal<DockLayoutState | undefined>(LAYOUTS['Code']);

    layoutName = signal('Code');

    mine = signal<DockLayoutState | undefined>(undefined);

    layoutNames = computed(() => [...Object.keys(LAYOUTS), ...(this.mine() ? ['My layout'] : []), ...(this.layoutName() === 'Modified' ? ['Modified'] : [])]);

    status = signal('');

    panelItems = computed<MenuItem[]>(() => {
        const dock = this.dock();
        const names: Record<string, string> = { files: 'Files', changes: 'Changes', preview: 'Preview', console: 'Console', problems: 'Problems' };
        return [...Object.keys(names), ...this.files.map((file) => file.name)].map((id) => ({
            label: `${dock.isOpen(id) ? 'Close' : 'Open'} ${names[id] ?? id}`,
            icon: dock.isOpen(id) ? check : undefined,
            command: () => (dock.isOpen(id) ? dock.close(id) : dock.open(id))
        }));
    });

    quantity = signal(2);

    price = computed(() => Number(/UNIT_PRICE = ([\d.]+)/.exec(this.sources()['pricing.ts'])?.[1] ?? 0));

    total = computed(() => this.quantity() * this.price() * (this.quantity() >= 10 ? 0.9 : 1));

    log = signal(['Application bundle generation complete.', 'Local: http://localhost:4200/']);

    /** Stands for a linter: an application gives its own problems to the editors and to the list. */
    problems = computed<Problem[]>(() => {
        const problems: Problem[] = [];
        const add = (file: string, pattern: RegExp, message: string) => {
            const found = pattern.exec(this.sources()[file]);
            if (found) {
                const line = this.sources()[file].slice(0, found.index).split('\n').length;
                problems.push({ file, line, from: found.index, to: found.index + found[0].length, severity: 'warning', message });
            }
        };
        if (!this.sources()['order-form.ts'].includes('this.coupon')) {
            add('order-form.ts', /coupon/, 'coupon is declared but never read.');
        }
        add('order-form.html', /<img(?![^>]*alt=)[^>]*>/, 'The image has no alternative text.');
        return problems;
    });

    problemLists = computed(() => new Map(this.files.map((file) => [file.name, this.problems().filter((problem) => problem.file === file.name)])));

    problemsOf(name: string) {
        return this.problemLists().get(name);
    }

    edit(name: string, value: string) {
        this.sources.update((sources) => ({ ...sources, [name]: value }));
    }

    open(name: string, line?: number) {
        this.dock().open(name, { beside: this.files.find((file) => file.name !== name && this.dock().isOpen(file.name))?.name });
        if (line) {
            // the editor of a file that was closed exists after the next render
            afterNextRender(
                () =>
                    this.codeEditors()
                        .find((editor) => editor.ariaLabel() === name)
                        ?.goTo(line),
                { injector: this.injector }
            );
        }
    }

    order() {
        this.log.update((log) => [...log, `order placed ${this.total().toFixed(2)}`]);
    }

    choose(name: string) {
        this.layoutName.set(name);
        this.layout.set(name === 'My layout' ? this.mine() : (LAYOUTS[name] ?? this.layout()));
    }

    changed(event: DockLayoutChangeEvent) {
        if (event.action !== 'activate') {
            this.layoutName.set('Modified');
        }
    }

    save() {
        this.mine.set(this.layout());
        this.layoutName.set('My layout');
        this.status.set('Layout saved');
    }
}
```

## Panels on Demand

panels declares panels from data, such as the open files of an editor or the records a user looks at. They share one template, pDockPanelItem , whose let-data="data" has the type of your items. When you add an item its panel opens; when you remove it, it goes. onClose tells you which one the user closed, to remove it from the data. open takes a place: beside another panel, on a side of it or of the whole layout, with a size between 0 and 1. It can be called before the panel is declared: it opens as soon as it is. Without a place, a panel goes back where it was, or to the largest group.

```typescript
import { Component, signal, viewChild } from '@angular/core';
import { DockLayout, DockLayoutModule, DockLayoutState, DockPanelItem } from '@exhaustive-ui/core/docklayout';
import { ButtonModule } from '@exhaustive-ui/core/button';

interface Customer {
    city: string;
    orders: number;
}

@Component({
    template: `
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
    `,
    standalone: true,
    imports: [DockLayoutModule, ButtonModule]
})
export class DocklayoutOndemandDemo {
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
```

## Unsaved Changes and Closing

unsaved puts a mark on the tab, read as "Unsaved changes". onBeforeClose is emitted before a panel closes, from its button, the Delete key or the close method: call preventDefault() to keep it open, or waitUntil(promise) to ask first. The panel closes when the promise gives true , and stays open for anything else, a rejection included. A second request during the wait gets the same answer. A promise that never settles leaves the panel open and waiting, and it cannot be closed any more: if yours depends on the network, give it a time limit. An answer that comes after the panel is gone, or after it became impossible to close, does nothing. reset and a new value of layout do not ask. A panel with [closable]="false" has no close button, and nothing closes it. badge adds a short text to the tab, such as a count.

```typescript
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DockLayoutBeforeCloseEvent, DockLayoutModule, DockLayoutState } from '@exhaustive-ui/core/docklayout';
import { ConfirmationService } from '@exhaustive-ui/core/api';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { ConfirmDialogModule } from '@exhaustive-ui/core/confirmdialog';
import { TextareaModule } from '@exhaustive-ui/core/textarea';

@Component({
    template: `
        <div class="card">
            <p-confirm-dialog key="dock-unsaved" />
            <div style="height: 20rem">
                <p-dock-layout [layout]="layout" (onBeforeClose)="confirm($event)" ariaLabel="Letters">
                    <ng-template pDockPanel="letter" header="Letter" [unsaved]="letter() !== saved()">
                        <div class="p-4 flex flex-col items-start gap-3">
                            <label for="dock-unsaved-text">Text of the letter</label>
                            <textarea pTextarea id="dock-unsaved-text" rows="4" class="w-full" [ngModel]="letter()" (ngModelChange)="letter.set($event)"></textarea>
                            <p-button label="Save" size="small" [disabled]="letter() === saved()" (onClick)="saved.set(letter())" />
                        </div>
                    </ng-template>
                    <ng-template pDockPanel="comments" header="Comments" [badge]="2"><p class="m-0 p-4">Two comments from Nour.</p></ng-template>
                    <ng-template pDockPanel="address" header="Address" [closable]="false"><p class="m-0 p-4">3 quai du Port, Nantes</p></ng-template>
                </p-dock-layout>
            </div>
        </div>
    `,
    standalone: true,
    imports: [DockLayoutModule, FormsModule, ButtonModule, ConfirmDialogModule, TextareaModule],
    providers: [ConfirmationService]
})
export class DocklayoutUnsavedDemo {
    confirmation = inject(ConfirmationService);

    saved = signal('Dear customer,');

    letter = signal('Dear customer, your order is ready.');

    layout: DockLayoutState = {
        version: 1,
        root: {
            direction: 'row',
            sizes: [0.6, 0.4],
            children: [{ panels: ['letter'] }, { panels: ['comments', 'address'] }]
        }
    };

    confirm(event: DockLayoutBeforeCloseEvent) {
        if (event.panel !== 'letter' || this.letter() === this.saved()) {
            return;
        }
        event.waitUntil(
            new Promise<boolean>((resolve) =>
                this.confirmation.confirm({
                    key: 'dock-unsaved',
                    header: 'Close the letter?',
                    message: 'Your changes are not saved.',
                    acceptLabel: 'Close without saving',
                    rejectLabel: 'Keep editing',
                    accept: () => resolve(true),
                    reject: () => resolve(false)
                })
            )
        );
    }
}
```

## Save and Restore

With stateKey , the layout is kept in the session storage of the browser, or in the local storage with stateStorage="local" , and restored with the page: sizes, active tabs, floating windows, minimized and closed panels. Move something here, then reload. To save it elsewhere, store the value of layout and give it back later. onLayoutChange is emitted once per action, at the end of a drag, with the layout and the action : activate , a tab that comes in front, is one you may want to skip. reset goes back to the first layout the application gave. It closes the panels that this layout closes, and so does a new value of layout , without onBeforeClose : ask before you call it if there can be unsaved changes. A saved layout can be older than the application. A panel it does not mention opens in the largest group, so a new panel is never hidden; a panel that no longer exists is left out, and its place kept in case it comes back. Duplicates, sizes that are not positive numbers and anything that is not a layout are ignored without an error. The panels can also come later than the layout, when they depend on a request for example. In any order, each one finds its place, its size and its tab, and what is saved in the meantime is complete. If the user moves something before, what is missing stays where it was, except in a group that is moved as a whole: all its panels go with it. The places of 200 missing panels are kept; past that, the oldest are forgotten. When stateKey changes, the layout saved under the new key is loaded, or the first layout the application gave if there is none. A page rendered on the server shows that first layout until the browser reads the saved one.

```typescript
import { Component, viewChild } from '@angular/core';
import { DockLayout, DockLayoutModule, DockLayoutState } from '@exhaustive-ui/core/docklayout';
import { ButtonModule } from '@exhaustive-ui/core/button';

@Component({
    template: `
        <div class="card">
            <p-button label="Reset the layout" size="small" severity="secondary" (onClick)="dock().reset()" class="block mb-4" />
            <div style="height: 20rem">
                <p-dock-layout #dock [layout]="layout" stateKey="dock-layout-demo" stateStorage="local" ariaLabel="Saved workspace">
                    <ng-template pDockPanel="inbox" header="Inbox"><p class="m-0 p-4">Four new messages</p></ng-template>
                    <ng-template pDockPanel="message" header="Message"><p class="m-0 p-4">The parcel arrived this morning, thank you.</p></ng-template>
                    <ng-template pDockPanel="contact" header="Contact"><p class="m-0 p-4">Nour Haddad, Café Lumen</p></ng-template>
                </p-dock-layout>
            </div>
        </div>
    `,
    standalone: true,
    imports: [DockLayoutModule, ButtonModule]
})
export class DocklayoutSaveDemo {
    dock = viewChild.required<DockLayout>('dock');

    layout: DockLayoutState = {
        version: 1,
        root: {
            direction: 'row',
            sizes: [0.25, 0.5, 0.25],
            children: [{ panels: ['inbox'] }, { panels: ['message'] }, { panels: ['contact'] }]
        }
    };
}
```

## Preset Layouts

A preset is a layout like any other: write it to layout , and the panels go to their new places with their content. List the panels that a preset leaves out in closed ; the others would open. The panels it closes are closed at once, without onBeforeClose . The choice of presets belongs to your application, so it uses your own controls.

```typescript
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DockLayoutChangeEvent, DockLayoutModule, DockLayoutState } from '@exhaustive-ui/core/docklayout';
import { SelectButtonModule } from '@exhaustive-ui/core/selectbutton';

@Component({
    template: `
        <div class="card">
            <p-select-button [options]="names" [ngModel]="preset()" (ngModelChange)="choose($event)" [allowEmpty]="false" ariaLabelledBy="dock-presets" class="mb-4" />
            <span id="dock-presets" class="p-hidden-accessible">Layout</span>
            <div style="height: 22rem">
                <p-dock-layout [(layout)]="layout" (onLayoutChange)="changed($event)" ariaLabel="Photo editor">
                    <ng-template pDockPanel="photo" header="Photo" [closable]="false"><p class="m-0 p-4">harbour.jpg, 4032 x 3024</p></ng-template>
                    <ng-template pDockPanel="adjust" header="Adjust"><p class="m-0 p-4">Light, contrast and color</p></ng-template>
                    <ng-template pDockPanel="library" header="Library"><p class="m-0 p-4">128 photos</p></ng-template>
                    <ng-template pDockPanel="info" header="Information"><p class="m-0 p-4">Taken on 4 May, 1/250 s, f/8</p></ng-template>
                </p-dock-layout>
            </div>
        </div>
    `,
    standalone: true,
    imports: [DockLayoutModule, FormsModule, SelectButtonModule]
})
export class DocklayoutPresetsDemo {
    presets: Record<string, DockLayoutState> = {
        Sort: {
            version: 1,
            root: {
                direction: 'column',
                sizes: [0.6, 0.4],
                children: [
                    {
                        direction: 'row',
                        sizes: [0.7, 0.3],
                        children: [{ panels: ['photo'] }, { panels: ['info'] }]
                    },
                    { panels: ['library'] }
                ]
            },
            closed: ['adjust']
        },
        Edit: {
            version: 1,
            root: {
                direction: 'row',
                sizes: [0.7, 0.3],
                children: [{ panels: ['photo'] }, { panels: ['adjust', 'info'] }]
            },
            minimized: [{ panel: 'library', side: 'bottom' }]
        },
        View: { version: 1, root: { panels: ['photo'] }, closed: ['adjust', 'library', 'info'] }
    };

    names = Object.keys(this.presets);

    preset = signal<string | null>('Sort');

    layout = signal<DockLayoutState | undefined>(this.presets['Sort']);

    choose(name: string) {
        this.preset.set(name);
        this.layout.set(this.presets[name]);
    }

    changed(event: DockLayoutChangeEvent) {
        // a tab in front does not make it another layout
        if (event.action !== 'activate') {
            this.preset.set(null);
        }
    }
}
```

## Locked

locked fixes the arrangement: nothing can be moved, floated, minimized or resized, with the pointer, the keyboard or the methods. Tabs, closing and maximizing keep working. Add resizable to let the separators move, as here. For a single panel, [movable]="false" keeps it in its group and [closable]="false" keeps it open. [floatable]="false" , [minimizable]="false" and [maximizable]="false" remove these actions from the whole layout.

```typescript
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DockLayoutModule, DockLayoutState } from '@exhaustive-ui/core/docklayout';
import { ToggleSwitchModule } from '@exhaustive-ui/core/toggleswitch';

@Component({
    template: `
        <div class="card">
            <div class="flex items-center gap-2 mb-4">
                <p-toggle-switch inputId="dock-locked" [ngModel]="locked()" (ngModelChange)="locked.set($event)" />
                <label for="dock-locked">Locked</label>
            </div>
            <div style="height: 18rem">
                <p-dock-layout [layout]="layout" [locked]="locked()" resizable ariaLabel="Checkout desk">
                    <ng-template pDockPanel="basket" header="Basket" [closable]="false"><p class="m-0 p-4">3 articles, 48.20 €</p></ng-template>
                    <ng-template pDockPanel="payment" header="Payment" [closable]="false"><p class="m-0 p-4">Card or cash</p></ng-template>
                    <ng-template pDockPanel="receipt" header="Receipt"><p class="m-0 p-4">Printed after the payment</p></ng-template>
                </p-dock-layout>
            </div>
        </div>
    `,
    standalone: true,
    imports: [DockLayoutModule, FormsModule, ToggleSwitchModule]
})
export class DocklayoutLockedDemo {
    locked = signal(true);

    layout: DockLayoutState = {
        version: 1,
        root: {
            direction: 'row',
            sizes: [0.5, 0.5],
            children: [{ panels: ['basket'] }, { panels: ['payment', 'receipt'] }]
        }
    };
}
```

## Floating Windows

Open in a floating window in the menu of a group takes a panel out of the layout, and so does the float method, with a position and a size in pixels. Drag its header to move the window, its corner to resize it, and a tab to dock it somewhere. Dock the window puts its panels back where they were. Move to the next group goes through the windows too, after the docked groups. A window stays inside the layout and within reach when the layout shrinks. The one that is used last is in front. minSize sets the smallest size of a panel, docked or floating.

```typescript
import { Component, viewChild } from '@angular/core';
import { DockLayout, DockLayoutModule, DockLayoutState } from '@exhaustive-ui/core/docklayout';
import { ButtonModule } from '@exhaustive-ui/core/button';

@Component({
    template: `
        <div class="card">
            <p-button label="Float the palette" size="small" severity="secondary" (onClick)="dock().float('palette', { x: 60, y: 70, width: 260, height: 180 })" class="block mb-4" />
            <div style="height: 24rem">
                <p-dock-layout #dock [layout]="layout" ariaLabel="Drawing">
                    <ng-template pDockPanel="canvas" header="Drawing" [closable]="false"><p class="m-0 p-4">Poster, A2, 300 dpi</p></ng-template>
                    <ng-template pDockPanel="palette" header="Palette" [minSize]="{ width: 200, height: 120 }"><p class="m-0 p-4">Twelve colors from the brand</p></ng-template>
                    <ng-template pDockPanel="layers" header="Layers"><p class="m-0 p-4">Title, photo, background</p></ng-template>
                </p-dock-layout>
            </div>
        </div>
    `,
    standalone: true,
    imports: [DockLayoutModule, ButtonModule]
})
export class DocklayoutFloatingDemo {
    dock = viewChild.required<DockLayout>('dock');

    layout: DockLayoutState = {
        version: 1,
        root: {
            direction: 'row',
            sizes: [0.7, 0.3],
            children: [{ panels: ['canvas'] }, { panels: ['palette'] }]
        },
        floating: [{ panels: ['layers'], x: 120, y: 90, width: 280, height: 170 }]
    };
}
```

## Minimize and Maximize

Minimize to the edge , or the minimize method, leaves only the name of a panel on the nearest edge. Its button shows the panel over the layout, until you press Escape or go elsewhere; Keep open docks it where it was, and the cross, or Delete on its button, closes it. The three edges are start , end and bottom . Maximize gives the whole layout to a group, until Restore size or Escape. The other panels stay as they are behind it, with their content, and nothing in them can take the focus.

```typescript
import { Component, viewChild } from '@angular/core';
import { DockLayout, DockLayoutModule, DockLayoutState } from '@exhaustive-ui/core/docklayout';
import { ButtonModule } from '@exhaustive-ui/core/button';

@Component({
    template: `
        <div class="card">
            <p-button label="Maximize the map" size="small" severity="secondary" (onClick)="dock().maximize('map')" class="block mb-4" />
            <div style="height: 24rem">
                <p-dock-layout #dock [layout]="layout" ariaLabel="Deliveries">
                    <ng-template pDockPanel="map" header="Map"><p class="m-0 p-4">14 deliveries around Lyon</p></ng-template>
                    <ng-template pDockPanel="drivers" header="Drivers"><p class="m-0 p-4">Ana, Karim and Lise are on the road.</p></ng-template>
                    <ng-template pDockPanel="messages" header="Messages" [badge]="3"><p class="m-0 p-4">Three messages from Karim</p></ng-template>
                    <ng-template pDockPanel="log" header="Log"><p class="m-0 p-4">11:15 parcel 1042 picked up</p></ng-template>
                </p-dock-layout>
            </div>
        </div>
    `,
    standalone: true,
    imports: [DockLayoutModule, ButtonModule]
})
export class DocklayoutMinimizedDemo {
    dock = viewChild.required<DockLayout>('dock');

    layout: DockLayoutState = {
        version: 1,
        root: {
            direction: 'row',
            sizes: [0.7, 0.3],
            children: [{ panels: ['map'] }, { panels: ['drivers'] }]
        },
        minimized: [
            { panel: 'messages', side: 'end' },
            { panel: 'log', side: 'bottom' }
        ]
    };
}
```

## Small Screens

Below stackBelow , 576 pixels by default, every open panel is a tab of a single group: splits would be too narrow to use. It is the width of the component that counts, not the one of the screen. The layout itself does not change, so it comes back when there is room again, with the panel used last in front. stackBelow="0" never does it. Panels can be closed there, with the button or the Delete key, but not moved: the menu of the group is not shown. The server does not know the width. A page it renders shows the splits first, then the single group as soon as the page runs on a small screen. If that matters, render the layout in the browser only, with @defer and a placeholder of the same height. With a finger, a swipe scrolls the tabs, and a long press takes one to move it. Tabs that do not fit scroll too, and the active one is always in view.

```typescript
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DockLayoutModule, DockLayoutState } from '@exhaustive-ui/core/docklayout';
import { ToggleSwitchModule } from '@exhaustive-ui/core/toggleswitch';

@Component({
    template: `
        <div class="card">
            <div class="flex items-center gap-2 mb-4">
                <p-toggle-switch inputId="dock-narrow" [ngModel]="narrow()" (ngModelChange)="narrow.set($event)" />
                <label for="dock-narrow">As on a phone</label>
            </div>
            <div style="height: 22rem" [style.max-width]="narrow() ? '22rem' : null">
                <p-dock-layout [layout]="layout" ariaLabel="Recipe">
                    <ng-template pDockPanel="recipe" header="Recipe"><p class="m-0 p-4">Lemon tart, for eight people</p></ng-template>
                    <ng-template pDockPanel="ingredients" header="Ingredients"><p class="m-0 p-4">4 lemons, 5 eggs, 150 g of sugar</p></ng-template>
                    <ng-template pDockPanel="timer" header="Timer"><p class="m-0 p-4">Bake for 25 minutes</p></ng-template>
                </p-dock-layout>
            </div>
        </div>
    `,
    standalone: true,
    imports: [DockLayoutModule, FormsModule, ToggleSwitchModule]
})
export class DocklayoutResponsiveDemo {
    narrow = signal(true);

    layout: DockLayoutState = {
        version: 1,
        root: {
            direction: 'row',
            sizes: [0.6, 0.4],
            children: [
                { panels: ['recipe'] },
                {
                    direction: 'column',
                    sizes: [0.5, 0.5],
                    children: [{ panels: ['ingredients'] }, { panels: ['timer'] }]
                }
            ]
        }
    };
}
```

## Right to Left

In a right-to-left page the layout is mirrored: the first panel is on the right, and the arrow keys follow the screen. A saved layout only says start and end , so the same one works in both directions, while the menu and the announcements say left and right as the user sees them. The texts come from the Arabic translation of @exhaustive-ui/locale , here given to labels .

```typescript
import { Component, signal } from '@angular/core';
import { DockLayoutLabels, DockLayoutModule, DockLayoutState } from '@exhaustive-ui/core/docklayout';

@Component({
    template: `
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
    `,
    standalone: true,
    imports: [DockLayoutModule]
})
export class DocklayoutRtlDemo {
    /** The Arabic texts, loaded with the page; an application usually sets the whole translation with provideExhaustive. */
    labels = signal<Partial<DockLayoutLabels> | undefined>(undefined);

    layout: DockLayoutState = {
        version: 1,
        root: {
            direction: 'row',
            sizes: [0.3, 0.4, 0.3],
            children: [{ panels: ['orders'] }, { panels: ['details', 'messages'] }, { panels: ['preview'] }]
        }
    };

    constructor() {
        import('@exhaustive-ui/locale/ar.json').then((file) => this.labels.set(file.default.ar.dockLayout as Partial<DockLayoutLabels>));
    }
}
```

## Which One to Choose

Three components arrange content in an area. See also DashboardGrid and Splitter . DashboardGrid , for widgets on a page that grows and scrolls: tiles of a set height on columns, that the user can move and resize. Splitter , with Tabs if needed, for a fixed split: you decide which panels are there and where, and the user only changes their sizes. DockLayout , when the user arranges the panels of a workspace that fills its area: tabs, splits, floating windows and minimized panels, saved for the next visit. Do not confuse it with Dock : Dock is a bar of icons that opens applications or pages, DockLayout arranges the panels of a workspace.

## Theming and Templates

Every color, size and radius is a design token, in light and dark: group , header , tab , separator , dropIndicator , rail and others. Change them for the whole application in your preset, or for one layout with dt , as here. gap sets the space between the groups, in pixels. The #header template draws the tabs, with the text, the panel , active , unsaved and badge as context; headerTemplate does it for one panel. A tab is a button: put text and icons in it, not other controls.

```typescript
import { Component } from '@angular/core';
import { DockLayoutModule, DockLayoutState } from '@exhaustive-ui/core/docklayout';

@Component({
    template: `
        <div class="card">
            <div style="height: 20rem">
                <p-dock-layout [layout]="layout" [dt]="tokens" [gap]="12" ariaLabel="Themed workspace">
                    <ng-template #header let-header let-active="active">
                        <span>{{ header }}</span>
                        @if (active) {
                            <span aria-hidden="true">·</span>
                        }
                    </ng-template>
                    <ng-template pDockPanel="agenda" header="Agenda"><p class="m-0 p-4">Two visits today</p></ng-template>
                    <ng-template pDockPanel="visits" header="Visits"><p class="m-0 p-4">Café Lumen at 10:00</p></ng-template>
                    <ng-template pDockPanel="report" header="Report"><p class="m-0 p-4">Due on Friday</p></ng-template>
                </p-dock-layout>
            </div>
        </div>
    `,
    standalone: true,
    imports: [DockLayoutModule]
})
export class DocklayoutThemingDemo {
    layout: DockLayoutState = {
        version: 1,
        root: {
            direction: 'row',
            sizes: [0.5, 0.5],
            children: [{ panels: ['agenda', 'visits'] }, { panels: ['report'] }]
        }
    };

    tokens = {
        group: { borderRadius: '14px' },
        header: { height: '2.75rem' },
        tab: { fontSize: '0.875rem', padding: '0 1.125rem' },
        colorScheme: {
            light: { header: { background: '{surface.100}' } },
            dark: { header: { background: '{surface.800}' } }
        }
    };
}
```

## Accessibility

Screen Reader Each group has the group role and the name of its active panel. Its tabs are a tablist , and each panel is a tabpanel named by its tab. A separator has the separator role, a name made of the two panels it divides, and its position as a percentage. Name the layout itself with ariaLabel or ariaLabelledBy : it is then a region of the page. Everything the pointer does has an equivalent in the menu of the group: move to a side, split, join the next group, order the tabs, float, dock, minimize, maximize, resize, close, and move or resize a window. A polite live region says what happened and where: "Preview moved below order.ts", "Console minimized", "Width: 40%, height: 100%". The panels never move in the document, so an iframe is not reloaded and a field keeps its text, but the Tab key and screen readers follow the layout as it is on screen. The panels behind a tab or a maximized group cannot take the focus. When a panel closes, the focus goes to the tab that takes its place, also after a question in a dialog. The place where a panel lands has a border as well as a color. The marks remain visible in forced colors mode, and the transitions stop when the user asks for reduced motion. Every text comes from the labels, or for the whole application from the dockLayout section of the translation .

## Pass Through Options

| Name | Type | Description |
|------|------|-------------|
| host | PassThroughOption<HTMLElement, I> | Used to pass attributes to the host's DOM element. |
| root | PassThroughOption<HTMLElement, I> | Used to pass attributes to the root's DOM element. |
| area | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the area that holds the groups and the panels. |
| group | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to a group of panels, docked or floating. |
| header | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the header of a group. |
| tabList | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the list of tabs of a group. |
| tab | PassThroughOption<HTMLButtonElement, I> | Used to pass attributes to the tab of a panel. |
| tabIcon | PassThroughOption<HTMLElement, I> | Used to pass attributes to the icon of a tab. |
| tabLabel | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the label of a tab. |
| tabBadge | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the badge of a tab. |
| unsavedMark | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the mark of the unsaved changes. |
| button | PassThroughOption<HTMLButtonElement, I> | Used to pass attributes to the buttons of the header of a group. |
| buttonIcon | PassThroughOption<SVGElement, I> | Used to pass attributes to the icons of the buttons. |
| panel | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to a panel, the element that holds its content. |
| separator | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to a separator between two sides of the layout. |
| resizeHandle | PassThroughOption<HTMLButtonElement, I> | Used to pass attributes to the handle that resizes a floating window. |
| dropIndicator | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the mark that shows where a dragged panel lands. |
| dragPreview | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the name that follows the pointer during a drag. |
| rail | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to an edge that holds minimized panels. |
| railButton | PassThroughOption<HTMLButtonElement, I> | Used to pass attributes to the button of a minimized panel. |
| empty | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the message shown when every panel is closed. |
| emptyButton | PassThroughOption<HTMLButtonElement, I> | Used to pass attributes to the button that restores the layout when every panel is closed. |
| pcMenu | TieredMenuPassThrough | Used to pass attributes to the menu of a group. |

## Theming

### CSS Classes

| Class | Description |
|-------|-------------|
| p-docklayout | Class name of the root element |
| p-docklayout-area | Class name of the area that holds the groups and the panels |
| p-docklayout-group | Class name of a group of panels, docked or floating |
| p-docklayout-header | Class name of the header of a group |
| p-docklayout-tab-list | Class name of the list of tabs of a group |
| p-docklayout-tab | Class name of the tab of a panel |
| p-docklayout-tab-icon | Class name of the icon of a tab |
| p-docklayout-tab-label | Class name of the label of a tab |
| p-docklayout-tab-badge | Class name of the badge of a tab |
| p-docklayout-unsaved-mark | Class name of the mark of the unsaved changes |
| p-docklayout-button | Class name of the buttons of the header of a group |
| p-docklayout-button-icon | Class name of the icons of the buttons |
| p-docklayout-panel | Class name of a panel, the element that holds its content |
| p-docklayout-separator | Class name of a separator between two sides of the layout |
| p-docklayout-resize-handle | Class name of the handle that resizes a floating window |
| p-docklayout-drop-indicator | Class name of the mark that shows where a dragged panel lands |
| p-docklayout-drag-preview | Class name of the name that follows the pointer during a drag |
| p-docklayout-rail | Class name of an edge that holds minimized panels |
| p-docklayout-rail-button | Class name of the button of a minimized panel |
| p-docklayout-empty | Class name of the message shown when every panel is closed |
| p-docklayout-empty-button | Class name of the button that restores the layout when every panel is closed |

### Design Tokens

| Token | CSS Variable | Description |
|-------|--------------|-------------|
| docklayout.transition.duration | --p-docklayout-transition-duration | Transition duration |
| docklayout.gap | --p-docklayout-gap | Space between the groups, when the gap input is not set |
| docklayout.focus.ring.width | --p-docklayout-focus-ring-width | Focus ring width of the tabs, buttons, separators and panels |
| docklayout.focus.ring.style | --p-docklayout-focus-ring-style | Focus ring style |
| docklayout.focus.ring.color | --p-docklayout-focus-ring-color | Focus ring color |
| docklayout.focus.ring.offset | --p-docklayout-focus-ring-offset | Focus ring offset |
| docklayout.focus.ring.shadow | --p-docklayout-focus-ring-shadow | Focus ring shadow |
| docklayout.group.background | --p-docklayout-group-background | Background of a group |
| docklayout.group.border.color | --p-docklayout-group-border-color | Border color of a group |
| docklayout.group.active.border.color | --p-docklayout-group-active-border-color | Border color of the group used last, and of the floating windows |
| docklayout.group.border.radius | --p-docklayout-group-border-radius | Border radius of a group |
| docklayout.group.color | --p-docklayout-group-color | Text color of a group |
| docklayout.group.floating.shadow | --p-docklayout-group-floating-shadow | Shadow of a floating window |
| docklayout.group.overlay.shadow | --p-docklayout-group-overlay-shadow | Shadow of a minimized panel shown over the layout |
| docklayout.header.height | --p-docklayout-header-height | Height of the header of a group |
| docklayout.header.background | --p-docklayout-header-background | Background of the header of a group |
| docklayout.header.border.color | --p-docklayout-header-border-color | Border color under the header |
| docklayout.tab.padding | --p-docklayout-tab-padding | Padding of a tab |
| docklayout.tab.gap | --p-docklayout-tab-gap | Gap between the icon, the label and the badge of a tab |
| docklayout.tab.max.width | --p-docklayout-tab-max-width | Largest width of a tab |
| docklayout.tab.font.size | --p-docklayout-tab-font-size | Font size of a tab |
| docklayout.tab.color | --p-docklayout-tab-color | Text color of a tab |
| docklayout.tab.hover.color | --p-docklayout-tab-hover-color | Text color of a tab on hover |
| docklayout.tab.hover.background | --p-docklayout-tab-hover-background | Background of a tab on hover |
| docklayout.tab.active.background | --p-docklayout-tab-active-background | Background of the active tab |
| docklayout.tab.active.color | --p-docklayout-tab-active-color | Text color of the active tab |
| docklayout.tab.active.font.weight | --p-docklayout-tab-active-font-weight | Font weight of the active tab |
| docklayout.tab.border.color | --p-docklayout-tab-border-color | Border color between the tabs |
| docklayout.tab.icon.size | --p-docklayout-tab-icon-size | Size of the icon of a tab |
| docklayout.tab.badge.background | --p-docklayout-tab-badge-background | Background of the badge of a tab |
| docklayout.tab.badge.color | --p-docklayout-tab-badge-color | Text color of the badge of a tab |
| docklayout.tab.unsaved.color | --p-docklayout-tab-unsaved-color | Color of the mark of the unsaved changes |
| docklayout.button.size | --p-docklayout-button-size | Size of the buttons of a header |
| docklayout.button.icon.size | --p-docklayout-button-icon-size | Size of the icons of the buttons |
| docklayout.button.border.radius | --p-docklayout-button-border-radius | Border radius of the buttons |
| docklayout.button.color | --p-docklayout-button-color | Color of the buttons |
| docklayout.button.hover.color | --p-docklayout-button-hover-color | Color of the buttons on hover |
| docklayout.button.hover.background | --p-docklayout-button-hover-background | Background of the buttons on hover |
| docklayout.separator.hover.background | --p-docklayout-separator-hover-background | Background of a separator on hover and while it moves |
| docklayout.separator.border.radius | --p-docklayout-separator-border-radius | Border radius of a separator |
| docklayout.resize.handle.size | --p-docklayout-resize-handle-size | Size of the resize handle of a floating window |
| docklayout.resize.handle.color | --p-docklayout-resize-handle-color | Color of the resize handle |
| docklayout.resize.handle.hover.color | --p-docklayout-resize-handle-hover-color | Color of the resize handle on hover |
| docklayout.drop.indicator.background | --p-docklayout-drop-indicator-background | Background of the mark that shows where a panel lands |
| docklayout.drop.indicator.border.color | --p-docklayout-drop-indicator-border-color | Border color of the mark that shows where a panel lands |
| docklayout.drop.indicator.border.width | --p-docklayout-drop-indicator-border-width | Border width of the mark that shows where a panel lands |
| docklayout.drag.preview.background | --p-docklayout-drag-preview-background | Background of the name that follows the pointer |
| docklayout.drag.preview.color | --p-docklayout-drag-preview-color | Text color of the name that follows the pointer |
| docklayout.drag.preview.border.color | --p-docklayout-drag-preview-border-color | Border color of the name that follows the pointer |
| docklayout.drag.preview.shadow | --p-docklayout-drag-preview-shadow | Shadow of the name that follows the pointer |
| docklayout.rail.size | --p-docklayout-rail-size | Size of the edges that hold minimized panels |
| docklayout.rail.gap | --p-docklayout-rail-gap | Gap between the minimized panels |
| docklayout.rail.background | --p-docklayout-rail-background | Background of a minimized panel |
| docklayout.rail.active.background | --p-docklayout-rail-active-background | Background of a minimized panel on hover and while it is shown |
| docklayout.rail.border.color | --p-docklayout-rail-border-color | Border color of a minimized panel |
| docklayout.rail.color | --p-docklayout-rail-color | Text color of a minimized panel |
| docklayout.overlay.width | --p-docklayout-overlay-width | Width of a panel shown from the start or the end edge |
| docklayout.overlay.height | --p-docklayout-overlay-height | Height of a panel shown from the bottom edge |

