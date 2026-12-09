import { CommonModule } from '@angular/common';
import { booleanAttribute, ChangeDetectionStrategy, Component, computed, inject, input, NgModule, signal, TemplateRef, ViewEncapsulation, contentChild, contentChildren, output } from '@angular/core';
import { PrimeTemplate, SharedModule } from '@exhaustive-ui/core/api';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { injectTranslation } from '@exhaustive-ui/core/config';
import { Bind } from '@exhaustive-ui/core/bind';
import { iconData, SvgIcon } from '@exhaustive-ui/core/icon';
import { TimesCircleIcon } from '@exhaustive-ui/core/icons';
import { ChipProps, ChipPassThrough } from '@exhaustive-ui/core/types/chip';
import type { IconValue } from '@exhaustive-ui/core/types/icon';
import { ChipStyle } from './style/chipstyle';

/**
 * Chip represents people using icons, labels and images.
 * @group Components
 */
@Component({
    selector: 'p-chip',
    imports: [CommonModule, TimesCircleIcon, SvgIcon, SharedModule, Bind],
    template: `
        <ng-content></ng-content>
        @if (_image()) {
            <img [pBind]="ptm('image')" [class]="cx('image')" [src]="_image()" (error)="imageError($event)" [alt]="_alt()" />
        } @else {
            @if (_icon()) {
                @if (iconData(_icon()); as data) {
                    <svg pIcon [icon]="data" [pBind]="ptm('icon')" [ngClass]="cx('icon')"></svg>
                } @else {
                    <span [pBind]="ptm('icon')" [class]="_icon()" [ngClass]="cx('icon')"></span>
                }
            }
        }
        @if (_label()) {
            <div [pBind]="ptm('label')" [class]="cx('label')">{{ _label() }}</div>
        }
        @if (_removable()) {
            @if (!removeIconTemplate() && !_removeIconTemplate()) {
                @if (_removeIcon()) {
                    @if (iconData(_removeIcon()); as data) {
                        <!-- The remove icon can be a focusable button: the svg, hidden from assistive technologies, goes in the span that carries the button semantics, as with the remove icon template. -->
                        <span
                            [pBind]="ptm('removeIcon')"
                            [ngClass]="cx('removeIcon')"
                            (click)="close($event)"
                            (keydown)="onKeydown($event)"
                            [attr.tabindex]="removeIconFocusable() ? (disabled() ? -1 : 0) : undefined"
                            [attr.aria-label]="removeIconFocusable() ? removeAriaLabel : undefined"
                            [attr.aria-hidden]="removeIconFocusable() ? undefined : true"
                            [attr.role]="removeIconFocusable() ? 'button' : undefined"
                        >
                            <svg pIcon [icon]="data" style="display: block"></svg>
                        </span>
                    } @else {
                        <span
                            [pBind]="ptm('removeIcon')"
                            [class]="_removeIcon()"
                            [ngClass]="cx('removeIcon')"
                            (click)="close($event)"
                            (keydown)="onKeydown($event)"
                            [attr.tabindex]="removeIconFocusable() ? (disabled() ? -1 : 0) : undefined"
                            [attr.aria-label]="removeIconFocusable() ? removeAriaLabel : undefined"
                            [attr.aria-hidden]="removeIconFocusable() ? undefined : true"
                            [attr.role]="removeIconFocusable() ? 'button' : undefined"
                        ></span>
                    }
                }
                @if (!_removeIcon()) {
                    <svg
                        [pBind]="ptm('removeIcon')"
                        data-p-icon="times-circle"
                        [class]="cx('removeIcon')"
                        (click)="close($event)"
                        (keydown)="onKeydown($event)"
                        [attr.tabindex]="removeIconFocusable() ? (disabled() ? -1 : 0) : undefined"
                        [attr.aria-label]="removeIconFocusable() ? removeAriaLabel : undefined"
                        [attr.aria-hidden]="removeIconFocusable() ? undefined : true"
                        [attr.role]="removeIconFocusable() ? 'button' : undefined"
                    />
                }
            }
            @if (removeIconTemplate() || _removeIconTemplate()) {
                <span
                    [pBind]="ptm('removeIcon')"
                    [attr.tabindex]="removeIconFocusable() ? (disabled() ? -1 : 0) : undefined"
                    [class]="cx('removeIcon')"
                    (click)="close($event)"
                    (keydown)="onKeydown($event)"
                    [attr.aria-label]="removeIconFocusable() ? removeAriaLabel : undefined"
                    [attr.aria-hidden]="removeIconFocusable() ? undefined : true"
                    [attr.role]="removeIconFocusable() ? 'button' : undefined"
                >
                    <ng-template *ngTemplateOutlet="removeIconTemplate() || _removeIconTemplate()"></ng-template>
                </span>
            }
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    providers: [ChipStyle, { provide: PARENT_INSTANCE, useExisting: Chip }],
    host: {
        '[class]': "cn(cx('root'), chipProps()?.class)",
        '[style]': "sx('root')",
        '[attr.aria-label]': '_label()',
        '[attr.data-p]': 'dataP()'
    },
    hostDirectives: [Bind]
})
export class Chip extends BaseComponent<ChipPassThrough> {
    protected readonly $translation = injectTranslation();

    componentName = 'Chip';

    protected readonly iconData = iconData;

    bindDirectiveInstance = inject(Bind, { self: true });

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));
    }
    /**
     * Defines the text to display.
     * @group Props
     */
    readonly label = input<string | undefined>();
    /**
     * Icon to display: a CSS class such as `pi pi-user`, or an icon of `@exhaustive-ui/icons` such as `user`, drawn inline as an svg.
     * @group Props
     */
    readonly icon = input<IconValue | undefined>();
    /**
     * Defines the image to display.
     * @group Props
     */
    readonly image = input<string | undefined>();
    /**
     * Alt attribute of the image.
     * @group Props
     */
    readonly alt = input<string | undefined>();
    /**
     * When present, it specifies that the element should be disabled.
     * @group Props
     */
    readonly disabled = input<boolean | undefined, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether to display a remove icon.
     * @group Props
     */
    readonly removable = input<boolean | undefined, unknown>(false, { transform: booleanAttribute });
    /**
     * Whether the remove icon is a focusable button. Set it to false when the parent removes the chip from the keyboard, such as a chip inside a listbox option: the icon stays clickable but is hidden from the tab order and from screen readers.
     * @defaultValue true
     * @group Props
     */
    readonly removeIconFocusable = input<boolean, unknown>(true, { transform: booleanAttribute });
    /**
     * Icon of the remove element: a CSS class such as `pi pi-times`, or an icon of `@exhaustive-ui/icons` such as `x`, drawn inline as an svg.
     * @group Props
     */
    readonly removeIcon = input<IconValue | undefined>();
    /**
     * Callback to invoke when a chip is removed.
     * @param {MouseEvent} event - Mouse event.
     * @group Emits
     */
    readonly onRemove = output<MouseEvent>();
    /**
     * This event is triggered if an error occurs while loading an image file.
     * @param {Event} event - Browser event.
     * @group Emits
     */
    readonly onImageError = output<Event>();

    visible = signal<boolean>(true);

    get removeAriaLabel() {
        return this.$translation().aria?.removeLabel;
    }
    /**
     * Used to pass all properties of the chipProps to the Chip component.
     * @group Props
     */
    readonly chipProps = input<ChipProps | undefined>();

    readonly _label = computed(() => this.chipProps()?.label ?? this.label());

    readonly _icon = computed(() => this.chipProps()?.icon ?? this.icon());

    readonly _image = computed(() => this.chipProps()?.image ?? this.image());

    readonly _alt = computed(() => this.chipProps()?.alt ?? this.alt());

    readonly _removable = computed(() => this.chipProps()?.removable ?? this.removable());

    readonly _removeIcon = computed(() => this.chipProps()?.removeIcon ?? this.removeIcon());

    _componentStyle = inject(ChipStyle);

    /**
     * Custom remove icon template.
     * @group Templates
     */
    readonly removeIconTemplate = contentChild<TemplateRef<void>>('removeicon', { descendants: false });

    readonly templates = contentChildren(PrimeTemplate);

    readonly _removeIconTemplate = computed<TemplateRef<void> | undefined>(() => this.templates().at(-1)?.template);

    close(event: MouseEvent) {
        this.visible.set(false);
        this.onRemove.emit(event);
    }

    onKeydown(event) {
        if (event.key === 'Enter' || event.key === 'Backspace') {
            this.close(event);
        }
    }

    imageError(event: Event) {
        this.onImageError.emit(event);
    }

    readonly dataP = computed(() =>
        this.cn({
            removable: this._removable()
        })
    );
}

@NgModule({
    imports: [Chip, SharedModule],
    exports: [Chip, SharedModule]
})
export class ChipModule {}
