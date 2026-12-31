import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import {
    afterNextRender,
    afterRenderEffect,
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    contentChild,
    contentChildren,
    Directive,
    effect,
    ElementRef,
    ErrorHandler,
    inject,
    input,
    linkedSignal,
    model,
    NgModule,
    NgZone,
    numberAttribute,
    output,
    signal,
    TemplateRef,
    untracked,
    viewChild,
    ViewEncapsulation
} from '@angular/core';
import { MenuItem, SharedModule } from '@exhaustive-ui/core/api';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { formatMessage, injectLabels, injectLocale } from '@exhaustive-ui/core/config';
import { iconClass, iconData, SvgIcon } from '@exhaustive-ui/core/icon';
import { TieredMenu } from '@exhaustive-ui/core/tieredmenu';
import type {
    DockLayoutActivePanelChangeEvent,
    DockLayoutBeforeCloseEvent,
    DockLayoutBounds,
    DockLayoutChangeAction,
    DockLayoutChangeEvent,
    DockLayoutCloseEvent,
    DockLayoutHeaderTemplateContext,
    DockLayoutLabels,
    DockLayoutLogicalSide,
    DockLayoutMinimizedSide,
    DockLayoutOpenOptions,
    DockLayoutPassThrough,
    DockLayoutSide,
    DockLayoutState,
    DockLayoutTarget,
    DockPanelContext,
    DockPanelItem,
    DockPanelItemContext,
    DockPanelMinSize
} from '@exhaustive-ui/core/types/docklayout';
import type { IconData, IconValue } from '@exhaustive-ui/core/types/icon';
import { isRtl, logicalArrowKey } from '@exhaustive-ui/core/utils';
import { uuid } from '@exhaustive-ui/utils';
import { DOCKLAYOUT_DEFAULT_LABELS } from './docklayout.labels';
import {
    activatePanel,
    arrivals,
    bringToFront,
    Box,
    closePanel,
    dockGroup,
    DropContext,
    dropAt,
    DropHit,
    fit,
    FULL_BOX,
    Geometry,
    geometryOf,
    Group,
    groupOf,
    groupsOf,
    isFloating,
    Layout,
    Length,
    Limits,
    moveSeparator,
    Node as LayoutNode,
    nearestEdge,
    noteMissing,
    openPanels,
    place,
    putBack,
    reachable,
    readBounds,
    readLayout,
    Separator,
    separatorKey,
    separatorRange,
    setBounds,
    settle,
    Size,
    splitAround,
    Target,
    toRect,
    visibleLayout,
    wholeIndex
} from './docklayout.model';
import { followPointer, PointerGesture } from './docklayout.pointer';
import { SlotOrder } from './docklayout.slots';
import { DockLayoutStyle } from './style/docklayoutstyle';

export { DOCKLAYOUT_DEFAULT_LABELS } from './docklayout.labels';

const ICONS = {
    menu: 'M5.8 12a.8.8 0 1 1-1.6 0 .8.8 0 0 1 1.6 0M12.8 12a.8.8 0 1 1-1.6 0 .8.8 0 0 1 1.6 0M19.8 12a.8.8 0 1 1-1.6 0 .8.8 0 0 1 1.6 0',
    maximize: 'M14 4h6v6M10 20H4v-6',
    restore: 'M10 4v6H4M14 20v-6h6',
    close: 'M6 6l12 12M18 6L6 18',
    pin: 'M8 4h8M9 4v6l-3 4h12l-3-4V4M12 14v6'
};

const icon = (n: string, d: string): IconData => ({ n: `dock-${n}`, d, s: 'r' });

const MENU_ICONS = {
    left: icon('left', 'M20 12H4M10 6l-6 6 6 6'),
    right: icon('right', 'M4 12h16M14 6l6 6-6 6'),
    top: icon('top', 'M12 20V4M6 10l6-6 6 6'),
    bottom: icon('bottom', 'M12 4v16M6 14l6 6 6-6'),
    splitBeside: icon('split-beside', 'M4 5h16v14H4zM12 5v14'),
    splitBelow: icon('split-below', 'M4 5h16v14H4zM4 12h16'),
    next: icon('next', 'M4 7h11M4 17h11M15 12h5M17 9l3 3-3 3'),
    tabLeft: icon('tab-left', 'M14 5h6v14h-6zM10 12H3M6 9l-3 3 3 3'),
    tabRight: icon('tab-right', 'M4 5h6v14H4zM14 12h7M18 9l3 3-3 3'),
    float: icon('float', 'M4 4h11v11H4zM9 20h11V9'),
    dock: icon('dock', 'M4 4h16v16H4zM4 14h16'),
    minimize: icon('minimize', 'M5 19h14'),
    maximize: icon('maximize', ICONS.maximize),
    restore: icon('restore', ICONS.restore),
    close: icon('close', ICONS.close),
    group: icon('group', 'M4 8h16v11H4zM4 8V5h7v3'),
    size: icon('size', 'M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4'),
    window: icon('window', 'M12 4v16M4 12h16M9 7l3-3 3 3M9 17l3 3 3-3M7 9l-3 3 3 3M17 9l3 3-3 3')
};

const MIN_WIDTH = 120;
const MIN_HEIGHT = 80;

/** What the arrow keys and the menu change: a part of the room of two sides, and pixels for a floating window. */
const KEY_STEP = 0.02;
const MENU_STEP = 0.05;
const WINDOW_KEY_STEP = 16;
const WINDOW_MENU_STEP = 40;

const WINDOW_SIZE = { width: 420, height: 260 };

/** Width, in pixels, of the fade at the end of a list of tabs that has more. The style sheet has the same. */
const FADE = 24;

/** Keys that go somewhere else, or that mean nothing on their own. */
const PASSING_KEYS = new Set(['Tab', 'Shift', 'Control', 'Alt', 'Meta', 'F6', 'Escape']);

