import { CommonModule } from '@angular/common';
import { booleanAttribute, ChangeDetectionStrategy, Component, computed, contentChild, contentChildren, effect, inject, input, NgModule, NgZone, numberAttribute, output, signal, TemplateRef, ViewEncapsulation } from '@angular/core';
import { MotionEvent, MotionOptions } from '@exhaustive-ui/motion';
import { isEmpty, setAttribute, uuid } from '@exhaustive-ui/utils';
import { MessageService, PrimeTemplate, SharedModule, ToastMessageOptions } from '@exhaustive-ui/core/api';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { injectTranslation } from '@exhaustive-ui/core/config';
import { Bind } from '@exhaustive-ui/core/bind';
import { iconData, SvgIcon } from '@exhaustive-ui/core/icon';
import { CheckIcon, ExclamationTriangleIcon, InfoCircleIcon, TimesCircleIcon, TimesIcon } from '@exhaustive-ui/core/icons';
import { MotionModule } from '@exhaustive-ui/core/motion';
import { ToastCloseEvent, ToastHeadlessTemplateContext, ToastItemCloseEvent, ToastMessageTemplateContext, ToastPassThrough, ToastPositionType } from '@exhaustive-ui/core/types/toast';
import { ZIndexUtils } from '@exhaustive-ui/core/utils';
import { Subscription } from 'rxjs';
import { ToastStyle } from './style/toaststyle';

/**
 * @internal Rendering detail of Toast, not part of the public API: it may change or stop being exported in a minor version.
 */
@Component({
    selector: 'p-toast-item, p-toastItem',
    imports: [CommonModule, CheckIcon, ExclamationTriangleIcon, InfoCircleIcon, TimesCircleIcon, TimesIcon, SvgIcon, SharedModule, Bind, MotionModule],
    template: `
        <div
            #container
            [pMotion]="visible()"
            [pMotionAppear]="true"
            [pMotionName]="'p-toast-message'"
            [pMotionOptions]="motionOptions()"
            (pMotionOnBeforeEnter)="onBeforeEnter($event)"
            (pMotionOnAfterLeave)="onAfterLeave($event)"
            [attr.id]="message()?.id"
            [pBind]="ptm('message')"
            [class]="cn(cx('message'), message()?.styleClass)"
            (mouseenter)="onMouseEnter()"
            (mouseleave)="onMouseLeave()"
            role="alert"
            aria-live="assertive"
            aria-atomic="true"
            [attr.data-p]="dataP()"
        >
            @if (headlessTemplate()) {
                <ng-container *ngTemplateOutlet="headlessTemplate(); context: { $implicit: message(), closeFn: onCloseIconClick }"></ng-container>
            } @else {
                <div [pBind]="ptm('messageContent')" [class]="cn(cx('messageContent'), message()?.contentStyleClass)">
                    @if (!template()) {
                        @if (message()?.icon) {
                            @if (iconData(message()?.icon); as data) {
                                <svg pIcon [icon]="data" [pBind]="ptm('messageIcon')" [class]="cx('messageIcon')"></svg>
                            } @else {
                                <span [pBind]="ptm('messageIcon')" [class]="cn(cx('messageIcon'), message()?.icon)"></span>
                            }
                        } @else {
                            @switch (message()?.severity) {
                                @case ('success') {
                                    <svg [pBind]="ptm('messageIcon')" data-p-icon="check" [class]="cx('messageIcon')" [attr.aria-hidden]="true" />
                                }
                                @case ('info') {
                                    <svg [pBind]="ptm('messageIcon')" data-p-icon="info-circle" [class]="cx('messageIcon')" [attr.aria-hidden]="true" />
                                }
                                @case ('error') {
                                    <svg [pBind]="ptm('messageIcon')" data-p-icon="times-circle" [class]="cx('messageIcon')" [attr.aria-hidden]="true" />
                                }
                                @case ('warn') {
                                    <svg [pBind]="ptm('messageIcon')" data-p-icon="exclamation-triangle" [class]="cx('messageIcon')" [attr.aria-hidden]="true" />
                                }
                                @default {
                                    <svg [pBind]="ptm('messageIcon')" data-p-icon="info-circle" [class]="cx('messageIcon')" [attr.aria-hidden]="true" />
                                }
                            }
                        }
                        <div [pBind]="ptm('messageText')" [ngClass]="cx('messageText')" [attr.data-p]="dataP()">
                            <div [pBind]="ptm('summary')" [ngClass]="cx('summary')" [attr.data-p]="dataP()">
                                {{ message()?.summary }}
                            </div>
                            <div [pBind]="ptm('detail')" [ngClass]="cx('detail')" [attr.data-p]="dataP()">{{ message()?.detail }}</div>
                        </div>
                    }
                    <ng-container *ngTemplateOutlet="template(); context: { $implicit: message() }"></ng-container>
                    @if (message()?.closable !== false) {
                        <div>
                            <button
                                [pBind]="ptm('closeButton')"
                                type="button"
                                [attr.class]="cx('closeButton')"
                                (click)="onCloseIconClick($event)"
                                (keydown.enter)="onCloseIconClick($event)"
                                [attr.aria-label]="closeAriaLabel()"
                                autofocus
                                [attr.data-p]="dataP()"
                            >
                                @if (message()?.closeIcon) {
                                    @if (iconData(message()?.closeIcon); as data) {
                                        <svg pIcon [icon]="data" [pBind]="ptm('closeIcon')" [class]="cx('closeIcon')"></svg>
                                    } @else {
                                        <span [pBind]="ptm('closeIcon')" [class]="cn(cx('closeIcon'), message()?.closeIcon)"></span>
                                    }
                                } @else {
                                    <svg [pBind]="ptm('closeIcon')" data-p-icon="times" [class]="cx('closeIcon')" [attr.aria-hidden]="true" />
                                }
                            </button>
                        </div>
                    }
                </div>
            }
        </div>
    `,
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [ToastStyle]
})
export class ToastItem extends BaseComponent<ToastPassThrough> {
    protected readonly $translation = injectTranslation();

