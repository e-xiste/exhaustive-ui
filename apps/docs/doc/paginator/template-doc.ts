import { Component } from '@angular/core';
import { PaginatorState, PaginatorModule } from '@exhaustive-ui/core/paginator';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { DividerModule } from '@exhaustive-ui/core/divider';
import { SelectModule } from '@exhaustive-ui/core/select';
import { SliderModule } from '@exhaustive-ui/core/slider';
import { FormsModule } from '@angular/forms';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';
import { search, star } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'template-doc',
    standalone: true,
    imports: [PaginatorModule, ButtonModule, DividerModule, SelectModule, SliderModule, FormsModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>Templating allows overriding the default content of the UI elements by defining callbacks using the element name.</p>
        </app-docsectiontext>
        <div class="card flex flex-col gap-4">
            <div class="flex items-center justify-center">
                <div>
                    <p-button [icon]="star" ariaLabel="Add to favorites" outlined />
                </div>
                <div class="flex-1">
                    <p-paginator (onPageChange)="onPageChange1($event)" [first]="first1" [rows]="rows1" [totalRecords]="120" [rowsPerPageOptions]="[10, 20, 30]" [showFirstLastIcon]="false" />
                </div>
                <div class="justify-end">
                    <p-button [icon]="search" ariaLabel="Search" />
                </div>
            </div>
            <p-divider />
            <div class="flex items-center justify-end">
                <span class="mx-1 text-color">Items per page: </span>
                <p-select [options]="options" optionLabel="label" optionValue="value" ariaLabel="Items per page" [(ngModel)]="rows2" (ngModelChange)="first2 = 0" />
                <p-paginator
                    [first]="first2"
                    [rows]="rows2"
                    [totalRecords]="120"
                    (onPageChange)="onPageChange2($event)"
                    [showCurrentPageReport]="true"
                    currentPageReportTemplate="{first} - {last} of {totalRecords}"
                    [showPageLinks]="false"
                    [showFirstLastIcon]="false"
                ></p-paginator>
            </div>
            <p-divider />
            <div class="flex items-center justify-start">
                <div class="flex justify-center items-center gap-4">
                    <span>Items per page: </span>
                    <p-slider [(ngModel)]="rows3" ariaLabel="Items per page" (ngModelChange)="first3 = 0" [style]="{ width: '10rem' }" [min]="10" [max]="120" [step]="30" />
                </div>
                <p-paginator
                    (onPageChange)="onPageChange3($event)"
                    [first]="first3"
                    [rows]="rows3"
                    [totalRecords]="totalRecords"
                    [showFirstLastIcon]="false"
                    [showCurrentPageReport]="true"
                    currentPageReportTemplate="{first} - {last} of {totalRecords}"
                ></p-paginator>
            </div>
        </div>
        <app-code></app-code>
    `
})
export class TemplateDoc {
    star = star;
    search = search;

    first1: number = 0;

    rows1: number = 10;

    first2: number = 0;

    rows2: number = 10;

    first3: number = 0;

    rows3: number = 10;

    totalRecords: number = 120;

    options = [
        { label: 5, value: 5 },
        { label: 10, value: 10 },
        { label: 20, value: 20 },
        { label: 120, value: 120 }
    ];

    onPageChange1(event: PaginatorState) {
        this.first1 = event.first ?? 0;
        this.rows1 = event.rows ?? 10;
    }

    onPageChange2(event: PaginatorState) {
        this.first2 = event.first ?? 0;
        this.rows2 = event.rows ?? 10;
    }

    onPageChange3(event: PaginatorState) {
        this.first3 = event.first ?? 0;
        this.rows3 = event.rows ?? 10;
    }
}
