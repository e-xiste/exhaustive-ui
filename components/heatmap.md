# Angular Heatmap Component

Heatmap shows a value per cell of a matrix of x and y categories with a sequential or diverging color scale, a legend, values and tooltips. It is drawn in SVG with no dependency, fills the available width and is a keyboard navigable grid for screen readers.

## Basic

Heatmap draws a value per cell of a matrix in pure SVG. data is an array of rows, in the order of yLabels , each an array of values in the order of xLabels . The cells take one of five shades of the primary color, from the lowest value to the highest, and the legend below the grid gives the scale. The cells fill the available width, here the visits of a website per day of the week and hour of the day. Hovering or focusing a cell shows its labels and value in a tooltip; valueFormatter adds the unit. Tab to the grid, then move between the cells with the arrow keys.

```typescript
import { Component } from '@angular/core';
import { HeatmapModule } from '@exhaustive-ui/core/heatmap';

@Component({
    template: `
        <div class="card">
            <p-heatmap [data]="visits" [xLabels]="hours" [yLabels]="days" [valueFormatter]="format" [cellHeight]="28" ariaLabel="Website visits by day and hour" />
        </div>
    `,
    standalone: true,
    imports: [HeatmapModule]
})
export class HeatmapBasicDemo {
    days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    hours = Array.from({ length: 24 }, (_, hour) => `${hour}h`);

    visits = this.days.map((_, day) =>
        this.hours.map((_, hour) => {
            const weekend = day >= 5;
            const office = hour >= 8 && hour <= 18 ? (weekend ? 30 : 90) : 0;
            const evening = hour >= 19 && hour <= 22 ? (weekend ? 70 : 45) : 0;

            return Math.round(4 + office + evening + ((day * 7 + hour * 13) % 17));
        })
    );

    format = (value: number) => `${value} visits`;
}
```

## Diverging Scale

A diverging scale has two colors on each side of a neutral center , 0 by default, for values that go below and above it. Here, a correlation matrix: min and max fix the scale from -1 to 1, the darkest cells are the strongest correlations in either direction. It has seven levels by default; steps changes their number. With showValues , each cell shows its value, so the color is never the only cue; the text takes a contrasting color on the darker levels.

```typescript
import { Component } from '@angular/core';
import { HeatmapModule } from '@exhaustive-ui/core/heatmap';

@Component({
    template: `
        <div class="card flex justify-center">
            <p-heatmap class="w-full max-w-2xl" [data]="matrix" [xLabels]="variables" [yLabels]="variables" scale="diverging" [min]="-1" [max]="1" [showValues]="true" [valueFormatter]="format" [cellHeight]="44" ariaLabel="Correlation matrix" />
        </div>
    `,
    standalone: true,
    imports: [HeatmapModule]
})
export class HeatmapCorrelationDemo {
    variables = ['Price', 'Rating', 'Reviews', 'Returns', 'Delivery', 'Discount'];

    matrix = [
        [1, 0.42, 0.18, -0.36, 0.08, -0.71],
        [0.42, 1, 0.64, -0.58, -0.22, -0.12],
        [0.18, 0.64, 1, -0.27, -0.05, 0.31],
        [-0.36, -0.58, -0.27, 1, 0.47, 0.15],
        [0.08, -0.22, -0.05, 0.47, 1, 0.02],
        [-0.71, -0.12, 0.31, 0.15, 0.02, 1]
    ];

    format = (value: number) => value.toFixed(2);
}
```

## Colors and Steps

The levels mix two shades of the primary color, set by the heatmap.scale.low.color and heatmap.scale.high.color design tokens, so the heatmap follows the theme in the light and dark color schemes. steps sets the number of levels. colors replaces them with any CSS colors, from the lowest values to the highest, and sets their number too; choose colors that keep the values readable.

