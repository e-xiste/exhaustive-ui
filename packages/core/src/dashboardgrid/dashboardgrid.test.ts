import { Component, provideZonelessChangeDetection, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Exhaustive } from '@exhaustive-ui/core/config';
import type { DashboardGridBreakpointChangeEvent, DashboardGridItem, DashboardGridLayoutChangeEvent } from '@exhaustive-ui/core/types/dashboardgrid';
import { DashboardGrid, DashboardGridItemTemplate } from './dashboardgrid';

const tiles = (): DashboardGridItem[] => [
    { id: 'sales', label: 'Sales', x: 0, y: 0, w: 4, h: 2 },
    { id: 'traffic', label: 'Traffic', x: 4, y: 0, w: 4, h: 2 },
    { id: 'orders', label: 'Orders', x: 0, y: 2, w: 4, h: 2 },
    { id: 'logo', label: 'Logo', x: 8, y: 0, w: 4, h: 1, static: true }
];

const frame = () => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve)));

const key = (el: Element, k: string, init: KeyboardEventInit = {}) => {
    const event = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init });
    el.dispatchEvent(event);
    return event;
};

const pointer = (target: EventTarget, type: string, x: number, y: number, init: PointerEventInit = {}) => {
    const event = new PointerEvent(type, { pointerId: 7, isPrimary: true, button: 0, clientX: x, clientY: y, bubbles: true, cancelable: true, ...init });
    target.dispatchEvent(event);
    return event;
};

@Component({
    standalone: true,
    imports: [DashboardGrid, DashboardGridItemTemplate],
    template: `
        <div style="width: 1200px">
            <p-dashboard-grid #grid [(layout)]="layout" [editable]="true" [gap]="0" [rowHeight]="50">
                <ng-template [pDashboardGridItem]="layout" let-tile let-position="position" let-editable="editable">
                    <span class="custom-tile">{{ tile.label }} {{ position.x }},{{ position.y }} {{ editable }}</span>
                </ng-template>
            </p-dashboard-grid>
        </div>
    `
})
class TemplateHost {
    layout = tiles();
    grid = viewChild.required<DashboardGrid>('grid');
}

@Component({
    standalone: true,
    imports: [DashboardGrid],
    template: `
        <div style="width: 1200px">
            <p-dashboard-grid [(layout)]="layout" [editable]="true" dragHandle=".handle" [gap]="0">
                <ng-template #item let-tile>
                    <div class="handle">{{ tile.label }}</div>
                    <button type="button" class="action">Act</button>
                    <p class="body">Body</p>
                </ng-template>
            </p-dashboard-grid>
        </div>
    `
})
class HandleHost {
    layout = tiles();
}

