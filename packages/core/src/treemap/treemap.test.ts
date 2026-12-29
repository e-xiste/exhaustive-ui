import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Exhaustive, provideExhaustive } from '@exhaustive-ui/core/config';
import type { TreemapDrillEvent, TreemapNode, TreemapNodeEvent } from '@exhaustive-ui/core/types/treemap';
import { Treemap } from './treemap';
import { buildTreemapHierarchy, fillTreemapText, findTreemapItem, layoutTreemap, mirrorRect, parseTreemapColor, squarify, treemapContrast, treemapPath, treemapScaleStep, treemapSize, treemapTextTone } from './treemap.utils';

const DATA: TreemapNode[] = [
    {
        key: 'docs',
        label: 'Documents',
        children: [
            { key: 'reports', label: 'Reports', value: 30 },
            { key: 'invoices', label: 'Invoices', value: 10 }
        ]
    },
    {
        key: 'photos',
        label: 'Photos',
        children: [
            { key: '2025', label: '2025', value: 15 },
            {
                key: '2024',
                label: '2024',
                children: [
                    { key: 'summer', label: 'Summer', value: 12 },
                    { key: 'winter', label: 'Winter', value: 8 }
                ]
            }
        ]
    },
    { key: 'music', label: 'Music', value: 20 },
    { key: 'videos', label: 'Videos', value: 5 },
    { key: 'trash', label: 'Trash', value: 0 }
];

const area = (rects: ({ width: number; height: number } | null)[]) => rects.reduce((sum, rect) => sum + (rect ? rect.width * rect.height : 0), 0);

