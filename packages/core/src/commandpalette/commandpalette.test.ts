import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Exhaustive, provideExhaustive } from '@exhaustive-ui/core/config';
import type { CommandPaletteFilter, CommandPaletteItem, CommandPalettePageChangeEvent, CommandPaletteSearchEvent, CommandPaletteSelectEvent } from '@exhaustive-ui/core/types/commandpalette';
import { CommandPalette, commandPaletteFuzzyMatch } from './commandpalette';

const flush = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));

const ran: string[] = [];

const buildItems = (): CommandPaletteItem[] => [
    {
        label: 'Files',
        items: [
            { id: 'new-file', label: 'New File', icon: 'pi pi-file', shortcut: 'mod+n', keywords: ['create', 'document'], command: () => ran.push('new-file') },
            { id: 'open-file', label: 'Open File', icon: 'pi pi-folder-open', shortcut: ['⌘', 'O'], command: () => ran.push('open-file') },
            { id: 'save', label: 'Save', disabled: true, command: () => ran.push('save') },
            { id: 'hidden', label: 'Hidden command', visible: false }
        ]
    },
    {
        label: 'Preferences',
        items: [
            {
                id: 'theme',
                label: 'Change Theme',
                placeholder: 'Choose a theme',
                children: [
                    { id: 'light', label: 'Light', command: () => ran.push('light') },
                    { id: 'dark', label: 'Dark', command: () => ran.push('dark') },
                    { id: 'contrast', label: 'High contrast', children: [{ id: 'hc-dark', label: 'High contrast dark', command: () => ran.push('hc-dark') }] }
                ]
            },
            { id: 'settings', label: 'Open Settings', description: 'Every preference', routerLink: '/settings', queryParams: { tab: 'general' } }
        ]
    },
    { id: 'help', label: 'Help', closeOnSelect: false, command: () => ran.push('help') }
];

@Component({
    standalone: true,
    imports: [CommandPalette],
    template: `
        <button id="opener">Open</button>
        <p-command-palette
            [items]="items()"
            [(visible)]="visible"
            [(query)]="query"
            [shortcut]="shortcut()"
            [recent]="recent()"
            [recentLimit]="2"
            [loop]="loop()"
            (onSelect)="selected.push($event)"
            (onSearch)="searches.push($event)"
            (onPageChange)="pages.push($event)"
            (onShow)="shown = shown + 1"
            (onHide)="hidden = hidden + 1"
        />
    `
})
class ModalHost {
    items = signal<CommandPaletteItem[]>(buildItems());
    visible = signal(false);
    query = signal('');
    shortcut = signal<string | false>('mod+k');
    recent = signal(false);
    loop = signal(true);
    selected: CommandPaletteSelectEvent[] = [];
    searches: CommandPaletteSearchEvent[] = [];
    pages: CommandPalettePageChangeEvent[] = [];
    shown = 0;
    hidden = 0;
}

@Component({
    standalone: true,
    imports: [CommandPalette],
    template: `<p-command-palette inline [items]="items()" [filter]="filter()" [shouldFilter]="shouldFilter()" [loading]="loading()" [delay]="delay()" [showHints]="showHints()" [labels]="labels()" (onSearch)="searches.push($event)" />`
})
class InlineHost {
    items = signal<CommandPaletteItem[]>(buildItems());
    filter = signal<CommandPaletteFilter | undefined>(undefined);
    shouldFilter = signal(true);
    loading = signal(false);
    delay = signal(0);
    showHints = signal(true);
    labels = signal<any>(undefined);
    searches: CommandPaletteSearchEvent[] = [];
}

@Component({
    standalone: true,
    imports: [CommandPalette],
    template: `
        <p-command-palette inline [items]="items">
            <ng-template #item let-item let-active="active" let-segments="segments">
                <span class="custom-item" [attr.data-active]="active">{{ item.label }}:{{ segments.length }}</span>
            </ng-template>
            <ng-template #group let-label="label" let-count="count"
                ><span class="custom-group">{{ label }} ({{ count }})</span></ng-template
            >
            <ng-template #empty let-query="query"
                ><span class="custom-empty">Nothing for {{ query }}</span></ng-template
            >
            <ng-template #header let-count="count"
                ><div class="custom-header">{{ count }} commands</div></ng-template
            >
            <ng-template #footer let-page="page"
                ><div class="custom-footer">{{ page?.label ?? 'root' }}</div></ng-template
            >
        </p-command-palette>
    `
})
class TemplatesHost {
    items = buildItems();
}

@Component({
    standalone: true,
    imports: [CommandPalette],
    template: `<p-command-palette inline [items]="items" virtualScroll [virtualScrollItemSize]="36" scrollHeight="180px" [pt]="pt" />`
})
class VirtualHost {
    items: CommandPaletteItem[] = [{ label: 'Many', items: Array.from({ length: 500 }, (_, i) => ({ id: `cmd-${i}`, label: `Command ${i}` })) }];
    pt = { list: { 'data-test': 'list' } };
}

