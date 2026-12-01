import { ChangeDetectionStrategy, Component, inject, input, NgModule, ViewEncapsulation } from '@angular/core';
import { SharedModule } from '@exhaustive-ui/core/api';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { iconClass, iconData, SvgIcon } from '@exhaustive-ui/core/icon';
import type { IconValue } from '@exhaustive-ui/core/types/icon';
import { InputIconPassThrough } from '@exhaustive-ui/core/types/inputicon';
import { InputIconStyle } from './style/inputiconstyle';

/**
 * InputIcon displays an icon.
 * @group Components
 */
@Component({
    selector: 'p-input-icon, p-inputicon, p-inputIcon',
    imports: [SharedModule, BindModule, SvgIcon],
    template: `@if (iconData(icon()); as data) {
            <svg pIcon [icon]="data"></svg>
        }
        <ng-content></ng-content>`,
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [InputIconStyle, { provide: PARENT_INSTANCE, useExisting: InputIcon }],
    hostDirectives: [Bind],
    host: {
        '[class]': "cn(cx('root'), iconClass(icon()))"
    }
})
export class InputIcon extends BaseComponent<InputIconPassThrough> {
    componentName = 'InputIcon';

    readonly hostName = input<any>('');

    /**
     * Icon to display: a CSS class such as `pi pi-search`, added to the classes of the element like the class attribute, or an icon of `@exhaustive-ui/icons` such as `search`, drawn inline as an svg before the projected content.
     * @group Props
     */
    readonly icon = input<IconValue | undefined>();

    protected readonly iconData = iconData;

    protected readonly iconClass = iconClass;

    _componentStyle = inject(InputIconStyle);

    bindDirectiveInstance = inject(Bind, { self: true });

    constructor() {
        super();
        this.bindHostAttrs(this.bindDirectiveInstance, () => this.ptms(['host', 'root']));
    }
}

@NgModule({
    imports: [InputIcon, SharedModule],
    exports: [InputIcon, SharedModule]
})
export class InputIconModule {}
