import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { InputText } from '@exhaustive-ui/core/inputtext';
import { SelectButton } from '@exhaustive-ui/core/selectbutton';
import type { IconData, IconWeight } from '@exhaustive-ui/core/types/icon';
import { ICON_NAMES } from '@exhaustive-ui/icons/names';
import * as round from '@exhaustive-ui/icons/round';
import * as sharp from '@exhaustive-ui/icons/sharp';

type Variant = IconWeight | 'solid';

const SETS = { round: round as unknown as Record<string, IconData>, sharp: sharp as unknown as Record<string, IconData> };

const camel = (name: string) => name.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());

/**
 * Every icon of @exhaustive-ui/icons, searchable. Loaded by a @defer block of the gallery section, so the icon data
 * stays out of the page until the gallery scrolls into view.
 */
@Component({
    selector: 'icon-gallery',
    standalone: true,
    imports: [FormsModule, SvgIcon, InputText, SelectButton],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <div class="flex flex-col gap-4">
            <div class="flex flex-wrap items-center gap-4">
                <input pInputText type="search" class="grow" placeholder="Search an icon" aria-label="Search an icon" [ngModel]="query()" (ngModelChange)="query.set($event)" />
                <p-select-button [options]="styles" [ngModel]="style()" (ngModelChange)="style.set($event)" [allowEmpty]="false" ariaLabelledBy="icon-gallery-style" />
                <p-select-button [options]="variants" [ngModel]="variant()" (ngModelChange)="variant.set($event)" [allowEmpty]="false" ariaLabelledBy="icon-gallery-variant" />
                <span id="icon-gallery-style" class="sr-only">Style</span>
                <span id="icon-gallery-variant" class="sr-only">Variant</span>
            </div>
            <p class="text-sm text-muted-color" aria-live="polite">{{ icons().length }} of {{ total }} icons</p>
            <ul class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2 list-none p-0 m-0">
                @for (item of icons(); track item.name) {
                    <li class="flex flex-col items-center gap-2 p-3 rounded-border border border-surface text-center" [title]="item.constant">
                        <svg pIcon class="text-3xl" [icon]="item.icon" [weight]="item.weight"></svg>
                        <span class="text-xs break-all">{{ item.name }}</span>
                    </li>
                }
            </ul>
        </div>
    `
})
export class IconGallery {
    readonly total = ICON_NAMES.length;

    readonly styles = [
        { label: 'Round', value: 'round' },
        { label: 'Sharp', value: 'sharp' }
    ];

    readonly variants = [
        { label: 'Light', value: 'light' },
        { label: 'Regular', value: 'regular' },
        { label: 'Bold', value: 'bold' },
        { label: 'Solid', value: 'solid' }
    ];

    readonly query = signal('');

    readonly style = signal<'round' | 'sharp'>('round');

    readonly variant = signal<Variant>('regular');

    readonly icons = computed(() => {
        const set = SETS[this.style()];
        const variant = this.variant();
        const query = this.query().trim().toLowerCase().replace(/\s+/g, '-');
        return ICON_NAMES.filter((name) => name.includes(query)).map((name) => {
            const id = camel(name);
            const solid = variant === 'solid' ? set[`${id}Solid`] : undefined;
            return {
                name,
                constant: solid ? `${id}Solid` : id,
                icon: solid ?? set[id],
                // a linear icon has no solid drawing: its solid look is the bold stroke
                weight: (variant === 'solid' ? 'bold' : variant) as IconWeight
            };
        });
    });
}
