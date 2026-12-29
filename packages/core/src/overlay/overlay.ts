import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
    afterRenderEffect,
    ChangeDetectionStrategy,
    Component,
    computed,
    ElementRef,
    inject,
    input,
    linkedSignal,
    model,
    NgModule,
    NgZone,
    signal,
    TemplateRef,
    ViewEncapsulation,
    viewChild,
    contentChild,
    contentChildren,
    output
} from '@angular/core';
import { MotionEvent, MotionOptions } from '@exhaustive-ui/motion';
import { absolutePosition, addClass, appendChild, focus, getCSSVariableByRegex, getOuterWidth, getTargetElement, isRTL, isTouchDevice, relativePosition, removeClass } from '@exhaustive-ui/utils';
import { OverlayModeType, OverlayOnBeforeHideEvent, OverlayOnBeforeShowEvent, OverlayOnHideEvent, OverlayOnShowEvent, OverlayOptions, OverlayService, PrimeTemplate, ResponsiveOverlayOptions, SharedModule } from '@exhaustive-ui/core/api';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { Bind } from '@exhaustive-ui/core/bind';
import { ConnectedOverlayScrollHandler } from '@exhaustive-ui/core/dom';
import { MotionModule } from '@exhaustive-ui/core/motion';
import { Subscription } from 'rxjs';
import { VoidListener } from '@exhaustive-ui/core/ts-helpers';
import { ObjectUtils, ZIndexUtils } from '@exhaustive-ui/core/utils';
import { OverlayContentTemplateContext } from '@exhaustive-ui/core/types/overlay';
import { OverlayStyle } from './style/overlaystyle';

/**
 * This API allows overlay components to be controlled from Exhaustive. In this way, all overlay components in the application can have the same behavior.
 * @group Components
 */
