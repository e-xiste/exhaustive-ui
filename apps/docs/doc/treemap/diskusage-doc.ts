import { Component, signal } from '@angular/core';
import { TreemapModule, TreemapNode, TreemapNodeEvent } from '@exhaustive-ui/core/treemap';
import { AppCode } from '@/components/doc/app.code';
import { AppDocSectionText } from '@/components/doc/app.docsectiontext';

@Component({
    selector: 'diskusage-doc',
    standalone: true,
    imports: [TreemapModule, AppCode, AppDocSectionText],
    template: `
        <app-docsectiontext>
            <p>
                A disk usage explorer. <i>valueFormat</i> takes the options of <i>Intl.NumberFormat</i>, here gigabytes in the locale of the application, and <i>valueFormatter</i> a function for any other format. <i>maxDepth</i> sets the number of
                levels displayed at once, 3 here. With <i>selectionMode</i> set to single, a click on a file or Space on any tile selects it: <i>selection</i> is bound in two ways and <i>nodeSelect</i> gives the node. Tiles are sorted from the
                largest, in the top left corner.
            </p>
        </app-docsectiontext>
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
        <app-code></app-code>
    `
})
export class DiskUsageDoc {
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
