import { ɵgetDOM, ɵsetRootDomAdapter } from '@angular/common';
import { Component, provideZonelessChangeDetection, signal, viewChild, ɵgetDocument, ɵsetDocument } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { bootstrapApplication, provideClientHydration } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { Exhaustive } from '@exhaustive-ui/core/config';
import type { DockLayoutBeforeCloseEvent, DockLayoutChangeEvent, DockLayoutCloseEvent, DockLayoutState, DockPanelItem } from '@exhaustive-ui/core/types/docklayout';
import { DockLayout, DockLayoutModule } from './docklayout';

const frame = () => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve)));

const settled = async (fixture: ComponentFixture<unknown>) => {
    for (let turn = 0; turn < 3; turn++) {
        await fixture.whenStable();
        await frame();
    }
};

const key = (element: Element, name: string, init: KeyboardEventInit = {}) => {
    const event = new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...init });
    element.dispatchEvent(event);
    return event;
};

const pointer = (target: EventTarget, type: string, x: number, y: number, init: PointerEventInit = {}) => {
    const event = new PointerEvent(type, { pointerId: 7, isPrimary: true, button: 0, clientX: x, clientY: y, bubbles: true, cancelable: true, ...init });
    target.dispatchEvent(event);
    return event;
};

let created: string[] = [];
let destroyed: string[] = [];

@Component({
    selector: 'app-content',
    standalone: true,
    template: `<input class="field" [attr.data-id]="uid" /><button type="button" class="inner">Inside</button>
        <div class="long" style="height: 900px"></div>`
})
class Content {
    uid = `c${created.length}`;
    constructor() {
        created.push(this.uid);
    }
    ngOnDestroy() {
        destroyed.push(this.uid);
    }
}

const start = (): DockLayoutState => ({
    version: 1,
    root: {
        direction: 'row',
        sizes: [0.2, 0.5, 0.3],
        children: [
            { id: 'left', panels: ['files', 'changes'] },
            {
                direction: 'column',
                sizes: [0.7, 0.3],
                children: [
                    { id: 'main', panels: ['ts', 'html'] },
                    { id: 'low', panels: ['console'] }
                ]
            },
            { id: 'right', panels: ['preview'] }
        ]
    }
});

@Component({
    standalone: true,
    imports: [DockLayoutModule, Content],
    template: `
        <button type="button" class="before">Before</button>
        <div style="height: 600px" [style.width.px]="width()" [dir]="dir()">
            <p-dock-layout
                [(layout)]="layout"
                [locked]="locked()"
                [resizable]="resizable()"
                [floatable]="floatable()"
                [minimizable]="minimizable()"
                [stackBelow]="stackBelow()"
                [stateKey]="stateKey()"
                [unstyled]="unstyled()"
                [pt]="pt"
                (onLayoutChange)="changes.push($event)"
                (onBeforeClose)="beforeClose($event)"
                (onClose)="closes.push($event)"
                (onActivePanelChange)="actives.push($event.panel)"
            >
                <ng-template pDockPanel="files" header="Files" let-active="active"
                    ><app-content /><span class="state">{{ active }}</span></ng-template
                >
                <ng-template pDockPanel="changes" header="Changes"><p>Changes</p></ng-template>
                <ng-template pDockPanel="ts" header="order.ts" [unsaved]="unsaved()" [badge]="badge()"><app-content /></ng-template>
                <ng-template pDockPanel="html" header="order.html" [closable]="htmlClosable()" [movable]="htmlMovable()"><p>Html</p></ng-template>
                <ng-template pDockPanel="console" header="Console" [keepAlive]="false"><app-content /></ng-template>
                @if (preview()) {
                    <ng-template pDockPanel="preview" header="Preview" [minSize]="{ width: 200, height: 100 }"><iframe title="Preview" srcdoc="<p>Hello</p>" (load)="loads = loads + 1"></iframe></ng-template>
                }
            </p-dock-layout>
        </div>
    `
})
class Host {
    layout = signal<DockLayoutState | null | undefined>(start());
    width = signal(1200);
    dir = signal<'ltr' | 'rtl'>('ltr');
    locked = signal(false);
    resizable = signal<boolean | undefined>(undefined);
    floatable = signal(true);
    minimizable = signal(true);
    stackBelow = signal(576);
    stateKey = signal<string | undefined>(undefined);
    unstyled = signal(false);
    unsaved = signal(false);
    badge = signal<number | null>(null);
    htmlClosable = signal(true);
    htmlMovable = signal(true);
    preview = signal(true);
    pt = { tab: { 'data-custom': 'tab' }, panel: { class: 'custom-panel' } } as any;
    loads = 0;
    changes: DockLayoutChangeEvent[] = [];
    closes: DockLayoutCloseEvent[] = [];
    actives: (string | null)[] = [];
    before: DockLayoutBeforeCloseEvent[] = [];
    answer: ((event: DockLayoutBeforeCloseEvent) => void) | null = null;
    dock = viewChild.required(DockLayout);
    beforeClose(event: DockLayoutBeforeCloseEvent) {
        this.before.push(event);
        this.answer?.(event);
    }
}

@Component({
    standalone: true,
    imports: [DockLayoutModule],
    template: `
        <div style="width: 1000px; height: 500px">
            <p-dock-layout [panels]="items()" (onClose)="remove($event.panel)">
                <ng-template [pDockPanelItem]="items()" let-item let-data="data"
                    ><p class="item">{{ item.header }}: {{ data.text.toUpperCase() }}</p></ng-template
                >
                <ng-template #header let-header let-panel="panel"
                    ><b class="custom-header">{{ header }} ({{ panel }})</b></ng-template
                >
                <ng-template #empty><p class="custom-empty">Nothing</p></ng-template>
            </p-dock-layout>
        </div>
    `
})
class ItemsHost {
    items = signal<DockPanelItem<{ text: string }>[]>([
        { id: 'one', header: 'One', data: { text: 'first' } },
        { id: 'two/"\'<', header: 'Two', data: { text: 'second' } }
    ]);
    dock = viewChild.required(DockLayout);
    remove(id: string) {
        this.items.update((items) => items.filter((item) => item.id !== id));
    }
}

