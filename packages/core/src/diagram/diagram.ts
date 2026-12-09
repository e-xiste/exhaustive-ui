import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import {
    afterNextRender,
    afterRenderEffect,
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    contentChildren,
    DestroyRef,
    Directive,
    ElementRef,
    inject,
    InjectionToken,
    Injector,
    input,
    model,
    NgModule,
    numberAttribute,
    output,
    signal,
    TemplateRef,
    untracked,
    viewChild,
    ViewEncapsulation
} from '@angular/core';
import { SharedModule } from '@exhaustive-ui/core/api';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { formatMessage, injectLabels, injectLocale } from '@exhaustive-ui/core/config';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import type {
    DiagramConnectEvent,
    DiagramConnection,
    DiagramDirection,
    DiagramEdge,
    DiagramEdgeClickEvent,
    DiagramEdgesChangeEvent,
    DiagramEdgeType,
    DiagramFitViewOptions,
    DiagramFlow,
    DiagramHandlePosition,
    DiagramHandleType,
    DiagramLabels,
    DiagramLayoutOptions,
    DiagramMarker,
    DiagramNode,
    DiagramNodeClickEvent,
    DiagramNodesChangeEvent,
    DiagramNodeTemplateContext,
    DiagramPassThrough,
    DiagramSelectionChangeEvent,
    DiagramViewport,
    DiagramXYPosition
} from '@exhaustive-ui/core/types/diagram';
import { resolveFieldData, uuid } from '@exhaustive-ui/utils';
import { DiagramEdgePath, getDiagramEdgePath, layoutDiagram } from './diagram-layout';
import { DiagramStyle } from './style/diagramstyle';
import { formatList, isEnglishLocale } from '@exhaustive-ui/core/utils';

/**
 * Default texts of Diagram.
 * @group Constants
 */
export const DIAGRAM_DEFAULT_LABELS: DiagramLabels = {
    diagram: 'Diagram',
    node: 'node',
    edge: 'connection',
    nodeInstructions:
        'Arrow keys move the node, Shift with the arrow keys moves it further. Space selects it, Shift and Space adds it to the selection. Delete removes it. Its connection handles follow it in the tab order: Enter on a handle lists the nodes it can connect to.',
    readonlyInstructions: 'Space selects the node.',
    selectedNode: '{0}, selected',
    edges: 'Connections',
    edgeLabel: 'From {0} to {1}',
    edgeLabelWithText: 'From {0} to {1}, {2}',
    handleLabel: 'Connect {0} from its {1} side',
    top: 'top',
    right: 'right',
    bottom: 'bottom',
    left: 'left',
    connectMenu: 'Connect {0} to',
    connectOption: '{0}, {1} side',
    noTarget: 'No node can be connected to {0}',
    connected: 'Connected {0} to {1}',
    invalidConnection: 'This connection is not allowed',
    moved: 'Moved {0} to {1}, {2}',
    movedMany: 'Moved {count, plural, one {# node} other {# nodes}}',
    notMovable: '{0} can not be moved',
    selected: '{0} selected',
    deselected: '{0} deselected',
    deleted: 'Deleted {0}',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    fitView: 'Fit view',
    showOutline: 'Show the list of nodes',
    zoomLevel: 'Zoom {0}%',
    outline: 'Nodes and connections',
    connectsTo: 'Connects to {0}',
    connectsToWithLabel: 'Connects to {0}, {1}',
    noConnection: 'No outgoing connection',
    empty: 'The diagram is empty'
};

const DEFAULT_WIDTH = 160;

const DEFAULT_HEIGHT = 48;

const DIRECTIONS: Record<DiagramHandlePosition, DiagramXYPosition> = {
    top: { x: 0, y: -1 },
    right: { x: 1, y: 0 },
    bottom: { x: 0, y: 1 },
    left: { x: -1, y: 0 }
};

const INTERACTIVE = 'button, a[href], input, select, textarea, label, [contenteditable=""], [contenteditable="true"], [role="button"], [role="slider"], [role="link"], [role="checkbox"], [role="switch"], .p-diagram-nodrag';

type Anchor = DiagramXYPosition & { position: DiagramHandlePosition };

type NodeMeasure = { width: number; height: number; handles: Map<DiagramHandle, DiagramXYPosition> };

type EdgeView = {
    edge: DiagramEdge;
    key: string;
    path: string;
    labelX: number;
    labelY: number;
    type: DiagramEdgeType;
    marker: DiagramMarker;
};

type PointerSession = {
    kind: 'pan' | 'drag' | 'box' | 'connect' | 'pinch';
    pointerId: number;
    startX: number;
    startY: number;
    started: boolean;
    origin: DiagramViewport;
    rect: DOMRect;
    // drag
    node?: DiagramNode;
    ids?: string[];
    origins?: Map<string, DiagramXYPosition>;
    pendingSelect?: () => void;
    // box
    baseSelection?: ReadonlySet<string>;
    // connect
    handle?: DiagramHandle;
    nodeId?: string;
    target?: { nodeId: string; handle: DiagramHandle } | null;
    // pinch
    pointers?: Map<number, DiagramXYPosition>;
    startDistance?: number;
    startMid?: DiagramXYPosition;
    unlisten: (() => void)[];
};

type ConnectMenuOption = { id: string; label: string; connection: DiagramConnection };

type ConnectMenu = { handle: DiagramHandle; nodeId: string; options: ConnectMenuOption[]; active: number; x: number; y: number };

/**
 * Context given to the handles of a node.
 */
interface DiagramNodeContext {
    diagram: Diagram;
    nodeId: string;
}

const DIAGRAM_NODE_CONTEXT = new InjectionToken<DiagramNodeContext>('DIAGRAM_NODE_CONTEXT');

/**
 * Draws the nodes of a type: `<ng-template pDiagramNode="task" let-node>`. Without a type name, or with `default`, it draws the nodes without a type.
 * @group Components
 */
@Directive({
    selector: 'ng-template[pDiagramNode]',
    standalone: true
})
export class DiagramNodeTemplate<T = any> {
    /**
     * Type of the nodes drawn by the template.
     */
    readonly pDiagramNode = input<string | null | undefined>('');

    readonly template = inject<TemplateRef<DiagramNodeTemplateContext<T>>>(TemplateRef);

    static ngTemplateContextGuard<T>(_directive: DiagramNodeTemplate<T>, context: unknown): context is DiagramNodeTemplateContext<T> {
        return true;
    }
}

/**
 * A connection handle of a node, placed in a node template: `<span pDiagramHandle type="source" position="right"></span>`. A source handle starts connections and is reachable with the keyboard, a target handle receives them.
 * @group Components
 */
@Directive({
    selector: '[pDiagramHandle]',
    standalone: true,
    host: {
        '[class]': 'hostClass()',
        '[attr.data-p-diagram-handle]': 'kind()',
        '[attr.data-p-position]': 'position()',
        '[attr.data-p-handle-id]': 'handleId() ?? null',
        '[attr.role]': "focusable() ? 'button' : null",
        '[attr.tabindex]': 'focusable() ? 0 : null',
        '[attr.aria-label]': 'focusable() ? ariaLabelText() : null',
        '[attr.aria-haspopup]': "focusable() ? 'listbox' : null",
        '[attr.aria-expanded]': 'focusable() ? menuOpen() : null',
        '[attr.aria-hidden]': 'focusable() ? null : true',
        '(pointerdown)': 'onPointerDown($event)',
        '(keydown)': 'onKeyDown($event)'
    }
})
export class DiagramHandle {
    /**
     * Type of the handle, as the value of the attribute: `pDiagramHandle="target"`. The type input wins when both are set.
     */
    readonly pDiagramHandle = input<DiagramHandleType | '' | null | undefined>('');
    /**
     * Whether the handle starts connections (source) or receives them (target).
     * @defaultValue 'source'
     */
    readonly type = input<DiagramHandleType | undefined>();
    /**
     * Side of the node where the handle sits, which also gives the direction edges leave or enter it.
     * @defaultValue 'right' for a source, 'left' for a target
     */
    readonly position = input<DiagramHandlePosition | undefined>();
    /**
     * Identifier of the handle, needed when a node has several handles of the same type, referenced by sourceHandle and targetHandle of the edges.
     */
    readonly handleId = input<string | null | undefined>();
    /**
     * Whether connections can start from or end at the handle.
     * @defaultValue true
     */
    readonly connectable = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Accessible name of a source handle, replacing the one built from labels.handleLabel.
     */
    readonly ariaLabel = input<string | undefined>();

    readonly el = inject<ElementRef<HTMLElement>>(ElementRef);

    private readonly context = inject(DIAGRAM_NODE_CONTEXT, { optional: true });

    readonly kind = computed<DiagramHandleType>(() => this.type() ?? (this.pDiagramHandle() || 'source'));

    readonly side = computed<DiagramHandlePosition>(() => this.position() ?? (this.kind() === 'source' ? 'right' : 'left'));

    readonly nodeId = this.context?.nodeId ?? null;

    constructor() {
        const context = this.context;
        if (context) {
            context.diagram.registerHandle(context.nodeId, this);
            inject(DestroyRef).onDestroy(() => context.diagram.unregisterHandle(context.nodeId, this));
        }
    }

    isConnectable(): boolean {
        return !!this.context && this.connectable() && this.context.diagram.nodeConnectable(this.context.nodeId);
    }

    focusable(): boolean {
        return this.kind() === 'source' && this.isConnectable();
    }

    menuOpen(): boolean {
        return this.context?.diagram.connectMenu()?.handle === this;
    }

    ariaLabelText(): string {
        return this.ariaLabel() || (this.context ? this.context.diagram.handleLabel(this.context.nodeId, this) : '');
    }

    hostClass(): string {
        const diagram = this.context?.diagram;
        if (!diagram) return '';
        const value = diagram.cx('handle', { handle: this });
        return Array.isArray(value) ? value.filter(Boolean).join(' ') : (value ?? '');
    }

    onPointerDown(event: PointerEvent) {
        this.context?.diagram.onHandlePointerDown(event, this);
    }

    onKeyDown(event: KeyboardEvent) {
        this.context?.diagram.onHandleKeyDown(event, this);
    }
}

/**
 * Diagram is a node-based flow editor: nodes drawn by templates and connected by edges on a canvas that pans and zooms, for workflows, automations and pipelines, usable with the keyboard and screen readers.
 * @group Components
 */
