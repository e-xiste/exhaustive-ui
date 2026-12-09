import { Component, provideZonelessChangeDetection, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Exhaustive, provideExhaustive } from '@exhaustive-ui/core/config';
import type { DiagramConnectEvent, DiagramConnection, DiagramEdge, DiagramEdgesChangeEvent, DiagramNode, DiagramNodesChangeEvent, DiagramSelectionChangeEvent, DiagramViewport } from '@exhaustive-ui/core/types/diagram';
import { Diagram, DiagramHandle, DiagramNodeTemplate } from './diagram';
import { getDiagramEdgePath, layoutDiagram } from './diagram-layout';

const graph = (): DiagramNode[] => [
    { id: 'a', position: { x: 0, y: 0 }, data: { label: 'Order received' }, width: 100, height: 40 },
    { id: 'b', position: { x: 300, y: 0 }, data: { label: 'Check stock' }, width: 100, height: 40 },
    { id: 'c', position: { x: 300, y: 200 }, data: { label: 'Ship' }, width: 100, height: 40 }
];

const links = (): DiagramEdge[] => [{ id: 'ab', source: 'a', target: 'b', label: 'New' }];

const frame = () => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve)));

const key = (el: Element, k: string, init: KeyboardEventInit = {}) => {
    const event = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init });
    el.dispatchEvent(event);
    return event;
};

const pointer = (target: EventTarget, type: string, x: number, y: number, init: PointerEventInit = {}) => {
    const event = new PointerEvent(type, { pointerId: 7, isPrimary: true, button: 0, pointerType: 'mouse', clientX: x, clientY: y, bubbles: true, cancelable: true, ...init });
    target.dispatchEvent(event);
    return event;
};

const center = (el: Element) => {
    const rect = el.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
};

@Component({
    standalone: true,
    imports: [Diagram, DiagramNodeTemplate, DiagramHandle],
    template: `
        <p-diagram #diagram [(nodes)]="nodes" [(edges)]="edges" [isValidConnection]="valid()" [autoConnect]="autoConnect()" style="display: block; width: 800px; max-width: none; height: 500px">
            <ng-template pDiagramNode="task" let-node let-selected="selected" let-label="label">
                <div class="task" [attr.data-selected]="selected" style="position: relative; width: 120px; height: 40px">
                    <span pDiagramHandle type="target" position="left" style="position: absolute; left: -6px; top: 14px; width: 12px; height: 12px; transform: none"></span>
                    <span class="task-label">{{ label }}</span>
                    <button type="button" class="task-action">Act</button>
                    <span pDiagramHandle type="source" position="right" handleId="yes" style="position: absolute; left: 114px; top: 4px; width: 12px; height: 12px; transform: none"></span>
                    <span pDiagramHandle="source" position="bottom" handleId="no" style="position: absolute; left: 54px; top: 34px; width: 12px; height: 12px; transform: none"></span>
                </div>
            </ng-template>
            <ng-template pDiagramNode let-node>
                <div class="plain">{{ node.id }}</div>
            </ng-template>
        </p-diagram>
    `
})
class TemplateHost {
    nodes = signal<DiagramNode[]>([
        { id: 't1', type: 'task', position: { x: 0, y: 0 }, data: { label: 'Task one' } },
        { id: 't2', type: 'task', position: { x: 300, y: 0 }, data: { label: 'Task two' } },
        { id: 't3', type: 'task', position: { x: 300, y: 200 }, data: { label: 'Task three' } },
        { id: 'p', position: { x: 0, y: 300 }, data: { label: 'Plain' } }
    ]);
    edges = signal<DiagramEdge[]>([]);
    autoConnect = signal(true);
    valid = signal<((connection: DiagramConnection) => boolean) | undefined>(undefined);
    diagram = viewChild.required<Diagram>('diagram');
}

