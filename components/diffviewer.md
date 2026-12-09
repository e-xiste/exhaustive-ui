# Angular DiffViewer Component

DiffViewer compares two texts line by line, side by side or in one column, with the changed words highlighted, collapsed unchanged regions, a JSON mode, optional syntax highlighting and a review mode to accept or reject each change of an AI suggestion. It has no dependency and stays fast on files of thousands of lines.

## Basic

DiffViewer compares oldValue with newValue line by line and shows them side by side, with the changed words highlighted inside the modified lines. oldTitle and newTitle name the two columns. The header shows the number of added and removed lines, the number of changes, and buttons to move from one change to the next.

```typescript
import { Component } from '@angular/core';
import { DiffViewerModule } from '@exhaustive-ui/core/diffviewer';

@Component({
    template: `
        <div class="card">
            <p-diff-viewer [oldValue]="before" [newValue]="after" oldTitle="orders.service.ts (main)" newTitle="orders.service.ts (feature)" />
        </div>
    `,
    standalone: true,
    imports: [DiffViewerModule]
})
export class DiffviewerBasicDemo {
    before = `import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface Order {
    id: number;
    total: number;
}

@Injectable({ providedIn: 'root' })
export class OrdersService {
    private http = inject(HttpClient);

    list() {
        return this.http.get<Order[]>('/api/orders');
    }

    total(orders: Order[]) {
        return orders.reduce((sum, order) => sum + order.total);
    }

    remove(id: number) {
        return this.http.delete('/api/orders/' + id);
    }
}
`;

    after = `import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';

export interface Order {
    id: number;
    total: number;
    status: 'open' | 'paid';
}

@Injectable({ providedIn: 'root' })
export class OrdersService {
    private http = inject(HttpClient);

    list(status?: Order['status']) {
        const params = status ? new HttpParams().set('status', status) : undefined;
        return this.http.get<Order[]>('/api/orders', { params });
    }

    total(orders: Order[]) {
        return orders.reduce((sum, order) => sum + order.total, 0);
    }
}
`;
}
```

## Views

view is split by default, the two texts side by side, or unified , one column where the removed lines of a change come before the added ones. [lineNumbers]="false" hides the line numbers, and wrapLines wraps long lines instead of scrolling horizontally. inlineDiff highlights the changed word s of a modified line (the default), its changed char acters, or nothing with none .

```typescript
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DiffViewerModule } from '@exhaustive-ui/core/diffviewer';
import { SelectButtonModule } from '@exhaustive-ui/core/selectbutton';
import { ToggleSwitchModule } from '@exhaustive-ui/core/toggleswitch';

@Component({
    template: `
        <div class="card flex flex-col gap-4">
            <div class="flex flex-wrap items-center gap-6">
                <p-select-button [(ngModel)]="view" [options]="views" optionLabel="label" optionValue="value" [allowEmpty]="false" ariaLabelledBy="dv-view-label" />
                <span id="dv-view-label" class="sr-only">View</span>
                <p-select-button [(ngModel)]="inline" [options]="inlineModes" optionLabel="label" optionValue="value" [allowEmpty]="false" ariaLabelledBy="dv-inline-label" />
                <span id="dv-inline-label" class="sr-only">Inline highlight</span>
                <div class="flex items-center gap-2">
                    <p-toggle-switch [(ngModel)]="lineNumbers" inputId="dv-line-numbers" />
                    <label for="dv-line-numbers">Line numbers</label>
                </div>
                <div class="flex items-center gap-2">
                    <p-toggle-switch [(ngModel)]="wrap" inputId="dv-wrap" />
                    <label for="dv-wrap">Wrap lines</label>
                </div>
            </div>
            <p-diff-viewer [oldValue]="before" [newValue]="after" [view]="view()" [inlineDiff]="inline()" [lineNumbers]="lineNumbers()" [wrapLines]="wrap()" oldTitle="Draft" newTitle="Final" />
        </div>
    `,
    standalone: true,
    imports: [DiffViewerModule, SelectButtonModule, ToggleSwitchModule, FormsModule]
})
export class DiffviewerViewDemo {
    view = signal<'split' | 'unified'>('unified');

    inline = signal<'word' | 'char' | 'none'>('word');

    lineNumbers = signal(true);

    wrap = signal(false);

    views = [
        { label: 'Split', value: 'split' },
        { label: 'Unified', value: 'unified' }
    ];

    inlineModes = [
        { label: 'Words', value: 'word' },
        { label: 'Characters', value: 'char' },
        { label: 'None', value: 'none' }
    ];

    before = `Thank you for your order.
