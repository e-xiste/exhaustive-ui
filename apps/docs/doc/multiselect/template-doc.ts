import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MultiSelectModule } from '@exhaustive-ui/core/multiselect';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { AppCodeModule } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { map, mapMarker, plus, times } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

interface Country {
    name: string;
    code: string;
}

@Component({
    selector: 'template-doc',
    standalone: true,
    imports: [SvgIcon, FormsModule, MultiSelectModule, ButtonModule, AppCodeModule, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>Available options and the selected options support customization with <i>item</i> and <i>selecteditems</i> templates respectively. In addition, header, footer and filter sections can be templated as well.</p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-multi-select [options]="countries" [(ngModel)]="selectedCountries" placeholder="Select Countries" optionLabel="name" class="w-full md:w-80" display="chip" ariaLabel="Countries">
                <ng-template let-country #item>
                    <div class="flex items-center gap-2">
                        <img src="https://exhaustive-ui.com/demo/flag/flag_placeholder.png" [class]="'flag flag-' + country.code.toLowerCase()" style="width: 18px" />
                        <div>{{ country.name }}</div>
                    </div>
                </ng-template>
                <ng-template #dropdownicon>
                    <svg pIcon [icon]="map"></svg>
                </ng-template>
                <ng-template #filtericon>
                    <svg pIcon [icon]="mapMarker"></svg>
                </ng-template>
                <ng-template #header>
                    <div class="font-medium px-3 py-2">Available Countries</div>
                </ng-template>
                <ng-template #footer>
                    <div class="p-3 flex justify-between">
                        <p-button label="Add New" severity="secondary" text size="small" [icon]="plus" />
                        <p-button label="Remove All" severity="danger" text size="small" [icon]="times" />
                    </div>
                </ng-template>
            </p-multi-select>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDoc implements OnInit {
    map = map;
    mapMarker = mapMarker;
    plus = plus;
    times = times;

    countries!: Country[];

    selectedCountries!: Country[];

    ngOnInit() {
        this.countries = [
            { name: 'Australia', code: 'AU' },
            { name: 'Brazil', code: 'BR' },
            { name: 'China', code: 'CN' },
            { name: 'Egypt', code: 'EG' },
            { name: 'France', code: 'FR' },
            { name: 'Germany', code: 'DE' },
            { name: 'India', code: 'IN' },
            { name: 'Japan', code: 'JP' },
            { name: 'Spain', code: 'ES' },
            { name: 'United States', code: 'US' }
        ];
    }
}
