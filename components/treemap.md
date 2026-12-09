# Angular Treemap Component

Treemap displays a hierarchy as nested rectangles whose areas are proportional to their values, with drill down and a breadcrumb, colors by group or by value, labels that fit, a tooltip and templates. It is a keyboard-navigable tree for assistive technologies, rendered on the server, with no dependency.

## Basic

Treemap draws a hierarchy of nodes as nested rectangles whose areas are proportional to their sizes. The value is a list of nodes with a label and either a value or children : the size of a group is the sum of its children. Two levels are displayed at once, the groups with a header; a click on a group displays it on its own, and the breadcrumb above goes back up. Labels and values are hidden in tiles too small for them, and every tile shows them in its tooltip.

```typescript
import { Component } from '@angular/core';
import { TreemapModule, TreemapNode } from '@exhaustive-ui/core/treemap';

@Component({
    template: `
        <div class="card">
            <p-treemap [value]="nodes" ariaLabel="Fruit sales" height="20rem" />
        </div>
    `,
    standalone: true,
    imports: [TreemapModule]
})
export class TreemapBasicDemo {
    nodes: TreemapNode[] = [
        {
            label: 'Citrus',
            children: [
                { label: 'Oranges', value: 420 },
                { label: 'Lemons', value: 180 },
                { label: 'Grapefruits', value: 90 },
                { label: 'Limes', value: 60 }
            ]
        },
        {
            label: 'Berries',
            children: [
                { label: 'Strawberries', value: 310 },
                { label: 'Blueberries', value: 160 },
                { label: 'Raspberries', value: 70 }
            ]
        },
        {
            label: 'Tropical',
            children: [
                { label: 'Bananas', value: 380 },
                { label: 'Pineapples', value: 120 },
                { label: 'Mangoes', value: 110 }
            ]
        },
        { label: 'Apples', value: 290 },
        { label: 'Pears', value: 80 }
    ];
}
```

## Disk Usage Explorer

A disk usage explorer. valueFormat takes the options of Intl.NumberFormat , here gigabytes in the locale of the application, and valueFormatter a function for any other format. maxDepth sets the number of levels displayed at once, 3 here. With selectionMode set to single, a click on a file or Space on any tile selects it: selection is bound in two ways and nodeSelect gives the node. Tiles are sorted from the largest, in the top left corner.

```typescript
import { Component, signal } from '@angular/core';
import { TreemapModule, TreemapNode, TreemapNodeEvent } from '@exhaustive-ui/core/treemap';

@Component({
    template: `
        <div class="card flex flex-col gap-4">
            <p-treemap [value]="disk" [maxDepth]="3" [valueFormat]="gigabytes" selectionMode="single" [(selection)]="selected" (nodeSelect)="onSelect($event)" ariaLabel="Disk usage of the home folder" height="26rem" />
            <p class="m-0" aria-live="polite">
                @if (selected()) {
                    Selected: <b>{{ selectedPath() }}</b>
                } @else {
                    Select a folder or a file to see its path.
                }
            </p>
        </div>
    `,
    standalone: true,
    imports: [TreemapModule]
})
export class TreemapDiskusageDemo {
    selected = signal<TreemapNode | null>(null);

    selectedPath = signal('');

    gigabytes: Intl.NumberFormatOptions = { style: 'unit', unit: 'gigabyte', maximumFractionDigits: 1 };

    disk: TreemapNode[] = [
        {
            label: 'Photos',
            children: [
                { label: '2023', value: 48.2 },
                { label: '2024', value: 61.5 },
                {
                    label: '2025',
                    children: [
                        { label: 'Holidays', value: 20.3 },
                        { label: 'Family', value: 14.8 },
                        { label: 'Screenshots', value: 2.6 }
                    ]
                }
            ]
        },
        {
            label: 'Videos',
            children: [
                { label: 'Projects', value: 82.4 },
                { label: 'Downloads', value: 34.7 }
            ]
        },
        {
            label: 'Applications',
            children: [
                { label: 'Games', value: 41 },
                {
                    label: 'Development',
                    children: [
                        { label: 'Node modules', value: 14.2 },
                        { label: 'SDKs', value: 11.4 },
                        { label: 'Containers', value: 9.8 }
                    ]
                },
                { label: 'Design', value: 18.2 }
            ]
        },
        {
            label: 'Documents',
            children: [
                { label: 'Work', value: 12.6 },
                { label: 'Scans', value: 6.3 },
                { label: 'Personal', value: 4.1 }
            ]
        },
        { label: 'Music', value: 28.9 },
        { label: 'System', value: 22.5 },
        { label: 'Trash', value: 3.2 }
    ];

    onSelect(event: TreemapNodeEvent) {
        this.selectedPath.set(this.pathOf(this.disk, event.node)?.join(' / ') ?? event.node.label);
    }

    private pathOf(nodes: TreemapNode[], target: TreemapNode): string[] | null {
        for (const node of nodes) {
            if (node === target) return [node.label];
            const path = node.children ? this.pathOf(node.children, target) : null;

            if (path) return [node.label, ...path];
        }

        return null;
    }
}
```

