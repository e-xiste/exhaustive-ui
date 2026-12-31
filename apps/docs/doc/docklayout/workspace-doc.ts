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
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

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

@Component({
    selector: 'workspace-doc',
    standalone: true,
    imports: [DockLayoutModule, CodeEditorModule, ButtonModule, MenuModule, SelectModule, FormsModule, CurrencyPipe, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                A shop edits its order form. The files open as tabs from the list, a mark shows those with changes, and a problem opens its file on the right line. The preview works, and follows the prices written in <i>pricing.ts</i>. Each editor is
                a <i>CodeEditor</i>: move one to another group, and its text, its scroll position and its undo history go with it.
            </p>
            <p>The choice of layouts, the list of panels and the button that saves belong to the page. They only read and write <i>layout</i>, and call <i>open</i> and <i>close</i>.</p>
        </app-docsectiontext>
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
        <app-code></app-code>
    `,
    styles: [
        `
            .dock-row {
                width: 100%;
                padding: 0.375rem 0.5rem;
                border: 0;
                border-radius: 6px;
                background: transparent;
                color: inherit;
                font: inherit;
                font-size: 0.875rem;
                text-align: start;
                overflow-wrap: anywhere;
                cursor: pointer;
            }

            .dock-row:hover,
            .dock-row[aria-current] {
                background: var(--p-content-hover-background);
            }

            .dock-row:focus-visible {
                outline: 2px solid var(--p-primary-color);
                outline-offset: -2px;
            }
        `
    ]
})
export class WorkspaceDoc {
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
