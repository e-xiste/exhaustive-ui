import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
    booleanAttribute,
    ChangeDetectionStrategy,
    Component,
    computed,
    effect,
    ElementRef,
    inject,
    InjectionToken,
    input,
    linkedSignal,
    NgModule,
    numberAttribute,
    Renderer2,
    signal,
    TemplateRef,
    ViewEncapsulation,
    viewChild,
    contentChild,
    contentChildren,
    output
} from '@angular/core';
import { RouterModule } from '@angular/router';
import { MotionEvent, MotionOptions } from '@exhaustive-ui/motion';
import {
    appendChild,
    findLastIndex,
    findSingle,
    focus,
    getHiddenElementOuterHeight,
    getHiddenElementOuterWidth,
    getOffset,
    getOuterWidth,
    getViewport,
    isAndroid,
    isEmpty,
    isIOS,
    isNotEmpty,
    isPrintableCharacter,
    resolve,
    uuid
} from '@exhaustive-ui/utils';
import { MenuItem, OverlayService, PrimeTemplate, SharedModule } from '@exhaustive-ui/core/api';
import { BadgeModule } from '@exhaustive-ui/core/badge';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { BindModule } from '@exhaustive-ui/core/bind';
import { iconData, SvgIcon } from '@exhaustive-ui/core/icon';
import { AngleRightIcon } from '@exhaustive-ui/core/icons';
import { MotionModule } from '@exhaustive-ui/core/motion';
import { Ripple } from '@exhaustive-ui/core/ripple';
import { TooltipModule } from '@exhaustive-ui/core/tooltip';
import { VoidListener } from '@exhaustive-ui/core/ts-helpers';
import { ContextMenuItemTemplateContext, ContextMenuPassThrough, ContextMenuSubmenuIconTemplateContext } from '@exhaustive-ui/core/types/contextmenu';
import { isRtl, logicalArrowKey, ZIndexUtils } from '@exhaustive-ui/core/utils';
import { ContextMenuStyle } from './style/contextmenustyle';
import { injectTextMatcher } from '@exhaustive-ui/core/config';

const CONTEXTMENU_INSTANCE = new InjectionToken<ContextMenu>('CONTEXTMENU_INSTANCE');
const CONTEXTMENUSUB_INSTANCE = new InjectionToken<ContextMenuSub>('CONTEXTMENUSUB_INSTANCE');

// show() stops the propagation of the trigger event, so a document listener cannot close the other open menus
const visibleContextMenus = new Set<ContextMenu>();

/**
 * @internal Rendering detail of ContextMenu, not part of the public API: it may change or stop being exported in a minor version.
 */