## Budget with Drill Down

A budget by department, one level at a time with maxDepth set to 1: a click or Enter on a department displays its teams, then their expenses, and the breadcrumb, Escape or Backspace go back up. The tiles move to their new place, unless the user prefers reduced motion. drill gives the node at the top and its path; drillDown , drillUp and resetView do the same from code. Amounts are compact currencies with valueFormat .

```typescript
import { Component, signal } from '@angular/core';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { TreemapDrillEvent, TreemapModule, TreemapNode } from '@exhaustive-ui/core/treemap';

@Component({
    template: `
        <div class="card flex flex-col gap-4">
            <div class="flex flex-wrap items-center gap-2">
                <p-button label="Engineering" severity="secondary" [outlined]="true" (onClick)="treemap.drillDown(budget[0])" />
                <p-button label="Up one level" severity="secondary" [outlined]="true" [disabled]="!path()" (onClick)="treemap.drillUp()" />
                <p-button label="Whole budget" severity="secondary" [outlined]="true" [disabled]="!path()" (onClick)="treemap.resetView()" />
            </div>
            <p-treemap #treemap [value]="budget" [maxDepth]="1" [valueFormat]="currency" (drill)="onDrill($event)" ariaLabel="Budget by department" height="22rem" />
            <p class="m-0">{{ path() ? 'Budget of ' + path() : 'Whole budget' }}</p>
        </div>
    `,
    standalone: true,
    imports: [TreemapModule, ButtonModule]
})
export class TreemapBudgetDemo {
    path = signal('');

    currency: Intl.NumberFormatOptions = { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 };

    budget: TreemapNode[] = [
        {
            label: 'Engineering',
            children: [
                {
                    label: 'Platform',
                    children: [
                        { label: 'Salaries', value: 4200000 },
                        { label: 'Cloud', value: 1800000 },
                        { label: 'Tools', value: 420000 }
                    ]
                },
                {
                    label: 'Product',
                    children: [
                        { label: 'Salaries', value: 3600000 },
                        { label: 'Research', value: 650000 },
                        { label: 'Travel', value: 120000 }
                    ]
                },
                {
                    label: 'Security',
                    children: [
                        { label: 'Salaries', value: 1300000 },
                        { label: 'Audits', value: 280000 }
                    ]
                }
            ]
        },
        {
            label: 'Sales',
            children: [
                {
                    label: 'Field sales',
                    children: [
                        { label: 'Salaries', value: 2900000 },
                        { label: 'Commissions', value: 1100000 },
                        { label: 'Travel', value: 540000 }
                    ]
                },
                {
                    label: 'Partners',
                    children: [
                        { label: 'Salaries', value: 800000 },
                        { label: 'Events', value: 260000 }
                    ]
                }
            ]
        },
        {
            label: 'Marketing',
            children: [
                {
                    label: 'Campaigns',
                    children: [
                        { label: 'Online ads', value: 1400000 },
                        { label: 'Print', value: 210000 }
                    ]
                },
                {
                    label: 'Brand',
                    children: [
                        { label: 'Salaries', value: 900000 },
                        { label: 'Agencies', value: 380000 }
                    ]
                }
            ]
        },
        {
            label: 'Operations',
            children: [
                { label: 'Offices', value: 1600000 },
                { label: 'Support', value: 1200000 },
                { label: 'Legal', value: 450000 }
            ]
        },
        {
            label: 'People',
            children: [
                { label: 'Recruiting', value: 520000 },
                { label: 'Training', value: 310000 }
            ]
        }
    ];

    onDrill(event: TreemapDrillEvent) {
        this.path.set(event.path.map((node) => node.label).join(' / '));
    }
}
```

