# Angular Calendar Heatmap Component

CalendarHeatmap shows a value per day over a year or a range of dates in columns of weeks, like a contribution graph, with color levels from the primary palette, localized month and day labels, tooltips and a legend. It is drawn in SVG with no dependency and is a keyboard navigable grid for screen readers.

## Basic

CalendarHeatmap draws a value per day in columns of weeks, like a contribution graph. data is a list of {{ '{' }} date, value {{ '}' }} , whose dates are Date objects or YYYY-MM-DD strings read as local days; values on the same day are added up. year shows a whole year, the days take five shades of the primary color from less to more, and a day without data stays neutral. The squares shrink to fit the available width, then the calendar scrolls. Hovering or focusing a day shows its date, formatted for the locale, and its value; valueFormatter adds the unit. Tab to the calendar, then move between the days with the arrow keys.

```typescript
import { Component } from '@angular/core';
import { CalendarHeatmapDatum, CalendarHeatmapModule } from '@exhaustive-ui/core/calendarheatmap';

@Component({
    template: `
        <div class="card">
            <p-calendar-heatmap [data]="contributions" [year]="2026" [valueFormatter]="format" ariaLabel="Contributions in 2026" />
        </div>
    `,
    standalone: true,
    imports: [CalendarHeatmapModule]
})
export class CalendarheatmapBasicDemo {
    contributions: CalendarHeatmapDatum[] = Array.from({ length: 365 }, (_, i) => {
        const date = new Date(2026, 0, 1 + i);
        const weekend = date.getDay() === 0 || date.getDay() === 6;
        const wave = Math.round(4 + 4 * Math.sin(i / 9) + ((i * 37) % 11) / 2);

        return { date, value: weekend && i % 3 ? 0 : Math.max(0, wave) };
    }).filter((_, i) => i % 13 !== 5);

    format = (value: number) => (value === 1 ? '1 contribution' : `${value} contributions`);
}
```

## Custom Range

start and end show a custom range of days, here the first quarter of 2026. Without year , start and end , the calendar shows the 52 weeks up to today. firstDayOfWeek starts the weeks on another day, Monday here, and defaults to the firstDayOfWeek of the translation, which also gives the names of the months and days. cellSize sets the largest size of the squares and cellGap the space between them; dayLabels shows all the days of the week, every other one by default, or none .

```typescript
import { Component } from '@angular/core';
import { CalendarHeatmapDatum, CalendarHeatmapModule } from '@exhaustive-ui/core/calendarheatmap';

@Component({
    template: `
        <div class="card flex justify-center">
            <p-calendar-heatmap [data]="workouts" start="2026-01-01" end="2026-03-31" [firstDayOfWeek]="1" dayLabels="all" [cellSize]="22" [cellGap]="4" [valueFormatter]="minutes" ariaLabel="Workout minutes, first quarter of 2026" />
        </div>
    `,
    standalone: true,
    imports: [CalendarHeatmapModule]
})
export class CalendarheatmapRangeDemo {
    workouts: CalendarHeatmapDatum[] = Array.from({ length: 90 }, (_, i) => ({ date: new Date(2026, 0, 1 + i), value: i % 7 === 3 || i % 7 === 6 ? 0 : 20 + ((i * 29) % 50) }));

    minutes = (value: number) => `${value} min`;
}
```

## Day Click and Template

dayClick emits the day that is clicked, or activated with Enter or Space , with its date, value and level. A template named tooltip replaces the content of the tooltip, and dateFormat takes Intl.DateTimeFormat options for the dates of the tooltip and the accessible names. steps sets the number of color levels, three here.

