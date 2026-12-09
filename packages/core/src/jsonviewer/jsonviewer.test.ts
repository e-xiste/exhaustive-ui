import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Exhaustive, provideExhaustive } from '@exhaustive-ui/core/config';
import { provideNativeDateAdapter } from '@exhaustive-ui/core/date';
import { provideLuxonDateAdapter } from '@exhaustive-ui/core/date/luxon';
import { DateTime } from 'luxon';
import type { JsonViewerCopyEvent, JsonViewerNodeSelectEvent, JsonViewerNodeToggleEvent, JsonViewerParseError } from '@exhaustive-ui/core/types/jsonviewer';
import { JSONVIEWER_DEFAULT_LABELS, JsonViewer } from './jsonviewer';
import { findJsonErrorPosition, formatJsonViewerPath, jsonViewerRanges, jsonViewerTypeOf, parseJsonViewerText, splitJsonViewerMatches, stringifyJsonViewerValue } from './jsonviewer.utils';

const flush = () => new Promise((resolve) => setTimeout(resolve));

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe('JsonViewer utils', () => {
    it('should tell the types apart', () => {
        const self: Record<string, unknown> = {};
        expect(jsonViewerTypeOf('a')).toBe('string');
        expect(jsonViewerTypeOf(1)).toBe('number');
        expect(jsonViewerTypeOf(false)).toBe('boolean');
        expect(jsonViewerTypeOf(null)).toBe('null');
        expect(jsonViewerTypeOf(undefined)).toBe('undefined');
        expect(jsonViewerTypeOf(10n)).toBe('bigint');
        expect(jsonViewerTypeOf(new Date(0))).toBe('date');
        expect(jsonViewerTypeOf(() => 1)).toBe('function');
        expect(jsonViewerTypeOf([])).toBe('array');
        expect(jsonViewerTypeOf({})).toBe('object');
        expect(jsonViewerTypeOf(self, [self])).toBe('circular');
    });

    it('should format paths as JSONPath, dot paths and JSON Pointers', () => {
        const segments = ['users', 2, 'email'];
        expect(formatJsonViewerPath(segments)).toBe('$.users[2].email');
        expect(formatJsonViewerPath(segments, 'dot')).toBe('users.2.email');
        expect(formatJsonViewerPath(segments, 'pointer')).toBe('/users/2/email');
        expect(formatJsonViewerPath([])).toBe('$');
        expect(formatJsonViewerPath([], 'pointer')).toBe('');
    });

    it('should quote the keys that are not identifiers', () => {
        expect(formatJsonViewerPath(['first name', "it's", 'a\\b'])).toBe("$['first name']['it\\'s']['a\\\\b']");
        expect(formatJsonViewerPath(['a/b', 'c~d'], 'pointer')).toBe('/a~1b/c~0d');
    });

    it('should split large ranges into pages and pages of pages', () => {
        expect(jsonViewerRanges(0, 99, 100)).toBeNull();
        const pages = jsonViewerRanges(0, 249, 100)!;
        expect(pages).toEqual([
            [0, 99],
            [100, 199],
            [200, 249]
        ]);
        const big = jsonViewerRanges(0, 24999, 100)!;
        expect(big.length).toBe(3);
        expect(big[0]).toEqual([0, 9999]);
        expect(jsonViewerRanges(0, 9999, 100)!.length).toBe(100);
    });

    it('should stringify values without failing on circular references', () => {
        const value: Record<string, unknown> = { a: 1, list: [1, 2] };
        value['self'] = value;
        expect(JSON.parse(stringifyJsonViewerValue(value))).toEqual({ a: 1, list: [1, 2], self: '[Circular]' });
        expect(stringifyJsonViewerValue('text')).toBe('text');
        expect(stringifyJsonViewerValue(12n)).toBe('12');
        expect(stringifyJsonViewerValue({ n: 3n }, 0)).toBe('{"n":"3"}');
        const shared = { x: 1 };
        expect(JSON.parse(stringifyJsonViewerValue({ a: shared, b: shared }))).toEqual({ a: { x: 1 }, b: { x: 1 } });
    });

    it('should parse JSON texts and locate the errors', () => {
        expect(parseJsonViewerText('{"a":[1,2]}')).toEqual({ value: { a: [1, 2] }, error: null });
        const { error } = parseJsonViewerText('{\n  "a": 1,\n  "b": }');
        expect(error).not.toBeNull();
        expect(error!.line).toBe(3);
        expect(error!.column).toBeGreaterThan(1);
        expect(error!.excerpt).toBe('  "b": }');
        const end = parseJsonViewerText('{"a": [1, 2');
        expect(end.error!.line).toBe(1);
    });

    it('should find the position of the first error of a JSON text', () => {
        expect(findJsonErrorPosition('{"a": [1, true, null, "x\\n", -1.5e3]}')).toBe(-1);
        expect(findJsonErrorPosition('{"a": }')).toBe(6);
        expect(findJsonErrorPosition('[1, 2,]')).toBe(6);
        expect(findJsonErrorPosition('{a: 1}')).toBe(1);
        expect(findJsonErrorPosition('"bad \\q"')).toBe(6);
        expect(findJsonErrorPosition('[1] x')).toBe(4);
        expect(findJsonErrorPosition('[1, 2')).toBe(5);
    });

    it('should split a text into matching parts, ignoring case', () => {
        expect(splitJsonViewerMatches('Hello hello', 'hel')).toEqual([
            { text: 'Hel', match: true },
            { text: 'lo ', match: false },
            { text: 'hel', match: true },
            { text: 'lo', match: false }
        ]);
        expect(splitJsonViewerMatches('abc', '')).toEqual([{ text: 'abc', match: false }]);
    });
});