## Color by Value

By default, each group at the top takes a step of the primary palette, from the darkest for the largest group to the lightest, and its descendants share it: an open group shows a light tint of it behind its children, and the smaller leaves move a little away from their text color so that neighbours stay apart. colorMode set to value colors the leaves on a primary scale from the lowest to the highest colorValue , else value , and keeps the groups neutral. Here the area is the revenue of a store and the color its number of orders per day. Every color comes with its own text color for a 4.5:1 contrast, in light and dark mode.

```typescript
import { Component } from '@angular/core';
import { TreemapModule, TreemapNode } from '@exhaustive-ui/core/treemap';

@Component({
    template: `
        <div class="card">
            <p-treemap [value]="stores" colorMode="value" [valueFormat]="currency" ariaLabel="Revenue by store" height="20rem">
                <ng-template #tooltip let-node let-formatted="formattedValue" let-share="formattedShare">
                    <div class="font-semibold">{{ node.label }}</div>
                    <div>{{ formatted }} revenue, {{ share }} of {{ node.data?.region }}</div>
                    <div>{{ node.colorValue }} orders per day</div>
                </ng-template>
            </p-treemap>
        </div>
    `,
    standalone: true,
    imports: [TreemapModule]
})
export class TreemapColorvalueDemo {
    currency: Intl.NumberFormatOptions = { style: 'currency', currency: 'EUR', notation: 'compact' };

    stores: TreemapNode[] = [
        {
            label: 'North',
            children: [
                { label: 'Lille', value: 820000, colorValue: 410, data: { region: 'North' } },
                { label: 'Amiens', value: 310000, colorValue: 120, data: { region: 'North' } },
                { label: 'Rouen', value: 450000, colorValue: 260, data: { region: 'North' } }
            ]
        },
        {
            label: 'South',
            children: [
                { label: 'Marseille', value: 990000, colorValue: 520, data: { region: 'South' } },
                { label: 'Nice', value: 640000, colorValue: 380, data: { region: 'South' } },
                { label: 'Montpellier', value: 520000, colorValue: 200, data: { region: 'South' } },
                { label: 'Toulon', value: 210000, colorValue: 90, data: { region: 'South' } }
            ]
        },
        {
            label: 'West',
            children: [
                { label: 'Nantes', value: 700000, colorValue: 330, data: { region: 'West' } },
                { label: 'Rennes', value: 480000, colorValue: 150, data: { region: 'West' } },
                { label: 'Brest', value: 190000, colorValue: 60, data: { region: 'West' } }
            ]
        },
        {
            label: 'East',
            children: [
                { label: 'Strasbourg', value: 610000, colorValue: 290, data: { region: 'East' } },
                { label: 'Metz', value: 260000, colorValue: 110, data: { region: 'East' } }
            ]
        }
    ];
}
```

## Market Map

A market map of fictional companies: the area is the market capitalization and the color the change of the day, from the color of each node. The text of a tile is light or dark, whichever contrasts more with its color. The tile template displays the ticker and the change, the tooltip template the company, its price and its share of the sector. As the tiles display more than their label and value, tileAriaLabel gives them an accessible name that starts with their visible text. With colorMode set to value, the sectors stay neutral under a thin header.