Your parcel will be shipped within 3 business days.
You can follow it from your account, in the Orders section.
Returns are accepted for 14 days after delivery.
Questions? Reply to this email and our team will answer within a day.`;

    after = `Thank you for your order!
Your parcel will be shipped within 2 business days.
You can follow it from your account, in the Orders section.
Returns are free and accepted for 30 days after delivery.
Questions? Reply to this email and our team will answer within a day.`;
}
```

## Whitespace and Case

ignoreWhitespace treats lines that differ only by indentation, trailing spaces or the amount of whitespace between words as equal, and ignoreCase lines that differ only by case. Each side still shows its own text.

```typescript
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DiffViewerModule } from '@exhaustive-ui/core/diffviewer';
import { ToggleSwitchModule } from '@exhaustive-ui/core/toggleswitch';

@Component({
    template: `
        <div class="card flex flex-col gap-4">
            <div class="flex flex-wrap items-center gap-6">
                <div class="flex items-center gap-2">
                    <p-toggle-switch [(ngModel)]="ignoreWhitespace" inputId="dv-whitespace" />
                    <label for="dv-whitespace">Ignore whitespace</label>
                </div>
                <div class="flex items-center gap-2">
                    <p-toggle-switch [(ngModel)]="ignoreCase" inputId="dv-case" />
                    <label for="dv-case">Ignore case</label>
                </div>
            </div>
            <p-diff-viewer [oldValue]="before" [newValue]="after" [ignoreWhitespace]="ignoreWhitespace()" [ignoreCase]="ignoreCase()" view="unified" />
        </div>
    `,
    standalone: true,
    imports: [DiffViewerModule, ToggleSwitchModule, FormsModule]
})
export class DiffviewerOptionsDemo {
    ignoreWhitespace = signal(true);

    ignoreCase = signal(false);

    before = `SELECT id, name
FROM customers
WHERE country = 'FR'
  AND active = 1
ORDER BY name;`;

    after = `select id, name
from customers
where country = 'FR'
    and   active = 1
    and   created_at > '2026-01-01'
order by name;`;
}
```

## Collapsed Lines and Large Files

Long runs of unchanged lines are collapsed into a row that tells how many lines it hides. contextLines , 3 by default, sets how many unchanged lines stay around each change. The row has a button that shows all the hidden lines, and, when there are more than expandStep of them (20 by default), two buttons that show the next lines at the top or at the bottom of the region. [collapseUnchanged]="false" shows every line, and the expandAll and collapseAll methods do it from code. Large files stay fast: the line diff is the Myers O(ND) algorithm, which falls back to anchoring the lines found once in each text when the texts are very different ( maxEditLength , 1000 edits by default). Above virtualScrollThreshold rows (300), only the visible rows are rendered, in a region of scrollHeight or 36rem. The demo compares two versions of a 6 000 line file.