@Component({
    selector: 'p-diagram',
    standalone: true,
    imports: [NgTemplateOutlet, SharedModule, BindModule, DiagramHandle],
    template: `
        <div
            #viewport
            [class]="cx('viewport')"
            tabindex="-1"
            [style.position]="'relative'"
            [style.overflow]="'clip'"
            [style.width]="'100%'"
            [style.height]="'100%'"
            [style.touch-action]="'none'"
            (pointerdown)="onViewportPointerDown($event)"
            (pointerenter)="pointerInside = true"
            (pointerleave)="pointerInside = false"
            (wheel)="onWheel($event)"
            (keydown)="onViewportKeyDown($event)"
            (focusin)="onFocusIn($event)"
            (scroll)="onViewportScroll($event)"
            [pBind]="ptm('viewport')"
        >
            @if (background() !== 'none') {
                <svg [class]="cx('background')" aria-hidden="true" focusable="false" [style.position]="'absolute'" [style.inset]="0" [style.width]="'100%'" [style.height]="'100%'" [style.pointer-events]="'none'" [pBind]="ptm('background')">
                    <defs>
                        <pattern [attr.id]="uid + '_pattern'" patternUnits="userSpaceOnUse" [attr.x]="pattern().x" [attr.y]="pattern().y" [attr.width]="pattern().size" [attr.height]="pattern().size">
                            @if (background() === 'lines') {
                                <path [attr.d]="'M' + pattern().size + ' 0 L0 0 0 ' + pattern().size" fill="none" stroke="currentColor" stroke-width="1" />
                            } @else {
                                <circle [attr.cx]="pattern().size / 2" [attr.cy]="pattern().size / 2" [attr.r]="pattern().dot" fill="currentColor" />
                            }
                        </pattern>
                    </defs>
                    <rect width="100%" height="100%" [attr.fill]="'url(#' + uid + '_pattern)'" />
                </svg>
            }
            <div [class]="cx('transform')" [style.position]="'absolute'" [style.left]="0" [style.top]="0" [style.transform-origin]="'0 0'" [style.transform]="transform()" [style.--p-diagram-zoom]="viewportValue().zoom" [pBind]="ptm('transform')">
                <div #nodesLayer [class]="cx('nodes')" [style.position]="'absolute'" [style.left]="0" [style.top]="0" [style.z-index]="2" [pBind]="ptm('nodes')">
                    @for (node of nodes(); track node.id) {
                        @let position = positionOf(node);
                        @let context = contexts().get(node.id)!;
                        <div
                            [class]="cx('node', { node, context })"
                            [attr.data-p-node-id]="node.id"
                            [attr.id]="domId(node.id)"
                            role="group"
                            [attr.aria-roledescription]="labelOf('node')"
                            [attr.aria-label]="context.selected ? format(labelOf('selectedNode'), context.label) : context.label"
                            [attr.aria-describedby]="uid + '_instructions'"
                            tabindex="0"
                            [attr.data-p-selected]="context.selected"
                            [style.position]="'absolute'"
                            [style.left]="0"
                            [style.top]="0"
                            [style.transform]="'translate(' + position.x + 'px, ' + position.y + 'px)'"
                            [style.width]="node.width != null ? node.width + 'px' : null"
                            [style.min-width]="node.width != null ? 0 : null"
                            [style.height]="node.height != null ? node.height + 'px' : null"
                            [style.z-index]="context.selected || context.dragging ? 1 : null"
                            (keydown)="onNodeKeyDown($event, node)"
                            [pBind]="ptm('node')"
                        >
                            <ng-container *ngTemplateOutlet="templateOf(node) ?? defaultNode; context: context; injector: nodeInjector(node.id)" />
                        </div>
                    }
                </div>
                <div [class]="cx('edgeLabels')" [style.position]="'absolute'" [style.left]="0" [style.top]="0" [style.z-index]="1" aria-hidden="true">
                    @for (view of edgeViews(); track view.edge.id) {
                        @if (view.edge.label) {
                            <div
                                [class]="cx('edgeLabel', { edge: view.edge })"
                                [attr.data-p-edge-id]="view.edge.id"
                                [style.position]="'absolute'"
                                [style.left]="0"
                                [style.top]="0"
                                [style.transform]="'translate(' + view.labelX + 'px, ' + view.labelY + 'px) translate(-50%, -50%)'"
                                (click)="onEdgeClicked($event, view.edge)"
                                [pBind]="ptm('edgeLabel')"
                            >
                                {{ view.edge.label }}
                            </div>
                        }
                    }
                </div>
                <svg
                    [class]="cx('edges')"
                    role="group"
                    [attr.aria-label]="labelOf('edges')"
                    [style.position]="'absolute'"
                    [style.left]="0"
                    [style.top]="0"
                    [style.width]="'1px'"
                    [style.height]="'1px'"
                    [style.overflow]="'visible'"
                    [style.pointer-events]="'none'"
                    [style.z-index]="0"
                    [pBind]="ptm('edges')"
                >
                    <defs>
                        @for (marker of markers; track marker.id) {
                            <marker [attr.id]="uid + '_' + marker.id" viewBox="-10 -10 20 20" markerUnits="userSpaceOnUse" markerWidth="16" markerHeight="16" refX="0" refY="0" orient="auto-start-reverse">
                                <polyline
                                    [class]="cx('marker', { selected: marker.selected })"
                                    [attr.points]="'-6,-4 0,0 -6,4' + (marker.closed ? ' -6,-4' : '')"
                                    [attr.fill]="marker.closed ? 'currentColor' : 'none'"
                                    stroke="currentColor"
                                    stroke-width="1.5"
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                />
                            </marker>
                        }
                    </defs>
                    @for (view of edgeViews(); track view.edge.id) {
                        @let selected = selectedEdges().has(view.edge.id);
                        <g
                            [class]="cx('edge', { edge: view.edge, selected })"
                            [attr.data-p-edge-id]="view.edge.id"
                            [attr.data-p-selected]="selected"
                            [attr.tabindex]="edgeSelectable(view.edge) ? 0 : null"
                            [attr.role]="edgeSelectable(view.edge) ? 'button' : null"
                            [attr.aria-roledescription]="edgeSelectable(view.edge) ? labelOf('edge') : null"
                            [attr.aria-pressed]="edgeSelectable(view.edge) ? selected : null"
                            [attr.aria-label]="edgeLabel(view.edge)"
                            (keydown)="onEdgeKeyDown($event, view.edge)"
                            (click)="onEdgeClicked($event, view.edge)"
                            [pBind]="ptm('edge')"
                        >
                            <path [class]="cx('edgeInteraction')" [attr.d]="view.path" fill="none" stroke="transparent" stroke-width="20" pointer-events="stroke" />
                            <path [class]="cx('edgePath', { edge: view.edge, selected })" [attr.d]="view.path" fill="none" [attr.marker-end]="markerUrl(view.marker, selected)" [pBind]="ptm('edgePath')" />
                        </g>
                    }
                    @if (connectionPath(); as line) {
                        <path [class]="cx('connectionLine')" [attr.d]="line" fill="none" [pBind]="ptm('connectionLine')" />
                    }
                </svg>
            </div>
            @if (selectionBox(); as box) {
                <div
                    [class]="cx('selectionBox')"
                    aria-hidden="true"
                    [style.position]="'absolute'"
                    [style.left.px]="box.x"
                    [style.top.px]="box.y"
                    [style.width.px]="box.width"
                    [style.height.px]="box.height"
                    [style.pointer-events]="'none'"
                    [pBind]="ptm('selectionBox')"
                ></div>
            }
        </div>
        @if (showControls()) {
            <div [class]="cx('controls')" [pBind]="ptm('controls')">
                <button type="button" [class]="cx('controlButton')" [attr.aria-label]="labelOf('zoomIn')" [attr.title]="labelOf('zoomIn')" [disabled]="viewportValue().zoom >= maxZoom()" (click)="zoomIn(true)" [pBind]="ptm('controlButton')">
                    <svg [class]="cx('controlIcon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M12 5v14M5 12h14" /></svg>
                </button>
                <button type="button" [class]="cx('controlButton')" [attr.aria-label]="labelOf('zoomOut')" [attr.title]="labelOf('zoomOut')" [disabled]="viewportValue().zoom <= minZoom()" (click)="zoomOut(true)" [pBind]="ptm('controlButton')">
                    <svg [class]="cx('controlIcon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M5 12h14" /></svg>
                </button>
                <button type="button" [class]="cx('controlButton')" [attr.aria-label]="labelOf('fitView')" [attr.title]="labelOf('fitView')" (click)="fitView(); announceZoom()" [pBind]="ptm('controlButton')">
                    <svg [class]="cx('controlIcon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                        <path d="M4 9V5a1 1 0 0 1 1-1h4M15 4h4a1 1 0 0 1 1 1v4M20 15v4a1 1 0 0 1-1 1h-4M9 20H5a1 1 0 0 1-1-1v-4" />
                    </svg>
                </button>
                <button
                    type="button"
                    [class]="cx('controlButton')"
                    [attr.aria-label]="labelOf('showOutline')"
                    [attr.title]="labelOf('showOutline')"
                    [attr.aria-pressed]="outlineVisible()"
                    [attr.aria-controls]="uid + '_outline'"
                    (click)="outlineVisible.set(!outlineVisible())"
                    [pBind]="ptm('controlButton')"
                >
                    <svg [class]="cx('controlIcon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false">
                        <path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" />
                    </svg>
                </button>
            </div>
        }
        @if (showMinimap()) {
            <svg [class]="cx('minimap')" aria-hidden="true" focusable="false" [attr.viewBox]="minimap().viewBox" preserveAspectRatio="xMidYMid meet" (pointerdown)="onMinimapPointerDown($event)" [pBind]="ptm('minimap')">
                @for (rect of minimap().nodes; track rect.id) {
                    <rect [class]="cx('minimapNode', { selected: rect.selected })" [attr.x]="rect.x" [attr.y]="rect.y" [attr.width]="rect.width" [attr.height]="rect.height" [attr.rx]="minimap().unit * 2" />
                }
                <path [class]="cx('minimapMask')" fill-rule="evenodd" [attr.d]="minimap().mask" />
            </svg>
        }
        @if (connectMenu(); as menu) {
            <div
                #menuEl
                [class]="cx('connectMenu')"
                role="listbox"
                tabindex="-1"
                [attr.id]="uid + '_menu'"
                [attr.aria-label]="format(labelOf('connectMenu'), labelOfId(menu.nodeId))"
                [attr.aria-activedescendant]="menu.options.length ? uid + '_option_' + menu.active : null"
                [style.position]="'absolute'"
                [style.left.px]="menu.x"
                [style.top.px]="menu.y"
                (keydown)="onMenuKeyDown($event)"
                (focusout)="onMenuFocusOut($event)"
                [pBind]="ptm('connectMenu')"
            >
                @for (option of menu.options; track option.id; let index = $index) {
                    <div
                        [class]="cx('connectOption', { active: index === menu.active })"
                        role="option"
                        [attr.id]="uid + '_option_' + index"
                        [attr.aria-selected]="index === menu.active"
                        (pointerdown)="$event.preventDefault()"
                        (click)="chooseOption(index)"
                        [pBind]="ptm('connectOption')"
                    >
                        {{ option.label }}
                    </div>
                }
            </div>
        }
        <div [attr.id]="uid + '_outline'" [class]="outlineVisible() ? cx('outline') : 'p-hidden-accessible'" [pBind]="ptm('outline')">
            <ul [attr.aria-label]="labelOf('outline')">
                @for (entry of outline(); track entry.id) {
                    <li>
                        {{ entry.label }}
                        <ul>
                            @for (link of entry.links; track link.id) {
                                <li>{{ link.text }}</li>
                            } @empty {
                                <li>{{ labelOf('noConnection') }}</li>
                            }
                        </ul>
                    </li>
                } @empty {
                    <li>{{ labelOf('empty') }}</li>
                }
            </ul>
        </div>
        <span class="p-hidden-accessible" [attr.id]="uid + '_instructions'">{{ isReadonly() ? labelOf('readonlyInstructions') : labelOf('nodeInstructions') }}</span>
        <span class="p-hidden-accessible" aria-live="polite" aria-atomic="true">{{ announcement() }}</span>
        <ng-template #defaultNode let-label="label">
            <span pDiagramHandle type="target" [position]="direction() === 'vertical' ? 'top' : 'left'"></span>
            <span [class]="cx('nodeLabel')">{{ label }}</span>
            <span pDiagramHandle type="source" [position]="direction() === 'vertical' ? 'bottom' : 'right'"></span>
        </ng-template>
    `,
    providers: [DiagramStyle, { provide: PARENT_INSTANCE, useExisting: Diagram }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[attr.data-p]': 'dataP()',
        role: 'group',
        '[attr.aria-label]': "ariaLabelledBy() ? null : ariaLabel() || labelOf('diagram')",
        '[attr.aria-labelledby]': 'ariaLabelledBy()',
        '[style.position]': "'relative'",
        '(document:keydown)': 'onDocumentKeyDown($event)',
        '(document:keyup)': 'onDocumentKeyUp($event)'
    },
    hostDirectives: [Bind]
})
export class Diagram<T = any> extends BaseComponent<DiagramPassThrough> {
    componentName = 'Diagram';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(DiagramStyle);