@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    selector: 'p-context-menu-sub, p-contextMenuSub, p-contextmenu-sub',
    imports: [CommonModule, RouterModule, Ripple, TooltipModule, AngleRightIcon, BadgeModule, SharedModule, BindModule, MotionModule, SvgIcon],
    template: `
        @if (render()) {
            <ul
                #sublist
                role="menu"
                [class]="root() ? cx('rootList') : cx('submenu')"
                [pBind]="_ptm(root() ? 'rootList' : 'submenu')"
                [attr.id]="menuId() + '_list'"
                [tabindex]="tabindex()"
                [attr.aria-label]="ariaLabel()"
                [attr.aria-labelledBy]="ariaLabelledBy()"
                [attr.aria-activedescendant]="focusedItemId()"
                [attr.aria-orientation]="'vertical'"
                (keydown)="menuKeydown.emit($event)"
                (focus)="menuFocus.emit($event)"
                (blur)="menuBlur.emit($event)"
                [pMotion]="root() ? true : visible()"
                [pMotionAppear]="true"
                [pMotionName]="'p-anchored-overlay'"
                [pMotionOptions]="motionOptions()"
                (pMotionOnBeforeEnter)="onBeforeEnter($event)"
                (pMotionOnAfterLeave)="onAfterLeave()"
            >
                @for (processedItem of items(); track processedItem.key; let index = $index) {
                    @if (isItemVisible(processedItem) && getItemProp(processedItem, 'separator')) {
                        <li [attr.id]="getItemId(processedItem)" [style]="getItemProp(processedItem, 'style')" [class]="cn(cx('separator'), getItemProp(processedItem, 'styleClass'))" role="separator" [pBind]="_ptm('separator')"></li>
                    }
                    @if (isItemVisible(processedItem) && !getItemProp(processedItem, 'separator')) {
                        <li
                            #listItem
                            role="menuitem"
                            [attr.id]="getItemId(processedItem)"
                            [attr.data-p-highlight]="isItemActive(processedItem)"
                            [attr.data-p-focused]="isItemFocused(processedItem)"
                            [attr.data-p-disabled]="isItemDisabled(processedItem)"
                            [attr.aria-label]="itemTemplate() ? null : getItemLabel(processedItem)"
                            [attr.aria-disabled]="isItemDisabled(processedItem) || undefined"
                            [attr.aria-haspopup]="isItemGroup(processedItem) && !getItemProp(processedItem, 'to') ? 'menu' : undefined"
                            [attr.aria-expanded]="isItemGroup(processedItem) ? isItemActive(processedItem) : undefined"
                            [attr.aria-level]="level() + 1"
                            [attr.aria-setsize]="getAriaSetSize()"
                            [attr.aria-posinset]="getAriaPosInset(index)"
                            [style]="getItemProp(processedItem, 'style')"
                            [class]="cn(cx('item', { instance: this, processedItem }), getItemProp(processedItem, 'styleClass'))"
                            [pBind]="getPTOptions(processedItem, index, 'item')"
                            pTooltip
                            [tooltipOptions]="getItemProp(processedItem, 'tooltipOptions')"
                            [pTooltipUnstyled]="unstyled()"
                        >
                            <div [class]="cx('itemContent')" [pBind]="getPTOptions(processedItem, index, 'itemContent')" (click)="onItemClick($event, processedItem)" (mouseenter)="onItemMouseEnter({ $event, processedItem })">
                                @if (!itemTemplate()) {
                                    @if (!getItemProp(processedItem, 'routerLink')) {
                                        <a
                                            [attr.href]="getItemProp(processedItem, 'url')"
                                            [attr.data-automationid]="getItemProp(processedItem, 'automationId')"
                                            [attr.title]="getItemProp(processedItem, 'title')"
                                            [target]="getItemProp(processedItem, 'target')"
                                            [class]="cn(cx('itemLink'), getItemProp(processedItem, 'linkClass'))"
                                            [ngStyle]="getItemProp(processedItem, 'linkStyle')"
                                            [attr.tabindex]="-1"
                                            [pBind]="getPTOptions(processedItem, index, 'itemLink')"
                                            pRipple
                                        >
                                            @if (getItemProp(processedItem, 'icon')) {
                                                @if (iconData(getItemProp(processedItem, 'icon')); as data) {
                                                    <svg
                                                        pIcon
                                                        [icon]="data"
                                                        [class]="cn(cx('itemIcon'), getItemProp(processedItem, 'iconClass'))"
                                                        [ngStyle]="getItemProp(processedItem, 'iconStyle')"
                                                        [pBind]="getPTOptions(processedItem, index, 'itemIcon')"
                                                    ></svg>
                                                } @else {
                                                    <span
                                                        [class]="cn(cx('itemIcon'), getItemProp(processedItem, 'icon'), getItemProp(processedItem, 'iconClass'))"
                                                        [ngStyle]="getItemProp(processedItem, 'iconStyle')"
                                                        [pBind]="getPTOptions(processedItem, index, 'itemIcon')"
                                                        [attr.aria-hidden]="true"
                                                    >
                                                    </span>
                                                }
                                            }
                                            @if (getItemProp(processedItem, 'escape')) {
                                                <span [class]="cn(cx('itemLabel'), getItemProp(processedItem, 'labelClass'))" [ngStyle]="getItemProp(processedItem, 'labelStyle')" [pBind]="getPTOptions(processedItem, index, 'itemLabel')">
                                                    {{ getItemLabel(processedItem) }}
                                                </span>
                                            } @else {
                                                <span
                                                    [class]="cn(cx('itemLabel'), getItemProp(processedItem, 'labelClass'))"
                                                    [ngStyle]="getItemProp(processedItem, 'labelStyle')"
                                                    [innerHTML]="getItemLabel(processedItem)"
                                                    [pBind]="getPTOptions(processedItem, index, 'itemLabel')"
                                                ></span>
                                            }
                                            @if (getItemProp(processedItem, 'badge')) {
                                                <p-badge [class]="getItemProp(processedItem, 'badgeStyleClass')" [value]="getItemProp(processedItem, 'badge')" [unstyled]="unstyled()" />
                                            }
                                            @if (isItemGroup(processedItem)) {
                                                @if (!contextMenu.submenuIconTemplate() && !contextMenu._submenuIconTemplate()) {
                                                    <svg data-p-icon="angle-right" [class]="cx('submenuIcon')" [pBind]="getPTOptions(processedItem, index, 'submenuIcon')" [attr.aria-hidden]="true" />
                                                }
                                                <ng-template *ngTemplateOutlet="contextMenu.submenuIconTemplate() || contextMenu._submenuIconTemplate(); context: { class: 'p-contextmenu-submenu-icon' }" [attr.aria-hidden]="true"></ng-template>
                                            }
                                        </a>
                                    }
                                    @if (getItemProp(processedItem, 'routerLink')) {
                                        <a
                                            [routerLink]="getItemProp(processedItem, 'routerLink')"
                                            [attr.data-automationid]="getItemProp(processedItem, 'automationId')"
                                            [attr.title]="getItemProp(processedItem, 'title')"
                                            [attr.tabindex]="-1"
                                            [queryParams]="getItemProp(processedItem, 'queryParams')"
                                            [routerLinkActive]="'p-contextmenu-item-link-active'"
                                            [routerLinkActiveOptions]="getItemProp(processedItem, 'routerLinkActiveOptions') || { exact: false }"
                                            [target]="getItemProp(processedItem, 'target')"
                                            [class]="cn(cx('itemLink'), getItemProp(processedItem, 'linkClass'))"
                                            [ngStyle]="getItemProp(processedItem, 'linkStyle')"
                                            [fragment]="getItemProp(processedItem, 'fragment')"
                                            [queryParamsHandling]="getItemProp(processedItem, 'queryParamsHandling')"
                                            [preserveFragment]="getItemProp(processedItem, 'preserveFragment')"
                                            [skipLocationChange]="getItemProp(processedItem, 'skipLocationChange')"
                                            [replaceUrl]="getItemProp(processedItem, 'replaceUrl')"
                                            [state]="getItemProp(processedItem, 'state')"
                                            [pBind]="getPTOptions(processedItem, index, 'itemLink')"
                                            pRipple
                                        >
                                            @if (getItemProp(processedItem, 'icon')) {
                                                @if (iconData(getItemProp(processedItem, 'icon')); as data) {
                                                    <svg
                                                        pIcon
                                                        [icon]="data"
                                                        [class]="cn(cx('itemIcon'), getItemProp(processedItem, 'iconClass'))"
                                                        [ngStyle]="getItemProp(processedItem, 'iconStyle')"
                                                        [pBind]="getPTOptions(processedItem, index, 'itemIcon')"
                                                    ></svg>
                                                } @else {
                                                    <span
                                                        [class]="cn(cx('itemIcon'), getItemProp(processedItem, 'icon'), getItemProp(processedItem, 'iconClass'))"
                                                        [ngStyle]="getItemProp(processedItem, 'iconStyle')"
                                                        [pBind]="getPTOptions(processedItem, index, 'itemIcon')"
                                                        [attr.aria-hidden]="true"
                                                    >
                                                    </span>
                                                }
                                            }
                                            @if (getItemProp(processedItem, 'escape')) {
                                                <span [class]="cn(cx('itemLabel'), getItemProp(processedItem, 'labelClass'))" [ngStyle]="getItemProp(processedItem, 'labelStyle')" [pBind]="getPTOptions(processedItem, index, 'itemLabel')">
                                                    {{ getItemLabel(processedItem) }}
                                                </span>
                                            } @else {
                                                <span
                                                    [class]="cn(cx('itemLabel'), getItemProp(processedItem, 'labelClass'))"
                                                    [ngStyle]="getItemProp(processedItem, 'labelStyle')"
                                                    [innerHTML]="getItemLabel(processedItem)"
                                                    [pBind]="getPTOptions(processedItem, index, 'itemLabel')"
                                                ></span>
                                            }
                                            @if (getItemProp(processedItem, 'badge')) {
                                                <p-badge [class]="getItemProp(processedItem, 'badgeStyleClass')" [value]="getItemProp(processedItem, 'badge')" [unstyled]="unstyled()" />
                                            }
                                            @if (isItemGroup(processedItem)) {
                                                @if (!contextMenu.submenuIconTemplate() && !contextMenu._submenuIconTemplate()) {
                                                    <svg data-p-icon="angle-right" [class]="cx('submenuIcon')" [pBind]="getPTOptions(processedItem, index, 'submenuIcon')" [attr.aria-hidden]="true" />
                                                }
                                                <ng-template *ngTemplateOutlet="contextMenu.submenuIconTemplate() || contextMenu._submenuIconTemplate(); context: { class: 'p-contextmenu-submenu-icon' }" [attr.aria-hidden]="true"></ng-template>
                                            }
                                        </a>
                                    }
                                }
                                @if (itemTemplate()) {
                                    <ng-template *ngTemplateOutlet="itemTemplate(); context: { $implicit: processedItem.item }"></ng-template>
                                }
                            </div>

                            @if (isItemVisible(processedItem) && isItemGroup(processedItem)) {
                                <p-contextmenu-sub
                                    [items]="processedItem.items"
                                    [itemTemplate]="itemTemplate()"
                                    [menuId]="menuId()"
                                    [visible]="isItemActive(processedItem) && isItemGroup(processedItem)"
                                    [activeItemPath]="activeItemPath()"
                                    [focusedItemId]="focusedItemId()"
                                    [level]="level() + 1"
                                    (itemClick)="itemClick.emit($event)"
                                    (itemMouseEnter)="onItemMouseEnter($event)"
                                    [pt]="pt()"
                                    [motionOptions]="motionOptions()"
                                    [unstyled]="unstyled()"
                                />
                            }
                        </li>
                    }
                }
            </ul>
        }
    `,
    encapsulation: ViewEncapsulation.None,
    providers: [ContextMenuStyle, { provide: CONTEXTMENUSUB_INSTANCE, useExisting: ContextMenuSub }, { provide: PARENT_INSTANCE, useExisting: ContextMenuSub }]
})
export class ContextMenuSub extends BaseComponent<ContextMenuPassThrough> {
    protected readonly iconData = iconData;

