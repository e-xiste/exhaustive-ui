import { AccessibilityDoc } from '@/doc/pivotgrid/accessibility-doc';
import { AggregationsDoc } from '@/doc/pivotgrid/aggregations-doc';
import { BasicDoc } from '@/doc/pivotgrid/basic-doc';
import { DatesDoc } from '@/doc/pivotgrid/dates-doc';
import { DrillDownDoc } from '@/doc/pivotgrid/drilldown-doc';
import { ExportDoc } from '@/doc/pivotgrid/export-doc';
import { FieldPanelDoc } from '@/doc/pivotgrid/fieldpanel-doc';
import { FieldsDoc } from '@/doc/pivotgrid/fields-doc';
import { FilteringDoc } from '@/doc/pivotgrid/filtering-doc';
import { HeatmapDoc } from '@/doc/pivotgrid/heatmap-doc';
import { ImportDoc } from '@/doc/pivotgrid/import-doc';
import { LargeDataDoc } from '@/doc/pivotgrid/largedata-doc';
import { ReadonlyDoc } from '@/doc/pivotgrid/readonly-doc';
import { RtlDoc } from '@/doc/pivotgrid/rtl-doc';
import { ShowAsDoc } from '@/doc/pivotgrid/showas-doc';
import { SizeDoc } from '@/doc/pivotgrid/size-doc';
import { SortingDoc } from '@/doc/pivotgrid/sorting-doc';
import { SourcesDoc } from '@/doc/pivotgrid/sources-doc';
import { StateDoc } from '@/doc/pivotgrid/state-doc';
import { TemplateDoc } from '@/doc/pivotgrid/template-doc';
import { TotalsDoc } from '@/doc/pivotgrid/totals-doc';
import { ValuesDoc } from '@/doc/pivotgrid/values-doc';
import { PTComponent } from '@/doc/pivotgrid/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular Pivot Table Component - ExhaustiveUI"
        header="PivotGrid"
        description="PivotGrid summarizes flat records in a cross table: fields in the rows and the columns, sums, averages, counts or your own aggregates in the cells, subtotals and grand totals, date grouping, filters, sorting by value, drill-down to the records, a heat map, a field panel with drag and drop and keyboard equivalents, 100,000 records aggregated in a fraction of a second, virtualized rows and columns, and an Excel export. It has no dependency."
        [docs]="docs"
        [apiDocs]="['PivotGrid']"
        [ptDocs]="ptComponent"
        themeDocs="pivotgrid"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class PivotGridDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'fields', label: 'Fields and Layout', component: FieldsDoc },
        { id: 'sources', label: 'From a Table or a Spreadsheet', component: SourcesDoc },
        { id: 'aggregations', label: 'Aggregations', component: AggregationsDoc },
        { id: 'values', label: 'Several Values', component: ValuesDoc },
        { id: 'showas', label: 'Show As', component: ShowAsDoc },
        { id: 'sorting', label: 'Sorting', component: SortingDoc },
        { id: 'filtering', label: 'Filtering', component: FilteringDoc },
        { id: 'dates', label: 'Date Grouping', component: DatesDoc },
        { id: 'totals', label: 'Totals and Subtotals', component: TotalsDoc },
        { id: 'heatmap', label: 'Heat Map', component: HeatmapDoc },
        { id: 'fieldpanel', label: 'Field Panel', component: FieldPanelDoc },
        { id: 'drilldown', label: 'Drill-down', component: DrillDownDoc },
        { id: 'state', label: 'Saving the Layout', component: StateDoc },
        { id: 'template', label: 'Templates', component: TemplateDoc },
        { id: 'export', label: 'Export to Excel', component: ExportDoc },
        { id: 'largedata', label: 'Large Data', component: LargeDataDoc },
        { id: 'readonly', label: 'Readonly and Disabled', component: ReadonlyDoc },
        { id: 'size', label: 'Size', component: SizeDoc },
        { id: 'rtl', label: 'Right to Left', component: RtlDoc },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