@Component({
    standalone: true,
    imports: [DockLayoutModule],
    template: `
        <div style="width: 1200px; height: 600px">
            <p-dock-layout #outer [layout]="{ version: 1, root: { direction: 'row', children: [{ panels: ['a'] }, { panels: ['b', 'c'] }] } }">
                <ng-template pDockPanel="a" header="Outer A">
                    <div style="height: 400px">
                        <p-dock-layout #inner stackBelow="0" [layout]="{ version: 1, root: { direction: 'row', children: [{ panels: ['a'] }, { panels: ['b'] }] } }">
                            <ng-template pDockPanel="a" header="Inner A">a</ng-template>
                            <ng-template pDockPanel="b" header="Inner B">b</ng-template>
                        </p-dock-layout>
                    </div>
                </ng-template>
                <ng-template pDockPanel="b" header="Outer B">b</ng-template>
                <ng-template pDockPanel="c" header="Outer C">c</ng-template>
            </p-dock-layout>
        </div>
    `
})
class NestedHost {
    outer = viewChild.required<DockLayout>('outer');
}

let checks = 0;

@Component({
    standalone: true,
    imports: [DockLayoutModule],
    template: `
        <div style="width: 1600px; height: 900px">
            <p-dock-layout [layout]="layout" [panels]="items">
                <ng-template [pDockPanelItem]="items" let-item
                    ><p>{{ check(item.header) }}</p>
                    @for (row of rows; track row) {
                        <p>Row {{ row }}</p>
                    }
                </ng-template>
            </p-dock-layout>
        </div>
    `
})
class LargeHost {
    rows = Array.from({ length: 40 }, (_, index) => index);
    items: DockPanelItem[] = Array.from({ length: 30 }, (_, index) => ({ id: `p${index}`, header: `Panel ${index}` }));
    layout: DockLayoutState = {
        version: 1,
        root: {
            direction: 'row',
            children: Array.from({ length: 5 }, (_, column) => ({
                direction: 'column' as const,
                children: [0, 1].map((row) => ({ panels: [0, 1, 2].map((tab) => `p${column * 6 + row * 3 + tab}`) }))
            }))
        }
    };
    check(text: string) {
        checks++;
        return text;
    }
}