    el = inject(ElementRef);
    renderer = inject(Renderer2);
    contextMenu = inject(ContextMenu);

    visible = input<boolean>(false);

    items = input.required<any[]>();

    itemTemplate = input<TemplateRef<ContextMenuItemTemplateContext> | undefined>(undefined);

    root = input<boolean | undefined, unknown>(false, { transform: booleanAttribute });

    menuId = input<string | undefined>(undefined);

    ariaLabel = input<string | undefined>(undefined);

    ariaLabelledBy = input<string | undefined>(undefined);

    level = input<number, unknown>(0, { transform: numberAttribute });

    focusedItemId = input<string | undefined>(undefined);

    activeItemPath = input<any[]>();

    motionOptions = input<MotionOptions[] | undefined>(undefined);

    tabindex = input<number, unknown>(0, { transform: numberAttribute });

    readonly itemClick = output<any>();

    readonly itemMouseEnter = output<any>();

    readonly menuFocus = output<any>();

    readonly menuBlur = output<any>();

    readonly menuKeydown = output<any>();

    readonly sublistViewChild = viewChild<ElementRef>('sublist');

    render = linkedSignal<boolean | undefined, boolean>({
        source: () => this.visible() || this.root(),
        computation: (show, previous) => !!show || (previous?.value ?? false)
    });

    hostName = 'ContextMenu';

    _componentStyle = inject(ContextMenuStyle);

    $pcContextMenu: ContextMenu | undefined = inject(CONTEXTMENU_INSTANCE, { optional: true, skipSelf: true }) ?? undefined;

    $pcContextMenuSub: ContextMenuSub | undefined = inject(CONTEXTMENUSUB_INSTANCE, { optional: true, skipSelf: true }) ?? undefined;

    constructor() {
        super();

        this.contextMenu.handleSubmenuAfterLeave.set(() => {
            if (this.root()) {
                this.onAfterLeave();
            }
        });
    }

    getItemProp(processedItem: any, name: string, params: any | null = null): any {
        return processedItem && processedItem.item ? resolve(processedItem.item[name], params) : undefined;
    }

    getItemId(processedItem: any): string {
        return processedItem.item && processedItem.item?.id ? processedItem.item.id : `${this.menuId()}_${processedItem.key}`;
    }

    getItemKey(processedItem: any): string {
        return this.getItemId(processedItem);
    }

    getItemLabel(processedItem: any): string {
        return this.getItemProp(processedItem, 'label');
    }

    getAriaSetSize() {
        return this.items().filter((processedItem) => this.isItemVisible(processedItem) && !this.getItemProp(processedItem, 'separator')).length;
    }

    getAriaPosInset(index: number) {
        return (
            index -
            this.items()
                .slice(0, index)
                .filter((processedItem) => this.isItemVisible(processedItem) && this.getItemProp(processedItem, 'separator')).length +
            1
        );
    }

    isItemVisible(processedItem: any): boolean {
        return this.getItemProp(processedItem, 'visible') !== false;
    }

    isItemActive(processedItem: any): boolean | undefined {
        const activeItemPath = this.activeItemPath();
        if (activeItemPath) {
            return activeItemPath.some((path) => path.key === processedItem.key);
        }
    }

    isItemDisabled(processedItem: any): boolean | undefined {
        return this.getItemProp(processedItem, 'disabled');
    }

    isItemFocused(processedItem: any): boolean {
        return this.focusedItemId() === this.getItemId(processedItem);
    }

    isItemGroup(processedItem: any): boolean {
        return isNotEmpty(processedItem.items);
    }

    onItemMouseEnter(param: any) {
        const { event, processedItem } = param;
        this.itemMouseEnter.emit({ originalEvent: event, processedItem });
    }

    onItemClick(event: any, processedItem: any) {
        this.getItemProp(processedItem, 'command', { originalEvent: event, item: processedItem.item });
        this.itemClick.emit({ originalEvent: event, processedItem, isFocus: true });
    }

    onBeforeEnter(event: MotionEvent) {
        this.position(event.element as HTMLUListElement);
    }

    onAfterLeave() {
        this.render.set(false);
    }

    // TODO: will be removed later. Helper method to get PT from parent ContextMenu if available, otherwise use own PT
    _ptm(section: string, options?: any) {
        return this.$pcContextMenu ? this.$pcContextMenu.ptm(section, options) : this.ptm(section, options);
    }