```typescript
import { Component } from '@angular/core';
import { TreemapModule, TreemapNode, TreemapTileTemplateContext } from '@exhaustive-ui/core/treemap';

interface Stock {
    name: string;
    change: number;
    price: number;
}

/** Blue for a rise, red for a fall, gray when flat: the text color of each tile is chosen by the treemap. */
function changeColor(change: number): string {
    if (change >= 2) return '#1e3a8a';
    if (change >= 0.5) return '#2563eb';
    if (change > -0.5) return '#64748b';
    if (change > -2) return '#dc2626';

    return '#7f1d1d';
}

function stock(ticker: string, name: string, cap: number, change: number, price: number): TreemapNode<Stock> {
    return { key: ticker, label: ticker, value: cap, color: changeColor(change), data: { name, change, price } };
}

@Component({
    template: `
        <div class="card">
            <p-treemap [value]="market" colorMode="value" [valueFormat]="capitalization" [headerHeight]="20" [padding]="1" [tileAriaLabel]="tileLabel" ariaLabel="Market map" height="26rem">
                <ng-template #tile let-node let-height="height">
                    <div class="flex flex-col items-center justify-center h-full text-center leading-tight text-xs">
                        <span class="font-bold text-sm">{{ node.label }}</span>
                        {{ height >= 40 ? signed(node.data.change) : '' }}
                    </div>
                </ng-template>
                <ng-template #tooltip let-node let-formatted="formattedValue" let-share="formattedShare" let-parent="parent">
                    @if (node.data) {
                        <div class="font-semibold">{{ node.data.name }} ({{ node.label }})</div>
                        <div>{{ node.data.price }} USD, {{ signed(node.data.change) }}</div>
                        <div>Market cap {{ formatted }}, {{ share }} of {{ parent?.label }}</div>
                    } @else {
                        <div class="font-semibold">{{ node.label }}</div>
                        <div>Market cap {{ formatted }}</div>
                    }
                </ng-template>
            </p-treemap>
        </div>
    `,
    standalone: true,
    imports: [TreemapModule]
})
export class TreemapMarketDemo {
    capitalization: Intl.NumberFormatOptions = { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 };

    market: TreemapNode<Stock>[] = [
        {
            label: 'Technology',
            children: [
                stock('NVX', 'Novex Systems', 3100, 2.4, 912.5),
                stock('QBT', 'Qubit Works', 2500, 0.8, 341.2),
                stock('LMN', 'Lumen Soft', 1800, -0.3, 178.9),
                stock('ARC', 'Arclight Chips', 920, -2.6, 96.4),
                stock('PXL', 'Pixelcraft', 410, 1.1, 54.3),
                stock('SYN', 'Synapse Data', 260, 3.2, 31.8)
            ]
        },
        {
            label: 'Health',
            children: [stock('VTL', 'Vitalis Pharma', 760, -1.2, 143.6), stock('MDX', 'Medix Labs', 540, 0.2, 88.1), stock('GNM', 'Genome One', 330, 2.1, 61.7), stock('CRA', 'Cura Devices', 190, -0.9, 27.5)]
        },
        {
            label: 'Finance',
            children: [stock('BKH', 'Bankhaus Global', 690, 0.6, 201.4), stock('PAYR', 'Payrail', 450, -3.1, 72.9), stock('ASR', 'Assura Group', 280, 0.1, 45.2)]
        },
        {
            label: 'Energy',
            children: [stock('SOLR', 'Solaris Power', 380, 1.7, 38.6), stock('GRD', 'Gridline', 240, -1.5, 22.1), stock('HYD', 'Hydra Fuels', 210, -0.2, 64.8)]
        },
        {
            label: 'Consumer',
            children: [stock('MRK', 'Marketa', 620, 0.4, 118.3), stock('BRW', 'Brewhouse', 170, -0.7, 19.4), stock('TRV', 'Travio', 150, 2.8, 41.0)]
        }
    ].map((sector) => ({ ...sector, children: sector.children.map((child) => ({ ...child, value: child.value! * 1e9 })) }));

    signed(change: number): string {
        return `${change > 0 ? '+' : ''}${change.toFixed(1)} %`;
    }

    tileLabel = (context: TreemapTileTemplateContext<Stock>) => {
        const data = context.node.data;

        return data ? `${context.node.label} ${this.signed(data.change)}, ${data.name}, market cap ${context.formattedValue}` : `${context.node.label}, ${context.formattedValue} market cap, ${context.formattedShare} of the market`;
    };
}
```

## Accessibility

