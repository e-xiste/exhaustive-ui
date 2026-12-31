import {
    activatePanel,
    bringToFront,
    closePanel,
    dockGroup,
    dropAt,
    DropContext,
    emptyLayout,
    fit,
    fitShares,
    geometryOf,
    Group,
    groupOf,
    groupsOf,
    isGroup,
    Layout,
    Limits,
    moveSeparator,
    nearestEdge,
    Node,
    openPanels,
    panelsOf,
    place,
    putBack,
    reachable,
    readLayout,
    separatorRange,
    settle,
    setBounds,
    Target,
    toRect
} from './docklayout.model';

/** A small generator, so that a failure can be played again. */
function randomFrom(seed: number) {
    let state = seed;
    const next = () => {
        state = (state + 0x6d2b79f5) | 0;
        let value = Math.imul(state ^ (state >>> 15), 1 | state);
        value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
        return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
    return { next, pick: <T>(items: readonly T[]): T => items[Math.floor(next() * items.length)] };
}

const AREA = { width: 1200, height: 800 };
const LIMITS: Limits = { gap: 6, of: () => ({ width: 0, height: 0 }) };

const group = (id: string, ...panels: string[]): Group => ({ id, panels, active: panels[0] });

/** What has to be true of every layout, whatever was done to it. */
function check(layout: Layout, declared: readonly string[]) {
    const open = openPanels(layout);
    expect(new Set(open).size).toBe(open.length);
    expect([...open, ...layout.closed].sort()).toEqual([...declared].sort());
    const groups = [...groupsOf(layout.root), ...layout.floating];
    expect(new Set(groups.map((item) => item.id)).size).toBe(groups.length);
    groups.forEach((item) => {
        expect(item.panels.length).toBeGreaterThan(0);
        expect(item.panels).toContain(item.active);
    });
    if (layout.maximized) {
        expect(groupsOf(layout.root).map((item) => item.id)).toContain(layout.maximized);
    }
    const visit = (node: Node) => {
        if (!isGroup(node)) {
            expect(node.children.length).toBeGreaterThan(1);
            expect(node.sizes.length).toBe(node.children.length);
            expect(node.sizes.reduce((sum, size) => sum + size, 0)).toBeCloseTo(1, 4);
            node.sizes.forEach((size) => expect(size).toBeGreaterThan(0));
            node.children.forEach((child) => {
                expect(isGroup(child) || child.direction !== node.direction).toBe(true);
                visit(child);
            });
        }
    };
    layout.root && visit(layout.root);

    const rects = geometryOf(layout.root).groups.map(({ box }) => toRect(box, AREA, 6));
    const tolerance = 0.5;
    rects.forEach((a, index) => {
        expect(a.x).toBeGreaterThanOrEqual(-tolerance);
        expect(a.y).toBeGreaterThanOrEqual(-tolerance);
        expect(a.x + a.width).toBeLessThanOrEqual(AREA.width + tolerance);
        expect(a.y + a.height).toBeLessThanOrEqual(AREA.height + tolerance);
        rects.slice(index + 1).forEach((b) => {
            const apart = a.x + a.width <= b.x + tolerance || b.x + b.width <= a.x + tolerance || a.y + a.height <= b.y + tolerance || b.y + b.height <= a.y + tolerance;
            // shares of nothing, in very deep layouts, have no room left once the gaps are taken
            expect(apart || a.width <= 0 || a.height <= 0 || b.width <= 0 || b.height <= 0).toBe(true);
        });
    });
}

describe('DockLayout model', () => {
    it('should keep every panel, once, through thousands of random operations', () => {
        for (let seed = 1; seed <= 30; seed++) {
            const { next, pick } = randomFrom(seed);
            const panels = Array.from({ length: 12 }, (_, index) => `p${index}`);
            let declared = panels.slice(0, 8);
            const seen = new Set(declared);
            let layout = settle(emptyLayout(), declared, new Set());
            for (let step = 0; step < 200; step++) {
                const panel = pick(declared);
                const groups = [...groupsOf(layout.root), ...layout.floating];
                const side = pick(['start', 'end', 'top', 'bottom'] as const);
                const target = (): Target =>
                    pick<Target>([
                        ...(groups.length
                            ? ([
                                  { kind: 'group', group: pick(groups).id, index: Math.floor(next() * 5) },
                                  { kind: 'group', group: pick(groups).id },
                                  { kind: 'split', group: pick(groups).id, side }
                              ] as Target[])
                            : []),
                        { kind: 'edge', side },
                        { kind: 'floating', bounds: { x: Math.floor(next() * 500), y: 10, width: 300, height: 200 } },
                        { kind: 'minimized', side: pick(['start', 'end', 'bottom']) }
                    ]);
                const isOpen = openPanels(layout).includes(panel);
                switch (Math.floor(next() * 11)) {
                    case 0:
                    case 1:
                    case 2:
                        layout = isOpen ? place(layout, [panel], target()) : layout;
                        break;
                    case 3: {
                        const whole = groups.length && pick(groups);
                        layout = whole ? place(layout, whole.panels, target(), whole.active) : layout;
                        break;
                    }
                    case 4:
                        layout = closePanel(layout, panel);
                        break;
                    case 5:
                        layout = isOpen ? layout : putBack(layout, panel);
                        break;
                    case 6:
                        layout = layout.floating.length ? dockGroup(layout, pick(layout.floating).id) : layout;
                        break;
                    case 7: {
                        const separators = geometryOf(layout.root).separators;
                        if (separators.length) {
                            const separator = pick(separators);
                            layout = { ...layout, root: moveSeparator(layout.root!, separator, 0.1 + next() * 0.8) };
                        }
                        break;
                    }
                    case 8:
                        layout = isOpen ? activatePanel(layout, panel) : layout;
                        break;
                    case 9:
                        layout = groupsOf(layout.root).length ? { ...layout, maximized: pick(groupsOf(layout.root)).id } : layout;
                        break;
                    default:
                        declared = panels.filter((id) => (declared.includes(id) ? next() > 0.1 : next() > 0.8));
                        declared.length || (declared = ['p0']);
                        layout = settle(layout, declared, seen);
                        declared.forEach((id) => seen.add(id));
                }
                check(layout, declared);
                // a saved layout reads back the same, and reading it twice changes nothing
                const read = readLayout(JSON.parse(JSON.stringify(layout)));
                expect(read).toEqual(layout);
                expect(settle(read, declared, new Set())).toEqual(layout);
            }
        }
    });

    describe('reading', () => {
        it('should read anything without throwing', () => {
            for (const value of [null, undefined, 3, 'text', [], {}, { root: 3 }, { root: { children: 'no' } }, { root: { panels: [null, 4, ''] } }, { floating: [null, {}], minimized: [3], places: [{}], closed: [{}], maximized: 4 }]) {
                expect(readLayout(value)).toEqual(emptyLayout());
            }
        });

        it('should drop duplicates and repair sizes', () => {
            const layout = readLayout({
                root: { direction: 'row', sizes: [1, -4, Number.NaN], children: [{ panels: ['a', 'a', 'b'] }, { panels: ['b', 'c'], active: 'b' }, { children: [] }, { panels: ['d'] }] },
                floating: [{ panels: ['a', 'e'], x: -40, y: 'x', width: Infinity, height: 100 }],
                minimized: [{ panel: 'e' }, { panel: 'f', side: 'nowhere' }],
                closed: ['a', 'z', 'z']
            });
            check(layout, ['a', 'b', 'c', 'd', 'e', 'f', 'z']);
            expect(groupsOf(layout.root).map((item) => item.panels)).toEqual([['a', 'b'], ['c'], ['d']]);
            expect(groupOf(layout, 'c')!.active).toBe('c');
            expect(layout.floating[0]).toEqual(expect.objectContaining({ panels: ['e'], x: 0, y: 0, width: 420, height: 100 }));
            expect(layout.minimized).toEqual([{ panel: 'f', side: 'start' }]);
        });

        it('should give missing sizes an equal share, and flatten nested splits', () => {
            const layout = readLayout({ root: { direction: 'row', children: [{ panels: ['a'] }, { direction: 'row', children: [{ panels: ['b'] }, { panels: ['c'] }] }] } });
            expect(layout.root).toEqual(expect.objectContaining({ direction: 'row', sizes: [0.5, 0.25, 0.25] }));
        });

        it('should stop at a depth no layout has', () => {
            let node: unknown = { panels: ['deep'] };
            for (let index = 0; index < 5000; index++) {
                node = { direction: index % 2 ? 'row' : 'column', children: [node] };
            }
            expect(readLayout({ root: node }).root).toBeNull();
        });
    });

    describe('places', () => {
        const layout = readLayout({
            root: {
                direction: 'row',
                sizes: [0.2, 0.5, 0.3],
                children: [group('left', 'files', 'changes'), { direction: 'column', sizes: [0.7, 0.3], children: [group('main', 'ts', 'html', 'css'), group('low', 'console')] }, group('right', 'preview')]
            }
        });

        it('should put a closed panel back between the same tabs', () => {
            expect(putBack(closePanel(layout, 'html'), 'html').root).toEqual({
                ...layout.root!,
                children: [expect.anything(), expect.objectContaining({ children: [{ id: 'main', panels: ['ts', 'html', 'css'], active: 'html' }, expect.anything()] }), expect.anything()]
            });
        });

        it('should bring a closed group back at its place and its size', () => {
            for (const id of ['console', 'preview']) {
                const back = putBack(closePanel(layout, id), id);
                expect(back.root).toEqual(layout.root);
                expect(back.closed).toEqual([]);
            }
        });

        it('should bring a group back whichever of its panels is opened first', () => {
            const closed = closePanel(closePanel(layout, 'files'), 'changes');
            const back = putBack(putBack(closed, 'files'), 'changes');
            expect(groupsOf(back.root)[0]).toEqual({ id: 'left', panels: ['files', 'changes'], active: 'changes' });
            expect((back.root as any).sizes).toEqual((layout.root as any).sizes);
        });

        it('should dock a floating window where it was', () => {
            const floating = place(layout, ['console'], { kind: 'floating', bounds: { x: 1, y: 2, width: 300, height: 200 } });
            expect(floating.floating).toHaveLength(1);
            expect(dockGroup(floating, floating.floating[0].id).root).toEqual(layout.root);
        });

        it('should bring a minimized panel back where it was', () => {
            const minimized = place(layout, ['console'], { kind: 'minimized', side: 'bottom' });
            expect(minimized.minimized).toEqual([{ panel: 'console', side: 'bottom' }]);
            expect(putBack(minimized, 'console').root).toEqual(layout.root);
        });

        it('should keep the place of a panel that is declared later', () => {
            const without = settle(layout, ['files', 'changes', 'ts', 'html', 'css', 'console'], new Set());
            expect(openPanels(without)).not.toContain('preview');
            expect(settle(readLayout(JSON.parse(JSON.stringify(without))), panelsOf(layout.root), new Set()).root).toEqual(layout.root);
        });

        it('should open a panel nobody mentions, and leave a closed one closed', () => {
            const next = settle(closePanel(layout, 'css'), [...panelsOf(layout.root), 'new'], new Set());
            expect(groupOf(next, 'new')!.id).toBe('main');
            expect(next.closed).toEqual(['css']);
        });
    });

    describe('changes that change nothing', () => {
        const layout = readLayout({ root: { direction: 'row', sizes: [0.5, 0.5], children: [group('a', '1', '2'), group('b', '3')] }, floating: [{ ...group('f', '4'), x: 0, y: 0, width: 200, height: 100 }] });

        it('should give the same object back', () => {
            expect(place(layout, ['3'], { kind: 'edge', side: 'end' })).toBe(layout);
            expect(place(layout, ['3'], { kind: 'group', group: 'b' })).toBe(layout);
            expect(place(layout, ['3'], { kind: 'group', group: 'missing' })).toBe(layout);
            expect(place(layout, ['3'], { kind: 'split', group: 'b', side: 'top' })).toBe(layout);
            expect(place(layout, ['1'], { kind: 'group', group: 'a', index: 0 })).toBe(layout);
            expect(activatePanel(layout, '1')).toBe(layout);
            expect(bringToFront(layout, 'f')).toBe(layout);
            expect(setBounds(layout, 'f', { x: 0, y: 0, width: 200, height: 100 })).toBe(layout);
            expect(closePanel(layout, 'missing')).toBe(layout);
            expect(settle(layout, ['1', '2', '3', '4'], new Set())).toBe(layout);
        });
    });

    describe('sizes', () => {
        const limits: Limits = { gap: 10, of: (item) => ({ width: item.id === 'wide' ? 400 : 100, height: 80 }) };
        const root = readLayout({ root: { direction: 'row', sizes: [0.6, 0.2, 0.2], children: [group('a', '1'), group('wide', '2'), group('c', '3')] } }).root!;

        it('should respect the smallest sizes when there is room', () => {
            const fitted = fit(root, { width: 1020, height: 500 }, limits)!;
            const rects = geometryOf(fitted).groups.map(({ box }) => toRect(box, { width: 1020, height: 500 }, 10));
            expect(rects[1].width).toBeCloseTo(400, 0);
            expect(rects[2].width).toBeGreaterThanOrEqual(99.5);
            expect(rects[2].x + rects[2].width).toBeCloseTo(1020, 1);
        });

        it('should leave the layout alone when it already fits', () => {
            expect(fit(root, { width: 3000, height: 500 }, limits)).toBe(root);
        });

        it('should share what is missing when nothing fits', () => {
            const result = fitShares([0.5, 0.5], [300, 100], 200);
            expect(result[0] + result[1]).toBeCloseTo(1, 6);
            result.forEach((share) => expect(share).toBeGreaterThan(0));
        });

        it('should move a separator between the two sides only', () => {
            const separator = geometryOf(root).separators[1];
            const moved = moveSeparator(root, separator, 0.75) as any;
            expect(moved.sizes[0]).toBeCloseTo(0.6, 4);
            expect(moved.sizes[1]).toBeCloseTo(0.3, 4);
            const range = separatorRange(root, separator, { width: 2020, height: 500 }, limits);
            expect(range.now).toBeCloseTo(0.5, 4);
            expect(range.min).toBeCloseTo(400 / 800, 2);
            expect(range.max).toBeCloseTo(700 / 800, 2);
        });
    });

    describe('windows and edges', () => {
        it('should keep a window within reach', () => {
            const area = { width: 800, height: 600 };
            const far = reachable({ x: 5000, y: 5000, width: 300, height: 200 }, area, 38);
            expect(far.x).toBeLessThan(800);
            expect(far.y).toBeLessThanOrEqual(600 - 38);
            const back = reachable({ x: -5000, y: -50, width: 300, height: 200 }, area, 38);
            expect(back.x + back.width).toBeGreaterThan(0);
            expect(back.y).toBe(0);
        });

        it('should find the nearest edge', () => {
            const at = (x: number) => nearestEdge({ x, y: 0, width: 100, height: 100 }, 1000);
            expect([at(0), at(450), at(900)]).toEqual(['start', 'bottom', 'end']);
        });
    });

    describe('drop', () => {
        const context: DropContext = {
            size: { width: 1000, height: 600 },
            groups: [
                {
                    id: 'a',
                    panels: ['1', '2'],
                    floating: false,
                    rect: { x: 0, y: 0, width: 497, height: 600 },
                    header: 38,
                    tabs: [
                        { start: 1, end: 81 },
                        { start: 81, end: 161 }
                    ]
                },
                { id: 'b', panels: ['3'], floating: false, rect: { x: 503, y: 0, width: 497, height: 600 }, header: 38, tabs: [{ start: 504, end: 584 }] },
                { id: 'f', panels: ['4'], floating: true, rect: { x: 600, y: 200, width: 200, height: 200 }, header: 38, tabs: [{ start: 601, end: 681 }] }
            ]
        };

        it('should find the group, its sides, its tabs and the outer edges', () => {
            const at = (x: number, y: number, moving = ['1']) => dropAt(context, moving, x, y)?.target;
            expect(at(620, 520)).toEqual(expect.objectContaining({ kind: 'split', group: 'b', side: 'bottom' }));
            expect(at(520, 300)).toEqual(expect.objectContaining({ kind: 'split', group: 'b', side: 'start' }));
            expect(at(700, 100, ['1'])).toEqual(expect.objectContaining({ group: 'b' }));
            expect(at(505, 20)).toEqual({ kind: 'group', group: 'b', index: 0 });
            expect(at(900, 20)).toEqual({ kind: 'group', group: 'b', index: 1 });
            expect(at(4, 300)).toEqual(expect.objectContaining({ kind: 'edge', side: 'start' }));
            expect(at(996, 300)).toEqual(expect.objectContaining({ kind: 'edge', side: 'end' }));
            expect(at(700, 300)).toEqual(expect.objectContaining({ kind: 'group', group: 'f' }));
            expect(at(-300, 300)).toBeUndefined();
        });

        it('should not offer a group its own place', () => {
            expect(dropAt(context, ['3'], 850, 300)).toBeNull();
            expect(dropAt(context, ['1'], 250, 300)?.target.kind).not.toBe('split');
        });
    });
});
