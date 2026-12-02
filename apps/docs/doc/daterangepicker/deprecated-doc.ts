import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'deprecated-doc',
    standalone: true,
    imports: [AppDocSectionText, RouterLink],
    template: `
        <app-docsectiontext>
            <p>
                DateRangePicker is deprecated since 22.15.0 and will be removed in 23. Use DatePicker with <i>selectionMode="range"</i> and the <i>presets</i> input instead, as shown in the
                <a routerLink="/datepicker" fragment="presets">Presets section of DatePicker</a>: it takes the same preset keys and custom presets, and the <i>datePresets</i> key of the locale translates both components. DateRangePicker keeps working
                until then.
            </p>
        </app-docsectiontext>
    `
})
export class DeprecatedDoc {}