describe('DashboardGrid', () => {
    let fixture: ComponentFixture<DashboardGrid>;
    let component: DashboardGrid;
    let host: HTMLElement;
    let wrapper: HTMLElement;
    let changes: DashboardGridLayoutChangeEvent[];
    let events: string[];

    const render = async () => {
        fixture.detectChanges();
        await fixture.whenStable();
        await frame();
        fixture.detectChanges();
    };

    const tileEls = () => Array.from(host.querySelectorAll<HTMLElement>('.p-dashboardgrid-item'));
    const tile = (label: string) => tileEls().find((el) => el.getAttribute('aria-label') === label)!;
    const place = (label: string) => {
        const el = tile(label);
        return { column: el.style.gridColumn.replace(/\s+/g, ' '), row: el.style.gridRow.replace(/\s+/g, ' ') };
    };
    const live = () => host.querySelector('[aria-live]')!.textContent!.replace(/ /g, '').trim();
    const positionOf = (id: string) => {
        const item = component.layout().find((other) => other.id === id)!;
        return { x: item.x, y: item.y, w: item.w, h: item.h };
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [DashboardGrid, TemplateHost, HandleHost],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(DashboardGrid);
        component = fixture.componentInstance;
        host = fixture.nativeElement;
        wrapper = document.createElement('div');
        wrapper.style.width = '1200px';
        fixture.componentRef.setInput('layout', tiles());
        fixture.componentRef.setInput('gap', 0);
        fixture.componentRef.setInput('rowHeight', 50);
        changes = [];
        events = [];
        component.onLayoutChange.subscribe((event) => changes.push(event));
        component.onDragStart.subscribe(() => events.push('dragStart'));
        component.onDragEnd.subscribe(() => events.push('dragEnd'));
        component.onResizeStart.subscribe(() => events.push('resizeStart'));
        component.onResizeEnd.subscribe(() => events.push('resizeEnd'));
        wrapper.appendChild(host);
        document.body.appendChild(wrapper);
        await render();
    });

    afterEach(() => {
        wrapper.remove();
    });

    describe('Rendering', () => {
        it('should place the tiles on a CSS grid', () => {
            expect(host.classList).toContain('p-dashboardgrid');
            const grid = host.querySelector<HTMLElement>('.p-dashboardgrid-grid')!;
            expect(grid.style.display).toBe('grid');
            expect(grid.style.gridTemplateColumns).toBe('repeat(12, minmax(0px, 1fr))');
            expect(grid.style.gridAutoRows).toBe('50px');
            expect(grid.style.gap).toBe('0px');
            expect(grid.getAttribute('role')).toBe('list');
            expect(tileEls().length).toBe(4);
            expect(place('Sales')).toEqual({ column: '1 / span 4', row: '1 / span 2' });
            expect(place('Traffic')).toEqual({ column: '5 / span 4', row: '1 / span 2' });
            expect(place('Orders')).toEqual({ column: '1 / span 4', row: '3 / span 2' });
        });

        it('should render the tiles in reading order with their labels', () => {
            expect(tileEls().map((el) => el.textContent!.trim())).toEqual(['Sales', 'Traffic', 'Logo', 'Orders']);
            expect(tileEls().every((el) => el.getAttribute('role') === 'listitem')).toBe(true);
        });

        it('should measure the real size of the tiles', () => {
            const rect = tile('Sales').getBoundingClientRect();
            expect(Math.round(rect.width)).toBe(400);
            expect(Math.round(rect.height)).toBe(100);
        });

        it('should use itemLabel as a field or a function, and fall back to the id', async () => {
            fixture.componentRef.setInput('itemLabel', (item: DashboardGridItem) => `Tile ${item.id}`);
            await render();
            expect(tileEls()[0].getAttribute('aria-label')).toBe('Tile sales');
            fixture.componentRef.setInput('itemLabel', 'missing');
            await render();
            expect(tileEls()[0].textContent!.trim()).toBe('sales');
        });

        it('should accept a CSS length as gap and fall back to the token without it', async () => {
            const grid = host.querySelector<HTMLElement>('.p-dashboardgrid-grid')!;
            fixture.componentRef.setInput('gap', '1.5rem');
            await render();
            expect(grid.style.gap).toBe('1.5rem');
            fixture.componentRef.setInput('gap', undefined);
            await render();
            expect(grid.style.gap).toBe('');
        });

        it('should label the grid', async () => {
            expect(host.getAttribute('role')).toBeNull();
            fixture.componentRef.setInput('ariaLabel', 'Sales dashboard');
            await render();
            expect(host.getAttribute('role')).toBe('group');
            expect(host.getAttribute('aria-label')).toBe('Sales dashboard');
        });
    });

    describe('Layout rules', () => {
        it('should compact the tiles vertically by default', async () => {
            fixture.componentRef.setInput('layout', [
                { id: 'a', x: 0, y: 3, w: 2, h: 1 },
                { id: 'b', x: 0, y: 8, w: 2, h: 1 }
            ]);
            await render();
            expect(tileEls().map((el) => el.style.gridRow.replace(/\s+/g, ' '))).toEqual(['1 / span 1', '2 / span 1']);
        });

        it('should leave the gaps with compact none', async () => {
            fixture.componentRef.setInput('compact', 'none');
            fixture.componentRef.setInput('layout', [{ id: 'a', x: 0, y: 3, w: 2, h: 1 }]);
            await render();
            expect(tileEls()[0].style.gridRow.replace(/\s+/g, ' ')).toBe('4 / span 1');
        });

        it('should push overlapping tiles down', async () => {
            fixture.componentRef.setInput('compact', 'none');
            fixture.componentRef.setInput('layout', [
                { id: 'a', x: 0, y: 0, w: 4, h: 2 },
                { id: 'b', x: 2, y: 1, w: 4, h: 2 }
            ]);
            await render();
            expect(tileEls()[1].style.gridRow.replace(/\s+/g, ' ')).toBe('3 / span 2');
        });

        it('should keep sizes within the limits and the columns', async () => {
            fixture.componentRef.setInput('layout', [
                { id: 'a', x: 10, y: 0, w: 20, h: 1 },
                { id: 'b', x: 0, y: 1, w: 1, h: 9, minW: 3, maxH: 4 }
            ]);
            await render();
            expect(tileEls()[0].style.gridColumn.replace(/\s+/g, ' ')).toBe('1 / span 12');
            expect(tileEls()[1].style.gridColumn.replace(/\s+/g, ' ')).toBe('1 / span 3');
            expect(tileEls()[1].style.gridRow.replace(/\s+/g, ' ')).toBe('2 / span 4');
        });

        it('should keep static tiles in place and move the others around them', async () => {
            fixture.componentRef.setInput('layout', [
                { id: 'pin', x: 0, y: 0, w: 4, h: 2, static: true },
                { id: 'a', x: 0, y: 0, w: 4, h: 1 }
            ]);
            await render();
            expect(tileEls()[0].style.gridRow.replace(/\s+/g, ' ')).toBe('1 / span 2');
            expect(tileEls()[1].style.gridRow.replace(/\s+/g, ' ')).toBe('3 / span 1');
        });
    });

    describe('Edit mode', () => {
        it('should not make the tiles focusable outside edit mode', () => {
            expect(tileEls().every((el) => !el.hasAttribute('tabindex'))).toBe(true);
            expect(host.querySelector('.p-dashboardgrid-resize-handle')).toBeNull();
            expect(host.querySelector('[id$="_instructions"]')).toBeNull();
        });

        it('should make movable tiles focusable with instructions and resize handles', async () => {
            fixture.componentRef.setInput('editable', true);
            await render();
            expect(host.classList).toContain('p-dashboardgrid-editable');
            const sales = tile('Sales');
            expect(sales.getAttribute('tabindex')).toBe('0');
            const instructions = host.querySelector(`[id="${sales.getAttribute('aria-describedby')}"]`)!;
            expect(instructions.textContent).toContain('Press Space or Enter to pick up the tile');
            expect(sales.querySelectorAll('.p-dashboardgrid-resize-handle-se').length).toBe(1);
            expect(sales.querySelector('.p-dashboardgrid-resize-handle')!.getAttribute('aria-hidden')).toBe('true');
            expect(tile('Logo').hasAttribute('tabindex')).toBe(false);
            expect(tile('Logo').querySelector('.p-dashboardgrid-resize-handle')).toBeNull();
            expect(tile('Logo').classList).toContain('p-dashboardgrid-item-static');
        });

        it('should render the configured resize handles', async () => {
            fixture.componentRef.setInput('editable', true);
            fixture.componentRef.setInput('resizeHandles', ['e', 's', 'se', 'nw']);
            await render();
            expect(Array.from(tile('Sales').querySelectorAll('.p-dashboardgrid-resize-handle')).map((el) => el.getAttribute('data-p-handle'))).toEqual(['e', 's', 'se', 'nw']);
        });

        it('should respect draggable and resizable per tile', async () => {
            fixture.componentRef.setInput('editable', true);
            fixture.componentRef.setInput('layout', [
                { id: 'a', label: 'A', x: 0, y: 0, w: 2, h: 1, draggable: false },
                { id: 'b', label: 'B', x: 2, y: 0, w: 2, h: 1, resizable: false },
                { id: 'c', label: 'C', x: 4, y: 0, w: 2, h: 1, draggable: false, resizable: false }
            ]);
            await render();
            expect(tile('A').getAttribute('tabindex')).toBe('0');
            expect(tile('A').querySelector('.p-dashboardgrid-resize-handle')).not.toBeNull();
            expect(tile('B').querySelector('.p-dashboardgrid-resize-handle')).toBeNull();
            expect(tile('C').hasAttribute('tabindex')).toBe(false);
        });
    });

    describe('Keyboard', () => {
        beforeEach(async () => {
            fixture.componentRef.setInput('editable', true);
            await render();
        });

        it('should pick up, move and drop a tile, announcing each step', async () => {
            const sales = tile('Sales');
            sales.focus();
            key(sales, ' ');
            await render();
            expect(live()).toBe('Picked up Sales, column 1, row 1, 4 columns wide and 2 rows high');
            expect(sales.classList).toContain('p-dashboardgrid-item-grabbed');
            expect(events).toEqual(['dragStart']);

            key(sales, 'ArrowDown');
            await render();
            // Sales goes below Orders, which takes its place
            expect(live()).toBe('Moved Sales to column 1, row 3');
            expect(place('Sales')).toEqual({ column: '1 / span 4', row: '3 / span 2' });
            expect(place('Orders')).toEqual({ column: '1 / span 4', row: '1 / span 2' });
            expect(changes.length).toBe(0);

            key(sales, 'Enter');
            await render();
            expect(live()).toBe('Dropped Sales at column 1, row 3, 4 columns wide and 2 rows high');
            expect(positionOf('sales')).toEqual({ x: 0, y: 2, w: 4, h: 2 });
            expect(positionOf('orders')).toEqual({ x: 0, y: 0, w: 4, h: 2 });
            expect(changes.length).toBe(1);
            expect(changes[0].action).toBe('move');
            expect(changes[0].item.id).toBe('sales');
            expect(changes[0].breakpoint).toBeNull();
            expect(events).toEqual(['dragStart', 'dragEnd']);
            expect(document.activeElement).toBe(tile('Sales'));
        });

        it('should move sideways and push the tile in the way down', async () => {
            const sales = tile('Sales');
            sales.focus();
            key(sales, 'Enter');
            key(sales, 'ArrowRight');
            await render();
            expect(live()).toBe('Moved Sales to column 2, row 1');
            expect(place('Sales')).toEqual({ column: '2 / span 4', row: '1 / span 2' });
            expect(place('Traffic')).toEqual({ column: '5 / span 4', row: '3 / span 2' });
            key(sales, ' ');
            await render();
            expect(positionOf('sales')).toEqual({ x: 1, y: 0, w: 4, h: 2 });
            expect(positionOf('traffic').y).toBe(2);
        });

        it('should never move a tile over a static tile', async () => {
            const traffic = tile('Traffic');
            traffic.focus();
            key(traffic, 'Enter');
            for (let i = 0; i < 5; i++) key(traffic, 'ArrowRight');
            await render();
            // the static Logo covers columns 9 to 12 of row 1: Traffic stops at column 5
            expect(place('Traffic').column).toBe('5 / span 4');
            expect(live()).toBe('Traffic can not move further in that direction');
        });

        it('should resize with Shift and the arrow keys, within the limits', async () => {
            fixture.componentRef.setInput('layout', [{ id: 'a', label: 'Chart', x: 0, y: 0, w: 2, h: 2, maxW: 3, minH: 2 }]);
            await render();
            const chart = tile('Chart');
            chart.focus();
            key(chart, 'Enter');
            key(chart, 'ArrowRight', { shiftKey: true });
            await render();
            expect(live()).toBe('Resized Chart to 3 columns wide and 2 rows high');
            key(chart, 'ArrowRight', { shiftKey: true });
            await render();
            expect(live()).toBe('Chart can not be resized further');
            key(chart, 'ArrowUp', { shiftKey: true });
            await render();
            expect(live()).toBe('Chart can not be resized further');
            key(chart, 'ArrowDown', { shiftKey: true });
            await render();
            expect(place('Chart')).toEqual({ column: '1 / span 3', row: '1 / span 3' });
            key(chart, 'Enter');
            await render();
            expect(positionOf('a')).toEqual({ x: 0, y: 0, w: 3, h: 3 });
            expect(changes[0].action).toBe('resize');
        });

        it('should cancel with Escape and put the tile back', async () => {
            const sales = tile('Sales');
            sales.focus();
            key(sales, 'Enter');
            key(sales, 'ArrowDown');
            await render();
            key(sales, 'Escape');
            await render();
            expect(live()).toBe('Cancelled, Sales returned to column 1, row 1');
            expect(place('Sales')).toEqual({ column: '1 / span 4', row: '1 / span 2' });
            expect(changes.length).toBe(0);
            expect(events).toEqual(['dragStart', 'dragEnd']);
        });

        it('should cancel when the tile loses focus', async () => {
            const sales = tile('Sales');
            sales.focus();
            key(sales, 'Enter');
            key(sales, 'ArrowRight');
            await render();
            tile('Traffic').focus();
            await render();
            expect(live()).toContain('Cancelled');
            expect(place('Sales').column).toBe('1 / span 4');
        });

        it('should drop without a change and without emitting a layout change', async () => {
            const sales = tile('Sales');
            sales.focus();
            key(sales, 'Enter');
            key(sales, 'ArrowUp');
            await render();
            expect(live()).toBe('Sales can not move further in that direction');
            key(sales, 'Enter');
            await render();
            expect(changes.length).toBe(0);
            expect(component.layout()).toEqual(tiles());
        });

        it('should ignore keys coming from the content of a tile', async () => {
            fixture.destroy();
            const hostFixture = TestBed.createComponent(HandleHost);
            hostFixture.detectChanges();
            await hostFixture.whenStable();
            const button = hostFixture.nativeElement.querySelector('.action') as HTMLButtonElement;
            key(button, ' ');
            hostFixture.detectChanges();
            expect(hostFixture.nativeElement.querySelector('.p-dashboardgrid-item-grabbed')).toBeNull();
        });

        it('should reverse left and right in right-to-left layouts', async () => {
            host.setAttribute('dir', 'rtl');
            const sales = tile('Sales');
            sales.focus();
            key(sales, 'Enter');
            key(sales, 'ArrowLeft');
            await render();
            expect(live()).toBe('Moved Sales to column 2, row 1');
            key(sales, 'ArrowLeft', { shiftKey: true });
            await render();
            expect(live()).toBe('Resized Sales to 5 columns wide and 2 rows high');
        });

        it('should use the labels', async () => {
            fixture.componentRef.setInput('labels', { pickedUp: '{0} pris', moved: '{0} en colonne {1}, ligne {2}' });
            await render();
            const sales = tile('Sales');
            sales.focus();
            key(sales, 'Enter');
            await render();
            expect(live()).toBe('Sales pris');
            key(sales, 'ArrowRight');
            await render();
            expect(live()).toBe('Sales en colonne 2, ligne 1');
        });
    });

    describe('Translation', () => {
        beforeEach(async () => {
            fixture.componentRef.setInput('editable', true);
            await render();
        });

        it('should use the dashboardGrid section of the translation and follow its changes', async () => {
            const config = TestBed.inject(Exhaustive);

            config.setTranslation({ dashboardGrid: { instructions: 'Espace pour saisir la tuile', pickedUp: '{label} saisie', moved: '{label} en colonne {column}, ligne {row}' } });
            await render();
            const sales = tile('Sales');
            expect(host.querySelector('[id$="_instructions"]')!.textContent).toBe('Espace pour saisir la tuile');
            sales.focus();
            key(sales, 'Enter');
            await render();
            expect(live()).toBe('Sales saisie');

            config.setTranslation({ dashboardGrid: { moved: '{0} nach Spalte {1}, Zeile {2}' } });
            key(sales, 'ArrowRight');
            await render();
            expect(live()).toBe('Sales nach Spalte 2, Zeile 1');
        });

        it('should prefer the labels input to the translation', async () => {
            TestBed.inject(Exhaustive).setTranslation({ dashboardGrid: { pickedUp: '{label} saisie', cancelled: 'Annulé' } });
            fixture.componentRef.setInput('labels', { pickedUp: '{label} picked' });
            await render();
            const sales = tile('Sales');
            sales.focus();
            key(sales, 'Enter');
            await render();
            expect(live()).toBe('Sales picked');
            key(sales, 'Escape');
            await render();
            expect(live()).toBe('Annulé');
        });

        it('should choose the plural forms of the sizes for the numbers and the locale', async () => {
            const config = TestBed.inject(Exhaustive);

            fixture.componentRef.setInput('layout', [{ id: 'a', label: 'Note', x: 0, y: 0, w: 1, h: 1 }]);
            await render();
            const note = tile('Note');
            note.focus();
            key(note, 'Enter');
            await render();
            expect(live()).toBe('Picked up Note, column 1, row 1, 1 column wide and 1 row high');
            key(note, 'ArrowRight', { shiftKey: true });
            await render();
            expect(live()).toBe('Resized Note to 2 columns wide and 1 row high');

            config.locale.set('pl');
            config.setTranslation({ dashboardGrid: { resized: '{label}: {width, plural, one {# kolumna} few {# kolumny} many {# kolumn} other {# kolumny}}' } });
            key(note, 'ArrowRight', { shiftKey: true });
            await render();
            expect(live()).toBe('Note: 3 kolumny');
            key(note, 'ArrowRight', { shiftKey: true });
            key(note, 'ArrowRight', { shiftKey: true });
            await render();
            expect(live()).toBe('Note: 5 kolumn');
        });

        it('should translate every announcement', async () => {
            TestBed.inject(Exhaustive).setTranslation({
                dashboardGrid: { dropped: 'Posée {label} {column} {row} {width} {height}', blocked: '{label} bloquée', sizeLimit: '{label} au maximum', added: 'Ajout {label}', removed: 'Retrait {0}' }
            });
            await render();
            const traffic = tile('Traffic');
            traffic.focus();
            key(traffic, 'Enter');
            for (let i = 0; i < 5; i++) key(traffic, 'ArrowRight');
            await render();
            expect(live()).toBe('Traffic bloquée');
            key(traffic, 'Enter');
            await render();
            expect(live()).toBe('Posée Traffic 5 1 4 2');

            component.addItem({ id: 'new', label: 'Revenue', w: 4, h: 2 });
            await render();
            expect(live()).toBe('Ajout Revenue');
            component.removeItem('new');
            await render();
            expect(live()).toBe('Retrait Revenue');

            fixture.componentRef.setInput('layout', [{ id: 'a', label: 'Chart', x: 0, y: 0, w: 2, h: 2, maxW: 2 }]);
            await render();
            const chart = tile('Chart');
            chart.focus();
            key(chart, 'Enter');
            key(chart, 'ArrowRight', { shiftKey: true });
            await render();
            expect(live()).toBe('Chart au maximum');
        });
    });

    describe('Pointer', () => {
        beforeEach(async () => {
            fixture.componentRef.setInput('editable', true);
            await render();
        });

        const start = (el: HTMLElement) => {
            const rect = el.getBoundingClientRect();
            return { x: rect.left + 20, y: rect.top + 20 };
        };

        it('should drag a tile with a placeholder and push the tiles in the way', async () => {
            const sales = tile('Sales');
            const from = start(sales);
            pointer(sales, 'pointerdown', from.x, from.y);
            pointer(document, 'pointermove', from.x + 2, from.y);
            await render();
            expect(events).toEqual([]);
            pointer(document, 'pointermove', from.x + 410, from.y + 10);
            await render();
            expect(events).toEqual(['dragStart']);
            expect(host.classList).toContain('p-dashboardgrid-dragging');
            expect(sales.style.transform).toBe('translate3d(410px, 10px, 0px)');
            // the dragged tile stays at its origin, the placeholder shows where it lands
            expect(place('Sales').column).toBe('1 / span 4');
            const placeholder = host.querySelector<HTMLElement>('.p-dashboardgrid-placeholder')!;
            expect(placeholder.style.gridColumn.replace(/\s+/g, ' ')).toBe('5 / span 4');
            expect(placeholder.getAttribute('aria-hidden')).toBe('true');
            expect(place('Traffic').row).toBe('3 / span 2');
            pointer(document, 'pointerup', from.x + 410, from.y + 10);
            await render();
            expect(host.querySelector('.p-dashboardgrid-placeholder')).toBeNull();
            expect(sales.style.transform).toBe('');
            expect(positionOf('sales')).toEqual({ x: 4, y: 0, w: 4, h: 2 });
            expect(positionOf('traffic')).toEqual({ x: 4, y: 2, w: 4, h: 2 });
            expect(changes.length).toBe(1);
            expect(events).toEqual(['dragStart', 'dragEnd']);
        });

        it('should swap with the tile below when dragged onto it', async () => {
            const sales = tile('Sales');
            const from = start(sales);
            pointer(sales, 'pointerdown', from.x, from.y);
            pointer(document, 'pointermove', from.x, from.y + 100);
            pointer(document, 'pointerup', from.x, from.y + 100);
            await render();
            expect(positionOf('sales')).toEqual({ x: 0, y: 2, w: 4, h: 2 });
            expect(positionOf('orders')).toEqual({ x: 0, y: 0, w: 4, h: 2 });
        });

        it('should not drop onto a static tile', async () => {
            const traffic = tile('Traffic');
            const from = start(traffic);
            pointer(traffic, 'pointerdown', from.x, from.y);
            pointer(document, 'pointermove', from.x + 400, from.y);
            pointer(document, 'pointerup', from.x + 400, from.y);
            await render();
            expect(positionOf('traffic')).toEqual({ x: 4, y: 0, w: 4, h: 2 });
            expect(changes.length).toBe(0);
        });

        it('should cancel a drag with Escape', async () => {
            const sales = tile('Sales');
            const from = start(sales);
            pointer(sales, 'pointerdown', from.x, from.y);
            pointer(document, 'pointermove', from.x + 410, from.y);
            await render();
            key(document.body, 'Escape');
            await render();
            pointer(document, 'pointerup', from.x + 410, from.y);
            await render();
            expect(changes.length).toBe(0);
            expect(component.layout()).toEqual(tiles());
            expect(events).toEqual(['dragStart', 'dragEnd']);
        });

        it('should not drag outside edit mode, nor static tiles, nor with another button', async () => {
            const logo = tile('Logo');
            let from = start(logo);
            pointer(logo, 'pointerdown', from.x, from.y);
            pointer(document, 'pointermove', from.x, from.y + 200);
            pointer(document, 'pointerup', from.x, from.y + 200);
            const sales = tile('Sales');
            from = start(sales);
            pointer(sales, 'pointerdown', from.x, from.y, { button: 2 });
            pointer(document, 'pointermove', from.x + 400, from.y);
            pointer(document, 'pointerup', from.x + 400, from.y);
            fixture.componentRef.setInput('editable', false);
            await render();
            pointer(sales, 'pointerdown', from.x, from.y);
            pointer(document, 'pointermove', from.x + 400, from.y);
            pointer(document, 'pointerup', from.x + 400, from.y);
            await render();
            expect(changes.length).toBe(0);
            expect(events).toEqual([]);
        });

        it('should resize a tile with a handle', async () => {
            const sales = tile('Sales');
            const handle = sales.querySelector<HTMLElement>('.p-dashboardgrid-resize-handle-se')!;
            const rect = handle.getBoundingClientRect();
            pointer(handle, 'pointerdown', rect.left, rect.top);
            await render();
            expect(events).toEqual(['resizeStart']);
            pointer(document, 'pointermove', rect.left + 200, rect.top + 50);
            await render();
            expect(sales.classList).toContain('p-dashboardgrid-item-resizing');
            expect(place('Sales')).toEqual({ column: '1 / span 6', row: '1 / span 3' });
            // Traffic is pushed below the larger Sales
            expect(place('Traffic').row).toBe('4 / span 2');
            pointer(document, 'pointerup', rect.left + 200, rect.top + 50);
            await render();
            expect(positionOf('sales')).toEqual({ x: 0, y: 0, w: 6, h: 3 });
            expect(changes[0].action).toBe('resize');
            expect(events).toEqual(['resizeStart', 'resizeEnd']);
        });

        it('should resize from the start side and keep the end side in place', async () => {
            fixture.componentRef.setInput('resizeHandles', ['w', 'n']);
            fixture.componentRef.setInput('layout', [{ id: 'a', label: 'A', x: 4, y: 2, w: 2, h: 2, minW: 1, maxW: 4 }]);
            fixture.componentRef.setInput('compact', 'none');
            await render();
            const handle = tile('A').querySelector<HTMLElement>('[data-p-handle="w"]')!;
            const rect = handle.getBoundingClientRect();
            pointer(handle, 'pointerdown', rect.left, rect.top);
            pointer(document, 'pointermove', rect.left - 500, rect.top);
            pointer(document, 'pointerup', rect.left - 500, rect.top);
            await render();
            expect(positionOf('a')).toEqual({ x: 2, y: 2, w: 4, h: 2 });
        });

        it('should only drag from the drag handle and never from buttons', async () => {
            fixture.destroy();
            const hostFixture = TestBed.createComponent(HandleHost);
            const el: HTMLElement = hostFixture.nativeElement;
            document.body.appendChild(el);
            hostFixture.detectChanges();
            await hostFixture.whenStable();
            await frame();
            hostFixture.detectChanges();
            const first = el.querySelector<HTMLElement>('.p-dashboardgrid-item')!;
            expect(first.querySelector('.handle')!.hasAttribute('data-p-drag-handle')).toBe(true);
            const drag = (target: HTMLElement) => {
                const rect = target.getBoundingClientRect();
                pointer(target, 'pointerdown', rect.left + 2, rect.top + 2);
                pointer(document, 'pointermove', rect.left + 402, rect.top + 2);
                pointer(document, 'pointerup', rect.left + 402, rect.top + 2);
            };
            drag(first.querySelector<HTMLElement>('.body')!);
            drag(first.querySelector<HTMLElement>('.action')!);
            await hostFixture.whenStable();
            expect(hostFixture.componentInstance.layout).toEqual(tiles());
            drag(first.querySelector<HTMLElement>('.handle')!);
            await hostFixture.whenStable();
            expect(hostFixture.componentInstance.layout.find((item) => item.id === 'sales')!.x).toBe(4);
            el.remove();
        });

        it('should invert the horizontal drag in right-to-left layouts', async () => {
            host.setAttribute('dir', 'rtl');
            await render();
            const sales = tile('Sales');
            const from = start(sales);
            pointer(sales, 'pointerdown', from.x, from.y);
            pointer(document, 'pointermove', from.x - 410, from.y);
            pointer(document, 'pointerup', from.x - 410, from.y);
            await render();
            expect(positionOf('sales').x).toBe(4);
        });
    });

    describe('Responsive', () => {
        it('should stack the tiles in a single column on a narrow grid', async () => {
            const breakpoints: DashboardGridBreakpointChangeEvent[] = [];
            component.onBreakpointChange.subscribe((event) => breakpoints.push(event));
            fixture.componentRef.setInput('editable', true);
            wrapper.style.width = '400px';
            await render();
            await render();
            expect(host.classList).toContain('p-dashboardgrid-stacked');
            expect(host.classList).not.toContain('p-dashboardgrid-editable');
            expect(host.querySelector<HTMLElement>('.p-dashboardgrid-grid')!.style.gridTemplateColumns).toBe('repeat(1, minmax(0px, 1fr))');
            expect(tileEls().map((el) => el.getAttribute('aria-label'))).toEqual(['Sales', 'Traffic', 'Logo', 'Orders']);
            expect(place('Traffic')).toEqual({ column: '1 / span 1', row: '3 / span 2' });
            expect(place('Orders').row).toBe('6 / span 2');
            expect(tileEls().every((el) => !el.hasAttribute('tabindex'))).toBe(true);
            expect(breakpoints.at(-1)).toEqual({ breakpoint: null, columns: 1, stacked: true });
        });

        it('should scale the layout to the columns of a breakpoint', async () => {
            fixture.componentRef.setInput('breakpoints', [
                { name: 'md', maxWidth: 1000, columns: 6 },
                { name: 'lg', maxWidth: 1400, columns: 12 }
            ]);
            wrapper.style.width = '900px';
            await render();
            await render();
            expect(host.querySelector<HTMLElement>('.p-dashboardgrid-grid')!.style.gridTemplateColumns).toBe('repeat(6, minmax(0px, 1fr))');
            expect(place('Sales').column).toBe('1 / span 2');
            expect(place('Traffic').column).toBe('3 / span 2');
            expect(place('Logo').column).toBe('5 / span 2');
        });

        it('should use the layout of a breakpoint and save the edits made there', async () => {
            fixture.componentRef.setInput('editable', true);
            fixture.componentRef.setInput('breakpoints', [{ name: 'md', maxWidth: 1000, columns: 6 }]);
            fixture.componentRef.setInput('layouts', {
                md: [
                    { id: 'sales', x: 0, y: 0, w: 6, h: 2 },
                    { id: 'traffic', x: 0, y: 2, w: 3, h: 2 },
                    { id: 'logo', x: 3, y: 2, w: 3, h: 1 }
                ]
            });
            wrapper.style.width = '900px';
            await render();
            await render();
            expect(place('Sales').column).toBe('1 / span 6');
            expect(place('Traffic').row).toBe('3 / span 2');
            // Orders has no position at md: it goes to the first free space
            expect(place('Orders')).toEqual({ column: '1 / span 4', row: '5 / span 2' });
            const traffic = tile('Traffic');
            traffic.focus();
            key(traffic, 'Enter');
            key(traffic, 'ArrowUp');
            key(traffic, 'Enter');
            await render();
            expect(component.layouts()['md'].find((position) => position.id === 'traffic')).toEqual({ id: 'traffic', x: 0, y: 0, w: 3, h: 2 });
            expect(positionOf('traffic')).toEqual({ x: 4, y: 0, w: 4, h: 2 });
            expect(changes[0].breakpoint).toBe('md');
            expect(changes[0].columns).toBe(6);
        });
    });

    describe('Methods', () => {
        it('should find free space', () => {
            expect(component.findFreeSpace(4, 1)).toEqual({ x: 8, y: 1 });
            expect(component.findFreeSpace(12, 1)).toEqual({ x: 0, y: 4 });
        });

        it('should add a tile in free space and announce it', async () => {
            const added = component.addItem({ id: 'new', label: 'Revenue', w: 4, h: 2 });
            await render();
            // under the static Logo, the first place where 4 x 2 fits
            expect(added).toEqual({ id: 'new', label: 'Revenue', x: 8, y: 1, w: 4, h: 2 });
            expect(tileEls().length).toBe(5);
            expect(place('Revenue')).toEqual({ column: '9 / span 4', row: '2 / span 2' });
            expect(live()).toBe('Added Revenue at column 9, row 2');
            expect(changes[0].action).toBe('add');
            expect(component.addItem({ id: 'new', w: 1, h: 1 })).toBeNull();
        });

        it('should keep a given free position, and place a taken one elsewhere', async () => {
            expect(component.addItem({ id: 'free', x: 8, y: 1, w: 4, h: 1 })).toMatchObject({ x: 8, y: 1 });
            expect(component.addItem({ id: 'taken', x: 0, y: 0, w: 2, h: 1 })).toMatchObject({ x: 4, y: 2 });
        });

        it('should add the tile to the breakpoint layouts', () => {
            fixture.componentRef.setInput('breakpoints', [{ name: 'sm', maxWidth: 700, columns: 2 }]);
            fixture.componentRef.setInput('layouts', { sm: [{ id: 'sales', x: 0, y: 0, w: 2, h: 2 }] });
            component.addItem({ id: 'new', w: 4, h: 1 });
            expect(component.layouts()['sm']).toEqual([
                { id: 'sales', x: 0, y: 0, w: 2, h: 2 },
                { id: 'new', x: 0, y: 2, w: 2, h: 1 }
            ]);
        });

        it('should remove a tile and compact the others', async () => {
            fixture.componentRef.setInput('layouts', { sm: [{ id: 'sales', x: 0, y: 0, w: 2, h: 2 }] });
            expect(component.removeItem('sales')).toBe(true);
            await render();
            expect(tileEls().length).toBe(3);
            expect(place('Orders').row).toBe('1 / span 2');
            expect(live()).toBe('Removed Sales');
            expect(changes[0].action).toBe('remove');
            expect(component.layouts()['sm']).toEqual([]);
            expect(component.removeItem('missing')).toBe(false);
        });
    });

    describe('Templates', () => {
        it('should render the typed item template with its context', async () => {
            fixture.destroy();
            const hostFixture = TestBed.createComponent(TemplateHost);
            document.body.appendChild(hostFixture.nativeElement);
            hostFixture.detectChanges();
            await hostFixture.whenStable();
            await frame();
            hostFixture.detectChanges();
            const texts = Array.from(hostFixture.nativeElement.querySelectorAll('.custom-tile')).map((el: any) => el.textContent.trim());
            expect(texts).toEqual(['Sales 0,0 true', 'Traffic 4,0 true', 'Logo 8,0 true', 'Orders 0,2 true']);
            // two-way binding of the layout
            const grid = hostFixture.componentInstance.grid();
            grid.removeItem('sales');
            hostFixture.detectChanges();
            expect(hostFixture.componentInstance.layout.length).toBe(3);
            hostFixture.nativeElement.remove();
        });
    });

    describe('Pass Through and unstyled', () => {
        it('should pass attributes through pt', async () => {
            fixture.componentRef.setInput('editable', true);
            fixture.componentRef.setInput('pt', {
                root: { 'data-test': 'root' },
                grid: { class: 'pt-grid' },
                item: { class: 'pt-item' },
                itemContent: { 'data-test': 'content' },
                resizeHandle: { class: 'pt-handle' }
            });
            await render();
            expect(host.getAttribute('data-test')).toBe('root');
            expect(host.querySelector('.p-dashboardgrid-grid')!.classList).toContain('pt-grid');
            expect(tileEls()[0].classList).toContain('pt-item');
            expect(tileEls()[0].querySelector('.p-dashboardgrid-item-content')!.getAttribute('data-test')).toBe('content');
            expect(tileEls()[0].querySelector('.p-dashboardgrid-resize-handle')!.classList).toContain('pt-handle');
        });

        it('should keep the layout without classes when unstyled', async () => {
            fixture.componentRef.setInput('unstyled', true);
            await render();
            expect(host.classList).not.toContain('p-dashboardgrid');
            expect(host.querySelector('.p-dashboardgrid-item')).toBeNull();
            const items = host.querySelectorAll<HTMLElement>('[role="listitem"]');
            expect(items.length).toBe(4);
            expect(items[1].style.gridColumn.replace(/\s+/g, ' ')).toBe('5 / span 4');
        });
    });
});
