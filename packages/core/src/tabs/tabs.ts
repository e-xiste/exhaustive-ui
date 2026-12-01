import { booleanAttribute, ChangeDetectionStrategy, Component, inject, InjectionToken, input, model, numberAttribute, signal, ViewEncapsulation } from '@angular/core';
import { equals, uuid } from '@exhaustive-ui/utils';
import { BaseComponent, PARENT_INSTANCE } from '@exhaustive-ui/core/basecomponent';
import { Bind, BindModule } from '@exhaustive-ui/core/bind';
import { TabsPassThrough } from '@exhaustive-ui/core/types/tabs';
import { TabsStyle } from './style/tabsstyle';

const TABS_INSTANCE = new InjectionToken<Tabs>('TABS_INSTANCE');

/**
 * Tabs facilitates seamless switching between different views.
 * @group Components
 */
@Component({
    selector: 'p-tabs',
    standalone: true,
    imports: [BindModule],
    template: ` <ng-content></ng-content>`,
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    providers: [TabsStyle, { provide: TABS_INSTANCE, useExisting: Tabs }, { provide: PARENT_INSTANCE, useExisting: Tabs }],
    host: {
        '[class]': 'cx("root")',
        '[attr.id]': 'id()'
    },
    hostDirectives: [Bind]
})
export class Tabs extends BaseComponent<TabsPassThrough> {
    componentName = 'Tabs';

    $pcTabs: Tabs | undefined = inject(TABS_INSTANCE, { optional: true, skipSelf: true }) ?? undefined;

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }

    /**
     * Value of the active tab.
     * @defaultValue undefined
     * @group Props
     */
    value = model<string | number | undefined>(undefined);
    /**
     * When specified, enables horizontal and/or vertical scrolling.
     * @type boolean
     * @defaultValue false
     * @group Props
     */
    scrollable = input(false, { transform: booleanAttribute });
    /**
     * When enabled, tabs are not rendered until activation.
     * @type boolean
     * @defaultValue false
     * @group Props
     */
    lazy = input(false, { transform: booleanAttribute });
    /**
     * When enabled, the focused tab is activated.
     * @type boolean
     * @defaultValue false
     * @group Props
     */
    selectOnFocus = input(false, { transform: booleanAttribute });
    /**
     * Whether to display navigation buttons in container when scrollable is enabled.
     * @type boolean
     * @defaultValue true
     * @group Props
     */
    showNavigators = input(true, { transform: booleanAttribute });
    /**
     * Tabindex of the tab buttons.
     * @type number
     * @defaultValue 0
     * @group Props
     */
    tabindex = input(0, { transform: numberAttribute });

    id = signal<string>(uuid('pn_id_'));

    _componentStyle = inject(TabsStyle);

    /**
     * Values of the p-tabpanel elements of the tabs, so that a tab references only a panel that exists.
     */
    readonly panelValues = signal<ReadonlyArray<() => unknown>>([]);

    /**
     * Registers the value of a p-tabpanel and returns the function that unregisters it.
     */
    registerPanel(value: () => unknown): () => void {
        this.panelValues.update((values) => [...values, value]);
        return () => this.panelValues.update((values) => values.filter((v) => v !== value));
    }

    /**
     * Whether a p-tabpanel has the given value.
     */
    hasPanel(value: unknown): boolean {
        return this.panelValues().some((panelValue) => equals(panelValue(), value));
    }

    updateValue(newValue) {
        this.value.update(() => newValue);
    }
}
