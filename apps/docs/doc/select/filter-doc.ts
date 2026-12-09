import { RouterModule } from '@angular/router';
import { Component, OnInit } from '@angular/core';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { AppCode } from '@/components/doc/app.code';
import { FormsModule } from '@angular/forms';
import { SelectModule } from '@exhaustive-ui/core/select';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'filter-doc',
    standalone: true,
    imports: [CommonModule, RouterModule, AppDocSectionText, AppCode, FormsModule, SelectModule],
    template: `
        <app-docsectiontext>
            <p>Select provides built-in filtering that is enabled by adding the <i>filter</i> property.</p>
            <p>
                Filtering and typeahead ignore case with the rules of the <i>filterLocale</i>, then of the <i>locale</i> of <i>provideExhaustive</i>, then of the <i>LOCALE_ID</i>. Accents count unless
                <i>provideExhaustive({{ '{' }} filterIgnoreAccents: true {{ '}' }})</i> is set, with which typing <i>e</i> finds <i>é</i>. See the <a routerLink="/configuration" fragment="filter-locale">configuration</a>.
            </p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-select [options]="countries" [(ngModel)]="selectedCountry" optionLabel="name" [filter]="true" filterBy="name" [showClear]="true" placeholder="Select a Country" class="w-full md:w-56">
                <ng-template #selectedItem let-selectedOption>
                    <div class="flex items-center gap-2">
                        <img src="https://exhaustive-ui.com/demo/flag/flag_placeholder.png" [class]="'flag flag-' + selectedCountry.code.toLowerCase()" style="width: 18px" />
                        <div>{{ selectedOption.name }}</div>
                    </div>
                </ng-template>
                <ng-template let-country #item>
                    <div class="flex items-center gap-2">
                        <img src="https://exhaustive-ui.com/demo/flag/flag_placeholder.png" [class]="'flag flag-' + country.code.toLowerCase()" style="width: 18px" />
                        <div>{{ country.name }}</div>
                    </div>
                </ng-template>
            </p-select>
        </div>
        <app-code></app-code>
    `
})
export class FilterDoc implements OnInit {
    countries: any[] | undefined;

    selectedCountry: any | undefined;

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
