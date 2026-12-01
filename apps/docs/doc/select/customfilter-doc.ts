import { Component, OnInit } from '@angular/core';
import { SelectFilterOptions } from '@exhaustive-ui/core/select';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { AppCode } from '@/components/doc/app.code';
import { FormsModule } from '@angular/forms';
import { SelectModule } from '@exhaustive-ui/core/select';
import { InputGroupModule } from '@exhaustive-ui/core/inputgroup';
import { InputGroupAddonModule } from '@exhaustive-ui/core/inputgroupaddon';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { InputTextModule } from '@exhaustive-ui/core/inputtext';
import { CommonModule } from '@angular/common';
import { search, times } from '@exhaustive-ui/icons/round';
import { SvgIcon } from '@exhaustive-ui/core/icon';

interface Country {
    name: string;
    code: string;
}

@Component({
    selector: 'customfilter-doc',
    standalone: true,
    imports: [SvgIcon, CommonModule, AppDocSectionText, AppCode, FormsModule, SelectModule, InputGroupModule, InputGroupAddonModule, ButtonModule, InputTextModule],
    template: `
        <app-docsectiontext>
            <p>The filter input can be replaced with the <i>filter</i> template, which receives <i>options</i> with the <i>filter</i> and <i>reset</i> functions. The <i>filterBy</i> property is required.</p>
        </app-docsectiontext>
        <div class="card flex justify-center">
            <p-select [options]="countries" [(ngModel)]="selectedCountry" optionLabel="name" [filter]="true" filterBy="name" [showClear]="true" placeholder="Select a Country" class="w-full md:w-72">
                <ng-template #filter let-options="options">
                    <div class="flex gap-1">
                        <p-input-group (click)="$event.stopPropagation()">
                            <p-input-group-addon><svg pIcon [icon]="search"></svg></p-input-group-addon>
                            <input type="text" pInputText placeholder="Filter" aria-label="Filter" [(ngModel)]="filterValue" (keyup)="customFilterFunction($event, options)" />
                        </p-input-group>
                        <p-button [icon]="times" (click)="resetFunction(options)" severity="secondary" ariaLabel="Reset the filter" />
                    </div>
                </ng-template>
                <ng-template #selectedItem let-selectedOption>
                    <div class="flex items-center gap-2">
                        <img src="https://exhaustive-ui.com/demo/flag/flag_placeholder.png" [class]="'flag flag-' + selectedOption.code.toLowerCase()" style="width: 18px" />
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
export class CustomFilterDoc implements OnInit {
    search = search;
    times = times;

    countries: Country[] | undefined;

    selectedCountry: Country | undefined;

    filterValue: string | undefined = '';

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

    resetFunction(options: SelectFilterOptions) {
        options.reset();
        this.filterValue = '';
    }

    customFilterFunction(event: KeyboardEvent, options: SelectFilterOptions) {
        options.filter(event);
    }
}