```typescript
import { Component, signal } from '@angular/core';
import { CalendarHeatmapDatum, CalendarHeatmapDayClickEvent, CalendarHeatmapModule } from '@exhaustive-ui/core/calendarheatmap';

@Component({
    template: `
        <div class="card flex flex-col gap-4">
            <p-calendar-heatmap [data]="deploys" start="2026-07-01" end="2026-12-31" [steps]="3" [dateFormat]="dateFormat" ariaLabel="Deployments, second half of 2026" (dayClick)="onDayClick($event)">
                <ng-template #tooltip let-day>
                    <span class="font-semibold">{{ day.formattedDate }}</span>
                    <br />
                    {{ day.value === null ? 'No deployment' : day.value === 1 ? '1 deployment' : day.value + ' deployments' }}
                </ng-template>
            </p-calendar-heatmap>
            <p class="m-0" aria-live="polite">{{ selected() }}</p>
        </div>
    `,
    standalone: true,
    imports: [CalendarHeatmapModule]
})
export class CalendarheatmapDayclickDemo {
    deploys: CalendarHeatmapDatum[] = Array.from({ length: 184 }, (_, i) => ({ date: new Date(2026, 6, 1 + i), value: (i * 7) % 5 === 0 ? null : (i * 3) % 6 }));

    dateFormat: Intl.DateTimeFormatOptions = { weekday: 'short', month: 'short', day: 'numeric' };

    selected = signal('Click a day, or press Enter on it.');

    onDayClick(event: CalendarHeatmapDayClickEvent) {
        const { formattedDate, value } = event.day;

        this.selected.set(value === null ? `${formattedDate}: nothing deployed.` : `${formattedDate}: ${value} deployments.`);
    }
}
```

## Dates and time zones

The dates are read through the DateAdapter of the application: each value falls on its calendar day in the display zone, and "today" is today in that zone. With the Luxon adapter in Paris, a value at 2026-12-09T23:30:00Z counts for December 10, and dayClick gives in day.dateValue the midnight of the day as the adapter writes it, 2026-12-09T23:00:00.000Z . The names of the months and days and the first day of the week come from the locale unless the translation sets them. The Internationalization guide describes the date adapters, the time zones and a complete recipe for dates stored in UTC.

## Accessibility

