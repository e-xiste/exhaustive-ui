import { CommonModule } from '@angular/common';
import { afterNextRender, booleanAttribute, ChangeDetectionStrategy, Component, computed, forwardRef, HostListener, inject, input, NgModule, numberAttribute, signal, TemplateRef, contentChild, contentChildren, output } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { PrimeTemplate, SharedModule } from '@exhaustive-ui/core/api';
import { PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { injectTranslation } from '@exhaustive-ui/core/config';
import { BaseEditableHolder } from '@exhaustive-ui/core/baseeditableholder';
import { Bind } from '@exhaustive-ui/core/bind';
import { BindModule } from '@exhaustive-ui/core/bind';
import { iconData, SvgIcon } from '@exhaustive-ui/core/icon';
import { Ripple } from '@exhaustive-ui/core/ripple';
import { Nullable } from '@exhaustive-ui/core/ts-helpers';
import type { IconValue } from '@exhaustive-ui/core/types/icon';
import { ToggleButtonChangeEvent, ToggleButtonContentTemplateContext, ToggleButtonIconTemplateContext, ToggleButtonPassThrough } from '@exhaustive-ui/core/types/togglebutton';
import { ToggleButtonStyle } from './style/togglebuttonstyle';

export const TOGGLEBUTTON_VALUE_ACCESSOR: any = {
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => ToggleButton),
    multi: true
};
/**
 * A bound label keeps its value, an explicit undefined included (stored as null): only an unbound label falls back to the translation.
 */
function boundLabel(value: string | null | undefined): string | null {
    return value ?? null;
}

/**
 * ToggleButton is used to select a boolean value using a button.
 * @group Components
 */
