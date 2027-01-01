import { Component, ErrorHandler, input, provideZonelessChangeDetection, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { Exhaustive } from '@exhaustive-ui/core/config';
import { DatePickerModule } from '@exhaustive-ui/core/datepicker';
import { DialogModule } from '@exhaustive-ui/core/dialog';
import { PopoverModule } from '@exhaustive-ui/core/popover';
import type { DockLayoutBeforeCloseEvent, DockLayoutState, DockPanelItem } from '@exhaustive-ui/core/types/docklayout';
import { DockLayout, DockLayoutModule } from './docklayout';

const frame = () => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve)));
const wait = (time: number) => new Promise((resolve) => setTimeout(resolve, time));

const settled = async (fixture: ComponentFixture<unknown>) => {
    for (let turn = 0; turn < 3; turn++) {
        await fixture.whenStable();
        await frame();
    }
};

const until = async (what: () => unknown) => {
    for (let turn = 0; turn < 100 && !what(); turn++) {
        await wait(20);
    }
    expect(what()).toBeTruthy();
};

const key = (element: Element, name: string, init: KeyboardEventInit = {}) => {
    const event = new KeyboardEvent('keydown', { key: name, code: name, keyCode: name === 'Escape' ? 27 : 0, bubbles: true, cancelable: true, ...init });
    element.dispatchEvent(event);
    return event;
};

const pointer = (target: EventTarget, type: string, x: number, y: number) => target.dispatchEvent(new PointerEvent(type, { pointerId: 7, isPrimary: true, button: 0, clientX: x, clientY: y, bubbles: true, cancelable: true }));

const row = (...groups: string[][]): DockLayoutState => ({ version: 1, root: { direction: 'row', children: groups.map((panels) => ({ id: `g-${panels[0]}`, panels })) } });

/** A layout without what the component adds for itself. */
const bare = (layout: DockLayoutState | null | undefined) => ({ root: layout!.root, floating: layout!.floating ?? [], minimized: layout!.minimized ?? [], maximized: layout!.maximized ?? null });

let created: string[] = [];

@Component({ selector: 'app-probe', standalone: true, template: `<input class="field" />` })
class Probe {
    name = input('');
    ngOnInit() {
        created.push(this.name());
    }
}

@Component({
    standalone: true,
    imports: [DockLayoutModule, DialogModule, PopoverModule, DatePickerModule, FormsModule, Probe],
    template: `
        <button type="button" class="outside">Outside</button>
        <div style="height: 500px; transform-origin: 0 0" [style.width.px]="width()" [style.transform]="transform()" [style.zoom]="zoom()" [dir]="dir()">
            <p-dock-layout
                [(layout)]="layout"
                [stateKey]="stateKey()"
                [maximizable]="maximizable()"
                [locked]="locked()"
                [panels]="items()"
                (onBeforeClose)="answer?.($event)"
                (onClose)="closes.push($event.panel)"
                (onLayoutChange)="changes.push($event.action)"
            >
                <ng-template pDockPanel="a" header="A">
                    <app-probe name="a" />
                    <button type="button" class="seen" style="visibility: visible; position: absolute; top: 50px; left: 5px">Seen</button>
                    <p-datepicker class="calendar" [ngModel]="null" />
                    <button type="button" class="opener" (click)="popover.toggle($event)">Open</button>
                    <p-popover #popover><button type="button" class="in-popover">In</button></p-popover>
                    <p-dialog header="Dialog" [visible]="dialog()" (visibleChange)="dialog.set($event)"><input class="in-dialog" /></p-dialog>
                    <dialog class="native"><input class="in-native" /></dialog>
                    <iframe class="frame-a" title="A" srcdoc="<p>A</p>" style="width: 100px; height: 60px"></iframe>
                </ng-template>
                <ng-template pDockPanel="b" header="B" [closable]="closable()"><app-probe name="b" /></ng-template>
                <ng-template pDockPanel="c" header="C" [minSize]="minSize()"><app-probe name="c" /><iframe class="frame-c" title="C" srcdoc="<p>C</p>" style="width: 100px; height: 60px"></iframe></ng-template>
                <ng-template [pDockPanelItem]="items()" let-item><app-probe [name]="item.id" /></ng-template>
            </p-dock-layout>
        </div>
        <p-dialog header="Close?" [modal]="true" [visible]="asking()" (visibleChange)="asking.set($event)"
            ><button type="button" class="yes" (click)="reply(true)">Yes</button><button type="button" class="no" (click)="reply(false)">No</button></p-dialog
        >
    `
})
class Workspace {
    layout = signal<DockLayoutState | null | undefined>(row(['a'], ['b', 'c']));
    width = signal(1000);
    transform = signal<string | null>(null);
    zoom = signal<number | null>(null);
    dir = signal<'ltr' | 'rtl'>('ltr');
    stateKey = signal<string | undefined>(undefined);
    maximizable = signal(true);
    locked = signal(false);
    closable = signal(true);
    minSize = signal<{ width: number; height: number } | undefined>(undefined);
    items = signal<DockPanelItem[]>([]);
    dialog = signal(false);
    asking = signal(false);
    answer: ((event: DockLayoutBeforeCloseEvent) => void) | null = null;
    reply: (value: boolean) => void = () => {};
    closes: string[] = [];
    changes: string[] = [];
    dock = viewChild.required(DockLayout);