    private zone = inject(NgZone);

    protected readonly iconData = iconData;

    readonly message = input<ToastMessageOptions | null | undefined>();

    readonly index = input<number | null | undefined>(undefined, { transform: numberAttribute });

    readonly life = input<number | undefined>(undefined, { transform: numberAttribute });

    readonly template = input<TemplateRef<ToastMessageTemplateContext>>();

    readonly headlessTemplate = input<TemplateRef<ToastHeadlessTemplateContext>>();

    readonly motionOptions = input<MotionOptions>({});

    readonly clearAll = input<any>(null);

    readonly onAnimationStart = output<HTMLElement>();

    readonly onAnimationEnd = output<HTMLElement>();

    onBeforeEnter(event: MotionEvent) {
        this.onAnimationStart.emit(event.element as HTMLElement);
    }

    onAfterLeave(event: MotionEvent) {
        if (!this.visible() && !this.isDestroyed()) {
            this.onClose.emit({
                index: this.index()!,
                message: <ToastMessageOptions>this.message()
            });

            if (!this.isDestroyed()) {
                this.onAnimationEnd.emit(event.element as HTMLElement);
            }
        }
    }

    readonly onClose = output<ToastItemCloseEvent>();

    _componentStyle = inject(ToastStyle);

    timeout: any;

    visible = signal<boolean>(false);

    private isDestroyed = signal(false);

    private isClosing = signal(false);

    constructor() {
        super();

        effect(() => {
            if (this.clearAll()) {
                this.isClosing.set(true);
                this.clearTimeout();
                this.visible.set(false);
            }
        });
    }

    onAfterViewInit() {
        this.message()?.sticky && this.visible.set(true);
        this.initTimeout();
    }

    initTimeout() {
        if (!this.message()?.sticky) {
            this.clearTimeout();
            this.zone.runOutsideAngular(() => {
                this.visible.set(true);
                this.timeout = setTimeout(
                    () => {
                        this.visible.set(false);
                    },
                    this.message()?.life || this.life() || 3000
                );
            });
        }
    }

    clearTimeout() {
        if (this.timeout) {
            clearTimeout(this.timeout);
            this.timeout = null;
        }
    }

    onMouseEnter() {
        this.clearTimeout();
    }

    onMouseLeave() {
        if (!this.isClosing()) {
            this.initTimeout();
        }
    }

    onCloseIconClick = (event: Event) => {
        this.isClosing.set(true);
        this.clearTimeout();
        this.visible.set(false);
        event.preventDefault();
    };

    readonly closeAriaLabel = computed(() => this.$translation().aria?.close);

    onDestroy() {
        this.isDestroyed.set(true);
        this.clearTimeout();
        this.visible.set(false);
    }

    readonly dataP = computed(() =>
        this.cn({
            [this.message()?.severity as string]: this.message()?.severity
        })
    );
}

/**
 * Toast is used to display messages in an overlay.
 * @group Components
 */
