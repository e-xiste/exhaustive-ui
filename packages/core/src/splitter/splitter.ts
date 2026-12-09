import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
    afterNextRender,
    ChangeDetectionStrategy,
    Component,
    computed,
    contentChild,
    effect,
    ElementRef,
    forwardRef,
    inject,
    input,
    linkedSignal,
    NgModule,
    numberAttribute,
    signal,
    untracked,
    ViewEncapsulation,
    contentChildren,
    output,
    TemplateRef
} from '@angular/core';
import { addClass, getHeight, getOuterHeight, getOuterWidth, getWidth, isRTL, removeClass } from '@exhaustive-ui/utils';
import { PrimeTemplate, SharedModule } from '@exhaustive-ui/core/api';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { Nullable, VoidListener } from '@exhaustive-ui/core/ts-helpers';
import type { SplitterResizeEndEvent, SplitterResizeStartEvent } from '@exhaustive-ui/core/types/splitter';
import { SplitterStyle } from './style/splitterstyle';
import { SplitterPassThrough } from '@exhaustive-ui/core/types/splitter';
import { logicalArrowKey } from '@exhaustive-ui/core/utils';

/**
 * Splitter is utilized to separate and resize panels.
 * @group Components
 */
@Component({
    selector: 'p-splitter',
    imports: [CommonModule, SharedModule, BindModule],
    template: `
        @for (panel of panels(); track panel; let i = $index) {
            <div [pBind]="ptm('panel')" [class]="cn(cx('panel'), panelStyleClass())" [ngStyle]="panelStyle()" tabindex="-1">
                <ng-container *ngTemplateOutlet="panel"></ng-container>
            </div>
            @if (i !== panels().length - 1) {
                <div
                    [pBind]="ptm('gutter')"
                    [class]="cx('gutter')"
                    tabindex="-1"
                    (mousedown)="onGutterMouseDown($event, i)"
                    (touchstart)="onGutterTouchStart($event, i)"
                    (touchmove)="onGutterTouchMove($event)"
                    (touchend)="onGutterTouchEnd($event)"
                    [attr.data-p-gutter-resizing]="false"
                    [attr.data-p]="dataP()"
                >
                    <div
                        [pBind]="ptm('gutterHandle')"
                        [class]="cx('gutterHandle')"
                        role="separator"
                        tabindex="0"
                        [ngStyle]="gutterStyle()"
                        [attr.aria-orientation]="layout()"
                        [attr.aria-valuenow]="prevSize()"
                        (keyup)="onGutterKeyUp($event)"
                        (keydown)="onGutterKeyDown($event, i)"
                    ></div>
                </div>
            }
        }
    `,
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[class]': "cx('root')",
        '[attr.data-p-gutter-resizing]': 'false',
        '[attr.data-p]': 'dataP()'
    },
    providers: [SplitterStyle, { provide: PARENT_INSTANCE, useExisting: Splitter }],
    hostDirectives: [Bind]
})
export class Splitter extends BaseComponent<SplitterPassThrough> {
    componentName = 'Splitter';