```typescript
import { Component } from '@angular/core';
import { HeatmapModule } from '@exhaustive-ui/core/heatmap';

@Component({
    template: `
        <div class="card flex flex-col gap-8">
            <p-heatmap [data]="scores" [xLabels]="quarters" [yLabels]="teams" [steps]="3" [showValues]="true" [cellHeight]="36" ariaLabel="Scores in three levels" />
            <p-heatmap [data]="scores" [xLabels]="quarters" [yLabels]="teams" [colors]="colors" [showValues]="true" [cellHeight]="36" ariaLabel="Scores with custom colors" />
        </div>
    `,
    standalone: true,
    imports: [HeatmapModule]
})
export class HeatmapColorsDemo {
    teams = ['North', 'South', 'East', 'West'];

    quarters = ['Q1', 'Q2', 'Q3', 'Q4'];

    scores = [
        [62, 71, 78, 84],
        [55, 49, 66, 72],
        [80, 86, 91, 88],
        [40, 52, 58, 69]
    ];

    colors = ['#fef3c7', '#fcd34d', '#f59e0b', '#b45309'];
}
```

## Data and Cell Click

data also takes a list of {{ '{' }} x, y, value {{ '}' }} objects, whose x and y are labels or indexes; categories that are not in xLabels or yLabels are added after them. A cell without value is empty: it has a dashed border and its accessible name says "no data". cellClick emits the cell that is clicked, or activated with Enter or Space , with its labels, value and level.

```typescript
import { Component, signal } from '@angular/core';
import { HeatmapCellClickEvent, HeatmapDatum, HeatmapModule } from '@exhaustive-ui/core/heatmap';

@Component({
    template: `
        <div class="card flex flex-col gap-4">
            <p-heatmap [data]="tests" [xLabels]="browsers" [yLabels]="suites" [showValues]="true" [valueFormatter]="percent" [cellHeight]="36" ariaLabel="Test pass rate by suite and browser" (cellClick)="onCellClick($event)" />
            <p class="m-0" aria-live="polite">{{ selected() }}</p>
        </div>
    `,
    standalone: true,
    imports: [HeatmapModule]
})
export class HeatmapCellclickDemo {
    browsers = ['Chrome', 'Firefox', 'Safari', 'Edge'];

    suites = ['Forms', 'Tables', 'Overlays', 'Charts'];

    tests: HeatmapDatum[] = [
        { x: 'Chrome', y: 'Forms', value: 98 },
        { x: 'Firefox', y: 'Forms', value: 96 },
        { x: 'Safari', y: 'Forms', value: 91 },
        { x: 'Edge', y: 'Forms', value: 97 },
        { x: 'Chrome', y: 'Tables', value: 94 },
        { x: 'Firefox', y: 'Tables', value: 89 },
        { x: 'Edge', y: 'Tables', value: 93 },
        { x: 'Chrome', y: 'Overlays', value: 88 },
        { x: 'Firefox', y: 'Overlays', value: 84 },
        { x: 'Safari', y: 'Overlays', value: 72 },
        { x: 'Edge', y: 'Overlays', value: 87 },
        { x: 'Chrome', y: 'Charts', value: 99 },
        { x: 'Safari', y: 'Charts', value: 95 },
        { x: 'Edge', y: 'Charts', value: 98 }
    ];

    selected = signal('Click a cell, or press Enter on it.');

    percent = (value: number) => `${value}%`;

    onCellClick(event: HeatmapCellClickEvent) {
        const { yLabel, xLabel, value, formattedValue } = event.cell;

        this.selected.set(value === null ? `${yLabel} on ${xLabel}: not run yet.` : `${yLabel} on ${xLabel}: ${formattedValue} of the tests pass.`);
    }
}
```

## Tooltip Template

A template named tooltip replaces the content of the tooltip. It receives the cell, with its labels, its value, the formatted value and its level. The tooltip is hidden from assistive technologies, which read the accessible name of the cell instead. xAxisPosition moves the labels of the columns below the grid.