```typescript
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DiffViewerModule } from '@exhaustive-ui/core/diffviewer';
import { InputNumberModule } from '@exhaustive-ui/core/inputnumber';
import { ToggleSwitchModule } from '@exhaustive-ui/core/toggleswitch';

@Component({
    template: `
        <div class="card flex flex-col gap-4">
            <div class="flex flex-wrap items-center gap-6">
                <div class="flex items-center gap-2">
                    <label for="dv-context">Context lines</label>
                    <p-input-number [(ngModel)]="context" inputId="dv-context" [min]="0" [max]="20" [showButtons]="true" size="small" />
                </div>
                <div class="flex items-center gap-2">
                    <p-toggle-switch [(ngModel)]="collapse" inputId="dv-collapse" />
                    <label for="dv-collapse">Collapse unchanged lines</label>
                </div>
            </div>
            <p-diff-viewer [oldValue]="before" [newValue]="after" [contextLines]="context()" [collapseUnchanged]="collapse()" scrollHeight="400px" oldTitle="catalog-v1.csv" newTitle="catalog-v2.csv" />
        </div>
    `,
    standalone: true,
    imports: [DiffViewerModule, InputNumberModule, ToggleSwitchModule, FormsModule]
})
export class DiffviewerCollapseDemo {
    context = signal(3);

    collapse = signal(true);

    before = this.catalog(false);

    after = this.catalog(true);

    catalog(updated: boolean): string {
        const rows = ['sku,name,price,stock'];
        for (let index = 1; index <= 6000; index++) {
            const price = (5 + (index % 90) + (index % 7) / 10).toFixed(2);
            const stock = (index * 37) % 500;
            if (updated && index % 400 === 0) {
                rows.push(`SKU-${index},Product ${index},${(Number(price) * 1.1).toFixed(2)},${stock}`);
            } else if (updated && index % 1500 === 7) {
                continue;
            } else {
                rows.push(`SKU-${index},Product ${index},${price},${stock}`);
            }
        }
        if (updated) {
            rows.push('SKU-6001,Product 6001,12.50,40');
        }
        return rows.join('\n');
    }
}
```

## JSON

With json , both texts are parsed, their object keys sorted and printed with an indentation of two spaces before the comparison, so a different key order or formatting is not reported and only content changes show. When one of the texts is not valid JSON, both are compared as they are. The formatJsonForDiff function does the same normalization for your own use.

```typescript
import { Component } from '@angular/core';
import { DiffViewerModule } from '@exhaustive-ui/core/diffviewer';

@Component({
    template: `
        <div class="card">
            <p-diff-viewer [oldValue]="before" [newValue]="after" json oldTitle="Saved settings" newTitle="New settings" />
        </div>
    `,
    standalone: true,
    imports: [DiffViewerModule]
})
export class DiffviewerJsonDemo {
    before = '{"theme":"light","notifications":{"email":true,"push":false},"language":"en","pageSize":20}';

    after = `{
  "language": "en",
  "notifications": { "push": true, "email": true, "digest": "weekly" },
  "pageSize": 50,
  "theme": "light"
}`;
}
```

## Syntax Highlighting

Syntax highlighting is off by default. Give a highlighter and a language to turn it on: highlightJs from @exhaustive-ui/core/markdown loads highlight.js on demand, in the browser only. Each text is highlighted as a whole, so comments and strings that span several lines keep their colors, then split into lines that keep the word highlights of the diff. The HTML of the highlighter is never inserted: only its span classes are read, and the text is rendered by Angular. The colors come from the diffviewer.highlight design tokens, with the WCAG AA contrast ratio in the light and dark schemes.

```typescript
import { Component } from '@angular/core';
import { DiffViewerModule } from '@exhaustive-ui/core/diffviewer';
import { highlightJs } from '@exhaustive-ui/core/markdown';

@Component({
    template: `
        <div class="card">
            <p-diff-viewer [oldValue]="before" [newValue]="after" [highlighter]="highlighter" language="typescript" oldTitle="price.ts" newTitle="price.ts" />
        </div>
    `,
    standalone: true,
    imports: [DiffViewerModule]
})
export class DiffviewerHighlightDemo {
    highlighter = highlightJs(() => import('highlight.js/lib/common'));

    before = `/**
 * Price with tax, rounded to the cent.
 */