@Component({
    standalone: true,
    imports: [JsonViewer],
    template: `
        <p-json-viewer [value]="data()" [parse]="parse()" (onParseError)="parseError = $event">
            <ng-template #string let-value let-text="text" let-path="path">
                @if (value.startsWith('http')) {
                    <a class="custom-link" [href]="value" [attr.data-path]="path">{{ value }}</a>
                } @else {
                    <span class="custom-string">{{ text }}</span>
                }
            </ng-template>
            <ng-template #value let-value let-type="type"
                ><span class="custom-value" [attr.data-type]="type">{{ value }}</span></ng-template
            >
            <ng-template #key let-key
                ><span class="custom-key">{{ key }}!</span></ng-template
            >
            <ng-template #error let-error
                ><div class="custom-error">{{ error.line }}:{{ error.column }}</div></ng-template
            >
        </p-json-viewer>
    `
})
class TemplateHost {
    data = signal<unknown>({ site: 'https://a.dev', name: 'Ada', age: 36, on: true });

    parse = signal(false);

    parseError: JsonViewerParseError | null = null;
}

describe('JsonViewer', () => {
    let fixture: ComponentFixture<JsonViewer>;
    let component: JsonViewer;
    let host: HTMLElement;

    const render = async () => {
        fixture.detectChanges();
        await fixture.whenStable();
        await flush();
        fixture.detectChanges();
    };

    const setInput = async (name: string, value: unknown) => {
        fixture.componentRef.setInput(name, value);
        await render();
    };

    const items = () => Array.from(host.querySelectorAll<HTMLElement>('[role="treeitem"]'));

    const item = (text: string) => items().find((element) => element.querySelector('.p-jsonviewer-node-content')!.textContent!.trim().startsWith(text))!;

    const texts = () => items().map((element) => element.querySelector('.p-jsonviewer-node-content')!.textContent!.replace(/\s+/g, ' ').trim());

    const key = async (target: HTMLElement, keyName: string, options: KeyboardEventInit = {}) => {
        const event = new KeyboardEvent('keydown', { key: keyName, bubbles: true, cancelable: true, ...options });
        target.dispatchEvent(event);
        await render();
        return event;
    };

    const data = {
        name: 'Ada',
        age: 36,
        admin: true,
        manager: null,
        tags: ['math', 'code'],
        address: { city: 'London', zip: 'NW1' }
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [JsonViewer, TemplateHost],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(JsonViewer);
        component = fixture.componentInstance;
        host = fixture.nativeElement;
        document.body.appendChild(host);
        await render();
    });

    afterEach(() => {
        host.remove();
    });

    describe('Rendering', () => {
        it('should render the root with its classes and an empty message without value', () => {
            expect(host.classList).toContain('p-jsonviewer');
            expect(host.classList).toContain('p-component');
            expect(host.querySelector('[role="tree"]')).toBeNull();
            expect(host.querySelector('.p-jsonviewer-empty-message')!.textContent!.trim()).toBe('No data');
        });

        it('should render the root and its children with typed values', async () => {
            await setInput('value', data);
            expect(texts()).toEqual(['{6 keys}', 'name: "Ada"', 'age: 36', 'admin: true', 'manager: null', 'tags: [2 items]', 'address: {2 keys}']);
            expect(item('name').querySelector('.p-jsonviewer-node-content')!.textContent).toBe('name: "Ada"');
            expect(item('name').querySelector('.p-jsonviewer-value')!.classList).toContain('p-jsonviewer-value-string');
            expect(item('age').querySelector('.p-jsonviewer-value')!.classList).toContain('p-jsonviewer-value-number');
            expect(item('admin').querySelector('.p-jsonviewer-value')!.classList).toContain('p-jsonviewer-value-boolean');
            expect(item('manager').querySelector('.p-jsonviewer-value')!.classList).toContain('p-jsonviewer-value-null');
            expect(item('tags').querySelector('.p-jsonviewer-summary')).not.toBeNull();
        });

        it('should use singular summaries and braces for empty containers', async () => {
            await setInput('value', { one: { a: 1 }, list: [1], none: {}, empty: [] });
            expect(texts()).toEqual(['{4 keys}', 'one: {1 key}', 'list: [1 item]', 'none: {}', 'empty: []']);
            expect(item('none').hasAttribute('aria-expanded')).toBe(false);
        });

        it('should render primitives at the root', async () => {
            await setInput('value', 'plain');
            expect(texts()).toEqual(['"plain"']);
            await setInput('value', null);
            expect(texts()).toEqual(['null']);
        });

        it('should render dates, big integers, functions and undefined values', async () => {
            await setInput('value', { when: new Date(Date.UTC(2026, 0, 2)), big: 12n, fn: function handler() {}, missing: undefined });
            expect(texts()).toEqual(['{4 keys}', 'when: 2026-01-02T00:00:00.000Z', 'big: 12n', 'fn: ƒ handler()', 'missing: undefined']);
            expect(item('when').querySelector('.p-jsonviewer-value-date')).not.toBeNull();
        });

        it('should show circular references without looping', async () => {
            const value: Record<string, unknown> = { name: 'loop' };
            value['self'] = value;
            await setInput('value', value);
            expect(texts()).toContain('self: [Circular]');
            expect(item('self').hasAttribute('aria-expanded')).toBe(false);
        });

        it('should show the root name, hide array indexes and quote keys', async () => {
            await setInput('value', { list: ['a'] });
            await setInput('rootName', 'response');
            await setInput('expandDepth', 3);
            expect(texts()).toEqual(['response: {1 key}', 'list: [1 item]', '0: "a"']);
            await setInput('arrayIndexes', false);
            expect(texts()[2]).toBe('"a"');
            await setInput('quoteKeys', true);
            expect(texts()[1]).toBe('"list": [1 item]');
        });

        it('should sort the keys', async () => {
            await setInput('value', { b: 1, c: 2, a: 3 });
            expect(texts().slice(1)).toEqual(['b: 1', 'c: 2', 'a: 3']);
            await setInput('sortKeys', true);
            expect(texts().slice(1)).toEqual(['a: 3', 'b: 1', 'c: 2']);
            await setInput('sortKeys', (x: string, y: string) => y.localeCompare(x));
            expect(texts().slice(1)).toEqual(['c: 2', 'b: 1', 'a: 3']);
        });

        it('should set the max height of the tree', async () => {
            await setInput('value', data);
            await setInput('scrollHeight', '10rem');
            expect(host.querySelector<HTMLElement>('[role="tree"]')!.style.maxHeight).toBe('10rem');
        });
    });

    describe('Expansion', () => {
        it('should expand the levels of expandDepth', async () => {
            await setInput('value', data);
            await setInput('expandDepth', 0);
            expect(texts()).toEqual(['{6 keys}']);
            await setInput('expandDepth', 2);
            expect(texts()).toContain('0: "math"');
            expect(texts()).toContain('city: "London"');
        });

        it('should toggle a node on click and emit the events', async () => {
            await setInput('value', data);
            const expanded: JsonViewerNodeToggleEvent[] = [];
            const collapsed: JsonViewerNodeToggleEvent[] = [];
            const selected: JsonViewerNodeSelectEvent[] = [];
            component.onNodeExpand.subscribe((event) => expanded.push(event));
            component.onNodeCollapse.subscribe((event) => collapsed.push(event));
            component.onNodeSelect.subscribe((event) => selected.push(event));
            item('tags').click();
            await render();
            expect(texts()).toContain('1: "code"');
            expect(item('tags').getAttribute('aria-expanded')).toBe('true');
            expect(expanded[0].node.segments).toEqual(['tags']);
            expect(selected[0].path).toBe('$.tags');
            (item('tags').querySelector('.p-jsonviewer-toggler') as HTMLElement).click();
            await render();
            expect(collapsed.length).toBe(1);
            expect(selected.length).toBe(1);
            expect(texts()).not.toContain('1: "code"');
        });

        it('should expand and collapse everything from the toolbar', async () => {
            await setInput('value', data);
            await setInput('toolbar', true);
            const [expandButton, collapseButton] = Array.from(host.querySelectorAll<HTMLButtonElement>('.p-jsonviewer-toolbar-button'));
            expect(expandButton.textContent!.trim()).toBe('Expand all');
            expandButton.click();
            await render();
            expect(items().length).toBe(11);
            collapseButton.click();
            await render();
            expect(items().length).toBe(1);
            component.toggle('');
            await render();
            expect(items().length).toBe(7);
        });

        it('should toggle a node by its identifier', async () => {
            await setInput('value', data);
            component.toggle('/address', true);
            await render();
            expect(texts()).toContain('city: "London"');
            component.toggle('/address');
            await render();
            expect(texts()).not.toContain('city: "London"');
        });
    });

    describe('Large values', () => {
        it('should split a large array into groups', async () => {
            await setInput(
                'value',
                Array.from({ length: 10000 }, (_, index) => index)
            );
            const groups = items().slice(1);
            expect(groups.length).toBe(100);
            expect(groups[0].textContent!.trim()).toBe('[0 … 99]');
            expect(groups[0].getAttribute('aria-setsize')).toBe('100');
            expect(groups[0].getAttribute('aria-level')).toBe('2');
            expect(groups[0].getAttribute('aria-expanded')).toBe('false');
            groups[1].click();
            await render();
            const children = items().slice(3, 103);
            expect(children.length).toBe(100);
            expect(children[0].getAttribute('aria-level')).toBe('3');
            expect(children[0].textContent!.trim()).toContain('100: 100');
            expect(children[99].getAttribute('aria-posinset')).toBe('100');
        });

        it('should nest groups for very large arrays and honour pageSize', async () => {
            await setInput('pageSize', 10);
            await setInput(
                'value',
                Array.from({ length: 250 }, (_, index) => index)
            );
            expect(texts().slice(1)).toEqual(['[0 … 99]', '[100 … 199]', '[200 … 249]']);
            item('[0 … 99]').click();
            await render();
            expect(texts()[2]).toBe('[0 … 9]');
        });

        it('should keep the groups collapsed on expand all', async () => {
            await setInput('value', { list: Array.from({ length: 300 }, (_, index) => index) });
            component.expandAll();
            await render();
            expect(items().length).toBe(5);
        });

        it('should shorten long strings with a show more button', async () => {
            await setInput('maxStringLength', 5);
            await setInput('value', { text: 'abcdefghij' });
            expect(texts()[1]).toBe('text: "abcde…"');
            const more = host.querySelector<HTMLButtonElement>('.p-jsonviewer-more-button')!;
            expect(more.textContent!.trim()).toBe('Show 5 more characters');
            expect(more.getAttribute('tabindex')).toBe('-1');
            more.click();
            await render();
            expect(texts()[1]).toBe('text: "abcdefghij"');
            expect(host.querySelector('.p-jsonviewer-more-button')!.textContent!.trim()).toBe('Show less');
            host.querySelector<HTMLButtonElement>('.p-jsonviewer-more-button')!.click();
            await render();
            expect(texts()[1]).toBe('text: "abcde…"');
            await key(item('text'), 'ArrowRight');
            expect(texts()[1]).toBe('text: "abcdefghij"');
        });
    });

    describe('Accessibility', () => {
        it('should follow the tree pattern', async () => {
            await setInput('value', data);
            const tree = host.querySelector('[role="tree"]')!;
            expect(tree.getAttribute('aria-label')).toBe('JSON');
            const [root, name] = items();
            expect(root.getAttribute('aria-level')).toBe('1');
            expect(root.getAttribute('aria-expanded')).toBe('true');
            expect(root.getAttribute('tabindex')).toBe('0');
            expect(name.getAttribute('aria-level')).toBe('2');
            expect(name.getAttribute('aria-posinset')).toBe('1');
            expect(name.getAttribute('aria-setsize')).toBe('6');
            expect(name.getAttribute('tabindex')).toBe('-1');
            expect(name.hasAttribute('aria-expanded')).toBe(false);
            const label = document.getElementById(name.getAttribute('aria-labelledby')!)!;
            expect(label.textContent!.replace(/\s+/g, ' ').trim()).toBe('name: "Ada"');
            expect(name.getAttribute('aria-keyshortcuts')).toBe('Control+C Control+Shift+C');
        });

        it('should use ariaLabel and ariaLabelledBy', async () => {
            await setInput('value', data);
            await setInput('ariaLabel', 'User');
            const tree = host.querySelector('[role="tree"]')!;
            expect(tree.getAttribute('aria-label')).toBe('User');
            await setInput('ariaLabelledBy', 'title');
            expect(tree.getAttribute('aria-label')).toBeNull();
            expect(tree.getAttribute('aria-labelledby')).toBe('title');
        });

        it('should move the focus with the arrow keys, home and end', async () => {
            await setInput('value', data);
            const [root] = items();
            root.focus();
            await key(root, 'ArrowDown');
            expect(document.activeElement).toBe(item('name'));
            expect(item('name').getAttribute('tabindex')).toBe('0');
            expect(root.getAttribute('tabindex')).toBe('-1');
            await key(item('name'), 'ArrowUp');
            expect(document.activeElement).toBe(items()[0]);
            await key(items()[0], 'End');
            expect(document.activeElement).toBe(item('address'));
            await key(item('address'), 'Home');
            expect(document.activeElement).toBe(items()[0]);
        });

        it('should handle key presses faster than the rendering', async () => {
            await setInput('value', data);
            items()[0].focus();
            const press = (keyName: string) => document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: keyName, bubbles: true, cancelable: true }));
            press('ArrowDown');
            press('ArrowDown');
            press('ArrowDown');
            expect(document.activeElement).toBe(item('admin'));
            press('End');
            press('ArrowUp');
            await render();
            expect(document.activeElement).toBe(item('tags'));
            expect(item('tags').getAttribute('tabindex')).toBe('0');
        });

        it('should expand, enter, collapse and leave nodes with the right and left keys', async () => {
            await setInput('value', data);
            item('tags').focus();
            await key(item('tags'), 'ArrowRight');
            expect(item('tags').getAttribute('aria-expanded')).toBe('true');
            expect(document.activeElement).toBe(item('tags'));
            await key(item('tags'), 'ArrowRight');
            expect(document.activeElement).toBe(item('0'));
            await key(item('0'), 'ArrowLeft');
            expect(document.activeElement).toBe(item('tags'));
            await key(item('tags'), 'ArrowLeft');
            expect(item('tags').getAttribute('aria-expanded')).toBe('false');
        });

        it('should swap the left and right keys in right to left layouts', async () => {
            host.setAttribute('dir', 'rtl');
            await setInput('value', data);
            item('tags').focus();
            await key(item('tags'), 'ArrowLeft');
            expect(item('tags').getAttribute('aria-expanded')).toBe('true');
            await key(item('tags'), 'ArrowRight');
            expect(item('tags').getAttribute('aria-expanded')).toBe('false');
        });

        it('should select with enter and space, and toggle with enter', async () => {
            await setInput('value', data);
            const selected: JsonViewerNodeSelectEvent[] = [];
            component.onNodeSelect.subscribe((event) => selected.push(event));
            item('age').focus();
            const space = await key(item('age'), ' ');
            expect(space.defaultPrevented).toBe(true);
            expect(selected[0].value).toBe(36);
            expect(selected[0].key).toBe('age');
            await key(item('address'), 'Enter');
            expect(item('address').getAttribute('aria-expanded')).toBe('true');
            expect(selected[1].path).toBe('$.address');
        });

        it('should expand the siblings with the asterisk', async () => {
            await setInput('value', data);
            await key(item('name'), '*');
            expect(item('tags').getAttribute('aria-expanded')).toBe('true');
            expect(item('address').getAttribute('aria-expanded')).toBe('true');
        });

        it('should move to the next node whose key starts with the typed characters', async () => {
            await setInput('value', data);
            item('name').focus();
            await key(item('name'), 'a');
            expect(document.activeElement).toBe(item('age'));
            await key(item('age'), 'a');
            expect(document.activeElement).toBe(item('admin'));
            await wait(550);
            await key(item('admin'), 't');
            expect(document.activeElement).toBe(item('tags'));
        });

        it('should give the tab stop to the first node when the active one disappears', async () => {
            await setInput('value', data);
            await setInput('expandDepth', 2);
            item('city').focus();
            await render();
            expect(item('city').getAttribute('tabindex')).toBe('0');
            component.collapseAll();
            await render();
            expect(items()[0].getAttribute('tabindex')).toBe('0');
        });
    });

    describe('Search', () => {
        it('should highlight the matching keys and values and count them', async () => {
            await setInput('value', data);
            await setInput('filter', true);
            const input = host.querySelector<HTMLInputElement>('.p-jsonviewer-filter-input')!;
            expect(input.getAttribute('aria-label')).toBe('Search keys and values');
            input.value = 'Lon';
            input.dispatchEvent(new Event('input'));
            await render();
            expect(component.filterValue()).toBe('Lon');
            expect(host.classList).toContain('p-jsonviewer-filtering');
            expect(texts()).toContain('city: "London"');
            const marks = Array.from(host.querySelectorAll('.p-jsonviewer-highlight'));
            expect(marks.map((mark) => mark.textContent)).toEqual(['Lon']);
            expect(item('city').querySelector('.p-jsonviewer-node-content')!.textContent).toBe('city: "London"');
            expect(item('city').classList).toContain('p-jsonviewer-node-current-match');
            expect(host.querySelector('.p-jsonviewer-match-count')!.textContent!.trim()).toBe('1 of 1');
            expect(input.getAttribute('aria-describedby')).toBe(host.querySelector('.p-jsonviewer-match-count')!.id);
        });

        it('should move between the matches and announce their number', async () => {
            await setInput('value', { a: { x: 'one' }, b: { x: 'two' }, c: 'none' });
            await setInput('expandDepth', 1);
            await setInput('filter', true);
            await setInput('filterValue', 'x');
            expect(host.querySelector('.p-jsonviewer-match-count')!.textContent!.trim()).toBe('1 of 2');
            expect(texts()).toEqual(['{3 keys}', 'a: {1 key}', 'x: "one"', 'b: {1 key}', 'x: "two"', 'c: "none"']);
            const input = host.querySelector<HTMLInputElement>('.p-jsonviewer-filter-input')!;
            await key(input, 'Enter');
            expect(host.querySelector('.p-jsonviewer-match-count')!.textContent!.trim()).toBe('2 of 2');
            await key(input, 'Enter', { shiftKey: true });
            expect(host.querySelector('.p-jsonviewer-match-count')!.textContent!.trim()).toBe('1 of 2');
            const [previous, next] = Array.from(host.querySelectorAll<HTMLButtonElement>('.p-jsonviewer-toolbar-button-icon-only'));
            expect(previous.getAttribute('aria-label')).toBe('Previous match');
            next.click();
            await render();
            expect(host.querySelector('.p-jsonviewer-match-count')!.textContent!.trim()).toBe('2 of 2');
            await wait(550);
            fixture.detectChanges();
            expect(host.querySelector('[aria-live]')!.textContent!.trim()).toBe('2 matches');
        });

        it('should announce and show when nothing matches', async () => {
            await setInput('value', data);
            await setInput('filter', true);
            await setInput('filterValue', 'zzz');
            expect(host.querySelector('.p-jsonviewer-match-count')!.textContent!.trim()).toBe('No results found');
            expect(host.querySelectorAll<HTMLButtonElement>('.p-jsonviewer-toolbar-button-icon-only')[0].disabled).toBe(true);
            await wait(550);
            fixture.detectChanges();
            expect(host.querySelector('[aria-live]')!.textContent!.trim()).toBe('No results found');
        });

        it('should clear the search with escape and focus the current match with the down arrow', async () => {
            await setInput('value', data);
            await setInput('filter', true);
            await setInput('filterValue', 'zip');
            const input = host.querySelector<HTMLInputElement>('.p-jsonviewer-filter-input')!;
            await key(input, 'ArrowDown');
            expect(document.activeElement).toBe(item('zip'));
            await key(input, 'Escape');
            expect(component.filterValue()).toBe('');
            expect(texts()).not.toContain('zip: "NW1"');
        });

        it('should hide the nodes without match in the filter mode', async () => {
            await setInput('value', data);
            await setInput('filterMode', 'filter');
            await setInput('filterValue', 'city');
            expect(texts()).toEqual(['{6 keys}', 'address: {2 keys}', 'city: "London"']);
            expect(item('address').getAttribute('aria-setsize')).toBe('1');
            await setInput('filterValue', 'address');
            expect(texts()).toEqual(['{6 keys}', 'address: {2 keys}']);
            item('address').click();
            await render();
            expect(texts()).toEqual(['{6 keys}', 'address: {2 keys}', 'city: "London"', 'zip: "NW1"']);
        });

        it('should reveal a match inside a group of a large array', async () => {
            const list = Array.from({ length: 500 }, (_, index) => ({ id: index }));
            list[420] = { id: 420, needle: true } as never;
            await setInput('value', list);
            await setInput('filterValue', 'needle');
            expect(texts()).toContain('needle: true');
            expect(item('[400 … 499]').getAttribute('aria-expanded')).toBe('true');
            expect(item('[0 … 99]').getAttribute('aria-expanded')).toBe('false');
        });

        it('should scroll the tree to the current match', async () => {
            await setInput('scrollHeight', '6rem');
            await setInput('value', { list: Array.from({ length: 60 }, (_, index) => ({ id: index, name: index === 50 ? 'needle' : 'hay' })) });
            await setInput('expandDepth', 3);
            const tree = host.querySelector<HTMLElement>('[role="tree"]')!;
            expect(tree.scrollTop).toBe(0);
            await setInput('filterValue', 'needle');
            await render();
            expect(tree.scrollTop).toBeGreaterThan(0);
            const row = item('name: "needle"').getBoundingClientRect();
            const box = tree.getBoundingClientRect();
            expect(row.top).toBeGreaterThanOrEqual(box.top);
            expect(row.bottom).toBeLessThanOrEqual(box.bottom);
        });

        it('should keep the user state of the nodes after the search', async () => {
            await setInput('value', data);
            await setInput('filterValue', 'city');
            expect(texts()).toContain('city: "London"');
            item('address').click();
            await render();
            expect(texts()).not.toContain('city: "London"');
            await setInput('filterValue', '');
            expect(item('address').getAttribute('aria-expanded')).toBe('false');
        });
    });

    describe('Copy', () => {
        it('should copy the value and the path and announce it', async () => {
            await setInput('value', data);
            const events: JsonViewerCopyEvent[] = [];
            component.onCopy.subscribe((event) => events.push(event));
            const copy = vi.spyOn(document, 'execCommand').mockReturnValue(true);
            const [valueButton, pathButton] = Array.from(item('address').querySelectorAll<HTMLButtonElement>('.p-jsonviewer-copy-button'));
            expect(valueButton.getAttribute('aria-label')).toBe('Copy value of address');
            expect(pathButton.getAttribute('aria-label')).toBe('Copy path of address');
            expect(valueButton.getAttribute('tabindex')).toBe('-1');
            valueButton.click();
            await render();
            expect(events[0]).toEqual(expect.objectContaining({ kind: 'value', text: JSON.stringify(data.address, null, 2), success: true }));
            expect(host.querySelector('[aria-live]')!.textContent!.trim()).toBe('Value copied');
            expect(item('address').querySelector('.p-jsonviewer-copy-button')!.classList).toContain('p-jsonviewer-copy-button-copied');
            pathButton.click();
            await render();
            expect(events[1].text).toBe('$.address');
            expect(host.querySelector('[aria-live]')!.textContent!.trim()).toBe('Path $.address copied');
            copy.mockRestore();
        });

        it('should copy with the keyboard and in the path format', async () => {
            await setInput('value', data);
            await setInput('pathFormat', 'dot');
            const events: JsonViewerCopyEvent[] = [];
            component.onCopy.subscribe((event) => events.push(event));
            const copy = vi.spyOn(document, 'execCommand').mockReturnValue(true);
            item('name').focus();
            const event = await key(item('name'), 'c', { ctrlKey: true });
            expect(event.defaultPrevented).toBe(true);
            expect(events[0].text).toBe('Ada');
            await key(item('name'), 'C', { ctrlKey: true, shiftKey: true });
            expect(events[1].text).toBe('name');
            await setInput('pathFormat', 'pointer');
            await key(item('name'), 'c', { metaKey: true, shiftKey: true });
            expect(events[2].text).toBe('/name');
            copy.mockRestore();
        });

        it('should announce a failed copy', async () => {
            await setInput('value', data);
            const copy = vi.spyOn(document, 'execCommand').mockReturnValue(false);
            item('age').querySelector<HTMLButtonElement>('.p-jsonviewer-copy-button')!.click();
            await render();
            expect(host.querySelector('[aria-live]')!.textContent!.trim()).toBe(JSONVIEWER_DEFAULT_LABELS.copyFailed);
            copy.mockRestore();
        });

        it('should hide the copy buttons when copyable is false', async () => {
            await setInput('value', data);
            await setInput('copyable', false);
            expect(host.querySelector('.p-jsonviewer-copy-button')).toBeNull();
            expect(item('name').hasAttribute('aria-keyshortcuts')).toBe(false);
        });
    });

    describe('Parsing', () => {
        it('should parse a JSON text', async () => {
            await setInput('parse', true);
            await setInput('value', '{"a": [1, 2]}');
            expect(texts()).toEqual(['{1 key}', 'a: [2 items]']);
        });

        it('should show the parse error with its position and emit it', async () => {
            const errors: JsonViewerParseError[] = [];
            component.onParseError.subscribe((error) => errors.push(error));
            await setInput('parse', true);
            await setInput('value', '{\n  "a": 1,\n  "b": }');
            expect(host.querySelector('[role="tree"]')).toBeNull();
            const error = host.querySelector('.p-jsonviewer-error')!;
            expect(error.querySelector('.p-jsonviewer-error-title')!.textContent!.trim()).toBe('Invalid JSON');
            expect(error.querySelector('.p-jsonviewer-error-position')!.textContent!.trim()).toMatch(/^Line 3, column \d+$/);
            expect(error.querySelector('.p-jsonviewer-error-excerpt')!.textContent).toBe('  "b": }');
            expect(error.querySelector('.p-jsonviewer-error-mark')!.textContent).toBe('}');
            expect(errors.length).toBe(1);
            expect(errors[0].line).toBe(3);
            expect(host.getAttribute('data-p')).toContain('error');
        });

        it('should show the empty message for a blank text and keep strings without parse', async () => {
            await setInput('parse', true);
            await setInput('value', '   ');
            expect(host.querySelector('.p-jsonviewer-empty-message')).not.toBeNull();
            await setInput('parse', false);
            expect(host.querySelector('.p-jsonviewer-value-string')!.textContent).toBe('"   "');
        });
    });

    describe('Templates', () => {
        let hostFixture: ComponentFixture<TemplateHost>;
        let el: HTMLElement;

        beforeEach(async () => {
            hostFixture = TestBed.createComponent(TemplateHost);
            hostFixture.detectChanges();
            await hostFixture.whenStable();
            el = hostFixture.nativeElement;
        });

        it('should render the string, value and key templates', () => {
            const link = el.querySelector('.custom-link')!;
            expect(link.getAttribute('href')).toBe('https://a.dev');
            expect(link.getAttribute('data-path')).toBe('$.site');
            expect(el.querySelector('.custom-string')!.textContent).toBe('"Ada"');
            const values = Array.from(el.querySelectorAll('.custom-value')).map((value) => value.getAttribute('data-type'));
            expect(values).toEqual(['number', 'boolean']);
            expect(el.querySelectorAll('.custom-key')[0].textContent).toBe('site!');
        });

        it('should render the error template', async () => {
            hostFixture.componentInstance.parse.set(true);
            hostFixture.componentInstance.data.set('[1, }');
            hostFixture.detectChanges();
            await hostFixture.whenStable();
            expect(el.querySelector('.custom-error')!.textContent).toMatch(/^1:\d+$/);
            expect(hostFixture.componentInstance.parseError).not.toBeNull();
        });
    });

    describe('Labels', () => {
        it('should merge the labels with the default ones', async () => {
            await setInput('labels', { tree: 'Données', keys: '{0} clés', expandAll: 'Tout déplier', copyValue: 'Copier {0}' });
            await setInput('value', data);
            await setInput('toolbar', true);
            expect(host.querySelector('[role="tree"]')!.getAttribute('aria-label')).toBe('Données');
            expect(texts()[0]).toBe('{6 clés}');
            expect(host.querySelector('.p-jsonviewer-toolbar-button')!.textContent!.trim()).toBe('Tout déplier');
            expect(item('name').querySelector('.p-jsonviewer-copy-button')!.getAttribute('aria-label')).toBe('Copier name');
        });

        it('should use the empty search message of the translation configuration', async () => {
            const config = TestBed.inject(Exhaustive);
            const previous = config.translation.emptySearchMessage;
            config.setTranslation({ emptySearchMessage: 'Aucun résultat' });
            await setInput('value', data);
            await setInput('filter', true);
            await setInput('filterValue', 'zzz');
            expect(host.querySelector('.p-jsonviewer-match-count')!.textContent!.trim()).toBe('Aucun résultat');
            config.setTranslation({ emptySearchMessage: previous });
        });

        it('should read the jsonViewer section of the translation and follow setTranslation', async () => {
            const config = TestBed.inject(Exhaustive);
            config.setTranslation({ jsonViewer: { tree: 'Données', keys: '{count, plural, one {# clé} other {# clés}}' } });
            await setInput('value', data);
            expect(host.querySelector('[role="tree"]')!.getAttribute('aria-label')).toBe('Données');
            expect(texts()[0]).toBe('{6 clés}');

            config.setTranslation({ jsonViewer: { tree: 'Daten' } });
            await render();
            expect(host.querySelector('[role="tree"]')!.getAttribute('aria-label')).toBe('Daten');
        });

        it('should prefer the section to emptySearchMessage, and the labels input to both', async () => {
            const config = TestBed.inject(Exhaustive);
            config.setTranslation({ emptySearchMessage: 'Aucun résultat (ancien)', jsonViewer: { noMatches: 'Aucun résultat', tree: 'Données' } });
            await setInput('value', data);
            await setInput('filter', true);
            await setInput('filterValue', 'zzz');
            const count = () => host.querySelector('.p-jsonviewer-match-count')!.textContent!.trim();
            expect(count()).toBe('Aucun résultat');
            await setInput('labels', { noMatches: 'Rien', tree: undefined });
            expect(count()).toBe('Rien');
            expect(host.querySelector('[role="tree"]')!.getAttribute('aria-label')).toBe('Données');
        });

        it('should pick the plural form of the counts', async () => {
            await setInput('value', { one: { a: 1 }, two: [1, 2], single: [1] });
            await setInput('expandDepth', 1);
            expect(texts()).toEqual(['{3 keys}', 'one: {1 key}', 'two: [2 items]', 'single: [1 item]']);
            await setInput('maxStringLength', 5);
            await setInput('value', { text: 'abcdef' });
            expect(host.querySelector('.p-jsonviewer-more-button')!.textContent!.trim()).toBe('Show 1 more character');

            const config = TestBed.inject(Exhaustive);
            config.locale.set('pl');
            config.setTranslation({ jsonViewer: { items: '{count, plural, one {# element} few {# elementy} many {# elementów} other {# elementu}}' } });
            await setInput('value', { a: [1, 2, 3], b: [1, 2, 3, 4, 5], c: [1] });
            expect(texts()).toEqual(['{3 keys}', 'a: [3 elementy]', 'b: [5 elementów]', 'c: [1 element]']);
        });

        it('should announce the matches with the plural form, and a + for a partial search', () => {
            expect(component.matchesText(1, false)).toBe('1 match');
            expect(component.matchesText(2, false)).toBe('2 matches');
            expect(component.matchesText(1500, true)).toBe('1,500+ matches');
            fixture.componentRef.setInput('labels', { matchesAnnouncement: '{0} résultats' });
            expect(component.matchesText(3, true)).toBe('3+ résultats');
        });

        it('should still honour oneKey and oneItem', async () => {
            await setInput('labels', { oneKey: 'une clé', oneItem: 'un élément' });
            await setInput('value', { one: { a: 1 }, single: [1] });
            await setInput('expandDepth', 1);
            expect(texts()).toEqual(['{2 keys}', 'one: {une clé}', 'single: [un élément]']);
        });

        it('should let the invalid date and anonymous function texts be overridden', async () => {
            await setInput('labels', { invalidDate: 'Date invalide', anonymousFunction: 'anonyme' });
            await setInput('value', { when: new Date(NaN), fn: [() => 1][0] });
            expect(texts()).toEqual(['{2 keys}', 'when: Date invalide', 'fn: ƒ anonyme()']);
        });
    });

    describe('Pass Through and unstyled', () => {
        it('should pass attributes through pt', async () => {
            await setInput('pt', {
                root: { 'data-test': 'root' },
                tree: { class: 'pt-tree' },
                node: { class: 'pt-node' },
                key: { 'data-test': 'key' },
                value: { class: 'pt-value' },
                copyButton: { 'data-test': 'copy' },
                toolbar: { class: 'pt-toolbar' }
            });
            await setInput('toolbar', true);
            await setInput('value', data);
            expect(host.getAttribute('data-test')).toBe('root');
            expect(host.querySelector('[role="tree"]')!.classList).toContain('pt-tree');
            expect(items()[0].classList).toContain('pt-node');
            expect(host.querySelector('.p-jsonviewer-key')!.getAttribute('data-test')).toBe('key');
            expect(host.querySelector('.p-jsonviewer-value')!.classList).toContain('pt-value');
            expect(host.querySelector('.p-jsonviewer-copy-button')!.getAttribute('data-test')).toBe('copy');
            expect(host.querySelector('.p-jsonviewer-toolbar')!.classList).toContain('pt-toolbar');
        });

        it('should render without classes when unstyled', async () => {
            await setInput('unstyled', true);
            await setInput('value', data);
            expect(host.classList).not.toContain('p-jsonviewer');
            expect(host.querySelector('.p-jsonviewer-node')).toBeNull();
            expect(items().length).toBe(7);
            expect(items()[1].textContent).toContain('"Ada"');
        });
    });
});