@Component({
    selector: 'p-overlay',
    imports: [CommonModule, SharedModule, Bind, MotionModule],
    hostDirectives: [Bind],
    template: `
        @if (inline()) {
            <ng-content></ng-content>
            <ng-container *ngTemplateOutlet="contentTemplate() || _contentTemplate(); context: { $implicit: { mode: null } }"></ng-container>
        } @else {
            @if (modalVisible()) {
                <div #overlay [class]="cn(cx('root'), $styleClass)" [style]="sx('root')" [attr.popover]="$popover() ? 'manual' : null" [pBind]="ptm('root')" (click)="onOverlayClick()">
                    <p-motion
                        [visible]="visible()"
                        name="p-anchored-overlay"
                        [appear]="true"
                        [options]="computedMotionOptions()"
                        (onBeforeEnter)="onOverlayBeforeEnter($event)"
                        (onEnter)="onOverlayEnter($event)"
                        (onAfterEnter)="onOverlayAfterEnter($event)"
                        (onBeforeLeave)="onOverlayBeforeLeave($event)"
                        (onLeave)="onOverlayLeave($event)"
                        (onAfterLeave)="onOverlayAfterLeave($event)"
                    >
                        <div #content [class]="cn(cx('content'), $contentStyleClass)" [pBind]="ptm('content')" (click)="onOverlayContentClick($event)">
                            <ng-content></ng-content>
                            <ng-container *ngTemplateOutlet="contentTemplate() || _contentTemplate(); context: { $implicit: { mode: overlayMode } }"></ng-container>
                        </div>
                    </p-motion>
                </div>
            }
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    providers: [OverlayStyle, { provide: PARENT_INSTANCE, useExisting: Overlay }]
})
export class Overlay extends BaseComponent {
    overlayService = inject(OverlayService);
    private zone = inject(NgZone);

    componentName = 'Overlay';

    hostName = input<string>('');

    /**
     * The visible property is an input that determines the visibility of the component.
     * Emits its new value whenever the visibility state of the component changes.
     * @defaultValue false
     * @group Props
     */
    visible = model<boolean>(false);
    /**
     * The mode property is an input that determines the overlay mode type or string.
     * @defaultValue null
     * @group Props
     */
    mode = input<OverlayModeType | string>();
    /**
     * The style property is an input that determines the style object for the component.
     * @defaultValue null
     * @group Props
     */
    style = input<{ [klass: string]: any } | null | undefined>();
    /**
     * The styleClass property is an input that determines the CSS class(es) for the component.
     * @defaultValue null
     * @group Props
     */
    styleClass = input<string>();
    /**
     * The contentStyle property is an input that determines the style object for the content of the component.
     * @defaultValue null
     * @group Props
     */
    contentStyle = input<{ [klass: string]: any } | null | undefined>();
    /**
     * The contentStyleClass property is an input that determines the CSS class(es) for the content of the component.
     * @defaultValue null
     * @group Props
     */
    contentStyleClass = input<string>();
    /**
     * The target property is an input that specifies the target element or selector for the component.
     * @defaultValue null
     * @group Props
     */
    target = input<string | null | undefined>();
    /**
     * The autoZIndex determines whether to automatically manage layering. Its default value is 'false'.
     * @defaultValue false
     * @group Props
     */
    autoZIndex = input<boolean>();
    /**
     * The baseZIndex is base zIndex value to use in layering.
     * @defaultValue null
     * @group Props
     */
    baseZIndex = input<number>();
    /**
     * The listener property is an input that specifies the listener object for the component.
     * @defaultValue null
     * @group Props
     */
    listener = input<any>();
    /**
     * It is the option used to determine in which mode it should appear according to the given media or breakpoint.
     * @defaultValue null
     * @group Props
     */
    responsive = input<ResponsiveOverlayOptions | undefined>();
    /**
     * The options property is an input that specifies the overlay options for the component.
     * @defaultValue null
     * @group Props
     */
    options = input<OverlayOptions | undefined>();
    /**
     * Target element to attach the overlay, valid values are "body" or a local ng-template variable of another element (note: use binding with brackets for template variables, e.g. [appendTo]="mydiv" for a div element having #mydiv as variable name).
     * @defaultValue 'self'
     * @group Props
     */
    appendTo = input<HTMLElement | ElementRef | TemplateRef<any> | 'self' | 'body' | null | undefined | any>(undefined);
    /**
     * Specifies whether the overlay should be rendered inline within the current component's template.
     * @defaultValue false
     * @group Props
     */
    inline = input<boolean>(false);
    /**
     * The motion options.
     * @group Props
     */
    motionOptions = input<MotionOptions | undefined>(undefined);

    computedMotionOptions = computed<MotionOptions>(() => {
        return {
            ...this.ptm('motion'),
            ...(this.motionOptions() || this.overlayOptions()?.motionOptions)
        };
    });
    /**
     * Callback to invoke before the overlay is shown.
     * @param {OverlayOnBeforeShowEvent} event - Custom overlay before show event.
     * @group Emits
     */
    readonly onBeforeShow = output<OverlayOnBeforeShowEvent>();
    /**
     * Callback to invoke when the overlay is shown.
     * @param {OverlayOnShowEvent} event - Custom overlay show event.
     * @group Emits
     */
    readonly onShow = output<OverlayOnShowEvent>();
    /**
     * Callback to invoke before the overlay is hidden.
     * @param {OverlayOnBeforeHideEvent} event - Custom overlay before hide event.
     * @group Emits
     */
    readonly onBeforeHide = output<OverlayOnBeforeHideEvent>();
    /**
     * Callback to invoke when the overlay is hidden
     * @param {OverlayOnHideEvent} event - Custom hide event.
     * @group Emits
     */
    readonly onHide = output<OverlayOnHideEvent>();
    /**
     * Callback to invoke before the overlay enters.
     * @param {MotionEvent} event - Event before enter.
     * @group Emits
     */
    readonly onBeforeEnter = output<MotionEvent>();
    /**
     * Callback to invoke when the overlay enters.
     * @param {MotionEvent} event - Event on enter.
     * @group Emits
     */
    readonly onEnter = output<MotionEvent>();
    /**
     * Callback to invoke after the overlay has entered.
     * @param {MotionEvent} event - Event after enter.
     * @group Emits
     */
    readonly onAfterEnter = output<MotionEvent>();
    /**
     * Callback to invoke before the overlay leaves.
     * @param {MotionEvent} event - Event before leave.
     * @group Emits
     */
    readonly onBeforeLeave = output<MotionEvent>();
    /**
     * Callback to invoke when the overlay leaves.
     * @param {MotionEvent} event - Event on leave.
     * @group Emits
     */
    readonly onLeave = output<MotionEvent>();
    /**
     * Callback to invoke after the overlay has left.
     * @param {MotionEvent} event - Event after leave.
     * @group Emits
     */
    readonly onAfterLeave = output<MotionEvent>();

    readonly overlayViewChild = viewChild<ElementRef>('overlay');

    readonly contentViewChild = viewChild<ElementRef>('content');
    /**
     * Content template of the component.
     * @param {OverlayContentTemplateContext} context - content context.
     * @see {@link OverlayContentTemplateContext}
     * @group Templates
     */
    readonly contentTemplate = contentChild<TemplateRef<OverlayContentTemplateContext>>('content', { descendants: false });

    readonly templates = contentChildren(PrimeTemplate);

    hostAttrSelector = input<string>();

    $appendTo = computed(() => this.appendTo() || this.config.overlayAppendTo());

    readonly _contentTemplate = computed<TemplateRef<OverlayContentTemplateContext> | undefined>(() => this.templates()?.at(-1)?.template);

    readonly $mode = computed<OverlayModeType | string>(() => this.mode() || this.overlayOptions()?.mode);

    get $mergedStyle(): { [klass: string]: any } | null | undefined {
        return ObjectUtils.merge(this.style(), this.modal ? this.overlayResponsiveOptions()?.style : this.overlayOptions()?.style);
    }

    get $styleClass(): string {
        return ObjectUtils.merge(this.styleClass(), this.modal ? this.overlayResponsiveOptions()?.styleClass : this.overlayOptions()?.styleClass);
    }

    get $contentStyle(): { [klass: string]: any } | null | undefined {
        return ObjectUtils.merge(this.contentStyle(), this.modal ? this.overlayResponsiveOptions()?.contentStyle : this.overlayOptions()?.contentStyle);
    }

    get $contentStyleClass(): string {
        return ObjectUtils.merge(this.contentStyleClass(), this.modal ? this.overlayResponsiveOptions()?.contentStyleClass : this.overlayOptions()?.contentStyleClass);
    }

    readonly $target = computed<string | null | undefined>(() => {
        const value = this.target() || this.overlayOptions()?.target;
        return value === undefined ? '@prev' : value;
    });

    readonly $autoZIndex = computed<boolean>(() => {
        const value = this.autoZIndex() ?? this.overlayOptions()?.autoZIndex;
        return value === undefined ? true : value;
    });

    readonly $baseZIndex = computed<number>(() => {
        const value = this.baseZIndex() ?? this.overlayOptions()?.baseZIndex;
        return value === undefined ? 0 : value;
    });

    /**
     * Shown in the top layer with the `topLayer` option. The server renders the popover markup too, so it matches the
     * browser, where an unopened popover stays hidden. A browser without the Popover API keeps the legacy behaviour.
     */
    readonly $popover = computed<boolean>(() => this.config.topLayer() && (!isPlatformBrowser(this.platformId) || typeof HTMLElement.prototype.showPopover === 'function'));

    /**
     * Whether the overlay is laid out apart from its target: in the top layer or appended elsewhere than the host.
     */
    readonly $detached = computed<boolean>(() => this.$popover() || this.$appendTo() !== 'self');

    readonly $listener = computed<any>(() => this.listener() || this.overlayOptions()?.listener);

    readonly $responsive = computed<ResponsiveOverlayOptions | undefined>(() => this.responsive() || this.overlayOptions()?.responsive);

    modalVisible = linkedSignal<boolean, boolean>({
        source: this.visible,
        computation: (visible, previous) => visible || (previous?.value ?? false)
    });

    isOverlayClicked = signal(false);

    isOverlayContentClicked = signal(false);

    scrollHandler = signal<any>(undefined);

    documentClickListener = signal<any>(undefined);

    documentResizeListener = signal<any>(undefined);

    _componentStyle = inject(OverlayStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    private documentKeyboardListener = signal<VoidListener>(undefined);

    private parentDragSubscription = signal<Subscription | null>(null);

    /**
     * Layering index of an overlay in the top layer, generated without being applied: a Dialog or Drawer it is opened from
     * then knows that the overlay is above it and leaves the escape key to it.
     */
    private zIndexForLayering: number | undefined;

    get modal() {
        if (isPlatformBrowser(this.platformId)) {
            return (
                this.$mode() === 'modal' ||
                (this.overlayResponsiveOptions() && this.document.defaultView?.matchMedia(this.overlayResponsiveOptions().media?.replace('@media', '') || `(max-width: ${this.overlayResponsiveOptions().breakpoint})`).matches)
            );
        }
    }

    get overlayMode() {
        return this.$mode() || (this.modal ? 'modal' : 'overlay');
    }

    readonly overlayOptions = computed<OverlayOptions>(() => ({ ...this.config?.overlayOptions(), ...this.options() }));

    readonly overlayResponsiveOptions = computed<ResponsiveOverlayOptions>(() => ({ ...this.overlayOptions()?.responsive, ...this.$responsive() }));

    readonly overlayResponsiveDirection = computed(() => this.overlayResponsiveOptions()?.direction || 'center');

    readonly overlayEl = computed(() => this.overlayViewChild()?.nativeElement);

    readonly contentEl = computed(() => this.contentViewChild()?.nativeElement);

    get targetEl() {
        return <any>getTargetElement(this.$target(), this.el?.nativeElement);
    }

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptm('host'));

        // Open the popover as soon as its root is rendered: the enter motion starts a frame later and measures the
        // content, which a closed popover (display: none) would not let it do.
        afterRenderEffect(() => {
            this.overlayEl() && this.showPopover();
        });
    }

    show(overlay?: HTMLElement, isFocus: boolean = false) {
        this.onVisibleChange(true);
        this.handleEvents('onShow', { overlay: overlay || this.overlayEl(), target: this.targetEl, mode: this.overlayMode });

        isFocus && focus(this.targetEl);
        this.modal && addClass(this.document?.body, 'p-overflow-hidden');
    }

    hide(overlay?: HTMLElement, isFocus: boolean = false) {
        if (!this.visible()) {
            return;
        } else {
            this.onVisibleChange(false);
            this.handleEvents('onHide', { overlay: overlay || this.overlayEl(), target: this.targetEl, mode: this.overlayMode });
            isFocus && focus(this.targetEl as any);
            this.modal && removeClass(this.document?.body, 'p-overflow-hidden');
        }
    }

    onVisibleChange(visible: boolean) {
        this.visible.set(visible);
    }

    onOverlayClick() {
        this.isOverlayClicked.set(true);
    }

    onOverlayContentClick(event: MouseEvent) {
        this.overlayService.add({
            originalEvent: event,
            target: this.targetEl
        });

        this.isOverlayContentClicked.set(true);
    }

    container = signal<any>(undefined);

    onOverlayBeforeEnter(event: MotionEvent) {
        this.handleEvents('onBeforeShow', { overlay: this.overlayEl(), target: this.targetEl, mode: this.overlayMode });
        this.container.set(this.overlayEl() || event.element);
        this.show(this.overlayEl(), true);
        this.hostAttrSelector() && this.overlayEl() && this.overlayEl().setAttribute(this.hostAttrSelector(), '');
        this.appendOverlay();
        this.showPopover();
        this.alignOverlay();
        this.bindParentDragListener();
        this.setZIndex();

        this.handleEvents('onBeforeEnter', event);
    }

    onOverlayEnter(event: MotionEvent) {
        this.handleEvents('onEnter', event);
    }

    onOverlayAfterEnter(event: MotionEvent) {
        this.bindListeners();
        this.handleEvents('onAfterEnter', event);
    }

    onOverlayBeforeLeave(event: MotionEvent) {
        this.handleEvents('onBeforeHide', { overlay: this.overlayEl(), target: this.targetEl, mode: this.overlayMode });
        this.handleEvents('onBeforeLeave', event);
    }

    onOverlayLeave(event: MotionEvent) {
        this.handleEvents('onLeave', event);
    }

    onOverlayAfterLeave(event: MotionEvent) {
        // Reopened before this leave completed: the coming enter takes over, do not close the overlay again
        if (this.visible()) {
            return;
        }

        this.hide(this.overlayEl(), true);
        this.container.set(null);
        this.unbindListeners();
        this.hidePopover();
        this.appendOverlay();
        ZIndexUtils.clear(this.overlayEl());
        this.clearZIndexForLayering();
        this.modalVisible.set(false);
        this.handleEvents('onAfterLeave', event);
    }

    handleEvents(name: string, params: any) {
        (this as any)[name].emit(params);
        this.options() && (this.options() as any)[name] && (this.options() as any)[name](params);
        this.config?.overlayOptions() && (this.config?.overlayOptions() as any)[name] && (this.config?.overlayOptions() as any)[name](params);
    }

    setZIndex() {
        if (this.$autoZIndex() && this.$popover()) {
            this.clearZIndexForLayering();
            this.zIndexForLayering = ZIndexUtils.generateZIndex(this.overlayMode, this.$baseZIndex() + this.config?.zIndex[this.overlayMode]);
        } else if (this.$autoZIndex()) {
            ZIndexUtils.set(this.overlayMode, this.overlayEl(), this.$baseZIndex() + this.config?.zIndex[this.overlayMode]);
        }
    }

    private clearZIndexForLayering() {
        if (this.zIndexForLayering !== undefined) {
            ZIndexUtils.revertZIndex(this.zIndexForLayering);
            this.zIndexForLayering = undefined;
        }
    }

    appendOverlay() {
        // the top layer already lifts the overlay out of clipping ancestors: keep it in place, next to its target
        if (!this.$popover() && this.$appendTo() && this.$appendTo() !== 'self') {
            if (this.$appendTo() === 'body') {
                appendChild(this.document.body, this.overlayEl());
            } else {
                appendChild(this.$appendTo(), this.overlayEl());
            }
        }
    }

    alignOverlay() {
        // measuring and positioning need the browser layout (getViewport, getComputedStyle...)
        if (isPlatformBrowser(this.platformId) && !this.modal) {
            if (this.overlayEl() && this.targetEl) {
                this.overlayEl().style.minWidth = getOuterWidth(this.targetEl) + 'px';
                if (this.$popover()) {
                    this.fixedPosition(this.overlayEl(), this.targetEl);
                } else if (this.$appendTo() === 'self') {
                    relativePosition(this.overlayEl(), this.targetEl);
                } else {
                    absolutePosition(this.overlayEl(), this.targetEl);
                }
            }
        }
    }

    showPopover() {
        const overlay = this.overlayEl();

        if (this.$popover() && overlay?.isConnected && !overlay.matches(':popover-open')) {
            overlay.showPopover();
        }
    }

    hidePopover() {
        const overlay = this.overlayEl();

        if (this.$popover() && overlay?.isConnected && overlay.matches(':popover-open')) {
            overlay.hidePopover();
        }
    }

    /**
     * Places a top layer overlay below its target, or above it when there is only room above, aligned with the start
     * edge of the target and kept inside the viewport. A top layer element is positioned against the viewport
     * (position: fixed), so the coordinates are the viewport ones of the target.
     */
    private fixedPosition(element: HTMLElement, target: HTMLElement) {
        const view = this.document.defaultView!;
        const viewportWidth = this.document.documentElement.clientWidth || view.innerWidth;
        const viewportHeight = this.document.documentElement.clientHeight || view.innerHeight;
        const targetRect = target.getBoundingClientRect();
        const width = element.offsetWidth;
        const height = element.offsetHeight;
        const below = targetRect.bottom + height <= viewportHeight || targetRect.top < height;
        const start = isRTL(element) ? targetRect.right - width : targetRect.left;
        const gutter = getCSSVariableByRegex(/-anchor-gutter$/)?.value;

        element.style.left = Math.max(0, Math.min(start, viewportWidth - width)) + 'px';
        element.style.top = (below ? targetRect.bottom : Math.max(0, targetRect.top - height)) + 'px';
        element.style.transformOrigin = below ? 'top' : 'bottom';
        element.style.marginTop = below ? (gutter ?? '') : `calc(${gutter ?? '2px'} * -1)`;
    }

    bindListeners() {
        this.bindScrollListener();
        this.bindDocumentClickListener();
        this.bindDocumentResizeListener();
        this.bindDocumentKeyboardListener();
    }

    unbindListeners() {
        this.unbindScrollListener();
        this.unbindDocumentClickListener();
        this.unbindDocumentResizeListener();
        this.unbindDocumentKeyboardListener();
        this.unbindParentDragListener();
    }

    bindParentDragListener() {
        if (!this.parentDragSubscription() && this.$detached() && this.targetEl) {
            this.parentDragSubscription.set(
                this.overlayService.parentDragObservable.subscribe((container: Element) => {
                    if (container.contains(this.targetEl)) {
                        this.hide(this.overlayEl(), true);
                    }
                })
            );
        }
    }

    unbindParentDragListener() {
        if (this.parentDragSubscription()) {
            this.parentDragSubscription()!.unsubscribe();
            this.parentDragSubscription.set(null);
        }
    }

    bindScrollListener() {
        if (!this.scrollHandler()) {
            this.scrollHandler.set(
                new ConnectedOverlayScrollHandler(this.targetEl, (event: any) => {
                    const valid = this.$listener() ? this.$listener()(event, { type: 'scroll', mode: this.overlayMode, valid: true }) : true;

                    if (valid) {
                        this.zone.run(() => {
                            this.hide(event, true);
                        });
                    }
                })
            );
        }

        this.scrollHandler().bindScrollListener();
        this.bindWindowScrollListener();
    }

    private windowScrollListener: VoidListener;

    /**
     * An overlay appended outside of a fixed container (e.g. a Select in a Dialog with appendTo="body") is positioned
     * against the page, while its target does not move when the page scrolls: realign it on page scroll.
     * A top layer overlay is positioned against the viewport, while its target moves when the page scrolls: realign it too.
     */
    bindWindowScrollListener() {
        if (this.windowScrollListener || !this.targetEl) {
            return;
        }
        if (!this.$popover() && (this.$appendTo() === 'self' || !this.hasFixedAncestor(this.targetEl))) {
            return;
        }
        this.windowScrollListener = this.renderer.listen(this.document.defaultView, 'scroll', () => this.alignOverlay());
    }

    unbindWindowScrollListener() {
        if (this.windowScrollListener) {
            this.windowScrollListener();
            this.windowScrollListener = null;
        }
    }

    private hasFixedAncestor(element: HTMLElement): boolean {
        const view = this.document.defaultView;
        for (let el: HTMLElement | null = element; el && el !== this.document.body; el = el.parentElement) {
            if (view?.getComputedStyle(el).position === 'fixed') {
                return true;
            }
        }
        return false;
    }

    unbindScrollListener() {
        this.unbindWindowScrollListener();
        if (this.scrollHandler()) {
            this.scrollHandler().unbindScrollListener();
        }
    }

    bindDocumentClickListener() {
        if (!this.documentClickListener()) {
            this.documentClickListener.set(
                this.renderer.listen(this.document, 'click', (event) => {
                    const isTargetClicked = this.targetEl && ((this.targetEl as any).isSameNode(event.target) || (!this.isOverlayClicked() && (this.targetEl as any).contains(event.target)));
                    const isOutsideClicked = !isTargetClicked && !this.isOverlayContentClicked();
                    const valid = this.$listener() ? this.$listener()(event, { type: 'outside', mode: this.overlayMode, valid: event.which !== 3 && isOutsideClicked }) : isOutsideClicked;

                    if (valid) {
                        this.zone.run(() => {
                            this.hide(event);
                        });
                    }

                    this.isOverlayClicked.set(false);
                    this.isOverlayContentClicked.set(false);
                })
            );
        }
    }

    unbindDocumentClickListener() {
        if (this.documentClickListener()) {
            this.documentClickListener()();
            this.documentClickListener.set(null);
        }
    }

    bindDocumentResizeListener() {
        if (!this.documentResizeListener()) {
            this.documentResizeListener.set(
                this.renderer.listen(this.document.defaultView, 'resize', (event) => {
                    const valid = this.$listener() ? this.$listener()(event, { type: 'resize', mode: this.overlayMode, valid: !isTouchDevice() }) : !isTouchDevice();

                    if (valid) {
                        this.zone.run(() => {
                            this.hide(event, true);
                        });
                    }
                })
            );
        }
    }

    unbindDocumentResizeListener() {
        if (this.documentResizeListener()) {
            this.documentResizeListener()();
            this.documentResizeListener.set(null);
        }
    }

    bindDocumentKeyboardListener(): void {
        if (this.documentKeyboardListener()) {
            return;
        }

        this.zone.runOutsideAngular(() => {
            this.documentKeyboardListener.set(
                this.renderer.listen(this.document.defaultView, 'keydown', (event) => {
                    if (this.overlayOptions().hideOnEscape === false || event.code !== 'Escape') {
                        return;
                    }

                    const valid = this.$listener() ? this.$listener()(event, { type: 'keydown', mode: this.overlayMode, valid: !isTouchDevice() }) : !isTouchDevice();

                    if (valid) {
                        this.zone.run(() => {
                            this.hide(event, true);
                        });
                    }
                })
            );
        });
    }

    unbindDocumentKeyboardListener(): void {
        if (this.documentKeyboardListener()) {
            this.documentKeyboardListener()!();
            this.documentKeyboardListener.set(null);
        }
    }

    onDestroy() {
        this.hide(this.overlayEl(), true);
        this.hidePopover();

        if (this.overlayEl() && !this.$popover() && this.$appendTo() !== 'self') {
            this.renderer.appendChild(this.el.nativeElement, this.overlayEl());
            ZIndexUtils.clear(this.overlayEl());
        }

        this.clearZIndexForLayering();

        if (this.scrollHandler()) {
            this.scrollHandler().destroy();
            this.scrollHandler.set(null);
        }

        this.unbindListeners();
    }
}

@NgModule({
    imports: [Overlay, SharedModule],
    exports: [Overlay, SharedModule]
})
export class OverlayModule {}