export function priceWithTax(price: number, rate = 0.2): number {
    // the rate is a fraction, 0.2 for 20 %
    return Math.round(price * (1 + rate) * 100) / 100;
}`;

    after = `/**
 * Price with tax, rounded to the cent.
 * Throws for a negative price.
 */
export function priceWithTax(price: number, rate = 0.2): number {
    if (price < 0) {
        throw new RangeError(\`Invalid price: \${price}\`);
    }
    // the rate is a fraction, 0.2 for 20 %
    return Math.round(price * (1 + rate) * 100) / 100;
}`;
}
```

## Review

review turns the viewer into a review of suggested edits, such as the rewrite of an AI assistant like InlineAIAssist: each change gets a header row with its position, its status and Accept and Reject toggle buttons, and the header gets Accept all and Reject all . Accepted changes take the modified lines, the other ones keep the original lines. hunkAccept and hunkReject emit the change and the merged text, resultChange emits the merged text after every decision, and the result signal holds it. The decisions are cleared when the texts change. Use the acceptHunk , rejectHunk , acceptAll , rejectAll and resetDecisions methods from code.

```typescript
import { Component, signal } from '@angular/core';
import { DiffViewerModule, DiffViewerHunkEvent } from '@exhaustive-ui/core/diffviewer';

@Component({
    template: `
        <div class="card flex flex-col gap-4">
            <p-diff-viewer
                [oldValue]="original"
                [newValue]="suggestion"
                review
                view="unified"
                [contextLines]="1"
                oldTitle="Your text"
                newTitle="Suggested rewrite"
                (resultChange)="result.set($event)"
                (hunkAccept)="onDecision($event, 'Accepted')"
                (hunkReject)="onDecision($event, 'Rejected')"
            />
            <div class="flex flex-col gap-2">
                <span class="font-semibold">Result</span>
                <pre class="m-0 p-3 rounded-border border border-surface whitespace-pre-wrap">{{ result() }}</pre>
                <span class="text-sm text-surface-600 dark:text-surface-300" aria-live="polite">{{ lastDecision() }}</span>
            </div>
        </div>
    `,
    standalone: true,
    imports: [DiffViewerModule]
})
export class DiffviewerReviewDemo {
    original = `Hi team,

We has finished the migration of the billing service last night.
There was few errors, all of them are fixed now.
The old database will be shutdown on friday.
Let me know if you sees anything strange.

Thanks,
Camille`;

    suggestion = `Hi team,

We finished the migration of the billing service last night.
There were a few errors, and all of them are fixed now.
The old database will be shut down on Friday.
Let me know if you see anything unusual.

Thanks,
Camille`;

    result = signal(this.original);

    lastDecision = signal('');

    onDecision(event: DiffViewerHunkEvent, decision: string) {
        this.lastDecision.set(`${decision} change ${event.index + 1}: ${event.hunk.removed} line(s) replaced by ${event.hunk.added}.`);
    }
}
```

## Diff Functions

The diff is exported as plain functions, without Angular, to compare texts in a service, a test or on the server. They are tree-shakable: importing them does not bring the component. computeDiff returns the lines, the hunks and the counts; mergeDiff builds the text that results from accepting some hunks; diffArrays gives the shortest edit script between any two arrays; diffInline compares two lines by word or character; and formatJsonForDiff normalizes a JSON text. The component exposes the same result through its diff , stats , hunks and result signals.

## Accessibility

Screen Reader The lines are rendered in a native table , inside a scrollable region with the region role that can be focused to scroll it with the keyboard. The region is named "Changes", or "Changes between" the two titles when both are set, or by ariaLabel , and described by the list of its keyboard shortcuts. In the split view, the two column headers carry the titles with scope="colgroup" . Changes are never conveyed by color only: every removed line has a visible − marker and every added line a + , hidden from screen readers and replaced by the words "Removed" and "Added". Inside a modified line, removed words are struck through and added words underlined on top of their background, and the highlights become outlines in forced colors mode. The statistics are read as "Lines added: 3, lines removed: 1". The buttons of a collapsed region are named by what they do: "Show 46 unchanged lines" as visible text, "Show 20 more lines at the top" and "Show 20 more lines at the bottom" for the arrow buttons. A polite live region announces the lines shown, the change reached, such as "Change 2 of 5: 3 added, 1 removed", and the decisions of the review mode, such as "Change 2 accepted". In review mode the header row of each change is a group named by its position, and its Accept and Reject buttons are toggle buttons with aria-pressed , next to a visible status. Translate every text with labels , or for the whole application with the diffViewer section of the translation given to provideExhaustive or setTranslation . The counts, such as changeCount and expandAll , are ICU plural messages.

```typescript
provideExhaustive({
    translation: {
        diffViewer: {
            changeCount: '{count, plural, one {# modification} other {# modifications}}',
            expandAll: '{count, plural, one {Afficher # ligne identique} other {Afficher # lignes identiques}}',
            noChanges: 'Aucune différence'
        }
    }
});
```

## Pass Through Options

| Name | Type | Description |
|------|------|-------------|
| root | PassThroughOption<HTMLElement, I> | Used to pass attributes to the root's DOM element. |
| header | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the header, with the titles, the statistics and the buttons. |
| titles | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the titles shown in the header of the unified view. |
| stats | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the statistics. |
| statsAdded | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the number of added lines. |
| statsRemoved | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the number of removed lines. |
| headerButton | PassThroughOption<HTMLButtonElement, I> | Used to pass attributes to the buttons of the header. |
| viewport | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the scrollable region around the table. |
| empty | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the message shown when the texts are identical. |
| table | PassThroughOption<HTMLTableElement, I> | Used to pass attributes to the table. |
| columnHeader | PassThroughOption<HTMLTableCellElement, I> | Used to pass attributes to the column headers of the split view. |
| row | PassThroughOption<HTMLTableRowElement, I> | Used to pass attributes to the rows of lines. |
| lineNumber | PassThroughOption<HTMLTableCellElement, I> | Used to pass attributes to the line number cells. |
| marker | PassThroughOption<HTMLTableCellElement, I> | Used to pass attributes to the cells with the + and - markers. |
| code | PassThroughOption<HTMLTableCellElement, I> | Used to pass attributes to the code cells. |
| emptyCell | PassThroughOption<HTMLTableCellElement, I> | Used to pass attributes to the empty side of a split row. |
| gap | PassThroughOption<HTMLTableRowElement, I> | Used to pass attributes to the rows that stand for collapsed unchanged lines. |
| gapButton | PassThroughOption<HTMLButtonElement, I> | Used to pass attributes to the buttons that show collapsed lines. |
| hunkHeader | PassThroughOption<HTMLTableRowElement, I> | Used to pass attributes to the header row of a change in review mode. |
| hunkStatus | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the status of a change in review mode. |
| hunkButton | PassThroughOption<HTMLButtonElement, I> | Used to pass attributes to the accept and reject buttons of a change. |

## Theming

### CSS Classes

| Class | Description |
|-------|-------------|
| p-diffviewer | Class name of the root element |
| p-diffviewer-header | Class name of the header |
| p-diffviewer-stats | Class name of the statistics |
| p-diffviewer-header-button | Class name of the buttons of the header |
| p-diffviewer-viewport | Class name of the scrollable region |
| p-diffviewer-empty | Class name of the message shown when the texts are identical |
| p-diffviewer-table | Class name of the table |
| p-diffviewer-column-header | Class name of the column headers of the split view |
| p-diffviewer-row | Class name of the rows of lines |
| p-diffviewer-line-number | Class name of the line number cells |
| p-diffviewer-marker | Class name of the marker cells |
| p-diffviewer-code | Class name of the code cells |
| p-diffviewer-empty-cell | Class name of the empty side of a split row |
| p-diffviewer-gap | Class name of the rows of collapsed lines |
| p-diffviewer-gap-button | Class name of the buttons that show collapsed lines |
| p-diffviewer-hunk-header | Class name of the header row of a change in review mode |
| p-diffviewer-hunk-button | Class name of the accept and reject buttons |
| p-diffviewer-inline | Class name of a changed part of a line |

### Design Tokens

| Token | CSS Variable | Description |
|-------|--------------|-------------|
| diffviewer.background | --p-diffviewer-background | Background of the component |
| diffviewer.color | --p-diffviewer-color | Text color of the component |
| diffviewer.border.color | --p-diffviewer-border-color | Border color of the component |
| diffviewer.border.radius | --p-diffviewer-border-radius | Border radius of the component |
| diffviewer.transition.duration | --p-diffviewer-transition-duration | Duration of the color transitions |
| diffviewer.focus.ring.width | --p-diffviewer-focus-ring-width | Focus ring width |
| diffviewer.focus.ring.style | --p-diffviewer-focus-ring-style | Focus ring style |
| diffviewer.focus.ring.color | --p-diffviewer-focus-ring-color | Focus ring color |
| diffviewer.focus.ring.offset | --p-diffviewer-focus-ring-offset | Focus ring offset |
| diffviewer.focus.ring.shadow | --p-diffviewer-focus-ring-shadow | Focus ring shadow |
| diffviewer.header.background | --p-diffviewer-header-background | Background of the header |
| diffviewer.header.border.color | --p-diffviewer-header-border-color | Border color below the header |
| diffviewer.header.padding | --p-diffviewer-header-padding | Padding of the header |
| diffviewer.header.gap | --p-diffviewer-header-gap | Space between the parts of the header |
| diffviewer.header.font.size | --p-diffviewer-header-font-size | Font size of the header |
| diffviewer.header.muted.color | --p-diffviewer-header-muted-color | Color of the secondary texts: number of changes, hunk ranges, pending status |
| diffviewer.header.title.font.weight | --p-diffviewer-header-title-font-weight | Font weight of the titles |
| diffviewer.button.size | --p-diffviewer-button-size | Minimum size of the buttons |
| diffviewer.button.padding | --p-diffviewer-button-padding | Padding of the buttons |
| diffviewer.button.color | --p-diffviewer-button-color | Text color of the buttons |
| diffviewer.button.hover.color | --p-diffviewer-button-hover-color | Text color of the buttons on hover |
| diffviewer.button.hover.background | --p-diffviewer-button-hover-background | Background of the buttons on hover |
| diffviewer.button.active.color | --p-diffviewer-button-active-color | Text color of a pressed accept or reject button |
| diffviewer.button.border.color | --p-diffviewer-button-border-color | Border color of the buttons |
| diffviewer.button.border.radius | --p-diffviewer-button-border-radius | Border radius of the buttons |
| diffviewer.code.font.family | --p-diffviewer-code-font-family | Font family of the lines |
| diffviewer.code.font.size | --p-diffviewer-code-font-size | Font size of the lines |
| diffviewer.code.line.height | --p-diffviewer-code-line-height | Line height of the lines |
| diffviewer.code.padding | --p-diffviewer-code-padding | Padding at the end of the code cells |
| diffviewer.line.number.width | --p-diffviewer-line-number-width | Width of a line number column |
| diffviewer.line.number.padding | --p-diffviewer-line-number-padding | Horizontal padding of the line numbers |
| diffviewer.line.number.color | --p-diffviewer-line-number-color | Color of the line numbers |
| diffviewer.marker.width | --p-diffviewer-marker-width | Width of the + and - marker column |
| diffviewer.column.header.background | --p-diffviewer-column-header-background | Background of the column headers of the split view |
| diffviewer.column.header.color | --p-diffviewer-column-header-color | Text color of the column headers |
| diffviewer.column.header.font.weight | --p-diffviewer-column-header-font-weight | Font weight of the column headers |
| diffviewer.column.header.padding | --p-diffviewer-column-header-padding | Padding of the column headers |
| diffviewer.gap.background | --p-diffviewer-gap-background | Background of a row of collapsed lines |
| diffviewer.gap.color | --p-diffviewer-gap-color | Text color of the buttons that show collapsed lines |
| diffviewer.gap.padding | --p-diffviewer-gap-padding | Padding of a row of collapsed lines |
| diffviewer.gap.font.size | --p-diffviewer-gap-font-size | Font size of a row of collapsed lines |
| diffviewer.gap.button.size | --p-diffviewer-gap-button-size | Minimum size of the buttons that show collapsed lines |
| diffviewer.gap.button.padding | --p-diffviewer-gap-button-padding | Padding of the buttons that show collapsed lines |
| diffviewer.hunk.header.background | --p-diffviewer-hunk-header-background | Background of the header row of a change in review mode |
| diffviewer.hunk.header.color | --p-diffviewer-hunk-header-color | Text color of the header row of a change |
| diffviewer.hunk.header.padding | --p-diffviewer-hunk-header-padding | Padding of the header row of a change |
| diffviewer.hunk.header.gap | --p-diffviewer-hunk-header-gap | Space between the parts of the header row of a change |
| diffviewer.hunk.header.font.size | --p-diffviewer-hunk-header-font-size | Font size of the header row of a change |
| diffviewer.empty.cell.background | --p-diffviewer-empty-cell-background | Background of the empty side of a split row |
| diffviewer.added.background | --p-diffviewer-added-background | Background of the added lines |
| diffviewer.added.line.number.background | --p-diffviewer-added-line-number-background | Background of the line numbers of the added lines |
| diffviewer.added.line.number.color | --p-diffviewer-added-line-number-color | Color of the line numbers of the added lines |
| diffviewer.added.inline.background | --p-diffviewer-added-inline-background | Background of the added words |
| diffviewer.added.marker.color | --p-diffviewer-added-marker-color | Color of the + marker, the added count and the accepted status |
| diffviewer.removed.background | --p-diffviewer-removed-background | Background of the removed lines |
| diffviewer.removed.line.number.background | --p-diffviewer-removed-line-number-background | Background of the line numbers of the removed lines |
| diffviewer.removed.line.number.color | --p-diffviewer-removed-line-number-color | Color of the line numbers of the removed lines |
| diffviewer.removed.inline.background | --p-diffviewer-removed-inline-background | Background of the removed words |
| diffviewer.removed.marker.color | --p-diffviewer-removed-marker-color | Color of the - marker, the removed count and the rejected status |
| diffviewer.current.border.color | --p-diffviewer-current-border-color | Color of the bar next to the current change |
| diffviewer.highlight.keyword | --p-diffviewer-highlight-keyword | Color of the keywords in highlighted code |
| diffviewer.highlight.string | --p-diffviewer-highlight-string | Color of the strings and regular expressions in highlighted code |
| diffviewer.highlight.number | --p-diffviewer-highlight-number | Color of the numbers and literals in highlighted code |
| diffviewer.highlight.comment | --p-diffviewer-highlight-comment | Color of the comments in highlighted code |
| diffviewer.highlight.title | --p-diffviewer-highlight-title | Color of the function names and titles in highlighted code |
| diffviewer.highlight.type | --p-diffviewer-highlight-type | Color of the types and built-ins in highlighted code |
| diffviewer.highlight.attribute | --p-diffviewer-highlight-attribute | Color of the attributes and properties in highlighted code |
| diffviewer.highlight.variable | --p-diffviewer-highlight-variable | Color of the variables and parameters in highlighted code |
| diffviewer.highlight.tag | --p-diffviewer-highlight-tag | Color of the tags in highlighted code |
| diffviewer.highlight.meta | --p-diffviewer-highlight-meta | Color of the meta information, punctuation and operators in highlighted code |