describe('Diagram', () => {
    let fixture: ComponentFixture<Diagram>;
    let component: Diagram;
    let host: HTMLElement;
    let nodeChanges: DiagramNodesChangeEvent[];
    let edgeChanges: DiagramEdgesChangeEvent[];
    let selections: DiagramSelectionChangeEvent[];
    let viewports: DiagramViewport[];

    const render = async (target: ComponentFixture<unknown> = fixture) => {
        target.detectChanges();
        await target.whenStable();
        await frame();
        target.detectChanges();
        await target.whenStable();
    };

    const viewportEl = () => host.querySelector<HTMLElement>('.p-diagram-viewport')!;
    const nodeEls = () => Array.from(host.querySelectorAll<HTMLElement>('[data-p-node-id]'));
    const nodeEl = (id: string) => host.querySelector<HTMLElement>(`[data-p-node-id="${id}"]`)!;
    const edgeEl = (id: string) => host.querySelector<SVGGElement>(`g[data-p-edge-id="${id}"]`)!;
    const pathOf = (id: string) => edgeEl(id).querySelector('.p-diagram-edge-path')!.getAttribute('d')!;
    const live = () => host.querySelector('[aria-live]')!.textContent!.trim();
    const nodeById = (id: string) => component.nodes().find((node) => node.id === id)!;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [Diagram, TemplateHost],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(Diagram);
        component = fixture.componentInstance;
        host = fixture.nativeElement;
        host.style.display = 'block';
        host.style.width = '800px';
        host.style.height = '500px';
        host.style.maxWidth = 'none';
        fixture.componentRef.setInput('nodes', graph());
        fixture.componentRef.setInput('edges', links());
        nodeChanges = [];
        edgeChanges = [];
        selections = [];
        viewports = [];
        component.onNodesChange.subscribe((event) => nodeChanges.push(event));
        component.onEdgesChange.subscribe((event) => edgeChanges.push(event));
        component.onSelectionChange.subscribe((event) => selections.push(event));
        component.onViewportChange.subscribe((event) => viewports.push(event));
        document.body.appendChild(host);
        await render();
    });

    afterEach(() => {
        host.remove();
    });

    describe('Rendering', () => {
        it('should render a labelled group with a viewport and a transformed layer', () => {
            expect(host.classList).toContain('p-diagram');
            expect(host.getAttribute('role')).toBe('group');
            expect(host.getAttribute('aria-label')).toBe('Diagram');
            expect(viewportEl().getAttribute('tabindex')).toBe('-1');
            const layer = host.querySelector<HTMLElement>('.p-diagram-transform')!;
            expect(layer.style.transform).toBe('translate(0px, 0px) scale(1)');
            expect(layer.style.transformOrigin).toBe('0px 0px');
        });

        it('should use ariaLabel and ariaLabelledBy', async () => {
            fixture.componentRef.setInput('ariaLabel', 'Order workflow');
            await render();
            expect(host.getAttribute('aria-label')).toBe('Order workflow');
            fixture.componentRef.setInput('ariaLabelledBy', 'title');
            await render();
            expect(host.getAttribute('aria-labelledby')).toBe('title');
            expect(host.hasAttribute('aria-label')).toBe(false);
        });

        it('should place the nodes with a CSS transform, in the order of the nodes', () => {
            expect(nodeEls().map((el) => el.dataset['pNodeId'])).toEqual(['a', 'b', 'c']);
            expect(nodeEl('b').style.transform).toBe('translate(300px, 0px)');
            expect(nodeEl('c').style.transform).toBe('translate(300px, 200px)');
            expect(nodeEl('a').style.width).toBe('100px');
            expect(nodeEl('a').style.height).toBe('40px');
        });

        it('should render the default node with its label and two handles', () => {
            const a = nodeEl('a');
            expect(a.classList).toContain('p-diagram-node-default');
            expect(a.textContent!.trim()).toBe('Order received');
            expect(a.querySelector('[data-p-diagram-handle="target"]')!.getAttribute('data-p-position')).toBe('left');
            expect(a.querySelector('[data-p-diagram-handle="source"]')!.getAttribute('data-p-position')).toBe('right');
        });

        it('should put the handles of the default node on top and bottom in the vertical direction', async () => {
            fixture.componentRef.setInput('direction', 'vertical');
            await render();
            expect(nodeEl('a').querySelector('[data-p-diagram-handle="target"]')!.getAttribute('data-p-position')).toBe('top');
            expect(nodeEl('a').querySelector('[data-p-diagram-handle="source"]')!.getAttribute('data-p-position')).toBe('bottom');
        });

        it('should name the nodes with nodeLabel, falling back to the id', async () => {
            fixture.componentRef.setInput('nodes', [...graph(), { id: 'nameless', position: { x: 0, y: 100 } }]);
            await render();
            expect(nodeEl('nameless').getAttribute('aria-label')).toBe('nameless');
            fixture.componentRef.setInput('nodeLabel', (node: DiagramNode) => `Step ${node.id}`);
            await render();
            expect(nodeEl('a').getAttribute('aria-label')).toBe('Step a');
        });

        it('should render the edges as paths with a marker, and their labels', () => {
            const path = edgeEl('ab').querySelector('.p-diagram-edge-path')!;
            expect(path.getAttribute('d')).toMatch(/^M[\d.,-]+ C/);
            expect(path.getAttribute('marker-end')).toMatch(/^url\(#pn_id_\w+_arrowclosed\)$/);
            const label = host.querySelector('.p-diagram-edge-label')!;
            expect(label.textContent!.trim()).toBe('New');
            expect(label.closest('[aria-hidden="true"]')).not.toBeNull();
        });

        it('should draw straight and step edges, and no marker with none', async () => {
            fixture.componentRef.setInput('edges', [
                { id: 'ab', source: 'a', target: 'b', type: 'straight' },
                { id: 'ac', source: 'a', target: 'c', type: 'step', markerEnd: 'none' }
            ]);
            await render();
            expect(pathOf('ab')).toMatch(/^M[\d.,-]+ L[\d.,-]+$/);
            expect(pathOf('ac')).not.toContain('C');
            expect(pathOf('ac').split('L').length).toBeGreaterThan(2);
            expect(edgeEl('ac').querySelector('.p-diagram-edge-path')!.hasAttribute('marker-end')).toBe(false);
        });

        it('should use defaultEdgeType and defaultMarkerEnd', async () => {
            fixture.componentRef.setInput('defaultEdgeType', 'straight');
            fixture.componentRef.setInput('defaultMarkerEnd', 'arrow');
            await render();
            expect(pathOf('ab')).toContain(' L');
            expect(edgeEl('ab').querySelector('.p-diagram-edge-path')!.getAttribute('marker-end')).toContain('_arrow)');
        });

        it('should skip the edges whose nodes are missing', async () => {
            fixture.componentRef.setInput('edges', [...links(), { id: 'ax', source: 'a', target: 'missing' }]);
            await render();
            expect(host.querySelectorAll('g[data-p-edge-id]').length).toBe(1);
        });

        it('should mark animated edges', async () => {
            fixture.componentRef.setInput('edges', [{ id: 'ab', source: 'a', target: 'b', animated: true }]);
            await render();
            expect(edgeEl('ab').classList).toContain('p-diagram-edge-animated');
        });

        it('should start the edges at the measured handles', () => {
            // a is 100 wide: the source handle is on its right side, b's target handle on its left side
            const [start, end] = pathOf('ab')
                .match(/M([\d.-]+),([\d.-]+).* ([\d.-]+),([\d.-]+)$/)!
                .slice(1)
                .reduce<number[][]>((acc, value, index) => (index % 2 ? (acc[acc.length - 1].push(Number(value)), acc) : [...acc, [Number(value)]]), []);
            expect(start[0]).toBeGreaterThanOrEqual(100);
            expect(start[0]).toBeLessThan(115);
            expect(start[1]).toBeCloseTo(20, 0);
            expect(end[0]).toBeLessThanOrEqual(300);
            expect(end[0]).toBeGreaterThan(285);
            expect(end[1]).toBeCloseTo(20, 0);
        });

        it('should follow the viewport input', async () => {
            fixture.componentRef.setInput('viewport', { x: 40, y: 20, zoom: 1.5 });
            await render();
            expect(host.querySelector<HTMLElement>('.p-diagram-transform')!.style.transform).toBe('translate(40px, 20px) scale(1.5)');
        });

        it('should draw a background of dots, lines or nothing', async () => {
            expect(host.querySelector('.p-diagram-background circle')).not.toBeNull();
            fixture.componentRef.setInput('background', 'lines');
            await render();
            expect(host.querySelector('.p-diagram-background circle')).toBeNull();
            expect(host.querySelector('.p-diagram-background pattern path')).not.toBeNull();
            fixture.componentRef.setInput('background', 'none');
            await render();
            expect(host.querySelector('.p-diagram-background')).toBeNull();
        });

        it('should scale the background pattern with the zoom', async () => {
            fixture.componentRef.setInput('viewport', { x: 0, y: 0, zoom: 2 });
            await render();
            expect(host.querySelector('.p-diagram-background pattern')!.getAttribute('width')).toBe('40');
        });

        it('should show the controls, and the minimap when asked', async () => {
            const buttons = Array.from(host.querySelectorAll<HTMLButtonElement>('.p-diagram-control-button'));
            expect(buttons.map((button) => button.getAttribute('aria-label'))).toEqual(['Zoom in', 'Zoom out', 'Fit view', 'Show the list of nodes']);
            expect(host.querySelector('.p-diagram-minimap')).toBeNull();
            fixture.componentRef.setInput('showMinimap', true);
            fixture.componentRef.setInput('showControls', false);
            await render();
            expect(host.querySelector('.p-diagram-controls')).toBeNull();
            const minimap = host.querySelector('.p-diagram-minimap')!;
            expect(minimap.getAttribute('aria-hidden')).toBe('true');
            expect(minimap.querySelectorAll('.p-diagram-minimap-node').length).toBe(3);
        });

        it('should keep a text alternative with the nodes and their connections', async () => {
            const outline = host.querySelector<HTMLElement>(`[id="${component.uid}_outline"]`)!;
            expect(outline.classList).toContain('p-hidden-accessible');
            const items = Array.from(outline.querySelectorAll(':scope > ul > li')).map((li) => li.textContent!.replace(/\s+/g, ' ').trim());
            expect(items).toEqual(['Order received Connects to Check stock, New', 'Check stock No outgoing connection', 'Ship No outgoing connection']);
            const toggle = host.querySelectorAll<HTMLButtonElement>('.p-diagram-control-button')[3];
            expect(toggle.getAttribute('aria-pressed')).toBe('false');
            toggle.click();
            await render();
            expect(toggle.getAttribute('aria-pressed')).toBe('true');
            expect(outline.classList).toContain('p-diagram-outline');
            expect(outline.classList).not.toContain('p-hidden-accessible');
        });

        it('should say when the diagram is empty', async () => {
            fixture.componentRef.setInput('nodes', []);
            await render();
            expect(host.querySelector(`[id="${component.uid}_outline"]`)!.textContent!.trim()).toBe('The diagram is empty');
        });
    });

    describe('Templates', () => {
        let hostFixture: ComponentFixture<TemplateHost>;
        let hostComponent: TemplateHost;
        let root: HTMLElement;

        beforeEach(async () => {
            hostFixture = TestBed.createComponent(TemplateHost);
            hostComponent = hostFixture.componentInstance;
            root = hostFixture.nativeElement;
            document.body.appendChild(root);
            await render(hostFixture);
        });

        afterEach(() => root.remove());

        const nodeIn = (id: string) => root.querySelector<HTMLElement>(`[data-p-node-id="${id}"]`)!;

        it('should draw each node with the template of its type, and the others with the default type template', () => {
            expect(nodeIn('t1').querySelector('.task-label')!.textContent).toBe('Task one');
            expect(nodeIn('t1').classList).not.toContain('p-diagram-node-default');
            expect(nodeIn('p').querySelector('.plain')!.textContent).toBe('p');
        });

        it('should register the handles of the template with their types and sides', () => {
            const handles = Array.from(nodeIn('t1').querySelectorAll<HTMLElement>('[data-p-diagram-handle]'));
            expect(handles.map((el) => `${el.dataset['pDiagramHandle']}:${el.dataset['pPosition']}:${el.dataset['pHandleId'] ?? ''}`)).toEqual(['target:left:', 'source:right:yes', 'source:bottom:no']);
            expect(handles[0].classList).toContain('p-diagram-handle-target');
            expect(handles[1].classList).toContain('p-diagram-handle-right');
            expect(hostComponent.diagram().handlesOf('t1', 'source').length).toBe(2);
        });

        it('should make the source handles keyboard buttons and hide the target handles', () => {
            const [target, yes] = Array.from(nodeIn('t1').querySelectorAll<HTMLElement>('[data-p-diagram-handle]'));
            expect(target.getAttribute('aria-hidden')).toBe('true');
            expect(target.hasAttribute('tabindex')).toBe(false);
            expect(yes.getAttribute('role')).toBe('button');
            expect(yes.getAttribute('tabindex')).toBe('0');
            expect(yes.getAttribute('aria-label')).toBe('Connect Task one from its right side');
            expect(yes.getAttribute('aria-haspopup')).toBe('listbox');
        });

        it('should give the selected flag to the template', async () => {
            hostComponent.diagram().setSelected(['t2']);
            await render(hostFixture);
            expect(nodeIn('t2').querySelector('.task')!.getAttribute('data-selected')).toBe('true');
            expect(nodeIn('t1').querySelector('.task')!.getAttribute('data-selected')).toBe('false');
        });

        it('should connect two handles by dragging, and draw the connection line meanwhile', async () => {
            const connects: DiagramConnectEvent[] = [];
            hostComponent.diagram().onConnect.subscribe((event) => connects.push(event));
            const from = nodeIn('t1').querySelector<HTMLElement>('[data-p-handle-id="yes"]')!;
            const to = nodeIn('t2').querySelector<HTMLElement>('[data-p-diagram-handle="target"]')!;
            const start = center(from);
            const end = center(to);
            pointer(from, 'pointerdown', start.x, start.y);
            pointer(document, 'pointermove', start.x + 30, start.y + 5);
            await render(hostFixture);
            expect(root.querySelector('.p-diagram-connection-line')).not.toBeNull();
            expect(root.querySelector('p-diagram')!.classList).toContain('p-diagram-connecting');
            pointer(document, 'pointermove', end.x, end.y);
            await render(hostFixture);
            expect(to.classList).toContain('p-diagram-handle-valid');
            pointer(document, 'pointerup', end.x, end.y);
            await render(hostFixture);
            expect(root.querySelector('.p-diagram-connection-line')).toBeNull();
            expect(hostComponent.edges()).toEqual([{ id: 'e-t1-yes-t2', source: 't1', target: 't2', sourceHandle: 'yes' }]);
            expect(connects).toEqual([{ connection: { source: 't1', sourceHandle: 'yes', target: 't2', targetHandle: null }, edge: hostComponent.edges()[0], keyboard: false }]);
            expect(root.querySelectorAll('g[data-p-edge-id]').length).toBe(1);
        });

        it('should connect to a node when the connection is dropped on its body', async () => {
            const from = nodeIn('t1').querySelector<HTMLElement>('[data-p-handle-id="no"]')!;
            const start = center(from);
            const end = center(nodeIn('t3').querySelector('.task-label')!);
            pointer(from, 'pointerdown', start.x, start.y);
            pointer(document, 'pointermove', start.x + 20, start.y + 20);
            pointer(document, 'pointermove', end.x, end.y);
            pointer(document, 'pointerup', end.x, end.y);
            await render(hostFixture);
            expect(hostComponent.edges().map((edge) => `${edge.source}:${edge.sourceHandle}->${edge.target}`)).toEqual(['t1:no->t3']);
        });

        it('should connect from a target handle to a source handle', async () => {
            const from = nodeIn('t2').querySelector<HTMLElement>('[data-p-diagram-handle="target"]')!;
            const to = nodeIn('t1').querySelector<HTMLElement>('[data-p-handle-id="yes"]')!;
            const start = center(from);
            const end = center(to);
            pointer(from, 'pointerdown', start.x, start.y);
            pointer(document, 'pointermove', start.x - 30, start.y);
            pointer(document, 'pointermove', end.x, end.y);
            pointer(document, 'pointerup', end.x, end.y);
            await render(hostFixture);
            expect(hostComponent.edges().map((edge) => `${edge.source}->${edge.target}`)).toEqual(['t1->t2']);
        });

        it('should refuse a connection that isValidConnection refuses', async () => {
            hostComponent.valid.set((connection) => connection.target !== 't2');
            await render(hostFixture);
            const from = nodeIn('t1').querySelector<HTMLElement>('[data-p-handle-id="yes"]')!;
            const to = nodeIn('t2').querySelector<HTMLElement>('[data-p-diagram-handle="target"]')!;
            const start = center(from);
            const end = center(to);
            pointer(from, 'pointerdown', start.x, start.y);
            pointer(document, 'pointermove', start.x + 30, start.y);
            pointer(document, 'pointermove', end.x, end.y);
            await render(hostFixture);
            expect(to.classList).toContain('p-diagram-handle-invalid');
            pointer(document, 'pointerup', end.x, end.y);
            await render(hostFixture);
            expect(hostComponent.edges()).toEqual([]);
            expect(root.querySelector('[aria-live]')!.textContent!.trim()).toBe('This connection is not allowed');
        });

        it('should refuse to connect a node to itself or twice the same handles', async () => {
            const diagram = hostComponent.diagram();
            expect(diagram.canConnect({ source: 't1', sourceHandle: 'yes', target: 't1', targetHandle: null })).toBe(false);
            hostComponent.edges.set([{ id: 'x', source: 't1', sourceHandle: 'yes', target: 't2' }]);
            await render(hostFixture);
            expect(diagram.canConnect({ source: 't1', sourceHandle: 'yes', target: 't2', targetHandle: null })).toBe(false);
            expect(diagram.canConnect({ source: 't1', sourceHandle: 'no', target: 't2', targetHandle: null })).toBe(true);
        });

        it('should only emit onConnect without autoConnect', async () => {
            hostComponent.autoConnect.set(false);
            await render(hostFixture);
            const connects: DiagramConnectEvent[] = [];
            hostComponent.diagram().onConnect.subscribe((event) => connects.push(event));
            const from = nodeIn('t1').querySelector<HTMLElement>('[data-p-handle-id="yes"]')!;
            const to = nodeIn('t2').querySelector<HTMLElement>('[data-p-diagram-handle="target"]')!;
            const start = center(from);
            const end = center(to);
            pointer(from, 'pointerdown', start.x, start.y);
            pointer(document, 'pointermove', end.x, end.y);
            pointer(document, 'pointerup', end.x, end.y);
            await render(hostFixture);
            expect(hostComponent.edges()).toEqual([]);
            expect(connects.length).toBe(1);
            expect(connects[0].edge).toBeNull();
        });

        it('should anchor the edges at the handle named by sourceHandle', async () => {
            hostComponent.edges.set([
                { id: 'yes', source: 't1', sourceHandle: 'yes', target: 't2', type: 'straight' },
                { id: 'no', source: 't1', sourceHandle: 'no', target: 't3', type: 'straight' }
            ]);
            await render(hostFixture);
            const start = (id: string) =>
                root
                    .querySelector(`g[data-p-edge-id="${id}"] .p-diagram-edge-path`)!
                    .getAttribute('d')!
                    .match(/^M([\d.-]+),([\d.-]+)/)!
                    .slice(1)
                    .map(Number);
            const [yesX, yesY] = start('yes');
            const [noX, noY] = start('no');
            // yes is on the right side, 10px from the top; no is under the node
            expect(yesX).toBeCloseTo(126, 0);
            expect(yesY).toBeCloseTo(10, 0);
            expect(noX).toBeCloseTo(60, 0);
            expect(noY).toBeCloseTo(46, 0);
        });

        it('should open a list of the targets with Enter on a source handle and connect the chosen one', async () => {
            const handle = nodeIn('t1').querySelector<HTMLElement>('[data-p-handle-id="yes"]')!;
            handle.focus();
            key(handle, 'Enter');
            await render(hostFixture);
            const menu = root.querySelector<HTMLElement>('[role="listbox"]')!;
            expect(menu).not.toBeNull();
            expect(handle.getAttribute('aria-expanded')).toBe('true');
            expect(menu.getAttribute('aria-label')).toBe('Connect Task one to');
            expect(document.activeElement).toBe(menu);
            const options = Array.from(menu.querySelectorAll('[role="option"]')).map((option) => option.textContent!.trim());
            // the plain node has handles too, through the default type template? no: its template has none, so it is not offered
            expect(options).toEqual(['Task two', 'Task three']);
            expect(menu.getAttribute('aria-activedescendant')).toBe(menu.querySelector('[role="option"]')!.id);
            key(menu, 'ArrowDown');
            await render(hostFixture);
            expect(menu.querySelectorAll('[role="option"]')[1].getAttribute('aria-selected')).toBe('true');
            key(menu, 'Enter');
            await render(hostFixture);
            expect(root.querySelector('[role="listbox"]')).toBeNull();
            expect(hostComponent.edges().map((edge) => `${edge.source}->${edge.target}`)).toEqual(['t1->t3']);
            expect(document.activeElement).toBe(handle);
            expect(root.querySelector('[aria-live]')!.textContent!.trim()).toBe('Connected Task one to Task three');
        });

        it('should leave the targets out of the list when the connection is not valid, and close with Escape', async () => {
            hostComponent.valid.set((connection) => connection.target === 't3');
            await render(hostFixture);
            const handle = nodeIn('t1').querySelector<HTMLElement>('[data-p-handle-id="yes"]')!;
            handle.focus();
            key(handle, ' ');
            await render(hostFixture);
            const menu = root.querySelector<HTMLElement>('[role="listbox"]')!;
            expect(Array.from(menu.querySelectorAll('[role="option"]')).map((option) => option.textContent!.trim())).toEqual(['Task three']);
            key(menu, 'Escape');
            await render(hostFixture);
            expect(root.querySelector('[role="listbox"]')).toBeNull();
            expect(document.activeElement).toBe(handle);
            expect(hostComponent.edges()).toEqual([]);
        });

        it('should announce when no node can be connected', async () => {
            hostComponent.valid.set(() => false);
            await render(hostFixture);
            const handle = nodeIn('t1').querySelector<HTMLElement>('[data-p-handle-id="yes"]')!;
            key(handle, 'Enter');
            await render(hostFixture);
            expect(root.querySelector('[role="listbox"]')).toBeNull();
            expect(root.querySelector('[aria-live]')!.textContent!.trim()).toBe('No node can be connected to Task one');
        });

        it('should connect with a click on an option', async () => {
            const handle = nodeIn('t1').querySelector<HTMLElement>('[data-p-handle-id="yes"]')!;
            key(handle, 'Enter');
            await render(hostFixture);
            root.querySelectorAll<HTMLElement>('[role="option"]')[0].click();
            await render(hostFixture);
            expect(hostComponent.edges().map((edge) => edge.target)).toEqual(['t2']);
        });

        it('should not start a drag from a button in a node', async () => {
            const button = nodeIn('t1').querySelector<HTMLElement>('.task-action')!;
            const start = center(button);
            pointer(button, 'pointerdown', start.x, start.y);
            pointer(document, 'pointermove', start.x + 50, start.y + 50);
            pointer(document, 'pointerup', start.x + 50, start.y + 50);
            await render(hostFixture);
            expect(hostComponent.nodes()[0].position).toEqual({ x: 0, y: 0 });
        });
    });

    describe('Selection', () => {
        it('should select a node on click, emit onNodeClick and onSelectionChange', async () => {
            const clicks: string[] = [];
            component.onNodeClick.subscribe((event) => clicks.push(event.node.id));
            const a = nodeEl('a');
            const point = center(a);
            pointer(a, 'pointerdown', point.x, point.y);
            pointer(document, 'pointerup', point.x, point.y);
            await render();
            expect(clicks).toEqual(['a']);
            expect(a.classList).toContain('p-diagram-node-selected');
            expect(a.getAttribute('aria-label')).toBe('Order received, selected');
            expect(selections.at(-1)!.nodes.map((node) => node.id)).toEqual(['a']);
        });

        it('should add to the selection with Shift and click, and take out a selected node', async () => {
            for (const id of ['a', 'b']) {
                const point = center(nodeEl(id));
                pointer(nodeEl(id), 'pointerdown', point.x, point.y, { shiftKey: true });
                pointer(document, 'pointerup', point.x, point.y, { shiftKey: true });
            }
            await render();
            expect([...component.selectedNodes()]).toEqual(['a', 'b']);
            const point = center(nodeEl('a'));
            pointer(nodeEl('a'), 'pointerdown', point.x, point.y, { shiftKey: true });
            pointer(document, 'pointerup', point.x, point.y, { shiftKey: true });
            await render();
            expect([...component.selectedNodes()]).toEqual(['b']);
        });

        it('should keep only the clicked node of a selection', async () => {
            component.setSelected(['a', 'b'], ['ab']);
            await render();
            const point = center(nodeEl('a'));
            pointer(nodeEl('a'), 'pointerdown', point.x, point.y);
            pointer(document, 'pointerup', point.x, point.y);
            await render();
            expect([...component.selectedNodes()]).toEqual(['a']);
            expect(component.selectedEdges().size).toBe(0);
        });

        it('should clear the selection on a click on the background', async () => {
            component.setSelected(['a']);
            await render();
            const rect = viewportEl().getBoundingClientRect();
            pointer(viewportEl(), 'pointerdown', rect.left + 700, rect.top + 450);
            pointer(document, 'pointerup', rect.left + 700, rect.top + 450);
            await render();
            expect(component.selectedNodes().size).toBe(0);
            expect(document.activeElement).toBe(viewportEl());
        });

        it('should select an edge on click and focus it', async () => {
            const clicks: string[] = [];
            component.onEdgeClick.subscribe((event) => clicks.push(event.edge.id));
            const label = host.querySelector<HTMLElement>('.p-diagram-edge-label')!;
            const point = center(label);
            pointer(label, 'pointerdown', point.x, point.y);
            label.click();
            await render();
            expect(clicks).toEqual(['ab']);
            expect(edgeEl('ab').getAttribute('aria-pressed')).toBe('true');
            expect(edgeEl('ab').classList).toContain('p-diagram-edge-selected');
            expect(edgeEl('ab').querySelector('.p-diagram-edge-path')!.getAttribute('marker-end')).toContain('_selected');
            expect(document.activeElement).toBe(edgeEl('ab'));
        });

        it('should select the nodes in a box drawn with Shift', async () => {
            const rect = viewportEl().getBoundingClientRect();
            pointer(viewportEl(), 'pointerdown', rect.left + 250, rect.top - 0 + 150, { shiftKey: true });
            pointer(document, 'pointermove', rect.left + 350, rect.top + 210, { shiftKey: true });
            await render();
            const box = host.querySelector<HTMLElement>('.p-diagram-selection-box')!;
            expect(box).not.toBeNull();
            expect(box.style.width).toBe('100px');
            pointer(document, 'pointermove', rect.left + 450, rect.top + 230, { shiftKey: true });
            pointer(document, 'pointerup', rect.left + 450, rect.top + 230, { shiftKey: true });
            await render();
            expect(host.querySelector('.p-diagram-selection-box')).toBeNull();
            expect([...component.selectedNodes()]).toEqual(['c']);
        });

        it('should not select when elementsSelectable is false', async () => {
            fixture.componentRef.setInput('elementsSelectable', false);
            await render();
            const point = center(nodeEl('a'));
            pointer(nodeEl('a'), 'pointerdown', point.x, point.y);
            pointer(document, 'pointerup', point.x, point.y);
            await render();
            expect(component.selectedNodes().size).toBe(0);
            expect(edgeEl('ab').hasAttribute('tabindex')).toBe(false);
        });
    });

    describe('Dragging', () => {
        it('should move a node with the pointer and commit on release', async () => {
            const a = nodeEl('a');
            const point = center(a);
            pointer(a, 'pointerdown', point.x, point.y);
            pointer(document, 'pointermove', point.x + 40, point.y + 30);
            await render();
            expect(a.style.transform).toBe('translate(40px, 30px)');
            expect(a.classList).toContain('p-diagram-node-dragging');
            expect(nodeById('a').position).toEqual({ x: 0, y: 0 });
            pointer(document, 'pointerup', point.x + 40, point.y + 30);
            await render();
            expect(nodeById('a').position).toEqual({ x: 40, y: 30 });
            expect(nodeChanges.length).toBe(1);
            expect(nodeChanges[0].action).toBe('move');
            expect(nodeChanges[0].changed.map((node) => node.id)).toEqual(['a']);
            expect(a.classList).not.toContain('p-diagram-node-dragging');
        });

        it('should divide the move by the zoom and snap to the grid', async () => {
            fixture.componentRef.setInput('viewport', { x: 0, y: 0, zoom: 2 });
            fixture.componentRef.setInput('snapToGrid', true);
            fixture.componentRef.setInput('snapGrid', 25);
            await render();
            const a = nodeEl('a');
            const point = center(a);
            pointer(a, 'pointerdown', point.x, point.y);
            pointer(document, 'pointermove', point.x + 90, point.y + 30);
            pointer(document, 'pointerup', point.x + 90, point.y + 30);
            await render();
            expect(nodeById('a').position).toEqual({ x: 50, y: 25 });
        });

        it('should move the selected nodes together', async () => {
            component.setSelected(['a', 'c']);
            await render();
            const point = center(nodeEl('a'));
            pointer(nodeEl('a'), 'pointerdown', point.x, point.y);
            pointer(document, 'pointermove', point.x + 10, point.y + 20);
            pointer(document, 'pointerup', point.x + 10, point.y + 20);
            await render();
            expect(nodeById('a').position).toEqual({ x: 10, y: 20 });
            expect(nodeById('c').position).toEqual({ x: 310, y: 220 });
            expect(nodeById('b').position).toEqual({ x: 300, y: 0 });
        });

        it('should only update the edges of a moved node', async () => {
            fixture.componentRef.setInput('edges', [...links(), { id: 'bc', source: 'b', target: 'c' }]);
            await render();
            const before = new Map(component.edgeViews().map((view) => [view.edge.id, view]));
            const point = center(nodeEl('a'));
            pointer(nodeEl('a'), 'pointerdown', point.x, point.y);
            pointer(document, 'pointermove', point.x + 10, point.y + 20);
            await render();
            const during = new Map(component.edgeViews().map((view) => [view.edge.id, view]));
            expect(during.get('bc')).toBe(before.get('bc'));
            expect(during.get('ab')).not.toBe(before.get('ab'));
            pointer(document, 'pointerup', point.x + 10, point.y + 20);
        });

        it('should not move a node that is not draggable, nor in a read-only diagram', async () => {
            fixture.componentRef.setInput(
                'nodes',
                graph().map((node) => (node.id === 'a' ? { ...node, draggable: false } : node))
            );
            await render();
            let point = center(nodeEl('a'));
            pointer(nodeEl('a'), 'pointerdown', point.x, point.y);
            pointer(document, 'pointermove', point.x + 40, point.y);
            pointer(document, 'pointerup', point.x + 40, point.y);
            fixture.componentRef.setInput('readonly', true);
            await render();
            point = center(nodeEl('b'));
            pointer(nodeEl('b'), 'pointerdown', point.x, point.y);
            pointer(document, 'pointermove', point.x + 40, point.y);
            pointer(document, 'pointerup', point.x + 40, point.y);
            await render();
            expect(nodeChanges).toEqual([]);
            expect(host.classList).toContain('p-diagram-readonly');
        });

        it('should put the node back when the drag is cancelled', async () => {
            const a = nodeEl('a');
            const point = center(a);
            pointer(a, 'pointerdown', point.x, point.y);
            pointer(document, 'pointermove', point.x + 40, point.y);
            pointer(document, 'pointercancel', point.x + 40, point.y);
            await render();
            expect(a.style.transform).toBe('translate(0px, 0px)');
            expect(nodeChanges).toEqual([]);
        });
    });

    describe('Pan and zoom', () => {
        it('should pan when the background is dragged, and emit onViewportChange at the end', async () => {
            const rect = viewportEl().getBoundingClientRect();
            pointer(viewportEl(), 'pointerdown', rect.left + 600, rect.top + 400);
            pointer(document, 'pointermove', rect.left + 650, rect.top + 380);
            await render();
            expect(component.viewport()).toEqual({ x: 50, y: -20, zoom: 1 });
            expect(host.classList).toContain('p-diagram-panning');
            expect(viewports).toEqual([]);
            pointer(document, 'pointerup', rect.left + 650, rect.top + 380);
            await render();
            expect(viewports).toEqual([{ x: 50, y: -20, zoom: 1 }]);
        });

        it('should not pan with panOnDrag off', async () => {
            fixture.componentRef.setInput('panOnDrag', false);
            await render();
            const rect = viewportEl().getBoundingClientRect();
            pointer(viewportEl(), 'pointerdown', rect.left + 600, rect.top + 400);
            pointer(document, 'pointermove', rect.left + 650, rect.top + 380);
            pointer(document, 'pointerup', rect.left + 650, rect.top + 380);
            expect(component.viewport()).toEqual({ x: 0, y: 0, zoom: 1 });
        });

        it('should pan with Space and a drag, even over a node', async () => {
            component.pointerInside = true;
            const down = key(document.body, ' ');
            expect(down.defaultPrevented).toBe(true);
            await render();
            expect(host.classList).toContain('p-diagram-space-pan');
            const point = center(nodeEl('a'));
            pointer(nodeEl('a'), 'pointerdown', point.x, point.y);
            pointer(document, 'pointermove', point.x + 30, point.y + 30);
            pointer(document, 'pointerup', point.x + 30, point.y + 30);
            document.body.dispatchEvent(new KeyboardEvent('keyup', { key: ' ', bubbles: true }));
            await render();
            expect(component.viewport()).toEqual({ x: 30, y: 30, zoom: 1 });
            expect(nodeById('a').position).toEqual({ x: 0, y: 0 });
            expect(host.classList).not.toContain('p-diagram-space-pan');
        });

        it('should leave Space alone when the pointer is elsewhere', () => {
            component.pointerInside = false;
            expect(key(document.body, ' ').defaultPrevented).toBe(false);
        });

        it('should zoom with Ctrl and the wheel around the pointer, and let a plain wheel scroll the page', async () => {
            const rect = viewportEl().getBoundingClientRect();
            const plain = new WheelEvent('wheel', { deltaY: -100, clientX: rect.left + 100, clientY: rect.top + 100, bubbles: true, cancelable: true });
            viewportEl().dispatchEvent(plain);
            expect(plain.defaultPrevented).toBe(false);
            expect(component.viewport().zoom).toBe(1);
            const zoom = new WheelEvent('wheel', { deltaY: -20, ctrlKey: true, clientX: rect.left + 100, clientY: rect.top + 100, bubbles: true, cancelable: true });
            viewportEl().dispatchEvent(zoom);
            await render();
            expect(zoom.defaultPrevented).toBe(true);
            const viewport = component.viewport();
            expect(viewport.zoom).toBeCloseTo(Math.exp(0.2), 5);
            // the point under the pointer stays in place
            expect((100 - viewport.x) / viewport.zoom).toBeCloseTo(100, 5);
            expect(viewports.length).toBe(1);
        });

        it('should zoom with a plain wheel when zoomOnScroll is set', async () => {
            fixture.componentRef.setInput('zoomOnScroll', true);
            await render();
            const event = new WheelEvent('wheel', { deltaY: 100, clientX: 10, clientY: 10, bubbles: true, cancelable: true });
            viewportEl().dispatchEvent(event);
            expect(event.defaultPrevented).toBe(true);
            expect(component.viewport().zoom).toBeLessThan(1);
        });

        it('should keep the zoom between minZoom and maxZoom and disable the buttons at the limits', async () => {
            fixture.componentRef.setInput('maxZoom', 1.2);
            await render();
            const [zoomIn, zoomOut] = Array.from(host.querySelectorAll<HTMLButtonElement>('.p-diagram-control-button'));
            zoomIn.click();
            await render();
            expect(component.viewport().zoom).toBeCloseTo(1.2, 5);
            expect(zoomIn.disabled).toBe(true);
            expect(live()).toBe('Zoom 120%');
            component.zoomTo(0.01);
            await render();
            expect(component.viewport().zoom).toBe(0.2);
            expect(zoomOut.disabled).toBe(true);
        });

        it('should zoom the buttons around the center of the view', async () => {
            component.zoomIn();
            await render();
            const { x, y, zoom } = component.viewport();
            expect((400 - x) / zoom).toBeCloseTo(400, 3);
            expect((250 - y) / zoom).toBeCloseTo(250, 3);
        });

        it('should fit the nodes in the view', async () => {
            const button = host.querySelectorAll<HTMLButtonElement>('.p-diagram-control-button')[2];
            button.click();
            await render();
            const { x, y, zoom } = component.viewport();
            // the nodes span 400 x 240: they fit at zoom 1, centered
            expect(zoom).toBe(1);
            expect(x).toBeCloseTo(400 - 200, 3);
            expect(y).toBeCloseTo(250 - 120, 3);
            component.fitView({ padding: 0, maxZoom: 2 });
            await render();
            expect(component.viewport().zoom).toBeCloseTo(Math.min(800 / 400, 500 / 240), 3);
        });

        it('should fit the view once the nodes are measured with fitViewOnInit', async () => {
            const next = TestBed.createComponent(Diagram);
            const element: HTMLElement = next.nativeElement;
            element.style.display = 'block';
            element.style.width = '400px';
            element.style.height = '300px';
            element.style.maxWidth = 'none';
            next.componentRef.setInput('nodes', [
                { id: 'x', position: { x: 1000, y: 1000 }, width: 100, height: 50 },
                { id: 'y', position: { x: 1300, y: 1000 }, width: 100, height: 50 }
            ]);
            next.componentRef.setInput('fitViewOnInit', true);
            document.body.appendChild(element);
            await render(next);
            await frame();
            await render(next);
            const { x, zoom } = next.componentInstance.viewport();
            expect(zoom).toBeLessThan(1);
            expect((200 - x) / zoom).toBeCloseTo(1200, 0);
            element.remove();
        });

        it('should center on a point and convert screen points to diagram points', async () => {
            component.setCenter(100, 50, 2);
            await render();
            expect(component.viewport()).toEqual({ x: 400 - 200, y: 250 - 100, zoom: 2 });
            const rect = viewportEl().getBoundingClientRect();
            expect(component.screenToFlowPosition({ x: rect.left + 400, y: rect.top + 250 })).toEqual({ x: 100, y: 50 });
        });

        it('should zoom with a pinch of two fingers', async () => {
            const rect = viewportEl().getBoundingClientRect();
            const y = rect.top + 400;
            pointer(viewportEl(), 'pointerdown', rect.left + 500, y, { pointerId: 1, pointerType: 'touch', isPrimary: true });
            pointer(viewportEl(), 'pointerdown', rect.left + 600, y, { pointerId: 2, pointerType: 'touch', isPrimary: false });
            pointer(document, 'pointermove', rect.left + 650, y, { pointerId: 2, pointerType: 'touch', isPrimary: false });
            await render();
            expect(component.viewport().zoom).toBeCloseTo(1.5, 5);
            pointer(document, 'pointerup', rect.left + 650, y, { pointerId: 2, pointerType: 'touch', isPrimary: false });
            pointer(document, 'pointerup', rect.left + 500, y, { pointerId: 1, pointerType: 'touch', isPrimary: true });
            await render();
            expect(viewports.length).toBe(1);
        });

        it('should pan and zoom from the keyboard when the canvas has the focus', async () => {
            viewportEl().focus();
            key(viewportEl(), 'ArrowRight');
            key(viewportEl(), 'ArrowDown', { shiftKey: true });
            expect(component.viewport()).toEqual({ x: -40, y: -200, zoom: 1 });
            key(viewportEl(), '+');
            expect(component.viewport().zoom).toBeCloseTo(1.2, 5);
            key(viewportEl(), '-');
            expect(component.viewport().zoom).toBeCloseTo(1, 5);
        });

        it('should pan the minimap view to the clicked point', async () => {
            fixture.componentRef.setInput('showMinimap', true);
            await render();
            const minimap = host.querySelector<SVGSVGElement>('.p-diagram-minimap')!;
            const point = center(minimap);
            pointer(minimap, 'pointerdown', point.x, point.y);
            pointer(document, 'pointerup', point.x, point.y);
            await render();
            const box = component.minimap().box;
            const { x, y, zoom } = component.viewport();
            expect((400 - x) / zoom).toBeCloseTo(box.x + box.width / 2, 0);
            expect((250 - y) / zoom).toBeCloseTo(box.y + box.height / 2, 0);
            expect(viewports.length).toBe(1);
        });
    });

    describe('Keyboard', () => {
        it('should make every node a focusable group in the order of the nodes, described by the instructions', () => {
            const nodes = nodeEls();
            expect(nodes.every((el) => el.getAttribute('tabindex') === '0' && el.getAttribute('role') === 'group' && el.getAttribute('aria-roledescription') === 'node')).toBe(true);
            const instructions = host.querySelector(`[id="${nodes[0].getAttribute('aria-describedby')}"]`)!;
            expect(instructions.textContent).toContain('Arrow keys move the node');
        });

        it('should give the edges a name, a role and a pressed state', () => {
            const edge = edgeEl('ab');
            expect(edge.getAttribute('role')).toBe('button');
            expect(edge.getAttribute('tabindex')).toBe('0');
            expect(edge.getAttribute('aria-label')).toBe('From Order received to Check stock, New');
            expect(edge.getAttribute('aria-pressed')).toBe('false');
            expect(edge.getAttribute('aria-roledescription')).toBe('connection');
        });

        it('should move the focused node with the arrow keys, further with Shift, and announce it', async () => {
            const a = nodeEl('a');
            a.focus();
            key(a, 'ArrowRight');
            await render();
            expect(nodeById('a').position).toEqual({ x: 10, y: 0 });
            expect(live()).toBe('Moved Order received to 10, 0');
            key(a, 'ArrowDown', { shiftKey: true });
            await render();
            expect(nodeById('a').position).toEqual({ x: 10, y: 50 });
            expect(nodeChanges.length).toBe(2);
            expect(a.style.transform).toBe('translate(10px, 50px)');
            expect(document.activeElement).toBe(a);
        });

        it('should add up arrow keys pressed faster than the render', () => {
            const a = nodeEl('a');
            key(a, 'ArrowRight');
            key(a, 'ArrowDown');
            key(a, 'ArrowRight');
            expect(nodeById('a').position).toEqual({ x: 20, y: 10 });
        });

        it('should step by the grid with snapToGrid and by keyboardStep otherwise', async () => {
            fixture.componentRef.setInput('keyboardStep', 4);
            await render();
            key(nodeEl('a'), 'ArrowLeft');
            expect(nodeById('a').position).toEqual({ x: -4, y: 0 });
            fixture.componentRef.setInput('snapToGrid', true);
            await render();
            key(nodeEl('a'), 'ArrowRight');
            expect(nodeById('a').position).toEqual({ x: 20, y: 0 });
        });

        it('should move all the selected nodes when the focused node is selected', async () => {
            component.setSelected(['a', 'b']);
            await render();
            key(nodeEl('a'), 'ArrowUp');
            await render();
            expect(nodeById('a').position).toEqual({ x: 0, y: -10 });
            expect(nodeById('b').position).toEqual({ x: 300, y: -10 });
            expect(live()).toBe('Moved 2 nodes');
        });

        it('should announce that a node can not be moved', async () => {
            fixture.componentRef.setInput('readonly', true);
            await render();
            key(nodeEl('a'), 'ArrowUp');
            await render();
            expect(nodeChanges).toEqual([]);
            expect(live()).toBe('Order received can not be moved');
        });

        it('should select with Space, add with Shift and Space, and clear with Escape', async () => {
            key(nodeEl('a'), ' ');
            await render();
            expect([...component.selectedNodes()]).toEqual(['a']);
            expect(live()).toBe('Order received selected');
            key(nodeEl('b'), ' ', { shiftKey: true });
            await render();
            expect([...component.selectedNodes()]).toEqual(['a', 'b']);
            key(nodeEl('b'), 'Enter');
            await render();
            expect([...component.selectedNodes()]).toEqual(['a']);
            expect(live()).toBe('Check stock deselected');
            key(nodeEl('a'), 'Escape');
            await render();
            expect(component.selectedNodes().size).toBe(0);
        });

        it('should not react to keys pressed in the content of a node', async () => {
            const label = nodeEl('a').querySelector('.p-diagram-node-label')!;
            key(label, 'ArrowRight');
            key(label, 'Delete');
            expect(nodeChanges).toEqual([]);
        });

        it('should delete the focused node and its edges, then focus the next node', async () => {
            const a = nodeEl('a');
            a.focus();
            key(a, 'Delete');
            await render();
            expect(component.nodes().map((node) => node.id)).toEqual(['b', 'c']);
            expect(component.edges()).toEqual([]);
            expect(nodeChanges[0].action).toBe('remove');
            expect(edgeChanges[0].changed.map((edge) => edge.id)).toEqual(['ab']);
            expect(live()).toBe('Deleted Order received');
            expect(document.activeElement).toBe(nodeEl('b'));
        });

        it('should delete the whole selection with Backspace on a selected node', async () => {
            component.setSelected(['b', 'c']);
            await render();
            key(nodeEl('b'), 'Backspace');
            await render();
            expect(component.nodes().map((node) => node.id)).toEqual(['a']);
            expect(selections.at(-1)).toEqual({ nodes: [], edges: [] });
        });

        it('should keep the nodes and edges that are not deletable, and delete nothing in a read-only diagram', async () => {
            fixture.componentRef.setInput(
                'nodes',
                graph().map((node) => (node.id === 'a' ? { ...node, deletable: false } : node))
            );
            await render();
            key(nodeEl('a'), 'Delete');
            expect(component.nodes().length).toBe(3);
            fixture.componentRef.setInput('readonly', true);
            await render();
            key(nodeEl('b'), 'Delete');
            key(edgeEl('ab'), 'Delete');
            expect(component.nodes().length).toBe(3);
            expect(component.edges().length).toBe(1);
        });

        it('should delete nothing when deletable is false', async () => {
            fixture.componentRef.setInput('deletable', false);
            await render();
            key(nodeEl('b'), 'Delete');
            expect(component.nodes().length).toBe(3);
        });

        it('should toggle and delete an edge from the keyboard', async () => {
            const edge = edgeEl('ab');
            edge.focus();
            key(edge, ' ');
            await render();
            expect(edge.getAttribute('aria-pressed')).toBe('true');
            expect(live()).toBe('From Order received to Check stock, New selected');
            key(edge, 'Delete');
            await render();
            expect(component.edges()).toEqual([]);
            expect(component.nodes().length).toBe(3);
            expect(live()).toBe('Deleted From Order received to Check stock, New');
            expect(document.activeElement).toBe(nodeEl('a'));
        });

        it('should delete the selection from the canvas', async () => {
            component.setSelected([], ['ab']);
            await render();
            viewportEl().focus();
            key(viewportEl(), 'Delete');
            await render();
            expect(component.edges()).toEqual([]);
        });

        it('should pan a node that gets the focus into view', async () => {
            fixture.componentRef.setInput('nodes', [...graph(), { id: 'far', position: { x: 2000, y: 1000 }, width: 100, height: 40, data: { label: 'Far' } }]);
            await render();
            nodeEl('far').focus();
            await render();
            const { x, y } = component.viewport();
            expect(2000 + x).toBeLessThanOrEqual(800 - 24 - 100);
            expect(1000 + y).toBeLessThanOrEqual(500 - 24 - 40);
            expect(viewportEl().scrollLeft).toBe(0);
        });
    });

    describe('Methods', () => {
        it('should delete elements by id', async () => {
            expect(component.deleteElements([], ['ab'])).toBe(true);
            expect(component.deleteElements(['zzz'])).toBe(false);
            expect(component.edges()).toEqual([]);
        });

        it('should give and set the selection', async () => {
            component.setSelected(['a'], ['ab']);
            expect(component.getSelection().nodes.map((node) => node.id)).toEqual(['a']);
            expect(component.getSelection().edges.map((edge) => edge.id)).toEqual(['ab']);
            component.setSelected(['a'], ['ab']);
            expect(selections.length).toBe(1);
            component.clearSelection();
            expect(selections.at(-1)).toEqual({ nodes: [], edges: [] });
            component.deleteSelected();
            expect(component.nodes().length).toBe(3);
        });

        it('should lay the nodes out in layers', async () => {
            fixture.componentRef.setInput('edges', [
                { id: 'ab', source: 'a', target: 'b' },
                { id: 'bc', source: 'b', target: 'c' }
            ]);
            await render();
            component.layout({ layerGap: 50, nodeGap: 20 });
            await render();
            expect(component.nodes().map((node) => node.position)).toEqual([
                { x: 0, y: 0 },
                { x: 150, y: 0 },
                { x: 300, y: 0 }
            ]);
            expect(nodeChanges.at(-1)!.action).toBe('layout');
        });

        it('should give the nodes, edges and viewport to save them', () => {
            const saved = JSON.parse(JSON.stringify(component.toObject()));
            expect(saved).toEqual({ nodes: graph(), edges: links(), viewport: { x: 0, y: 0, zoom: 1 } });
        });

        it('should translate the texts with labels', async () => {
            fixture.componentRef.setInput('labels', { zoomIn: 'Agrandir', diagram: 'Schéma', moved: '{0} déplacé en {1}, {2}' });
            await render();
            expect(host.querySelector('.p-diagram-control-button')!.getAttribute('aria-label')).toBe('Agrandir');
            expect(host.getAttribute('aria-label')).toBe('Schéma');
            key(nodeEl('a'), 'ArrowRight');
            await render();
            expect(live()).toBe('Order received déplacé en 10, 0');
        });
    });

    describe('Translation', () => {
        it('should use the diagram section of the translation and follow its changes', async () => {
            const config = TestBed.inject(Exhaustive);

            config.setTranslation({ diagram: { zoomIn: 'Agrandir', diagram: 'Schéma', node: 'nœud', edge: 'lien', edgeLabelWithText: 'De {0} à {1}, {2}' } });
            await render();
            expect(host.querySelector('.p-diagram-control-button')!.getAttribute('aria-label')).toBe('Agrandir');
            expect(host.querySelector('.p-diagram-control-button')!.getAttribute('title')).toBe('Agrandir');
            expect(host.getAttribute('aria-label')).toBe('Schéma');
            expect(nodeEl('a').getAttribute('aria-roledescription')).toBe('nœud');
            expect(edgeEl('ab').getAttribute('aria-roledescription')).toBe('lien');
            expect(edgeEl('ab').getAttribute('aria-label')).toBe('De Order received à Check stock, New');

            config.setTranslation({ diagram: { zoomIn: 'Vergrößern' } });
            await render();
            expect(host.querySelector('.p-diagram-control-button')!.getAttribute('aria-label')).toBe('Vergrößern');
        });

        it('should prefer the labels input to the translation', async () => {
            TestBed.inject(Exhaustive).setTranslation({ diagram: { zoomIn: 'Agrandir', zoomOut: 'Réduire' } });
            fixture.componentRef.setInput('labels', { zoomIn: 'Plus grand' });
            await render();
            const buttons = Array.from(host.querySelectorAll('.p-diagram-control-button')).map((button) => button.getAttribute('aria-label'));
            expect(buttons.slice(0, 2)).toEqual(['Plus grand', 'Réduire']);
        });

        it('should choose the plural form of the move of several nodes for the count and the locale', async () => {
            const config = TestBed.inject(Exhaustive);
            const five = (): DiagramNode[] => ['a', 'b', 'c', 'd', 'e'].map((id, index) => ({ id, position: { x: index * 200, y: 0 }, data: { label: id }, width: 100, height: 40 }));

            fixture.componentRef.setInput('nodes', five());
            fixture.componentRef.setInput('edges', []);
            await render();
            component.setSelected(['a', 'b', 'c', 'd', 'e']);
            await render();
            key(nodeEl('a'), 'ArrowUp');
            await render();
            expect(live()).toBe('Moved 5 nodes');

            config.locale.set('pl');
            config.setTranslation({ diagram: { movedMany: 'Przesunięto {count, plural, one {# węzeł} few {# węzły} many {# węzłów} other {# węzła}}' } });
            key(nodeEl('a'), 'ArrowUp');
            await render();
            expect(live()).toBe('Przesunięto 5 węzłów');

            component.setSelected(['a', 'b']);
            await render();
            key(nodeEl('a'), 'ArrowUp');
            await render();
            expect(live()).toBe('Przesunięto 2 węzły');

            config.setTranslation({ diagram: { movedMany: '{0} déplacés' } });
            key(nodeEl('a'), 'ArrowUp');
            await render();
            expect(live()).toBe('2 déplacés');
        });

        it('should translate the outline, the instructions and the controls', async () => {
            TestBed.inject(Exhaustive).setTranslation({
                diagram: {
                    nodeInstructions: 'Flèches pour déplacer',
                    edges: 'Liens',
                    outline: 'Nœuds et liens',
                    noConnection: 'Aucun lien sortant',
                    connectsToWithLabel: 'Relié à {0}, {1}',
                    showOutline: 'Afficher la liste',
                    fitView: 'Ajuster'
                }
            });
            await render();
            const instructions = host.querySelector(`[id="${nodeEl('a').getAttribute('aria-describedby')}"]`)!;
            expect(instructions.textContent).toBe('Flèches pour déplacer');
            expect(host.querySelector('[aria-label="Liens"]')).not.toBeNull();
            expect(host.querySelector('[aria-label="Afficher la liste"]')).not.toBeNull();
            expect(host.querySelector('[aria-label="Ajuster"]')).not.toBeNull();
            const outline = host.querySelector('ul[aria-label="Nœuds et liens"]')!;
            expect(outline.textContent).toContain('Relié à Check stock, New');
            expect(outline.textContent).toContain('Aucun lien sortant');
        });
    });

    describe('Layout helpers', () => {
        it('should draw straight, bezier and step paths with their middle', () => {
            const straight = getDiagramEdgePath('straight', { x: 0, y: 0 }, 'right', { x: 100, y: 50 }, 'left');
            expect(straight).toEqual({ path: 'M0,0 L100,50', labelX: 50, labelY: 25 });
            const bezier = getDiagramEdgePath('bezier', { x: 0, y: 0 }, 'right', { x: 200, y: 0 }, 'left');
            expect(bezier.path).toBe('M0,0 C100,0 100,0 200,0');
            expect(bezier.labelX).toBe(100);
            const step = getDiagramEdgePath('step', { x: 0, y: 0 }, 'right', { x: 100, y: 60 }, 'left');
            expect(step.path).toBe('M0,0 L50,0 L50,60 L100,60');
            expect(step.labelX).toBe(50);
            expect(step.labelY).toBe(30);
            const back = getDiagramEdgePath('step', { x: 100, y: 0 }, 'right', { x: 0, y: 100 }, 'left');
            expect(back.path).toBe('M100,0 L120,0 L120,50 L-20,50 L-20,100 L0,100');
            const corner = getDiagramEdgePath('step', { x: 0, y: 0 }, 'right', { x: 100, y: 100 }, 'top');
            expect(corner.path).toBe('M0,0 L100,0 L100,100');
        });

        it('should place the nodes in layers, ignore the edges of a cycle and keep unchanged nodes', () => {
            const nodes: DiagramNode[] = ['a', 'b', 'c', 'd'].map((id) => ({ id, position: { x: 0, y: 0 }, width: 100, height: 40 }));
            const edges: DiagramEdge[] = [
                { id: '1', source: 'a', target: 'b' },
                { id: '2', source: 'a', target: 'c' },
                { id: '3', source: 'b', target: 'd' },
                { id: '4', source: 'c', target: 'd' },
                { id: '5', source: 'd', target: 'a' }
            ];
            const placed = layoutDiagram(nodes, edges, { layerGap: 60, nodeGap: 20 });
            expect(placed.map((node) => node.position)).toEqual([
                { x: 0, y: 30 },
                { x: 160, y: 0 },
                { x: 160, y: 60 },
                { x: 320, y: 30 }
            ]);
            expect(placed[0]).not.toBe(nodes[0]);
            const vertical = layoutDiagram(nodes, edges, { direction: 'vertical', layerGap: 60, nodeGap: 20, origin: { x: 10, y: 10 } });
            expect(vertical.map((node) => node.position)).toEqual([
                { x: 70, y: 10 },
                { x: 10, y: 110 },
                { x: 130, y: 110 },
                { x: 70, y: 210 }
            ]);
            const again = layoutDiagram(placed, edges, { layerGap: 60, nodeGap: 20 });
            expect(again[1]).toBe(placed[1]);
        });

        it('should order a layer to limit the crossings', () => {
            const nodes: DiagramNode[] = ['a', 'b', 'x', 'y'].map((id) => ({ id, position: { x: 0, y: 0 } }));
            const edges: DiagramEdge[] = [
                { id: '1', source: 'a', target: 'y' },
                { id: '2', source: 'b', target: 'x' }
            ];
            const placed = layoutDiagram(nodes, edges, { nodeSize: { width: 100, height: 40 }, nodeGap: 10 });
            const byId = new Map(placed.map((node) => [node.id, node.position]));
            expect(byId.get('y')!.y).toBe(byId.get('a')!.y);
            expect(byId.get('x')!.y).toBe(byId.get('b')!.y);
        });
    });

    describe('Pass Through and unstyled', () => {
        it('should pass attributes through pt', async () => {
            fixture.componentRef.setInput('showMinimap', true);
            fixture.componentRef.setInput('pt', {
                root: { 'data-test': 'root' },
                viewport: { class: 'pt-viewport' },
                node: { class: 'pt-node' },
                edge: { class: 'pt-edge' },
                edgeLabel: { class: 'pt-label' },
                controls: { 'data-test': 'controls' },
                controlButton: { class: 'pt-button' },
                minimap: { class: 'pt-minimap' },
                outline: { 'data-test': 'outline' }
            });
            await render();
            expect(host.getAttribute('data-test')).toBe('root');
            expect(viewportEl().classList).toContain('pt-viewport');
            expect(nodeEl('a').classList).toContain('pt-node');
            expect(edgeEl('ab').classList).toContain('pt-edge');
            expect(host.querySelector('.p-diagram-edge-label')!.classList).toContain('pt-label');
            expect(host.querySelector('.p-diagram-controls')!.getAttribute('data-test')).toBe('controls');
            expect(host.querySelector('.p-diagram-control-button')!.classList).toContain('pt-button');
            expect(host.querySelector('.p-diagram-minimap')!.classList).toContain('pt-minimap');
            expect(host.querySelector('[data-test="outline"]')).not.toBeNull();
        });

        it('should keep the positions without classes when unstyled', async () => {
            fixture.componentRef.setInput('unstyled', true);
            await render();
            expect(host.classList).not.toContain('p-diagram');
            expect(host.querySelector('.p-diagram-node')).toBeNull();
            const node = host.querySelector<HTMLElement>('[data-p-node-id="b"]')!;
            expect(node.style.position).toBe('absolute');
            expect(node.style.transform).toBe('translate(300px, 0px)');
            expect(host.querySelectorAll('g[data-p-edge-id]').length).toBe(1);
        });
    });
});

describe('Diagram - locale (i18n)', () => {
    const create = (providers: unknown[] = [], inputs: Record<string, unknown> = {}) => {
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({ imports: [Diagram], providers: [provideZonelessChangeDetection(), ...(providers as never[])] });
        const fixture = TestBed.createComponent(Diagram);
        for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
        return fixture;
    };

    it('joins the names of the deleted nodes the way the locale does', () => {
        const french = create([provideExhaustive({ locale: 'fr-FR' })], { nodes: graph() }).componentInstance;
        french.deleteElements(['a', 'b', 'c']);
        expect(french.announcement()).toBe('Deleted Order received, Check stock et Ship');

        const english = create([], { nodes: graph() }).componentInstance;
        english.deleteElements(['a', 'b', 'c']);
        expect(english.announcement()).toBe('Deleted Order received, Check stock, Ship');
    });
});