@Component({
    selector: 'p-toggle-button, p-toggleButton, p-togglebutton',
    imports: [CommonModule, SharedModule, BindModule, SvgIcon],
    hostDirectives: [{ directive: Ripple }, Bind],
    host: {
        '[class]': "cx('root')",
        '[attr.aria-labelledby]': 'ariaLabelledBy()',
        '[attr.aria-label]': 'ariaLabel()',
        '[attr.aria-pressed]': 'checked() ? "true" : "false"',
        '[attr.role]': '"button"',
        '[attr.tabindex]': '$disabled() ? -1 : (tabindex() ?? 0)',
        '[attr.data-pc-name]': "'togglebutton'",
        '[attr.data-p-checked]': 'active()',
        '[attr.aria-disabled]': '$disabled() ? true : null',
        '[attr.data-p-disabled]': '$disabled()',
        '[attr.data-p]': 'dataP()',
        '(blur)': 'onBlur()'
    },
    template: `<span [class]="cx('content')" [pBind]="ptm('content')" [attr.data-p]="dataP()">
        <ng-container *ngTemplateOutlet="contentTemplate() || _contentTemplate(); context: { $implicit: checked() }"></ng-container>
        @if (!contentTemplate()) {
            @if (!iconTemplate()) {
                @if (onIcon() || offIcon()) {
                    @if (iconData(checked() ? onIcon() : offIcon()); as data) {
                        <svg pIcon [icon]="data" [class]="cn(cx('icon'), iconPos() === 'left' ? cx('iconLeft') : cx('iconRight'))" [pBind]="ptm('icon')"></svg>
                    } @else {
                        <span [class]="cn(cx('icon'), checked() ? onIcon() : offIcon(), iconPos() === 'left' ? cx('iconLeft') : cx('iconRight'))" [pBind]="ptm('icon')"></span>
                    }
                }
            } @else {
                <ng-container *ngTemplateOutlet="iconTemplate() || _iconTemplate(); context: { $implicit: checked() }"></ng-container>
            }
            @if (!isIconOnly()) {
                <span [class]="cx('label')" [pBind]="ptm('label')">{{ checked() ? (hasOnLabel() ? onLabelText() : ' ') : hasOffLabel() ? offLabelText() : ' ' }}</span>
            }
        }
    </span>`,
    providers: [TOGGLEBUTTON_VALUE_ACCESSOR, ToggleButtonStyle, { provide: PARENT_INSTANCE, useExisting: ToggleButton }],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ToggleButton extends BaseEditableHolder<ToggleButtonPassThrough> {
    componentName = 'ToggleButton';

    protected readonly iconData = iconData;

    bindDirectiveInstance = inject(Bind, { self: true });

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));
        // The host element is the focusable button itself, so `autofocus` is applied to it directly
        // (the pAutoFocus directive cannot be used here: its input has no boolean attribute transform).
        afterNextRender(() => {
            if (this.autofocus() && !this.$disabled()) {
                this.el.nativeElement.focus();
            }
        });
    }

    @HostListener('keydown', ['$event'])
    onKeyDown(event: KeyboardEvent) {
        switch (event.code) {
            case 'Enter':
                this.toggle(event);
                event.preventDefault();
                break;
            case 'Space':
                this.toggle(event);
                event.preventDefault();
                break;
        }
    }

    @HostListener('click', ['$event'])
    toggle(event: Event) {
        if (!this.$disabled() && !(this.allowEmpty() === false && this.checked())) {
            this.checked.update((checked) => !checked);
            this.writeModelValue(this.checked());
            this.onModelChange(this.checked());
            this.onModelTouched();
            this.onChange.emit({
                originalEvent: event,
                checked: this.checked()
            });
        }
    }
    /**
     * Label for the on state. Defaults to the `aria.toggleOn` translation; bind an empty string or null for no label.
     * @defaultValue 'Yes'
     * @group Props
     */
    readonly onLabel = input<string | null | undefined, string | null | undefined>(undefined, { transform: boundLabel });
    /**
     * Label for the off state. Defaults to the `aria.toggleOff` translation; bind an empty string or null for no label.
     * @defaultValue 'No'
     * @group Props
     */
    readonly offLabel = input<string | null | undefined, string | null | undefined>(undefined, { transform: boundLabel });
    /**
     * Icon for the on state: a CSS class such as `pi pi-check`, or an icon of `@exhaustive-ui/icons` such as `check`, drawn inline as an svg.
     * @group Props
     */
    readonly onIcon = input<IconValue | undefined>();
    /**
     * Icon for the off state: a CSS class such as `pi pi-times`, or an icon of `@exhaustive-ui/icons` such as `x`, drawn inline as an svg.
     * @group Props
     */
    readonly offIcon = input<IconValue | undefined>();
    /**
     * Defines a string that labels the input for accessibility.
     * @group Props
     */
    readonly ariaLabel = input<string | undefined>();
    /**
     * Establishes relationships between the component and label(s) where its value should be one or more element IDs.
     * @group Props
     */
    readonly ariaLabelledBy = input<string | undefined>();
    /**
     * Index of the element in tabbing order.
     * @group Props
     */
    readonly tabindex = input<number | undefined, unknown>(0, { transform: numberAttribute });
    /**
     * Position of the icon.
     * @group Props
     */
    readonly iconPos = input<'left' | 'right'>('left');
    /**
     * When present, it specifies that the component should automatically get focus on load.
     * @group Props
     */
    readonly autofocus = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
    /**
     * Defines the size of the component.
     * @group Props
     */
    readonly size = input<'large' | 'small' | undefined>();
    /**
     * Whether selection can not be cleared.
     * @group Props
     */
    readonly allowEmpty = input<boolean | undefined>();
    /**
     * Spans 100% width of the container when enabled.
     * @defaultValue undefined
     * @group Props
     */
    fluid = input(undefined, { transform: booleanAttribute });
    /**
     * Callback to invoke on value change.
     * @param {ToggleButtonChangeEvent} event - Custom change event.
     * @group Emits
     */
    readonly onChange = output<ToggleButtonChangeEvent>();
    /**
     * Custom icon template.
     * @param {ToggleButtonIconTemplateContext} context - icon context.
     * @see {@link ToggleButtonIconTemplateContext}
     * @group Templates
     */
    readonly iconTemplate = contentChild<Nullable<TemplateRef<ToggleButtonIconTemplateContext>>>('icon', { descendants: false });
    /**
     * Custom content template.
     * @param {ToggleButtonContentTemplateContext} context - content context.
     * @see {@link ToggleButtonContentTemplateContext}
     * @group Templates
     */
    readonly contentTemplate = contentChild<Nullable<TemplateRef<ToggleButtonContentTemplateContext>>>('content', { descendants: false });

    readonly templates = contentChildren(PrimeTemplate);

    checked = signal<boolean>(false);

    _componentStyle = inject(ToggleButtonStyle);

    onBlur() {
        this.onModelTouched();
    }

    protected readonly $translation = injectTranslation();

    /** Text of the on state: the onLabel input when it is bound, otherwise the aria.toggleOn translation. */
    readonly onLabelText = computed<string | null | undefined>(() => (this.onLabel() === undefined ? this.$translation().aria?.toggleOn : this.onLabel()));

    /** Text of the off state: the offLabel input when it is bound, otherwise the aria.toggleOff translation. */
    readonly offLabelText = computed<string | null | undefined>(() => (this.offLabel() === undefined ? this.$translation().aria?.toggleOff : this.offLabel()));

    readonly hasOnLabel = computed<boolean>(() => !!this.onLabelText()?.length);

    readonly hasOffLabel = computed<boolean>(() => !!this.offLabelText()?.length);

    readonly active = computed(() => this.checked() === true);

    // An icon without a label for the current state needs no nbsp placeholder: it would push the icon off-center.
    readonly isIconOnly = computed<boolean>(() => !!(this.onIcon() || this.offIcon() || this.iconTemplate()) && !(this.checked() ? this.hasOnLabel() : this.hasOffLabel()));

    readonly _iconTemplate = computed<TemplateRef<ToggleButtonIconTemplateContext> | undefined>(
        () =>
            this.templates()
                .filter((item) => item.getType() === 'icon')
                .at(-1)?.template
    );

    readonly _contentTemplate = computed<TemplateRef<ToggleButtonContentTemplateContext> | undefined>(
        () =>
            this.templates()
                .filter((item) => item.getType() !== 'icon')
                .at(-1)?.template
    );

    /**
     * @override
     *
     * @see {@link BaseEditableHolder.writeControlValue}
     * Writes the value to the control.
     */
    writeControlValue(value: any, setModelValue: (value: any) => void): void {
        this.checked.set(value);
        setModelValue(value);
    }

    readonly dataP = computed(() =>
        this.cn({
            checked: this.active(),
            invalid: this.$invalid(),
            [this.size() as string]: this.size()
        })
    );
}

@NgModule({
    imports: [ToggleButton, SharedModule],
    exports: [ToggleButton, SharedModule]
})
export class ToggleButtonModule {}