    /** Asks in a dialog, as an application does for unsaved changes. */
    ask() {
        this.answer = (event) => {
            this.asking.set(true);
            event.waitUntil(
                new Promise<boolean>((resolve) => {
                    this.reply = (value) => {
                        this.asking.set(false);
                        resolve(value);
                    };
                })
            );
        };
    }
}

describe('DockLayout behavior', () => {
    let fixture: ComponentFixture<Workspace>;
    let host: Workspace;
    let root: HTMLElement;

    const create = async (setup?: (host: Workspace) => void) => {
        fixture?.destroy();
        fixture?.nativeElement.remove();
        created = [];
        fixture = TestBed.createComponent(Workspace);
        document.body.appendChild(fixture.nativeElement);
        host = fixture.componentInstance;
        setup?.(host);
        root = fixture.nativeElement;
        await settled(fixture);
    };
    const find = <E extends HTMLElement>(selector: string) => document.querySelector<E>(selector)!;
    const tab = (id: string) => root.querySelector<HTMLElement>(`[data-p-tab="${id}"]`)!;
    const panel = (id: string) => root.querySelector<HTMLElement>(`[data-p-panel="${id}"]`)!;
    const rail = (id: string) => root.querySelector<HTMLElement>(`[data-p-rail="${id}"]`)!;
    const groups = () => Array.from(root.querySelectorAll('[data-p-group]'), (element) => Array.from(element.querySelectorAll('[data-p-tab]'), (item) => item.getAttribute('data-p-tab')));
    const isShown = (id: string) => getComputedStyle(panel(id)).visibility === 'visible';
    const items = (...ids: string[]) => ids.map((id) => ({ id, header: id }));
    const save = (name: string, layout: DockLayoutState) => sessionStorage.setItem(name, JSON.stringify(layout));
    const saved = (name: string) => JSON.parse(sessionStorage.getItem(name)!) as DockLayoutState;
    const keys = ['dock-one', 'dock-two'];

    beforeEach(() => TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), Exhaustive] }));

    afterEach(() => {
        fixture?.destroy();
        fixture?.nativeElement.remove();
        keys.forEach((name) => sessionStorage.removeItem(name));
    });

    describe('panels that arrive late', () => {
        const node = (id: string, ...panels: string[]) => ({ id, panels, active: panels.at(-1)! });
        const layouts: Record<string, DockLayoutState> = {
            'side by side': { version: 1, closed: ['b', 'c'], root: { direction: 'row', sizes: [0.2, 0.3, 0.5], children: [node('1', 'a'), node('2', 'x'), node('3', 'y', 'z')] } },
            'a column': { version: 1, closed: ['b', 'c'], root: { direction: 'row', sizes: [0.2, 0.8], children: [node('1', 'a'), { direction: 'column', sizes: [0.7, 0.3], children: [node('2', 'x'), node('3', 'z', 'y')] }] } },
            maximized: { version: 1, closed: ['b', 'c'], maximized: '2', root: { direction: 'row', sizes: [0.2, 0.3, 0.5], children: [node('1', 'a'), node('2', 'x'), node('3', 'y', 'z')] } },
            'a window and an edge': {
                version: 1,
                closed: ['b', 'c'],
                root: node('1', 'a'),
                floating: [{ ...node('2', 'x'), x: 10, y: 20, width: 300, height: 200 }],
                minimized: [
                    { panel: 'z', side: 'end' },
                    { panel: 'y', side: 'end' }
                ]
            }
        };

        for (const [name, layout] of Object.entries(layouts)) {
            it(`should find the saved layout again: ${name}`, async () => {
                save('dock-one', layout);
                const before = sessionStorage.getItem('dock-one');
                await create((instance) => instance.stateKey.set('dock-one'));
                expect(groups()).toEqual([['a']]);
                expect(sessionStorage.getItem('dock-one')).toBe(before);
                for (const ids of [['z'], ['z', 'x'], ['x', 'y', 'z']]) {
                    host.items.set(items(...ids));
                    await settled(fixture);
                    expect(bare(saved('dock-one'))).toEqual(bare(layout));
                }
                expect(bare(host.dock().view())).toEqual(bare(layout));
                expect(isShown('a')).toBe(!layout.maximized);
                await create((instance) => {
                    instance.stateKey.set('dock-one');
                    instance.items.set(items('x', 'y', 'z'));
                });
                expect(bare(host.dock().view())).toEqual(bare(layout));
            });
        }

        it('should keep the place of what is missing while the user moves the rest', async () => {
            save('dock-one', layouts['side by side']);
            await create((instance) => {
                instance.stateKey.set('dock-one');
                instance.items.set(items('y'));
            });
            // all that is seen of its group: the rest goes along
            host.dock().move('y', { side: 'left' });
            await settled(fixture);
            expect(groups()).toEqual([['y'], ['a']]);
            host.items.set(items('x', 'y', 'z'));
            await settled(fixture);
            expect(groups()).toEqual([['y', 'z'], ['a'], ['x']]);
            // one of two that are seen: the third stays
            host.dock().move('x', { beside: 'z' });
            host.items.set(items('x', 'y'));
            await settled(fixture);
            host.dock().move('y', { side: 'right' });
            await settled(fixture);
            host.items.set(items('x', 'y', 'z'));
            await settled(fixture);
            expect(groups()).toEqual([['z', 'x'], ['a'], ['y']]);
        });

        it('should leave in front the tab that the user works with', async () => {
            save('dock-one', layouts['side by side']);
            await create((instance) => {
                instance.stateKey.set('dock-one');
                instance.items.set(items('y'));
            });
            const field = panel('y').querySelector<HTMLInputElement>('.field')!;
            field.focus();
            key(field, 'k');
            host.items.set(items('y', 'z'));
            await settled(fixture);
            expect(isShown('y')).toBe(true);
            expect(document.activeElement).toBe(field);
        });

        it('should bring back a panel that went away at its place', async () => {
            await create((instance) => {
                instance.layout.set(layouts['side by side']);
                instance.items.set(items('x', 'y', 'z'));
            });
            host.items.set(items('y', 'z'));
            await settled(fixture);
            expect(groups()).toEqual([['a'], ['y', 'z']]);
            host.items.set(items('x', 'y', 'z'));
            await settled(fixture);
            expect(bare(host.dock().view())).toEqual(bare(layouts['side by side']));
        });
    });

    describe('saved layout', () => {
        it('should not create the content of the default layout first', async () => {
            save('dock-one', { ...row(['c', 'b']), closed: ['a'] });
            await create((instance) => instance.stateKey.set('dock-one'));
            expect(groups()).toEqual([['c', 'b']]);
            expect(created).toEqual(['c']);
            expect(host.changes).toEqual([]);
        });

        it('should load the layout of another key, and write nothing over it', async () => {
            save('dock-two', row(['c'], ['b'], ['a']));
            const two = sessionStorage.getItem('dock-two');
            await create((instance) => instance.stateKey.set('dock-one'));
            host.dock().move('c', { side: 'left' });
            await settled(fixture);
            const one = sessionStorage.getItem('dock-one');
            host.stateKey.set('dock-two');
            await settled(fixture);
            expect(groups()).toEqual([['c'], ['b'], ['a']]);
            expect(sessionStorage.getItem('dock-two')).toBe(two);
            expect(sessionStorage.getItem('dock-one')).toBe(one);
            host.dock().close('b');
            await settled(fixture);
            expect(saved('dock-two').closed).toEqual(['b']);
            expect(sessionStorage.getItem('dock-one')).toBe(one);
        });

        it('should start from the layout of the application under a key that has nothing', async () => {
            await create((instance) => instance.stateKey.set('dock-one'));
            host.dock().move('c', { side: 'left' });
            await settled(fixture);
            host.stateKey.set('dock-two');
            await settled(fixture);
            expect(groups()).toEqual([['a'], ['b', 'c']]);
        });

        it('should keep the layout in use when it gets its first key', async () => {
            await create();
            host.dock().move('c', { side: 'left' });
            await settled(fixture);
            host.stateKey.set('dock-one');
            await settled(fixture);
            expect(groups()).toEqual([['c'], ['a'], ['b']]);
            host.dock().close('b');
            await settled(fixture);
            expect(saved('dock-one').closed).toEqual(['b']);
        });

        it('should keep a side that was reduced to nothing', async () => {
            const none = (instance: Workspace) => {
                instance.minSize.set({ width: 0, height: 0 });
                instance.stateKey.set('dock-one');
                instance.layout.set(row(['a'], ['b'], ['c']));
            };
            await create(none);
            const separator = root.querySelectorAll<HTMLElement>('[role="separator"]')[1];
            separator.focus();
            key(separator, 'End');
            await settled(fixture);
            const width = panel('c').offsetWidth;
            expect(width).toBeLessThan(5);
            await create(none);
            expect(panel('c').offsetWidth).toBe(width);
        });

        it('should ignore a maximized group when nothing can restore it', async () => {
            await create((instance) => {
                instance.maximizable.set(false);
                instance.layout.set({ ...row(['a'], ['b', 'c']), maximized: 'g-a' });
            });
            expect(isShown('a') && isShown('b')).toBe(true);
            host.maximizable.set(true);
            await settled(fixture);
            expect(isShown('b')).toBe(false);
        });
    });

    describe('closing', () => {
        it('should give the focus to the neighbour once the dialog that asked is gone', async () => {
            await create();
            host.dock().activate('c');
            await settled(fixture);
            for (const accepted of [false, true]) {
                host.ask();
                tab('c').focus();
                key(tab('c'), 'Delete');
                await until(() => find('.yes'));
                await until(() => find('.p-dialog').contains(document.activeElement));
                find(accepted ? '.yes' : '.no').click();
                await until(() => !find('.yes'));
                await settled(fixture);
                await until(() => document.activeElement === tab(accepted ? 'b' : 'c'));
            }
            expect(host.closes).toEqual(['c']);
        });

        it('should leave the focus where the user went while the dialog closes', async () => {
            await create();
            host.dock().activate('c');
            await settled(fixture);
            host.ask();
            tab('c').focus();
            key(tab('c'), 'Delete');
            await until(() => find('.p-dialog')?.contains(document.activeElement));
            find('.yes').click();
            find('.outside').focus();
            await until(() => !find('.yes'));
            await settled(fixture);
            await wait(100);
            expect(host.closes).toEqual(['c']);
            expect(document.activeElement).toBe(find('.outside'));
        });

        it('should not take the focus when it was outside of the layout', async () => {
            await create();
            host.ask();
            (document.activeElement as HTMLElement | null)?.blur();
            void host.dock().close('c');
            await until(() => find('.yes'));
            find('.yes').click();
            await until(() => !find('.yes'));
            await settled(fixture);
            expect(root.querySelector('p-dock-layout')!.contains(document.activeElement)).toBe(false);
        });

        it('should not close with an old answer a new panel that has the same identifier', async () => {
            await create((instance) => instance.items.set(items('x')));
            let resolve!: (value: boolean) => void;
            host.answer = (event) => event.waitUntil(new Promise((done) => (resolve = done)));
            const result = host.dock().close('x');
            await settled(fixture);
            host.items.set([]);
            await settled(fixture);
            host.items.set(items('x'));
            await settled(fixture);
            expect(tab('x').getAttribute('aria-busy')).toBeNull();
            resolve(true);
            expect(await result).toBe(false);
            await settled(fixture);
            expect(host.dock().isOpen('x')).toBe(true);
        });

        it('should not close a panel that cannot be closed any more when the answer comes', async () => {
            await create();
            let resolve!: (value: boolean) => void;
            host.answer = (event) => event.waitUntil(new Promise((done) => (resolve = done)));
            const result = host.dock().close('b');
            host.closable.set(false);
            await settled(fixture);
            resolve(true);
            expect(await result).toBe(false);
            expect(host.dock().isOpen('b')).toBe(true);
        });

        it('should leave the panel open when a listener throws, and report the error', async () => {
            const handleError = vi.fn();
            TestBed.overrideProvider(ErrorHandler, { useValue: { handleError } });
            await create();
            host.answer = () => {
                throw new Error('no answer');
            };
            expect(await host.dock().close('b')).toBe(false);
            expect(host.dock().isOpen('b')).toBe(true);
            expect(handleError.mock.calls[0][0].message).toBe('no answer');
            expect(TestBed.inject(ErrorHandler).handleError).toBe(handleError);
            host.answer = null;
            expect(await host.dock().close('b')).toBe(true);
        });

        it('should close from the single group of a small screen', async () => {
            await create((instance) => instance.width.set(400));
            tab('b').click();
            await settled(fixture);
            root.querySelector<HTMLElement>('[data-p-close]')!.click();
            await settled(fixture);
            expect(host.closes).toEqual(['b']);
            expect(isShown('c')).toBe(true);
            tab('c').focus();
            key(tab('c'), 'Delete');
            await settled(fixture);
            expect(groups()).toEqual([['a']]);
            expect(document.activeElement).toBe(tab('a'));
            expect(root.querySelector('[data-p-menu]')).toBeNull();
        });

        it('should ask, and honour closable, in the single group too', async () => {
            await create((instance) => {
                instance.width.set(400);
                instance.closable.set(false);
            });
            tab('b').click();
            await settled(fixture);
            expect(root.querySelector('[data-p-close]')).toBeNull();
            key(tab('b'), 'Delete');
            host.answer = (event) => event.preventDefault();
            tab('c').click();
            await settled(fixture);
            key(tab('c'), 'Delete');
            await settled(fixture);
            expect(host.closes).toEqual([]);
        });

        it('should close a minimized panel from its button and over the layout', async () => {
            await create();
            host.dock().minimize('c');
            host.dock().minimize('b');
            await settled(fixture);
            rail('b').focus();
            key(rail('b'), 'Delete');
            await settled(fixture);
            expect(host.closes).toEqual(['b']);
            expect(document.activeElement).not.toBe(document.body);
            rail('c').click();
            await settled(fixture);
            tab('c').closest('[data-p-group]')!.querySelector<HTMLElement>('[data-p-close]')!.click();
            await settled(fixture);
            expect(host.closes).toEqual(['b', 'c']);
            expect(document.activeElement).not.toBe(document.body);
        });

        it('should close a minimized panel of a locked layout as a docked one, but not one that is not closable', async () => {
            await create((instance) => instance.closable.set(false));
            host.dock().minimize('c');
            host.dock().minimize('b');
            await settled(fixture);
            key(rail('b'), 'Delete');
            host.locked.set(true);
            await settled(fixture);
            rail('b').click();
            await settled(fixture);
            expect(tab('b').closest('[data-p-group]')!.querySelector('[data-p-close]')).toBeNull();
            key(tab('b'), 'Delete');
            await settled(fixture);
            expect(host.closes).toEqual([]);
            rail('c').click();
            await settled(fixture);
            tab('c').closest('[data-p-group]')!.querySelector<HTMLElement>('[data-p-close]')!.click();
            await settled(fixture);
            expect(host.closes).toEqual(['c']);
        });
    });

    describe('escape', () => {
        const states: Record<string, { enter: () => void; on: () => boolean }> = {
            'a maximized group': { enter: () => void host.dock().maximize('a'), on: () => !!host.dock().view().maximized },
            'a minimized panel over the layout': {
                enter: () => {
                    host.dock().minimize('a');
                    host.dock().activate('a');
                },
                on: () => host.dock().overlay() === 'a'
            }
        };
        const overlays: Record<string, { open: () => void; from: () => HTMLElement; closed: () => boolean }> = {
            'a dialog': { open: () => host.dialog.set(true), from: () => find('.in-dialog'), closed: () => !find('.in-dialog') },
            'a popover, from inside': { open: () => find('.opener').click(), from: () => find('.in-popover'), closed: () => !find('.in-popover') },
            'a popover, from its button': { open: () => find('.opener').click(), from: () => (find('.in-popover') ? find('.opener') : null!), closed: () => !find('.in-popover') },
            'a calendar': {
                open: () => {
                    find('.calendar input').focus();
                    find('.calendar input').click();
                },
                from: () => (find('.p-datepicker-panel') ? find('.calendar input') : null!),
                closed: () => !find('.p-datepicker-panel')
            }
        };
        for (const [state, { enter, on }] of Object.entries(states)) {
            for (const [name, overlay] of Object.entries(overlays)) {
                it(`should close ${name} first, then ${state}`, async () => {
                    await create();
                    enter();
                    await settled(fixture);
                    expect(on()).toBe(true);
                    overlay.open();
                    await until(() => overlay.from());
                    await wait(250);
                    await settled(fixture);
                    overlay.from().focus();
                    key(overlay.from(), 'Escape');
                    await until(overlay.closed);
                    await settled(fixture);
                    expect(on()).toBe(true);
                    key(panel('a').querySelector('.field')!, 'Escape');
                    await settled(fixture);
                    expect(on()).toBe(false);
                });
            }
        }

        it('should leave the key to a native dialog', async () => {
            await create();
            host.dock().maximize('a');
            await settled(fixture);
            find<HTMLDialogElement>('.native').showModal();
            key(find('.in-native'), 'Escape');
            await settled(fixture);
            expect(host.dock().view().maximized).toBeTruthy();
            find<HTMLDialogElement>('.native').close();
        });
    });

    describe('iframes', () => {
        const enter = async (selector: string, from: HTMLElement) => {
            window.focus();
            from.focus();
            await frame();
            const element = find<HTMLIFrameElement>(selector);
            element.focus();
            await wait(50);
            await settled(fixture);
            expect(document.activeElement).toBe(element);
        };

        it('should put a minimized panel away, but not from its own iframe', async () => {
            await create();
            host.dock().minimize('c');
            host.dock().activate('c');
            await settled(fixture);
            await enter('.frame-c', tab('c'));
            expect(host.dock().overlay()).toBe('c');
            await enter('.frame-a', tab('c'));
            expect(host.dock().overlay()).toBeNull();
            expect(document.activeElement).toBe(find('.frame-a'));
        });

        it('should bring its window to the front', async () => {
            await create();
            host.dock().float('c');
            host.dock().float('b');
            await settled(fixture);
            await enter('.frame-c', find('.outside'));
            expect(host.dock().view().floating.at(-1)!.panels).toEqual(['c']);
            expect(host.dock().activePanel()).toBe('c');
        });

        it('should see it without a blur of the window, as in Firefox', async () => {
            await create();
            host.dock().minimize('c');
            host.dock().activate('c');
            await settled(fixture);
            tab('c').focus();
            const silent = (event: Event) => event.stopImmediatePropagation();
            window.addEventListener('blur', silent, true);
            try {
                pointer(find('.frame-a'), 'pointerover', 0, 0);
                find('.frame-a').focus();
                await until(() => host.dock().overlay() === null);
            } finally {
                window.removeEventListener('blur', silent, true);
            }
        });

        it('should see the focus go from an iframe to another', async () => {
            await create();
            host.dock().minimize('c');
            host.dock().activate('c');
            await settled(fixture);
            await enter('.frame-c', tab('c'));
            find('.frame-a').focus();
            await until(() => host.dock().overlay() === null);
            expect(document.activeElement).toBe(find('.frame-a'));
        });
    });

    describe('a page that is scaled', () => {
        for (const [name, setup] of Object.entries<(instance: Workspace) => void>({ transform: (instance) => instance.transform.set('scale(0.5)'), zoom: (instance) => instance.zoom.set(0.5) })) {
            it(`should follow the pointer: ${name}`, async () => {
                await create(setup);
                const separator = root.querySelector<HTMLElement>('[role="separator"]')!;
                const from = separator.getBoundingClientRect();
                pointer(separator, 'pointerdown', from.x, from.y + 20);
                pointer(document, 'pointermove', from.x + 60, from.y + 20);
                await frame();
                pointer(document, 'pointerup', from.x + 60, from.y + 20);
                await settled(fixture);
                expect(Math.abs(separator.getBoundingClientRect().x - from.x - 60)).toBeLessThan(2);

                const start = tab('b').getBoundingClientRect();
                const target = panel('a').getBoundingClientRect();
                pointer(tab('b'), 'pointerdown', start.x + 5, start.y + 5);
                pointer(document, 'pointermove', start.x + 20, start.y + 20);
                await settled(fixture);
                pointer(document, 'pointermove', target.right - 5, target.y + target.height / 2);
                await settled(fixture);
                await wait(250);
                const place = root.querySelector('[data-p-drop]')!.getBoundingClientRect();
                expect(Math.abs(place.right - target.right)).toBeLessThan(4);
                expect(place.width).toBeLessThan(target.width * 0.6);
                pointer(document, 'pointerup', target.right - 5, target.y + target.height / 2);
                await settled(fixture);
                expect(groups()).toEqual([['a'], ['b'], ['c']]);

                host.dock().float('c');
                await settled(fixture);
                const header = tab('c').closest('[data-p-group]')!.firstElementChild!;
                const before = header.getBoundingClientRect();
                pointer(header, 'pointerdown', before.right - 60, before.y + 5);
                pointer(document, 'pointermove', before.right - 100, before.y + 35);
                pointer(document, 'pointerup', before.right - 100, before.y + 35);
                await settled(fixture);
                const after = header.getBoundingClientRect();
                expect(Math.abs(after.x - before.x + 40)).toBeLessThan(2);
                expect(Math.abs(after.y - before.y - 30)).toBeLessThan(2);
            });
        }
    });

    describe('windows', () => {
        it('should repair the bounds it is given', async () => {
            await create();
            expect(host.dock().float('c', { x: Number.NaN, y: -50, width: -5, height: Infinity })).toBe(true);
            await settled(fixture);
            const [bounds] = host.dock().view().floating;
            for (const side of ['x', 'y', 'width', 'height'] as const) {
                expect(Number.isFinite(bounds[side]) && bounds[side] >= 0, side).toBe(true);
            }
            expect(bounds.width).toBeGreaterThan(50);
        });

        it('should join a window from the menu, and a docked group from the window', async () => {
            const join = async (id: string) => {
                key(tab(id), 'F10', { shiftKey: true });
                await settled(fixture);
                const entry = Array.from(document.querySelectorAll<HTMLElement>('[role="menuitem"]')).find((item) => /next group/i.test(item.textContent!))!;
                entry.querySelector<HTMLElement>('a, [data-pc-section="itemlink"]')!.click();
                await settled(fixture);
                await wait(250);
                await settled(fixture);
            };
            await create((instance) => instance.layout.set(row(['a'], ['b'])));
            host.dock().float('c');
            await settled(fixture);
            expect(groups()).toEqual([['a'], ['b'], ['c']]);
            await join('b');
            expect(groups()).toEqual([['a'], ['c', 'b']]);
            await join('b');
            expect(groups()).toEqual([['a', 'b'], ['c']]);
        });
    });

    describe('what is seen', () => {
        it('should keep the panel used in the single group in front', async () => {
            await create();
            host.width.set(400);
            await settled(fixture);
            tab('c').click();
            await settled(fixture);
            host.width.set(1000);
            await settled(fixture);
            expect(isShown('c')).toBe(true);
            expect(host.dock().activePanel()).toBe('c');
            expect(host.changes).toEqual(['activate']);
        });

        it('should keep the content of the first panel that is ever hidden', async () => {
            await create((instance) => instance.layout.set({ ...row(['a'], ['b']), closed: ['c'] }));
            const field = panel('b').querySelector<HTMLInputElement>('.field')!;
            field.value = 'kept';
            host.dock().maximize('a');
            await settled(fixture);
            expect(isShown('b')).toBe(false);
            expect(panel('b').querySelector('.field')).toBe(field);
            expect(created).toEqual(['a', 'b']);
        });

        it('should hide what a hidden panel shows on purpose', async () => {
            await create((instance) => instance.layout.set(row(['b', 'a'], ['c'])));
            host.dock().activate('a');
            await settled(fixture);
            const box = find('.seen').getBoundingClientRect();
            const at = () => document.elementFromPoint(box.x + 4, box.y + 4);
            expect(at()).toBe(find('.seen'));
            host.dock().activate('b');
            await settled(fixture);
            expect(at()).not.toBe(find('.seen'));
            expect(getComputedStyle(panel('a')).clipPath).toBe('inset(100%)');
            expect(getComputedStyle(panel('b')).clipPath).toBe('none');
        });

        it('should show on which side there are more tabs, in both directions', async () => {
            const ids = Array.from({ length: 20 }, (_, index) => `long-name-${index}`);
            for (const dir of ['ltr', 'rtl'] as const) {
                await create((instance) => {
                    instance.dir.set(dir);
                    instance.items.set(items(...ids));
                    instance.layout.set({ version: 1, closed: ['b', 'c'], root: { direction: 'row', children: [{ panels: ['a'] }, { panels: ids }] } });
                });
                const list = tab(ids[0]).parentElement!;
                const inside = (id: string) => {
                    const [outer, inner] = [list.getBoundingClientRect(), tab(id).getBoundingClientRect()];
                    return inner.left >= outer.left - 1 && inner.right <= outer.right + 1;
                };
                const [first, last] = dir === 'ltr' ? ['right', 'left'] : ['left', 'right'];
                expect(list.getAttribute('data-p-more')).toBe(first);
                host.dock().activate(ids[10]);
                await settled(fixture);
                expect(list.getAttribute('data-p-more')).toBe('left right');
                expect(inside(ids[10])).toBe(true);
                host.dock().activate(ids[19]);
                await settled(fixture);
                expect(list.getAttribute('data-p-more')).toBe(last);
                expect(inside(ids[19])).toBe(true);
                host.width.set(700);
                await settled(fixture);
                expect(inside(ids[19])).toBe(true);
            }
        });
    });
});