describe('DockLayout', () => {
    let fixture: ComponentFixture<Host>;
    let host: Host;
    let root: HTMLElement;

    const create = async (setup?: (host: Host) => void) => {
        fixture = TestBed.createComponent(Host);
        document.body.appendChild(fixture.nativeElement);
        host = fixture.componentInstance;
        setup?.(host);
        root = fixture.nativeElement;
        await settled(fixture);
    };

    const tab = (id: string) => root.querySelector<HTMLElement>(`[data-p-tab="${id}"]`)!;
    const panel = (id: string) => root.querySelector<HTMLElement>(`[data-p-panel="${id}"]`)!;
    const group = (id: string) => tab(id).closest<HTMLElement>('[data-p-group]')!;
    const separators = () => Array.from(root.querySelectorAll<HTMLElement>('[role="separator"]'));
    const groups = () => Array.from(root.querySelectorAll('[data-p-group]'), (element) => Array.from(element.querySelectorAll('[data-p-tab]'), (item) => item.getAttribute('data-p-tab')));
    const shown = () =>
        Array.from(root.querySelectorAll<HTMLElement>('[data-p-panel]'))
            .filter((element) => getComputedStyle(element).visibility === 'visible')
            .map((element) => element.getAttribute('data-p-panel'))
            .sort();
    const status = () => root.querySelector('[role="status"]')!.textContent;
    const menuItem = (label: string) => {
        const items = Array.from(document.querySelectorAll<HTMLElement>('[role="menuitem"]'));
        return items.find((item) => item.textContent!.trim() === label)!;
    };
    const choose = async (id: string, ...labels: string[]) => {
        key(tab(id), 'F10', { shiftKey: true });
        await settled(fixture);
        for (const label of labels) {
            const item = menuItem(label);
            expect(item, label).toBeTruthy();
            item.querySelector<HTMLElement>('a, [data-pc-section="itemlink"]')!.click();
            await settled(fixture);
        }
        await new Promise((resolve) => setTimeout(resolve, 250));
        await settled(fixture);
    };

    /** Drags from the middle of an element to a point, and drops. */
    const drag = async (source: Element, x: number, y: number, { drop = true, init = {} as PointerEventInit } = {}) => {
        const box = source.getBoundingClientRect();
        const from = [box.left + Math.min(20, box.width / 2), box.top + box.height / 2] as const;
        pointer(source, 'pointerdown', ...from, init);
        pointer(document, 'pointermove', from[0] + 10, from[1] + 10, init);
        await settled(fixture);
        pointer(document, 'pointermove', x, y, init);
        await settled(fixture);
        if (drop) {
            pointer(document, 'pointerup', x, y, init);
            await settled(fixture);
        }
    };
    const at = (element: Element, x: number, y: number) => {
        const box = element.getBoundingClientRect();
        return [box.left + box.width * x, box.top + box.height * y] as const;
    };

    beforeEach(() => {
        created = [];
        destroyed = [];
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), Exhaustive] });
    });

    afterEach(() => {
        fixture?.destroy();
        fixture?.nativeElement.remove();
        sessionStorage.removeItem('dock-test');
    });

    describe('rendering', () => {
        it('should show the groups at the sizes of the layout', async () => {
            await create();
            expect(groups()).toEqual([['files', 'changes'], ['ts', 'html'], ['console'], ['preview']]);
            const area = root.querySelector('[data-p-dock-area]')!.getBoundingClientRect();
            const [left, main, low, right] = ['files', 'ts', 'console', 'preview'].map((id) => group(id).getBoundingClientRect());
            expect(left.width).toBeCloseTo(0.2 * (area.width - 12), 0);
            expect(main.left - left.right).toBeCloseTo(6, 0);
            expect(low.top - main.bottom).toBeCloseTo(6, 0);
            expect(low.bottom).toBeCloseTo(area.bottom, 0);
            expect(right.right).toBeCloseTo(area.right, 0);
        });

        it('should not change the layout of the application, nor emit, at the start', async () => {
            const layout = start();
            await create((instance) => instance.layout.set(layout));
            expect(host.changes).toEqual([]);
            expect(host.actives).toEqual([]);
            expect(layout).toEqual(start());
        });

        it('should create the content of a panel when it is first shown', async () => {
            await create();
            expect(shown()).toEqual(['console', 'files', 'preview', 'ts']);
            expect(panel('changes').textContent!.trim()).toBe('');
            tab('changes').click();
            await settled(fixture);
            expect(panel('changes').textContent).toContain('Changes');
            expect(root.querySelector('.state')!.textContent).toBe('false');
            expect(destroyed).toEqual([]);
        });

        it('should destroy the content of a hidden panel that is not kept alive', async () => {
            await create();
            const before = created.length;
            host.dock().move('console', { beside: 'files' });
            await settled(fixture);
            expect(destroyed).toEqual([]);
            tab('files').click();
            await settled(fixture);
            expect(destroyed).toHaveLength(1);
            tab('console').click();
            await settled(fixture);
            expect(created).toHaveLength(before + 1);
        });

        it('should put every panel in one group without a layout', async () => {
            await create((instance) => instance.layout.set(undefined));
            expect(groups()).toEqual([['files', 'changes', 'ts', 'html', 'console', 'preview']]);
        });

        it('should show the badge and the mark of unsaved changes', async () => {
            await create((instance) => {
                instance.unsaved.set(true);
                instance.badge.set(3);
            });
            expect(tab('ts').textContent!.replace(/\s+/g, ' ').trim()).toMatch(/order\.ts ?3 ?Unsaved/);
        });

        it('should take panels, a tab template and an empty template from data, and any identifier', async () => {
            const items = TestBed.createComponent(ItemsHost);
            document.body.appendChild(items.nativeElement);
            await settled(items);
            const element: HTMLElement = items.nativeElement;
            expect(element.querySelector('.item')!.textContent).toBe('One: FIRST');
            expect(Array.from(element.querySelectorAll('.custom-header'), (item) => item.textContent)).toEqual(['One (one)', 'Two (two/"\'<)']);
            expect(await items.componentInstance.dock().close('one')).toBe(true);
            expect(await items.componentInstance.dock().close('two/"\'<')).toBe(true);
            await settled(items);
            expect(element.querySelector('.custom-empty')).toBeTruthy();
            // a new item with an old identifier opens
            items.componentInstance.items.set([{ id: 'one', header: 'One again', data: { text: 'x' } }]);
            await settled(items);
            expect(element.querySelector('.item')!.textContent).toBe('One again: X');
            items.destroy();
            element.remove();
        });

        it('should pass attributes through and work without styles', async () => {
            await create((instance) => instance.unstyled.set(true));
            expect(tab('ts').getAttribute('data-custom')).toBe('tab');
            expect(panel('ts').classList).toContain('custom-panel');
            expect(group('ts').className).not.toContain('p-docklayout');
            expect(shown()).toEqual(['console', 'files', 'preview', 'ts']);
            const [a, b] = [group('ts'), group('console')].map((item) => item.getBoundingClientRect());
            expect(b.top).toBeGreaterThan(a.bottom);
        });
    });

    describe('content', () => {
        it('should keep the instance, the text, the scroll and the iframe of a panel through every move', async () => {
            await create();
            const field = panel('ts').querySelector<HTMLInputElement>('.field')!;
            field.value = 'typed';
            panel('ts').scrollTop = 120;
            await frame();
            const frameWindow = root.querySelector('iframe')!.contentWindow as any;
            frameWindow.kept = 'yes';
            const kept = [field.dataset['id']!, panel('files').querySelector<HTMLInputElement>('.field')!.dataset['id']!];
            const loads = host.loads;
            const dock = host.dock();
            const steps = [
                () => dock.move('ts', { side: 'left' }),
                () => dock.move('ts', { side: 'bottom' }),
                () => dock.move('ts', { beside: 'preview', side: 'top' }),
                () => dock.move('preview', { beside: 'files' }),
                () => dock.move('ts', { beside: 'console', index: 0 }),
                () => dock.float('ts'),
                () => dock.float('preview', { x: 10, y: 10 }),
                () => dock.minimize('ts', 'start'),
                () => dock.activate('ts'),
                () => dock.move('ts', { side: 'end' }),
                () => dock.minimize('preview'),
                () => dock.activate('preview'),
                () => dock.move('preview', { side: 'end' }),
                () => dock.maximize('ts'),
                () => dock.restore(),
                () => host.width.set(500),
                () => host.width.set(1200),
                () => dock.reset()
            ];
            for (const step of steps) {
                expect(step()).not.toBe(false);
                await settled(fixture);
            }
            expect(panel('ts').querySelector('.field')).toBe(field);
            expect(field.value).toBe('typed');
            expect(panel('ts').scrollTop).toBe(120);
            expect(root.querySelector('iframe')!.contentWindow).toBe(frameWindow);
            expect(frameWindow.kept).toBe('yes');
            expect(host.loads).toBe(loads);
            expect(destroyed).not.toContain(kept[0]);
            expect(destroyed).not.toContain(kept[1]);
        });

        it('should keep the keyboard in the field of a panel that moves', async () => {
            await create();
            const field = panel('ts').querySelector<HTMLInputElement>('.field')!;
            field.focus();
            host.layout.set({ version: 1, root: { direction: 'column', children: [{ panels: ['preview', 'console'] }, { panels: ['files', 'changes', 'html'] }, { panels: ['ts'] }] } });
            await settled(fixture);
            expect(document.activeElement).toBe(field);
        });

        it('should give the Tab key the order of the layout', async () => {
            await create();
            const order = () => {
                const area = root.querySelector('[data-p-dock-area]')!;
                return Array.from(area.shadowRoot!.querySelectorAll('slot'))
                    .flatMap((slot) => slot.assignedElements())
                    .map((element) => element.getAttribute('data-p-panel'))
                    .filter(Boolean);
            };
            expect(order()).toEqual(['files', 'changes', 'ts', 'html', 'console', 'preview']);
            host.dock().move('preview', { side: 'start' });
            await settled(fixture);
            expect(order()).toEqual(['preview', 'files', 'changes', 'ts', 'html', 'console']);
        });
    });

    describe('drag', () => {
        it('should split a group, and say so', async () => {
            await create();
            await drag(tab('html'), ...at(group('preview'), 0.5, 0.95));
            expect(groups()).toEqual([['files', 'changes'], ['ts'], ['console'], ['preview'], ['html']]);
            expect(host.changes.map((change) => [change.action, change.panel])).toEqual([['move', 'html']]);
            expect(host.layout()).toBe(host.changes[0].layout);
            await new Promise((resolve) => setTimeout(resolve, 60));
            await settled(fixture);
            expect(status()).toBe('order.html moved below Preview');
        });

        it('should join a group from its middle and from its tabs', async () => {
            await create();
            await drag(tab('console'), ...at(group('preview'), 0.5, 0.5));
            expect(groups()).toContainEqual(['preview', 'console']);
            const box = tab('files').getBoundingClientRect();
            await drag(tab('console'), box.left + 6, box.top + 10);
            expect(groups()).toContainEqual(['console', 'files', 'changes']);
        });

        it('should move a tab in its group', async () => {
            await create();
            const box = tab('changes').getBoundingClientRect();
            await drag(tab('files'), box.right - 2, box.top + 10);
            expect(groups()[0]).toEqual(['changes', 'files']);
            expect(shown()).toContain('files');
        });

        it('should take a whole side of the layout, and move a whole group by its header', async () => {
            await create();
            const area = root.querySelector('[data-p-dock-area]')!;
            await drag(group('files').firstElementChild!.firstElementChild!, ...([area.getBoundingClientRect().right - 3, area.getBoundingClientRect().top + 300] as const), { init: {} });
            expect(groups().at(-1)).toEqual(['files', 'changes']);
        });

        it('should show where the panel lands, and clean up after Escape', async () => {
            await create();
            const before = host.layout();
            await drag(tab('html'), ...at(group('preview'), 0.5, 0.95), { drop: false });
            expect(root.querySelector<HTMLElement>('[data-p-drop]')!.style.visibility).toBe('visible');
            expect(root.querySelector('[data-p-preview]')!.textContent!.trim()).toBe('order.html');
            key(document.activeElement!, 'Escape');
            await settled(fixture);
            pointer(document, 'pointerup', 5, 5);
            expect(root.querySelector('[data-p-drop], [data-p-preview]')).toBeNull();
            expect(host.layout()).toBe(before);
            expect(root.querySelector('[data-p-busy]')).toBeNull();
        });

        it('should be a click when the pointer hardly moves, and nothing with another button', async () => {
            await create();
            const box = tab('html').getBoundingClientRect();
            pointer(tab('html'), 'pointerdown', box.left + 5, box.top + 5);
            pointer(document, 'pointermove', box.left + 7, box.top + 6);
            pointer(document, 'pointerup', box.left + 7, box.top + 6);
            tab('html').click();
            await settled(fixture);
            expect(shown()).toContain('html');
            pointer(tab('html'), 'pointerdown', box.left + 5, box.top + 5, { button: 2 });
            pointer(document, 'pointermove', box.left + 100, box.top + 100, { button: 2 });
            await settled(fixture);
            expect(root.querySelector('[data-p-preview]')).toBeNull();
        });

        it('should start with a finger after a long press only', async () => {
            await create();
            const init = { pointerType: 'touch' };
            await drag(tab('html'), ...at(group('preview'), 0.5, 0.95), { init });
            expect(host.changes).toEqual([]);
            const box = tab('html').getBoundingClientRect();
            pointer(tab('html'), 'pointerdown', box.left + 5, box.top + 5, init);
            await new Promise((resolve) => setTimeout(resolve, 420));
            await settled(fixture);
            expect(root.querySelector('[data-p-preview]')).toBeTruthy();
            pointer(document, 'pointermove', ...at(group('preview'), 0.5, 0.95), init);
            pointer(document, 'pointerup', ...at(group('preview'), 0.5, 0.95), init);
            await settled(fixture);
            expect(groups().at(-1)).toEqual(['html']);
        });

        it('should leave nothing behind when it is destroyed during a drag', async () => {
            await create();
            await drag(tab('html'), 300, 300, { drop: false });
            fixture.destroy();
            expect(() => {
                pointer(document, 'pointermove', 400, 400);
                pointer(document, 'pointerup', 400, 400);
            }).not.toThrow();
            await frame();
            expect(host.changes).toEqual([]);
        });

        it('should stop when the layout is locked, or when the panel goes away', async () => {
            await create();
            await drag(tab('preview'), ...at(group('files'), 0.5, 0.5), { drop: false });
            host.preview.set(false);
            await settled(fixture);
            expect(root.querySelector('[data-p-preview]')).toBeNull();
            pointer(document, 'pointerup', 100, 100);
            await drag(tab('html'), ...at(group('files'), 0.5, 0.5), { drop: false });
            host.locked.set(true);
            await settled(fixture);
            pointer(document, 'pointerup', ...at(group('files'), 0.5, 0.5));
            await settled(fixture);
            expect(host.changes.filter((change) => change.action === 'move')).toEqual([]);
        });
    });

    describe('separators', () => {
        it('should resize with the pointer, without a change before the release', async () => {
            await create();
            const [separator] = separators();
            const box = separator.getBoundingClientRect();
            const width = group('files').getBoundingClientRect().width;
            pointer(separator, 'pointerdown', box.left + 3, 200);
            pointer(document, 'pointermove', box.left + 103, 200);
            await frame();
            expect(group('files').getBoundingClientRect().width).toBeCloseTo(width + 100, 0);
            expect(panel('files').getBoundingClientRect().width).toBeCloseTo(width + 98, 0);
            expect(host.changes).toEqual([]);
            pointer(document, 'pointerup', box.left + 103, 200);
            await settled(fixture);
            expect(host.changes.map((change) => change.action)).toEqual(['resize']);
            expect(group('files').getBoundingClientRect().width).toBeCloseTo(width + 100, 0);
        });

        it('should come back with Escape', async () => {
            await create();
            const [separator] = separators();
            const box = separator.getBoundingClientRect();
            const width = group('files').getBoundingClientRect().width;
            pointer(separator, 'pointerdown', box.left + 3, 200);
            pointer(document, 'pointermove', box.left + 103, 200);
            await frame();
            key(separator, 'Escape');
            await settled(fixture);
            expect(group('files').getBoundingClientRect().width).toBeCloseTo(width, 0);
            expect(host.changes).toEqual([]);
        });

        it('should resize with the keyboard and with a double click', async () => {
            await create();
            const separator = separators()[0];
            expect(separator.getAttribute('aria-label')).toBe('Resize Files and order.ts');
            expect(separator.getAttribute('aria-orientation')).toBe('vertical');
            const now = () => Number(separators()[0].getAttribute('aria-valuenow'));
            const before = now();
            expect(key(separator, 'ArrowRight').defaultPrevented).toBe(true);
            await settled(fixture);
            expect(now()).toBeGreaterThan(before);
            key(separator, 'ArrowUp');
            key(separator, 'Home');
            await settled(fixture);
            expect(now()).toBe(Number(separators()[0].getAttribute('aria-valuemin')));
            expect(group('files').getBoundingClientRect().width).toBeCloseTo(120, -1);
            separator.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
            await settled(fixture);
            expect(now()).toBe(50);
        });

        it('should respect the smallest size of a panel', async () => {
            await create();
            key(separators().at(-1)!, 'End');
            await settled(fixture);
            expect(group('preview').getBoundingClientRect().width).toBeGreaterThanOrEqual(199);
        });
    });

    describe('keyboard', () => {
        it('should go through the tabs, and close one', async () => {
            await create();
            tab('files').focus();
            key(tab('files'), 'ArrowRight');
            await settled(fixture);
            expect(document.activeElement).toBe(tab('changes'));
            expect(shown()).toContain('changes');
            expect(tab('files').tabIndex).toBe(-1);
            key(tab('changes'), 'ArrowRight');
            await settled(fixture);
            expect(document.activeElement).toBe(tab('files'));
            key(tab('files'), 'End');
            await settled(fixture);
            key(tab('changes'), 'Delete');
            await settled(fixture);
            expect(host.dock().isOpen('changes')).toBe(false);
            expect(document.activeElement).toBe(tab('files'));
        });

        it('should move a tab with Shift', async () => {
            await create();
            tab('ts').focus();
            key(tab('ts'), 'ArrowRight', { shiftKey: true });
            await settled(fixture);
            expect(groups()[1]).toEqual(['html', 'ts']);
            expect(document.activeElement).toBe(tab('ts'));
            key(tab('ts'), 'ArrowLeft', { shiftKey: true });
            await settled(fixture);
            expect(groups()[1]).toEqual(['ts', 'html']);
        });

        it('should go to the next group with F6, from a panel too', async () => {
            await create();
            tab('files').focus();
            key(tab('files'), 'F6');
            expect(document.activeElement).toBe(tab('ts'));
            await settled(fixture);
            const field = panel('ts').querySelector<HTMLElement>('.field')!;
            field.focus();
            key(field, 'F6', { shiftKey: true });
            expect(document.activeElement).toBe(tab('files'));
            key(tab('files'), 'F6', { shiftKey: true });
            expect(document.activeElement).toBe(tab('preview'));
        });

        it('should leave the keys of a panel to its content', async () => {
            await create();
            const field = panel('ts').querySelector<HTMLElement>('.field')!;
            for (const name of ['ArrowLeft', 'Delete', 'Home', 'Escape', 'a']) {
                expect(key(field, name).defaultPrevented, name).toBe(false);
            }
        });

        it('should give the menu the keyboard at once, and take it back', async () => {
            await create();
            tab('html').focus();
            key(tab('html'), 'ContextMenu');
            await fixture.whenStable();
            const list = document.activeElement!;
            expect(list.getAttribute('role')).toBe('menu');
            key(list, 'ArrowDown', { code: 'ArrowDown' });
            await settled(fixture);
            expect(document.getElementById(list.getAttribute('aria-activedescendant')!)!.textContent!.trim()).toBe('Move to the left side');
            key(list, 'Escape', { code: 'Escape' });
            await settled(fixture);
            expect(document.activeElement).toBe(tab('html'));
        });

        it('should offer every move of the pointer in the menu', async () => {
            await create();
            await choose('html', 'Move to the right side');
            expect(groups().at(-1)).toEqual(['html']);
            expect(document.activeElement).toBe(tab('html'));
            await choose('html', 'Move to the next group');
            expect(groups()[0]).toContain('html');
            await choose('html', 'Split below');
            expect(groups()[1]).toEqual(['html']);
            await choose('html', 'Maximize');
            expect(shown()).toEqual(['html']);
            await choose('html', 'Restore size');
            await choose('html', 'Open in a floating window');
            expect(host.layout()!.floating).toHaveLength(1);
            expect(document.activeElement).toBe(tab('html'));
            await choose('html', 'Close order.html');
            expect(host.dock().isOpen('html')).toBe(false);
            expect(root.contains(document.activeElement)).toBe(true);
        });
    });

    describe('closing', () => {
        it('should close, tell, and open again at the same place', async () => {
            await create();
            expect(await host.dock().close('preview')).toBe(true);
            await settled(fixture);
            expect(host.closes.map((event) => event.panel)).toEqual(['preview']);
            expect(groups()).toHaveLength(3);
            expect(host.dock().open('preview')).toBe(true);
            await settled(fixture);
            const box = group('preview').getBoundingClientRect();
            expect(box.width).toBeCloseTo(0.3 * 1188, -1);
        });

        it('should stay open when it is refused, at once or later', async () => {
            await create();
            host.answer = (event) => event.preventDefault();
            expect(await host.dock().close('ts')).toBe(false);
            let decide!: (value: boolean) => void;
            host.answer = (event) => event.waitUntil(new Promise((resolve) => (decide = resolve)));
            const first = host.dock().close('ts');
            const second = host.dock().close('ts');
            expect(host.before).toHaveLength(2);
            await settled(fixture);
            expect(tab('ts').getAttribute('aria-busy')).toBe('true');
            decide(false);
            expect(await first).toBe(false);
            expect(await second).toBe(false);
            await settled(fixture);
            expect(tab('ts').getAttribute('aria-busy')).toBeNull();
            host.answer = (event) => event.waitUntil(Promise.reject(new Error('no')));
            expect(await host.dock().close('ts')).toBe(false);
            expect(host.dock().isOpen('ts')).toBe(true);
            expect(host.closes).toEqual([]);
        });

        it('should not take the focus from elsewhere when an answer comes late', async () => {
            await create();
            let decide!: (value: boolean) => void;
            host.answer = (event) => event.waitUntil(new Promise((resolve) => (decide = resolve)));
            tab('ts').focus();
            const closing = host.dock().close('ts');
            const before = root.querySelector<HTMLElement>('.before')!;
            before.focus();
            decide(true);
            expect(await closing).toBe(true);
            await settled(fixture);
            expect(document.activeElement).toBe(before);
        });

        it('should honour closable everywhere', async () => {
            await create((instance) => instance.htmlClosable.set(false));
            tab('html').click();
            await settled(fixture);
            expect(group('html').querySelector('[data-p-close]')).toBeNull();
            key(tab('html'), 'Delete');
            expect(await host.dock().close('html')).toBe(false);
            expect(host.before).toEqual([]);
        });

        it('should show the way back when everything is closed', async () => {
            await create();
            tab('files').focus();
            for (const id of ['files', 'changes', 'ts', 'html', 'console', 'preview']) {
                await host.dock().close(id);
            }
            await settled(fixture);
            const button = root.querySelector<HTMLElement>('[data-p-reset]')!;
            expect(document.activeElement).toBe(button);
            button.click();
            await settled(fixture);
            expect(groups()).toHaveLength(4);
            expect(root.contains(document.activeElement)).toBe(true);
            expect(document.activeElement).not.toBe(document.body);
        });
    });

    describe('locked', () => {
        it('should refuse every move, and keep tabs, closing and maximizing', async () => {
            await create((instance) => instance.locked.set(true));
            const dock = host.dock();
            const before = host.layout();
            expect(dock.move('ts', { side: 'left' })).toBe(false);
            expect(dock.float('ts')).toBe(false);
            expect(dock.minimize('ts')).toBe(false);
            await drag(tab('html'), ...at(group('preview'), 0.5, 0.95));
            key(tab('ts'), 'ArrowRight', { shiftKey: true });
            key(tab('ts'), 'F10', { shiftKey: true });
            const separator = separators()[0];
            expect(separator.getAttribute('tabindex')).toBeNull();
            key(separator, 'ArrowRight');
            separator.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
            await drag(separator, 500, 200);
            expect(host.layout()).toBe(before);
            expect(root.querySelector('[data-p-menu]')).toBeNull();
            expect(dock.maximize('ts')).toBe(true);
            expect(dock.restore()).toBe(true);
            tab('html').click();
            await settled(fixture);
            expect(shown()).toContain('html');
            expect(await dock.close('html')).toBe(true);
        });

        it('should resize when it is asked for', async () => {
            await create((instance) => {
                instance.locked.set(true);
                instance.resizable.set(true);
            });
            key(separators()[0], 'ArrowRight');
            await settled(fixture);
            expect(host.changes.map((change) => change.action)).toEqual(['resize']);
        });

        it('should honour movable, for the panel and for its group', async () => {
            await create((instance) => instance.htmlMovable.set(false));
            const before = host.layout();
            await drag(tab('html'), ...at(group('preview'), 0.5, 0.95));
            key(tab('html'), 'ArrowLeft', { shiftKey: true });
            expect(host.dock().move('html', { side: 'left' })).toBe(false);
            expect(host.dock().float('html')).toBe(false);
            expect(host.dock().minimize('html')).toBe(false);
            const list = group('ts').querySelector('[role="tablist"]')!;
            const box = list.getBoundingClientRect();
            pointer(list, 'pointerdown', box.right - 5, box.top + 10);
            pointer(document, 'pointermove', box.right + 100, box.top + 100);
            pointer(document, 'pointerup', box.right + 100, box.top + 100);
            await settled(fixture);
            expect(host.layout()).toBe(before);
        });
    });

    describe('floating', () => {
        it('should move, resize and dock a window', async () => {
            await create();
            expect(host.dock().float('console', { x: 100, y: 80, width: 400, height: 200 })).toBe(true);
            await settled(fixture);
            const origin = root.querySelector('[data-p-dock-area]')!.getBoundingClientRect();
            const box = () => {
                const rect = group('console').getBoundingClientRect();
                return [rect.left - origin.left, rect.top - origin.top, rect.width, rect.height].map(Math.round);
            };
            expect(box()).toEqual([100, 80, 400, 200]);
            const list = group('console').querySelector('[role="tablist"]')!;
            const header = list.getBoundingClientRect();
            pointer(list, 'pointerdown', header.right - 10, header.top + 10);
            pointer(document, 'pointermove', header.right + 40, header.top + 40);
            pointer(document, 'pointerup', header.right + 40, header.top + 40);
            await settled(fixture);
            expect(box()).toEqual([150, 110, 400, 200]);
            const handle = root.querySelector<HTMLElement>('[data-p-handle]')!;
            const corner = handle.getBoundingClientRect();
            pointer(handle, 'pointerdown', corner.left + 5, corner.top + 5);
            pointer(document, 'pointermove', corner.left + 25, corner.top + 35);
            pointer(document, 'pointerup', corner.left + 25, corner.top + 35);
            await settled(fixture);
            expect(box()).toEqual([150, 110, 420, 230]);
            key(handle, 'ArrowLeft');
            key(handle, 'ArrowUp', { shiftKey: true });
            await settled(fixture);
            expect(box()).toEqual([150, 94, 404, 230]);
            expect(host.changes.map((change) => change.action)).toEqual(['float', 'move', 'resize', 'resize', 'move']);
            await choose('console', 'Dock the window');
            expect(host.layout()!.floating).toEqual([]);
            expect(groups()).toEqual([['files', 'changes'], ['ts', 'html'], ['console'], ['preview']]);
        });

        it('should bring the window that is pressed to the front', async () => {
            await create();
            host.dock().float('console');
            host.dock().float('preview');
            await settled(fixture);
            pointer(panel('console'), 'pointerdown', 0, 0);
            await settled(fixture);
            expect(host.layout()!.floating!.map((item) => item.panels[0])).toEqual(['preview', 'console']);
            expect(Number(group('console').style.zIndex)).toBeGreaterThan(Number(group('preview').style.zIndex));
        });

        it('should refuse when it is not allowed', async () => {
            await create((instance) => {
                instance.floatable.set(false);
                instance.minimizable.set(false);
            });
            expect(host.dock().float('ts')).toBe(false);
            expect(host.dock().minimize('ts')).toBe(false);
            key(tab('ts'), 'F10', { shiftKey: true });
            await settled(fixture);
            expect(menuItem('Open in a floating window')).toBeUndefined();
            expect(menuItem('Minimize to the edge')).toBeUndefined();
        });
    });

    describe('minimized and maximized', () => {
        const rail = (id: string) => root.querySelector<HTMLElement>(`[data-p-rail="${id}"]`)!;

        it('should minimize, show over the layout, and pin back', async () => {
            await create();
            tab('console').focus();
            await choose('console', 'Minimize to the edge');
            expect(document.activeElement).toBe(rail('console'));
            expect(rail('console').getAttribute('aria-expanded')).toBe('false');
            expect(shown()).not.toContain('console');
            rail('console').click();
            await settled(fixture);
            expect(shown()).toContain('console');
            expect(document.activeElement).toBe(tab('console'));
            key(tab('console'), 'Escape');
            await settled(fixture);
            expect(shown()).not.toContain('console');
            expect(document.activeElement).toBe(rail('console'));
            rail('console').click();
            await settled(fixture);
            pointer(tab('files'), 'pointerdown', 0, 0);
            pointer(document, 'pointerup', 0, 0);
            await settled(fixture);
            expect(shown()).not.toContain('console');
            rail('console').click();
            await settled(fixture);
            group('console').querySelector<HTMLElement>('button[aria-label="Keep open"]')!.click();
            await settled(fixture);
            expect(groups()).toEqual([['files', 'changes'], ['ts', 'html'], ['console'], ['preview']]);
        });

        it('should maximize and restore with the button and with Escape', async () => {
            await create();
            const button = () => group('ts').querySelector<HTMLElement>('[data-p-maximize]')!;
            button().click();
            await settled(fixture);
            expect(shown()).toEqual(['ts']);
            expect(separators()).toEqual([]);
            expect(group('ts').getBoundingClientRect().width).toBeCloseTo(1200, 0);
            expect(tab('ts').id && root.querySelectorAll('[data-p-panel]:not([inert])')).toHaveLength(1);
            key(tab('ts'), 'Escape');
            await settled(fixture);
            expect(shown()).toHaveLength(4);
            expect(host.changes.map((change) => change.action)).toEqual(['maximize', 'restore']);
        });
    });

    describe('state', () => {
        it('should save the layout and read it back', async () => {
            await create((instance) => instance.stateKey.set('dock-test'));
            host.dock().move('html', { side: 'left' });
            await host.dock().close('console');
            await settled(fixture);
            const saved = host.layout();
            fixture.destroy();
            fixture.nativeElement.remove();
            await create((instance) => instance.stateKey.set('dock-test'));
            expect(host.layout()).toEqual(saved);
            expect(groups()[0]).toEqual(['html']);
            expect(host.dock().isOpen('console')).toBe(false);
            host.dock().reset();
            await settled(fixture);
            expect(groups()).toEqual([['files', 'changes'], ['ts', 'html'], ['console'], ['preview']]);
        });

        it('should ignore what cannot be read, and a storage that refuses', async () => {
            sessionStorage.setItem('dock-test', '{"root": [');
            await create((instance) => instance.stateKey.set('dock-test'));
            expect(groups()).toHaveLength(4);
        });

        it('should take a layout given later, and a panel declared later at its place', async () => {
            await create((instance) => instance.preview.set(false));
            expect(groups()).toHaveLength(3);
            host.preview.set(true);
            await settled(fixture);
            expect(groups().at(-1)).toEqual(['preview']);
            expect(group('preview').getBoundingClientRect().width).toBeCloseTo(0.3 * 1188, -1);
            host.layout.set({ version: 1, root: { panels: ['ts'] }, closed: ['files', 'changes', 'html', 'console', 'preview'] });
            await settled(fixture);
            expect(groups()).toEqual([['ts']]);
        });

        it('should open a panel asked for before it is declared', async () => {
            await create((instance) => instance.preview.set(false));
            expect(host.dock().open('preview', { beside: 'files', side: 'bottom', focus: true })).toBe(false);
            host.preview.set(true);
            await settled(fixture);
            expect(groups()[1]).toEqual(['preview']);
            expect(document.activeElement).toBe(tab('preview'));
        });

        it('should tell the active panel', async () => {
            await create();
            expect(host.dock().activePanel()).toBe('files');
            panel('ts').querySelector<HTMLElement>('.field')!.focus();
            await settled(fixture);
            host.dock().activate('html');
            await settled(fixture);
            expect(host.actives).toEqual(['ts', 'html']);
        });
    });

    describe('small screens and directions', () => {
        it('should stack every panel, and come back', async () => {
            await create();
            const before = host.layout();
            host.width.set(400);
            await settled(fixture);
            expect(groups()).toEqual([['files', 'changes', 'ts', 'html', 'console', 'preview']]);
            tab('ts').click();
            await settled(fixture);
            expect(shown()).toEqual(['ts']);
            expect(root.querySelector('[data-p-menu], [data-p-maximize]')).toBeNull();
            expect(host.layout()).toBe(before);
            host.width.set(1200);
            await settled(fixture);
            expect(groups()).toHaveLength(4);
        });

        it('should mirror from right to left', async () => {
            await create((instance) => instance.dir.set('rtl'));
            expect(group('files').getBoundingClientRect().left).toBeGreaterThan(group('preview').getBoundingClientRect().left);
            await drag(tab('html'), ...at(group('preview'), 0.05, 0.5));
            // the left side of the group is its end
            expect(groups().at(-1)).toEqual(['html']);
            tab('files').focus();
            key(tab('files'), 'ArrowLeft');
            await settled(fixture);
            expect(document.activeElement).toBe(tab('changes'));
            host.dock().move('console', { side: 'left' });
            await settled(fixture);
            expect(groups().at(-1)).toEqual(['console']);
            const box = separators()[0].getBoundingClientRect();
            const width = group('files').getBoundingClientRect().width;
            pointer(separators()[0], 'pointerdown', box.left + 3, 200);
            pointer(document, 'pointermove', box.left - 47, 200);
            pointer(document, 'pointerup', box.left - 47, 200);
            await settled(fixture);
            expect(group('files').getBoundingClientRect().width).toBeCloseTo(width + 50, 0);
        });
    });

    describe('performance', () => {
        it('should neither check the content nor read a position while the pointer moves', async () => {
            const large = TestBed.createComponent(LargeHost);
            document.body.appendChild(large.nativeElement);
            await settled(large);
            const element: HTMLElement = large.nativeElement;
            expect(element.querySelectorAll('[data-p-group]')).toHaveLength(10);
            const original = Element.prototype.getBoundingClientRect;
            let reads = 0;
            const moves = async (source: Element, from: readonly [number, number]) => {
                pointer(source, 'pointerdown', ...from);
                pointer(document, 'pointermove', from[0] + 10, from[1] + 10);
                await settled(large);
                checks = 0;
                reads = 0;
                Element.prototype.getBoundingClientRect = function () {
                    reads++;
                    return original.call(this);
                };
                try {
                    for (let step = 0; step < 30; step++) {
                        pointer(document, 'pointermove', from[0] + step * 12, from[1] + step * 8);
                        await frame();
                    }
                } finally {
                    Element.prototype.getBoundingClientRect = original;
                }
                expect(checks).toBe(0);
                expect(reads).toBe(0);
                key(document.body, 'Escape');
                pointer(document, 'pointerup', 0, 0);
                await settled(large);
            };
            const separator = element.querySelector('[role="separator"]')!;
            const box = separator.getBoundingClientRect();
            await moves(separator, [box.left + 2, box.top + 100]);
            const first = element.querySelector('[data-p-tab="p1"]')!;
            const start = first.getBoundingClientRect();
            await moves(first, [start.left + 10, start.top + 10]);
            large.destroy();
            element.remove();
        });
    });

    describe('a layout in a layout', () => {
        it('should keep to itself', async () => {
            const nested = TestBed.createComponent(NestedHost);
            document.body.appendChild(nested.nativeElement);
            await settled(nested);
            const element: HTMLElement = nested.nativeElement;
            const tabs = Array.from(element.querySelectorAll<HTMLElement>('[data-p-tab]'));
            const named = (name: string) => tabs.find((item) => item.textContent!.includes(name))!;
            const outer = nested.componentInstance.outer();
            const before = outer.view();
            named('Inner A').focus();
            key(named('Inner A'), 'Delete');
            await settled(nested);
            expect(outer.view()).toBe(before);
            const inner = named('Inner B');
            inner.focus();
            // the last group of the inner layout leaves the key to the outer one
            key(inner, 'F6');
            expect(document.activeElement).toBe(named('Outer B'));
            expect(new Set(Array.from(element.querySelectorAll('[id]'), (item) => item.id)).size).toBe(element.querySelectorAll('[id]').length);
            nested.destroy();
            element.remove();
        });
    });

    describe('two layouts on a page', () => {
        it('should keep to themselves', async () => {
            await create();
            const other = TestBed.createComponent(Host);
            document.body.appendChild(other.nativeElement);
            await settled(other);
            const element: HTMLElement = other.nativeElement;
            const mine = groups();
            const theirs = other.componentInstance.layout();
            const target = element.querySelector('[data-p-panel="preview"]')!.getBoundingClientRect();
            // dropped on the other layout: nowhere to land
            await drag(tab('html'), target.left + target.width / 2, target.top + target.height / 2);
            expect(groups()).toEqual(mine);
            expect(other.componentInstance.layout()).toBe(theirs);
            tab('html').focus();
            key(tab('html'), 'Delete');
            await settled(fixture);
            await settled(other);
            expect(host.dock().isOpen('html')).toBe(false);
            expect(other.componentInstance.dock().isOpen('html')).toBe(true);
            const ids = Array.from(document.querySelectorAll('[data-p-tab], [data-p-panel]'), (item) => item.id);
            expect(new Set(ids).size).toBe(ids.length);
            other.destroy();
            element.remove();
        });
    });
});