describe('Treemap utilities', () => {
    it('turns values into sizes', () => {
        expect(treemapSize(3)).toBe(3);
        expect(treemapSize('4.5')).toBe(4.5);
        expect(treemapSize(-2)).toBe(0);
        expect(treemapSize(null)).toBe(0);
        expect(treemapSize(undefined)).toBe(0);
        expect(treemapSize(NaN)).toBe(0);
        expect(treemapSize(Infinity)).toBe(0);
        expect(treemapSize('')).toBe(0);
    });

    it('squarifies the example of the paper', () => {
        const rects = squarify([6, 6, 4, 3, 2, 2, 1], { x: 0, y: 0, width: 6, height: 4 });

        expect(rects[0]).toEqual({ x: 0, y: 0, width: 3, height: 2 });
        expect(rects[1]).toEqual({ x: 0, y: 2, width: 3, height: 2 });
        expect(rects[2]!.x).toBe(3);
        expect(rects[2]!.y).toBe(0);
        expect(rects[2]!.height).toBeCloseTo(7 / 3, 6);
        expect(rects[2]!.width).toBeCloseTo(12 / 7, 6);
        expect(area(rects)).toBeCloseTo(24, 6);
        for (const rect of rects) {
            expect(rect!.x).toBeGreaterThanOrEqual(0);
            expect(rect!.y).toBeGreaterThanOrEqual(0);
            expect(rect!.x + rect!.width).toBeLessThanOrEqual(6 + 1e-9);
            expect(rect!.y + rect!.height).toBeLessThanOrEqual(4 + 1e-9);
        }
    });

    it('keeps the areas proportional, the order of the values and the rectangles close to squares', () => {
        const values = [5, 40, 0, 20, 35, -3, NaN];
        const rects = squarify(values, { x: 10, y: 20, width: 640, height: 384 });

        expect(rects[2]).toBeNull();
        expect(rects[5]).toBeNull();
        expect(rects[6]).toBeNull();
        expect(rects[1]).toEqual({ x: 10, y: 20, width: 256, height: 384 });
        expect(rects[4]).toEqual({ x: 266, y: 20, width: 224, height: 384 });
        expect(rects[3]!.width * rects[3]!.height).toBeCloseTo((640 * 384 * 20) / 100, 6);
        expect(area(rects)).toBeCloseTo(640 * 384, 6);

        const many = squarify(
            Array.from({ length: 50 }, (_, i) => 50 - i),
            { x: 0, y: 0, width: 400, height: 400 }
        );
        const worst = Math.max(...many.map((rect) => Math.max(rect!.width / rect!.height, rect!.height / rect!.width)));

        expect(area(many)).toBeCloseTo(160000, 4);
        expect(worst).toBeLessThan(4);
    });

    it('returns nulls for an empty input or rectangle', () => {
        expect(squarify([], { x: 0, y: 0, width: 10, height: 10 })).toEqual([]);
        expect(squarify([0, 0], { x: 0, y: 0, width: 10, height: 10 })).toEqual([null, null]);
        expect(squarify([1, 2], { x: 0, y: 0, width: 0, height: 10 })).toEqual([null, null]);
        expect(squarify([4], { x: 1, y: 2, width: 3, height: 4 })).toEqual([{ x: 1, y: 2, width: 3, height: 4 }]);
    });

    it('builds the hierarchy with summed sizes and unique keys', () => {
        const items = buildTreemapHierarchy(DATA);

        expect(items.map((item) => [item.key, item.value, item.depth])).toEqual([
            ['docs', 40, 0],
            ['photos', 35, 0],
            ['music', 20, 0],
            ['videos', 5, 0],
            ['trash', 0, 0]
        ]);
        expect(items[1].children[1].key).toBe('photos/2024');
        expect(items[1].children[1].children[0].key).toBe('photos/2024/summer');
        expect(items[1].children[1].children[0].parent).toBe(items[1].children[1]);

        const keys = buildTreemapHierarchy([{ label: 'A', value: 1 }, { label: 'B', value: 2 }, { key: 'x', label: 'C', value: 1 }, { key: 'x', label: 'D', value: 1 }, { key: 'a/b', label: 'E', children: [{ label: 'F', value: 3 }] }, null as any]);

        expect(keys.map((item) => item.key)).toEqual(['0', '1', 'x', 'x~3', 'a\\/b']);
        expect(keys[4].children[0].key).toBe('a\\/b/0');
        expect(findTreemapItem(keys, 'a\\/b/0')!.node.label).toBe('F');
        const slashes = buildTreemapHierarchy([
            { key: 'a\\', label: 'I', children: [{ key: 'b', label: 'J', value: 1 }] },
            { key: 'a/b', label: 'K', value: 1 }
        ]);

        expect(slashes[0].children[0].key).not.toBe(slashes[1].key);
        expect(findTreemapItem(slashes, slashes[1].key)!.node.label).toBe('K');
        expect(buildTreemapHierarchy(null)).toEqual([]);
        expect(buildTreemapHierarchy([{ label: 'G', value: 99, children: [{ label: 'H', value: -1 }] }])[0].value).toBe(0);
    });

    it('finds items and their paths', () => {
        const items = buildTreemapHierarchy(DATA);
        const winter = findTreemapItem(items, 'photos/2024/winter')!;

        expect(winter.node.label).toBe('Winter');
        expect(treemapPath(winter).map((item) => item.node.label)).toEqual(['Photos', '2024', 'Winter']);
        expect(treemapPath(null)).toEqual([]);
        expect(findTreemapItem(items, 'photos/none')).toBeNull();
        expect(findTreemapItem(items, null)).toBeNull();
    });

    it('lays out the levels with headers, depth-first and largest first', () => {
        const items = buildTreemapHierarchy(DATA);
        const tiles = layoutTreemap(items, { x: 0, y: 0, width: 640, height: 384 }, { maxDepth: 2, headerHeight: 24, padding: 2 });

        expect(tiles.map((tile) => tile.item.key)).toEqual(['docs', 'docs/reports', 'docs/invoices', 'photos', 'photos/2024', 'photos/2025', 'music', 'videos']);
        expect(tiles.map((tile) => tile.level)).toEqual([1, 2, 2, 1, 2, 2, 1, 1]);
        expect(tiles.map((tile) => tile.expanded)).toEqual([true, null, null, true, false, null, null, null]);
        expect(tiles.map((tile) => tile.branch)).toEqual([0, 0, 0, 1, 1, 1, 2, 3]);
        expect(tiles.map((tile) => `${tile.posinset}/${tile.setsize}`)).toEqual(['1/4', '1/2', '2/2', '2/4', '1/2', '2/2', '3/4', '4/4']);
        expect(tiles[1].parentKey).toBe('docs');
        expect(tiles[0].parentKey).toBeNull();

        const docs = tiles[0].rect;
        const reports = tiles[1].rect;

        expect(docs).toEqual({ x: 0, y: 0, width: 256, height: 384 });
        expect(reports.x).toBe(2);
        expect(reports.y).toBe(24);
        expect(area([tiles[1].rect, tiles[2].rect])).toBeCloseTo(252 * 358, 6);
    });

    it('draws one level, or all of them', () => {
        const items = buildTreemapHierarchy(DATA);

        expect(layoutTreemap(items, { x: 0, y: 0, width: 640, height: 384 }, { maxDepth: 1, headerHeight: 24, padding: 2 }).map((tile) => tile.expanded)).toEqual([false, false, null, null]);
        expect(layoutTreemap(items, { x: 0, y: 0, width: 640, height: 384 }, { maxDepth: 3, headerHeight: 24, padding: 2 }).length).toBe(10);
        expect(layoutTreemap(items, { x: 0, y: 0, width: 640, height: 384 }, { maxDepth: 0, headerHeight: 24, padding: 2 }).length).toBe(4);
    });

    it('does not draw the children of a group too small for them', () => {
        const items = buildTreemapHierarchy(DATA);
        const tiles = layoutTreemap(items, { x: 0, y: 0, width: 640, height: 30 }, { maxDepth: 2, headerHeight: 24, padding: 2 });

        expect(tiles.every((tile) => tile.level === 1)).toBe(true);
        expect(tiles[0].expanded).toBe(false);
    });

    it('mirrors rectangles and fills texts', () => {
        expect(mirrorRect({ x: 10, y: 5, width: 30, height: 20 }, 100)).toEqual({ x: 60, y: 5, width: 30, height: 20 });
        expect(fillTreemapText('{percent} of {parent} {unknown}', { percent: '40%', parent: 'All' })).toBe('40% of All {unknown}');
    });

    it('parses colors', () => {
        expect(parseTreemapColor('#fff')).toEqual([255, 255, 255]);
        expect(parseTreemapColor('#1e40afcc')).toEqual([30, 64, 175]);
        expect(parseTreemapColor('#abcd')).toEqual([170, 187, 204]);
        expect(parseTreemapColor('rgb(10, 20, 30)')).toEqual([10, 20, 30]);
        expect(parseTreemapColor('rgba(10 20 30 / 0.5)')).toEqual([10, 20, 30]);
        expect(parseTreemapColor('rgb(100% 0% 50%)')).toEqual([255, 0, 128]);
        expect(parseTreemapColor('hsl(0, 100%, 50%)')).toEqual([255, 0, 0]);
        expect(parseTreemapColor('hsl(240 100% 25%)')).toEqual([0, 0, 128]);
        expect(parseTreemapColor('color(srgb 1 0.5 0)')).toEqual([255, 128, 0]);
        expect(parseTreemapColor('White')).toEqual([255, 255, 255]);
        expect(parseTreemapColor('black')).toEqual([0, 0, 0]);
        expect(parseTreemapColor('var(--x)')).toBeNull();
        expect(parseTreemapColor('rgb(1, 2)')).toBeNull();
        expect(parseTreemapColor('#12')).toBeNull();
        expect(parseTreemapColor(null)).toBeNull();
    });

    it('chooses the text that contrasts most', () => {
        expect(treemapContrast([255, 255, 255], [0, 0, 0])).toBeCloseTo(21, 5);
        expect(treemapTextTone('#1e3a8a')).toBe('light');
        expect(treemapTextTone('#fde68a')).toBe('dark');
        expect(treemapTextTone('#dc2626')).toBe('light');
        expect(treemapTextTone('#f59e0b')).toBe('dark');
        expect(treemapTextTone('oklch(0.9 0.1 90)')).toBe('dark');
        expect(treemapTextTone('oklch(35% 0.1 260)')).toBe('light');
        expect(treemapTextTone('var(--x)')).toBeNull();
        for (const color of ['#6366f1', '#10b981', '#ef4444', '#eab308', '#64748b', '#0ea5e9', '#a855f7', '#ffffff', '#000000']) {
            const rgb = parseTreemapColor(color)!;
            const text = treemapTextTone(color) === 'light' ? [255, 255, 255] : [0, 0, 0];

            expect(treemapContrast(rgb, text as [number, number, number])).toBeGreaterThanOrEqual(4.5);
        }
    });

    it('places values on a scale', () => {
        expect(treemapScaleStep(0, 0, 100, 7)).toBe(0);
        expect(treemapScaleStep(100, 0, 100, 7)).toBe(6);
        expect(treemapScaleStep(50, 0, 100, 7)).toBe(3);
        expect(treemapScaleStep(-10, 0, 100, 7)).toBe(0);
        expect(treemapScaleStep(5, 5, 5, 7)).toBe(3);
        expect(treemapScaleStep(NaN, 0, 1, 7)).toBe(3);
    });
});

