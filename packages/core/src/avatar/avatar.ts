import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, NgModule, ViewEncapsulation, output } from '@angular/core';
import { SharedModule } from '@exhaustive-ui/core/api';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { Bind } from '@exhaustive-ui/core/bind';
import { iconData, SvgIcon } from '@exhaustive-ui/core/icon';
import { AvatarPassThrough } from '@exhaustive-ui/core/types/avatar';
import type { IconValue } from '@exhaustive-ui/core/types/icon';
import { AvatarStyle } from './style/avatarstyle';

/**
 * Avatar represents people using icons, labels and images.
 * @group Components
 */
@Component({
    selector: 'p-avatar',
    imports: [CommonModule, SharedModule, Bind, SvgIcon],
    template: `
        <ng-content></ng-content>
        @if (label()) {
            <span [pBind]="ptm('label')" [class]="cx('label')" [attr.data-p]="dataP()">{{ label() }}</span>
        } @else {
            @if (icon()) {
                @if (iconData(icon()); as data) {
                    <svg pIcon [icon]="data" [pBind]="ptm('icon')" [ngClass]="cx('icon')" [attr.data-p]="dataP()"></svg>
                } @else {
                    <span [pBind]="ptm('icon')" [class]="icon()" [ngClass]="cx('icon')" [attr.data-p]="dataP()"></span>
                }
            } @else {
                @if (image()) {
                    <img [pBind]="ptm('image')" [src]="image()" (error)="imageError($event)" [attr.alt]="ariaLabel() ?? ''" [attr.data-p]="dataP()" />
                }
            }
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': "cx('root')",
        '[attr.aria-label]': 'ariaLabel()',
        '[attr.aria-labelledby]': 'ariaLabelledBy()',
        '[attr.data-p]': 'dataP()'
    },
    providers: [AvatarStyle, { provide: PARENT_INSTANCE, useExisting: Avatar }],
    hostDirectives: [Bind]
})
export class Avatar extends BaseComponent<AvatarPassThrough> {
    componentName = 'Avatar';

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
     * Size of the element.
     * @group Props
     */
    readonly size = input<'normal' | 'large' | 'xlarge' | undefined>('normal');
    /**
     * Shape of the element.
     * @group Props
     */
    readonly shape = input<'square' | 'circle' | undefined>('square');
    /**
     * Establishes a string value that labels the component.
     * @group Props
     */
    readonly ariaLabel = input<string | undefined>();
    /**
     * Establishes relationships between the component and label(s) where its value should be one or more element IDs.
     * @group Props
     */
    readonly ariaLabelledBy = input<string | undefined>();
    /**
     * This event is triggered if an error occurs while loading an image file.
     * @param {Event} event - Browser event.
     * @group Emits
     */
    readonly onImageError = output<Event>();

    _componentStyle = inject(AvatarStyle);

    imageError(event: Event) {
        this.onImageError.emit(event);
    }

    readonly dataP = computed(() => {
        return this.cn({
            [this.shape() as string]: this.shape(),
            [this.size() as string]: this.size()
        });
    });
}

@NgModule({
    imports: [Avatar, SharedModule],
    exports: [Avatar, SharedModule]
})
export class AvatarModule {}