    /** Locale of the plural forms of the texts: the locale of the configuration, then `LOCALE_ID`. */
    private readonly textLocale = injectLocale();

    /** Fills the `{0}`, `{1}`... placeholders of a text with the values. */
    readonly format = (text: string, ...values: (string | number)[]): string => formatMessage(text, values, this.textLocale());

    readonly markers = [
        { id: 'arrow', closed: false, selected: false },
        { id: 'arrow_selected', closed: false, selected: true },
        { id: 'arrowclosed', closed: true, selected: false },
        { id: 'arrowclosed_selected', closed: true, selected: true }
    ];

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));

        // measures the nodes and their handles after each render, in the browser only
        afterRenderEffect({
            mixedReadWrite: () => {
                this.nodes();
                this.handlesVersion();
                untracked(() => this.measure());
            }
        });
    }

    onAfterViewInit() {
        if (!isPlatformBrowser(this.platformId) || typeof ResizeObserver === 'undefined') {
            return;
        }
        const viewport = this.viewportViewChild()?.nativeElement;
        this.resizeObserver = new ResizeObserver((entries) => {
            let measured = false;
            for (const entry of entries) {
                const target = entry.target as HTMLElement;
                if (target === viewport) {
                    const width = Math.round(target.clientWidth);
                    const height = Math.round(target.clientHeight);
                    const size = this.size();
                    if (!size || size.width !== width || size.height !== height) this.size.set({ width, height });
                    this.maybeFit();
                } else if (target.dataset['pNodeId'] != null) {
                    this.dirty.add(target.dataset['pNodeId']);
                    measured = true;
                }
            }
            if (measured) this.measure();
        });
        if (viewport) this.resizeObserver.observe(viewport);
        this.measure();
    }

    onDestroy() {
        this.resizeObserver?.disconnect();
        this.resizeObserver = undefined;
        this.endSession();
        this.touches.clear();
    }

    /******************** Inputs ********************/

    /**
     * Nodes of the diagram. The diagram updates it with a new array when the user moves or deletes nodes, so it can be bound two-way with `[(nodes)]`.
     * @defaultValue []
     * @group Props
     */
    readonly nodes = model<DiagramNode<T>[]>([]);
    /**
     * Edges of the diagram. The diagram updates it with a new array when the user connects nodes or deletes edges, so it can be bound two-way with `[(edges)]`.
     * @defaultValue []
     * @group Props
     */
    readonly edges = model<DiagramEdge[]>([]);
    /**
     * Position and zoom of the viewport, bound two-way with `[(viewport)]` to save or restore it.
     * @defaultValue { x: 0, y: 0, zoom: 1 }
     * @group Props
     */
    readonly viewport = model<DiagramViewport>({ x: 0, y: 0, zoom: 1 });
    /**
     * Smallest zoom.
     * @defaultValue 0.2
     * @group Props
     */
    readonly minZoom = input<number, unknown>(0.2, { transform: (value: unknown) => Math.max(0.01, numberAttribute(value, 0.2)) });
    /**
     * Largest zoom.
     * @defaultValue 2
     * @group Props
     */
    readonly maxZoom = input<number, unknown>(2, { transform: (value: unknown) => Math.max(0.01, numberAttribute(value, 2)) });
    /**
     * Whether the mouse wheel zooms. By default, the wheel scrolls the page, and Ctrl or ⌘ with the wheel, or a pinch, zooms.
     * @defaultValue false
     * @group Props
     */
    readonly zoomOnScroll = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether dragging the background pans the diagram. Space and drag always pans.
     * @defaultValue true
     * @group Props
     */
    readonly panOnDrag = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether dragged nodes snap to a grid of snapGrid pixels.
     * @defaultValue false
     * @group Props
     */
    readonly snapToGrid = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Size of the snap grid, in pixels.
     * @defaultValue 20
     * @group Props
     */
    readonly snapGrid = input<number, unknown>(20, { transform: (value: unknown) => Math.max(1, numberAttribute(value, 20)) });
    /**
     * Pattern of the background.
     * @defaultValue 'dots'
     * @group Props
     */
    readonly background = input<'dots' | 'lines' | 'none'>('dots');
    /**
     * Space between the dots or lines of the background, in pixels at zoom 1.
     * @defaultValue 20
     * @group Props
     */
    readonly backgroundGap = input<number, unknown>(20, { transform: (value: unknown) => Math.max(4, numberAttribute(value, 20)) });
    /**
     * Whether the zoom controls are shown.
     * @defaultValue true
     * @group Props
     */
    readonly showControls = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the minimap is shown.
     * @defaultValue false
     * @group Props
     */
    readonly showMinimap = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether the view fits the nodes once they are measured, after the first render.
     * @defaultValue false
     * @group Props
     */
    readonly fitViewOnInit = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether the diagram can only be viewed: nodes can not be moved, connected or deleted. Panning, zooming and selection still work.
     * @defaultValue false
     * @group Props
     */
    readonly readonly = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether the nodes can be moved.
     * @defaultValue true
     * @group Props
     */
    readonly nodesDraggable = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the nodes can be connected.
     * @defaultValue true
     * @group Props
     */
    readonly nodesConnectable = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the nodes and edges can be selected.
     * @defaultValue true
     * @group Props
     */
    readonly elementsSelectable = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the Delete and Backspace keys delete the selection.
     * @defaultValue true
     * @group Props
     */
    readonly deletable = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Shape of the edges without a type, and of the line drawn while connecting.
     * @defaultValue 'bezier'
     * @group Props
     */
    readonly defaultEdgeType = input<DiagramEdgeType>('bezier');
    /**
     * Marker at the end of the edges without a markerEnd.
     * @defaultValue 'arrowclosed'
     * @group Props
     */
    readonly defaultMarkerEnd = input<DiagramMarker>('arrowclosed');
    /**
     * Whether a connection made by the user adds an edge to edges. Turn it off to add the edge yourself from onConnect.
     * @defaultValue true
     * @group Props
     */
    readonly autoConnect = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Tells whether a connection is allowed, on top of the built-in rules: no connection of a node to itself and no duplicate edge. Refused targets are not offered in the connect menu and show as invalid while dragging.
     * @group Props
     */
    readonly isValidConnection = input<((connection: DiagramConnection) => boolean) | undefined>();
    /**
     * Name of the field, or a function, that gives the name of a node: shown by the default node, used as its accessible name, in the announcements and in the text alternative.
     * @defaultValue 'data.label'
     * @group Props
     */
    readonly nodeLabel = input<string | ((node: DiagramNode<T>) => string)>('data.label');
    /**
     * Direction of the flow: the sides of the handles of the default node, and the default of the layout method.
     * @defaultValue 'horizontal'
     * @group Props
     */
    readonly direction = input<DiagramDirection>('horizontal');
    /**
     * Distance a node moves with an arrow key, in pixels; Shift multiplies it by 5. With snapToGrid, a step is the snap grid.
     * @defaultValue 10
     * @group Props
     */
    readonly keyboardStep = input<number, unknown>(10, { transform: (value: unknown) => Math.max(1, numberAttribute(value, 10)) });
    /**
     * Texts of the component. They win over the `diagram` section of the translation; missing keys keep the translated or default text.
     * @group Props
     */
    readonly labels = input<Partial<DiagramLabels> | undefined>();
    /**
     * Accessible name of the diagram.
     * @group Props
     */
    readonly ariaLabel = input<string | undefined>();
    /**
     * Identifier of the element that labels the diagram.
     * @group Props
     */
    readonly ariaLabelledBy = input<string | undefined>();

    /******************** Outputs ********************/

    /**
     * Callback to invoke when nodes are moved, removed or laid out, after nodes is updated.
     * @param {DiagramNodesChangeEvent} event - Custom nodes change event.
     * @group Emits
     */
    readonly onNodesChange = output<DiagramNodesChangeEvent<T>>();
    /**
     * Callback to invoke when edges are added or removed, after edges is updated.
     * @param {DiagramEdgesChangeEvent} event - Custom edges change event.
     * @group Emits
     */
    readonly onEdgesChange = output<DiagramEdgesChangeEvent>();
    /**
     * Callback to invoke when the user connects two nodes, with the pointer or the keyboard.
     * @param {DiagramConnectEvent} event - Custom connect event.
     * @group Emits
     */
    readonly onConnect = output<DiagramConnectEvent>();
    /**
     * Callback to invoke when a node is clicked without being dragged.
     * @param {DiagramNodeClickEvent} event - Custom node click event.
     * @group Emits
     */
    readonly onNodeClick = output<DiagramNodeClickEvent<T>>();
    /**
     * Callback to invoke when an edge or its label is clicked.
     * @param {DiagramEdgeClickEvent} event - Custom edge click event.
     * @group Emits
     */
    readonly onEdgeClick = output<DiagramEdgeClickEvent>();
    /**
     * Callback to invoke when the selected nodes or edges change.
     * @param {DiagramSelectionChangeEvent} event - Custom selection change event.
     * @group Emits
     */
    readonly onSelectionChange = output<DiagramSelectionChangeEvent<T>>();
    /**
     * Callback to invoke when a pan or a zoom ends, or a method changes the viewport.
     * @param {DiagramViewport} event - The viewport.
     * @group Emits
     */
    readonly onViewportChange = output<DiagramViewport>();

    /******************** Templates ********************/

    readonly nodeTemplates = contentChildren(DiagramNodeTemplate, { descendants: false });

    readonly templatesByType = computed(() => {
        const map = new Map<string, TemplateRef<DiagramNodeTemplateContext<T>>>();
        for (const directive of this.nodeTemplates()) {
            map.set(directive.pDiagramNode() || 'default', directive.template);
        }
        return map;
    });

    /******************** State ********************/

    readonly viewportViewChild = viewChild<ElementRef<HTMLElement>>('viewport');

    readonly nodesLayerViewChild = viewChild<ElementRef<HTMLElement>>('nodesLayer');

    readonly menuViewChild = viewChild<ElementRef<HTMLElement>>('menuEl');

    readonly uid = uuid('pn_id_');

    readonly selectedNodes = signal<ReadonlySet<string>>(new Set());

    readonly selectedEdges = signal<ReadonlySet<string>>(new Set());

    /**
     * Positions of the nodes being dragged, before they are committed.
     */
    readonly dragPositions = signal<ReadonlyMap<string, DiagramXYPosition> | null>(null);

    readonly measures = signal<ReadonlyMap<string, NodeMeasure>>(new Map());

    readonly handlesVersion = signal(0);

    readonly size = signal<{ width: number; height: number } | null>(null);

    readonly connecting = signal<{ from: Anchor; to: DiagramXYPosition; handle: DiagramHandle; target: DiagramHandle | null; valid: boolean | null } | null>(null);

    readonly selectionBox = signal<{ x: number; y: number; width: number; height: number } | null>(null);

    readonly connectMenu = signal<ConnectMenu | null>(null);

    readonly outlineVisible = signal(false);

    readonly announcement = signal('');

    readonly panning = signal(false);

    readonly spacePan = signal(false);

    /**
     * The texts in use: the `labels` input, then the `diagram` section of the translation, then the English defaults.
     */
    readonly mergedLabels = injectLabels<DiagramLabels>('diagram', DIAGRAM_DEFAULT_LABELS, this.labels);

    readonly viewportValue = computed<DiagramViewport>(() => {
        const value = this.viewport();
        const zoom = Number.isFinite(value?.zoom) && value.zoom > 0 ? value.zoom : 1;
        return { x: Number.isFinite(value?.x) ? value.x : 0, y: Number.isFinite(value?.y) ? value.y : 0, zoom };
    });

    readonly transform = computed(() => {
        const { x, y, zoom } = this.viewportValue();
        return `translate(${x}px, ${y}px) scale(${zoom})`;
    });

    readonly pattern = computed(() => {
        const { x, y, zoom } = this.viewportValue();
        const size = this.backgroundGap() * zoom;
        return { x: x - size / 2, y: y - size / 2, size, dot: Math.max(0.5, Math.min(1.5, zoom)) };
    });

    readonly isReadonly = computed(() => this.readonly());

    readonly nodeById = computed(() => new Map((this.nodes() ?? []).map((node) => [node.id, node])));

    /**
     * Template contexts by node, rebuilt when the nodes, the selection or the drag change, not on every pointer move.
     */
    readonly contexts = computed(() => {
        const selected = this.selectedNodes();
        const dragging = this.draggingIds();
        const map = new Map<string, DiagramNodeTemplateContext<T>>();
        for (const node of this.nodes() ?? []) {
            map.set(node.id, { $implicit: node, node, data: node.data, selected: selected.has(node.id), dragging: dragging.has(node.id), label: this.labelOfNode(node) });
        }
        return map;
    });

    readonly draggingIds = signal<ReadonlySet<string>>(new Set());

    readonly edgeViews = computed<EdgeView[]>(() => {
        this.handlesVersion();
        const nodes = this.nodeById();
        const measures = this.measures();
        this.dragPositions();
        const defaultType = this.defaultEdgeType();
        const defaultMarker = this.defaultMarkerEnd();
        const cache = this.edgeCache;
        const next = new Map<string, EdgeView>();
        const views: EdgeView[] = [];
        for (const edge of this.edges() ?? []) {
            if (!nodes.has(edge.source) || !nodes.has(edge.target)) continue;
            const source = this.anchorOf(edge.source, 'source', edge.sourceHandle, measures);
            const target = this.anchorOf(edge.target, 'target', edge.targetHandle, measures);
            if (!source || !target) continue;
            const type = edge.type ?? defaultType;
            const marker = edge.markerEnd ?? defaultMarker;
            const key = `${type}|${source.x},${source.y},${source.position}|${target.x},${target.y},${target.position}`;
            const previous = cache.get(edge.id);
            let view: EdgeView;
            if (previous && previous.key === key && previous.edge === edge && previous.marker === marker) {
                // only the edges whose ends moved get a new path
                view = previous;
            } else {
                const geometry: DiagramEdgePath = previous && previous.key === key ? previous : getDiagramEdgePath(type, source, source.position, target, target.position);
                view = { edge, key, path: geometry.path, labelX: geometry.labelX, labelY: geometry.labelY, type, marker };
            }
            next.set(edge.id, view);
            views.push(view);
        }
        this.edgeCache = next;
        return views;
    });

    readonly connectionPath = computed(() => {
        const connecting = this.connecting();
        if (!connecting) return null;
        const to = connecting.target && connecting.valid ? this.anchorOfHandle(connecting.target) : null;
        const fromType = connecting.handle.kind();
        const toPosition: DiagramHandlePosition = to?.position ?? this.oppositeSide(connecting.from.position);
        const end = to ?? connecting.to;
        return fromType === 'source'
            ? getDiagramEdgePath(this.defaultEdgeType(), connecting.from, connecting.from.position, end, toPosition).path
            : getDiagramEdgePath(this.defaultEdgeType(), end, toPosition, connecting.from, connecting.from.position).path;
    });

    readonly outline = computed(() => {
        const nodes = this.nodes() ?? [];
        const byId = this.nodeById();
        const outgoing = new Map<string, { id: string; text: string }[]>();
        for (const edge of this.edges() ?? []) {
            const target = byId.get(edge.target);
            if (!byId.has(edge.source) || !target) continue;
            const name = this.labelOfNode(target);
            const text = edge.label ? this.format(this.labelOf('connectsToWithLabel'), name, edge.label) : this.format(this.labelOf('connectsTo'), name);
            const list = outgoing.get(edge.source) ?? [];
            list.push({ id: edge.id, text });
            outgoing.set(edge.source, list);
        }
        return nodes.map((node) => ({ id: node.id, label: this.labelOfNode(node), links: outgoing.get(node.id) ?? [] }));
    });

    readonly minimap = computed(() => {
        const nodes = this.nodes() ?? [];
        const measures = this.measures();
        const drag = this.dragPositions();
        const { x, y, zoom } = this.viewportValue();
        const size = this.size() ?? { width: 0, height: 0 };
        const selected = this.selectedNodes();
        const view = { x: -x / zoom, y: -y / zoom, width: size.width / zoom, height: size.height / zoom };
        let minX = view.x;
        let minY = view.y;
        let maxX = view.x + view.width;
        let maxY = view.y + view.height;
        const rects = nodes.map((node) => {
            const position = drag?.get(node.id) ?? node.position ?? { x: 0, y: 0 };
            const measure = measures.get(node.id);
            const width = node.width ?? measure?.width ?? DEFAULT_WIDTH;
            const height = node.height ?? measure?.height ?? DEFAULT_HEIGHT;
            minX = Math.min(minX, position.x);
            minY = Math.min(minY, position.y);
            maxX = Math.max(maxX, position.x + width);
            maxY = Math.max(maxY, position.y + height);
            return { id: node.id, x: position.x, y: position.y, width, height, selected: selected.has(node.id) };
        });
        const pad = Math.max(maxX - minX, maxY - minY) * 0.05 + 10;
        const box = { x: minX - pad, y: minY - pad, width: maxX - minX + pad * 2, height: maxY - minY + pad * 2 };
        const mask = `M${box.x},${box.y} h${box.width} v${box.height} h${-box.width} Z M${view.x},${view.y} v${view.height} h${view.width} v${-view.height} Z`;
        return { viewBox: `${box.x} ${box.y} ${box.width} ${box.height}`, nodes: rects, mask, unit: Math.max(box.width, box.height) / 200, box };
    });

    readonly dataP = computed(() =>
        this.cn({
            readonly: this.isReadonly(),
            panning: this.panning(),
            connecting: !!this.connecting()
        })
    );

    pointerInside = false;

    private resizeObserver?: ResizeObserver;

    private session?: PointerSession;

    private readonly touches = new Map<number, DiagramXYPosition>();

    private readonly handleRegistry = new Map<string, DiagramHandle[]>();

    private readonly handleElements = new Map<Element, DiagramHandle>();

    private readonly injectors = new Map<string, Injector>();

    private readonly observed = new Set<Element>();

    private readonly dirty = new Set<string>();

    private edgeCache = new Map<string, EdgeView>();

    private handlesScheduled = false;

    private fitted = false;

    private announceToggle = false;

    private domIds = new Map<string, string>();

    private idCounter = 0;

    /******************** Labels ********************/

    labelOf(key: keyof DiagramLabels): string {
        return this.mergedLabels()[key];
    }

    labelOfNode(node: DiagramNode<T>): string {
        const field = this.nodeLabel();
        const value = typeof field === 'function' ? field(node) : resolveFieldData(node, field);
        return value == null || value === '' ? String(node.id) : String(value);
    }

    labelOfId(id: string): string {
        const node = this.nodeById().get(id);
        return node ? this.labelOfNode(node) : id;
    }

    edgeLabel(edge: DiagramEdge): string {
        const source = this.labelOfId(edge.source);
        const target = this.labelOfId(edge.target);
        return edge.label ? this.format(this.labelOf('edgeLabelWithText'), source, target, edge.label) : this.format(this.labelOf('edgeLabel'), source, target);
    }

    handleLabel(nodeId: string, handle: DiagramHandle): string {
        return this.format(this.labelOf('handleLabel'), this.labelOfId(nodeId), this.labelOf(handle.side()));
    }

    /******************** Template helpers ********************/

    domId(id: string): string {
        let domId = this.domIds.get(id);
        if (!domId) {
            domId = `${this.uid}_node_${++this.idCounter}`;
            this.domIds.set(id, domId);
        }
        return domId;
    }

    positionOf(node: DiagramNode<T>): DiagramXYPosition {
        return this.dragPositions()?.get(node.id) ?? node.position ?? { x: 0, y: 0 };
    }

    templateOf(node: DiagramNode<T>): TemplateRef<DiagramNodeTemplateContext<T>> | null {
        const templates = this.templatesByType();
        return templates.get(node.type || 'default') ?? templates.get('default') ?? null;
    }

    isDefaultNode(node: DiagramNode<T>): boolean {
        return !this.templateOf(node);
    }

    nodeInjector(id: string): Injector {
        let injector = this.injectors.get(id);
        if (!injector) {
            injector = Injector.create({ providers: [{ provide: DIAGRAM_NODE_CONTEXT, useValue: { diagram: this, nodeId: id } }], parent: this.injector });
            this.injectors.set(id, injector);
        }
        return injector;
    }

    markerUrl(marker: DiagramMarker, selected: boolean): string | null {
        return marker === 'none' ? null : `url(#${this.uid}_${marker}${selected ? '_selected' : ''})`;
    }

    canDrag(node: DiagramNode<T>): boolean {
        return !this.isReadonly() && this.nodesDraggable() && node.draggable !== false;
    }

    nodeSelectable(node: DiagramNode<T>): boolean {
        return this.elementsSelectable() && node.selectable !== false;
    }

    edgeSelectable(edge: DiagramEdge): boolean {
        return this.elementsSelectable() && edge.selectable !== false;
    }

    nodeConnectable(id: string): boolean {
        const node = this.nodeById().get(id);
        return !!node && !this.isReadonly() && this.nodesConnectable() && node.connectable !== false;
    }

    handleState(handle: DiagramHandle): 'valid' | 'invalid' | null {
        const connecting = this.connecting();
        if (!connecting || connecting.target !== handle) return null;
        return connecting.valid ? 'valid' : 'invalid';
    }

    /******************** Handles ********************/

    registerHandle(nodeId: string, handle: DiagramHandle) {
        const list = this.handleRegistry.get(nodeId) ?? [];
        list.push(handle);
        this.handleRegistry.set(nodeId, list);
        this.handleElements.set(handle.el.nativeElement, handle);
        this.dirty.add(nodeId);
        this.scheduleHandles();
    }

    unregisterHandle(nodeId: string, handle: DiagramHandle) {
        const list = this.handleRegistry.get(nodeId);
        if (list) {
            const next = list.filter((other) => other !== handle);
            if (next.length) this.handleRegistry.set(nodeId, next);
            else this.handleRegistry.delete(nodeId);
        }
        this.handleElements.delete(handle.el.nativeElement);
        if (this.connectMenu()?.handle === handle) this.connectMenu.set(null);
        this.scheduleHandles();
    }

    /**
     * Handles are registered while the nodes render: the edges learn about them right after, not during the render.
     */
    private scheduleHandles() {
        if (this.handlesScheduled) return;
        this.handlesScheduled = true;
        queueMicrotask(() => {
            this.handlesScheduled = false;
            this.handlesVersion.update((version) => version + 1);
        });
    }

    handlesOf(nodeId: string, type?: DiagramHandleType): DiagramHandle[] {
        const list = this.handleRegistry.get(nodeId) ?? [];
        return type ? list.filter((handle) => handle.kind() === type) : list;
    }

    private oppositeSide(side: DiagramHandlePosition): DiagramHandlePosition {
        return side === 'left' ? 'right' : side === 'right' ? 'left' : side === 'top' ? 'bottom' : 'top';
    }

    private defaultSide(type: DiagramHandleType): DiagramHandlePosition {
        const vertical = this.direction() === 'vertical';
        return type === 'source' ? (vertical ? 'bottom' : 'right') : vertical ? 'top' : 'left';
    }

    private sizeOf(node: DiagramNode<T>, measures: ReadonlyMap<string, NodeMeasure> = this.measures()) {
        const measure = measures.get(node.id);
        return { width: node.width ?? measure?.width ?? DEFAULT_WIDTH, height: node.height ?? measure?.height ?? DEFAULT_HEIGHT };
    }

    private sideAnchor(node: DiagramNode<T>, side: DiagramHandlePosition, measures: ReadonlyMap<string, NodeMeasure>): Anchor {
        const position = this.positionOf(node);
        const { width, height } = this.sizeOf(node, measures);
        switch (side) {
            case 'top':
                return { x: position.x + width / 2, y: position.y, position: side };
            case 'bottom':
                return { x: position.x + width / 2, y: position.y + height, position: side };
            case 'left':
                return { x: position.x, y: position.y + height / 2, position: side };
            default:
                return { x: position.x + width, y: position.y + height / 2, position: side };
        }
    }

    private anchorOf(nodeId: string, type: DiagramHandleType, handleId: string | null | undefined, measures: ReadonlyMap<string, NodeMeasure>): Anchor | null {
        const node = this.nodeById().get(nodeId);
        if (!node) return null;
        const handles = this.handlesOf(nodeId, type);
        const handle = (handleId != null ? handles.find((other) => other.handleId() === handleId) : undefined) ?? handles[0];
        if (!handle) return this.sideAnchor(node, this.defaultSide(type), measures);
        return this.handleAnchor(node, handle, measures);
    }

    private handleAnchor(node: DiagramNode<T>, handle: DiagramHandle, measures: ReadonlyMap<string, NodeMeasure>): Anchor {
        const offset = measures.get(node.id)?.handles.get(handle);
        if (!offset) return this.sideAnchor(node, handle.side(), measures);
        const position = this.positionOf(node);
        return { x: position.x + offset.x, y: position.y + offset.y, position: handle.side() };
    }

    anchorOfHandle(handle: DiagramHandle): Anchor | null {
        const node = handle.nodeId != null ? this.nodeById().get(handle.nodeId) : undefined;
        return node ? this.handleAnchor(node, handle, this.measures()) : null;
    }

    /******************** Measure ********************/

    private measure() {
        if (!isPlatformBrowser(this.platformId)) return;
        const layer = this.nodesLayerViewChild()?.nativeElement;
        if (!layer) return;
        const zoom = this.viewportValue().zoom;
        const current = this.measures();
        let next: Map<string, NodeMeasure> | null = null;
        const seen = new Set<Element>();
        for (const element of Array.from(layer.children) as HTMLElement[]) {
            const id = element.dataset['pNodeId'];
            if (id == null) continue;
            seen.add(element);
            if (!this.observed.has(element)) {
                this.observed.add(element);
                this.resizeObserver?.observe(element);
                this.dirty.add(id);
            }
            if (!this.dirty.has(id) && current.has(id)) continue;
            this.dirty.delete(id);
            const width = element.offsetWidth;
            const height = element.offsetHeight;
            const rect = element.getBoundingClientRect();
            const ratio = rect.width > 0 ? width / rect.width : 1 / zoom;
            const handles = new Map<DiagramHandle, DiagramXYPosition>();
            for (const handle of this.handlesOf(id)) {
                const box = handle.el.nativeElement.getBoundingClientRect();
                if (!box.width && !box.height) continue;
                const direction = DIRECTIONS[handle.side()];
                const half = (direction.x ? box.width : box.height) / 2;
                // the edge starts at the outer edge of the handle, on its side
                handles.set(handle, {
                    x: (box.left + box.width / 2 - rect.left) * ratio + direction.x * half * ratio,
                    y: (box.top + box.height / 2 - rect.top) * ratio + direction.y * half * ratio
                });
            }
            const previous = current.get(id);
            if (previous && previous.width === width && previous.height === height && this.sameHandles(previous.handles, handles)) continue;
            next ??= new Map(current);
            next.set(id, { width, height, handles });
        }
        for (const element of [...this.observed]) {
            if (!seen.has(element)) {
                this.observed.delete(element);
                this.resizeObserver?.unobserve(element);
            }
        }
        const ids = this.nodeById();
        for (const id of current.keys()) {
            if (!ids.has(id)) {
                next ??= new Map(current);
                next.delete(id);
                this.injectors.delete(id);
                this.domIds.delete(id);
            }
        }
        if (next) this.measures.set(next);
        this.maybeFit();
    }

    private maybeFit() {
        if (this.fitViewOnInit() && !this.fitted && this.viewportSize().width && (this.nodes() ?? []).length) {
            this.fitted = true;
            this.fitView();
        }
    }

    private sameHandles(a: Map<DiagramHandle, DiagramXYPosition>, b: Map<DiagramHandle, DiagramXYPosition>): boolean {
        if (a.size !== b.size) return false;
        for (const [handle, point] of a) {
            const other = b.get(handle);
            if (!other || Math.abs(other.x - point.x) > 0.5 || Math.abs(other.y - point.y) > 0.5) return false;
        }
        return true;
    }

    /******************** Viewport ********************/

    private clampZoom(zoom: number): number {
        const min = Math.min(this.minZoom(), this.maxZoom());
        const max = Math.max(this.minZoom(), this.maxZoom());
        return Math.min(max, Math.max(min, zoom));
    }

    private viewportSize(): { width: number; height: number } {
        const element = this.viewportViewChild()?.nativeElement;
        if (element && element.clientWidth) return { width: element.clientWidth, height: element.clientHeight };
        return this.size() ?? { width: 0, height: 0 };
    }

    private setViewportValue(next: DiagramViewport, emit: boolean) {
        const current = this.viewportValue();
        const value = { x: next.x, y: next.y, zoom: this.clampZoom(next.zoom) };
        if (value.x !== current.x || value.y !== current.y || value.zoom !== current.zoom) {
            this.viewport.set(value);
        }
        if (emit) this.onViewportChange.emit(this.viewportValue());
    }

    private zoomAround(point: DiagramXYPosition, zoom: number, emit: boolean) {
        const current = this.viewportValue();
        const next = this.clampZoom(zoom);
        const ratio = next / current.zoom;
        this.setViewportValue({ x: point.x - (point.x - current.x) * ratio, y: point.y - (point.y - current.y) * ratio, zoom: next }, emit);
    }

    private zoomBy(factor: number) {
        const { width, height } = this.viewportSize();
        this.zoomAround({ x: width / 2, y: height / 2 }, this.viewportValue().zoom * factor, true);
    }

    /**
     * Zooms in by 20%, around the center of the view.
     * @group Method
     */
    zoomIn(announce = false) {
        this.zoomBy(1.2);
        if (announce) this.announceZoom();
    }

    /**
     * Zooms out by 20%, around the center of the view.
     * @group Method
     */
    zoomOut(announce = false) {
        this.zoomBy(1 / 1.2);
        if (announce) this.announceZoom();
    }

    /**
     * Sets the zoom, around the center of the view.
     * @param {number} zoom - zoom factor, 1 for 100%.
     * @group Method
     */
    zoomTo(zoom: number) {
        const { width, height } = this.viewportSize();
        this.zoomAround({ x: width / 2, y: height / 2 }, zoom, true);
    }

    /**
     * Sets the position and zoom of the viewport.
     * @param {DiagramViewport} viewport - the new viewport.
     * @group Method
     */
    setViewport(viewport: DiagramViewport) {
        this.setViewportValue(viewport, true);
    }

    /**
     * Centers the view on a point of the diagram.
     * @param {number} x - horizontal coordinate in the diagram.
     * @param {number} y - vertical coordinate in the diagram.
     * @param {number} zoom - new zoom, the current one by default.
     * @group Method
     */
    setCenter(x: number, y: number, zoom?: number) {
        const { width, height } = this.viewportSize();
        const next = this.clampZoom(zoom ?? this.viewportValue().zoom);
        this.setViewportValue({ x: width / 2 - x * next, y: height / 2 - y * next, zoom: next }, true);
    }

    /**
     * Zooms and pans so that the nodes fit in the view.
     * @param {DiagramFitViewOptions} options - padding, largest zoom and nodes to fit.
     * @group Method
     */
    fitView(options: DiagramFitViewOptions = {}) {
        const { width, height } = this.viewportSize();
        const ids = options.nodes ? new Set(options.nodes) : null;
        const nodes = (this.nodes() ?? []).filter((node) => !ids || ids.has(node.id));
        if (!width || !height || !nodes.length) return;
        const bounds = this.boundsOf(nodes);
        const padding = Math.max(0, options.padding ?? 0.1);
        const zoom = this.clampZoom(Math.min((width * (1 - padding * 2)) / Math.max(1, bounds.width), (height * (1 - padding * 2)) / Math.max(1, bounds.height), options.maxZoom ?? 1));
        this.setViewportValue({ x: width / 2 - (bounds.x + bounds.width / 2) * zoom, y: height / 2 - (bounds.y + bounds.height / 2) * zoom, zoom }, true);
    }

    private boundsOf(nodes: DiagramNode<T>[]) {
        let minX = Infinity;
        let minY = Infinity;
        let maxX = -Infinity;
        let maxY = -Infinity;
        for (const node of nodes) {
            const position = this.positionOf(node);
            const { width, height } = this.sizeOf(node);
            minX = Math.min(minX, position.x);
            minY = Math.min(minY, position.y);
            maxX = Math.max(maxX, position.x + width);
            maxY = Math.max(maxY, position.y + height);
        }
        return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
    }

    /**
     * Converts a point of the screen, such as the clientX and clientY of a drop event, to a point of the diagram.
     * @param {DiagramXYPosition} point - point of the screen.
     * @group Method
     */
    screenToFlowPosition(point: DiagramXYPosition): DiagramXYPosition {
        const rect = this.viewportViewChild()?.nativeElement.getBoundingClientRect();
        const { x, y, zoom } = this.viewportValue();
        return { x: (point.x - (rect?.left ?? 0) - x) / zoom, y: (point.y - (rect?.top ?? 0) - y) / zoom };
    }

    announceZoom() {
        this.announce(this.format(this.labelOf('zoomLevel'), Math.round(this.viewportValue().zoom * 100)));
    }

    /**
     * Pans the least possible so that the node is in view, with a margin.
     */
    private ensureVisible(node: DiagramNode<T>) {
        const { width, height } = this.viewportSize();
        if (!width || !height) return;
        const { x, y, zoom } = this.viewportValue();
        const position = this.positionOf(node);
        const size = this.sizeOf(node);
        const margin = 24;
        const left = position.x * zoom + x;
        const top = position.y * zoom + y;
        const right = left + size.width * zoom;
        const bottom = top + size.height * zoom;
        let dx = 0;
        let dy = 0;
        if (right > width - margin) dx = width - margin - right;
        if (left + dx < margin) dx = margin - left;
        if (bottom > height - margin) dy = height - margin - bottom;
        if (top + dy < margin) dy = margin - top;
        if (dx || dy) this.setViewportValue({ x: x + dx, y: y + dy, zoom }, true);
    }

    /******************** Selection ********************/

    private setSelection(nodes: ReadonlySet<string>, edges: ReadonlySet<string>) {
        const sameNodes = nodes.size === this.selectedNodes().size && [...nodes].every((id) => this.selectedNodes().has(id));
        const sameEdges = edges.size === this.selectedEdges().size && [...edges].every((id) => this.selectedEdges().has(id));
        if (sameNodes && sameEdges) return;
        this.selectedNodes.set(nodes);
        this.selectedEdges.set(edges);
        this.onSelectionChange.emit(this.selectionValue());
    }

    private selectionValue(): DiagramSelectionChangeEvent<T> {
        const nodes = this.selectedNodes();
        const edges = this.selectedEdges();
        return { nodes: (this.nodes() ?? []).filter((node) => nodes.has(node.id)), edges: (this.edges() ?? []).filter((edge) => edges.has(edge.id)) };
    }

    /**
     * Selects the given nodes and edges, replacing the selection.
     * @param {string[]} nodeIds - identifiers of the nodes.
     * @param {string[]} edgeIds - identifiers of the edges.
     * @group Method
     */
    setSelected(nodeIds: string[] = [], edgeIds: string[] = []) {
        this.setSelection(new Set(nodeIds), new Set(edgeIds));
    }

    /**
     * Empties the selection.
     * @group Method
     */
    clearSelection() {
        this.setSelection(new Set(), new Set());
    }

    /**
     * The selected nodes and edges.
     * @group Method
     */
    getSelection(): DiagramSelectionChangeEvent<T> {
        return this.selectionValue();
    }

    /**
     * A selected element leaves the selection; another one joins it with additive, or becomes the only selected element.
     */
    private toggleNode(node: DiagramNode<T>, additive: boolean, announce: boolean) {
        if (!this.nodeSelectable(node)) return;
        const selected = this.selectedNodes().has(node.id);
        const keep = additive || selected;
        const nodes = new Set(keep ? this.selectedNodes() : []);
        const edges = new Set(keep ? this.selectedEdges() : []);
        if (selected) nodes.delete(node.id);
        else nodes.add(node.id);
        this.setSelection(nodes, edges);
        if (announce) this.announce(this.format(this.labelOf(selected ? 'deselected' : 'selected'), this.labelOfNode(node)));
    }

    private toggleEdge(edge: DiagramEdge, additive: boolean, announce: boolean) {
        if (!this.edgeSelectable(edge)) return;
        const selected = this.selectedEdges().has(edge.id);
        const keep = additive || selected;
        const nodes = new Set(keep ? this.selectedNodes() : []);
        const edges = new Set(keep ? this.selectedEdges() : []);
        if (selected) edges.delete(edge.id);
        else edges.add(edge.id);
        this.setSelection(nodes, edges);
        if (announce) this.announce(this.format(this.labelOf(selected ? 'deselected' : 'selected'), this.edgeLabel(edge)));
    }

    /******************** Changes ********************/

    private commitPositions(positions: ReadonlyMap<string, DiagramXYPosition>): DiagramNode<T>[] {
        const changed: DiagramNode<T>[] = [];
        const next = (this.nodes() ?? []).map((node) => {
            const position = positions.get(node.id);
            if (!position || (position.x === node.position?.x && position.y === node.position?.y)) return node;
            const moved = { ...node, position: { x: position.x, y: position.y } };
            changed.push(moved);
            return moved;
        });
        if (changed.length) {
            this.nodes.set(next);
            this.onNodesChange.emit({ nodes: next, action: 'move', changed });
        }
        return changed;
    }

    /**
     * Deletes the selected nodes and edges, and the edges of the deleted nodes. Nodes and edges with deletable false stay.
     * @returns whether something was deleted.
     * @group Method
     */
    deleteSelected(): boolean {
        return this.deleteElements([...this.selectedNodes()], [...this.selectedEdges()]);
    }

    /**
     * Deletes nodes and edges, and the edges of the deleted nodes. Nodes and edges with deletable false stay.
     * @param {string[]} nodeIds - identifiers of the nodes.
     * @param {string[]} edgeIds - identifiers of the edges.
     * @returns whether something was deleted.
     * @group Method
     */
    deleteElements(nodeIds: string[] = [], edgeIds: string[] = []): boolean {
        const nodeSet = new Set(nodeIds);
        const removedNodes = (this.nodes() ?? []).filter((node) => nodeSet.has(node.id) && node.deletable !== false);
        const removedIds = new Set(removedNodes.map((node) => node.id));
        const edgeSet = new Set(edgeIds);
        const removedEdges = (this.edges() ?? []).filter((edge) => (edgeSet.has(edge.id) && edge.deletable !== false) || removedIds.has(edge.source) || removedIds.has(edge.target));
        if (!removedNodes.length && !removedEdges.length) return false;
        const names = [...removedNodes.map((node) => this.labelOfNode(node)), ...removedEdges.filter((edge) => !removedIds.has(edge.source) && !removedIds.has(edge.target)).map((edge) => this.edgeLabel(edge))];
        const removedEdgeIds = new Set(removedEdges.map((edge) => edge.id));
        this.lastDeletedEdgeSource = removedEdges[0]?.source;
        if (removedNodes.length) {
            const nodes = (this.nodes() ?? []).filter((node) => !removedIds.has(node.id));
            this.nodes.set(nodes);
            this.onNodesChange.emit({ nodes, action: 'remove', changed: removedNodes });
        }
        if (removedEdges.length) {
            const edges = (this.edges() ?? []).filter((edge) => !removedEdgeIds.has(edge.id));
            this.edges.set(edges);
            this.onEdgesChange.emit({ edges, action: 'remove', changed: removedEdges });
        }
        this.setSelection(new Set([...this.selectedNodes()].filter((id) => !removedIds.has(id))), new Set([...this.selectedEdges()].filter((id) => !removedEdgeIds.has(id))));
        if (names.length) this.announce(this.format(this.labelOf('deleted'), isEnglishLocale(this.textLocale()) ? names.join(', ') : formatList(names, this.textLocale())));
        return true;
    }

    /**
     * Whether a connection is allowed: two different connectable nodes, no identical edge yet, and isValidConnection agrees.
     * @param {DiagramConnection} connection - the connection.
     * @group Method
     */
    canConnect(connection: DiagramConnection): boolean {
        if (connection.source === connection.target) return false;
        if (!this.nodeConnectable(connection.source) || !this.nodeConnectable(connection.target)) return false;
        const duplicate = (this.edges() ?? []).some(
            (edge) => edge.source === connection.source && edge.target === connection.target && (edge.sourceHandle ?? null) === connection.sourceHandle && (edge.targetHandle ?? null) === connection.targetHandle
        );
        if (duplicate) return false;
        const validator = this.isValidConnection();
        return !validator || validator(connection) !== false;
    }

    private connect(connection: DiagramConnection, keyboard: boolean): DiagramEdge | null {
        if (!this.canConnect(connection)) {
            this.announce(this.labelOf('invalidConnection'));
            return null;
        }
        let edge: DiagramEdge | null = null;
        if (this.autoConnect()) {
            const edges = this.edges() ?? [];
            const base = `e-${connection.source}${connection.sourceHandle ? '-' + connection.sourceHandle : ''}-${connection.target}${connection.targetHandle ? '-' + connection.targetHandle : ''}`;
            let id = base;
            for (let index = 2; edges.some((other) => other.id === id); index++) id = `${base}-${index}`;
            edge = { id, source: connection.source, target: connection.target };
            if (connection.sourceHandle != null) edge.sourceHandle = connection.sourceHandle;
            if (connection.targetHandle != null) edge.targetHandle = connection.targetHandle;
            const next = [...edges, edge];
            this.edges.set(next);
            this.onEdgesChange.emit({ edges: next, action: 'add', changed: [edge] });
        }
        this.onConnect.emit({ connection, edge, keyboard });
        this.announce(this.format(this.labelOf('connected'), this.labelOfId(connection.source), this.labelOfId(connection.target)));
        return edge;
    }

    private connectionBetween(from: DiagramHandle, to: DiagramHandle): DiagramConnection | null {
        if (!from.nodeId || !to.nodeId || from.kind() === to.kind()) return null;
        const source = from.kind() === 'source' ? from : to;
        const target = source === from ? to : from;
        return { source: source.nodeId!, sourceHandle: source.handleId() ?? null, target: target.nodeId!, targetHandle: target.handleId() ?? null };
    }

    /**
     * Places the nodes in layers that follow the edges, with the measured sizes of the nodes, and updates nodes.
     * @param {DiagramLayoutOptions} options - direction, gaps and sizes; the direction of the diagram by default.
     * @group Method
     */
    layout(options: DiagramLayoutOptions = {}) {
        const measures = this.measures();
        const nodes = this.nodes() ?? [];
        const next = layoutDiagram(nodes, this.edges() ?? [], {
            direction: this.direction(),
            nodeSize: (node) => this.sizeOf(node as DiagramNode<T>, measures),
            ...options
        });
        const changed = next.filter((node, index) => node !== nodes[index]);
        if (!changed.length) return;
        this.nodes.set(next);
        this.onNodesChange.emit({ nodes: next, action: 'layout', changed });
    }

    /**
     * The nodes, edges and viewport, to save the diagram, for example as JSON. Restore it by setting nodes, edges and viewport.
     * @group Method
     */
    toObject(): DiagramFlow<T> {
        return { nodes: this.nodes() ?? [], edges: this.edges() ?? [], viewport: this.viewportValue() };
    }

    /******************** Pointer ********************/

    private isEditable(target: EventTarget | null): boolean {
        const element = target as HTMLElement | null;
        return !!element?.closest?.('input, textarea, select, [contenteditable=""], [contenteditable="true"]');
    }

    onDocumentKeyDown(event: KeyboardEvent) {
        if (event.key !== ' ') return;
        if (this.spacePan()) {
            event.preventDefault();
            return;
        }
        const active = this.document.activeElement as HTMLElement | null;
        const host = this.el.nativeElement as HTMLElement;
        const inside = !!active && host.contains(active);
        const focusOnElement = inside && active !== this.viewportViewChild()?.nativeElement;
        // Space held over the diagram pans with the pointer, unless a node, a handle or a field has the focus
        if (!this.pointerInside || focusOnElement || this.isEditable(event.target) || (active && !inside && active !== this.document.body)) return;
        event.preventDefault();
        this.spacePan.set(true);
    }

    onDocumentKeyUp(event: KeyboardEvent) {
        if (event.key === ' ' && this.spacePan()) {
            this.spacePan.set(false);
        }
    }

    onViewportScroll(event: Event) {
        // focus may scroll the clipped viewport in old browsers: the view only moves through the transform
        const element = event.target as HTMLElement;
        if (element.scrollLeft || element.scrollTop) {
            element.scrollLeft = 0;
            element.scrollTop = 0;
        }
    }

    onViewportPointerDown(event: PointerEvent) {
        const viewport = this.viewportViewChild()?.nativeElement;
        if (!viewport) return;
        if (event.pointerType === 'touch') {
            if (event.isPrimary) this.touches.clear();
            this.touches.set(event.pointerId, { x: event.clientX, y: event.clientY });
            if (this.touches.size === 2) {
                this.startPinch(event);
                return;
            }
        }
        if (this.session || (event.button !== 0 && event.pointerType === 'mouse')) return;
        const target = event.target as HTMLElement;
        const nodeElement = target.closest?.('[data-p-node-id]') as HTMLElement | null;
        const edgeElement = target.closest?.('[data-p-edge-id]') as Element | null;
        if (this.spacePan()) {
            event.preventDefault();
            this.startSession('pan', event);
            return;
        }
        if (target.closest?.('[data-p-diagram-handle]')) return;
        if (nodeElement && viewport.contains(nodeElement)) {
            const node = this.nodeById().get(nodeElement.dataset['pNodeId']!);
            if (node) this.onNodePointerDown(event, node, nodeElement);
            return;
        }
        if (edgeElement) {
            const edge = (this.edges() ?? []).find((other) => other.id === edgeElement.getAttribute('data-p-edge-id'));
            if (edge) {
                const additive = event.shiftKey || event.metaKey || event.ctrlKey;
                if (additive || !this.selectedEdges().has(edge.id)) this.toggleEdge(edge, additive, false);
                else if (this.selectedEdges().size > 1 || this.selectedNodes().size) this.setSelection(new Set(), new Set([edge.id]));
                const group = viewport.querySelector(`g[data-p-edge-id="${CSS.escape(edge.id)}"]`) as SVGGElement | null;
                if (this.edgeSelectable(edge)) {
                    event.preventDefault();
                    group?.focus({ preventScroll: true });
                }
            }
            return;
        }
        // the background
        event.preventDefault();
        viewport.focus({ preventScroll: true });
        if (event.shiftKey && this.elementsSelectable()) {
            this.startSession('box', event);
        } else if (this.panOnDrag()) {
            this.startSession('pan', event);
        } else {
            this.clearSelection();
        }
    }

    private onNodePointerDown(event: PointerEvent, node: DiagramNode<T>, element: HTMLElement) {
        const target = event.target as HTMLElement;
        const interactive = target.closest?.(INTERACTIVE);
        if (interactive && element.contains(interactive) && interactive !== element) return;
        const additive = event.shiftKey || event.metaKey || event.ctrlKey;
        const selected = this.selectedNodes().has(node.id);
        let pendingSelect: (() => void) | undefined;
        if (this.nodeSelectable(node)) {
            if (!selected) {
                this.toggleNode(node, additive, false);
            } else if (additive) {
                pendingSelect = () => this.toggleNode(node, true, false);
            } else if (this.selectedNodes().size > 1 || this.selectedEdges().size) {
                pendingSelect = () => this.setSelection(new Set([node.id]), new Set());
            }
        }
        const ids = this.selectedNodes().has(node.id) ? (this.nodes() ?? []).filter((other) => this.selectedNodes().has(other.id) && this.canDrag(other)).map((other) => other.id) : this.canDrag(node) ? [node.id] : [];
        const session = this.startSession('drag', event);
        if (!session) return;
        session.node = node;
        session.ids = ids;
        session.origins = new Map(ids.map((id) => [id, this.positionOf(this.nodeById().get(id)!)]));
        session.pendingSelect = pendingSelect;
    }

    onHandlePointerDown(event: PointerEvent, handle: DiagramHandle) {
        if (this.spacePan() || this.session || (event.button !== 0 && event.pointerType === 'mouse') || !handle.isConnectable()) return;
        event.preventDefault();
        event.stopPropagation();
        const from = this.anchorOfHandle(handle);
        if (!from) return;
        const session = this.startSession('connect', event);
        if (!session) return;
        session.handle = handle;
        session.nodeId = handle.nodeId!;
        session.target = null;
    }

    private startSession(kind: PointerSession['kind'], event: PointerEvent): PointerSession | null {
        const viewport = this.viewportViewChild()?.nativeElement;
        if (!viewport) return null;
        this.endSession();
        const session: PointerSession = {
            kind,
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            started: false,
            origin: this.viewportValue(),
            rect: viewport.getBoundingClientRect(),
            unlisten: []
        };
        this.session = session;
        session.unlisten.push(
            this.renderer.listen(this.document, 'pointermove', (e: PointerEvent) => this.onPointerMove(e)),
            this.renderer.listen(this.document, 'pointerup', (e: PointerEvent) => this.onPointerUp(e, true)),
            this.renderer.listen(this.document, 'pointercancel', (e: PointerEvent) => this.onPointerUp(e, false))
        );
        if (kind === 'box') session.baseSelection = new Set(this.selectedNodes());
        return session;
    }

    private startPinch(event: PointerEvent) {
        // a second finger turns any gesture into a pinch: a drag in progress is put back
        if (this.session) this.finishSession(false, event);
        const viewport = this.viewportViewChild()?.nativeElement;
        if (!viewport) return;
        const [a, b] = [...this.touches.values()];
        const session = this.startSession('pinch', event);
        if (!session) return;
        session.started = true;
        session.pointers = new Map(this.touches);
        session.startDistance = Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
        session.startMid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        this.panning.set(true);
    }

    onPointerMove(event: PointerEvent) {
        if (this.touches.has(event.pointerId)) this.touches.set(event.pointerId, { x: event.clientX, y: event.clientY });
        const session = this.session;
        if (!session) return;
        if (session.kind === 'pinch') {
            if (!session.pointers!.has(event.pointerId)) return;
            session.pointers!.set(event.pointerId, { x: event.clientX, y: event.clientY });
            const [a, b] = [...session.pointers!.values()];
            const distance = Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
            const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
            const origin = session.origin;
            const zoom = this.clampZoom((origin.zoom * distance) / session.startDistance!);
            const ratio = zoom / origin.zoom;
            const startX = session.startMid!.x - session.rect.left;
            const startY = session.startMid!.y - session.rect.top;
            this.setViewportValue(
                {
                    x: startX - (startX - origin.x) * ratio + (mid.x - session.startMid!.x),
                    y: startY - (startY - origin.y) * ratio + (mid.y - session.startMid!.y),
                    zoom
                },
                false
            );
            event.preventDefault();
            return;
        }
        if (event.pointerId !== session.pointerId) return;
        const dx = event.clientX - session.startX;
        const dy = event.clientY - session.startY;
        if (!session.started) {
            if (Math.hypot(dx, dy) < 3) return;
            session.started = true;
            this.beginSession(session);
        }
        event.preventDefault();
        switch (session.kind) {
            case 'pan':
                this.setViewportValue({ x: session.origin.x + dx, y: session.origin.y + dy, zoom: session.origin.zoom }, false);
                break;
            case 'drag': {
                if (!session.ids!.length) return;
                const zoom = session.origin.zoom;
                const snap = this.snapToGrid() ? this.snapGrid() : 0;
                const positions = new Map<string, DiagramXYPosition>();
                for (const id of session.ids!) {
                    const origin = session.origins!.get(id)!;
                    let x = origin.x + dx / zoom;
                    let y = origin.y + dy / zoom;
                    if (snap) {
                        x = Math.round(x / snap) * snap;
                        y = Math.round(y / snap) * snap;
                    }
                    positions.set(id, { x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100 });
                }
                this.dragPositions.set(positions);
                break;
            }
            case 'box': {
                const x1 = session.startX - session.rect.left;
                const y1 = session.startY - session.rect.top;
                const x2 = event.clientX - session.rect.left;
                const y2 = event.clientY - session.rect.top;
                const box = { x: Math.min(x1, x2), y: Math.min(y1, y2), width: Math.abs(x2 - x1), height: Math.abs(y2 - y1) };
                this.selectionBox.set(box);
                const { x, y, zoom } = this.viewportValue();
                const flow = { x: (box.x - x) / zoom, y: (box.y - y) / zoom, width: box.width / zoom, height: box.height / zoom };
                const nodes = new Set(session.baseSelection);
                for (const node of this.nodes() ?? []) {
                    if (!this.nodeSelectable(node)) continue;
                    const position = this.positionOf(node);
                    const size = this.sizeOf(node);
                    if (position.x < flow.x + flow.width && position.x + size.width > flow.x && position.y < flow.y + flow.height && position.y + size.height > flow.y) nodes.add(node.id);
                }
                this.setSelection(nodes, this.selectedEdges());
                break;
            }
            case 'connect':
                this.updateConnection(session, event);
                break;
        }
    }

    private beginSession(session: PointerSession) {
        if (session.kind === 'pan') this.panning.set(true);
        if (session.kind === 'drag' && session.ids!.length) this.draggingIds.set(new Set(session.ids));
        if (session.kind === 'connect') {
            const from = this.anchorOfHandle(session.handle!)!;
            this.connecting.set({ from, to: { x: from.x, y: from.y }, handle: session.handle!, target: null, valid: null });
        }
    }

    private updateConnection(session: PointerSession, event: PointerEvent) {
        const { x, y, zoom } = this.viewportValue();
        const to = { x: (event.clientX - session.rect.left - x) / zoom, y: (event.clientY - session.rect.top - y) / zoom };
        const hit = typeof this.document.elementFromPoint === 'function' ? this.document.elementFromPoint(event.clientX, event.clientY) : null;
        const wanted: DiagramHandleType = session.handle!.kind() === 'source' ? 'target' : 'source';
        let target: DiagramHandle | null = null;
        const handleElement = hit?.closest?.('[data-p-diagram-handle]');
        const candidate = handleElement ? this.handleElements.get(handleElement) : undefined;
        if (candidate && candidate.kind() === wanted && candidate.nodeId !== session.nodeId) {
            target = candidate;
        } else {
            // dropped on a node: its handle of the wanted type nearest to the pointer
            const nodeElement = hit?.closest?.('[data-p-node-id]') as HTMLElement | null;
            const nodeId = nodeElement?.dataset['pNodeId'];
            if (nodeId != null && nodeId !== session.nodeId) {
                let best = Infinity;
                for (const handle of this.handlesOf(nodeId, wanted)) {
                    const anchor = this.anchorOfHandle(handle);
                    const distance = anchor ? Math.hypot(anchor.x - to.x, anchor.y - to.y) : Infinity;
                    if (distance < best) {
                        best = distance;
                        target = handle;
                    }
                }
            }
        }
        const connection = target ? this.connectionBetween(session.handle!, target) : null;
        const valid = connection ? target!.connectable() && this.canConnect(connection) : null;
        session.target = target ? { nodeId: target.nodeId!, handle: target } : null;
        const current = this.connecting();
        this.connecting.set({ from: current?.from ?? this.anchorOfHandle(session.handle!)!, to, handle: session.handle!, target, valid });
    }

    onPointerUp(event: PointerEvent, commit: boolean) {
        this.touches.delete(event.pointerId);
        const session = this.session;
        if (!session) return;
        if (session.kind === 'pinch') {
            if (session.pointers!.has(event.pointerId)) this.finishSession(true, event);
            return;
        }
        if (event.pointerId !== session.pointerId) return;
        this.finishSession(commit, event);
    }

    private finishSession(commit: boolean, event: Event) {
        const session = this.session;
        if (!session) return;
        this.endSession();
        switch (session.kind) {
            case 'pan':
            case 'pinch':
                this.panning.set(false);
                if (session.started) {
                    const origin = session.origin;
                    const current = this.viewportValue();
                    if (origin.x !== current.x || origin.y !== current.y || origin.zoom !== current.zoom) this.onViewportChange.emit(current);
                } else if (session.kind === 'pan' && commit) {
                    this.clearSelection();
                }
                break;
            case 'drag': {
                const positions = this.dragPositions();
                this.dragPositions.set(null);
                this.draggingIds.set(new Set());
                if (session.started) {
                    if (commit && positions) this.commitPositions(positions);
                } else if (commit) {
                    session.pendingSelect?.();
                    this.onNodeClick.emit({ node: session.node!, originalEvent: event });
                }
                break;
            }
            case 'box':
                this.selectionBox.set(null);
                if (!commit) this.setSelection(session.baseSelection!, this.selectedEdges());
                break;
            case 'connect': {
                this.connecting.set(null);
                if (!commit || !session.started || !session.target) break;
                const connection = this.connectionBetween(session.handle!, session.target.handle);
                if (connection && session.target.handle.connectable()) this.connect(connection, false);
                else this.announce(this.labelOf('invalidConnection'));
                break;
            }
        }
    }

    private endSession() {
        const session = this.session;
        if (!session) return;
        this.session = undefined;
        session.unlisten.forEach((unlisten) => unlisten());
    }

    onWheel(event: WheelEvent) {
        if (!(event.ctrlKey || event.metaKey || this.zoomOnScroll())) return;
        event.preventDefault();
        const rect = this.viewportViewChild()!.nativeElement.getBoundingClientRect();
        const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 400 : 1);
        // a pinch on a touchpad comes as a wheel with Ctrl and small deltas
        const factor = Math.exp(-delta * (event.ctrlKey ? 0.01 : 0.002));
        this.zoomAround({ x: event.clientX - rect.left, y: event.clientY - rect.top }, this.viewportValue().zoom * factor, true);
    }

    onMinimapPointerDown(event: PointerEvent) {
        if (event.button !== 0 && event.pointerType === 'mouse') return;
        event.preventDefault();
        const svg = event.currentTarget as SVGSVGElement;
        const move = (e: PointerEvent) => {
            const rect = svg.getBoundingClientRect();
            const box = this.minimap().box;
            const scale = Math.max(box.width / Math.max(1, rect.width), box.height / Math.max(1, rect.height));
            // the viewBox is centered in the SVG (xMidYMid meet)
            const x = box.x + box.width / 2 + (e.clientX - rect.left - rect.width / 2) * scale;
            const y = box.y + box.height / 2 + (e.clientY - rect.top - rect.height / 2) * scale;
            const { width, height } = this.viewportSize();
            const zoom = this.viewportValue().zoom;
            this.setViewportValue({ x: width / 2 - x * zoom, y: height / 2 - y * zoom, zoom }, false);
        };
        move(event);
        const unlisten = [
            this.renderer.listen(this.document, 'pointermove', move),
            this.renderer.listen(this.document, 'pointerup', () => {
                unlisten.forEach((fn) => fn());
                this.onViewportChange.emit(this.viewportValue());
            })
        ];
    }

    onEdgeClicked(event: Event, edge: DiagramEdge) {
        this.onEdgeClick.emit({ edge, originalEvent: event });
    }

    onFocusIn(event: FocusEvent) {
        const target = event.target as HTMLElement;
        const id = target.dataset?.['pNodeId'];
        const node = id != null ? this.nodeById().get(id) : undefined;
        if (node && !this.session) this.ensureVisible(node);
    }

    /******************** Keyboard ********************/

    onNodeKeyDown(event: KeyboardEvent, node: DiagramNode<T>) {
        if (event.target !== event.currentTarget) return;
        const additive = event.shiftKey || event.metaKey || event.ctrlKey;
        switch (event.key) {
            case 'ArrowUp':
            case 'ArrowDown':
            case 'ArrowLeft':
            case 'ArrowRight':
                this.keyboardMove(node, event.key, event.shiftKey);
                break;
            case ' ':
            case 'Enter':
                this.toggleNode(node, additive, true);
                break;
            case 'Delete':
            case 'Backspace':
                this.keyboardDelete(node.id, null);
                break;
            case 'Escape':
                if (!this.selectedNodes().size && !this.selectedEdges().size) return;
                this.clearSelection();
                break;
            default:
                return;
        }
        event.preventDefault();
        event.stopPropagation();
    }

    onEdgeKeyDown(event: KeyboardEvent, edge: DiagramEdge) {
        switch (event.key) {
            case ' ':
            case 'Enter':
                this.toggleEdge(edge, event.shiftKey || event.metaKey || event.ctrlKey, true);
                break;
            case 'Delete':
            case 'Backspace':
                this.keyboardDelete(null, edge.id);
                break;
            case 'Escape':
                if (!this.selectedNodes().size && !this.selectedEdges().size) return;
                this.clearSelection();
                break;
            default:
                return;
        }
        event.preventDefault();
        event.stopPropagation();
    }

    onViewportKeyDown(event: KeyboardEvent) {
        if (event.target !== event.currentTarget) return;
        const { x, y, zoom } = this.viewportValue();
        const step = event.shiftKey ? 200 : 40;
        switch (event.key) {
            case 'Delete':
            case 'Backspace':
                if (this.isReadonly() || !this.deletable()) return;
                this.deleteSelected();
                break;
            case 'Escape':
                this.clearSelection();
                break;
            case 'ArrowLeft':
                this.setViewportValue({ x: x + step, y, zoom }, true);
                break;
            case 'ArrowRight':
                this.setViewportValue({ x: x - step, y, zoom }, true);
                break;
            case 'ArrowUp':
                this.setViewportValue({ x, y: y + step, zoom }, true);
                break;
            case 'ArrowDown':
                this.setViewportValue({ x, y: y - step, zoom }, true);
                break;
            case '+':
            case '=':
                this.zoomIn(true);
                break;
            case '-':
                this.zoomOut(true);
                break;
            default:
                return;
        }
        event.preventDefault();
    }

    private keyboardMove(stale: DiagramNode<T>, key: string, large: boolean) {
        // keys pressed faster than the render read the node as it is now, not as the template last drew it
        const node = this.nodeById().get(stale.id) ?? stale;
        const snap = this.snapToGrid() ? this.snapGrid() : 0;
        const step = (snap || this.keyboardStep()) * (large ? 5 : 1);
        const dx = key === 'ArrowLeft' ? -step : key === 'ArrowRight' ? step : 0;
        const dy = key === 'ArrowUp' ? -step : key === 'ArrowDown' ? step : 0;
        const group = this.selectedNodes().has(node.id) ? (this.nodes() ?? []).filter((other) => this.selectedNodes().has(other.id) && this.canDrag(other)) : this.canDrag(node) ? [node] : [];
        if (!group.length) {
            this.announce(this.format(this.labelOf('notMovable'), this.labelOfNode(node)));
            return;
        }
        const positions = new Map<string, DiagramXYPosition>();
        for (const other of group) {
            const position = other.position ?? { x: 0, y: 0 };
            let x = position.x + dx;
            let y = position.y + dy;
            if (snap) {
                x = Math.round(x / snap) * snap;
                y = Math.round(y / snap) * snap;
            }
            positions.set(other.id, { x, y });
        }
        this.commitPositions(positions);
        const moved = this.nodeById().get(node.id) ?? node;
        if (group.length > 1) this.announce(formatMessage(this.labelOf('movedMany'), { 0: group.length, count: group.length }, this.textLocale()));
        else this.announce(this.format(this.labelOf('moved'), this.labelOfNode(moved), Math.round(moved.position.x), Math.round(moved.position.y)));
        this.ensureVisible(moved);
    }

    private keyboardDelete(nodeId: string | null, edgeId: string | null) {
        if (this.isReadonly() || !this.deletable()) return;
        const order = (this.nodes() ?? []).map((node) => node.id);
        const inSelection = nodeId != null ? this.selectedNodes().has(nodeId) : this.selectedEdges().has(edgeId!);
        const nodeIds = inSelection ? [...this.selectedNodes()] : nodeId != null ? [nodeId] : [];
        const edgeIds = inSelection ? [...this.selectedEdges()] : edgeId != null ? [edgeId] : [];
        if (!this.deleteElements(nodeIds, edgeIds)) return;
        // the focus goes to the next remaining node, or to the viewport
        const remaining = new Set((this.nodes() ?? []).map((node) => node.id));
        const edgeSource = edgeId != null ? this.lastDeletedEdgeSource : undefined;
        const start = nodeId != null ? order.indexOf(nodeId) : edgeSource != null ? Math.max(0, order.indexOf(edgeSource)) : 0;
        const nextId = order.slice(start).find((id) => remaining.has(id)) ?? [...order.slice(0, start)].reverse().find((id) => remaining.has(id));
        afterNextRender(
            () => {
                const element = nextId != null ? (this.el.nativeElement as HTMLElement).querySelector<HTMLElement>(`[id="${this.domId(nextId)}"]`) : null;
                (element ?? this.viewportViewChild()?.nativeElement)?.focus({ preventScroll: true });
            },
            { injector: this.injector }
        );
    }

    onHandleKeyDown(event: KeyboardEvent, handle: DiagramHandle) {
        if (event.target !== handle.el.nativeElement || !handle.focusable()) return;
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        event.stopPropagation();
        this.openConnectMenu(handle);
    }

    private openConnectMenu(handle: DiagramHandle) {
        const nodeId = handle.nodeId!;
        const options: ConnectMenuOption[] = [];
        for (const node of this.nodes() ?? []) {
            if (node.id === nodeId) continue;
            const targets = this.handlesOf(node.id, 'target').filter((target) => target.connectable());
            for (const target of targets) {
                const connection = this.connectionBetween(handle, target);
                if (!connection || !this.canConnect(connection)) continue;
                const name = this.labelOfNode(node);
                options.push({ id: `${node.id}\u0000${target.handleId() ?? targets.indexOf(target)}`, label: targets.length > 1 ? this.format(this.labelOf('connectOption'), name, this.labelOf(target.side())) : name, connection });
            }
        }
        if (!options.length) {
            this.announce(this.format(this.labelOf('noTarget'), this.labelOfId(nodeId)));
            return;
        }
        const host = (this.el.nativeElement as HTMLElement).getBoundingClientRect();
        const box = handle.el.nativeElement.getBoundingClientRect();
        this.connectMenu.set({ handle, nodeId, options, active: 0, x: Math.max(0, box.right - host.left + 4), y: Math.max(0, box.bottom - host.top + 4) });
        afterNextRender(() => this.menuViewChild()?.nativeElement.focus({ preventScroll: true }), { injector: this.injector });
    }

    onMenuKeyDown(event: KeyboardEvent) {
        const menu = this.connectMenu();
        if (!menu) return;
        const last = menu.options.length - 1;
        switch (event.key) {
            case 'ArrowDown':
                this.connectMenu.set({ ...menu, active: Math.min(last, menu.active + 1) });
                break;
            case 'ArrowUp':
                this.connectMenu.set({ ...menu, active: Math.max(0, menu.active - 1) });
                break;
            case 'Home':
                this.connectMenu.set({ ...menu, active: 0 });
                break;
            case 'End':
                this.connectMenu.set({ ...menu, active: last });
                break;
            case 'Enter':
            case ' ':
                this.chooseOption(menu.active);
                break;
            case 'Escape':
            case 'Tab':
                this.closeConnectMenu(true);
                break;
            default:
                return;
        }
        event.preventDefault();
        event.stopPropagation();
    }

    onMenuFocusOut(event: FocusEvent) {
        const menu = this.menuViewChild()?.nativeElement;
        if (menu && event.relatedTarget instanceof Node && menu.contains(event.relatedTarget)) return;
        if (this.closingMenu) return;
        this.connectMenu.set(null);
    }

    private closingMenu = false;

    private lastDeletedEdgeSource?: string;

    chooseOption(index: number) {
        const menu = this.connectMenu();
        const option = menu?.options[index];
        if (!menu || !option) return;
        this.closeConnectMenu(true);
        this.connect(option.connection, true);
    }

    private closeConnectMenu(refocus: boolean) {
        const menu = this.connectMenu();
        if (!menu) return;
        this.closingMenu = true;
        this.connectMenu.set(null);
        if (refocus) menu.handle.el.nativeElement.focus({ preventScroll: true });
        this.closingMenu = false;
    }

    private announce(message: string) {
        this.announceToggle = !this.announceToggle;
        this.announcement.set(this.announceToggle ? message : message + ' ');
    }
}

@NgModule({
    imports: [Diagram, DiagramNodeTemplate, DiagramHandle, SharedModule],
    exports: [Diagram, DiagramNodeTemplate, DiagramHandle, SharedModule]
})
export class DiagramModule {}