describe('commandPaletteFuzzyMatch', () => {
    it('should match the characters of the query in order', () => {
        expect(commandPaletteFuzzyMatch('New File', 'nf')?.matches).toEqual([0, 4]);
        expect(commandPaletteFuzzyMatch('New File', 'fn')).toBeNull();
        expect(commandPaletteFuzzyMatch('New File', 'xyz')).toBeNull();
    });

    it('should ignore case, accents and spaces of the query', () => {
        expect(commandPaletteFuzzyMatch('Préférences', 'prefe')).not.toBeNull();
        expect(commandPaletteFuzzyMatch('New File', 'new file')?.matches).toEqual([0, 1, 2, 4, 5, 6, 7]);
    });

    it('should prefer consecutive characters and word starts', () => {
        const consecutive = commandPaletteFuzzyMatch('Open File', 'file')!;
        expect(consecutive.matches).toEqual([5, 6, 7, 8]);
        const prefix = commandPaletteFuzzyMatch('Settings', 'set')!.score;
        const middle = commandPaletteFuzzyMatch('Reset', 'set')!.score;
        expect(prefix).toBeGreaterThan(middle);
        const exact = commandPaletteFuzzyMatch('Save', 'save')!.score;
        const longer = commandPaletteFuzzyMatch('Save As', 'save')!.score;
        expect(exact).toBeGreaterThan(longer);
    });

    it('should match camelCase boundaries', () => {
        expect(commandPaletteFuzzyMatch('toggleSidebar', 'ts')?.matches).toEqual([0, 6]);
    });

    it('should return an empty match for an empty query', () => {
        expect(commandPaletteFuzzyMatch('Anything', '  ')).toEqual({ score: 0, matches: [] });
        expect(commandPaletteFuzzyMatch(undefined, 'a')).toBeNull();
    });
});