Screen Reader The SVG follows the grid pattern: it has the grid role and a row per day of the week, which starts with the name of the day as rowheader , even when the label is not displayed, then one gridcell per day, with aria-colindex for its week. The accessible name of each day has its full date and its value, "Sunday, March 15, 2026: 12 contributions", or "no data". The month labels are hidden from assistive technologies, since each day has its date. ariaLabel or ariaLabelledBy names the grid, and a visually hidden summary describes it: "365 days from Thursday, January 1, 2026 to Thursday, December 31, 2026, 241 with data, total 1,320, highest 12 on Sunday, March 15, 2026, 5 color levels, darker for higher values". The dates follow locale and dateFormat , the names of the months and days and the first day of the week come from the translation, and every text can be translated through labels . Colors are never the only cue: the value of a day is in its name and in the tooltip, which is hidden from assistive technologies. In forced colors mode the days get a border and the focused one the highlight color. The texts can also be set for the whole application in the calendarHeatmap section of the translation , which follows setTranslation while labels still wins: provideExhaustive({ translation: { calendarHeatmap: { less: 'Moins', more: 'Plus' } } }) . The texts with a number are ICU messages that choose the plural form of the locale, such as {count, plural, one {# jour} other {# jours}} .

## Pass Through Options

| Name | Type | Description |
|------|------|-------------|
| host | PassThroughOption<HTMLElement, I> | Used to pass attributes to the host's DOM element. |
| root | PassThroughOption<HTMLElement, I> | Used to pass attributes to the root's DOM element, the host. |
| body | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the element around the SVG, measured to fit the width and scrolled when the weeks do not fit. |
| svg | PassThroughOption<SVGElement, I> | Used to pass attributes to the SVG element, with the grid role. |
| monthLabel | PassThroughOption<SVGTextElement, I> | Used to pass attributes to the labels of the months. |
| row | PassThroughOption<SVGGElement, I> | Used to pass attributes to the rows, one per day of the week. |
| dayLabel | PassThroughOption<SVGTextElement, I> | Used to pass attributes to the labels of the days of the week, the row headers. |
| day | PassThroughOption<SVGGElement, I> | Used to pass attributes to the days, with the gridcell role. |
| dayRect | PassThroughOption<SVGRectElement, I> | Used to pass attributes to the colored square of the days. |
| tooltip | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the tooltip's DOM element. |
| legend | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the legend's DOM element. |
| legendLabel | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the texts at the ends of the legend. |
| legendSwatch | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the color swatches of the legend. |
| summary | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the visually hidden summary that describes the grid. |

## Theming

### CSS Classes

| Class | Description |
|-------|-------------|
| p-calendarheatmap | Class name of the root element |
| p-calendarheatmap-body | Class name of the element around the SVG |
| p-calendarheatmap-svg | Class name of the SVG element |
| p-calendarheatmap-axis-label | Class name of the month and day labels |
| p-calendarheatmap-month-label | Class name of the month labels |
| p-calendarheatmap-row | Class name of the rows, one per day of the week |
| p-calendarheatmap-day-label | Class name of the day of the week labels |
| p-calendarheatmap-day | Class name of the days |
| p-calendarheatmap-day-empty | Class name of the days without value |
| p-calendarheatmap-day-rect | Class name of the colored square of the days |
| p-calendarheatmap-tooltip | Class name of the tooltip |
| p-calendarheatmap-legend | Class name of the legend |
| p-calendarheatmap-legend-label | Class name of the texts at the ends of the legend |
| p-calendarheatmap-legend-swatch | Class name of the color swatches of the legend |

### Design Tokens

| Token | CSS Variable | Description |
|-------|--------------|-------------|
| calendarheatmap.gap | --p-calendarheatmap-gap | Gap between the calendar and the legend of root |
| calendarheatmap.font.size | --p-calendarheatmap-font-size | Font size of the labels and the legend of root |
| calendarheatmap.axis.color | --p-calendarheatmap-axis-color | Color of the month and day labels of axis |
| calendarheatmap.day.border.radius | --p-calendarheatmap-day-border-radius | Border radius of day |
| calendarheatmap.day.empty.background | --p-calendarheatmap-day-empty-background | Background of a day without value |
| calendarheatmap.day.empty.border.color | --p-calendarheatmap-day-empty-border-color | Border color of a day without value |
| calendarheatmap.day.hover.border.color | --p-calendarheatmap-day-hover-border-color | Border color of a hovered day |
| calendarheatmap.scale.low.color | --p-calendarheatmap-scale-low-color | Color of the lowest level of scale |
| calendarheatmap.scale.high.color | --p-calendarheatmap-scale-high-color | Color of the highest level of scale |
| calendarheatmap.focus.ring.width | --p-calendarheatmap-focus-ring-width | Width of focus ring |
| calendarheatmap.focus.ring.color | --p-calendarheatmap-focus-ring-color | Color of focus ring |
| calendarheatmap.legend.gap | --p-calendarheatmap-legend-gap | Gap of legend |
| calendarheatmap.legend.color | --p-calendarheatmap-legend-color | Color of the texts of legend |
| calendarheatmap.legend.swatch.size | --p-calendarheatmap-legend-swatch-size | Size of a swatch of legend |
| calendarheatmap.tooltip.background | --p-calendarheatmap-tooltip-background | Background of tooltip |
| calendarheatmap.tooltip.color | --p-calendarheatmap-tooltip-color | Color of tooltip |
| calendarheatmap.tooltip.padding | --p-calendarheatmap-tooltip-padding | Padding of tooltip |
| calendarheatmap.tooltip.border.radius | --p-calendarheatmap-tooltip-border-radius | Border radius of tooltip |
| calendarheatmap.tooltip.shadow | --p-calendarheatmap-tooltip-shadow | Shadow of tooltip |
| calendarheatmap.tooltip.font.size | --p-calendarheatmap-tooltip-font-size | Font size of tooltip |
| calendarheatmap.tooltip.max.width | --p-calendarheatmap-tooltip-max-width | Max width of tooltip |
| calendarheatmap.tooltip.gutter | --p-calendarheatmap-tooltip-gutter | Gutter of tooltip |