const KEYS = new Set(['F6', 'F10', 'Escape', 'ContextMenu', 'Delete', 'Home', 'End', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']);

const GAP = 'var(--docklayout-gap, 6px)';
const HEADER = 'var(--docklayout-header-height, 2.375rem)';
const BORDER = 'var(--docklayout-border-width, 1px)';
const OVERLAY_WIDTH = 'var(--docklayout-overlay-width, 18.75rem)';
const OVERLAY_HEIGHT = 'var(--docklayout-overlay-height, 16.25rem)';
const HANDLE = 'var(--docklayout-handle-size, 1.5rem)';

/** A panel, declared by a template or by the `panels` input. */
interface Panel {
    id: string;
    header: string;
    icon: IconValue | undefined;
    closable: boolean;
    movable: boolean;
    minSize: Size;
    badge: string | number | null;
    unsaved: boolean;
    keepAlive: boolean;
    headerTemplate: TemplateRef<DockLayoutHeaderTemplateContext> | undefined;
    template: TemplateRef<any> | undefined;
    item: DockPanelItem | null;
}

interface CssBox {
    start: string;
    top: string;
    width: string;
    height: string;
}

type RegionKind = 'docked' | 'floating' | 'overlay' | 'stack';

/** A group as it is shown. */
interface Region {
    key: string;
    kind: RegionKind;
    group: Group;
    box: CssBox;
    z: number | null;
    visible: boolean;
}

interface Metrics extends Size {
    gap: number;
    header: number;
}

interface Drag {
    panels: string[];
    /** Whether the group moves as a whole. */
    group: string | null;
    label: string;
}

type Request = DockLayoutOpenOptions & { side?: DockLayoutLogicalSide };

const sameList = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((value, index) => value === b[index]);

const unit = (value: number) => Math.round(value * 1e6) / 1e6;

function css({ part, gaps }: Length): string {
    const percent = `${unit(part * 100)}%`;
    return unit(gaps) ? `calc(${percent} + ${unit(gaps)} * ${GAP})` : percent;
}

const cssBox = (box: Box): CssBox => ({ start: css(box.x), top: css(box.y), width: css(box.width), height: css(box.height) });

const pixelBox = (bounds: DockLayoutBounds): CssBox => ({ start: `${bounds.x}px`, top: `${bounds.y}px`, width: `${bounds.width}px`, height: `${bounds.height}px` });

/** The room of the content in a group: under the header, inside the border. */
const contentBox = (box: CssBox): CssBox => ({
    start: `calc(${box.start} + ${BORDER})`,
    top: `calc(${box.top} + ${HEADER})`,
    width: `calc(${box.width} - 2 * ${BORDER})`,
    height: `calc(${box.height} - ${HEADER} - ${BORDER})`
});

/** The handle of a window, in its corner. */
const handleBox = (box: CssBox): CssBox => ({ start: `calc(${box.start} + ${box.width} - ${HANDLE})`, top: `calc(${box.top} + ${box.height} - ${HANDLE})`, width: HANDLE, height: HANDLE });

function setBox(element: HTMLElement, box: CssBox) {
    element.style.insetInlineStart = box.start;
    element.style.top = box.top;
    element.style.width = box.width;
    element.style.height = box.height;
}

const minSizeOfPanel = (value: number | DockPanelMinSize | null | undefined): Size => (typeof value === 'number' ? { width: value, height: MIN_HEIGHT } : { width: value?.width ?? MIN_WIDTH, height: value?.height ?? MIN_HEIGHT });

const optionalBoolean = (value: unknown): boolean | undefined => (value === undefined || value === null ? undefined : booleanAttribute(value));

/**
 * A panel of a DockLayout: `<ng-template pDockPanel="files" header="Files">`. Its content is created when it is first shown, and kept
 * until the panel is closed or its template goes away.
 * @group Components
 */
@Directive({
    selector: 'ng-template[pDockPanel]',
    standalone: true
})
export class DockPanel {
    /**
     * Identifier of the panel, unique in the layout.
     * @group Props
     */
    readonly pDockPanel = input.required<string>();
    /**
     * Text of the tab. Defaults to the identifier.
     * @group Props
     */
    readonly header = input<string | undefined>();
    /**
     * Icon of the tab: a CSS class or an icon of `@exhaustive-ui/icons`.
     * @group Props
     */
    readonly icon = input<IconValue | undefined>();
    /**
     * Whether the user can close the panel.
     * @defaultValue true
     * @group Props
     */
    readonly closable = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether the panel can be moved, floated and minimized.
     * @defaultValue true
     * @group Props
     */
    readonly movable = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Smallest size of the panel, in pixels: a width, or a width and a height.
     * @group Props
     */
    readonly minSize = input<number | DockPanelMinSize | undefined>();
    /**
     * Short text after the label of the tab, such as a number of problems.
     * @group Props
     */
    readonly badge = input<string | number | null | undefined>();
    /**
     * Whether the panel has unsaved changes: its tab shows a mark.
     * @defaultValue false
     * @group Props
     */
    readonly unsaved = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether the content is kept while the panel is not shown. Without it, the content is destroyed when another tab comes in front, and created again after.
     * @defaultValue true
     * @group Props
     */
    readonly keepAlive = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Template of the tab of this panel. It is inside a button: text and icons only.
     * @group Props
     */
    readonly headerTemplate = input<TemplateRef<DockLayoutHeaderTemplateContext> | null | undefined>();

    readonly template = inject<TemplateRef<DockPanelContext>>(TemplateRef);

    static ngTemplateContextGuard(_directive: DockPanel, context: unknown): context is DockPanelContext {
        return true;
    }
}

/**
 * The content of all the panels of the `panels` input: `<ng-template [pDockPanelItem]="files()" let-file="data">`. The value of the
 * input is only used to infer the type of the data.
 * @group Components
 */
@Directive({
    selector: 'ng-template[pDockPanelItem]',
    standalone: true
})
export class DockPanelItemTemplate<T = any> {
    /**
     * The panels, only used to infer the type of their data.
     */
    readonly pDockPanelItem = input<readonly DockPanelItem<T>[] | '' | null | undefined>();

    readonly template = inject<TemplateRef<DockPanelItemContext<T>>>(TemplateRef);

    static ngTemplateContextGuard<T>(_directive: DockPanelItemTemplate<T>, context: unknown): context is DockPanelItemContext<T> {
        return true;
    }
}

/**
 * DockLayout is a workspace whose panels the user arranges: tabs, splits, floating windows and panels minimized to the edges, with the mouse, by touch or with the keyboard. The content of a panel is kept when it moves, and the layout is plain JSON to save and restore.
 * @group Components
 */
@Component({
    selector: 'p-dock-layout, p-docklayout',
    standalone: true,
    imports: [NgTemplateOutlet, SharedModule, BindModule, SvgIcon, TieredMenu],
    template: `
        <ng-template #icon let-path>
            <svg [class]="cx('buttonIcon')" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" [pBind]="ptm('buttonIcon')">
                <path [attr.d]="path" />
            </svg>
        </ng-template>

        <ng-template #label let-panel let-active="active">
            @if (iconData(panel.icon); as data) {
                <svg pIcon [icon]="data" [class]="cx('tabIcon')" [pBind]="ptm('tabIcon')"></svg>
            } @else if (iconClass(panel.icon); as name) {
                <span [class]="cn(cx('tabIcon'), name)" aria-hidden="true" [pBind]="ptm('tabIcon')"></span>
            }
            @if (panel.headerTemplate ?? headerTemplate(); as template) {
                <ng-container *ngTemplateOutlet="template; context: { $implicit: panel.header, panel: panel.id, active, unsaved: panel.unsaved, badge: panel.badge }" />
            } @else {
                <span [class]="cx('tabLabel')" [pBind]="ptm('tabLabel')">{{ panel.header }}</span>
                @if (panel.badge !== null && panel.badge !== '') {
                    <span [class]="cx('tabBadge')" [pBind]="ptm('tabBadge')">{{ panel.badge }}</span>
                }
                @if (panel.unsaved) {
                    <span [class]="cx('unsavedMark')" [attr.title]="labelOf('unsaved')" [pBind]="ptm('unsavedMark')"
                        ><span class="p-hidden-accessible">{{ labelOf('unsaved') }}</span></span
                    >
                }
            }
        </ng-template>

        <div
            #area
            [class]="cx('area')"
            data-p-dock-area=""
            [style.position]="'relative'"
            [style.isolation]="'isolate'"
            [style.min-width]="'0'"
            [style.min-height]="'0'"
            [style.grid-area]="'1 / 2'"
            [style.column-gap]="gapLength"
            [style.row-gap]="headerLength"
            [pBind]="ptm('area')"
        >
            @for (region of regions(); track region.key) {
                @let active = panelOf(region.group.active);
                <div
                    [class]="cx('group', { region, active: isActiveRegion(region) })"
                    role="group"
                    [attr.aria-label]="active.header"
                    [attr.data-p-group]="region.key"
                    [attr.slot]="'group ' + region.key"
                    [attr.inert]="region.visible ? null : ''"
                    [style.position]="'absolute'"
                    [style.box-sizing]="'border-box'"
                    [style.inset-inline-start]="region.box.start"
                    [style.top]="region.box.top"
                    [style.width]="region.box.width"
                    [style.height]="region.box.height"
                    [style.visibility]="region.visible ? null : 'hidden'"
                    [style.clip-path]="region.visible ? null : hiddenClip"
                    [style.z-index]="region.z"
                    [pBind]="ptm('group')"
                >
                    <div [class]="cx('header', { draggable: canDragHeader(region) })" [style.display]="'flex'" [style.height]="headerLength" [style.box-sizing]="'border-box'" [pBind]="ptm('header')">
                        <div [class]="cx('tabList')" role="tablist" [attr.aria-label]="labelOf('panels')" [pBind]="ptm('tabList')">
                            @for (id of region.group.panels; track id) {
                                @let panel = panelOf(id);
                                @let selected = id === region.group.active;
                                <button
                                    type="button"
                                    role="tab"
                                    [class]="cx('tab', { selected, draggable: canDragTab(region, id), dragged: drag()?.panels?.includes(id) })"
                                    [id]="domId('tab', id)"
                                    [attr.data-p-tab]="id"
                                    [attr.data-p-active]="selected"
                                    [attr.aria-selected]="selected"
                                    [attr.aria-controls]="domId('panel', id)"
                                    [attr.aria-haspopup]="hasMenu(region) ? 'menu' : null"
                                    [attr.aria-busy]="closing().has(id) ? 'true' : null"
                                    [attr.tabindex]="selected ? 0 : -1"
                                    (click)="onTabClick(id)"
                                    [pBind]="ptm('tab', { context: { panel: id, active: selected } })"
                                >
                                    <ng-container *ngTemplateOutlet="label; context: { $implicit: panel, active: selected }" />
                                </button>
                            }
                        </div>
                        @if (region.kind === 'overlay' && canPin(region.group.active)) {
                            <button type="button" [class]="cx('button')" [attr.aria-label]="labelOf('pin')" [attr.title]="labelOf('pin')" (click)="pin(region.group.active)" [pBind]="ptm('button')">
                                <ng-container *ngTemplateOutlet="icon; context: { $implicit: icons.pin }" />
                            </button>
                        }
                        @if (hasMenu(region)) {
                            <button
                                type="button"
                                [class]="cx('button')"
                                data-p-menu=""
                                aria-haspopup="menu"
                                [attr.aria-expanded]="menuFor()?.region === region.key"
                                [attr.aria-label]="message('options', { panel: active.header })"
                                [attr.title]="message('options', { panel: active.header })"
                                (click)="toggleMenu(region)"
                                [pBind]="ptm('button')"
                            >
                                <ng-container *ngTemplateOutlet="icon; context: { $implicit: icons.menu }" />
                            </button>
                        }
                        @if (canMaximize(region)) {
                            @let maximized = view().maximized === region.group.id;
                            <button
                                type="button"
                                [class]="cx('button')"
                                data-p-maximize=""
                                [attr.aria-label]="labelOf(maximized ? 'restoreSize' : 'maximize')"
                                [attr.title]="labelOf(maximized ? 'restoreSize' : 'maximize')"
                                (click)="toggleMaximized(region.group)"
                                [pBind]="ptm('button')"
                            >
                                <ng-container *ngTemplateOutlet="icon; context: { $implicit: maximized ? icons.restore : icons.maximize }" />
                            </button>
                        }
                        @if (canClose(region.group.active, region.kind)) {
                            <button
                                type="button"
                                [class]="cx('button')"
                                data-p-close=""
                                [attr.aria-label]="message('close', { panel: active.header })"
                                [attr.title]="message('close', { panel: active.header })"
                                (click)="requestClose(region.group.active, $event)"
                                [pBind]="ptm('button')"
                            >
                                <ng-container *ngTemplateOutlet="icon; context: { $implicit: icons.close }" />
                            </button>
                        }
                    </div>
                </div>
            }

            @for (host of hosts(); track host.id) {
                <div
                    [class]="cx('panel', { kind: host.kind })"
                    role="tabpanel"
                    [id]="domId('panel', host.id)"
                    [attr.data-p-panel]="host.id"
                    [attr.slot]="'panel ' + host.id"
                    [attr.aria-labelledby]="domId('tab', host.id)"
                    [attr.tabindex]="host.shown ? 0 : null"
                    [attr.inert]="host.shown ? null : ''"
                    [style.position]="'absolute'"
                    [style.box-sizing]="'border-box'"
                    [style.overflow]="'auto'"
                    [style.inset-inline-start]="host.box.start"
                    [style.top]="host.box.top"
                    [style.width]="host.box.width"
                    [style.height]="host.box.height"
                    [style.visibility]="host.shown ? null : 'hidden'"
                    [style.clip-path]="host.shown ? null : hiddenClip"
                    [style.z-index]="host.z"
                    [pBind]="ptm('panel', { context: { panel: host.id, active: host.shown } })"
                >
                    @let panel = panelOf(host.id);
                    @if (panel.template && (panel.keepAlive ? displayed().has(host.id) : host.shown)) {
                        <ng-container *ngTemplateOutlet="panel.template; context: { $implicit: panel.item ?? panel.id, data: panel.item?.data, active: host.shown }" />
                    }
                </div>
            }

            @for (item of separators(); track item.key) {
                <div
                    [class]="cx('separator', { separator: item.separator })"
                    role="separator"
                    [attr.tabindex]="canResize() ? 0 : null"
                    [attr.data-p-separator]="item.key"
                    [attr.slot]="'separator ' + item.key"
                    [attr.aria-orientation]="item.separator.direction === 'row' ? 'vertical' : 'horizontal'"
                    [attr.aria-valuenow]="item.now"
                    [attr.aria-valuemin]="item.min"
                    [attr.aria-valuemax]="item.max"
                    [attr.aria-label]="item.label"
                    [attr.aria-controls]="item.controls"
                    [attr.aria-disabled]="canResize() ? null : 'true'"
                    [style.position]="'absolute'"
                    [style.inset-inline-start]="item.box.start"
                    [style.top]="item.box.top"
                    [style.width]="item.box.width"
                    [style.height]="item.box.height"
                    [pBind]="ptm('separator')"
                ></div>
            }

            @for (region of regions(); track region.key) {
                @if (region.kind === 'floating' && !locked()) {
                    <button
                        type="button"
                        [class]="cx('resizeHandle')"
                        [attr.data-p-handle]="region.key"
                        [attr.slot]="'handle ' + region.key"
                        [attr.aria-label]="message('windowHandle', { panel: panelOf(region.group.active).header })"
                        [attr.aria-describedby]="uid + '_help'"
                        [style.position]="'absolute'"
                        [style.inset-inline-start]="handleBox(region.box).start"
                        [style.top]="handleBox(region.box).top"
                        [style.width]="handleBox(region.box).width"
                        [style.height]="handleBox(region.box).height"
                        [style.z-index]="region.z"
                        [pBind]="ptm('resizeHandle')"
                    ></button>
                }
            }

            @if (isEmpty()) {
                <div [class]="cx('empty')" [pBind]="ptm('empty')">
                    @if (emptyTemplate(); as template) {
                        <ng-container *ngTemplateOutlet="template" />
                    } @else {
                        <span>{{ labelOf('empty') }}</span>
                        @if (declared().length) {
                            <button type="button" [class]="cx('emptyButton')" data-p-reset="" (click)="onEmptyReset()" [pBind]="ptm('emptyButton')">{{ labelOf('reset') }}</button>
                        }
                    }
                </div>
            }

            @if (drag(); as current) {
                <div [class]="cx('dropIndicator')" data-p-drop="" aria-hidden="true" [style.position]="'absolute'" [style.pointer-events]="'none'" [style.visibility]="'hidden'" [pBind]="ptm('dropIndicator')"></div>
                <div [class]="cx('dragPreview')" data-p-preview="" aria-hidden="true" [style.position]="'absolute'" [style.left]="'0'" [style.top]="'0'" [style.pointer-events]="'none'" [style.visibility]="'hidden'" [pBind]="ptm('dragPreview')">
                    {{ current.label }}
                </div>
            }
        </div>

        @for (rail of rails(); track rail.side) {
            <div [class]="cx('rail', { side: rail.side })" role="group" [attr.aria-label]="labelOf('minimizedPanels')" [style.grid-area]="rail.area" [pBind]="ptm('rail')">
                @for (id of rail.panels; track id) {
                    <button
                        type="button"
                        [class]="cx('railButton')"
                        [attr.data-p-rail]="id"
                        [attr.aria-expanded]="overlay() === id"
                        [attr.aria-controls]="domId('panel', id)"
                        (click)="toggleOverlay(id)"
                        [pBind]="ptm('railButton', { context: { panel: id, active: overlay() === id } })"
                    >
                        <ng-container *ngTemplateOutlet="label; context: { $implicit: panelOf(id), active: overlay() === id }" />
                    </button>
                }
            </div>
        }

        <p-tiered-menu #menu [model]="menuItems()" [popup]="true" appendTo="body" [ariaLabel]="menuLabel()" [pt]="ptm('pcMenu')" [unstyled]="unstyled()" (onHide)="onMenuHide()" />
        @if (view().floating.length && !locked()) {
            <span hidden [id]="uid + '_help'">{{ labelOf('windowHelp') }}</span>
        }
        <span class="p-hidden-accessible" role="status" aria-live="polite" aria-atomic="true">{{ announcement() }}</span>
    `,
    providers: [DockLayoutStyle, { provide: PARENT_INSTANCE, useExisting: DockLayout }],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[attr.data-p]': 'dataP()',
        '[attr.role]': "ariaLabel() || ariaLabelledBy() ? 'region' : null",
        '[attr.aria-label]': 'ariaLabel()',
        '[attr.aria-labelledby]': 'ariaLabelledBy()',
        '[style.--docklayout-gap]': "gap() === undefined ? null : gap() + 'px'",
        '[style.display]': "$unstyled() ? 'grid' : null",
        '[style.grid-template-columns]': "'auto minmax(0, 1fr) auto'",
        '[style.grid-template-rows]': "'minmax(0, 1fr) auto'"
    },
    hostDirectives: [Bind]
})
export class DockLayout<T = any> extends BaseComponent<DockLayoutPassThrough> {
    componentName = 'DockLayout';

    bindDirectiveInstance = inject(Bind, { self: true });

    _componentStyle = inject(DockLayoutStyle);

    private readonly zone = inject(NgZone);

    private readonly errorHandler = inject(ErrorHandler);

    /** Whether the server rendered this element: what it holds then has to match at first. Read before the view is created. */
    private readonly hydrating = (inject(ElementRef).nativeElement as HTMLElement).hasChildNodes();

    /******************** Inputs ********************/

    /**
     * The layout, as plain JSON. The component writes it at each change, so it can be bound two-way with `[(layout)]`, and writing a saved one back restores everything. Without it, all the panels start in one group.
     * @group Props
     */
    readonly layout = model<DockLayoutState | null | undefined>();
    /**
     * Panels created from data, such as the open files of an editor. They share the template of `pDockPanelItem`, and add to the panels declared with `pDockPanel`.
     * @group Props
     */
    readonly panels = input<readonly DockPanelItem<T>[] | null | undefined>();
    /**
     * Key under which the layout is saved in the browser and read back.
     * @group Props
     */
    readonly stateKey = input<string | null | undefined>();
    /**
     * Where the layout is saved: `session` until the tab of the browser is closed, `local` for good.
     * @defaultValue 'session'
     * @group Props
     */
    readonly stateStorage = input<'session' | 'local'>('session');
    /**
     * Whether the arrangement is fixed: no panel can be moved, floated, minimized or resized. Tabs, maximizing and closing keep working.
     * @defaultValue false
     * @group Props
     */
    readonly locked = input<boolean, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether the separators move. Defaults to true, and to false when the layout is locked.
     * @group Props
     */
    readonly resizable = input<boolean | undefined, unknown>(undefined, { transform: optionalBoolean });
    /**
     * Whether panels can be opened in floating windows.
     * @defaultValue true
     * @group Props
     */
    readonly floatable = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether panels can be minimized to the edges.
     * @defaultValue true
     * @group Props
     */
    readonly minimizable = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Whether a group can be maximized.
     * @defaultValue true
     * @group Props
     */
    readonly maximizable = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Width of the component, in pixels, below which every open panel is in a single group. The layout itself does not change, and comes back when there is room again. 0 never stacks.
     * @defaultValue 576
     * @group Props
     */
    readonly stackBelow = input<number, unknown>(576, { transform: (value: unknown) => numberAttribute(value, 576) });
    /**
     * Space between the groups, in pixels. Defaults to the gap design token.
     * @group Props
     */
    readonly gap = input<number | undefined, unknown>(undefined, { transform: (value: unknown) => (value === undefined || value === null ? undefined : Math.max(0, numberAttribute(value, 6))) });
    /**
     * Whether F6 and Shift+F6 go to the next and to the previous group while the focus is in the layout.
     * @defaultValue true
     * @group Props
     */
    readonly groupNavigation = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Texts of the component. They win over the `dockLayout` section of the translation; missing keys keep the translated or default text.
     * @group Props
     */
    readonly labels = input<Partial<DockLayoutLabels> | undefined>();
    /**
     * Accessible name of the layout, which makes it a region of the page.
     * @group Props
     */
    readonly ariaLabel = input<string | undefined>();
    /**
     * Identifier of the element that labels the layout.
     * @group Props
     */
    readonly ariaLabelledBy = input<string | undefined>();

    /******************** Outputs ********************/

    /**
     * Callback to invoke when the layout changes, after `layout` is updated: once at the end of a drag or of a resize.
     * @param {DockLayoutChangeEvent} event - Custom layout change event.
     * @group Emits
     */
    readonly onLayoutChange = output<DockLayoutChangeEvent>();
    /**
     * Callback to invoke when another panel becomes the active one: the panel in front in the group used last.
     * @param {DockLayoutActivePanelChangeEvent} event - Custom active panel change event.
     * @group Emits
     */
    readonly onActivePanelChange = output<DockLayoutActivePanelChangeEvent>();
    /**
     * Callback to invoke before a panel is closed. `preventDefault()` keeps it open, `waitUntil(promise)` waits for an answer.
     * @param {DockLayoutBeforeCloseEvent} event - Custom before close event.
     * @group Emits
     */
    readonly onBeforeClose = output<DockLayoutBeforeCloseEvent>();
    /**
     * Callback to invoke when a panel is closed. For a panel created from data, it is the time to remove it from the data.
     * @param {DockLayoutCloseEvent} event - Custom close event.
     * @group Emits
     */
    readonly onClose = output<DockLayoutCloseEvent>();

    /******************** Templates ********************/

    /**
     * Custom content of the tabs. It is inside a button: text and icons only.
     * @param {DockLayoutHeaderTemplateContext} context - header context.
     * @see {@link DockLayoutHeaderTemplateContext}
     * @group Templates
     */
    readonly headerTemplate = contentChild<TemplateRef<DockLayoutHeaderTemplateContext>>('header', { descendants: false });
    /**
     * Custom content shown when every panel is closed.
     * @group Templates
     */
    readonly emptyTemplate = contentChild<TemplateRef<void>>('empty', { descendants: false });

    private readonly panelTemplates = contentChildren(DockPanel, { descendants: false });

    private readonly itemTemplate = contentChild(DockPanelItemTemplate, { descendants: false });

    private readonly areaEl = viewChild.required<ElementRef<HTMLDivElement>>('area');

    private readonly menu = viewChild.required<TieredMenu>('menu');

    /******************** State ********************/

    protected readonly iconData = iconData;

    protected readonly iconClass = iconClass;

    protected readonly icons = ICONS;

    protected readonly handleBox = handleBox;

    protected readonly gapLength = GAP;

    protected readonly headerLength = HEADER;

    /** A hidden panel can hold content with `visibility: visible`, which would show through. */
    protected readonly hiddenClip = 'inset(100%)';

    readonly uid = uuid('pn_id_');

    /**
     * Texts of the component: the labels input, then the `dockLayout` section of the translation, then English.
     */
    readonly mergedLabels = injectLabels<DockLayoutLabels>('dockLayout', DOCKLAYOUT_DEFAULT_LABELS, this.labels);

    private readonly $locale = injectLocale();

    /** The panels the application declares, by id. */
    private readonly panelMap = computed<ReadonlyMap<string, Panel>>(() => {
        const map = new Map<string, Panel>();
        for (const panel of this.panelTemplates()) {
            const id = panel.pDockPanel();
            if (id && !map.has(id)) {
                map.set(id, {
                    id,
                    header: panel.header() ?? id,
                    icon: panel.icon(),
                    closable: panel.closable(),
                    movable: panel.movable(),
                    minSize: minSizeOfPanel(panel.minSize()),
                    badge: panel.badge() ?? null,
                    unsaved: panel.unsaved(),
                    keepAlive: panel.keepAlive(),
                    headerTemplate: panel.headerTemplate() ?? undefined,
                    template: panel.template,
                    item: null
                });
            }
        }
        const template = this.itemTemplate()?.template;
        for (const item of this.panels() ?? []) {
            if (item?.id && !map.has(item.id)) {
                map.set(item.id, {
                    id: item.id,
                    header: item.header ?? item.id,
                    icon: item.icon,
                    closable: item.closable ?? true,
                    movable: item.movable ?? true,
                    minSize: minSizeOfPanel(item.minSize),
                    badge: item.badge ?? null,
                    unsaved: item.unsaved ?? false,
                    keepAlive: item.keepAlive ?? true,
                    headerTemplate: undefined,
                    template,
                    item
                });
            }
        }
        return map;
    });

    readonly declared = computed<readonly string[]>(() => [...this.panelMap().keys()], { equal: sameList });

    /** The value of `layout` that this component wrote: it is not read again. */
    private written: DockLayoutState | null | undefined;

    /** What was last read from `layout`: the application has nothing to learn from it. */
    private read: Layout | null = null;

    /** The first layout the application gave, for `reset`. */
    private initial: DockLayoutState | null | undefined;

    private readonly state = linkedSignal<DockLayoutState | null | undefined, Layout>({
        source: this.layout,
        computation: (given, previous) => {
            if (previous && (given === this.written || !given)) {
                return previous.value;
            }
            this.initial ??= given;
            const layout = readLayout(given);
            this.read = given ? layout : null;
            return layout;
        }
    });

    /** The panels declared since the component exists. */
    private readonly seen = new Set<string>();

    /** The panels declared the last time the layout was brought up to date. */
    private present: ReadonlySet<string> = new Set();

    /** Panels asked for with `open` before they are declared. */
    private readonly requests = signal<ReadonlyMap<string, Request>>(new Map());

    private readonly known = computed<ReadonlySet<string>>(() => new Set(this.declared()));

    /** The whole layout, with the panels that are not declared yet, or not any more. This is what is changed, written and saved. */
    private readonly whole = computed<Layout>(() => {
        const requests = this.requests();
        return settle(this.state(), this.declared(), this.seen, this.present, new Map([...requests].map(([id, request]) => [id, (layout: Layout) => this.targetOf(layout, request)])));
    });

    /**
     * The layout as it is shown: with the panels that exist.
     */
    readonly view = computed<Layout>(() => visibleLayout(this.whole(), this.known(), this.maximizable()));

    private readonly openIds = computed<readonly string[]>(() => openPanels(this.view()), { equal: sameList });

    private readonly metrics = signal<Metrics | null>(null, { equal: (a, b) => a === b || (!!a && !!b && a.width === b.width && a.height === b.height && a.gap === b.gap && a.header === b.header) });

    readonly stacked = computed(() => {
        const metrics = this.metrics();
        return !!metrics && metrics.width > 0 && metrics.width < this.stackBelow();
    });

    private readonly limits = computed<Limits>(() => {
        const panels = this.panelMap();
        return {
            gap: this.metrics()?.gap ?? 0,
            of: (group) =>
                group.panels.reduce(
                    (size, id) => {
                        const min = panels.get(id)?.minSize;
                        return min ? { width: Math.max(size.width, min.width), height: Math.max(size.height, min.height) } : size;
                    },
                    { width: 0, height: 0 }
                )
        };
    });

    /** The docked groups with sizes that respect the smallest ones in the room there is. */
    private readonly fitted = computed(() => {
        const root = this.view().root;
        const metrics = this.metrics();
        return metrics?.width ? fit(root, metrics, this.limits()) : root;
    });

    private readonly geometry = computed<Geometry>(() => geometryOf(this.fitted()));

    readonly drag = signal<Drag | null>(null);

    readonly dragging = computed(() => !!this.drag());

    /** The minimized panel shown over the layout. */
    readonly overlay = linkedSignal<Layout, string | null>({
        source: this.view,
        computation: (view, previous) => (previous?.value && view.minimized.some((item) => item.panel === previous.value) ? previous.value : null)
    });

    private readonly lastUsed = signal<string | null>(null);

    /**
     * Identifier of the active panel: the one in front in the group used last. Null when none is open.
     */
    readonly activePanel = computed<string | null>(() => {
        const last = this.lastUsed();
        const view = this.view();
        const open = this.openIds();
        if (last && open.includes(last)) {
            if (this.stacked() || view.minimized.some((item) => item.panel === last)) {
                return this.stacked() || this.overlay() === last ? last : (groupsOf(view.root)[0]?.active ?? last);
            }
            return groupOf(view, last)?.active ?? last;
        }
        return groupsOf(view.root)[0]?.active ?? view.floating.at(-1)?.active ?? open[0] ?? null;
    });

    protected readonly regions = computed<Region[]>(() => {
        const view = this.view();
        const open = this.openIds();
        if (this.stacked()) {
            return open.length ? [{ key: 'stack', kind: 'stack', group: { id: 'stack', panels: [...open], active: this.activePanel()! }, box: cssBox(FULL_BOX), z: null, visible: true }] : [];
        }
        // the whole layout shows during a drag, to be able to drop anywhere
        const maximized = this.dragging() ? null : view.maximized;
        const regions: Region[] = this.geometry().groups.map(({ group, box }) => ({
            key: group.id,
            kind: 'docked',
            group,
            box: cssBox(group.id === maximized ? FULL_BOX : box),
            z: null,
            visible: !maximized || group.id === maximized
        }));
        const metrics = this.metrics();
        view.floating.forEach((group, index) => {
            const bounds = metrics ? reachable(group, metrics, metrics.header, this.limits().of(group)) : group;
            regions.push({ key: group.id, kind: 'floating', group, box: pixelBox(bounds), z: 10 + index, visible: true });
        });
        const overlay = this.overlay();
        const minimized = overlay && view.minimized.find((item) => item.panel === overlay);
        if (minimized) {
            const width = `min(${OVERLAY_WIDTH}, 100%)`;
            const height = `min(${OVERLAY_HEIGHT}, 100%)`;
            const box: CssBox = minimized.side === 'bottom' ? { start: '0px', top: `calc(100% - ${height})`, width: '100%', height } : { start: minimized.side === 'start' ? '0px' : `calc(100% - ${width})`, top: '0px', width, height: '100%' };
            regions.push({ key: ' overlay', kind: 'overlay', group: { id: ' overlay', panels: [overlay], active: overlay }, box, z: 10 + view.floating.length, visible: true });
        }
        return regions;
    });

    /** Open panels in the order they were opened: their elements never move in the document. */
    private readonly hostOrder = linkedSignal<readonly string[], readonly string[]>({
        source: this.openIds,
        computation: (open, previous) => {
            const kept = (previous?.value ?? []).filter((id) => open.includes(id));
            return [...kept, ...open.filter((id) => !kept.includes(id))];
        }
    });

    protected readonly hosts = computed(() => {
        const byPanel = new Map<string, Region>();
        this.regions().forEach((region) => region.group.panels.forEach((id) => byPanel.set(id, region)));
        return this.hostOrder().map((id) => {
            const region = byPanel.get(id);
            const shown = !!region?.visible && region.group.active === id;
            return { id, shown, kind: region?.kind, z: shown ? region.z : null, box: contentBox(region?.box ?? cssBox(FULL_BOX)) };
        });
    });

    /** The panels shown at least once since they are open: their content exists. Read at every render: one that is not would be missed. */
    protected readonly displayed = linkedSignal<{ shown: string[]; open: readonly string[] }, ReadonlySet<string>>({
        source: () => ({
            shown: this.hosts()
                .filter((host) => host.shown)
                .map((host) => host.id),
            open: this.openIds()
        }),
        computation: ({ shown, open }, previous) => new Set([...(previous?.value ?? []), ...shown].filter((id) => open.includes(id)))
    });

    protected readonly separators = computed(() => {
        const root = this.fitted();
        if (!root || this.stacked() || (this.view().maximized && !this.dragging())) {
            return [];
        }
        const metrics = this.metrics();
        const percent = (value: number) => Math.round(value * 100);
        return this.geometry().separators.map((separator) => {
            const range = separatorRange(root, separator, metrics ?? { width: 0, height: 0 }, this.limits());
            const [first, second] = [separator.first, separator.second].map((node) => groupsOf(node)[0].active);
            return {
                key: separatorKey(separator),
                separator,
                box: cssBox(separator.box),
                now: percent(range.now),
                min: percent(range.min),
                max: percent(range.max),
                label: this.message('resize', { first: this.panelOf(first).header, second: this.panelOf(second).header }),
                controls: this.domId('panel', first)
            };
        });
    });

    protected readonly rails = computed(() => {
        if (this.stacked()) {
            return [];
        }
        const areas: Record<DockLayoutMinimizedSide, string> = { start: '1 / 1', end: '1 / 3', bottom: '2 / 2' };
        return (['start', 'end', 'bottom'] as const)
            .map((side) => ({
                side,
                area: areas[side],
                panels: this.view()
                    .minimized.filter((item) => item.side === side)
                    .map((item) => item.panel)
            }))
            .filter((rail) => rail.panels.length);
    });

    /** Names of the slots in reading order: each group, then its panels, then the separator that follows. */
    private readonly slotNames = computed<readonly string[]>(
        () => {
            const names: string[] = [];
            const add = (region: Region) => {
                names.push(`group ${region.key}`, ...region.group.panels.map((id) => `panel ${id}`));
                if (region.kind === 'floating') {
                    names.push(`handle ${region.key}`);
                }
            };
            const regions = new Map(this.regions().map((region) => [region.key, region]));
            if (!this.stacked()) {
                for (const item of this.geometry().order) {
                    if ('group' in item) {
                        add(regions.get(item.group)!);
                        regions.delete(item.group);
                    } else {
                        names.push(`separator ${item.separator}`);
                    }
                }
            }
            // sorted by id: bringing a window to the front does not change the order of the Tab key
            [...regions.values()].sort((a, b) => (a.kind === b.kind ? (a.key < b.key ? -1 : 1) : a.kind === 'floating' ? -1 : 1)).forEach(add);
            const placed = new Set(names);
            this.hostOrder().forEach((id) => !placed.has(`panel ${id}`) && names.push(`panel ${id}`));
            return names;
        },
        { equal: sameList }
    );

    protected readonly isEmpty = computed(() => !this.openIds().length);

    readonly canResize = computed(() => this.resizable() ?? !this.locked());

    /** Panels whose closing waits for an answer. */
    protected readonly closing = signal<ReadonlyMap<string, Promise<boolean>>>(new Map());

    protected readonly menuFor = signal<{ panel: string; region: string } | null>(null);

    /** The items stay while the menu closes. */
    protected readonly menuItems = linkedSignal<{ panel: string; region: string } | null, MenuItem[]>({
        source: this.menuFor,
        computation: (target, previous) => (target ? this.buildMenu(target.panel, target.region) : (previous?.value ?? []))
    });

    protected readonly menuLabel = computed(() => {
        const target = this.menuFor();
        return target ? this.message('options', { panel: this.panelOf(target.panel).header }) : undefined;
    });

    readonly announcement = signal('');

    readonly dataP = computed(() => this.cn({ locked: this.locked(), stacked: this.stacked() }));

    private readonly domIds = new Map<string, number>();

    private slots: SlotOrder | null = null;

    private resizeObserver: ResizeObserver | undefined;

    private stopListening: (() => void)[] = [];

    /** Drops the gesture in progress, and the listeners it leaves until the click that follows it. */
    private dropGesture: (() => void) | null = null;

    private gesturing = false;

    /** Positions read once at the start of a drag. */
    private dropContext: (DropContext & { origin: DOMRect; scale: { x: number; y: number }; rtl: boolean }) | null = null;

    /** Whether something scrolled since the positions were read. */
    private contextStale = false;

    private stopWatchingScroll: (() => void) | null = null;

    private lastMove: PointerEvent | null = null;

    private hit: DropHit | null = null;

    private readonly touchHeld = new WeakSet<Element>();

    private announceTimer: ReturnType<typeof setTimeout> | undefined;

    /** The element of the component that had the focus last: when it goes away, the focus is given to its neighbour. */
    private focused: HTMLElement | null = null;

    /** Whether something is going to take the focus after the next render. */
    private focusPlanned = false;

    private destroyed = false;

    private frameTimer: ReturnType<typeof setTimeout> | undefined;

    /** The iframe that has the focus, as last seen, and whether the pointer is over one. */
    private focusedFrame: Element | null = null;

    private overFrame = false;

    /** Where the layout is saved. */
    private readonly storageKey = computed(() => (this.stateKey() ? `${this.stateStorage()} ${this.stateKey()}` : null));

    /** The place whose saved layout was looked for: nothing is written anywhere else. Undefined before the first time. */
    private loadedKey: string | null | undefined;

    /** Why the layout was changed from an effect, to tell the application once the page is up to date. A null action tells nothing. */
    private reason: { action: DockLayoutChangeAction | null; panel?: string } | null = null;

    /** The panel used last while everything was in one group. */
    private usedInStack: string | null = null;

    /** Whether an action of the user runs: the focus follows it. */
    private userAction = false;

    private adopted = false;

    private reported: string | null | undefined;

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));

        // the panels that come and go change the layout: written once the page is up to date, never during a change detection
        afterRenderEffect(() => {
            const whole = this.whole();
            this.declared();
            this.requests();
            untracked(() => this.adopt(whole));
        });

        afterRenderEffect(() => {
            const active = this.activePanel();
            untracked(() => {
                const previous = this.reported;
                this.reported = active;
                if (previous !== undefined && previous !== active) {
                    this.onActivePanelChange.emit({ panel: active, previousPanel: previous });
                }
            });
        });

        afterRenderEffect(() => {
            this.slotNames();
            this.regions();
            untracked(() => {
                if (!this.slots) {
                    return;
                }
                this.slots.sort(this.slotNames());
                this.holdTouch();
                this.rescueFocus();
                if (this.drag()) {
                    this.readDropContext();
                }
            });
        });

        // the tab in front is always in sight
        afterRenderEffect(() => {
            this.regions();
            this.panelMap();
            this.metrics();
            untracked(() => this.revealTabs());
        });

        // another key: the layout saved under it, before the next render
        effect(() => {
            const key = this.storageKey();
            untracked(() => this.loadedKey !== undefined && key !== this.loadedKey && this.changeKey());
        });

        // out of the single group, the panel in use stays in front
        effect(() => {
            const stacked = this.stacked();
            untracked(() => !stacked && this.leaveStack());
        });

        // a panel that went away takes its pending request to close with it
        effect(() => {
            const open = this.openIds();
            untracked(() => [...this.closing().keys()].forEach((id) => !open.includes(id) && this.setClosing(id, null)));
        });

        // a panel shown over the layout goes away when the user presses elsewhere
        effect((onCleanup) => {
            if (this.overlay() && !this.stacked() && isPlatformBrowser(this.platformId)) {
                onCleanup(this.watchOutside());
            }
        });

        // a drag cannot go on without its panels, nor in a layout that gets locked or stacked
        effect(() => {
            const drag = this.drag();
            if (drag && (this.locked() || this.stacked() || drag.panels.some((id) => !this.openIds().includes(id)))) {
                untracked(() => this.abortGesture());
            }
        });

        afterNextRender(() => this.connect());
    }

    onInit() {
        // the server cannot read the storage: with a page it rendered, the saved layout comes after the first render, that has to match
        if (isPlatformBrowser(this.platformId) && !this.hydrating) {
            this.restoreState();
        }
    }

    onDestroy() {
        this.destroyed = true;
        clearTimeout(this.frameTimer);
        this.dropGesture?.();
        this.stopWatchingScroll?.();
        this.resizeObserver?.disconnect();
        this.stopListening.forEach((stop) => stop());
        clearTimeout(this.announceTimer);
        clearTimeout(this.frameTimer);
    }

    /******************** Methods ********************/

    /**
     * Opens a panel, or brings it forward when it is already open. A closed panel goes back where it was, unless a target is given. A panel that is not declared yet is opened as soon as it is.
     * @param {string} id - identifier of the panel.
     * @param {DockLayoutOpenOptions} options - where to open it, and whether to give it the focus.
     * @returns whether the panel is open now.
     * @group Method
     */
    open(id: string, options: DockLayoutOpenOptions = {}): boolean {
        const request: Request = { ...options, side: this.logicalSide(options.side) };
        if (!this.panelMap().has(id)) {
            this.requests.update((requests) => new Map(requests).set(id, request));
            return false;
        }
        const view = this.view();
        if (openPanels(view).includes(id)) {
            this.showPanel(id, 'activate');
        } else {
            const whole = this.whole();
            const target = this.targetOf(whole, request);
            const placed = target ? place(whole, [id], target) : whole;
            const next = activatePanel(placed === whole ? putBack(whole, id, true, this.known()) : placed, id);
            this.lastUsed.set(id);
            this.commit(next, 'open', id);
            this.announce(this.message('opened', { panel: this.panelOf(id).header }));
        }
        if (options.focus) {
            this.focusLater(() => this.tabOf(id));
        }
        return true;
    }

    /**
     * Closes a panel, after onBeforeClose. A panel that is not closable stays open.
     * @param {string} id - identifier of the panel.
     * @returns a promise of whether the panel was closed.
     * @group Method
     */
    close(id: string): Promise<boolean> {
        return this.requestClose(id);
    }

    /**
     * Brings an open panel in front of its group, or shows it over the layout when it is minimized.
     * @param {string} id - identifier of the panel.
     * @returns whether the panel is open.
     * @group Method
     */
    activate(id: string): boolean {
        if (!openPanels(this.view()).includes(id)) {
            return false;
        }
        this.showPanel(id, 'activate');
        return true;
    }

    /**
     * Moves an open panel. Nothing moves when the layout is locked, or the panel is not movable.
     * @param {string} id - identifier of the panel.
     * @param {DockLayoutTarget} target - where to put it.
     * @returns whether it moved.
     * @group Method
     */
    move(id: string, target: DockLayoutTarget): boolean {
        const view = this.view();
        const resolved = this.targetOf(view, { ...target, side: this.logicalSide(target.side) });
        return !!resolved && this.canMove(id) && openPanels(view).includes(id) && this.commitMove('move', [id], resolved);
    }

    /**
     * Opens a panel in a floating window. It has to be open, movable, and the layout floatable and not locked.
     * @param {string} id - identifier of the panel.
     * @param {DockLayoutBounds} bounds - position and size of the window. Defaults to the middle of the layout.
     * @returns whether it changed something.
     * @group Method
     */
    float(id: string, bounds?: Partial<DockLayoutBounds>): boolean {
        return this.floatPanels([id], bounds);
    }

    /**
     * Minimizes a panel to an edge. It has to be open, movable, and the layout minimizable and not locked.
     * @param {string} id - identifier of the panel.
     * @param {DockLayoutMinimizedSide} side - the edge. Defaults to the nearest one.
     * @returns whether it changed something.
     * @group Method
     */
    minimize(id: string, side?: DockLayoutMinimizedSide): boolean {
        const view = this.view();
        if (!this.minimizable() || !this.canMove(id) || !openPanels(view).includes(id)) {
            return false;
        }
        const next = place(this.whole(), [id], { kind: 'minimized', side: side ?? this.edgeNear(id) });
        const hadFocus = this.hasFocus();
        if (!this.commit(next, 'minimize', id)) {
            return false;
        }
        this.overlay.set(null);
        this.announce(this.message('minimized', { panel: this.panelOf(id).header }));
        hadFocus && this.focusLater(() => this.railButtonOf(id));
        return true;
    }

    /**
     * Gives the whole layout to the group of a docked panel. The layout has to be maximizable.
     * @param {string} id - identifier of the panel.
     * @returns whether it changed something.
     * @group Method
     */
    maximize(id: string): boolean {
        const view = this.view();
        const group = groupsOf(view.root).find((other) => other.panels.includes(id));
        if (!group || !this.maximizable() || view.maximized === group.id) {
            return false;
        }
        this.lastUsed.set(id);
        this.commit({ ...activatePanel(this.whole(), id), maximized: group.id }, 'maximize', id);
        this.announce(this.message('maximized', { panel: this.panelOf(id).header }));
        return true;
    }

    /**
     * Gives the maximized group its size back.
     * @returns whether a group was maximized.
     * @group Method
     */
    restore(): boolean {
        if (!this.view().maximized) {
            return false;
        }
        this.commit({ ...this.whole(), maximized: null }, 'restore');
        this.announce(this.labelOf('restored'));
        return true;
    }

    /**
     * Goes back to the first layout that was given, or to a single group. The panels it does not close are opened again, and those it closes are closed without onBeforeClose.
     * @group Method
     */
    reset() {
        const next = settle(readLayout(this.initial), this.declared());
        this.lastUsed.set(null);
        this.commit(next, 'reset');
        this.announce(this.labelOf('resetDone'));
    }

    /**
     * Whether a panel is open: docked, floating or minimized. Reads signals, so it can be used in a template or a computed.
     * @param {string} id - identifier of the panel.
     * @group Method
     */
    isOpen(id: string): boolean {
        return this.openIds().includes(id);
    }

    /******************** Template helpers ********************/

    protected panelOf(id: string): Panel {
        return (
            this.panelMap().get(id) ?? {
                id,
                header: id,
                icon: undefined,
                closable: false,
                movable: false,
                minSize: { width: 0, height: 0 },
                badge: null,
                unsaved: false,
                keepAlive: true,
                headerTemplate: undefined,
                template: undefined,
                item: null
            }
        );
    }

    protected labelOf(key: keyof DockLayoutLabels): string {
        return this.mergedLabels()[key];
    }

    protected message(key: keyof DockLayoutLabels, params: Record<string, unknown>): string {
        return formatMessage(this.mergedLabels()[key], params, this.$locale());
    }

    /** The ids of the panels can hold any character, those of the elements cannot. */
    protected domId(kind: 'tab' | 'panel', id: string): string {
        let index = this.domIds.get(id);
        if (index === undefined) {
            this.domIds.set(id, (index = this.domIds.size));
        }
        return `${this.uid}_${kind}_${index}`;
    }

    protected isActiveRegion(region: Region): boolean {
        const active = this.activePanel();
        return !!active && region.group.panels.includes(active);
    }

    private canMove(id: string): boolean {
        return !this.locked() && this.panelOf(id).movable;
    }

    protected canPin(id: string): boolean {
        return this.canMove(id);
    }

    protected canDragTab(region: Region, id: string): boolean {
        return (region.kind === 'docked' || region.kind === 'floating') && this.canMove(id);
    }

    protected canDragHeader(region: Region): boolean {
        return region.kind === 'floating' ? !this.locked() : region.kind === 'docked' && region.group.panels.every((id) => this.canMove(id));
    }

    /** A locked layout keeps its closing buttons, except over a minimized panel. */
    protected canClose(id: string, kind: RegionKind): boolean {
        return this.panelOf(id).closable && (kind !== 'overlay' || !this.locked());
    }

    protected canMaximize(region: Region): boolean {
        return region.kind === 'docked' && this.maximizable() && (this.geometry().groups.length > 1 || !!this.view().maximized);
    }

    protected hasMenu(region: Region): boolean {
        return (region.kind === 'docked' || region.kind === 'floating') && (!this.locked() || (this.canResize() && region.kind === 'docked' && this.geometry().groups.length > 1));
    }

    /******************** Layout ********************/

    private logicalSide(side: DockLayoutSide | undefined): DockLayoutLogicalSide | undefined {
        if (side !== 'left' && side !== 'right') {
            return side;
        }
        return (side === 'left') === isRtl(this.el.nativeElement) ? 'end' : 'start';
    }

    private targetOf(layout: Layout, request: Request): Target | null {
        const { beside, side, index, size: given } = request;
        const size = given && given > 0 && given < 1 ? given : undefined;
        if (beside) {
            const group = groupOf(layout, beside);
            return !group ? null : side ? { kind: 'split', group: group.id, side, size } : { kind: 'group', group: group.id, index };
        }
        return side ? { kind: 'edge', side, size } : null;
    }

    /** Takes the panels that came into the layout, and tells the application. */
    private adopt(whole: Layout) {
        if (this.loadedKey === undefined) {
            // a page rendered by the server: the saved layout comes now, before anything is written over it
            this.restoreState();
            if (this.whole() !== whole) {
                return;
            }
        }
        const declared = this.declared();
        const first = !this.adopted;
        this.adopted = true;
        const { added, returning, activate } = arrivals(this.state(), declared, this.seen, this.present);
        const requests = [...this.requests()].filter(([id]) => declared.includes(id));
        declared.forEach((id) => this.seen.add(id));
        this.present = this.known();
        if (requests.length) {
            this.requests.update((all) => new Map([...all].filter(([id]) => !declared.includes(id))));
        }
        const { reason } = this;
        this.reason = null;
        const appeared = first || reason ? [] : activate ? [...added, ...returning] : added;
        const asked = requests.map(([id]) => id);
        const front = [...(activate ? appeared : []), ...asked].filter((id) => groupOf(whole, id)?.active === id).at(-1);
        if (front) {
            this.lastUsed.set(front);
        }
        if (whole !== this.read) {
            this.publish(front && !first ? activatePanel(whole, front) : whole, reason ? reason.action : first ? null : 'panels', reason?.panel ?? front);
        }
        const minimized = asked.find((id) => this.view().minimized.some((item) => item.panel === id));
        if (minimized) {
            this.showPanel(minimized, 'activate');
        }
        if (appeared.length) {
            this.announce(this.message('opened', { panel: this.names(appeared) }));
        }
        const focus = requests.find(([, request]) => request.focus)?.[0];
        if (focus) {
            this.focusLater(() => this.tabOf(focus));
        }
    }

    /** Makes a layout the current one. Returns false when it already is. */
    private commit(next: Layout, action: DockLayoutChangeAction, panel?: string): boolean {
        if (next === this.whole()) {
            return false;
        }
        // the maximized group is left with panels that are missing: they would hide everything when they come
        const over = this.view().maximized && next.maximized && !visibleLayout(next, this.known()).maximized;
        this.publish(over ? { ...next, maximized: null } : next, action, panel);
        return true;
    }

    private publish(given: Layout, action: DockLayoutChangeAction | null, panel?: string) {
        const next = action ? noteMissing(given, this.declared()) : given;
        this.zone.run(() => {
            this.written = next;
            this.read = next;
            this.layout.set(next);
            this.state.set(next);
            // what the component works out by itself at the start is not worth a write: it does the same the next time
            if (action) {
                this.saveState(next);
                this.onLayoutChange.emit({ layout: next, action, ...(panel === undefined ? {} : { panel }) });
            }
        });
    }

    /**
     * What the user works with stays in front: a missing panel of the same group, or a missing maximized group, does not cover it when
     * it arrives.
     */
    private keepInFront(region: Region | undefined) {
        const whole = this.whole();
        if (region && (region.kind === 'docked' || region.kind === 'floating') && whole !== this.view()) {
            const id = region.group.active;
            this.zone.run(() => this.commit(activatePanel(whole, id), 'activate', id));
        }
    }

    private leaveStack() {
        const id = this.usedInStack;
        this.usedInStack = null;
        if (!id || !this.openIds().includes(id)) {
            return;
        }
        this.lastUsed.set(id);
        if (this.view().minimized.some((item) => item.panel === id)) {
            this.overlay.set(id);
            return;
        }
        const next = activatePanel(this.whole(), id);
        if (next !== this.whole()) {
            this.reason = { action: 'activate', panel: id };
            this.state.set(next);
        }
    }

    private get storage(): Storage | undefined {
        const view = this.document.defaultView;
        return this.stateStorage() === 'local' ? view?.localStorage : view?.sessionStorage;
    }

    private saveState(layout: Layout) {
        const key = this.stateKey();
        if (!key || this.loadedKey !== this.storageKey() || !isPlatformBrowser(this.platformId)) {
            return;
        }
        try {
            this.storage?.setItem(key, JSON.stringify(layout));
        } catch {
            // no room, or the user refuses the storage: the layout still works
        }
    }

    /** Reads the layout saved under the key. Returns whether there is one. */
    private restoreState(): boolean {
        this.loadedKey = this.storageKey();
        const key = this.stateKey();
        try {
            const saved = key && this.storage?.getItem(key);
            const value: unknown = saved ? JSON.parse(saved) : null;
            if (value) {
                // read first, to know the layout the application gave
                this.state();
                this.state.set(readLayout(value));
                this.read = null;
                return true;
            }
        } catch {
            // not a layout, or no access to the storage
        }
        return false;
    }

    /** The key changed: its own layout, or else the one of the application, never the one that was saved under the other key. */
    private changeKey() {
        const before = this.loadedKey;
        const given = this.layout();
        const together = !!given && given !== this.written;
        if (together) {
            this.initial = given;
        }
        const found = this.restoreState();
        if (!found && (!before || !this.loadedKey) && !together) {
            // no key until now, or none from now on: the layout in use stays
            return;
        }
        this.state.set(settle(found ? this.state() : readLayout(this.initial), this.declared()));
        this.read = null;
        this.reason = { action: null };
        this.lastUsed.set(null);
        this.overlay.set(null);
    }

    private showPanel(id: string, action: DockLayoutChangeAction) {
        const view = this.view();
        this.lastUsed.set(id);
        if (this.stacked()) {
            this.usedInStack = id;
            return;
        }
        if (view.minimized.some((item) => item.panel === id)) {
            this.overlay.set(id);
            return;
        }
        this.commit(activatePanel(this.whole(), id), action, id);
    }

    /** Moves panels, gives the focus to the tab, and says where it went. */
    private commitMove(action: DockLayoutChangeAction, panels: readonly string[], target: Target): boolean {
        const before = this.view();
        const source = groupOf(before, panels[0]);
        const active = panels.length > 1 ? (source?.active ?? panels[0]) : panels[0];
        if (place(before, panels, target, active) === before) {
            return false;
        }
        const whole = this.whole();
        // everything the user sees of a group moves: what is missing of it goes along
        const all = source && source.panels.length === panels.length && source.panels.every((id) => panels.includes(id)) ? groupOf(whole, panels[0])!.panels : panels;
        const destination = target.kind === 'group' ? { ...target, index: wholeIndex(whole, target.group, this.known(), target.index) } : target;
        const hadFocus = this.hasFocus();
        if (!this.commit(place(whole, all, destination, active), action, active)) {
            return false;
        }
        this.lastUsed.set(active);
        this.announce(this.moveMessage(before, this.view(), panels, target));
        hadFocus && this.focusLater(() => this.tabOf(active));
        return true;
    }

    private moveMessage(before: Layout, next: Layout, panels: readonly string[], target: Target): string {
        const panel = this.names(panels);
        const rtl = isRtl(this.el.nativeElement);
        const visible = 'side' in target ? (target.side === 'start' ? (rtl ? 'Right' : 'Left') : target.side === 'end' ? (rtl ? 'Left' : 'Right') : target.side) : '';
        if (target.kind === 'edge') {
            return this.message(({ Left: 'movedLeft', Right: 'movedRight', top: 'movedTop', bottom: 'movedBottom' } as const)[visible as 'Left' | 'Right' | 'top' | 'bottom'], { panel });
        }
        if (target.kind === 'group' || target.kind === 'split') {
            const source = groupOf(before, panels[0]);
            if (target.kind === 'group' && source?.id === target.group) {
                const tabs = groupOf(next, panels[0])!.panels;
                return this.message('reordered', { panel, index: tabs.indexOf(panels[0]) + 1, count: tabs.length });
            }
            const neighbour = [...groupsOf(before.root), ...before.floating].find((group) => group.id === target.group)?.panels.filter((id) => !panels.includes(id))[0];
            const active = neighbour && (groupOf(next, neighbour)?.active ?? neighbour);
            const other = this.panelOf(active && !panels.includes(active) ? active : (neighbour ?? '')).header;
            const key = target.kind === 'group' ? 'joined' : ({ Left: 'placedLeft', Right: 'placedRight', top: 'placedAbove', bottom: 'placedBelow' } as const)[visible as 'Left' | 'Right' | 'top' | 'bottom'];
            return this.message(key, { panel, other });
        }
        return this.message(target.kind === 'floating' ? 'floated' : 'minimized', { panel });
    }

    private names(panels: readonly string[]): string {
        const names = panels.map((id) => this.panelOf(id).header);
        try {
            return new Intl.ListFormat(this.$locale(), { type: 'conjunction' }).format(names);
        } catch {
            return names.join(', ');
        }
    }

    private floatPanels(panels: string[], given: Partial<DockLayoutBounds> = {}): boolean {
        const view = this.view();
        const open = openPanels(view);
        const source = groupOf(view, panels[0]);
        if (!this.floatable() || !panels.every((id) => open.includes(id) && this.canMove(id))) {
            return false;
        }
        if (source && isFloating(view, source.id) && source.panels.length === panels.length && !Object.keys(given).length) {
            return false;
        }
        const area = this.metrics() ?? { width: 1000, height: 600 };
        const min = this.limits().of({ id: '', panels, active: panels[0] });
        const size = readBounds(given, { x: 0, y: 0, ...WINDOW_SIZE });
        const width = Math.round(Math.max(min.width, Math.min(size.width, area.width)));
        const height = Math.round(Math.max(min.height, Math.min(size.height, area.height)));
        const shift = view.floating.length * 28;
        const middle = { x: Math.max(0, Math.round((area.width - width) / 2 + shift)), y: Math.max(0, Math.round((area.height - height) / 4 + shift)), width, height };
        const { x, y } = readBounds(given, middle);
        return this.commitMove('float', panels, { kind: 'floating', bounds: { x, y, width, height } });
    }

    private edgeNear(id: string): DockLayoutMinimizedSide {
        const view = this.view();
        const area = this.metrics() ?? { width: 1000, height: 600, gap: 6, header: 38 };
        const group = groupOf(view, id);
        const docked = this.geometry().groups.find((item) => item.group.id === group?.id);
        const floating = view.floating.find((item) => item.id === group?.id);
        return docked ? nearestEdge(toRect(docked.box, area, area.gap), area.width) : floating ? nearestEdge(floating, area.width) : 'bottom';
    }

    /******************** Closing ********************/

    protected requestClose(id: string, originalEvent?: Event): Promise<boolean> {
        const pending = this.closing().get(id);
        if (pending) {
            return pending;
        }
        if (!openPanels(this.view()).includes(id) || !this.panelOf(id).closable) {
            return Promise.resolve(false);
        }
        const from = this.document.activeElement;
        const inside = this.hasFocus();
        let prevented = false;
        const answers: Promise<boolean>[] = [];
        const failed = this.emitBeforeClose({ panel: id, ...(originalEvent ? { originalEvent } : {}), preventDefault: () => (prevented = true), waitUntil: (answer) => answers.push(answer) });
        if (prevented || failed) {
            answers.forEach((answer) => Promise.resolve(answer).catch(() => {}));
            return Promise.resolve(false);
        }
        if (!answers.length) {
            this.finishClose(id, originalEvent);
            inside && this.focusLater(() => this.fallbackFocus());
            return Promise.resolve(true);
        }
        const answer: Promise<boolean> = Promise.all(answers)
            .then((values) => values.every((value) => value === true))
            .catch(() => false)
            .then((accepted) => {
                // the panel went away meanwhile: one that has its identifier now was not asked about
                if (this.destroyed || this.closing().get(id) !== answer) {
                    return false;
                }
                this.setClosing(id, null);
                const closes = accepted && this.isOpen(id) && this.panelOf(id).closable;
                closes && this.finishClose(id, originalEvent);
                inside && this.focusAfterAnswer(from, () => (closes ? this.fallbackFocus() : this.tabOf(id)));
                return closes;
            });
        this.setClosing(id, answer);
        return answer;
    }

    /** Asks the application. Returns whether a listener threw: Angular reports the error to the ErrorHandler, and `emit` says nothing of it. */
    private emitBeforeClose(event: DockLayoutBeforeCloseEvent): boolean {
        const handler = this.errorHandler;
        const own = Object.getOwnPropertyDescriptor(handler, 'handleError');
        const report = handler.handleError;
        let failed = false;
        handler.handleError = (error) => {
            failed = true;
            report.call(handler, error);
        };
        try {
            this.zone.run(() => this.onBeforeClose.emit(event));
        } finally {
            own ? Object.defineProperty(handler, 'handleError', own) : delete (handler as Partial<ErrorHandler>).handleError;
        }
        return failed;
    }

    private setClosing(id: string, answer: Promise<boolean> | null) {
        const closing = new Map(this.closing());
        answer ? closing.set(id, answer) : closing.delete(id);
        this.closing.set(closing);
    }

    private finishClose(id: string, originalEvent?: Event) {
        const view = this.view();
        if (!openPanels(view).includes(id)) {
            return;
        }
        const header = this.panelOf(id).header;
        const group = groupOf(view, id);
        const next = closePanel(this.whole(), id);
        if (this.activePanel() === id) {
            // the neighbour of its tab, or the group that takes its place
            const shown = visibleLayout(next, this.known());
            const left = group && [...groupsOf(shown.root), ...shown.floating].find((other) => other.id === group.id);
            const tabs = this.openIds();
            const index = tabs.indexOf(id);
            const neighbour = this.stacked() ? (tabs[index + 1] ?? tabs[index - 1]) : left?.active;
            if (neighbour) {
                this.lastUsed.set(neighbour);
                this.usedInStack = this.stacked() ? neighbour : null;
            }
        }
        this.commit(next, 'close', id);
        this.announce(this.message('closed', { panel: header }));
        this.zone.run(() => this.onClose.emit({ panel: id, ...(originalEvent ? { originalEvent } : {}) }));
    }

    protected onEmptyReset() {
        this.reset();
        this.focusLater(() => this.fallbackFocus());
    }

    /******************** Tabs, buttons and menu ********************/

    protected onTabClick(id: string) {
        this.showPanel(id, 'activate');
    }

    protected toggleMaximized(group: Group) {
        this.view().maximized === group.id ? this.restore() : this.maximize(group.active);
    }

    protected toggleOverlay(id: string) {
        if (this.overlay() === id) {
            this.overlay.set(null);
            return;
        }
        this.showPanel(id, 'activate');
        this.focusLater(() => this.tabOf(id));
    }

    private closeOverlay(focusButton: boolean) {
        const id = this.overlay();
        this.overlay.set(null);
        if (id && focusButton) {
            this.focusLater(() => this.railButtonOf(id));
        }
    }

    /** Docks a minimized panel where it was. */
    protected pin(id: string) {
        const view = this.view();
        if (!this.canMove(id)) {
            return;
        }
        const side = view.minimized.find((item) => item.panel === id)?.side ?? 'bottom';
        const whole = this.whole();
        const known = whole.places.some((other) => other.panel === id && (other.beside || other.bounds || [...groupsOf(whole.root), ...whole.floating].some((group) => group.id === other.group)));
        this.lastUsed.set(id);
        this.commit(activatePanel(known ? putBack(whole, id, true, this.known()) : place(whole, [id], { kind: 'edge', side }), id), 'move', id);
        this.announce(this.message('docked', { panel: this.panelOf(id).header }));
        this.focusLater(() => this.tabOf(id));
    }

    protected toggleMenu(region: Region) {
        if (this.menuFor()) {
            this.menu().hide();
            return;
        }
        this.openMenu(region.group.active, region);
    }

    private openMenu(id: string, region: Region) {
        const button = this.regionEl(region.key)?.querySelector<HTMLElement>('[data-p-menu]');
        if (!button) {
            return;
        }
        this.menuFor.set({ panel: id, region: region.key });
        const menu = this.menu();
        // the menu keeps its last target until it has faded out
        menu.target.set(button);
        menu.show({ currentTarget: button, relatedTarget: this.tabOf(id) });
        // the menu takes the focus once it has faded in: too late for a key pressed at once
        afterNextRender(() => menu.rootmenu()?.sublistViewChild()?.nativeElement?.focus({ preventScroll: true }), { injector: this.injector });
    }

    protected onMenuHide() {
        const target = this.menuFor();
        this.menuFor.set(null);
        const active = this.document.activeElement;
        // left with the Tab key: the page goes on from the tab
        if (target && active && active !== this.document.body && (active as HTMLElement).closest('[data-pc-name="tieredmenu"], [data-pc-name="tieredmenusub"]')) {
            this.tabOf(target.panel)?.focus({ preventScroll: true });
        }
    }

    private buildMenu(id: string, key: string): MenuItem[] {
        const region = this.regions().find((other) => other.key === key);
        if (!region || !region.group.panels.includes(id)) {
            return [];
        }
        const { group } = region;
        const view = this.view();
        const floating = region.kind === 'floating';
        const docked = this.geometry().groups.map((item) => item.group);
        const alone = group.panels.length === 1;
        const whole = group.panels;
        const rtl = isRtl(this.el.nativeElement);
        const [left, right]: DockLayoutLogicalSide[] = rtl ? ['end', 'start'] : ['start', 'end'];
        const item = (label: keyof DockLayoutLabels, menuIcon: IconData | undefined, enabled: boolean, command: () => void): MenuItem => ({ label: this.labelOf(label), icon: menuIcon, escape: true, disabled: !enabled, command });
        const movable = this.canMove(id);
        const index = group.panels.indexOf(id);
        // the windows after the docked groups, in an order that does not depend on the one in front
        const all = [...docked, ...[...view.floating].sort((a, b) => (a.id < b.id ? -1 : 1))];
        const nextGroup = all[(all.findIndex((other) => other.id === group.id) + 1) % all.length];
        const elsewhere = floating || docked.length > 1;

        const moves = (panels: string[], enabled: boolean): MenuItem[] => {
            const edge = (side: DockLayoutLogicalSide) => () => this.userMove(panels, { kind: 'edge', side });
            const sides = enabled && (elsewhere || panels.length < group.panels.length);
            return [item('moveLeft', MENU_ICONS.left, sides, edge(left)), item('moveRight', MENU_ICONS.right, sides, edge(right)), item('moveTop', MENU_ICONS.top, sides, edge('top')), item('moveBottom', MENU_ICONS.bottom, sides, edge('bottom'))];
        };
        const next = (panels: string[], enabled: boolean) => item('nextGroup', MENU_ICONS.next, enabled && !!nextGroup && nextGroup.id !== group.id, () => this.userMove(panels, { kind: 'group', group: nextGroup.id }));
        const float = (panels: string[], enabled: boolean) => item('float', MENU_ICONS.float, enabled, () => this.act(() => this.floatPanels([...panels])));

        const items: MenuItem[] = [];
        if (!this.locked()) {
            items.push(...moves([id], movable));
            if (!floating) {
                items.push(
                    item('splitBeside', MENU_ICONS.splitBeside, movable && !alone, () => this.userMove([id], { kind: 'split', group: group.id, side: 'end' })),
                    item('splitBelow', MENU_ICONS.splitBelow, movable && !alone, () => this.userMove([id], { kind: 'split', group: group.id, side: 'bottom' }))
                );
            }
            items.push(next([id], movable));
            if (!alone) {
                const shift = (by: number) => () => this.shiftTab(id, by);
                const leftStep = rtl ? 1 : -1;
                const free = (by: number) => movable && index + by >= 0 && index + by < group.panels.length;
                items.push(item('tabLeft', MENU_ICONS.tabLeft, free(leftStep), shift(leftStep)), item('tabRight', MENU_ICONS.tabRight, free(-leftStep), shift(-leftStep)));
            }
            if (floating) {
                items.push(
                    item(
                        'dock',
                        MENU_ICONS.dock,
                        whole.every((panel) => this.canMove(panel)),
                        () => this.dockWindow(group.id)
                    )
                );
            }
            if (this.floatable() && !(floating && alone)) {
                items.push(float([id], movable));
            }
            if (this.minimizable()) {
                items.push(item('minimize', MENU_ICONS.minimize, movable, () => this.act(() => this.minimize(id))));
            }
            if (!alone) {
                const free = whole.every((panel) => this.canMove(panel));
                items.push({
                    label: this.labelOf('wholeGroup'),
                    icon: MENU_ICONS.group,
                    escape: true,
                    disabled: !free,
                    items: [...moves(whole, free), next(whole, free), ...(this.floatable() && !floating ? [float(whole, free)] : [])]
                });
            }
        }
        const canResize = (direction: 'row' | 'column') => (floating ? !this.locked() : this.canResize() && !view.maximized && !!splitAround(view.root, group.id, direction));
        const row = canResize('row');
        const column = canResize('column');
        if (row || column) {
            const resize = (direction: 'row' | 'column', sign: 1 | -1) => () => this.resizeGroup(group.id, direction, sign);
            items.push({
                label: this.labelOf('size'),
                icon: MENU_ICONS.size,
                escape: true,
                items: [item('wider', undefined, row, resize('row', 1)), item('narrower', undefined, row, resize('row', -1)), item('taller', undefined, column, resize('column', 1)), item('shorter', undefined, column, resize('column', -1))]
            });
        }
        // also here, since a narrow header leaves its room to the tabs
        if (this.canMaximize(region)) {
            const maximized = view.maximized === group.id;
            items.push(item(maximized ? 'restoreSize' : 'maximize', maximized ? MENU_ICONS.restore : MENU_ICONS.maximize, true, () => this.act(() => (maximized ? this.restore() : this.maximize(id)))));
        }
        if (floating && !this.locked()) {
            const by = (x: number, y: number) => () => this.shiftWindow(group.id, x * WINDOW_MENU_STEP * (rtl ? -1 : 1), y * WINDOW_MENU_STEP);
            items.push({
                label: this.labelOf('window'),
                icon: MENU_ICONS.window,
                escape: true,
                items: [item('windowLeft', undefined, true, by(-1, 0)), item('windowRight', undefined, true, by(1, 0)), item('windowUp', undefined, true, by(0, -1)), item('windowDown', undefined, true, by(0, 1))]
            });
        }
        if (this.panelOf(id).closable) {
            items.push({ ...item('close', MENU_ICONS.close, true, () => void this.requestClose(id)), label: this.message('close', { panel: this.panelOf(id).header }) });
        }
        return items;
    }

    /** Runs an action of the user: the focus is taken as being in the component, it was in the menu. */
    private act(action: () => void) {
        this.userAction = true;
        try {
            action();
        } finally {
            this.userAction = false;
        }
    }

    private userMove(panels: readonly string[], target: Target) {
        const view = this.view();
        if (!panels.every((id) => this.canMove(id) && openPanels(view).includes(id))) {
            return;
        }
        this.act(() => this.commitMove('move', panels, target));
    }

    private shiftTab(id: string, by: number) {
        const group = groupOf(this.view(), id);
        const index = group ? group.panels.indexOf(id) + by : -1;
        if (group && index >= 0 && index < group.panels.length) {
            // counted before the tab leaves its place
            this.userMove([id], { kind: 'group', group: group.id, index: by > 0 ? index + 1 : index });
        }
    }

    private dockWindow(id: string) {
        const view = this.view();
        const group = view.floating.find((other) => other.id === id);
        if (!group || !group.panels.every((panel) => this.canMove(panel))) {
            return;
        }
        this.lastUsed.set(group.active);
        this.commit(dockGroup(this.whole(), id), 'move', group.active);
        this.announce(this.message('docked', { panel: this.names(group.panels) }));
        this.focusLater(() => this.tabOf(group.active));
    }

    private resizeGroup(id: string, direction: 'row' | 'column', sign: 1 | -1) {
        const view = this.view();
        const metrics = this.metrics();
        const floating = view.floating.find((group) => group.id === id);
        const group = floating ?? groupsOf(view.root).find((other) => other.id === id);
        if (!metrics || !group) {
            return;
        }
        if (floating) {
            const bounds = this.boundsOf(id)!;
            const step = sign * WINDOW_MENU_STEP;
            this.setWindow(id, direction === 'row' ? { ...bounds, width: bounds.width + step } : { ...bounds, height: bounds.height + step });
        } else {
            const root = this.fitted()!;
            const around = this.canResize() && splitAround(root, id, direction);
            if (!around) {
                return;
            }
            const last = !this.geometry().separators.some((other) => other.index === around.index && sameList(other.path.map(String), around.path.map(String)));
            const index = last ? around.index - 1 : around.index;
            const separator = this.geometry().separators.find((other) => other.index === index && sameList(other.path.map(String), around.path.map(String)))!;
            const range = separatorRange(root, separator, metrics, this.limits());
            const now = Math.max(range.min, Math.min(range.max, range.now + ((last ? -sign : sign) * MENU_STEP) / range.share));
            this.commit(this.withSeparator(separator, now, root), 'resize', group.active);
        }
        this.announceSize(id);
        this.focusLater(() => this.tabOf(group.active));
    }

    private withSeparator(separator: Pick<Separator, 'path' | 'index'>, now: number, shown: LayoutNode): Layout {
        const whole = this.whole();
        return { ...whole, root: moveSeparator(whole.root!, separator, now, shown) };
    }

    private announceSize(id: string) {
        const metrics = this.metrics()!;
        const docked = this.geometry().groups.find((item) => item.group.id === id);
        const size: Size | null = docked ? toRect(docked.box, metrics, metrics.gap) : this.boundsOf(id);
        if (size) {
            this.announce(this.message('resized', { width: Math.round((size.width / metrics.width) * 100), height: Math.round((size.height / metrics.height) * 100) }));
        }
    }

    /** Position of a floating window as it is shown. */
    private boundsOf(id: string): DockLayoutBounds | null {
        const group = this.view().floating.find((other) => other.id === id);
        const metrics = this.metrics();
        return group ? (metrics ? reachable(group, metrics, metrics.header, this.limits().of(group)) : { x: group.x, y: group.y, width: group.width, height: group.height }) : null;
    }

    private setWindow(id: string, bounds: DockLayoutBounds) {
        const metrics = this.metrics();
        const group = this.view().floating.find((other) => other.id === id);
        if (!metrics || !group || this.locked()) {
            return;
        }
        const next = reachable(bounds, metrics, metrics.header, this.limits().of(group));
        const rounded = { x: Math.round(next.x), y: Math.round(next.y), width: Math.round(next.width), height: Math.round(next.height) };
        this.commit(setBounds(this.whole(), id, rounded), bounds.width === group.width && bounds.height === group.height ? 'move' : 'resize', group.active);
    }

    private shiftWindow(id: string, x: number, y: number, focusTab = true) {
        const bounds = this.boundsOf(id);
        const group = this.view().floating.find((other) => other.id === id);
        if (!bounds || !group) {
            return;
        }
        this.setWindow(id, { ...bounds, x: bounds.x + x, y: bounds.y + y });
        this.announce(this.message('windowMoved', { panel: this.panelOf(group.active).header }));
        focusTab && this.focusLater(() => this.tabOf(group.active));
    }

    /******************** Elements ********************/

    private childWith(attribute: string, value: string): HTMLElement | null {
        // among the children only: a layout inside a panel has the same attributes
        return (Array.from(this.areaEl().nativeElement.children).find((child) => child.getAttribute(attribute) === value) as HTMLElement | undefined) ?? null;
    }

    private regionEl(key: string) {
        return this.childWith('data-p-group', key);
    }

    private tabOf(id: string): HTMLElement | null {
        const region = this.regions().find((other) => other.group.panels.includes(id));
        const tabs = region && this.regionEl(region.key)?.querySelectorAll<HTMLElement>('[data-p-tab]');
        return Array.from(tabs ?? []).find((tab) => tab.getAttribute('data-p-tab') === id) ?? null;
    }

    private railButtonOf(id: string): HTMLElement | null {
        const buttons = Array.from((this.el.nativeElement as HTMLElement).children).flatMap((child) => Array.from(child.querySelectorAll<HTMLElement>(':scope > [data-p-rail]')));
        return buttons.find((button) => button.getAttribute('data-p-rail') === id) ?? null;
    }

    /** The lists of tabs of this layout, not those of a layout in a panel. */
    private tabLists(): HTMLElement[] {
        return Array.from(this.areaEl().nativeElement.children).flatMap((child) => (child.hasAttribute('data-p-group') ? ((child.firstElementChild?.firstElementChild as HTMLElement | null) ?? []) : []));
    }

    /** Scrolls each list to its active tab, and marks the sides where it goes on. */
    private revealTabs() {
        const lists = this.tabLists().filter((list) => list.scrollWidth > list.clientWidth);
        const scale = lists.length ? this.scale() : null;
        for (const list of lists) {
            const tab = Array.from(list.children).find((child) => child.getAttribute('aria-selected') === 'true');
            if (tab) {
                // the list only: scrollIntoView would also scroll the page
                const [outer, inner] = [list.getBoundingClientRect(), tab.getBoundingClientRect()];
                const margin = Math.max(0, Math.min(FADE * scale!.x, (outer.width - inner.width) / 2));
                const before = outer.left + margin - inner.left;
                const after = inner.right - outer.right + margin;
                const by = inner.width > outer.width ? (isRtl(list) ? after : -before) : before > 0 ? -before : after > 0 ? after : 0;
                if (Math.abs(by) > 0.5) {
                    list.scrollLeft += by / scale!.x;
                }
            }
        }
        this.tabLists().forEach((list) => this.markOverflow(list));
    }

    private markOverflow(list: HTMLElement) {
        const hidden = list.scrollWidth - list.clientWidth;
        const left = hidden > 1 ? (isRtl(list) ? hidden + list.scrollLeft : list.scrollLeft) : 0;
        const more = [left > 1 ? 'left' : '', hidden - left > 1 ? 'right' : ''].filter(Boolean).join(' ');
        more ? list.setAttribute('data-p-more', more) : list.removeAttribute('data-p-more');
    }

    /** How much the page shrinks or enlarges the layout, with a transform or a zoom. */
    private scale(): { x: number; y: number } {
        const area = this.areaEl().nativeElement;
        const { width, height } = area.getBoundingClientRect();
        return { x: width / area.offsetWidth || 1, y: height / area.offsetHeight || 1 };
    }

    /******************** Focus ********************/

    private hasFocus(): boolean {
        const active = this.document.activeElement;
        if (!active || active === this.document.body) {
            // or it is on its way: with zone.js, two calls in a row have a render between them
            return this.userAction || this.focusPlanned || this.focusLost();
        }
        return this.userAction || (this.el.nativeElement as HTMLElement).contains(active);
    }

    /** Whether the element that had the focus is gone, and nothing took it. */
    private focusLost(): boolean {
        const active = this.document.activeElement;
        return !!this.focused && !this.focused.isConnected && (!active || active === this.document.body);
    }

    private focusLater(find: () => HTMLElement | null) {
        this.focusPlanned = true;
        this.cd.markForCheck();
        afterNextRender(
            () => {
                this.focusPlanned = false;
                if (!this.destroyed) {
                    (find() ?? this.fallbackFocus())?.focus({ preventScroll: true });
                }
            },
            { injector: this.injector }
        );
    }

    /**
     * The answer to a request to close came. It was given in a dialog most of the time, that goes away after this and leaves the focus
     * nowhere: it comes back here then. The user who went elsewhere meanwhile stays there.
     */
    private focusAfterAnswer(from: Element | null, find: () => HTMLElement | null) {
        const active = this.document.activeElement;
        if (!active || active === this.document.body || active === from) {
            this.focusLater(find);
            return;
        }
        const dialog = active.closest('dialog, [role="dialog"], [role="alertdialog"]');
        if (!dialog || dialog.contains(this.el.nativeElement)) {
            return;
        }
        // no event says that an element with the focus is gone
        const wait = () => {
            const current = this.document.activeElement;
            if (this.destroyed) {
                return;
            }
            if (current && dialog.contains(current)) {
                requestAnimationFrame(wait);
            } else if (!current || current === this.document.body) {
                find()?.focus({ preventScroll: true });
            }
        };
        this.zone.runOutsideAngular(() => requestAnimationFrame(wait));
    }

    private fallbackFocus(): HTMLElement | null {
        const active = this.activePanel();
        const found = active && (this.tabOf(active) ?? this.railButtonOf(active));
        if (found) {
            return found;
        }
        // nothing is open: the button that restores the layout, or else the empty area
        const area = this.areaEl().nativeElement;
        const button = area.querySelector<HTMLElement>('button');
        if (!button) {
            area.tabIndex = -1;
        }
        return button ?? area;
    }

    /** Gives the focus to the active tab when what had it is gone or hidden. */
    private rescueFocus() {
        if (this.focusPlanned) {
            return;
        }
        const active = this.document.activeElement as HTMLElement | null;
        const child = active && this.slots?.childOf(active);
        const hidden = !!child && child.hasAttribute('inert');
        if (hidden || this.focusLost()) {
            this.focused = null;
            this.fallbackFocus()?.focus({ preventScroll: true });
        }
    }

    private announce(text: string) {
        this.announcement.set('');
        clearTimeout(this.announceTimer);
        // changed after a pause, so that the same text is read again
        this.announceTimer = setTimeout(() => this.announcement.set(text), 50);
    }

    /******************** Browser events ********************/

    private connect() {
        if (this.destroyed) {
            return;
        }
        const area = this.areaEl().nativeElement;
        const host = this.el.nativeElement as HTMLElement;
        this.slots = new SlotOrder(area);
        this.slots.sort(this.slotNames());
        this.holdTouch();
        this.zone.runOutsideAngular(() => {
            const listen = <E extends Event>(target: EventTarget, type: string, handler: (event: E) => void, options: AddEventListenerOptions = {}) => {
                target.addEventListener(type, handler as EventListener, options);
                this.stopListening.push(() => target.removeEventListener(type, handler as EventListener, options));
            };
            listen<PointerEvent>(area, 'pointerdown', (event) => this.onPointerDown(event));
            listen<MouseEvent>(area, 'dblclick', (event) => this.onDoubleClick(event));
            listen<MouseEvent>(area, 'contextmenu', (event) => this.onContextMenu(event));
            listen(area, 'scroll', (event) => this.onScroll(event), { capture: true, passive: true });
            listen(this.document.defaultView!, 'blur', () => {
                this.focusedFrame = null;
                setTimeout(() => this.watchFrames());
            });
            listen(this.document, 'focusin', (event) => (event.target as Element).tagName !== 'IFRAME' && (this.focusedFrame = null));
            listen(this.document, 'pointerover', (event) => {
                const over = (event.target as Element).tagName === 'IFRAME';
                if (over !== this.overFrame) {
                    this.overFrame = over;
                    over && this.watchFrames();
                }
            });
            listen<KeyboardEvent>(host, 'keydown', (event) => this.onKeydown(event));
            listen<FocusEvent>(host, 'focusin', (event) => this.onFocusIn(event));
            listen<FocusEvent>(host, 'focusout', (event) => this.onFocusOut(event));
            this.measure();
            if (typeof ResizeObserver !== 'undefined') {
                this.resizeObserver = new ResizeObserver(() => this.measure());
                this.resizeObserver.observe(area);
            }
        });
    }

    private onScroll(event: Event) {
        this.slots?.onScroll(event.target);
        const list = event.target as HTMLElement;
        if (list.parentElement?.parentElement?.parentElement === this.areaEl().nativeElement && list.getAttribute('role') === 'tablist') {
            this.markOverflow(list);
        }
    }

    /**
     * A press in an iframe is not seen from here, only the focus that it takes. The window loses the focus then, but Firefox does not
     * say it, and no browser says that the focus goes from an iframe to another: this looks again while one has it or is under the pointer.
     */
    private watchFrames() {
        clearTimeout(this.frameTimer);
        if (this.destroyed) {
            return;
        }
        const active = this.document.activeElement;
        const frame = active?.tagName === 'IFRAME' ? active : null;
        const before = this.focusedFrame;
        this.focusedFrame = frame;
        if (frame || this.overFrame) {
            this.frameTimer = setTimeout(() => this.watchFrames(), 200);
        }
        if (!frame || frame === before) {
            return;
        }
        const child = this.slots?.childOf(frame) ?? null;
        const overlay = this.overlay();
        const region = this.regionOf(child);
        this.zone.run(() => {
            if (overlay && child?.getAttribute('data-p-panel') !== overlay) {
                this.closeOverlay(false);
            }
            if (region) {
                this.lastUsed.set(region.group.active);
                region.kind === 'floating' ? this.commit(activatePanel(this.whole(), region.group.active), 'activate', region.group.active) : this.keepInFront(region);
            }
        });
    }

    private measure() {
        const area = this.areaEl().nativeElement;
        const style = getComputedStyle(area);
        const metrics: Metrics = { width: area.clientWidth, height: area.clientHeight, gap: parseFloat(style.columnGap) || 0, header: parseFloat(style.rowGap) || 0 };
        // a layout that is not displayed keeps what it knew
        if (metrics.width && metrics.height) {
            this.metrics.set(metrics);
        }
    }

    /** A header scrolls its tabs with a finger, until a long press grabs one. Only a listener that is there before the touch can stop the scroll. */
    private holdTouch() {
        for (const child of Array.from(this.areaEl().nativeElement.children)) {
            const header = child.hasAttribute('data-p-group') ? child.firstElementChild : null;
            if (header && !this.touchHeld.has(header)) {
                this.touchHeld.add(header);
                this.zone.runOutsideAngular(() => header.addEventListener('touchmove', (event) => this.dragging() && event.cancelable && event.preventDefault(), { passive: false }));
            }
        }
    }

    /** The child of the area an event is for, null when it belongs to a layout inside a panel. */
    private ownChild(target: EventTarget | null): HTMLElement | null {
        const element = target instanceof Element ? target : null;
        return element?.closest('[data-p-dock-area]') === this.areaEl().nativeElement ? (this.slots?.childOf(element) ?? null) : null;
    }

    private regionOf(child: HTMLElement | null): Region | undefined {
        const key = child?.getAttribute('data-p-group') ?? child?.getAttribute('data-p-handle');
        const panel = child?.getAttribute('data-p-panel');
        return this.regions().find((region) => (key !== null && key !== undefined ? region.key === key : !!panel && region.visible && region.group.active === panel));
    }

    private onFocusIn(event: FocusEvent) {
        this.focused = event.target as HTMLElement;
        const child = this.slots?.childOf(event.target as Element) ?? null;
        const active = this.regionOf(child)?.group.active;
        if (active && active !== this.activePanel()) {
            this.zone.run(() => this.lastUsed.set(active));
        }
        if (active && this.stacked()) {
            this.usedInStack = active;
        }
    }

    private onFocusOut(event: FocusEvent) {
        const next = event.relatedTarget as Node | null;
        if (next && !(this.el.nativeElement as HTMLElement).contains(next)) {
            this.focused = null;
        } else if (!next) {
            // the element is removed, or the user pressed where nothing takes the focus: only the first leaves it out of the document
            const element = event.target as HTMLElement;
            queueMicrotask(() => {
                if (this.focused === element && element.isConnected && this.document.activeElement !== element) {
                    this.focused = null;
                }
            });
        }
    }

    private onDoubleClick(event: MouseEvent) {
        const key = this.ownChild(event.target)?.getAttribute('data-p-separator');
        if (key) {
            this.zone.run(() => this.setSeparator(key, () => 0.5));
        }
    }

    private onContextMenu(event: MouseEvent) {
        const child = this.ownChild(event.target);
        const region = this.regionOf(child);
        const id = (event.target as Element).closest('[data-p-tab]')?.getAttribute('data-p-tab');
        if (!child?.hasAttribute('data-p-group') || !id || !region || !this.hasMenu(region) || (event as PointerEvent).pointerType === 'touch') {
            return;
        }
        event.preventDefault();
        this.zone.run(() => this.openMenu(id, region));
    }

    private watchOutside(): () => void {
        const outside = (event: Event) => {
            const id = this.overlay();
            const target = event.target as Element;
            if (!id || !(target instanceof Element)) {
                return;
            }
            const child = this.slots?.childOf(target);
            if (child?.getAttribute('data-p-group') === ' overlay' || child?.getAttribute('data-p-panel') === id || this.railButtonOf(id)?.contains(target)) {
                return;
            }
            // what a control of the panel opens at the end of the page, such as the list of a select, is not elsewhere
            let top = target;
            while (top.parentElement && top.parentElement !== this.document.body) {
                top = top.parentElement;
            }
            if (target === this.document.body || target === this.document.documentElement || top.contains(this.el.nativeElement)) {
                this.zone.run(() => this.closeOverlay(false));
            }
        };
        return this.zone.runOutsideAngular(() => {
            this.document.addEventListener('pointerdown', outside, true);
            this.document.addEventListener('focusin', outside, true);
            return () => {
                this.document.removeEventListener('pointerdown', outside, true);
                this.document.removeEventListener('focusin', outside, true);
            };
        });
    }

    /******************** Keyboard ********************/

    private onKeydown(event: KeyboardEvent) {
        if (event.defaultPrevented) {
            return;
        }
        if (!PASSING_KEYS.has(event.key) && this.whole() !== this.view()) {
            this.keepInFront(this.regionOf(this.slots?.childOf(event.target as Element) ?? null));
        }
        // the other keys are for the content, which does not need a change detection here
        const child = KEYS.has(event.key) ? this.slots?.childOf(event.target as Element) : null;
        if (!KEYS.has(event.key) || (child?.hasAttribute('data-p-panel') && event.key !== 'F6' && event.key !== 'Escape')) {
            return;
        }
        const handled = this.zone.run(() => this.handleKey(event));
        if (handled) {
            event.preventDefault();
            event.stopPropagation();
        }
    }

    private handleKey(event: KeyboardEvent): boolean {
        if (event.key === 'F6' && !event.ctrlKey && !event.altKey && !event.metaKey) {
            return this.groupNavigation() && this.goToGroup(event.shiftKey ? -1 : 1);
        }
        const target = event.target as HTMLElement;
        const child = this.slots?.childOf(target) ?? null;
        const minimized = target.getAttribute('data-p-rail');
        if (minimized !== null && event.key === 'Delete' && !event.ctrlKey && !event.altKey && !event.metaKey && this.railButtonOf(minimized) === target) {
            const closes = this.canClose(minimized, 'overlay');
            closes && void this.requestClose(minimized, event);
            return closes;
        }
        if (event.key === 'Escape') {
            if (this.coveredByOverlay(target)) {
                return false;
            }
            if (this.overlay()) {
                this.closeOverlay(true);
                return true;
            }
            return this.view().maximized && !this.stacked() ? this.restore() : false;
        }
        if (!child || this.ownChild(target) !== child) {
            return false;
        }
        const separator = child.getAttribute('data-p-separator');
        if (separator) {
            return this.onSeparatorKey(event, separator);
        }
        const handle = child.getAttribute('data-p-handle');
        if (handle) {
            return this.onHandleKey(event, handle);
        }
        const id = child.hasAttribute('data-p-group') && target.getAttribute('data-p-tab');
        return !!id && this.onTabKey(event, id, this.regionOf(child)!);
    }

    /**
     * Whether something is open over the layout: a dialog, a popover, a calendar. Escape is for it. Those that listen to the document
     * only close after this, so that they cannot say it with `preventDefault`.
     */
    private coveredByOverlay(target: Element): boolean {
        const host = this.el.nativeElement as HTMLElement;
        const near = target.closest('dialog, [role="dialog"], [role="alertdialog"]');
        if (near && host.contains(near)) {
            return true;
        }
        // the overlays of the library have a z-index in their style, unlike a banner that is there all the time
        return Array.from(this.document.querySelectorAll<HTMLElement>('dialog[open], [popover], [role][style*="z-index"]')).some((element) => {
            const overlay = element.tagName === 'DIALOG' || (element.hasAttribute('popover') && element.matches(':popover-open')) || ['dialog', 'alertdialog', 'complementary'].includes(element.getAttribute('role')!);
            return overlay && !element.contains(host) && !!element.getClientRects().length && getComputedStyle(element).visibility !== 'hidden';
        });
    }

    private onTabKey(event: KeyboardEvent, id: string, region: Region): boolean {
        const { panels } = region.group;
        const index = panels.indexOf(id);
        const key = logicalArrowKey(event.key, this.el.nativeElement);
        if (event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey)) {
            this.hasMenu(region) && this.openMenu(id, region);
            return this.hasMenu(region);
        }
        if (event.ctrlKey || event.altKey || event.metaKey) {
            return false;
        }
        if (event.key === 'Delete') {
            const closes = this.canClose(id, region.kind);
            closes && void this.requestClose(id, event);
            return closes;
        }
        const step = key === 'ArrowRight' ? 1 : key === 'ArrowLeft' ? -1 : 0;
        if (step && event.shiftKey) {
            region.kind !== 'stack' && this.shiftTab(id, step);
            return true;
        }
        const next = step ? (index + step + panels.length) % panels.length : key === 'Home' ? 0 : key === 'End' ? panels.length - 1 : -1;
        if (next < 0) {
            return false;
        }
        this.showPanel(panels[next], 'activate');
        this.focusLater(() => this.tabOf(panels[next]));
        return true;
    }

    private onSeparatorKey(event: KeyboardEvent, key: string): boolean {
        const separator = this.geometry().separators.find((other) => separatorKey(other) === key);
        if (!separator || !this.canResize()) {
            return false;
        }
        const pressed = logicalArrowKey(event.key, this.el.nativeElement);
        const [back, forth] = separator.direction === 'row' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown'];
        const step = pressed === forth ? KEY_STEP : pressed === back ? -KEY_STEP : 0;
        if (!step && pressed !== 'Home' && pressed !== 'End') {
            return false;
        }
        this.setSeparator(key, (range) => (step ? range.now + step / range.share : pressed === 'Home' ? range.min : range.max));
        return true;
    }

    private setSeparator(key: string, value: (range: ReturnType<typeof separatorRange>) => number) {
        const separator = this.geometry().separators.find((other) => separatorKey(other) === key);
        const root = this.fitted();
        const metrics = this.metrics();
        if (!separator || !root || !metrics || !this.canResize()) {
            return;
        }
        const range = separatorRange(root, separator, metrics, this.limits());
        const now = Math.max(range.min, Math.min(range.max, value(range)));
        if (Math.abs(now - range.now) > 1e-6) {
            this.commit(this.withSeparator(separator, now, root), 'resize');
        }
    }

    private onHandleKey(event: KeyboardEvent, id: string): boolean {
        const pressed = logicalArrowKey(event.key, this.el.nativeElement);
        const x = pressed === 'ArrowRight' ? 1 : pressed === 'ArrowLeft' ? -1 : 0;
        const y = pressed === 'ArrowDown' ? 1 : pressed === 'ArrowUp' ? -1 : 0;
        const bounds = this.boundsOf(id);
        if ((!x && !y) || !bounds || this.locked()) {
            return false;
        }
        if (event.shiftKey) {
            this.shiftWindow(id, x * WINDOW_KEY_STEP, y * WINDOW_KEY_STEP, false);
        } else {
            this.setWindow(id, { ...bounds, width: bounds.width + x * WINDOW_KEY_STEP, height: bounds.height + y * WINDOW_KEY_STEP });
            this.announceSize(id);
        }
        return true;
    }

    /** Goes to the next group. In a layout inside a panel, the last one leaves the key to the layout around it. */
    private goToGroup(step: 1 | -1): boolean {
        const names = this.slotNames();
        const regions = this.regions()
            .filter((region) => region.visible)
            .sort((a, b) => names.indexOf(`group ${a.key}`) - names.indexOf(`group ${b.key}`));
        if (!regions.length) {
            return false;
        }
        const child = this.slots?.childOf(this.document.activeElement) ?? null;
        const current = regions.findIndex((region) => region === this.regionOf(child));
        const next = current < 0 ? (step > 0 ? 0 : regions.length - 1) : current + step;
        const nested = !!(this.el.nativeElement as HTMLElement).parentElement?.closest('[data-p-dock-area]');
        if (nested && (next < 0 || next >= regions.length)) {
            return false;
        }
        const region = regions[(next + regions.length) % regions.length];
        this.lastUsed.set(region.group.active);
        this.tabOf(region.group.active)?.focus({ preventScroll: true });
        return true;
    }

    /******************** Pointer ********************/

    private onPointerDown(event: PointerEvent) {
        const child = event.isPrimary ? this.ownChild(event.target) : null;
        // a press inside a layout of a panel still brings the window that holds it to the front
        const holder = child ?? this.slots?.childOf(event.target as Element) ?? null;
        const region = this.regionOf(holder);
        if (region?.kind === 'floating' && this.view().floating.at(-1)?.id !== region.key) {
            this.zone.run(() => this.commit(bringToFront(this.whole(), region.key), 'activate', region.group.active));
        }
        if (holder?.hasAttribute('data-p-panel')) {
            this.keepInFront(region);
        }
        if (!child || event.button !== 0 || this.gesturing) {
            return;
        }
        const separator = child.getAttribute('data-p-separator');
        if (separator) {
            this.canResize() && this.startSeparator(event, child, separator);
        } else if (child.hasAttribute('data-p-handle')) {
            region && this.startWindow(event, child, region, true);
        } else if (child.hasAttribute('data-p-group') && region) {
            const target = event.target as Element;
            const tab = target.closest('[data-p-tab]');
            const id = tab?.getAttribute('data-p-tab');
            if (tab && id) {
                this.canDragTab(region, id) && this.startDrag(event, tab, [id], null);
            } else if (!target.closest('button') && this.canDragHeader(region)) {
                region.kind === 'floating' ? this.startWindow(event, child, region, false) : this.startDrag(event, target, [...region.group.panels], region.group.id);
            }
        }
    }

    private follow(event: PointerEvent, element: Element, gesture: PointerGesture) {
        this.gesturing = true;
        this.dropGesture = followPointer(event, element, {
            ...gesture,
            done: () => {
                this.gesturing = false;
                this.setBusy(false);
            }
        });
    }

    /** During a gesture the content of the panels lets the pointer through: an iframe would keep it. */
    private setBusy(cursor: string | false) {
        const host = this.el.nativeElement as HTMLElement;
        cursor ? host.setAttribute('data-p-busy', cursor) : host.removeAttribute('data-p-busy');
    }

    private abortGesture() {
        this.dropGesture?.();
        this.gesturing = false;
        this.setBusy(false);
        this.endDrag();
    }

    private startSeparator(event: PointerEvent, element: HTMLElement, key: string) {
        const separator = this.geometry().separators.find((other) => separatorKey(other) === key);
        const root = this.fitted();
        const metrics = this.metrics();
        if (!separator || !root || !metrics) {
            return;
        }
        // no text selection; the focus has to be given by hand then
        event.preventDefault();
        element.focus({ preventScroll: true });
        const row = separator.direction === 'row';
        const scale = this.scale();
        const sign = row && isRtl(this.el.nativeElement) ? -1 : 1;
        const limits = this.limits();
        const range = separatorRange(root, separator, metrics, limits);
        const elements = this.boxElements();
        let now = range.now;
        const show = (value: number) => this.showSizes(value === range.now ? root : fit(moveSeparator(root, separator, value), metrics, limits)!, elements);
        this.follow(event, element, {
            immediate: true,
            start: () => this.setBusy(row ? 'col-resize' : 'row-resize'),
            move: (move) => {
                const delta = sign * (row ? (move.clientX - event.clientX) / scale.x : (move.clientY - event.clientY) / scale.y);
                now = Math.max(range.min, Math.min(range.max, range.now + delta / (range.room || 1)));
                show(now);
                element.setAttribute('aria-valuenow', String(Math.round(now * 100)));
            },
            end: (committed) => {
                const stillThere = this.geometry().separators.find((other) => separatorKey(other) === key && other.direction === separator.direction);
                if (committed && now !== range.now && stillThere && this.canResize()) {
                    this.zone.run(() => this.commit(this.withSeparator(separator, now, this.fitted()!), 'resize'));
                } else {
                    this.showSizes(this.fitted(), this.boxElements());
                    element.setAttribute('aria-valuenow', String(Math.round(range.now * 100)));
                }
            }
        });
    }

    /** The elements that a change of sizes moves, read once. */
    private boxElements(): Map<string, HTMLElement> {
        const elements = new Map<string, HTMLElement>();
        for (const child of Array.from(this.areaEl().nativeElement.children) as HTMLElement[]) {
            const name = child.getAttribute('slot');
            if (name) {
                elements.set(name, child);
            }
        }
        return elements;
    }

    /** Shows sizes that are not in the layout yet, without a change detection and without reading anything in the page. */
    private showSizes(root: Layout['root'], elements: ReadonlyMap<string, HTMLElement>) {
        const geometry = geometryOf(root);
        const update = (name: string, box: CssBox) => {
            const element = elements.get(name);
            element && setBox(element, box);
        };
        for (const { group, box } of geometry.groups) {
            const outer = cssBox(box);
            update(`group ${group.id}`, outer);
            update(`panel ${group.active}`, contentBox(outer));
        }
        for (const separator of geometry.separators) {
            update(`separator ${separatorKey(separator)}`, cssBox(separator.box));
        }
    }

    /** Moves or resizes a floating window. */
    private startWindow(event: PointerEvent, element: HTMLElement, region: Region, resize: boolean) {
        const metrics = this.metrics();
        const bounds = this.boundsOf(region.key);
        if (!metrics || !bounds || this.locked()) {
            return;
        }
        const elements = this.boxElements();
        const scale = this.scale();
        const sign = isRtl(this.el.nativeElement) ? -1 : 1;
        const min = this.limits().of(region.group);
        const show = (next: DockLayoutBounds) => {
            const box = pixelBox(next);
            const frame = elements.get(`group ${region.key}`);
            const panel = elements.get(`panel ${region.group.active}`);
            const handle = elements.get(`handle ${region.key}`);
            frame && setBox(frame, box);
            panel && setBox(panel, contentBox(box));
            handle && setBox(handle, handleBox(box));
        };
        let next = bounds;
        if (resize) {
            event.preventDefault();
            element.focus({ preventScroll: true });
        }
        this.follow(event, element, {
            immediate: resize,
            start: () => this.setBusy(resize ? 'nwse-resize' : 'move'),
            move: (move) => {
                const x = Math.round((sign * (move.clientX - event.clientX)) / scale.x);
                const y = Math.round((move.clientY - event.clientY) / scale.y);
                const wanted = resize ? { ...bounds, width: Math.min(bounds.width + x, metrics.width - bounds.x), height: Math.min(bounds.height + y, metrics.height - bounds.y) } : { ...bounds, x: bounds.x + x, y: bounds.y + y };
                next = reachable(wanted, metrics, metrics.header, min);
                show(next);
            },
            end: (committed) => {
                if (committed && this.boundsOf(region.key)) {
                    this.zone.run(() => this.commit(setBounds(this.whole(), region.key, next), resize ? 'resize' : 'move', region.group.active));
                } else {
                    show(this.boundsOf(region.key) ?? bounds);
                }
            }
        });
    }

    private startDrag(event: PointerEvent, element: Element, panels: string[], group: string | null) {
        const scrolled = () => (this.contextStale = true);
        this.follow(event, element, {
            start: (move) => {
                this.lastMove = move;
                this.document.addEventListener('scroll', scrolled, true);
                this.stopWatchingScroll = () => this.document.removeEventListener('scroll', scrolled, true);
                this.setBusy('grabbing');
                this.zone.run(() => {
                    this.overlay.set(null);
                    this.drag.set({ panels, group, label: this.names(panels) });
                });
            },
            move: (move) => {
                this.lastMove = move;
                this.showDrop();
            },
            end: (committed, last) => {
                const { hit } = this;
                this.zone.run(() => {
                    this.endDrag();
                    if (committed && hit) {
                        // dropped by the user, even when the browser did not focus the tab that was pressed
                        this.userMove(panels, hit.target);
                    } else if (last?.type === 'keydown') {
                        this.announce(this.labelOf('cancelled'));
                    }
                });
            }
        });
    }

    private endDrag() {
        this.stopWatchingScroll?.();
        this.stopWatchingScroll = null;
        this.drag.set(null);
        this.dropContext = null;
        this.lastMove = null;
        this.hit = null;
    }

    /** Reads every position a drop depends on. The moves that follow read nothing. */
    private readDropContext() {
        const area = this.areaEl().nativeElement;
        const origin = area.getBoundingClientRect();
        const rtl = isRtl(area);
        // in the pixels of the layout, when the page scales it
        const scale = this.scale();
        const start = (rect: DOMRect) => (rtl ? origin.right - rect.right : rect.left - origin.left) / scale.x;
        const elements = this.boxElements();
        const groups = this.regions()
            .filter((region) => region.visible && (region.kind === 'docked' || region.kind === 'floating'))
            .flatMap((region) => {
                const element = elements.get(`group ${region.key}`);
                const header = element?.firstElementChild;
                if (!element || !header) {
                    return [];
                }
                const rect = element.getBoundingClientRect();
                const tabs = Array.from(header.querySelectorAll('[data-p-tab]'), (tab) => {
                    const box = tab.getBoundingClientRect();
                    return { start: start(box), end: start(box) + box.width / scale.x };
                });
                return [
                    {
                        id: region.key,
                        panels: region.group.panels,
                        floating: region.kind === 'floating',
                        rect: { x: start(rect), y: (rect.top - origin.top) / scale.y, width: rect.width / scale.x, height: rect.height / scale.y },
                        header: header.getBoundingClientRect().height / scale.y,
                        tabs
                    }
                ];
            });
        this.contextStale = false;
        this.dropContext = { size: { width: origin.width / scale.x, height: origin.height / scale.y }, groups, origin, scale, rtl };
        this.showDrop();
    }

    private showDrop() {
        if (this.contextStale) {
            this.readDropContext();
            return;
        }
        const { dropContext: context, lastMove } = this;
        const drag = this.drag();
        if (!context || !lastMove || !drag) {
            return;
        }
        const left = (lastMove.clientX - context.origin.left) / context.scale.x;
        const y = (lastMove.clientY - context.origin.top) / context.scale.y;
        const hit = dropAt(context, drag.panels, context.rtl ? context.size.width - left : left, y);
        this.hit = hit;
        const indicator = this.childWith('data-p-drop', '');
        const preview = this.childWith('data-p-preview', '');
        if (preview) {
            preview.style.visibility = 'visible';
            preview.style.transform = `translate(${Math.round(left + 12)}px, ${Math.round(y + 10)}px)`;
        }
        if (indicator) {
            indicator.style.visibility = hit ? 'visible' : 'hidden';
            if (hit) {
                setBox(indicator, pixelBox(hit.rect));
                indicator.toggleAttribute('data-p-between', hit.between);
            }
        }
    }
}

@NgModule({
    imports: [DockLayout, DockPanel, DockPanelItemTemplate, SharedModule],
    exports: [DockLayout, DockPanel, DockPanelItemTemplate, SharedModule]
})
export class DockLayoutModule {}