    bindDirectiveInstance = inject(Bind, { self: true });

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));
        effect(() => {
            const panelSizes = this.panelSizes();

            untracked(() => {
                const panels = this.panels();

                if (this.el && this.el.nativeElement && panels.length > 0) {
                    let children = Array.from<HTMLElement>(this.el.nativeElement.children).filter((child) => child.getAttribute('data-pc-section') === 'panel');

                    children.forEach((child, i) => {
                        let panelInitialSize = panelSizes.length - 1 >= i ? panelSizes[i] : null;
                        let panelSize = panelInitialSize || 100 / panels.length;

                        child.style.flexBasis = 'calc(' + panelSize + '% - ' + (panels.length - 1) * this.gutterSize() + 'px)';
                    });
                }
            });
        });
        afterNextRender(() => {
            const panels = this.panels();

            if (panels && panels.length) {
                let initialized = false;
                if (this.isStateful()) {
                    initialized = this.restoreState();
                }

                if (!initialized) {
                    let children = Array.from<HTMLElement>(this.el.nativeElement.children).filter((child) => child.getAttribute('data-pc-section') === 'panel');
                    let _panelSizes: any = [];
                    const panelSizes = this.panelSizes();

                    panels.map((panel, i) => {
                        let panelInitialSize = panelSizes.length - 1 >= i ? panelSizes[i] : null;
                        let panelSize = panelInitialSize || 100 / panels.length;

                        _panelSizes[i] = panelSize;
                        children[i].style.flexBasis = 'calc(' + panelSize + '% - ' + (panels.length - 1) * (this.gutterSize() as number) + 'px)';
                    });

                    this._panelSizes.set(_panelSizes);

                    this.prevSize.set(parseFloat(_panelSizes[0]).toFixed(4));
                }
            }
        });
    }
    /**
     * Style class of the panel.
     * @group Props
     */
    readonly panelStyleClass = input<string | undefined>();
    /**
     * Inline style of the panel.
     * @group Props
     */
    readonly panelStyle = input<{ [klass: string]: any } | null | undefined>();
    /**
     * Defines where a stateful splitter keeps its state, valid values are 'session' for sessionStorage and 'local' for localStorage.
     * @group Props
     */
    readonly stateStorage = input<string | undefined>('session');
    /**
     * Storage identifier of a stateful Splitter.
     * @group Props
     */
    readonly stateKey = input<string | undefined | null>(null);
    /**
     * Orientation of the panels. Valid values are 'horizontal' and 'vertical'.
     * @group Props
     */
    readonly layout = input<string | undefined>('horizontal');
    /**
     * Size of the divider in pixels.
     * @group Props
     */
    readonly gutterSize = input<number, unknown>(4, { transform: numberAttribute });
    /**
     * Step factor to increment/decrement the size of the panels while pressing the arrow keys.
     * @group Props
     */
    readonly step = input<number, unknown>(5, { transform: numberAttribute });
    /**
     * Minimum size of the elements relative to 100%.
     * @group Props
     */
    readonly minSizes = input<number[]>([]);
    /**
     * Maximum size of the elements relative to 100%.
     * @group Props
     */
    readonly maxSizes = input<number[]>([]);
    /**
     * Size of the elements relative to 100%.
     * @group Props
     */
    readonly panelSizes = input<number[]>([]);
    /**
     * Callback to invoke when resize ends.
     * @param {SplitterResizeEndEvent} event - Custom panel resize end event
     * @group Emits
     */
    readonly onResizeEnd = output<SplitterResizeEndEvent>();
    /**
     * Callback to invoke when resize starts.
     * @param {SplitterResizeStartEvent} event - Custom panel resize start event
     * @group Emits
     */
    readonly onResizeStart = output<SplitterResizeStartEvent>();

    readonly templates = contentChildren(PrimeTemplate);

    /**
     * Content of a panel. Define one <ng-template #panel> per panel, in order.
     * @group Templates
     */
    readonly panelChildren = contentChildren<TemplateRef<void>>('panel');

    splitter = contentChild(forwardRef(() => Splitter));

    nestedState = computed(() => this.splitter());

    panels = computed<any[]>(() => [...this.templates().map((item) => item.template), ...this.panelChildren()]);

    dragging = signal<boolean>(false);

    mouseMoveListener = signal<VoidListener>(undefined);

    mouseUpListener = signal<VoidListener>(undefined);

    touchMoveListener = signal<VoidListener>(undefined);

    touchEndListener = signal<VoidListener>(undefined);

    size = signal<Nullable<number>>(undefined);

    gutterElement = signal<Nullable<ElementRef | HTMLElement>>(undefined);

    startPos = signal<Nullable<number>>(undefined);

    prevPanelElement = signal<Nullable<ElementRef | HTMLElement>>(undefined);

    nextPanelElement = signal<Nullable<ElementRef | HTMLElement>>(undefined);

    nextPanelSize = signal<Nullable<number>>(undefined);

    prevPanelSize = signal<Nullable<number>>(undefined);

    _panelSizes = linkedSignal<number[]>(() => this.panelSizes());

    prevPanelIndex = signal<Nullable<number>>(undefined);

    timer = signal<any>(undefined);

    prevSize = signal<any>(undefined);

    _componentStyle = inject(SplitterStyle);

    resizeStart(event: TouchEvent | MouseEvent, index: number, isKeyDown?: boolean) {
        const gutterElement = (event.currentTarget as HTMLElement) || (event.target as HTMLElement).parentElement;
        this.gutterElement.set(gutterElement);
        const size = this.horizontal() ? getWidth((this.el as ElementRef).nativeElement) : getHeight((this.el as ElementRef).nativeElement);
        this.size.set(size);

        if (!isKeyDown) {
            this.dragging.set(true);
            this.startPos.set(this.horizontal() ? (event instanceof MouseEvent ? event.pageX : event.changedTouches[0].pageX) : event instanceof MouseEvent ? event.pageY : event.changedTouches[0].pageY);
        }

        const prevPanelElement = gutterElement.previousElementSibling as HTMLElement;
        const nextPanelElement = gutterElement.nextElementSibling as HTMLElement;
        this.prevPanelElement.set(prevPanelElement);
        this.nextPanelElement.set(nextPanelElement);

        if (isKeyDown) {
            this.prevPanelSize.set(this.horizontal() ? getOuterWidth(prevPanelElement, true) : getOuterHeight(prevPanelElement, true));
            this.nextPanelSize.set(this.horizontal() ? getOuterWidth(nextPanelElement, true) : getOuterHeight(nextPanelElement, true));
        } else {
            this.prevPanelSize.set((100 * (this.horizontal() ? getOuterWidth(prevPanelElement, true) : getOuterHeight(prevPanelElement, true))) / size);
            this.nextPanelSize.set((100 * (this.horizontal() ? getOuterWidth(nextPanelElement, true) : getOuterHeight(nextPanelElement, true))) / size);
        }

        this.prevPanelIndex.set(index);
        addClass(gutterElement, 'p-splitter-gutter-resizing');
        gutterElement.setAttribute('data-p-gutter-resizing', 'true');
        addClass((this.el as ElementRef).nativeElement, 'p-splitter-resizing');
        this.el.nativeElement.setAttribute('data-p-resizing', 'true');
        this.onResizeStart.emit({ originalEvent: event, sizes: this._panelSizes() as number[] });
    }

    onResize(event: MouseEvent, step?: number, isKeyDown?: boolean) {
        let newPos, newPrevPanelSize, newNextPanelSize;

        if (isKeyDown) {
            if (this.horizontal()) {
                newPrevPanelSize = (100 * ((this.prevPanelSize() ?? 0) + (step ?? 0))) / (this.size() ?? 1);
                newNextPanelSize = (100 * ((this.nextPanelSize() ?? 0) - (step ?? 0))) / (this.size() ?? 1);
            } else {
                newPrevPanelSize = (100 * ((this.prevPanelSize() ?? 0) - (step ?? 0))) / (this.size() ?? 1);
                newNextPanelSize = (100 * ((this.nextPanelSize() ?? 0) + (step ?? 0))) / (this.size() ?? 1);
            }
        } else {
            if (this.horizontal()) {
                if (isRTL(this.el.nativeElement)) {
                    newPos = (((this.startPos() ?? 0) - event.pageX) * 100) / (this.size() ?? 1);
                } else {
                    newPos = ((event.pageX - (this.startPos() ?? 0)) * 100) / (this.size() ?? 1);
                }
            } else {
                newPos = ((event.pageY - (this.startPos() ?? 0)) * 100) / (this.size() ?? 1);
            }

            newPrevPanelSize = (this.prevPanelSize() as number) + newPos;
            newNextPanelSize = (this.nextPanelSize() as number) - newPos;
        }

        this.prevSize.set(parseFloat(newPrevPanelSize).toFixed(4));

        if (this.validateResize(newPrevPanelSize, newNextPanelSize)) {
            (this.prevPanelElement() as HTMLElement).style.flexBasis = 'calc(' + newPrevPanelSize + '% - ' + (this.panels().length - 1) * this.gutterSize() + 'px)';
            (this.nextPanelElement() as HTMLElement).style.flexBasis = 'calc(' + newNextPanelSize + '% - ' + (this.panels().length - 1) * this.gutterSize() + 'px)';
            this._panelSizes.update((sizes) => {
                const _panelSizes = [...sizes];
                _panelSizes[this.prevPanelIndex() as number] = newPrevPanelSize;
                _panelSizes[(this.prevPanelIndex() as number) + 1] = newNextPanelSize;
                return _panelSizes;
            });
        }
    }

    resizeEnd(event: MouseEvent | TouchEvent) {
        if (this.isStateful()) {
            this.saveState();
        }

        this.onResizeEnd.emit({ originalEvent: event, sizes: this._panelSizes() });
        removeClass(this.gutterElement() as any, 'p-splitter-gutter-resizing');
        removeClass((this.el as ElementRef).nativeElement, 'p-splitter-resizing');
        this.clear();
    }

    onGutterMouseDown(event: MouseEvent, index: number) {
        this.resizeStart(event, index);
        this.bindMouseListeners();
    }

    onGutterTouchStart(event: TouchEvent, index: number) {
        if (event.cancelable) {
            this.resizeStart(event, index);
            this.bindTouchListeners();

            event.preventDefault();
        }
    }

    onGutterTouchMove(event) {
        this.onResize(event);
        event.preventDefault();
    }

    onGutterTouchEnd(event: TouchEvent) {
        this.resizeEnd(event);
        this.unbindTouchListeners();

        if (event.cancelable) event.preventDefault();
    }

    repeat(event, index, step) {
        this.resizeStart(event, index, true);
        this.onResize(event, step, true);
    }

    setTimer(event, index, step) {
        this.clearTimer();
        this.timer.set(
            setTimeout(() => {
                this.repeat(event, index, step);
            }, 40)
        );
    }

    clearTimer() {
        if (this.timer()) {
            clearTimeout(this.timer());
        }
    }

    onGutterKeyUp(event) {
        this.clearTimer();
        this.resizeEnd(event);
    }

    onGutterKeyDown(event, index) {
        switch (logicalArrowKey(event.code, event.target as Element)) {
            case 'ArrowLeft': {
                if (this.layout() === 'horizontal') {
                    this.setTimer(event, index, this.step() * -1);
                }

                event.preventDefault();
                break;
            }

            case 'ArrowRight': {
                if (this.layout() === 'horizontal') {
                    this.setTimer(event, index, this.step());
                }

                event.preventDefault();
                break;
            }

            case 'ArrowDown': {
                if (this.layout() === 'vertical') {
                    this.setTimer(event, index, this.step() * -1);
                }

                event.preventDefault();
                break;
            }

            case 'ArrowUp': {
                if (this.layout() === 'vertical') {
                    this.setTimer(event, index, this.step());
                }

                event.preventDefault();
                break;
            }

            default:
                //no op
                break;
        }
    }

    validateResize(newPrevPanelSize: number, newNextPanelSize: number) {
        // the sizes are those of the two panels around the dragged gutter
        const prevIndex = this.prevPanelIndex() ?? 0;
        const nextIndex = prevIndex + 1;
        const minSizes = this.minSizes();
        const maxSizes = this.maxSizes();

        if (minSizes[prevIndex] && minSizes[prevIndex] > newPrevPanelSize) {
            return false;
        }

        if (minSizes[nextIndex] && minSizes[nextIndex] > newNextPanelSize) {
            return false;
        }

        if (maxSizes[prevIndex] && maxSizes[prevIndex] < newPrevPanelSize) {
            return false;
        }

        if (maxSizes[nextIndex] && maxSizes[nextIndex] < newNextPanelSize) {
            return false;
        }

        return true;
    }

    bindMouseListeners() {
        if (!this.mouseMoveListener()) {
            this.mouseMoveListener.set(
                this.renderer.listen(this.document, 'mousemove', (event) => {
                    this.onResize(event);
                })
            );
        }

        if (!this.mouseUpListener()) {
            this.mouseUpListener.set(
                this.renderer.listen(this.document, 'mouseup', (event) => {
                    this.resizeEnd(event);
                    this.unbindMouseListeners();
                })
            );
        }
    }

    bindTouchListeners() {
        if (!this.touchMoveListener()) {
            this.touchMoveListener.set(
                this.renderer.listen(this.document, 'touchmove', (event) => {
                    this.onResize(event.changedTouches[0]);
                })
            );
        }

        if (!this.touchEndListener()) {
            this.touchEndListener.set(
                this.renderer.listen(this.document, 'touchend', (event) => {
                    this.resizeEnd(event);
                    this.unbindTouchListeners();
                })
            );
        }
    }

    onDestroy() {
        // a splitter removed in the middle of a resize must not leave its document listeners behind
        this.unbindMouseListeners();
        this.unbindTouchListeners();
    }

    unbindMouseListeners() {
        const mouseMoveListener = this.mouseMoveListener();
        if (mouseMoveListener) {
            mouseMoveListener();
            this.mouseMoveListener.set(null);
        }

        const mouseUpListener = this.mouseUpListener();
        if (mouseUpListener) {
            mouseUpListener();
            this.mouseUpListener.set(null);
        }
    }

    unbindTouchListeners() {
        const touchMoveListener = this.touchMoveListener();
        if (touchMoveListener) {
            touchMoveListener();
            this.touchMoveListener.set(null);
        }

        const touchEndListener = this.touchEndListener();
        if (touchEndListener) {
            touchEndListener();
            this.touchEndListener.set(null);
        }
    }

    clear() {
        this.dragging.set(false);
        this.size.set(null);
        this.startPos.set(null);
        this.prevPanelElement.set(null);
        this.nextPanelElement.set(null);
        this.prevPanelSize.set(null);
        this.nextPanelSize.set(null);
        this.gutterElement.set(null);
        this.prevPanelIndex.set(null);
    }

    isStateful = computed(() => this.stateKey() != null);

    getStorage() {
        if (isPlatformBrowser(this.platformId)) {
            switch (this.stateStorage()) {
                case 'local':
                    return this.document.defaultView?.localStorage;

                case 'session':
                    return this.document.defaultView?.sessionStorage;

                default:
                    throw new Error(this.stateStorage() + ' is not a valid value for the state storage, supported values are "local" and "session".');
            }
        } else {
            throw new Error('Storage is not a available by default on the server.');
        }
    }

    saveState() {
        this.getStorage()?.setItem(this.stateKey() as string, JSON.stringify(this._panelSizes()));
    }

    restoreState() {
        const storage = this.getStorage();
        const stateString = storage?.getItem(this.stateKey() as string);

        if (stateString) {
            const _panelSizes = JSON.parse(stateString);
            this._panelSizes.set(_panelSizes);
            let children = Array.from<HTMLElement>((this.el as ElementRef).nativeElement.children).filter((child) => child.getAttribute('data-pc-section') === 'panel');
            children.forEach((child, i) => {
                child.style.flexBasis = 'calc(' + _panelSizes[i] + '% - ' + (this.panels().length - 1) * this.gutterSize() + 'px)';
            });

            return true;
        }

        return false;
    }

    gutterStyle = computed(() => {
        if (this.horizontal()) return { width: this.gutterSize() + 'px' };
        else return { height: this.gutterSize() + 'px' };
    });

    horizontal = computed(() => this.layout() === 'horizontal');

    dataP = computed(() =>
        this.cn({
            [this.layout() as string]: this.layout(),
            nested: this.nestedState() != null
        })
    );
}

@NgModule({
    imports: [Splitter, SharedModule, BindModule],
    exports: [Splitter, SharedModule, BindModule]
})
export class SplitterModule {}