describe('JsonViewer dates and time zones', () => {
    async function textsOf(providers: any[], value: unknown, dateFormat?: Intl.DateTimeFormatOptions) {
        TestBed.resetTestingModule();
        await TestBed.configureTestingModule({ imports: [JsonViewer], providers: [provideZonelessChangeDetection(), ...providers] }).compileComponents();
        const fixture = TestBed.createComponent(JsonViewer);
        fixture.componentRef.setInput('value', value);
        fixture.componentRef.setInput('dateFormat', dateFormat);
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();
        return Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('[role="treeitem"]')).map((item) => item.querySelector('.p-jsonviewer-node-content')!.textContent!.replace(/\s+/g, ' ').trim());
    }
    const FORMAT: Intl.DateTimeFormatOptions = { dateStyle: 'medium', timeStyle: 'short' };

    it('keeps the ISO texts and the ISO instants of the dates by default', async () => {
        expect(await textsOf([], { at: '2026-12-09T23:00:00Z', when: new Date(Date.UTC(2026, 11, 9, 23)) })).toEqual(['{2 keys}', 'at: "2026-12-09T23:00:00Z"', 'when: 2026-12-09T23:00:00.000Z']);
    });

    it('formats the dates and the ISO texts in Paris with the Luxon adapter', async () => {
        const providers = [provideLuxonDateAdapter({ zone: 'Europe/Paris' })];
        expect(await textsOf(providers, { at: '2026-12-09T23:00:00Z', dst: '2026-03-29T01:30:00Z', name: 'Ada' }, FORMAT)).toEqual(['{3 keys}', 'at: Dec 10, 2026, 12:00 AM', 'dst: Mar 29, 2026, 3:30 AM', 'name: "Ada"']);
        // A Luxon DateTime is a date, not an object
        expect(await textsOf(providers, { at: DateTime.fromISO('2026-12-09T23:00:00Z') })).toEqual(['{1 key}', 'at: 2026-12-09T23:00:00.000Z']);
    });

    it('formats the dates in UTC with the native adapter in UTC', async () => {
        expect(await textsOf([provideNativeDateAdapter({ zone: 'utc', valueType: 'iso' })], { at: '2026-12-09T23:00:00Z' }, FORMAT)).toEqual(['{1 key}', 'at: Dec 9, 2026, 11:00 PM']);
    });
});

describe('JsonViewer - locale (i18n)', () => {
    async function focusedAfterTyping(filterIgnoreAccents: boolean, typed: string) {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), provideExhaustive({ locale: 'fr', filterIgnoreAccents })] });
        const fixture = TestBed.createComponent(JsonViewer);
        fixture.componentRef.setInput('value', { zèbre: 1, Éclair: 2, eau: 3 });
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();
        const items = () => Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('[role="treeitem"]'));
        const start = items().find((element) => element.textContent!.includes('zèbre'))!;
        start.focus();
        start.dispatchEvent(new KeyboardEvent('keydown', { key: typed, bubbles: true, cancelable: true }));
        fixture.detectChanges();
        await fixture.whenStable();
        const text = (document.activeElement as HTMLElement).textContent!.trim();
        fixture.destroy();
        return text;
    }

    it('moves to the next key starting with the typed letter, accents counting unless filterIgnoreAccents is set', async () => {
        expect(await focusedAfterTyping(false, 'e')).toContain('eau');
        expect(await focusedAfterTyping(false, 'É')).toContain('Éclair');
        expect(await focusedAfterTyping(true, 'e')).toContain('Éclair');
    });
});