@Component({
    standalone: true,
    imports: [Treemap],
    template: `
        <p-treemap [value]="data" [selectionMode]="selectionMode()">
            <ng-template #tile let-node let-formatted="formattedValue" let-share="formattedShare" let-depth="depth">
                <span class="custom-tile">{{ node.label }}|{{ formatted }}|{{ share }}|{{ depth }}</span>
            </ng-template>
            <ng-template #tooltip let-node let-path="path">
                <span class="custom-tooltip">{{ path.join('>') }}</span>
            </ng-template>
        </p-treemap>
    `
})
class TemplateHost {
    data = DATA;
    selectionMode = signal<'single' | null>(null);
}

class FakeResizeObserver {
    static instances: FakeResizeObserver[] = [];
    observed: Element[] = [];
    disconnected = false;

    constructor(public callback: ResizeObserverCallback) {
        FakeResizeObserver.instances.push(this);
    }

    observe(element: Element) {
        this.observed.push(element);
    }

    unobserve() {}

    disconnect() {
        this.disconnected = true;
    }
}

describe('Treemap', () => {
    let fixture: ComponentFixture<Treemap>;
    let component: Treemap;
    let host: HTMLElement;
    let originalResizeObserver: typeof ResizeObserver;

    const tree = () => host.querySelector('[role="tree"]') as HTMLElement;
    const tiles = () => Array.from(host.querySelectorAll<HTMLElement>('[role="treeitem"]'));
    const tile = (key: string) => host.querySelector<HTMLElement>(`[data-key="${key}"]`)!;
    const keys = () => tiles().map((element) => element.dataset['key']);
    const set = async (inputs: Record<string, unknown>) => {
        for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
        await fixture.whenStable();
    };
    const key = async (target: HTMLElement, name: string, init: KeyboardEventInit = {}) => {
        const event = new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...init });

        target.dispatchEvent(event);
        await fixture.whenStable();

        return event;
    };
    const focused = () => (document.activeElement as HTMLElement | null)?.dataset?.['key'];

    beforeEach(async () => {
        originalResizeObserver = window.ResizeObserver;
        FakeResizeObserver.instances = [];
        (window as any).ResizeObserver = FakeResizeObserver;

        await TestBed.configureTestingModule({
            imports: [Treemap, TemplateHost],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(Treemap);
        component = fixture.componentInstance;
        host = fixture.nativeElement;
        document.body.appendChild(host);
        fixture.componentRef.setInput('value', DATA);
        fixture.componentRef.setInput('animate', false);
        await fixture.whenStable();
    });

    afterEach(() => {
        fixture.destroy();
        host.remove();
        (window as any).ResizeObserver = originalResizeObserver;
    });

    describe('Rendering', () => {
        it('draws the tiles of two levels in tree order', () => {
            expect(component.size()).toEqual({ width: 640, height: 384 });
            expect(keys()).toEqual(['docs', 'docs/reports', 'docs/invoices', 'photos', 'photos/2024', 'photos/2025', 'music', 'videos']);
            expect(tile('docs').style.left).toBe('0%');
            expect(tile('docs').style.width).toBe('40%');
            expect(tile('docs').style.height).toBe('100%');
            expect(tile('docs').style.position).toBe('absolute');
        });

        it('displays headers for groups and labels and values for leaves', () => {
            const header = tile('docs').querySelector('.p-treemap-header')!;

            expect(header.querySelector('.p-treemap-label')!.textContent!.trim()).toBe('Documents');
            expect(header.querySelector('.p-treemap-value')!.textContent!.trim()).toBe('40');
            expect(tile('music').querySelector('.p-treemap-content .p-treemap-label')!.textContent!.trim()).toBe('Music');
            expect(tile('music').querySelector('.p-treemap-content .p-treemap-value')!.textContent!.trim()).toBe('20');
            // The label and the value are separated by a space, so that the visible text is part of the accessible name.
            expect(tile('music').textContent!.trim()).toBe('Music 20');
            expect(tile('docs').querySelector('.p-treemap-header')!.textContent!.trim()).toBe('Documents 40');
            expect(tile('photos/2024').querySelector('.p-treemap-header')).toBeNull();
            expect(tile('photos/2024').querySelector('.p-treemap-content')).not.toBeNull();
        });

        it('hides the texts of the tiles that are too small', async () => {
            await set({
                value: [
                    { label: 'Big', value: 1000 },
                    { label: 'Tiny', value: 1 }
                ]
            });
            const tiny = tiles()[1];

            expect(tiny.querySelector('.p-treemap-label')).toBeNull();
            expect(tiny.getAttribute('aria-label')).toBe('Tiny, 1, 0.1% of All');
        });

        it('hides the values with showValue', async () => {
            await set({ showValue: false });

            expect(host.querySelector('.p-treemap-value')).toBeNull();
            expect(tile('music').getAttribute('aria-label')).toBe('Music, 20, 20% of All');
        });

        it('accepts a single root node', async () => {
            await set({
                value: {
                    label: 'Root',
                    children: [
                        { label: 'A', value: 1 },
                        { label: 'B', value: 3 }
                    ]
                }
            });

            expect(keys()).toEqual(['0', '0/1', '0/0']);
            expect(tiles()[0].getAttribute('aria-label')).toBe('Root, 4, 100% of All');
        });

        it('draws one level with maxDepth 1 and three with 3', async () => {
            await set({ maxDepth: 1 });
            expect(keys()).toEqual(['docs', 'photos', 'music', 'videos']);
            expect(tile('docs').getAttribute('aria-expanded')).toBe('false');

            await set({ maxDepth: 3 });
            expect(keys()).toContain('photos/2024/summer');
            expect(tile('photos/2024').getAttribute('aria-expanded')).toBe('true');
        });

        it('displays a message without data', async () => {
            await set({ value: [] });

            expect(tiles().length).toBe(0);
            expect(tree()).toBeNull();
            expect(host.querySelector('.p-treemap-empty')!.textContent!.trim()).toBe('No data');
            expect(host.querySelector('.p-treemap-breadcrumb')).toBeNull();

            await set({ value: null, labels: { empty: 'Rien' } });
            expect(host.querySelector('.p-treemap-empty')!.textContent!.trim()).toBe('Rien');
        });

        it('takes a height', async () => {
            await set({ height: 300 });
            expect(host.querySelector<HTMLElement>('.p-treemap-container')!.style.height).toBe('300px');
            await set({ height: '20rem' });
            expect(host.querySelector<HTMLElement>('.p-treemap-container')!.style.height).toBe('20rem');
        });

        it('lays out again when its size changes', async () => {
            const observer = FakeResizeObserver.instances[0];
            const container = host.querySelector<HTMLElement>('.p-treemap-container')!;

            expect(observer.observed).toContain(container);
            container.style.width = '400px';
            container.style.height = '200px';
            observer.callback([], observer as unknown as ResizeObserver);
            await fixture.whenStable();

            expect(component.size()).toEqual({ width: 400, height: 200 });
            expect(tile('docs').style.width).toBe('40%');

            fixture.destroy();
            expect(observer.disconnected).toBe(true);
        });
    });

    describe('Formatting', () => {
        it('formats the values with a formatter or Intl options', async () => {
            await set({ valueFormatter: (value: number, node: TreemapNode) => `${value} GB${node.children ? '+' : ''}` });
            expect(tile('docs').querySelector('.p-treemap-value')!.textContent!.trim()).toBe('40 GB+');

            await set({ valueFormatter: undefined, valueFormat: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } });
            expect(tile('music').querySelector('.p-treemap-value')!.textContent!.trim()).toBe('$20');
            expect(tile('music').getAttribute('aria-label')).toBe('Music, $20, 20% of All');
        });

        it('translates its texts', async () => {
            await set({ labels: { root: 'Tout', share: '{percent} de {parent}', treemap: 'Carte', breadcrumb: 'Niveaux', list: 'Données' } });

            expect(tile('music').getAttribute('aria-label')).toBe('Music, 20, 20% de Tout');
            expect(tree().getAttribute('aria-label')).toBe('Carte');
            expect(host.querySelector('.p-treemap-breadcrumb')!.getAttribute('aria-label')).toBe('Niveaux');
            expect(host.querySelector('.p-treemap-breadcrumb-current')!.textContent!.trim()).toBe('Tout');
            expect(host.querySelector('ul.p-hidden-accessible')!.getAttribute('aria-label')).toBe('Données');
        });
    });

    describe('Accessibility', () => {
        it('is a tree of tree items with levels, positions and names', () => {
            expect(tree().getAttribute('aria-label')).toBe('Treemap');
            expect(tile('docs').getAttribute('aria-level')).toBe('1');
            expect(tile('docs').getAttribute('aria-posinset')).toBe('1');
            expect(tile('docs').getAttribute('aria-setsize')).toBe('4');
            expect(tile('docs').getAttribute('aria-expanded')).toBe('true');
            expect(tile('docs').getAttribute('aria-label')).toBe('Documents, 40, 40% of All');
            expect(tile('docs/invoices').getAttribute('aria-level')).toBe('2');
            expect(tile('docs/invoices').getAttribute('aria-posinset')).toBe('2');
            expect(tile('docs/invoices').getAttribute('aria-setsize')).toBe('2');
            expect(tile('docs/invoices').hasAttribute('aria-expanded')).toBe(false);
            expect(tile('docs/reports').getAttribute('aria-label')).toBe('Reports, 30, 75% of Documents');
            expect(tile('music').hasAttribute('aria-selected')).toBe(false);
        });

        it('has one tile in the tab sequence', () => {
            expect(
                tiles()
                    .filter((element) => element.tabIndex === 0)
                    .map((element) => element.dataset['key'])
            ).toEqual(['docs']);
        });

        it('takes a name from ariaLabel or ariaLabelledBy', async () => {
            expect(host.querySelector('nav')!.getAttribute('aria-label')).toBe('Levels of Treemap');
            await set({ ariaLabel: 'Disk usage' });
            expect(tree().getAttribute('aria-label')).toBe('Disk usage');
            expect(host.querySelector('nav')!.getAttribute('aria-label')).toBe('Levels of Disk usage');

            await set({ ariaLabelledBy: 'title' });
            expect(tree().getAttribute('aria-labelledby')).toBe('title');
            expect(tree().hasAttribute('aria-label')).toBe(false);
        });

        it('takes custom names for the tiles', async () => {
            await set({ tileAriaLabel: (context: any) => `${context.node.label} (${context.depth})` });

            expect(tile('docs/reports').getAttribute('aria-label')).toBe('Reports (1)');
        });

        it('has a visually hidden list of the whole hierarchy', () => {
            const list = host.querySelector('ul.p-hidden-accessible')!;
            const items = Array.from(list.querySelectorAll('li')).map((item) => item.firstChild!.textContent!.trim());

            expect(list.getAttribute('aria-label')).toBe('Treemap data');
            expect(items).toEqual(['Documents: 40, 40%', 'Reports: 30, 75%', 'Invoices: 10, 25%', 'Photos: 35, 35%', '2025: 15, 42.9%', '2024: 20, 57.1%', 'Summer: 12, 60%', 'Winter: 8, 40%', 'Music: 20, 20%', 'Videos: 5, 5%']);
        });
    });

    describe('Colors', () => {
        it('colors the top groups with the palette, inherited by their descendants', () => {
            expect(tile('docs').classList).toContain('p-treemap-tile-palette-1');
            expect(tile('docs/reports').classList).toContain('p-treemap-tile-palette-1');
            expect(tile('photos').classList).toContain('p-treemap-tile-palette-2');
            expect(tile('photos/2025').classList).toContain('p-treemap-tile-palette-2');
            expect(tile('music').classList).toContain('p-treemap-tile-palette-3');
            expect(tile('videos').classList).toContain('p-treemap-tile-palette-4');
            expect(host.classList).toContain('p-treemap-color-group');
        });

        it('cycles through the palette', async () => {
            await set({ value: Array.from({ length: 8 }, (_, i) => ({ label: `N${i}`, value: 10 })) });

            expect(tiles()[6].classList).toContain('p-treemap-tile-palette-1');
            expect(tiles()[7].classList).toContain('p-treemap-tile-palette-2');
        });

        it('colors the leaves by value on a scale', async () => {
            await set({
                colorMode: 'value',
                value: [
                    {
                        label: 'G',
                        children: [
                            { label: 'Low', value: 10, colorValue: -5 },
                            { label: 'High', value: 10, colorValue: 5 },
                            { label: 'Mid', value: 10, colorValue: 0 }
                        ]
                    },
                    { label: 'Size', value: 30, colorValue: 5 }
                ]
            });

            expect(host.classList).toContain('p-treemap-color-value');
            expect(tiles()[0].classList).toContain('p-treemap-tile-neutral');
            const byLabel = (label: string) => tiles().find((element) => element.getAttribute('aria-label')!.startsWith(label + ','))!;

            expect(byLabel('Low').classList).toContain('p-treemap-tile-scale-1');
            expect(byLabel('Mid').classList).toContain('p-treemap-tile-scale-4');
            expect(byLabel('High').classList).toContain('p-treemap-tile-scale-7');
            expect(byLabel('Size').classList).toContain('p-treemap-tile-scale-7');
        });

        it('shades the smaller leaves of a group a step each, up to three', async () => {
            await set({
                value: [
                    {
                        label: 'Group',
                        children: [50, 40, 30, 20, 10].map((value) => ({ label: 'Leaf ' + value, value }))
                    },
                    { label: 'Alone', value: 10 }
                ]
            });
            const shades = tiles().map((tile) => tile.style.getPropertyValue('--p-treemap-tile-shade'));

            // The group, its five leaves from the largest, then the top level leaf
            expect(shades).toEqual(['', '', '1', '2', '3', '3', '']);
        });

        it('applies custom colors with a contrasting text', async () => {
            await set({
                value: [
                    { label: 'Dark', value: 10, color: '#1e3a8a', children: undefined },
                    {
                        label: 'Light',
                        color: '#fde68a',
                        children: [
                            { label: 'Child', value: 5 },
                            { label: 'Own', value: 5, color: 'rgb(127, 29, 29)' }
                        ]
                    }
                ]
            });
            const [dark, light, child, own] = [tiles()[0], tiles()[1], tiles()[2], tiles()[3]];

            expect(dark.style.getPropertyValue('--p-treemap-tile-fill')).toBe('#1e3a8a');
            expect(dark.classList).toContain('p-treemap-tile-light');
            expect(dark.className).not.toContain('palette');
            expect(light.classList).toContain('p-treemap-tile-dark');
            expect(child.style.getPropertyValue('--p-treemap-tile-fill')).toBe('#fde68a');
            expect(child.style.getPropertyValue('--p-treemap-tile-shade')).toBe('');
            expect(child.classList).toContain('p-treemap-tile-dark');
            expect(own.classList).toContain('p-treemap-tile-light');
        });

        it('asks the browser for the colors it cannot parse', async () => {
            host.style.setProperty('--tm-test', '#111111');
            await set({ value: [{ label: 'Var', value: 1, color: 'var(--tm-test)' }] });
            await fixture.whenStable();

            expect(component.probedTones()['var(--tm-test)']).toBe('light');
            expect(tiles()[0].classList).toContain('p-treemap-tile-light');
        });
    });

    describe('Translation', () => {
        const live = () => host.querySelector('[aria-live]')!.textContent!.trim();
        const ONE_CHILD: TreemapNode[] = [
            { key: 'a', label: 'A', children: [{ key: 'a1', label: 'A1', value: 3 }] },
            { key: 'b', label: 'B', value: 2 }
        ];

        it('uses the treemap section of the translation and follows its changes', async () => {
            const config = TestBed.inject(Exhaustive);

            config.setTranslation({ treemap: { root: 'Tout', list: 'Données de la carte', treemap: 'Carte' } });
            await fixture.whenStable();
            expect(host.querySelector('.p-treemap-breadcrumb-current')!.textContent!.trim()).toBe('Tout');
            expect(host.querySelector('ul.p-hidden-accessible')!.getAttribute('aria-label')).toBe('Données de la carte');
            expect(tree().getAttribute('aria-label')).toBe('Carte');
            expect(tile('music').getAttribute('aria-label')).toBe('Music, 20, 20% of Tout');

            config.setTranslation({ treemap: { root: 'Alle', list: 'Daten' } });
            await fixture.whenStable();
            expect(host.querySelector('.p-treemap-breadcrumb-current')!.textContent!.trim()).toBe('Alle');
            expect(host.querySelector('ul.p-hidden-accessible')!.getAttribute('aria-label')).toBe('Daten');
        });

        it('prefers the labels input to the translation', async () => {
            TestBed.inject(Exhaustive).setTranslation({ treemap: { root: 'Tout', empty: 'Rien' } });
            await set({ labels: { root: 'Everything' } });
            expect(host.querySelector('.p-treemap-breadcrumb-current')!.textContent!.trim()).toBe('Everything');

            await set({ value: null });
            expect(host.querySelector('.p-treemap-empty')!.textContent!.trim()).toBe('Rien');
        });

        it('chooses the plural form of the announcement for the count and the locale', async () => {
            await set({ value: ONE_CHILD });
            component.drillDown(ONE_CHILD[0]);
            await fixture.whenStable();
            expect(live()).toBe('A, 1 item');
            component.drillUp();
            await fixture.whenStable();
            expect(live()).toBe('All, 2 items');

            const config = TestBed.inject(Exhaustive);

            config.locale.set('fr');
            config.setTranslation({ treemap: { view: '{label}, {count, plural, one {# élément} other {# éléments}}' } });
            component.drillDown(ONE_CHILD[0]);
            await fixture.whenStable();
            expect(live()).toBe('A, 1 élément');
            component.drillUp();
            await fixture.whenStable();
            expect(live()).toBe('All, 2 éléments');
        });
    });

    describe('Drill down', () => {
        it('drills into a group on click, with the breadcrumb, an announcement and the drill event', async () => {
            const drills: TreemapDrillEvent[] = [];
            const clicks: TreemapNodeEvent[] = [];

            component.drill.subscribe((event) => drills.push(event));
            component.nodeClick.subscribe((event) => clicks.push(event));
            tile('photos').click();
            await fixture.whenStable();
            await fixture.whenStable();

            expect(keys()).toEqual(['photos/2024', 'photos/2024/summer', 'photos/2024/winter', 'photos/2025']);
            expect(clicks.map((event) => event.node.label)).toEqual(['Photos']);
            expect(drills[0].node!.label).toBe('Photos');
            expect(drills[0].path.map((node) => node.label)).toEqual(['Photos']);
            expect(host.querySelector('[aria-live]')!.textContent!.trim()).toBe('Photos, 2 items');
            expect(host.querySelector('.p-treemap-breadcrumb-button')!.textContent!.trim()).toBe('All');
            expect(host.querySelector('.p-treemap-breadcrumb-current')!.textContent!.trim()).toBe('Photos');
            expect(host.querySelector('.p-treemap-breadcrumb-current')!.getAttribute('aria-current')).toBe('location');
            expect(tile('photos/2024').classList).toContain('p-treemap-tile-palette-1');
            expect(tile('photos/2024').getAttribute('aria-level')).toBe('1');
            expect(focused()).toBe('photos/2024');
            expect(host.getAttribute('data-p')).toContain('drilled');
        });

        it('goes back up with the breadcrumb and focuses the tile it comes from', async () => {
            const drills: TreemapDrillEvent[] = [];

            component.drill.subscribe((event) => drills.push(event));
            component.drillDown(DATA[1].children![1]);
            await fixture.whenStable();
            expect(Array.from(host.querySelectorAll('.p-treemap-breadcrumb-item')).map((item) => item.textContent!.trim())).toEqual(['All', 'Photos', '2024']);

            (host.querySelectorAll('.p-treemap-breadcrumb-button')[0] as HTMLButtonElement).click();
            await fixture.whenStable();
            await fixture.whenStable();

            expect(drills.map((event) => event.node?.label ?? null)).toEqual(['2024', null]);
            expect(keys()[0]).toBe('docs');
            expect(focused()).toBe('photos');
            expect(host.querySelector('[aria-live]')!.textContent!.trim()).toBe('All, 4 items');
        });

        it('has methods to drill', async () => {
            component.drillDown(DATA[0]);
            await fixture.whenStable();
            expect(keys()).toEqual(['docs/reports', 'docs/invoices']);

            component.drillDown(DATA[0].children![0]);
            await fixture.whenStable();
            expect(keys()).toEqual(['docs/reports', 'docs/invoices']);

            component.drillDown({ label: 'Unknown', children: [{ label: 'x', value: 1 }] });
            await fixture.whenStable();
            expect(component.viewKey()).toBe('docs');

            component.drillUp();
            await fixture.whenStable();
            expect(keys()[0]).toBe('docs');

            component.drillDown(DATA[1].children![1]);
            await fixture.whenStable();
            component.resetView();
            await fixture.whenStable();
            expect(component.viewKey()).toBeNull();
        });

        it('does not drill when drillable is false', async () => {
            await set({ drillable: false });
            tile('photos').click();
            await fixture.whenStable();

            expect(component.viewKey()).toBeNull();
        });

        it('returns to the top when the data no longer has the node', async () => {
            component.drillDown(DATA[0]);
            await fixture.whenStable();
            await set({ value: [{ label: 'Other', value: 1 }] });

            expect(keys()).toEqual(['0']);
        });

        it('animates the drill, marks the entering tiles and stops', async () => {
            await set({ animate: true });
            component.drillDown(DATA[1]);
            await fixture.whenStable();
            const container = host.querySelector('.p-treemap-container')!;

            expect(container.classList).toContain('p-treemap-transitioning');
            expect(tile('photos/2024').classList).not.toContain('p-treemap-tile-enter');
            expect(tile('photos/2024/summer').classList).toContain('p-treemap-tile-enter');
            await new Promise((resolve) => setTimeout(resolve, 700));
            await fixture.whenStable();
            expect(container.classList).not.toContain('p-treemap-transitioning');
            expect(tile('photos/2024/summer').classList).not.toContain('p-treemap-tile-enter');
        });

        it('does not animate with animate false', async () => {
            component.drillDown(DATA[1]);
            await fixture.whenStable();

            expect(host.querySelector('.p-treemap-container')!.classList).not.toContain('p-treemap-transitioning');
        });
    });

    describe('Keyboard', () => {
        beforeEach(async () => {
            await set({ showTooltip: false });
            tile('docs').focus();
        });

        it('moves between siblings', async () => {
            await key(tile('docs'), 'ArrowDown');
            expect(focused()).toBe('photos');
            await key(tile('photos'), 'End');
            expect(focused()).toBe('videos');
            await key(tile('videos'), 'ArrowDown');
            expect(focused()).toBe('videos');
            await key(tile('videos'), 'ArrowUp');
            expect(focused()).toBe('music');
            await key(tile('music'), 'Home');
            expect(focused()).toBe('docs');
            expect(tile('docs').tabIndex).toBe(0);
            expect(tile('music').tabIndex).toBe(-1);
        });

        it('moves between levels', async () => {
            await key(tile('docs'), 'ArrowRight');
            expect(focused()).toBe('docs/reports');
            await key(tile('docs/reports'), 'ArrowDown');
            expect(focused()).toBe('docs/invoices');
            await key(tile('docs/invoices'), 'ArrowDown');
            expect(focused()).toBe('docs/invoices');
            await key(tile('docs/invoices'), 'ArrowLeft');
            expect(focused()).toBe('docs');
            const event = await key(tile('docs'), 'ArrowLeft');

            expect(event.defaultPrevented).toBe(true);
            expect(focused()).toBe('docs');
        });

        it('drills down with ArrowRight on a collapsed group and up with ArrowLeft, Escape and Backspace', async () => {
            tile('photos/2024').focus();
            await key(tile('photos/2024'), 'ArrowRight');
            await fixture.whenStable();
            expect(component.viewKey()).toBe('photos/2024');
            expect(focused()).toBe('photos/2024/summer');

            await key(tile('photos/2024/summer'), 'ArrowLeft');
            await fixture.whenStable();
            expect(component.viewKey()).toBe('photos');
            expect(focused()).toBe('photos/2024');

            tile('photos/2024').focus();
            const escape = await key(tile('photos/2024'), 'Escape');

            expect(escape.defaultPrevented).toBe(true);
            await fixture.whenStable();
            expect(component.viewKey()).toBeNull();
            expect(focused()).toBe('photos');

            const ignored = await key(tile('photos'), 'Backspace');

            expect(ignored.defaultPrevented).toBe(false);
            component.drillDown(DATA[0]);
            await fixture.whenStable();
            tile('docs/reports').focus();
            await key(tile('docs/reports'), 'Backspace');
            await fixture.whenStable();
            expect(component.viewKey()).toBeNull();
        });

        it('drills down with Enter on a group', async () => {
            await key(tile('docs'), 'Enter');
            await fixture.whenStable();

            expect(component.viewKey()).toBe('docs');
            expect(focused()).toBe('docs/reports');
        });

        it('swaps the horizontal arrows in right to left', async () => {
            component.rtl.set(true);
            await fixture.whenStable();

            expect(tile('docs').style.left).toBe('60%');
            await key(tile('docs'), 'ArrowLeft');
            expect(focused()).toBe('docs/reports');
            await key(tile('docs/reports'), 'ArrowRight');
            expect(focused()).toBe('docs');
        });

        it('moves to the next tile starting with a typed character', async () => {
            await key(tile('docs'), 'm');
            expect(focused()).toBe('music');
            await key(tile('music'), 'I');
            expect(focused()).toBe('docs/invoices');
            const event = await key(tile('docs/invoices'), 'z');

            expect(event.defaultPrevented).toBe(false);
            expect(focused()).toBe('docs/invoices');
            const modified = await key(tile('docs/invoices'), 'm', { ctrlKey: true });

            expect(modified.defaultPrevented).toBe(false);
        });

        it('ignores other keys', async () => {
            const event = await key(tile('docs'), 'Tab');

            expect(event.defaultPrevented).toBe(false);
        });
    });

    describe('Selection', () => {
        it('selects leaves with a click, Enter and Space', async () => {
            const selected: TreemapNodeEvent[] = [];
            const clicks: TreemapNodeEvent[] = [];

            component.nodeSelect.subscribe((event) => selected.push(event));
            component.nodeClick.subscribe((event) => clicks.push(event));
            await set({ selectionMode: 'single' });
            expect(tile('music').getAttribute('aria-selected')).toBe('false');
            expect(tree().getAttribute('aria-multiselectable')).toBe('false');

            tile('music').click();
            await fixture.whenStable();
            expect(component.selection()).toBe(DATA[2]);
            expect(tile('music').getAttribute('aria-selected')).toBe('true');
            expect(tile('music').classList).toContain('p-treemap-tile-selected');

            tile('videos').focus();
            await key(tile('videos'), 'Enter');
            expect(component.selection()).toBe(DATA[3]);

            tile('docs').focus();
            const space = await key(tile('docs'), ' ');

            expect(space.defaultPrevented).toBe(true);
            expect(component.selection()).toBe(DATA[0]);
            expect(component.viewKey()).toBeNull();
            expect(selected.map((event) => event.node.label)).toEqual(['Music', 'Videos', 'Documents']);
            expect(clicks.map((event) => event.node.label)).toEqual(['Music', 'Videos']);
        });

        it('puts the selected tile in the tab sequence', async () => {
            await set({ selectionMode: 'single', selection: DATA[3] });

            expect(tile('videos').tabIndex).toBe(0);
        });

        it('only emits clicks without selectionMode', async () => {
            const selected: TreemapNodeEvent[] = [];

            component.nodeSelect.subscribe((event) => selected.push(event));
            tile('music').click();
            await fixture.whenStable();

            expect(selected.length).toBe(0);
            expect(component.selection()).toBeNull();
        });
    });

    describe('Tooltip', () => {
        const move = async (element: HTMLElement, x = 50, y = 60) => {
            element.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: host.getBoundingClientRect().left + x, clientY: host.getBoundingClientRect().top + y, pointerType: 'mouse' }));
            await fixture.whenStable();
        };
        const tooltip = () => host.querySelector<HTMLElement>('.p-treemap-tooltip');

        it('follows the pointer with the path, the value and the share', async () => {
            await move(tile('docs/reports'));

            expect(tooltip()!.getAttribute('aria-hidden')).toBe('true');
            expect(tooltip()!.querySelector('.p-treemap-tooltip-label')!.textContent!.trim()).toBe('Documents / Reports');
            expect(tooltip()!.textContent).toContain('30 · 75%');
            expect(tooltip()!.style.transform).toBe('translate(12px, 12px)');

            await move(tile('videos'), 600, 370);
            expect(tooltip()!.style.transform).toContain('calc(-100% - 12px)');

            host.querySelector('.p-treemap-container')!.dispatchEvent(new PointerEvent('pointerleave'));
            await fixture.whenStable();
            expect(tooltip()).toBeNull();
        });

        it('ignores touch and can be disabled', async () => {
            tile('music').dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType: 'touch' }));
            await fixture.whenStable();
            expect(tooltip()).toBeNull();

            await set({ showTooltip: false });
            await move(tile('music'));
            expect(tooltip()).toBeNull();
        });

        it('hides with Escape before drilling up', async () => {
            component.drillDown(DATA[0]);
            await fixture.whenStable();
            await move(tile('docs/reports'));
            tile('docs/reports').focus();
            await move(tile('docs/reports'));
            await key(tile('docs/reports'), 'Escape');

            expect(tooltip()).toBeNull();
            expect(component.viewKey()).toBe('docs');
        });
    });

    describe('Pass through and unstyled', () => {
        it('passes attributes to the elements', async () => {
            await set({ pt: { root: { 'data-test': 'root' }, container: { 'data-test': 'container' }, tile: { 'data-test': 'tile' }, header: { 'data-test': 'header' }, breadcrumb: { 'data-test': 'breadcrumb' } } });

            expect(host.getAttribute('data-test')).toBe('root');
            expect(tree().getAttribute('data-test')).toBe('container');
            expect(host.querySelectorAll('[data-test="tile"]').length).toBe(8);
            expect(host.querySelectorAll('[data-test="header"]').length).toBe(2);
            expect(host.querySelector('nav')!.getAttribute('data-test')).toBe('breadcrumb');
        });

        it('has no classes when unstyled and keeps its layout', async () => {
            await set({ unstyled: true });

            expect(host.classList).not.toContain('p-treemap');
            expect(host.querySelector('[class*="p-treemap"]')).toBeNull();
            expect(tile('docs').style.position).toBe('absolute');
            expect(tree().style.position).toBe('relative');
        });

        it('hides the breadcrumb on request and for flat data', async () => {
            await set({ showBreadcrumb: false });
            expect(host.querySelector('nav')).toBeNull();

            await set({ showBreadcrumb: true, value: [{ label: 'A', value: 1 }] });
            expect(host.querySelector('nav')).toBeNull();
        });
    });

    describe('Templates', () => {
        let templateFixture: ComponentFixture<TemplateHost>;

        beforeEach(async () => {
            templateFixture = TestBed.createComponent(TemplateHost);
            document.body.appendChild(templateFixture.nativeElement);
            await templateFixture.whenStable();
        });

        afterEach(() => {
            templateFixture.nativeElement.remove();
            templateFixture.destroy();
        });

        it('renders the tile template in leaves only', () => {
            const element = templateFixture.nativeElement as HTMLElement;
            const contents = Array.from(element.querySelectorAll('.custom-tile')).map((node) => node.textContent!.trim());

            expect(contents).toContain('Reports|30|75%|1');
            expect(contents).toContain('Music|20|20%|0');
            expect(element.querySelector('[data-key="docs"] .p-treemap-header .p-treemap-label')!.textContent!.trim()).toBe('Documents');
        });

        it('renders the tooltip template', async () => {
            const element = templateFixture.nativeElement as HTMLElement;

            element.querySelector('[data-key="photos/2025"]')!.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: 300, clientY: 100, pointerType: 'mouse' }));
            await templateFixture.whenStable();

            expect(element.querySelector('.custom-tooltip')!.textContent!.trim()).toBe('Photos>2025');
        });

        it('shows the tooltip on keyboard focus', async () => {
            const element = templateFixture.nativeElement as HTMLElement;
            const music = element.querySelector<HTMLElement>('[data-key="music"]')!;
            const instance = templateFixture.debugElement.children[0].componentInstance as Treemap;

            instance.onTileFocus({ target: { matches: () => true } } as unknown as FocusEvent, instance.tileByKey().get('music')!);
            await templateFixture.whenStable();
            expect(element.querySelector('.custom-tooltip')!.textContent!.trim()).toBe('Music');

            music.dispatchEvent(new FocusEvent('blur'));
            await templateFixture.whenStable();
            expect(element.querySelector('.custom-tooltip')).toBeNull();
        });
    });
});