    getPTOptions(processedItem: any, index: number, key: string) {
        return this._ptm(key, {
            context: {
                item: processedItem.item,
                index: index,
                active: this.isItemActive(processedItem),
                focused: this.isItemFocused(processedItem),
                disabled: this.isItemDisabled(processedItem)
            }
        });
    }

    position(sublist) {
        const parentItem = sublist.parentElement.parentElement;
        const containerOffset = <any>getOffset(sublist.parentElement.parentElement);
        const viewport = getViewport();
        const sublistWidth = sublist.offsetParent ? sublist.offsetWidth : getHiddenElementOuterWidth(sublist);
        const itemOuterWidth = <any>getOuterWidth(parentItem.children[0]);
        const sublistHeight = sublist.offsetParent ? sublist.offsetHeight : getHiddenElementOuterHeight(sublist);
        const parentItemTop = parentItem.getBoundingClientRect().top;
        // move the submenu up just enough to keep it inside the viewport, never above its top edge
        const overflowBottom = parentItemTop + sublistHeight - viewport.height;

        sublist.style.top = overflowBottom > 0 ? -1 * Math.min(overflowBottom, Math.max(parentItemTop, 0)) + 'px' : '0px';

        const containerLeft = parseInt(containerOffset.left, 10);
        const fitsRight = containerLeft + itemOuterWidth + sublistWidth <= viewport.width;
        const fitsLeft = containerLeft - sublistWidth >= 0;

        // a submenu opens toward the inline end (the left in RTL) unless it runs out of the viewport there
        if (isRtl(sublist) ? fitsLeft || !fitsRight : !fitsRight) {
            sublist.style.left = -1 * sublistWidth + 'px';
        } else {
            sublist.style.left = itemOuterWidth + 'px';
        }
    }
}
/**
 * ContextMenu displays an overlay menu on right click of its target. Note that components like Table has special integration with ContextMenu.
 * @group Components
 */