@Component({
    selector: 'dock-ssr-root',
    imports: [DockLayoutModule],
    template: `
        <p-dock-layout [layout]="layout" stateKey="dock-ssr">
            <ng-template pDockPanel="a" header="A"><p>First</p></ng-template>
            <ng-template pDockPanel="b" header="B"><p>Second</p></ng-template>
        </p-dock-layout>
    `
})
class ServerHost {
    layout: DockLayoutState = { version: 1, root: { direction: 'row', sizes: [0.25, 0.75], children: [{ panels: ['a'] }, { panels: ['b'] }] } };
}

describe('DockLayout on the server', () => {
    // the server platform sets the global document and DOM classes, which every test file shares
    const domAdapter = ɵgetDOM();
    const doc = ɵgetDocument();
    const domClasses = Object.getOwnPropertyNames(globalThis)
        .map((name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)?.value] as const)
        .filter(([, value]) => typeof value === 'function');
    const restore = () => {
        ɵsetRootDomAdapter(domAdapter);
        ɵsetDocument(doc);
        domClasses.forEach(([name, value]) => globalThis[name] !== value && (globalThis[name] = value));
    };

    afterEach(() => {
        restore();
        sessionStorage.removeItem('dock-ssr');
    });

    for (const saved of [false, true]) {
        it(`should render the layout with percentages, and take the page over${saved ? ', then read the saved layout' : ''}`, async () => {
            const html = await renderApplication((context) => bootstrapApplication(ServerHost, { providers: [provideZonelessChangeDetection(), provideServerRendering(), provideClientHydration()] }, context), {
                document: '<html><head></head><body><dock-ssr-root></dock-ssr-root></body></html>',
                url: '/'
            });
            const body = new DOMParser().parseFromString(html, 'text/html').body;
            const rendered = Array.from(body.querySelectorAll('[data-p-group]'), (item) => item.getAttribute('style')!);
            expect(rendered).toHaveLength(2);
            expect(rendered[0]).toContain('25%');
            expect(rendered[1]).toContain('75%');
            expect(body.textContent).toContain('First');
            expect(body.textContent).toContain('Second');
            expect(html).toContain('ngh=');

            // the browser takes this page over as it is
            restore();
            saved &&
                sessionStorage.setItem(
                    'dock-ssr',
                    JSON.stringify({
                        version: 1,
                        root: {
                            direction: 'row',
                            sizes: [0.6, 0.4],
                            children: [
                                { id: 'second', panels: ['b'] },
                                { id: 'first', panels: ['a'] }
                            ]
                        }
                    })
                );
            const errors = vi.spyOn(console, 'error');
            const added = Array.from(body.childNodes, (node) => document.body.appendChild(document.importNode(node, true)));
            const group = document.querySelector('dock-ssr-root [data-p-group]')!;
            const width = group.getBoundingClientRect().width;
            const app = await bootstrapApplication(ServerHost, { providers: [provideZonelessChangeDetection(), provideClientHydration()] });
            try {
                await app.whenStable();
                await frame();
                await frame();
                const first = document.querySelector('dock-ssr-root [data-p-group]')!;
                if (saved) {
                    expect(first.querySelector('[data-p-tab]')!.getAttribute('data-p-tab')).toBe('b');
                    expect(first.getBoundingClientRect().width).toBeGreaterThan(width);
                } else {
                    expect(first).toBe(group);
                    expect(group.getBoundingClientRect().width).toBeCloseTo(width, 0);
                }
                expect(errors).not.toHaveBeenCalled();
            } finally {
                app.destroy();
                errors.mockRestore();
                added.forEach((node) => node.remove());
            }
        });
    }
});