describe('Treemap - locale (i18n)', () => {
    const create = (providers: unknown[] = [], inputs: Record<string, unknown> = {}) => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({ imports: [Treemap], providers: [provideZonelessChangeDetection(), ...(providers as never[])] });
        const fixture = TestBed.createComponent(Treemap);
        for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
        return fixture;
    };

    const NAMES: TreemapNode[] = [
        { key: 'z', label: 'Zèbre', value: 30 },
        { key: 'l', label: 'Élan', value: 20 },
        { key: 'e', label: 'eau', value: 10 }
    ];

    it('formats the sizes with the locale of provideExhaustive', () => {
        const treemap = create([provideExhaustive({ locale: 'de' })], { value: NAMES }).componentInstance;
        expect(treemap.formatValue(1234.5, NAMES[0])).toBe('1.234,5');
    });

    it('finds the next tile by its first letter, accents counting unless filterIgnoreAccents is set', () => {
        const treemap = create([provideExhaustive({ locale: 'fr' })], { value: NAMES, animate: false }).componentInstance as any;
        const from = treemap.tiles().find((tile: any) => tile.key === 'z');
        expect(treemap.typeahead(from, 'e')?.key).toBe('e');
        expect(treemap.typeahead(from, 'É')?.key).toBe('l');
        TestBed.inject(Exhaustive).filterIgnoreAccents.set(true);
        expect(treemap.typeahead(from, 'e')?.key).toBe('l');
    });
});