describe('CommandPalette', () => {
    let fixture: ComponentFixture<ModalHost>;
    let host: ModalHost;
    let palette: CommandPalette;

    beforeEach(async () => {
        ran.length = 0;
        await TestBed.configureTestingModule({
            imports: [ModalHost, InlineHost, TemplatesHost, VirtualHost],
            providers: [provideZonelessChangeDetection(), provideRouter([])]
        }).compileComponents();

        fixture = TestBed.createComponent(ModalHost);
        host = fixture.componentInstance;
        fixture.detectChanges();
        await fixture.whenStable();
        palette = fixture.debugElement.children[1].componentInstance as CommandPalette;
    });

    afterEach(() => {
        fixture.destroy();
        document.querySelectorAll('.p-dialog-mask').forEach((mask) => mask.remove());
    });

    const render = async (f: ComponentFixture<any> = fixture) => {
        f.detectChanges();
        await f.whenStable();
        f.detectChanges();
    };

    const settle = async (f: ComponentFixture<any> = fixture) => {
        await render(f);
        await flush(30);
        await render(f);
    };

    const input = (el: ParentNode = document) => el.querySelector('.p-commandpalette-input') as HTMLInputElement;

    const options = (el: ParentNode = document) => Array.from(el.querySelectorAll('.p-commandpalette-option')) as HTMLElement[];

    const labels = (el: ParentNode = document) => options(el).map((option) => option.querySelector('.p-commandpalette-option-label')?.textContent?.trim());

    const active = (el: ParentNode = document) => el.querySelector('.p-commandpalette-option.p-focus') as HTMLElement | null;

    const press = async (name: string, init: KeyboardEventInit = {}, f: ComponentFixture<any> = fixture, el: ParentNode = document) => {
        const event = new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...init });
        input(el).dispatchEvent(event);
        await render(f);
        return event;
    };

    const type = async (text: string, f: ComponentFixture<any> = fixture, el: ParentNode = document) => {
        const field = input(el);
        field.value = text;
        field.dispatchEvent(new Event('input', { bubbles: true }));
        await render(f);
    };

    const shortcut = async (init: KeyboardEventInit, target: EventTarget = document.body) => {
        const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init });
        target.dispatchEvent(event);
        await settle();
        return event;
    };

    const open = async () => {
        host.visible.set(true);
        await settle();
    };

    describe('Opening', () => {
        it('should render nothing until opened', () => {
            expect(document.querySelector('.p-commandpalette-dialog')).toBeNull();
            expect(fixture.nativeElement.querySelector('p-command-palette').classList).toContain('p-commandpalette');
        });

        it('should open on Ctrl+K and Cmd+K, and close on the same shortcut', async () => {
            const event = await shortcut({ key: 'k', ctrlKey: true });
            expect(event.defaultPrevented).toBe(true);
            expect(host.visible()).toBe(true);
            expect(document.querySelector('.p-commandpalette-dialog')).not.toBeNull();
            await shortcut({ key: 'k', ctrlKey: true });
            expect(host.visible()).toBe(false);
            await shortcut({ key: 'K', metaKey: true });
            expect(host.visible()).toBe(true);
        });

        it('should ignore other keys and disabled shortcuts', async () => {
            await shortcut({ key: 'k' });
            await shortcut({ key: 'j', ctrlKey: true });
            await shortcut({ key: 'k', ctrlKey: true, altKey: true });
            expect(host.visible()).toBe(false);
            host.shortcut.set(false);
            await render();
            await shortcut({ key: 'k', ctrlKey: true });
            expect(host.visible()).toBe(false);
        });

        it('should support custom shortcuts, without modifier only outside of fields', async () => {
            host.shortcut.set('/');
            await render();
            await shortcut({ key: '/' }, document.getElementById('opener')!);
            expect(host.visible()).toBe(true);
            host.visible.set(false);
            await settle();

            const field = document.createElement('input');
            document.body.appendChild(field);
            await shortcut({ key: '/' }, field);
            expect(host.visible()).toBe(false);
            field.remove();

            host.shortcut.set('ctrl+shift+p');
            await render();
            await shortcut({ key: 'P', ctrlKey: true });
            expect(host.visible()).toBe(false);
            await shortcut({ key: 'P', ctrlKey: true, shiftKey: true });
            expect(host.visible()).toBe(true);
        });

        it('should focus the search input when it opens and emit onShow', async () => {
            await open();
            await flush(400);
            await render();
            expect(document.activeElement).toBe(input());
            expect(host.shown).toBe(1);
        });

        it('should close on Escape and give the focus back', async () => {
            const opener = document.getElementById('opener') as HTMLButtonElement;
            opener.focus();
            await shortcut({ key: 'k', ctrlKey: true }, opener);
            await flush(400);
            await render();
            expect(document.activeElement).toBe(input());
            input().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
            await settle();
            expect(host.visible()).toBe(false);
            await flush(400);
            await settle();
            expect(host.hidden).toBe(1);
            expect(document.activeElement).toBe(opener);
        });

        it('should open and close with the methods', async () => {
            palette.show();
            await settle();
            expect(host.visible()).toBe(true);
            palette.toggle();
            await settle();
            expect(host.visible()).toBe(false);
            palette.toggle();
            await settle();
            expect(host.visible()).toBe(true);
            palette.hide();
            await settle();
            expect(host.visible()).toBe(false);
        });

        it('should render a labelled modal dialog', async () => {
            await open();
            const dialog = document.querySelector('.p-commandpalette-dialog') as HTMLElement;
            expect(dialog.getAttribute('role')).toBe('dialog');
            expect(dialog.getAttribute('aria-modal')).toBe('true');
            const title = document.getElementById(dialog.getAttribute('aria-labelledby')!);
            expect(title?.textContent?.trim()).toBe('Command palette');
            expect(document.querySelector('.p-commandpalette-mask')).not.toBeNull();
        });
    });

    describe('Rendering', () => {
        beforeEach(open);

        it('should render the groups with their headings, without hidden items', () => {
            const headings = Array.from(document.querySelectorAll('.p-commandpalette-group-heading')).map((h) => h.textContent?.trim());
            expect(headings).toEqual(['Files', 'Preferences']);
            expect(labels()).toEqual(['New File', 'Open File', 'Save', 'Change Theme', 'Open Settings', 'Help']);
        });

        it('should render icons, descriptions, shortcut keys and page arrows', () => {
            const [newFile, openFile, , theme, settings] = options();
            expect(newFile.querySelector('.p-commandpalette-option-icon')?.className).toContain('pi-file');
            expect(Array.from(newFile.querySelectorAll('kbd')).map((k) => k.textContent?.trim())).toEqual(['Ctrl', 'N']);
            expect(Array.from(openFile.querySelectorAll('kbd')).map((k) => k.textContent?.trim())).toEqual(['⌘', 'O']);
            expect(settings.querySelector('.p-commandpalette-option-description')?.textContent?.trim()).toBe('Every preference');
            expect(theme.querySelector('.p-commandpalette-option-chevron')).not.toBeNull();
            expect(theme.getAttribute('aria-haspopup')).toBe('listbox');
        });

        it('should show the Mac symbols on Apple devices', async () => {
            palette.isMac.set(true);
            await render();
            expect(Array.from(options()[0].querySelectorAll('kbd')).map((k) => k.textContent?.trim())).toEqual(['⌘', 'N']);
        });

        it('should render the default key hints in the footer', () => {
            const footer = document.querySelector('.p-commandpalette-footer') as HTMLElement;
            expect(footer.textContent).toContain('to navigate');
            expect(footer.textContent).toContain('to select');
            expect(footer.textContent).toContain('to close');
            expect(footer.getAttribute('aria-hidden')).toBe('true');
        });
    });

    describe('Accessibility', () => {
        beforeEach(open);

        it('should follow the combobox with listbox popup pattern', () => {
            const field = input();
            const list = document.querySelector('[role="listbox"]') as HTMLElement;
            expect(field.getAttribute('role')).toBe('combobox');
            expect(field.getAttribute('aria-autocomplete')).toBe('list');
            expect(field.getAttribute('aria-expanded')).toBe('true');
            expect(field.getAttribute('aria-controls')).toBe(list.id);
            expect(field.getAttribute('aria-label')).toBe('Search commands');
            expect(list.getAttribute('aria-label')).toBe('Commands');
            expect(field.getAttribute('aria-activedescendant')).toBe(options()[0].id);
            expect(options()[0].getAttribute('aria-selected')).toBe('true');
            expect(options()[1].getAttribute('aria-selected')).toBe('false');
            expect(options()[2].getAttribute('aria-disabled')).toBe('true');
        });

        it('should label the groups with their headings', () => {
            const group = document.querySelector('[role="group"]') as HTMLElement;
            const heading = document.getElementById(group.getAttribute('aria-labelledby')!) as HTMLElement;
            expect(heading.textContent?.trim()).toBe('Files');
            expect(heading.getAttribute('aria-hidden')).toBe('true');
        });

        it('should announce the number of results', async () => {
            const status = document.querySelector('[role="status"]') as HTMLElement;
            expect(status.textContent?.trim()).toBe('6 results');
            await type('file');
            expect(status.textContent?.trim()).toBe('2 results');
            await type('zzzz');
            expect(status.textContent?.trim()).toBe('No results found');
            expect(input().getAttribute('aria-expanded')).toBe('false');
            expect(input().hasAttribute('aria-controls')).toBe(false);
            expect(input().hasAttribute('aria-activedescendant')).toBe(false);
        });
    });

    describe('Filtering', () => {
        beforeEach(open);

        it('should filter with fuzzy matching and highlight the matched characters', async () => {
            await type('opfi');
            expect(labels()).toEqual(['Open File']);
            const marks = Array.from(options()[0].querySelectorAll('mark')).map((m) => m.textContent);
            expect(marks).toEqual(['Op', 'Fi']);
            expect(host.query()).toBe('opfi');
        });

        it('should match keywords without highlighting the label', async () => {
            await type('create');
            expect(labels()).toEqual(['New File']);
            expect(options()[0].querySelector('mark')).toBeNull();
        });

        it('should rank the best matches first, groups included', async () => {
            await type('open');
            expect(labels()).toEqual(['Open File', 'Open Settings']);
            await type('set');
            // Open Settings matches a word start; the Files group has no match and disappears.
            expect(labels()[0]).toBe('Open Settings');
            expect(Array.from(document.querySelectorAll('.p-commandpalette-group-heading')).map((h) => h.textContent?.trim())).not.toContain('Files');
        });

        it('should activate the first result after each change', async () => {
            await press('ArrowDown');
            expect(active()?.textContent).toContain('Open File');
            await type('help');
            expect(active()?.textContent).toContain('Help');
        });

        it('should show the empty message', async () => {
            await type('qqqq');
            expect(document.querySelector('.p-commandpalette-empty-message')?.textContent?.trim()).toBe('No results found');
            expect(document.querySelector('[role="listbox"]')).toBeNull();
        });

        it('should emit onSearch with the query', async () => {
            await type('fi');
            expect(host.searches.at(-1)).toEqual({ query: 'fi', page: null });
        });
    });

    describe('Keyboard', () => {
        beforeEach(open);

        it('should move with the arrows, skip disabled options and wrap', async () => {
            await press('ArrowDown');
            expect(active()?.textContent).toContain('Open File');
            await press('ArrowDown');
            expect(active()?.textContent).toContain('Change Theme');
            await press('ArrowUp');
            expect(active()?.textContent).toContain('Open File');
            await press('ArrowUp');
            await press('ArrowUp');
            expect(active()?.textContent).toContain('Help');
            await press('ArrowDown');
            expect(active()?.textContent).toContain('New File');
            expect(input().getAttribute('aria-activedescendant')).toBe(active()!.id);
        });

        it('should act on the new list when a key follows typing before a render', async () => {
            const field = input();
            field.value = 'file';
            field.dispatchEvent(new Event('input', { bubbles: true }));
            field.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }));
            await render();
            // ArrowUp wraps from the first result of the new list to its last one, not to the last command of the old list.
            expect(labels()).toEqual(['New File', 'Open File']);
            expect(active()?.textContent).toContain('Open File');
        });

        it('should not wrap when loop is false', async () => {
            host.loop.set(false);
            await render();
            await press('ArrowUp');
            expect(active()?.textContent).toContain('New File');
            await press('End');
            await press('ArrowDown');
            expect(active()?.textContent).toContain('Help');
        });

        it('should go to the first and last options with Home, End, PageUp and PageDown', async () => {
            let event = await press('End');
            expect(event.defaultPrevented).toBe(true);
            expect(active()?.textContent).toContain('Help');
            await press('Home');
            expect(active()?.textContent).toContain('New File');
            await press('PageDown');
            expect(active()?.textContent).toContain('Help');
            event = await press('PageUp');
            expect(event.defaultPrevented).toBe(true);
            expect(active()?.textContent).toContain('New File');
        });

        it('should run the active command with Enter and close', async () => {
            await press('ArrowDown');
            const event = await press('Enter');
            expect(event.defaultPrevented).toBe(true);
            expect(ran).toEqual(['open-file']);
            expect(host.selected[0].item.id).toBe('open-file');
            expect(host.selected[0].path).toEqual([]);
            await settle();
            expect(host.visible()).toBe(false);
        });

        it('should keep the palette open for an item with closeOnSelect false', async () => {
            await press('End');
            await press('Enter');
            expect(ran).toEqual(['help']);
            await settle();
            expect(host.visible()).toBe(true);
        });

        it('should navigate to the routerLink of a command', async () => {
            const router = TestBed.inject(Router);
            const spy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
            await type('settings');
            await press('Enter');
            expect(spy).toHaveBeenCalledWith(['/settings'], { queryParams: { tab: 'general' }, fragment: undefined });
        });

        it('should scroll the active option into view', async () => {
            const spy = vi.spyOn(HTMLElement.prototype, 'scrollIntoView');
            await press('ArrowDown');
            expect(spy).toHaveBeenCalled();
            spy.mockRestore();
        });
    });

    describe('Mouse', () => {
        beforeEach(open);

        it('should activate an option when the pointer moves over it', async () => {
            const target = options()[3];
            target.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: 10, clientY: 10 }));
            await render();
            expect(active()).toBe(options()[3]);
            // A disabled option is not activated.
            options()[2].dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: 20, clientY: 20 }));
            await render();
            expect(active()).toBe(options()[3]);
        });

        it('should run a command on click and ignore disabled ones', async () => {
            options()[2].click();
            await render();
            expect(ran).toEqual([]);
            options()[0].click();
            await render();
            expect(ran).toEqual(['new-file']);
        });

        it('should keep the focus in the input on mousedown', () => {
            const event = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
            options()[0].dispatchEvent(event);
            expect(event.defaultPrevented).toBe(true);
        });
    });

    describe('Pages', () => {
        beforeEach(open);

        const openTheme = async () => {
            await type('theme');
            await press('Enter');
        };

        it('should open a nested page with a breadcrumb and its placeholder', async () => {
            await openTheme();
            expect(labels()).toEqual(['Light', 'Dark', 'High contrast']);
            expect(input().value).toBe('');
            expect(host.query()).toBe('');
            expect(input().placeholder).toBe('Choose a theme');
            const crumbs = Array.from(document.querySelectorAll('.p-commandpalette-breadcrumb-item')).map((c) => c.textContent?.trim());
            expect(crumbs).toEqual(['Home', 'Change Theme']);
            expect(document.querySelector('[aria-current="page"]')?.textContent?.trim()).toBe('Change Theme');
            expect(host.pages.at(-1)?.page?.id).toBe('theme');
            expect(host.visible()).toBe(true);
            expect(document.querySelector('[role="status"]')?.textContent?.trim()).toBe('Change Theme page, 3 results');
            expect(document.querySelector('.p-commandpalette-footer')?.textContent).toContain('to go back');
        });

        it('should filter a page and run its commands with the path', async () => {
            await openTheme();
            await type('dark');
            expect(labels()).toEqual(['Dark']);
            await press('Enter');
            expect(ran).toEqual(['dark']);
            expect(host.selected[0].path.map((p) => p.id)).toEqual(['theme']);
        });

        it('should go back with Backspace on an empty input', async () => {
            await openTheme();
            await press('End');
            await press('Enter');
            expect(labels()).toEqual(['High contrast dark']);
            await type('x');
            let event = await press('Backspace');
            expect(event.defaultPrevented).toBe(false);
            await type('');
            event = await press('Backspace');
            expect(event.defaultPrevented).toBe(true);
            expect(labels()).toEqual(['Light', 'Dark', 'High contrast']);
            await press('Backspace');
            expect(labels()).toContain('New File');
            expect(document.querySelector('.p-commandpalette-breadcrumb')).toBeNull();
            expect(host.pages.at(-1)).toEqual({ page: null, path: [] });
        });

        it('should go back to a page of the breadcrumb on click', async () => {
            await openTheme();
            (document.querySelector('.p-commandpalette-breadcrumb-button') as HTMLButtonElement).click();
            await render();
            expect(labels()).toContain('New File');
        });

        it('should reset the page and the query when it closes', async () => {
            await openTheme();
            await type('da');
            palette.hide();
            await settle();
            await flush(400);
            await settle();
            expect(palette.path()).toEqual([]);
            expect(host.query()).toBe('');
        });
    });

    describe('Recent', () => {
        it('should show the recently run commands first, up to recentLimit', async () => {
            host.recent.set(true);
            await open();
            expect(document.querySelector('.p-commandpalette-group-heading')?.textContent?.trim()).toBe('Files');
            palette.select(host.items()[0].items![1]);
            palette.select(host.items()[2]);
            palette.select(host.items()[0].items![0]);
            await render();
            const headings = Array.from(document.querySelectorAll('.p-commandpalette-group-heading')).map((h) => h.textContent?.trim());
            expect(headings[0]).toBe('Recent');
            expect(labels().slice(0, 2)).toEqual(['New File', 'Help']);
            await type('new');
            expect(Array.from(document.querySelectorAll('.p-commandpalette-group-heading')).map((h) => h.textContent?.trim())).not.toContain('Recent');
            palette.clearRecent();
            await type('');
            expect(Array.from(document.querySelectorAll('.p-commandpalette-group-heading')).map((h) => h.textContent?.trim())).not.toContain('Recent');
        });
    });

    describe('Inline', () => {
        let inline: ComponentFixture<InlineHost>;
        let el: HTMLElement;

        beforeEach(async () => {
            inline = TestBed.createComponent(InlineHost);
            await settle(inline);
            el = inline.nativeElement;
        });

        afterEach(() => inline.destroy());

        it('should render in place without a dialog', () => {
            expect(el.querySelector('p-command-palette')?.classList).toContain('p-commandpalette-inline');
            expect(el.querySelector('.p-dialog')).toBeNull();
            expect(labels(el)).toHaveLength(6);
            expect(el.querySelector('.p-commandpalette-footer')?.textContent).not.toContain('to close');
        });

        it('should clear the query, then leave the page, with Escape', async () => {
            await type('theme', inline, el);
            await press('Enter', {}, inline, el);
            await type('li', inline, el);
            let event = await press('Escape', {}, inline, el);
            expect(event.defaultPrevented).toBe(true);
            expect(input(el).value).toBe('');
            event = await press('Escape', {}, inline, el);
            expect(event.defaultPrevented).toBe(true);
            expect(labels(el)).toContain('New File');
            event = await press('Escape', {}, inline, el);
            expect(event.defaultPrevented).toBe(false);
        });

        it('should focus its input with the shortcut', async () => {
            // Only one palette listens on the page.
            fixture.destroy();
            const event = new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, cancelable: true });
            document.body.dispatchEvent(event);
            await settle(inline);
            expect(event.defaultPrevented).toBe(true);
            expect(document.activeElement).toBe(input(el));
        });

        it('should use a custom filter', async () => {
            inline.componentInstance.filter.set((item, query) => (item.label?.toLowerCase().endsWith(query.toLowerCase()) ? (item.label === 'Open File' ? 2 : 1) : false));
            await type('file', inline, el);
            expect(labels(el)).toEqual(['Open File', 'New File']);
            expect(el.querySelector('mark')).toBeNull();
        });

        it('should show the items as given for a server-side search, with a loader and a debounced onSearch', async () => {
            const host = inline.componentInstance;
            host.shouldFilter.set(false);
            host.delay.set(50);
            host.loading.set(true);
            await render(inline);
            await type('zzz', inline, el);
            expect(labels(el)).toHaveLength(6);
            expect(el.querySelector('.p-commandpalette-loader-icon')).not.toBeNull();
            expect(input(el).getAttribute('aria-busy')).toBe('true');
            expect(host.searches).toEqual([]);
            await type('zzzz', inline, el);
            await flush(80);
            expect(host.searches).toEqual([{ query: 'zzzz', page: null }]);
            host.items.set([]);
            await render(inline);
        });

        it('should show the loading message while loading without results', async () => {
            const host = inline.componentInstance;
            host.items.set([]);
            host.loading.set(true);
            await render(inline);
            expect(el.querySelector('.p-commandpalette-loader')?.textContent?.trim()).toBe('Loading…');
            expect(el.querySelector('[role="status"]')?.textContent?.trim()).toBe('Loading…');
        });

        it('should replace the texts with labels and hide the hints', async () => {
            inline.componentInstance.labels.set({ placeholder: 'Rechercher', inputLabel: 'Commandes', emptyMessage: 'Aucun résultat', resultsMessage: '{0} résultats' });
            inline.componentInstance.showHints.set(false);
            await render(inline);
            expect(input(el).placeholder).toBe('Rechercher');
            expect(input(el).getAttribute('aria-label')).toBe('Commandes');
            expect(el.querySelector('[role="status"]')?.textContent?.trim()).toBe('6 résultats');
            expect(el.querySelector('.p-commandpalette-footer')).toBeNull();
            await type('qqq', inline, el);
            expect(el.querySelector('.p-commandpalette-empty-message')?.textContent?.trim()).toBe('Aucun résultat');
        });
    });

    describe('Translation', () => {
        const status = () => (document.querySelector('[role="status"]') as HTMLElement).textContent?.trim();
        const footer = () => document.querySelector('.p-commandpalette-footer')?.textContent ?? '';

        it('should use the commandPalette section of the translation and follow its changes', async () => {
            const config = TestBed.inject(Exhaustive);
            config.setTranslation({ commandPalette: { placeholder: 'Rechercher une commande', listLabel: 'Liste des commandes' } });
            await open();
            expect(input().placeholder).toBe('Rechercher une commande');
            expect(document.querySelector('[role="listbox"]')?.getAttribute('aria-label')).toBe('Liste des commandes');
            config.setTranslation({ commandPalette: { placeholder: 'Tapez une commande' } });
            await settle();
            expect(input().placeholder).toBe('Tapez une commande');
            expect(document.querySelector('[role="listbox"]')?.getAttribute('aria-label')).toBe('Liste des commandes');
        });

        it('should prefer the labels input to the translation, and the section to emptySearchMessage', async () => {
            const config = TestBed.inject(Exhaustive);
            config.setTranslation({ emptySearchMessage: 'Rien', commandPalette: { inputLabel: 'Chercher' } });
            const f = TestBed.createComponent(InlineHost);
            f.componentInstance.labels.set({ inputLabel: 'Commandes' });
            await settle(f);
            const el = f.nativeElement as HTMLElement;
            expect(input(el).getAttribute('aria-label')).toBe('Commandes');
            await type('qqq', f, el);
            expect(el.querySelector('.p-commandpalette-empty-message')?.textContent?.trim()).toBe('Rien');
            config.setTranslation({ commandPalette: { emptyMessage: 'Aucun résultat' } });
            await settle(f);
            expect(el.querySelector('.p-commandpalette-empty-message')?.textContent?.trim()).toBe('Aucun résultat');
            f.destroy();
        });

        it('should pick the plural form of the number of results', async () => {
            await open();
            await type('help');
            expect(status()).toBe('1 result');
            await type('file');
            expect(status()).toBe('2 results');
        });

        it('should pick the plural form of the locale', async () => {
            const config = TestBed.inject(Exhaustive);
            config.locale.set('pl');
            config.setTranslation({ commandPalette: { resultsMessage: '{count, plural, one {# wynik} few {# wyniki} many {# wyników} other {# wyniku}}' } });
            await open();
            expect(status()).toBe('6 wyników');
            await type('help');
            expect(status()).toBe('1 wynik');
            await type('file');
            expect(status()).toBe('2 wyniki');
        });

        it('should keep the positional placeholder of a results message', async () => {
            const f = TestBed.createComponent(InlineHost);
            f.componentInstance.labels.set({ resultsMessage: '{0} résultats' });
            await settle(f);
            expect((f.nativeElement as HTMLElement).querySelector('[role="status"]')?.textContent?.trim()).toBe('6 résultats');
            f.destroy();
        });

        it('should translate every text of the footer, the breadcrumb and the title', async () => {
            TestBed.inject(Exhaustive).setTranslation({
                commandPalette: { title: 'Palette', navigateHint: 'naviguer', selectHint: 'choisir', closeHint: 'fermer', backHint: 'revenir', escapeKey: 'échap', root: 'Accueil', breadcrumb: 'Fil', pageMessage: 'Page {0}' }
            });
            await open();
            expect(document.getElementById(palette.titleId)?.textContent).toBe('Palette');
            expect(footer()).toContain('naviguer');
            expect(footer()).toContain('choisir');
            expect(footer()).toContain('échap fermer');
            expect(footer()).not.toContain('esc');
            await type('theme');
            await press('Enter');
            await settle();
            expect(footer()).toContain('revenir');
            expect(document.querySelector('nav')?.getAttribute('aria-label')).toBe('Fil');
            expect(document.querySelector('nav')?.textContent).toContain('Accueil');
            expect(status()).toContain('Page Change Theme');
        });

        it('should write the key names of the shortcuts and the footer from the keyNames group of the translation', async () => {
            TestBed.inject(Exhaustive).setTranslation({ keyNames: { ctrl: 'Strg', escape: 'Échap', arrowUp: 'Haut' } });
            await open();
            expect(Array.from(options()[0].querySelectorAll('kbd')).map((k) => k.textContent?.trim())).toEqual(['Strg', 'N']);
            expect(footer()).toContain('Échap');
            expect(footer()).toContain('Haut');
            expect(palette.shortcutKeys({ label: 'x', shortcut: 'shift+space+pageup+esc+enter' })).toEqual(['Shift', 'Space', 'Page Up', 'Échap', '↵']);

            palette.isMac.set(true);
            expect(palette.shortcutKeys({ label: 'x', shortcut: 'mod+ctrl+shift+esc' })).toEqual(['⌘', '⌃', '⇧', 'Échap']);
        });

        it('should prefer the escapeKey of the commandPalette section to the shared key name', async () => {
            TestBed.inject(Exhaustive).setTranslation({ keyNames: { escape: 'Échap' }, commandPalette: { escapeKey: 'esc (fr)' } });
            await open();
            expect(footer()).toContain('esc (fr)');
            expect(footer()).not.toContain('Échap');
        });
    });

    describe('Templates', () => {
        it('should render the item, group, header, footer and empty templates', async () => {
            const f = TestBed.createComponent(TemplatesHost);
            await settle(f);
            const el = f.nativeElement as HTMLElement;
            expect(el.querySelector('.custom-item')?.textContent).toBe('New File:1');
            expect(el.querySelector('.custom-item')?.getAttribute('data-active')).toBe('true');
            expect(el.querySelector('.custom-group')?.textContent).toBe('Files (3)');
            expect(el.querySelector('.custom-header')?.textContent).toBe('6 commands');
            expect(el.querySelector('.custom-footer')?.textContent).toBe('root');
            await type('nf', f, el);
            expect(el.querySelector('.custom-item')?.textContent).toBe('New File:4');
            await type('qqqq', f, el);
            expect(el.querySelector('.custom-empty')?.textContent).toBe('Nothing for qqqq');
            f.destroy();
        });
    });

    describe('Virtual scroll', () => {
        it('should render only part of a long list and keep the active option in view', async () => {
            const f = TestBed.createComponent(VirtualHost);
            await settle(f);
            const el = f.nativeElement as HTMLElement;
            expect(el.querySelector('p-scroller')).not.toBeNull();
            expect(options(el).length).toBeGreaterThan(0);
            expect(options(el).length).toBeLessThan(100);
            expect(el.querySelector('[role="listbox"]')?.getAttribute('data-test')).toBe('list');
            await press('End', {}, f, el);
            await settle(f);
            await flush(50);
            await render(f);
            expect(input(el).getAttribute('aria-activedescendant')).toMatch(/_option_499$/);
            expect(el.querySelector('.p-commandpalette-option.p-focus')?.textContent).toContain('Command 499');
            f.destroy();
        });
    });

    describe('Pass-through and unstyled', () => {
        it('should apply pass-through attributes', async () => {
            fixture.destroy();
            @Component({
                standalone: true,
                imports: [CommandPalette],
                template: `<p-command-palette inline [items]="items" [pt]="{ root: { 'data-root': 'yes' }, input: { 'data-input': 'yes' }, option: { 'data-option': 'yes' }, footer: { 'data-footer': 'yes' } }" />`
            })
            class PtHost {
                items = buildItems();
            }
            const f = TestBed.createComponent(PtHost);
            await settle(f);
            const el = f.nativeElement as HTMLElement;
            expect(el.querySelector('p-command-palette')?.getAttribute('data-root')).toBe('yes');
            expect(input(el).getAttribute('data-input')).toBe('yes');
            expect(options(el)[0].getAttribute('data-option')).toBe('yes');
            expect(el.querySelector('.p-commandpalette-footer')?.getAttribute('data-footer')).toBe('yes');
            f.destroy();
        });

        it('should render without style classes when unstyled', async () => {
            fixture.destroy();
            @Component({
                standalone: true,
                imports: [CommandPalette],
                template: `<p-command-palette inline [unstyled]="true" [items]="items" />`
            })
            class UnstyledHost {
                items = buildItems();
            }
            const f = TestBed.createComponent(UnstyledHost);
            await settle(f);
            const el = f.nativeElement as HTMLElement;
            expect(el.querySelector('.p-commandpalette-option')).toBeNull();
            expect(el.querySelectorAll('[role="option"]').length).toBe(6);
            f.destroy();
        });
    });

    describe('Edge cases', () => {
        it('should handle missing items', async () => {
            fixture.componentInstance.items.set(undefined as any);
            await open();
            expect(document.querySelector('.p-commandpalette-empty-message')).not.toBeNull();
            const event = await press('Enter');
            expect(event.defaultPrevented).toBe(true);
            await press('ArrowDown');
            await press('Home');
        });

        it('should remove the document listener on destroy', async () => {
            fixture.destroy();
            const event = new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, cancelable: true });
            document.body.dispatchEvent(event);
            expect(event.defaultPrevented).toBe(false);
        });

        it('should ignore key events during an IME composition', async () => {
            await open();
            await press('ArrowDown', { isComposing: true });
            expect(active()?.textContent).toContain('New File');
        });
    });
});