@Component({
    selector: 'p-context-menu, p-contextMenu, p-contextmenu',
    imports: [CommonModule, ContextMenuSub, RouterModule, TooltipModule, BadgeModule, SharedModule, BindModule, MotionModule],
    template: `
        @if (render()) {
            <div
                #container
                [attr.id]="_id()"
                [class]="cn(cx('root'), styleClass())"
                [style]="sx('root')"
                [ngStyle]="style()"
                [pBind]="ptm('root')"
                [pMotion]="visible()"
                [pMotionName]="'p-anchored-overlay'"
                [pMotionAppear]="true"
                [pMotionOptions]="computedMotionOptions()"
                (pMotionOnBeforeEnter)="onBeforeEnter($event)"
                (pMotionOnAfterEnter)="onAfterEnter()"
                (pMotionOnAfterLeave)="onAfterLeave()"
            >
                <p-contextmenu-sub
                    #rootmenu
                    [root]="true"
                    [items]="processedItems()"
                    [itemTemplate]="itemTemplate() || _itemTemplate()"
                    [menuId]="_id()"
                    [ariaLabel]="ariaLabel()"
                    [ariaLabelledBy]="ariaLabelledBy()"
                    [visible]="submenuVisible()"
                    [focusedItemId]="focused() ? focusedItemId() : undefined"
                    [activeItemPath]="activeItemPath()"
                    (itemClick)="onItemClick($event)"
                    (menuFocus)="onMenuFocus($event)"
                    (menuBlur)="onMenuBlur($event)"
                    (menuKeydown)="onKeyDown($event)"
                    (itemMouseEnter)="onItemMouseEnter($event)"
                    [pt]="pt()"
                    [unstyled]="unstyled()"
                    [motionOptions]="computedMotionOptions()"
                />
            </div>
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    providers: [ContextMenuStyle, { provide: CONTEXTMENU_INSTANCE, useExisting: ContextMenu }]
})
export class ContextMenu extends BaseComponent<ContextMenuPassThrough> {
    overlayService = inject(OverlayService);

    componentName = 'ContextMenu';

    /**
     * An array of menuitems.
     * @group Props
     */
    model = input<MenuItem[] | undefined>(undefined);
    /**
     * Event for which the menu must be displayed.
     * @group Props
     */
    triggerEvent = input<string>('contextmenu');
    /**
     * Local template variable name of the element to attach the context menu.
     * @group Props
     */
    target = input<HTMLElement | string | null | undefined>(undefined);
    /**
     * Attaches the menu to document instead of a particular item.
     * @group Props
     */
    global = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * Inline style of the component.
     * @group Props
     */
    style = input<{ [klass: string]: any } | null | undefined>(undefined);
    /**
     * Style class of the component.
     * @group Props
     */
    styleClass = input<string | undefined>(undefined);
    /**
     * Whether to automatically manage layering.
     * @group Props
     */
    autoZIndex = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Base zIndex value to use in layering.
     * @group Props
     */
    baseZIndex = input<number, unknown>(0, { transform: numberAttribute });
    /**
     * Current id state as a string.
     * @group Props
     */
    id = input<string | undefined>(undefined);

    _id = computed(() => this.id() || uuid('pn_id_'));
    /**
     * The breakpoint to define the maximum width boundary.
     * @group Props
     */
    breakpoint = input<string>('960px');
    /**
     * Defines a string value that labels an interactive element.
     * @group Props
     */
    ariaLabel = input<string | undefined>(undefined);
    /**
     * Identifier of the underlying input element.
     * @group Props
     */
    ariaLabelledBy = input<string | undefined>(undefined);
    /**
     * Press delay in touch devices as miliseconds.
     * @group Props
     */
    pressDelay = input<number | undefined, unknown>(500, { transform: numberAttribute });
    /**
     * Target element to attach the overlay, valid values are "body" or a local ng-template variable of another element (note: use binding with brackets for template variables, e.g. [appendTo]="mydiv" for a div element having #mydiv as variable name).
     * @defaultValue 'self'
     * @group Props
     */
    appendTo = input<HTMLElement | ElementRef | TemplateRef<any> | 'self' | 'body' | null | undefined | any>(undefined);
    /**
     * The motion options.
     * @group Props
     */
    motionOptions = input<MotionOptions | undefined>(undefined);

    computedMotionOptions = computed<MotionOptions>(() => {
        return {
            ...this.ptm('motion'),
            ...this.motionOptions()
        };
    });
    /**
     * Callback to invoke when overlay menu is shown.
     * @group Emits
     */
    readonly onShow = output<void>();
    /**
     * Callback to invoke when overlay menu is hidden.
     * @group Emits
     */
    readonly onHide = output<void>();

    readonly rootmenu = viewChild<ContextMenuSub>('rootmenu');

    container = signal<HTMLElement | null | undefined>(undefined);

    handleSubmenuAfterLeave = signal<(() => void) | null>(null);

    resizeListener = signal<VoidListener>(undefined);

    triggerEventListener = signal<VoidListener>(undefined);

    documentClickListener = signal<VoidListener>(undefined);

    touchEndListener = signal<VoidListener>(undefined);

    pageX = signal<number | undefined>(undefined);

    pageY = signal<number | undefined>(undefined);

    visible = signal(false);

    render = signal<boolean>(false);

    focused = signal<boolean>(false);

    activeItemPath = signal<any>([]);

    focusedItemInfo = signal<any>({ index: -1, level: 0, parentKey: '', item: null });

    submenuVisible = signal<boolean>(false);

    $appendTo = computed(() => this.appendTo() || this.config.overlayAppendTo());

    searchValue = signal<string>('');

    /** Matcher of the typeahead, for the locale of the application, accents ignored with `provideExhaustive({ filterIgnoreAccents: true })`. */
    protected readonly textMatcher = injectTextMatcher();

    searchTimeout = signal<any>(undefined);

    pressTimer = signal<any>(undefined);

    hideCallback = signal<any>(undefined);

    private matchMediaListener = signal<(() => void) | null | undefined>(undefined);

    private query = signal<MediaQueryList | undefined>(undefined);

    public queryMatches = signal<boolean>(false);

    _componentStyle = inject(ContextMenuStyle);

    visibleItems = computed(() => {
        const processedItem = this.activeItemPath().find((p) => p.key === this.focusedItemInfo().parentKey);

        return processedItem ? processedItem.items : this.processedItems();
    });

    processedItems = computed(() => this.createProcessedItems(this.model() || []));

    focusedItemId = computed(() => {
        const focusedItem = this.focusedItemInfo();
        return focusedItem.item && focusedItem.item?.id ? focusedItem.item.id : focusedItem.index !== -1 ? `${this._id()}${isNotEmpty(focusedItem.parentKey) ? '_' + focusedItem.parentKey : ''}_${focusedItem.index}` : null;
    });

    constructor() {
        super();
        effect(() => {
            const path = this.activeItemPath();

            if (isNotEmpty(path)) {
                this.bindGlobalListeners();
            } else if (!this.visible()) {
                this.unbindGlobalListeners();
            }
        });
    }

    onInit() {
        this.bindMatchMediaListener();
        this.bindTriggerEventListener();
    }

    isMobile() {
        return isIOS() || isAndroid();
    }

    bindTriggerEventListener() {
        if (isPlatformBrowser(this.platformId)) {
            if (!this.triggerEventListener()) {
                const target = this.target();
                if (!this.isMobile()) {
                    if (this.global()) {
                        this.triggerEventListener.set(
                            this.renderer.listen(this.document, this.triggerEvent(), (event) => {
                                this.show(event);
                            })
                        );
                    } else if (target) {
                        this.triggerEventListener.set(
                            this.renderer.listen(target, this.triggerEvent(), (event) => {
                                this.show(event);
                            })
                        );
                    }
                } else {
                    if (this.global()) {
                        this.triggerEventListener.set(this.renderer.listen(this.document, 'touchstart', this.onTouchStart.bind(this)));
                        this.touchEndListener.set(this.renderer.listen(this.document, 'touchend', this.onTouchEnd.bind(this)));
                    } else if (target) {
                        this.triggerEventListener.set(this.renderer.listen(target, 'touchstart', this.onTouchStart.bind(this)));
                        this.touchEndListener.set(this.renderer.listen(target, 'touchend', this.onTouchEnd.bind(this)));
                    }
                }
            }
        }
    }

    bindGlobalListeners() {
        if (isPlatformBrowser(this.platformId)) {
            if (!this.documentClickListener()) {
                const documentTarget: any = this.el ? this.el.nativeElement.ownerDocument : 'document';

                this.documentClickListener.set(
                    this.renderer.listen(documentTarget, 'click', (event) => {
                        if (this.container()?.offsetParent && this.isOutsideClicked(event) && !event.ctrlKey && event.button !== 2) {
                            this.hide();
                        }
                    })
                );
            }
            if (!this.resizeListener()) {
                this.resizeListener.set(
                    this.renderer.listen(this.document.defaultView, 'resize', (event) => {
                        this.hide();
                    })
                );
            }
        }
    }
    /**
     * Custom item template.
     * @group Templates
     */
    readonly itemTemplate = contentChild<TemplateRef<ContextMenuItemTemplateContext>>('item', { descendants: false });

    /**
     * Custom submenu icon template.
     * @group Templates
     */
    readonly submenuIconTemplate = contentChild<TemplateRef<ContextMenuSubmenuIconTemplateContext>>('submenuicon', { descendants: false });

    readonly templates = contentChildren(PrimeTemplate);

    readonly _submenuIconTemplate = computed<TemplateRef<ContextMenuSubmenuIconTemplateContext> | undefined>(
        () =>
            this.templates()
                .filter((item) => item.getType() === 'submenuicon')
                .at(-1)?.template
    );

    readonly _itemTemplate = computed<TemplateRef<ContextMenuItemTemplateContext> | undefined>(
        () =>
            this.templates()
                .filter((item) => item.getType() !== 'submenuicon')
                .at(-1)?.template
    );

    getPTOptions(key: string, item: any, index: number, id: string) {
        return this.ptm(key, {
            context: {
                item: item,
                index: index,
                focused: this.isItemFocused({ index, item }),
                disabled: this.isItemDisabled(item)
            }
        });
    }

    isItemFocused(itemInfo: any): boolean {
        return this.focusedItemInfo().index === itemInfo.index;
    }

    createProcessedItems(items: any, level: number = 0, parent: any = {}, parentKey: any = '') {
        const processedItems: any[] = [];

        items &&
            items.forEach((item, index) => {
                const key = (parentKey !== '' ? parentKey + '_' : '') + index;
                const newItem = {
                    item,
                    index,
                    level,
                    key,
                    parent,
                    parentKey
                };

                newItem['items'] = this.createProcessedItems(item.items, level + 1, newItem, key);
                processedItems.push(newItem);
            });

        return processedItems;
    }

    bindMatchMediaListener() {
        if (isPlatformBrowser(this.platformId)) {
            if (!this.matchMediaListener()) {
                const query = window.matchMedia(`(max-width: ${this.breakpoint()})`);

                this.query.set(query);
                this.queryMatches.set(query.matches);

                const matchMediaListener = () => {
                    this.queryMatches.set(query.matches);
                };
                this.matchMediaListener.set(matchMediaListener);

                query.addEventListener('change', matchMediaListener);
            }
        }
    }

    unbindMatchMediaListener() {
        const matchMediaListener = this.matchMediaListener();
        if (matchMediaListener) {
            this.query()?.removeEventListener('change', matchMediaListener);
            this.matchMediaListener.set(null);
        }
    }

    getItemProp(item: any, name: string) {
        return item ? resolve(item[name]) : undefined;
    }

    getProccessedItemLabel(processedItem: any) {
        return processedItem ? this.getItemLabel(processedItem.item) : undefined;
    }

    getItemLabel(item: any) {
        return this.getItemProp(item, 'label');
    }

    isProcessedItemGroup(processedItem: any): boolean {
        return processedItem && isNotEmpty(processedItem.items);
    }

    isSelected(processedItem: any): boolean {
        return this.activeItemPath().some((p) => p.key === processedItem.key);
    }

    isValidSelectedItem(processedItem: any): boolean {
        return this.isValidItem(processedItem) && this.isSelected(processedItem);
    }

    isValidItem(processedItem: any): boolean {
        return !!processedItem && !this.isItemDisabled(processedItem.item) && !this.isItemSeparator(processedItem.item);
    }

    isItemDisabled(item: any): boolean {
        return this.getItemProp(item, 'disabled');
    }

    isItemSeparator(item: any): boolean {
        return this.getItemProp(item, 'separator');
    }

    isItemMatched(processedItem: any): boolean {
        return this.isValidItem(processedItem) && this.textMatcher().startsWith(this.getProccessedItemLabel(processedItem), this.searchValue());
    }

    isProccessedItemGroup(processedItem: any): boolean {
        return processedItem && isNotEmpty(processedItem.items);
    }

    onItemClick(event: any) {
        const { processedItem } = event;
        const grouped = this.isProcessedItemGroup(processedItem);
        const selected = this.isSelected(processedItem);

        if (selected) {
            const { index, key, level, parentKey, item } = processedItem;

            this.activeItemPath.set(this.activeItemPath().filter((p) => key !== p.key && key.startsWith(p.key)));
            this.focusedItemInfo.set({ index, level, parentKey, item });

            focus(this.rootmenu()?.sublistViewChild()?.nativeElement);
        } else {
            grouped ? this.onItemChange(event) : this.hide();
        }
    }

    onItemMouseEnter(event: any) {
        this.onItemChange(event, 'hover');
    }

    onKeyDown(event: KeyboardEvent) {
        const metaKey = event.metaKey || event.ctrlKey;

        switch (logicalArrowKey(event.code, event.target as Element)) {
            case 'ArrowDown':
                this.onArrowDownKey(event);
                break;

            case 'ArrowUp':
                this.onArrowUpKey(event);
                break;

            case 'ArrowLeft':
                this.onArrowLeftKey(event);
                break;

            case 'ArrowRight':
                this.onArrowRightKey(event);
                break;

            case 'Home':
                this.onHomeKey(event);
                break;

            case 'End':
                this.onEndKey(event);
                break;

            case 'Space':
                this.onSpaceKey(event);
                break;

            case 'Enter':
                this.onEnterKey(event);
                break;

            case 'Escape':
                this.onEscapeKey(event);
                break;

            case 'Tab':
                this.onTabKey(event);
                break;

            case 'PageDown':
            case 'PageUp':
            case 'Backspace':
            case 'ShiftLeft':
            case 'ShiftRight':
                //NOOP
                break;

            default:
                if (!metaKey && isPrintableCharacter(event.key)) {
                    this.searchItems(event, event.key);
                }

                break;
        }
    }

    onArrowDownKey(event: KeyboardEvent) {
        const itemIndex = this.focusedItemInfo().index !== -1 ? this.findNextItemIndex(this.focusedItemInfo().index) : this.findFirstFocusedItemIndex();

        this.changeFocusedItemIndex(event, itemIndex);
        event.preventDefault();
    }

    onArrowRightKey(event: KeyboardEvent) {
        const processedItem = this.visibleItems()[this.focusedItemInfo().index];
        const grouped = this.isProccessedItemGroup(processedItem);

        if (grouped) {
            this.onItemChange({ originalEvent: event, processedItem });
            this.focusedItemInfo.set({ index: -1, parentKey: processedItem.key, item: processedItem.item });
            this.searchValue.set('');
            this.onArrowDownKey(event);
        }

        event.preventDefault();
    }

    onArrowUpKey(event: KeyboardEvent) {
        if (event.altKey) {
            if (this.focusedItemInfo().index !== -1) {
                const processedItem = this.visibleItems()[this.focusedItemInfo().index];
                const grouped = this.isProccessedItemGroup(processedItem);

                !grouped && this.onItemChange({ originalEvent: event, processedItem });
            }

            this.hide();
            event.preventDefault();
        } else {
            const itemIndex = this.focusedItemInfo().index !== -1 ? this.findPrevItemIndex(this.focusedItemInfo().index) : this.findLastFocusedItemIndex();

            this.changeFocusedItemIndex(event, itemIndex);
            event.preventDefault();
        }
    }

    onArrowLeftKey(event: KeyboardEvent) {
        const processedItem = this.visibleItems()[this.focusedItemInfo().index];
        const parentItem = this.activeItemPath().find((p) => p.key === processedItem.parentKey);
        const root = isEmpty(processedItem.parent);

        if (!root) {
            this.focusedItemInfo.set({ index: -1, parentKey: parentItem ? parentItem.parentKey : '', item: processedItem.item });
            this.searchValue.set('');
            this.onArrowDownKey(event);
        }

        const activeItemPath = this.activeItemPath().filter((p) => p.parentKey !== this.focusedItemInfo().parentKey);
        this.activeItemPath.set(activeItemPath);

        event.preventDefault();
    }

    onHomeKey(event: KeyboardEvent) {
        this.changeFocusedItemIndex(event, this.findFirstItemIndex());
        event.preventDefault();
    }

    onEndKey(event: KeyboardEvent) {
        this.changeFocusedItemIndex(event, this.findLastItemIndex());
        event.preventDefault();
    }

    onSpaceKey(event: KeyboardEvent) {
        this.onEnterKey(event);
    }

    onEscapeKey(event: KeyboardEvent) {
        this.hide();
        const processedItem = this.findVisibleItem(this.findFirstFocusedItemIndex());
        const focusedItemInfo = this.focusedItemInfo();
        // no item is focusable when they are all disabled
        this.focusedItemInfo.set({ ...focusedItemInfo, index: this.findFirstFocusedItemIndex(), item: processedItem?.item });

        event.preventDefault();
    }

    onTabKey(event: KeyboardEvent) {
        if (this.focusedItemInfo().index !== -1) {
            const processedItem = this.visibleItems()[this.focusedItemInfo().index];
            const grouped = this.isProccessedItemGroup(processedItem);

            !grouped && this.onItemChange({ originalEvent: event, processedItem });
        }

        this.hide();
    }

    onEnterKey(event: KeyboardEvent) {
        if (this.focusedItemInfo().index !== -1) {
            const element = <any>findSingle(this.rootmenu()?.el?.nativeElement, `li[id="${`${this.focusedItemId()}`}"]`);
            const anchorElement = element && (<any>findSingle(element, '[data-pc-section="itemlink"]') || findSingle(element, 'a,button'));

            anchorElement ? anchorElement.click() : element && element.click();

            const processedItem = this.visibleItems()[this.focusedItemInfo().index];
            const grouped = this.isProccessedItemGroup(processedItem);

            if (!grouped) {
                const focusedItemInfo = this.focusedItemInfo();
                this.focusedItemInfo.set({ ...focusedItemInfo, index: this.findFirstFocusedItemIndex() });
            }
        }

        event.preventDefault();
    }

    onItemChange(event: any, type?: string | undefined) {
        const { processedItem, isFocus } = event;
        if (isEmpty(processedItem)) return;

        const { index, key, level, parentKey, items } = processedItem;
        const grouped = isNotEmpty(items);
        const activeItemPath = this.activeItemPath().filter((p) => p.parentKey !== parentKey && p.parentKey !== key);

        if (grouped) {
            activeItemPath.push(processedItem);
            this.submenuVisible.set(true);
        }
        this.focusedItemInfo.set({ index, level, parentKey, item: processedItem.item });
        isFocus && focus(this.rootmenu()?.sublistViewChild()?.nativeElement);

        if (type === 'hover' && this.queryMatches()) {
            return;
        }

        this.activeItemPath.set(activeItemPath);
    }

    onMenuFocus(event: any) {
        this.focused.set(true);
        const focusedItemInfo = this.focusedItemInfo().index !== -1 ? this.focusedItemInfo() : { index: -1, level: 0, parentKey: '', item: null };

        this.focusedItemInfo.set(focusedItemInfo);
    }

    onMenuBlur(event: any) {
        this.focused.set(false);
        this.focusedItemInfo.set({ index: -1, level: 0, parentKey: '', item: null });
        this.searchValue.set('');
    }

    onBeforeEnter(event: MotionEvent) {
        this.container.set(event.element as HTMLElement);
        this.appendOverlay();
        this.moveOnTop();
        this.position();
        this.$attrSelector && this.container()?.setAttribute(this.$attrSelector, '');
    }

    onAfterEnter() {
        this.bindGlobalListeners();
        focus(this.rootmenu()?.sublistViewChild()?.nativeElement);
    }

    onAfterLeave() {
        this.restoreOverlayAppend();
        this.onOverlayHide();
        this.handleSubmenuAfterLeave()?.();
        this.render.set(false);
    }

    appendOverlay() {
        if (this.$appendTo() && this.$appendTo() !== 'self') {
            if (this.$appendTo() === 'body') {
                appendChild(this.document.body, this.container()!);
            } else {
                appendChild(this.$appendTo(), this.container()!);
            }
        }
    }

    restoreOverlayAppend() {
        const container = this.container();
        if (container && this.$appendTo() !== 'self') {
            this.el.nativeElement.appendChild(container);
        }
    }

    moveOnTop() {
        const container = this.container();
        if (this.autoZIndex() && container) {
            ZIndexUtils.set('menu', container, this.baseZIndex() + this.config.zIndex.menu);
        }
    }

    onOverlayHide() {
        this.unbindGlobalListeners();

        const container = this.container();
        if (container && this.autoZIndex()) {
            ZIndexUtils.clear(container);
        }

        this.container.set(null);
    }

    onTouchStart(event: MouseEvent) {
        this.pressTimer.set(
            setTimeout(() => {
                this.show(event);
            }, this.pressDelay())
        );
    }

    onTouchEnd() {
        clearTimeout(this.pressTimer());
    }

    hide() {
        visibleContextMenus.delete(this);
        this.visible.set(false);
        this.onHide.emit();

        this.hideCallback()?.();
        this.activeItemPath.set([]);
        this.focusedItemInfo.set({ index: -1, level: 0, parentKey: '', item: null });
    }

    toggle(event?: any) {
        this.visible() ? this.hide() : this.show(event);
    }

    show(event: any) {
        this.activeItemPath.set([]);
        this.focusedItemInfo.set({ index: -1, level: 0, parentKey: '', item: null });
        focus(this.rootmenu()?.sublistViewChild()?.nativeElement);

        // a long press passes a TouchEvent, which carries its coordinates on the touch points
        const point = event?.touches?.[0] ?? event?.changedTouches?.[0] ?? event;
        this.pageX.set(point?.pageX);
        this.pageY.set(point?.pageY);

        visibleContextMenus.forEach((contextMenu) => contextMenu !== this && contextMenu.hide());
        visibleContextMenus.add(this);

        this.onShow.emit();
        this.visible() ? this.position() : this.visible.set(true);

        this.render.set(true);

        event.stopPropagation();
        event.preventDefault();
    }

    position() {
        const container = this.container();
        if (!this.document.scrollingElement || !container) return;

        let left = this.pageX()! + 1;
        let top = this.pageY()! + 1;
        let width = container.offsetParent ? container.offsetWidth : getHiddenElementOuterWidth(container);
        let height = container.offsetParent ? container.offsetHeight : getHiddenElementOuterHeight(container);
        let viewport = getViewport();

        //flip
        if (left + width - this.document.scrollingElement.scrollLeft > viewport.width) {
            left -= width;
        }

        //flip
        if (top + height - this.document.scrollingElement.scrollTop > viewport.height) {
            top -= height;
        }

        //fit
        if (left < this.document.scrollingElement.scrollLeft) {
            left = this.document.scrollingElement.scrollLeft;
        }

        //fit
        if (top < this.document.scrollingElement.scrollTop) {
            top = this.document.scrollingElement.scrollTop;
        }

        // left/top are page coordinates; an absolute container is placed relative to its offset parent, which is not
        // the page when the menu stays inside a positioned or transformed element (appendTo self, e.g. in a drawer)
        const offsetParent = container.offsetParent as HTMLElement | null;
        if (offsetParent && offsetParent !== this.document.body && offsetParent !== this.document.documentElement) {
            const parentRect = offsetParent.getBoundingClientRect();
            left -= parentRect.left + this.document.scrollingElement.scrollLeft + offsetParent.clientLeft - offsetParent.scrollLeft;
            top -= parentRect.top + this.document.scrollingElement.scrollTop + offsetParent.clientTop - offsetParent.scrollTop;
        }

        container.style.left = left + 'px';
        container.style.top = top + 'px';
    }

    searchItems(event: any, char: string) {
        this.searchValue.set((this.searchValue() || '') + char);

        let itemIndex = -1;
        let matched = false;

        if (this.focusedItemInfo().index !== -1) {
            itemIndex = this.visibleItems()
                .slice(this.focusedItemInfo().index)
                .findIndex((processedItem) => this.isItemMatched(processedItem));
            itemIndex =
                itemIndex === -1
                    ? this.visibleItems()
                          .slice(0, this.focusedItemInfo().index)
                          .findIndex((processedItem) => this.isItemMatched(processedItem))
                    : itemIndex + this.focusedItemInfo().index;
        } else {
            itemIndex = this.visibleItems().findIndex((processedItem) => this.isItemMatched(processedItem));
        }

        if (itemIndex !== -1) {
            matched = true;
        }

        if (itemIndex === -1 && this.focusedItemInfo().index === -1) {
            itemIndex = this.findFirstFocusedItemIndex();
        }

        if (itemIndex !== -1) {
            this.changeFocusedItemIndex(event, itemIndex);
        }

        if (this.searchTimeout()) {
            clearTimeout(this.searchTimeout());
        }

        this.searchTimeout.set(
            setTimeout(() => {
                this.searchValue.set('');
                this.searchTimeout.set(null);
            }, 500)
        );

        return matched;
    }

    findVisibleItem(index) {
        return isNotEmpty(this.visibleItems()) ? this.visibleItems()[index] : null;
    }

    findLastFocusedItemIndex() {
        const selectedIndex = this.findSelectedItemIndex();
        return selectedIndex < 0 ? this.findLastItemIndex() : selectedIndex;
    }

    findLastItemIndex() {
        return findLastIndex(this.visibleItems(), (processedItem) => this.isValidItem(processedItem));
    }

    findPrevItemIndex(index: number) {
        const matchedItemIndex = index > 0 ? findLastIndex(this.visibleItems().slice(0, index), (processedItem) => this.isValidItem(processedItem)) : -1;

        return matchedItemIndex > -1 ? matchedItemIndex : index;
    }

    findNextItemIndex(index: number) {
        const matchedItemIndex =
            index < this.visibleItems().length - 1
                ? this.visibleItems()
                      .slice(index + 1)
                      .findIndex((processedItem) => this.isValidItem(processedItem))
                : -1;

        return matchedItemIndex > -1 ? matchedItemIndex + index + 1 : index;
    }

    findFirstFocusedItemIndex() {
        const selectedIndex = this.findSelectedItemIndex();

        return selectedIndex < 0 ? this.findFirstItemIndex() : selectedIndex;
    }

    findFirstItemIndex() {
        return this.visibleItems().findIndex((processedItem) => this.isValidItem(processedItem));
    }

    findSelectedItemIndex() {
        return this.visibleItems().findIndex((processedItem) => this.isValidSelectedItem(processedItem));
    }

    changeFocusedItemIndex(event: any, index: number) {
        const processedItem = this.findVisibleItem(index);
        const focusedItemInfo = this.focusedItemInfo();
        if (focusedItemInfo.index !== index) {
            this.focusedItemInfo.set({ ...focusedItemInfo, index, item: processedItem.item });
            this.scrollInView();
        }
    }

    scrollInView(index: number = -1) {
        const id = index !== -1 ? `${this._id()}_${index}` : this.focusedItemId();
        const element = findSingle(this.rootmenu()?.el?.nativeElement, `li[id="${id}"]`);

        if (element) {
            element.scrollIntoView && element.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        }
    }

    bindResizeListener() {
        if (isPlatformBrowser(this.platformId)) {
            if (!this.resizeListener()) {
                this.resizeListener.set(
                    this.renderer.listen(this.document.defaultView, 'resize', (event) => {
                        this.hide();
                    })
                );
            }
        }
    }

    isOutsideClicked(event: Event) {
        const container = this.container();
        return !(container?.isSameNode(event.target as Node) || container?.contains(event.target as Node));
    }

    unbindResizeListener() {
        const resizeListener = this.resizeListener();
        if (resizeListener) {
            resizeListener();
            this.resizeListener.set(null);
        }
    }

    unbindGlobalListeners() {
        const documentClickListener = this.documentClickListener();
        if (documentClickListener) {
            documentClickListener();
            this.documentClickListener.set(null);
        }

        const resizeListener = this.resizeListener();
        if (resizeListener) {
            resizeListener();
            this.resizeListener.set(null);
        }

        const touchEndListener = this.touchEndListener();
        if (touchEndListener) {
            touchEndListener();
            this.touchEndListener.set(null);
        }
    }

    unbindTriggerEventListener() {
        const triggerEventListener = this.triggerEventListener();
        if (triggerEventListener) {
            triggerEventListener();
            this.triggerEventListener.set(null);
        }
    }

    onDestroy() {
        visibleContextMenus.delete(this);
        this.unbindGlobalListeners();
        this.unbindTriggerEventListener();
        this.unbindMatchMediaListener();
        this.restoreOverlayAppend();
        this.onOverlayHide();
    }
}

@NgModule({
    imports: [ContextMenu, SharedModule],
    exports: [ContextMenu, SharedModule]
})
export class ContextMenuModule {}