Screen Reader Treemap follows the WAI-ARIA tree view pattern, as a treemap is a hierarchy: the tiles area has the tree role, named by ariaLabel , ariaLabelledBy or the treemap text of labels , and each tile is a treeitem with aria-level , aria-posinset and aria-setsize , so that a screen reader announces "level 2, 1 of 3". A group is expanded when its children are displayed and collapsed when they are deeper than maxDepth or the tile is too small for them. A grid was not chosen: the tiles have no rows and columns. The accessible name of a tile is its label, its formatted size and its share of its parent, for example "Photos, 120 GB, 40% of Home"; tileAriaLabel replaces it and must start with the text the tile displays, so that speech recognition users can name it. aria-selected is set when selectionMode is single. A drill down or up is announced in a polite live region, for example "Photos, 3 items", and the breadcrumb is a navigation landmark whose current level has aria-current . A visually hidden nested list repeats the whole hierarchy under the current level with the size and the share of every node, for screen reader users who prefer to read rather than navigate the tree. The tooltip is hidden from assistive technologies as it repeats the accessible name. Every tile color comes with its own text color for a 4.5:1 contrast in light and dark mode: the palette and the scale skip the middle steps of the primary palette, and the text of a custom color is white or dark, whichever contrasts more. The shading of the smaller leaves moves them away from their text color, so it only raises the contrast. Colors are never the only information, as labels, values and names carry it. In forced colors mode the tiles get system colors and borders, the focus and the selection the highlight color. The transitions are disabled when the user prefers reduced motion. The texts can also be set for the whole application in the treemap section of the translation , which follows setTranslation while labels still wins: provideExhaustive({ translation: { treemap: { root: 'Tout' } } }) . The texts with a number are ICU messages that choose the plural form of the locale, such as {count, plural, one {# élément} other {# éléments}} .

## Treemap

Treemap displays a hierarchy as nested rectangles whose areas are proportional to their values, with drill down, a breadcrumb, colors by group or by value and a tooltip. It is a tree for assistive technologies and the keyboard.

### Props

| Name | Type | Default | Description |
|------|------|---------|-------------|
| dt | object | undefined | Defines scoped design tokens of the component. |
| unstyled | boolean | undefined | Indicates whether the component should be rendered without styles. |
| pt | TreemapPassThrough | undefined | Used to pass attributes to DOM elements inside the component. |
| ptOptions | PassThroughOptions | undefined | Used to configure passthrough(pt) options of the component. |
| value | TreemapNode<T> \| TreemapNode<T>[] | - | Nodes of the hierarchy: the top nodes, or a single root node. The size of a leaf is its  `value` , the size of a node with children the sum of its children. |
| maxDepth | number | 2 | Number of levels displayed at once under the current node. Deeper levels are reached by drilling down. |
| colorMode | TreemapColorMode | 'group' | How the tiles are colored: by top group with the steps of the primary palette, or by value on a primary scale. A node with a  `color`  keeps it. |
| valueFormatter | (value: number, node: TreemapNode<T>) => string | - | Formats the sizes displayed and read, for example  `(value) => value + ' GB'` . Takes precedence over  `valueFormat` . |
| valueFormat | NumberFormatOptions | - | Options of the  `Intl.NumberFormat`  that formats the sizes in the locale of the application, for example  `{ style: 'currency', currency: 'EUR', notation: 'compact' }` . |
| showValue | boolean | true | Whether the tiles display their size under their label when they are tall enough. |
| showTooltip | boolean | true | Whether a tooltip with the path, the size and the share of the tile follows the pointer and the keyboard focus. |
| showBreadcrumb | boolean | true | Whether the breadcrumb of the current level is displayed above the tiles, when the data has more than one level. |
| drillable | boolean | true | Whether a click or Enter on a node with children displays that node at the top of the treemap. |
| selectionMode | "single" | - | Whether a node can be selected, by a click or Enter on a leaf and Space on any tile. |
| selection | TreemapNode<T> | - | The selected node, with two-way binding. |
| height | string \| number | - | Height of the tiles area: a number of pixels or any CSS length. Defaults to the  `treemap.height`  design token. |
| headerHeight | number | 24 | Height of the header of a group whose children are displayed, in pixels. |
| padding | number | 2 | Space between a group and its children, in pixels. |
| animate | boolean | true | Whether the tiles move to their new place when drilling down or up. The transition is disabled when the user prefers reduced motion. |
| tileAriaLabel | (context: TreemapTileTemplateContext<T>) => string | - | Accessible name of a tile. Defaults to its label, its formatted size and its share of its parent, for example "Photos, 120 GB, 40 % of Home". It must include the text displayed in the tile. |
| ariaLabel | string | - | Accessible name of the treemap. Defaults to the  `treemap`  text of  `labels` . |
| ariaLabelledBy | string | - | Id of the element that labels the treemap. |
| labels | Partial<TreemapLabels> | - | Texts of the component. They win over the  `treemap`  section of the translation; missing keys keep the translated or default text. |

### Emits

| Name | Parameters | Description |
|------|------------|-------------|
| nodeClick | event: TreemapNodeEvent<T | Callback to invoke when a tile is clicked or activated with Enter. |
| nodeSelect | event: TreemapNodeEvent<T | Callback to invoke when a node is selected. |
| drill | event: TreemapDrillEvent<T | Callback to invoke when the node displayed at the top changes, by a drill down, the breadcrumb or the keyboard. |

### Templates

| Name | Type | Description |
|------|------|-------------|
| tile | TemplateRef<TreemapTileTemplateContext<T>> | Custom content of a tile without displayed children. |
| tooltip | TemplateRef<TreemapTileTemplateContext<T>> | Custom content of the tooltip. |

### Methods

| Name | Parameters | Return Type | Description |
|------|------------|-------------|-------------|
| drillDown | node: TreemapNode<T> | void | Displays a node with children at the top of the treemap. |
| drillUp |  | void | Displays the parent of the current node at the top of the treemap. |
| resetView |  | void | Displays the whole hierarchy. |

## Pass Through Options

| Name | Type | Description |
|------|------|-------------|
| host | PassThroughOption<HTMLElement, I> | Used to pass attributes to the host's DOM element. |
| root | PassThroughOption<HTMLElement, I> | Used to pass attributes to the root's DOM element, the host. |
| breadcrumb | PassThroughOption<HTMLElement, I> | Used to pass attributes to the breadcrumb navigation. |
| breadcrumbList | PassThroughOption<HTMLOListElement, I> | Used to pass attributes to the list of the breadcrumb. |
| breadcrumbItem | PassThroughOption<HTMLLIElement, I> | Used to pass attributes to each item of the breadcrumb. |
| breadcrumbButton | PassThroughOption<HTMLButtonElement, I> | Used to pass attributes to the button of each ancestor in the breadcrumb. |
| breadcrumbCurrent | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the current level of the breadcrumb. |
| body | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the element that holds the tiles and the tooltip. |
| container | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the element with the tree role that holds the tiles. |
| tile | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to each tile, a tree item. |
| header | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the header of a group tile. |
| content | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the content of a leaf tile. |
| label | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the label of a tile. |
| value | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the value of a tile. |
| tooltip | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the tooltip. |
| empty | PassThroughOption<HTMLDivElement, I> | Used to pass attributes to the message displayed without data. |
| list | PassThroughOption<HTMLUListElement, I> | Used to pass attributes to the visually hidden list of the data. |
| liveRegion | PassThroughOption<HTMLSpanElement, I> | Used to pass attributes to the live region that announces the drill downs. |

## Theming

### CSS Classes

| Class | Description |
|-------|-------------|
| p-treemap | Class name of the root element |
| p-treemap-breadcrumb | Class name of the breadcrumb navigation |
| p-treemap-breadcrumb-list | Class name of the list of the breadcrumb |
| p-treemap-breadcrumb-item | Class name of an item of the breadcrumb |
| p-treemap-breadcrumb-button | Class name of the button of an ancestor in the breadcrumb |
| p-treemap-breadcrumb-current | Class name of the current level in the breadcrumb |
| p-treemap-body | Class name of the element that holds the tiles and the tooltip |
| p-treemap-container | Class name of the element with the tree role |
| p-treemap-tile | Class name of a tile |
| p-treemap-header | Class name of the header of a group |
| p-treemap-content | Class name of the content of a tile |
| p-treemap-label | Class name of the label of a tile |
| p-treemap-value | Class name of the value of a tile |
| p-treemap-tooltip | Class name of the tooltip |
| p-treemap-tooltip-label | Class name of the path in the default tooltip |
| p-treemap-empty | Class name of the message displayed without data |

### Design Tokens

| Token | CSS Variable | Description |
|-------|--------------|-------------|
| treemap.height | --p-treemap-height | Height of the tiles area, of root |
| treemap.gap | --p-treemap-gap | Gap between the breadcrumb and the tiles, of root |
| treemap.background | --p-treemap-background | Background of root, visible between the tiles |
| treemap.border.radius | --p-treemap-border-radius | Border radius of root |
| treemap.color | --p-treemap-color | Color of root |
| treemap.transition.duration | --p-treemap-transition-duration | Duration of the drill transitions, of root |
| treemap.breadcrumb.gap | --p-treemap-breadcrumb-gap | Gap between the items of breadcrumb |
| treemap.breadcrumb.font.size | --p-treemap-breadcrumb-font-size | Font size of breadcrumb |
| treemap.breadcrumb.color | --p-treemap-breadcrumb-color | Color of the ancestors in breadcrumb |
| treemap.breadcrumb.hover.color | --p-treemap-breadcrumb-hover-color | Hover color of the ancestors in breadcrumb |
| treemap.breadcrumb.current.color | --p-treemap-breadcrumb-current-color | Color of the current level in breadcrumb |
| treemap.breadcrumb.current.font.weight | --p-treemap-breadcrumb-current-font-weight | Font weight of the current level in breadcrumb |
| treemap.breadcrumb.separator.color | --p-treemap-breadcrumb-separator-color | Color of the separators of breadcrumb |
| treemap.breadcrumb.padding | --p-treemap-breadcrumb-padding | Padding of the buttons of breadcrumb |
| treemap.breadcrumb.border.radius | --p-treemap-breadcrumb-border-radius | Border radius of the buttons of breadcrumb |
| treemap.breadcrumb.focus.ring.width | --p-treemap-breadcrumb-focus-ring-width | Focus ring width |
| treemap.breadcrumb.focus.ring.style | --p-treemap-breadcrumb-focus-ring-style | Focus ring style |
| treemap.breadcrumb.focus.ring.color | --p-treemap-breadcrumb-focus-ring-color | Focus ring color |
| treemap.breadcrumb.focus.ring.offset | --p-treemap-breadcrumb-focus-ring-offset | Focus ring offset |
| treemap.breadcrumb.focus.ring.shadow | --p-treemap-breadcrumb-focus-ring-shadow | Focus ring shadow |
| treemap.tile.border.color | --p-treemap-tile-border-color | Border color of tile, that separates the tiles |
| treemap.tile.border.width | --p-treemap-tile-border-width | Border width of tile |
| treemap.tile.border.radius | --p-treemap-tile-border-radius | Border radius of tile |
| treemap.tile.padding | --p-treemap-tile-padding | Padding of tile |
| treemap.tile.font.size | --p-treemap-tile-font-size | Font size of the label of tile |
| treemap.tile.font.weight | --p-treemap-tile-font-weight | Font weight of the label of tile |
| treemap.tile.value.font.size | --p-treemap-tile-value-font-size | Font size of the value of tile |
| treemap.tile.value.font.weight | --p-treemap-tile-value-font-weight | Font weight of the value of tile |
| treemap.tile.color | --p-treemap-tile-color | Text color of tile on a light background |
| treemap.tile.inverted.color | --p-treemap-tile-inverted-color | Text color of tile on a dark background |
| treemap.tile.focus.width | --p-treemap-tile-focus-width | Width of each of the two rings of a focused tile |
| treemap.tile.selected.width | --p-treemap-tile-selected-width | Width of the ring of a selected tile |
| treemap.tile.shade.step | --p-treemap-tile-shade-step | How far each smaller leaf of a group moves away from its text color, as a percentage mixed in, up to three steps |
| treemap.tile.hover.filter | --p-treemap-tile-hover-filter | Filter of a hovered tile |
| treemap.header.padding | --p-treemap-header-padding | Padding of header |
| treemap.header.color | --p-treemap-header-color | Text color of the header of an open group |
| treemap.header.font.size | --p-treemap-header-font-size | Font size of header |
| treemap.header.font.weight | --p-treemap-header-font-weight | Font weight of header |
| treemap.tooltip.padding | --p-treemap-tooltip-padding | Padding of tooltip |
| treemap.tooltip.border.radius | --p-treemap-tooltip-border-radius | Border radius of tooltip |
| treemap.tooltip.shadow | --p-treemap-tooltip-shadow | Shadow of tooltip |
| treemap.tooltip.font.size | --p-treemap-tooltip-font-size | Font size of tooltip |
| treemap.tooltip.max.width | --p-treemap-tooltip-max-width | Max width of tooltip |
| treemap.tooltip.background | --p-treemap-tooltip-background | Background of tooltip |
| treemap.tooltip.color | --p-treemap-tooltip-color | Color of tooltip |
| treemap.empty.color | --p-treemap-empty-color | Color of empty |
| treemap.group.tint | --p-treemap-group-tint | Share of the group color in the background of an open group, mixed with the background of the treemap |
| treemap.neutral.background | --p-treemap-neutral-background | Background of the groups in value mode, of neutral |
| treemap.neutral.color | --p-treemap-neutral-color | Color of the groups in value mode, of neutral |
| treemap.palette.color1.background | --p-treemap-palette-color1-background | Background of the first color of palette |
| treemap.palette.color1.color | --p-treemap-palette-color1-color | Text color of the first color of palette |
| treemap.palette.color2.background | --p-treemap-palette-color2-background | Background of the second color of palette |
| treemap.palette.color2.color | --p-treemap-palette-color2-color | Text color of the second color of palette |
| treemap.palette.color3.background | --p-treemap-palette-color3-background | Background of the third color of palette |
| treemap.palette.color3.color | --p-treemap-palette-color3-color | Text color of the third color of palette |
| treemap.palette.color4.background | --p-treemap-palette-color4-background | Background of the fourth color of palette |
| treemap.palette.color4.color | --p-treemap-palette-color4-color | Text color of the fourth color of palette |
| treemap.palette.color5.background | --p-treemap-palette-color5-background | Background of the fifth color of palette |
| treemap.palette.color5.color | --p-treemap-palette-color5-color | Text color of the fifth color of palette |
| treemap.palette.color6.background | --p-treemap-palette-color6-background | Background of the sixth color of palette |
| treemap.palette.color6.color | --p-treemap-palette-color6-color | Text color of the sixth color of palette |
| treemap.scale.step1.background | --p-treemap-scale-step1-background | Background of the first step of scale |
| treemap.scale.step1.color | --p-treemap-scale-step1-color | Text color of the first step of scale |
| treemap.scale.step2.background | --p-treemap-scale-step2-background | Background of the second step of scale |
| treemap.scale.step2.color | --p-treemap-scale-step2-color | Text color of the second step of scale |
| treemap.scale.step3.background | --p-treemap-scale-step3-background | Background of the third step of scale |
| treemap.scale.step3.color | --p-treemap-scale-step3-color | Text color of the third step of scale |
| treemap.scale.step4.background | --p-treemap-scale-step4-background | Background of the fourth step of scale |
| treemap.scale.step4.color | --p-treemap-scale-step4-color | Text color of the fourth step of scale |
| treemap.scale.step5.background | --p-treemap-scale-step5-background | Background of the fifth step of scale |
| treemap.scale.step5.color | --p-treemap-scale-step5-color | Text color of the fifth step of scale |
| treemap.scale.step6.background | --p-treemap-scale-step6-background | Background of the sixth step of scale |
| treemap.scale.step6.color | --p-treemap-scale-step6-color | Text color of the sixth step of scale |
| treemap.scale.step7.background | --p-treemap-scale-step7-background | Background of the seventh step of scale |
| treemap.scale.step7.color | --p-treemap-scale-step7-color | Text color of the seventh step of scale |