describe('CommandPalette - locale (i18n)', () => {
    it('folds the query and the labels with the case rules of the locale', () => {
        // Turkish: I lowers to the dotless ı, İ to i
        expect(commandPaletteFuzzyMatch('Irmak', 'ır', 'tr')).not.toBeNull();
        expect(commandPaletteFuzzyMatch('Irmak', 'ir', 'tr')).toBeNull();
        expect(commandPaletteFuzzyMatch('Irmak', 'ir', 'en')).not.toBeNull();
        expect(commandPaletteFuzzyMatch('İzmir', 'izm', 'tr')?.matches).toEqual([0, 1, 2]);
        // accents stay ignored, whatever the locale
        expect(commandPaletteFuzzyMatch('Préférences', 'prefe', 'fr')).not.toBeNull();
    });

    it('filters its items with the locale of provideExhaustive', async () => {
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), provideExhaustive({ locale: 'tr' })] });
        const fixture = TestBed.createComponent(CommandPalette);
        fixture.componentRef.setInput('items', [
            { id: 'irmak', label: 'Irmak' },
            { id: 'izmir', label: 'İzmir' }
        ]);
        const palette = fixture.componentInstance;
        palette.query.set('ı');
        await fixture.whenStable();
        expect(palette.options().map((option) => option.item.id)).toEqual(['irmak']);
        palette.query.set('i');
        await fixture.whenStable();
        expect(palette.options().map((option) => option.item.id)).toEqual(['izmir']);
    });
});
