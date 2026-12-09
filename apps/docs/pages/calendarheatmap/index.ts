import { AccessibilityDoc } from '@/doc/calendarheatmap/accessibility-doc';
import { BasicDoc } from '@/doc/calendarheatmap/basic-doc';
import { DayClickDoc } from '@/doc/calendarheatmap/dayclick-doc';
import { ImportDoc } from '@/doc/calendarheatmap/import-doc';
import { RangeDoc } from '@/doc/calendarheatmap/range-doc';
import { TimeZoneDoc } from '@/doc/calendarheatmap/timezone-doc';
import { PTComponent } from '@/doc/calendarheatmap/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular Calendar Heatmap Component - ExhaustiveUI"
        header="CalendarHeatmap"
        description="CalendarHeatmap shows a value per day over a year or a range of dates in columns of weeks, like a contribution graph, with color levels from the primary palette, localized month and day labels, tooltips and a legend. It is drawn in SVG with no dependency and is a keyboard navigable grid for screen readers."
        [docs]="docs"
        [apiDocs]="['CalendarHeatmap']"
        [ptDocs]="ptComponent"
        themeDocs="calendarheatmap"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class CalendarHeatmapDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'range', label: 'Custom Range', component: RangeDoc },
        { id: 'dayclick', label: 'Day Click and Template', component: DayClickDoc },
        { id: 'timezone', label: 'Dates and time zones', component: TimeZoneDoc },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