```typescript
import { Component } from '@angular/core';
import { HeatmapModule } from '@exhaustive-ui/core/heatmap';

@Component({
    template: `
        <div class="card">
            <p-heatmap [data]="sales" [xLabels]="months" [yLabels]="regions" xAxisPosition="bottom" [valueFormatter]="currency" ariaLabel="Monthly sales by region">
                <ng-template #tooltip let-cell>
                    <div class="flex flex-col gap-1">
                        <span class="font-semibold">{{ cell.yLabel }}, {{ cell.xLabel }}</span>
                        <span>{{ cell.formattedValue }}</span>
                        <span class="text-xs">Level {{ cell.level + 1 }} of 5</span>
                    </div>
                </ng-template>
            </p-heatmap>
        </div>
    `,
    standalone: true,
    imports: [HeatmapModule]
})
export class HeatmapTemplateDemo {
    regions = ['Europe', 'Americas', 'Asia', 'Africa', 'Oceania'];

    months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    sales = this.regions.map((_, region) => this.months.map((_, month) => 20000 + region * 6000 + Math.round(Math.sin((month + region) / 2) * 9000) + month * 800));

    currency = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
}
```

## Accessibility

Screen Reader The SVG follows the grid pattern: it has the grid role, a row of columnheader labels and a row per y category that starts with its rowheader , then one gridcell per value, with aria-rowindex and aria-colindex . The accessible name of each cell has its labels and its value, "Tue, 10h: 42", or "no data" for an empty cell. ariaLabel or ariaLabelledBy names the grid, and a visually hidden summary describes it: "7 rows by 24 columns, values from 4 to 110, 5 color levels, darker for higher values". Every text can be translated through labels , and locale or valueFormatter format the numbers. The tooltip is hidden from assistive technologies, which get the same text from the cell. Colors are never the only cue: the value is in the name of every cell and in the tooltip, and showValues displays it. Axis labels and values keep a 4.5:1 contrast in the light and dark color schemes, and in forced colors mode the cells get a border and the focused one the highlight color. The texts can also be set for the whole application in the heatmap section of the translation , which follows setTranslation while labels still wins: provideExhaustive({ translation: { heatmap: { empty: 'aucune donnée' } } }) . The texts with a number are ICU messages that choose the plural form of the locale, such as {count, plural, one {# cellule vide} other {# cellules vides}} .

## Heatmap

Heatmap shows a value per cell of a matrix of x and y categories with a color scale, drawn in SVG with no dependency.

### Props

| Name | Type | Default | Description |
|------|------|---------|-------------|
| dt | object | undefined | Defines scoped design tokens of the component. |
| unstyled | boolean | undefined | Indicates whether the component should be rendered without styles. |
| pt | HeatmapPassThrough | undefined | Used to pass attributes to DOM elements inside the component. |
| ptOptions | PassThroughOptions | undefined | Used to configure passthrough(pt) options of the component. |
| data | HeatmapData | [] | Values of the cells: a matrix of rows of values, in the order of  `yLabels`  and  `xLabels` , or a list of  `{ x, y, value }`  whose x and y are labels or indexes. A null value leaves the cell empty; repeated cells are added up. |
| xLabels | readonly string[] | - | Labels of the columns, from left to right. Missing labels are numbered, and categories of the data that are not listed are added after them. |
| yLabels | readonly string[] | - | Labels of the rows, from top to bottom. |
| scale | HeatmapScaleType | 'sequential' | Kind of color scale:  `sequential` , light to dark shades of the primary color, or  `diverging` , two colors on each side of a neutral  `center` . |
| steps | number | - | Number of color levels. Defaults to 5 for a sequential scale and 7 for a diverging one. |
| colors | readonly string[] | - | Custom colors of the levels, from the lowest values to the highest, any CSS colors. They set the number of levels and replace the design tokens. |
| min | number | - | Lowest value of the scale. Defaults to the smallest value. |
| max | number | - | Highest value of the scale. Defaults to the largest value. |
| center | number | 0 | Neutral middle of a diverging scale. Without  `min`  and  `max` , the scale is symmetric around it. |
| showValues | boolean | false | Whether the cells show their value, in black or white, whichever contrasts most with the color of the cell; browsers without relative colors use the label colors of the tone of the level. |
| tooltip | boolean | true | Whether hovering or focusing a cell shows its labels and value in a tooltip. |
| legend | boolean | true | Whether the color scale is shown below the grid, from the lowest value to the highest. |
| xAxisPosition | HeatmapAxisPosition | 'top' | Position of the labels of the columns. |
| cellHeight | number | 32 | Height of the cells, in pixels. Their width fills the available space. |
| minCellWidth | number | 24 | Smallest width of the cells, in pixels. Under it, the grid scrolls horizontally. |
| cellGap | number | 2 | Space between the cells, in pixels. |
| valueFormatter | (value: number) => string | - | Formats the values of the cells, the tooltip, the legend and the summary. Defaults to the locale's number format with up to two decimals. |
| locale | string | - | Locale of the default number format. Defaults to the  `locale`  of  `provideExhaustive` , then the application's  `LOCALE_ID` . |
| ariaLabel | string | - | Accessible name of the grid. |
| ariaLabelledBy | string | - | Id of the element that labels the grid. |
| labels | Partial<HeatmapLabels> | - | Texts of the component. They win over the  `heatmap`  section of the translation; missing keys keep the translated or default text. |

### Emits

| Name | Parameters | Description |
|------|------------|-------------|
| cellClick | event: HeatmapCellClickEvent | Callback to invoke when a cell is clicked, or activated with Enter or Space. |

### Templates

| Name | Type | Description |
|------|------|-------------|
| tooltip | TemplateRef<HeatmapTooltipTemplateContext> | Custom content of the tooltip. |

## Pass Through Options

| Name | Type | Description |
|------|------|-------------|
| host | PassThroughOption<HTMLElement, I> | Used to pass attributes to the host's DOM element. |
| root | PassThroughOption<HTMLElement, I> | Used to pass attributes to the root's DOM element, the host. |
| body | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the element around the SVG, measured to fit the width and scrolled when the cells do not fit. |
| svg | PassThroughOption<SVGElement, I> | Used to pass attributes to the SVG element, with the grid role. |
| xAxis | PassThroughOption<SVGGElement, I> | Used to pass attributes to the row of the x axis labels. |
| xAxisLabel | PassThroughOption<SVGTextElement, I> | Used to pass attributes to the labels of the x axis, the column headers. |
| row | PassThroughOption<SVGGElement, I> | Used to pass attributes to the rows. |
| yAxisLabel | PassThroughOption<SVGTextElement, I> | Used to pass attributes to the labels of the y axis, the row headers. |
| cell | PassThroughOption<SVGGElement, I> | Used to pass attributes to the cells, with the gridcell role. |
| cellRect | PassThroughOption<SVGRectElement, I> | Used to pass attributes to the colored rectangle of the cells. |
| cellLabel | PassThroughOption<SVGTextElement, I> | Used to pass attributes to the value shown in the cells. |
| tooltip | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the tooltip's DOM element. |
| legend | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the legend's DOM element. |
| legendLabel | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the texts at the ends of the legend. |
| legendSwatch | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the color swatches of the legend. |
| summary | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the visually hidden summary that describes the grid. |

## Theming

### CSS Classes

| Class | Description |
|-------|-------------|
| p-heatmap | Class name of the root element |
| p-heatmap-body | Class name of the element around the SVG |
| p-heatmap-svg | Class name of the SVG element |
| p-heatmap-x-axis | Class name of the row of the x axis labels |
| p-heatmap-axis-label | Class name of the labels of both axes |
| p-heatmap-x-axis-label | Class name of the labels of the x axis |
| p-heatmap-row | Class name of the rows |
| p-heatmap-y-axis-label | Class name of the labels of the y axis |
| p-heatmap-cell | Class name of the cells |
| p-heatmap-cell-empty | Class name of the empty cells |
| p-heatmap-cell-rect | Class name of the colored rectangle of the cells |
| p-heatmap-cell-label | Class name of the values shown in the cells |
| p-heatmap-tooltip | Class name of the tooltip |
| p-heatmap-legend | Class name of the legend |
| p-heatmap-legend-label | Class name of the texts at the ends of the legend |
| p-heatmap-legend-swatch | Class name of the color swatches of the legend |

### Design Tokens

| Token | CSS Variable | Description |
|-------|--------------|-------------|
| heatmap.gap | --p-heatmap-gap | Gap between the grid and the legend of root |
| heatmap.font.size | --p-heatmap-font-size | Font size of the axis labels and the legend of root |
| heatmap.axis.color | --p-heatmap-axis-color | Color of the labels of axis |
| heatmap.cell.border.radius | --p-heatmap-cell-border-radius | Border radius of cell |
| heatmap.cell.empty.background | --p-heatmap-cell-empty-background | Background of an empty cell |
| heatmap.cell.empty.border.color | --p-heatmap-cell-empty-border-color | Border color of an empty cell |
| heatmap.cell.hover.border.color | --p-heatmap-cell-hover-border-color | Border color of a hovered cell |
| heatmap.cell.label.color | --p-heatmap-cell-label-color | Color of the value on the lightest levels of cell |
| heatmap.cell.label.medium.color | --p-heatmap-cell-label-medium-color | Color of the value on the medium levels of cell |
| heatmap.cell.label.strong.color | --p-heatmap-cell-label-strong-color | Color of the value on the strongest levels of cell |
| heatmap.cell.label.font.size | --p-heatmap-cell-label-font-size | Font size of the value of cell |
| heatmap.cell.label.font.weight | --p-heatmap-cell-label-font-weight | Font weight of the value of cell |
| heatmap.scale.low.color | --p-heatmap-scale-low-color | Color of the lowest level of a sequential scale |
| heatmap.scale.high.color | --p-heatmap-scale-high-color | Color of the highest level of a sequential scale |
| heatmap.diverging.negative.color | --p-heatmap-diverging-negative-color | Color of the lowest level of a diverging scale |
| heatmap.diverging.middle.color | --p-heatmap-diverging-middle-color | Color of the middle of a diverging scale |
| heatmap.diverging.positive.color | --p-heatmap-diverging-positive-color | Color of the highest level of a diverging scale |
| heatmap.focus.ring.width | --p-heatmap-focus-ring-width | Width of focus ring |
| heatmap.focus.ring.color | --p-heatmap-focus-ring-color | Color of focus ring |
| heatmap.legend.gap | --p-heatmap-legend-gap | Gap of legend |
| heatmap.legend.color | --p-heatmap-legend-color | Color of the texts of legend |
| heatmap.legend.swatch.width | --p-heatmap-legend-swatch-width | Width of a swatch of legend |
| heatmap.legend.swatch.height | --p-heatmap-legend-swatch-height | Height of a swatch of legend |
| heatmap.legend.swatch.border.radius | --p-heatmap-legend-swatch-border-radius | Border radius of a swatch of legend |
| heatmap.tooltip.background | --p-heatmap-tooltip-background | Background of tooltip |
| heatmap.tooltip.color | --p-heatmap-tooltip-color | Color of tooltip |
| heatmap.tooltip.padding | --p-heatmap-tooltip-padding | Padding of tooltip |
| heatmap.tooltip.border.radius | --p-heatmap-tooltip-border-radius | Border radius of tooltip |
| heatmap.tooltip.shadow | --p-heatmap-tooltip-shadow | Shadow of tooltip |
| heatmap.tooltip.font.size | --p-heatmap-tooltip-font-size | Font size of tooltip |
| heatmap.tooltip.max.width | --p-heatmap-tooltip-max-width | Max width of tooltip |
| heatmap.tooltip.gutter | --p-heatmap-tooltip-gutter | Gutter of tooltip |

