import { AppDoc } from '@/components/doc/app.doc';
import { AccessibilityDoc } from '@/doc/exhaustive-icons/accessibility-doc';
import { ComponentsDoc } from '@/doc/exhaustive-icons/components-doc';
import { CssDoc } from '@/doc/exhaustive-icons/css-doc';
import { GalleryDoc } from '@/doc/exhaustive-icons/gallery-doc';
import { InstallationDoc } from '@/doc/exhaustive-icons/installation-doc';
import { MigrationDoc } from '@/doc/exhaustive-icons/migration-doc';
import { NamesDoc } from '@/doc/exhaustive-icons/names-doc';
import { PerformanceDoc } from '@/doc/exhaustive-icons/performance-doc';
import { SolidDoc } from '@/doc/exhaustive-icons/solid-doc';
import { SpinDoc } from '@/doc/exhaustive-icons/spin-doc';
import { StylesDoc } from '@/doc/exhaustive-icons/styles-doc';
import { TailwindDoc } from '@/doc/exhaustive-icons/tailwind-doc';
import { UsageDoc } from '@/doc/exhaustive-icons/usage-doc';
import { WeightDoc } from '@/doc/exhaustive-icons/weight-doc';
import { WhyDoc } from '@/doc/exhaustive-icons/why-doc';
import { Component } from '@angular/core';
import { IconsSpaceTabs } from './icons-space-tabs';

@Component({
    standalone: true,
    imports: [AppDoc, IconsSpaceTabs],
    template: `
        <app-icons-space-tabs />
        <app-doc
            docTitle="Exhaustive Icons, SVG icons for Angular - ExhaustiveUI"
            header="Exhaustive Icons"
            description="SVG icons in Round and Sharp styles, drawn inline by p-icon: no font, no extra request, no layout shift, and only the icons an app imports in its bundle."
            [docs]="docs"
            docType="page"
        ></app-doc>
    `
})
export class ExhaustiveIconsDemo {
    docs = [
        {
            id: 'why',
            label: 'Why',
            component: WhyDoc
        },
        {
            id: 'installation',
            label: 'Installation',
            component: InstallationDoc
        },
        {
            id: 'usage',
            label: 'Usage',
            component: UsageDoc
        },
        {
            id: 'components',
            label: 'Components',
            component: ComponentsDoc
        },
        {
            id: 'solid',
            label: 'Solid',
            component: SolidDoc
        },
        {
            id: 'weight',
            label: 'Weight',
            component: WeightDoc
        },
        {
            id: 'tailwind',
            label: 'Tailwind',
            component: TailwindDoc
        },
        {
            id: 'css',
            label: 'CSS Variables',
            component: CssDoc
        },
        {
            id: 'names',
            label: 'Names',
            component: NamesDoc
        },
        {
            id: 'spin',
            label: 'Spin',
            component: SpinDoc
        },
        {
            id: 'styles',
            label: 'Round and Sharp',
            component: StylesDoc
        },
        {
            id: 'accessibility',
            label: 'Accessibility',
            component: AccessibilityDoc
        },
        {
            id: 'migration',
            label: 'Migrating from the icon font',
            component: MigrationDoc
        },
        {
            id: 'gallery',
            label: 'Gallery',
            component: GalleryDoc
        },
        {
            id: 'performance',
            label: 'Performance',
            component: PerformanceDoc
        }
    ];
}