@Component({
    selector: 'p-toast',
    imports: [CommonModule, ToastItem, SharedModule],
    template: `
        @for (msg of messages(); track msg; let i = $index) {
            <p-toastItem
                [message]="msg"
                [index]="i"
                [life]="life()"
                [clearAll]="clearAllTrigger()"
                (onClose)="onMessageClose($event)"
                (onAnimationEnd)="onAnimationEnd()"
                (onAnimationStart)="onAnimationStart()"
                [template]="_template()"
                [headlessTemplate]="_headlessTemplate()"
                [pt]="pt()"
                [unstyled]="unstyled()"
                [motionOptions]="computedMotionOptions()"
            ></p-toastItem>
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    providers: [ToastStyle, { provide: PARENT_INSTANCE, useExisting: Toast }],
    host: {
        '[class]': "cx('root')",
        '[style]': "sx('root')",
        '[attr.data-p]': 'dataP()'
    },
    hostDirectives: [Bind]
})
export class Toast extends BaseComponent<ToastPassThrough> {
    componentName = 'Toast';

    bindDirectiveInstance = inject(Bind, { self: true });

    constructor() {
        super();

        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));
    }

    /**
     * Key of the message in case message is targeted to a specific toast component.
     * @group Props
     */
    readonly key = input<string>();
    /**
     * Whether to automatically manage layering.
     * @group Props
     */
    readonly autoZIndex = input(true, { transform: booleanAttribute });
    /**
     * Base zIndex value to use in layering.
     * @group Props
     */
    readonly baseZIndex = input(0, { transform: numberAttribute });
    /**
     * The default time to display messages for in milliseconds.
     * @group Props
     */
    readonly life = input(3000, { transform: numberAttribute });
    /**
     * Position of the toast in viewport.
     * @group Props
     */
    readonly position = input<ToastPositionType>('top-right');
    /**
     * It does not add the new message if there is already a toast displayed with the same content
     * @group Props
     */
    readonly preventOpenDuplicates = input(false, { transform: booleanAttribute });
    /**
     * Displays only once a message with the same content.
     * @group Props
     */
    readonly preventDuplicates = input(false, { transform: booleanAttribute });
    /**
     * The motion options.
     * @group Props
     */
    readonly motionOptions = input<MotionOptions | undefined>(undefined);

    readonly computedMotionOptions = computed<MotionOptions>(() => {
        return {
            ...this.ptm('motion'),
            ...this.motionOptions()
        };
    });
    /**
     * Object literal to define styles per screen size.
     * @group Props
     */
    readonly breakpoints = input<{ [key: string]: any } | undefined>();
    /**
     * Callback to invoke when a message is closed.
     * @param {ToastCloseEvent} event - custom close event.
     * @group Emits
     */
    readonly onClose = output<ToastCloseEvent>();
    /**
     * Custom message template.
     * @param {ToastMessageTemplateContext} context - message context.
     * @see {@link ToastMessageTemplateContext}
     * @group Templates
     */
    readonly template = contentChild<TemplateRef<ToastMessageTemplateContext>>('message');
    /**
     * Custom headless template.
     * @param {ToastHeadlessTemplateContext} context - headless context.
     * @see {@link ToastHeadlessTemplateContext}
     * @group Templates
     */
    readonly headlessTemplate = contentChild<TemplateRef<ToastHeadlessTemplateContext>>('headless');

    messageSubscription: Subscription | undefined;

    clearSubscription: Subscription | undefined;

    messages = signal<ToastMessageOptions[] | null | undefined>(undefined);

    messagesArchieve: ToastMessageOptions[] | undefined;

    messageService: MessageService = inject(MessageService);

    _componentStyle = inject(ToastStyle);

    styleElement: any;

    id: string = uuid('pn_id_');

    readonly templates = contentChildren(PrimeTemplate);

    clearAllTrigger = signal<{} | null>(null);

    onInit() {
        this.messageSubscription = this.messageService.messageObserver.subscribe((messages) => {
            if (messages) {
                if (Array.isArray(messages)) {
                    const filteredMessages = messages.filter((m) => this.canAdd(m));
                    this.add(filteredMessages);
                } else if (this.canAdd(messages)) {
                    this.add([messages]);
                }
            }
        });

        this.clearSubscription = this.messageService.clearObserver.subscribe((key) => {
            if (key) {
                if (this.key() === key) {
                    this.clearAll();
                }
            } else {
                this.clearAll();
            }
        });
    }

    clearAll() {
        // trigger signal to clear all messages
        this.clearAllTrigger.set({});
    }

    readonly _template = computed(
        () =>
            this.template() ??
            this.templates()
                .filter((t) => t.getType() !== 'headless')
                .at(-1)?.template
    );

    readonly _headlessTemplate = computed(
        () =>
            this.headlessTemplate() ??
            this.templates()
                .filter((t) => t.getType() === 'headless')
                .at(-1)?.template
    );

    onAfterViewInit() {
        if (this.breakpoints()) {
            this.renderer.setAttribute(this.el?.nativeElement, this.id, '');
            this.createStyle();
        }
    }

    add(messages: ToastMessageOptions[]): void {
        this.messages.update((current) => (current ? [...current, ...messages] : [...messages]));

        if (this.preventDuplicates()) {
            this.messagesArchieve = this.messagesArchieve ? [...this.messagesArchieve, ...messages] : [...messages];
        }
    }

    canAdd(message: ToastMessageOptions): boolean {
        let allow = this.key() === message.key;

        if (allow && this.preventOpenDuplicates()) {
            allow = !this.containsMessage(this.messages()!, message);
        }

        if (allow && this.preventDuplicates()) {
            allow = !this.containsMessage(this.messagesArchieve!, message);
        }

        return allow;
    }

    containsMessage(collection: ToastMessageOptions[], message: ToastMessageOptions): boolean {
        if (!collection) {
            return false;
        }

        return (
            collection.find((m) => {
                return m.summary === message.summary && m.detail == message.detail && m.severity === message.severity;
            }) != null
        );
    }

    onMessageClose(event: ToastItemCloseEvent) {
        this.messages.update((current) => {
            const next = current ? [...current] : [];
            next.splice(event.index, 1);
            return next;
        });

        this.onClose.emit({
            message: event.message
        });
        this.onAnimationEnd();
    }

    onAnimationStart() {
        this.renderer.setAttribute(this.el?.nativeElement, this.id, '');
        if (this.autoZIndex() && this.el?.nativeElement.style.zIndex === '') {
            ZIndexUtils.set('modal', this.el?.nativeElement, this.baseZIndex() || this.config.zIndex.modal);
        }
    }

    onAnimationEnd() {
        if (this.autoZIndex() && isEmpty(this.messages())) {
            ZIndexUtils.clear(this.el?.nativeElement);
        }
    }

    createStyle() {
        if (!this.styleElement) {
            this.styleElement = this.renderer.createElement('style');
            this.styleElement.type = 'text/css';
            setAttribute(this.styleElement, 'nonce', this.config?.csp()?.nonce);
            this.renderer.appendChild(this.document.head, this.styleElement);
            let innerHTML = '';
            const breakpoints = this.breakpoints();
            for (let breakpoint in breakpoints) {
                let breakpointStyle = '';
                for (let styleProp in breakpoints[breakpoint]) {
                    breakpointStyle += styleProp + ':' + breakpoints[breakpoint][styleProp] + ' !important;';
                }
                // A breakpoint that moves the left edge replaces the translateX(-50%) centering of the centered positions
                const breakpointKeys = Object.keys(breakpoints[breakpoint]);
                const centerStyle =
                    !breakpointKeys.includes('transform') && breakpointKeys.includes('left')
                        ? `
                        .p-toast-top-center[${this.id}], .p-toast-bottom-center[${this.id}] {
                            transform: none !important;
                        }
                        .p-toast-center[${this.id}] {
                            transform: translateY(-50%) !important;
                        }`
                        : '';
                innerHTML += `
                    @media screen and (max-width: ${breakpoint}) {
                        .p-toast[${this.id}] {
                           ${breakpointStyle}
                        }${centerStyle}
                    }
                `;
            }

            this.renderer.setProperty(this.styleElement, 'innerHTML', innerHTML);
            setAttribute(this.styleElement, 'nonce', this.config?.csp()?.nonce);
        }
    }

    destroyStyle() {
        if (this.styleElement) {
            this.renderer.removeChild(this.document.head, this.styleElement);
            this.styleElement = null;
        }
    }

    onDestroy() {
        if (this.messageSubscription) {
            this.messageSubscription.unsubscribe();
        }

        if (this.el && this.autoZIndex()) {
            ZIndexUtils.clear(this.el.nativeElement);
        }

        if (this.clearSubscription) {
            this.clearSubscription.unsubscribe();
        }

        this.destroyStyle();
    }

    readonly dataP = computed(() =>
        this.cn({
            [this.position()]: this.position()
        })
    );
}

@NgModule({
    imports: [Toast, SharedModule],
    exports: [Toast, SharedModule]
})
export class ToastModule {}
