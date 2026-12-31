import { AccessibilityDoc } from '@/doc/docklayout/accessibility-doc';
import { BasicDoc } from '@/doc/docklayout/basic-doc';
import { ChooseDoc } from '@/doc/docklayout/choose-doc';
import { FloatingDoc } from '@/doc/docklayout/floating-doc';
import { ImportDoc } from '@/doc/docklayout/import-doc';
import { LockedDoc } from '@/doc/docklayout/locked-doc';
import { MinimizedDoc } from '@/doc/docklayout/minimized-doc';
import { OnDemandDoc } from '@/doc/docklayout/ondemand-doc';
import { PresetsDoc } from '@/doc/docklayout/presets-doc';
import { ResponsiveDoc } from '@/doc/docklayout/responsive-doc';
import { RtlDoc } from '@/doc/docklayout/rtl-doc';
import { SaveDoc } from '@/doc/docklayout/save-doc';
import { ThemingDoc } from '@/doc/docklayout/theming-doc';
import { UnsavedDoc } from '@/doc/docklayout/unsaved-doc';
import { WorkspaceDoc } from '@/doc/docklayout/workspace-doc';
import { PTComponent } from '@/doc/docklayout/pt/PTComponent';
import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';

@Component({
    template: `<app-doc
        docTitle="Angular Dock Layout Component - ExhaustiveUI"
        header="DockLayout"
        description="DockLayout is a workspace whose panels the user arranges: tabs, splits, floating windows, minimized and maximized panels, with the pointer, by touch or with the keyboard. The content of a panel is kept when it moves, and the layout is plain JSON to save and restore."
        [docs]="docs"
        [apiDocs]="['DockLayout']"
        [ptDocs]="ptComponent"
        themeDocs="docklayout"
    ></app-doc>`,
    standalone: true,
    imports: [AppDoc]
})
export class DockLayoutDemo {
    ptComponent = PTComponent;
    docs = [
        { id: 'import', label: 'Import', component: ImportDoc },
        { id: 'basic', label: 'Basic', component: BasicDoc },
        { id: 'workspace', label: 'Code Workspace', component: WorkspaceDoc },
        { id: 'ondemand', label: 'Panels on Demand', component: OnDemandDoc },
        { id: 'unsaved', label: 'Unsaved Changes and Closing', component: UnsavedDoc },
        { id: 'save', label: 'Save and Restore', component: SaveDoc },
        { id: 'presets', label: 'Preset Layouts', component: PresetsDoc },
        { id: 'locked', label: 'Locked', component: LockedDoc },
        { id: 'floating', label: 'Floating Windows', component: FloatingDoc },
        { id: 'minimized', label: 'Minimize and Maximize', component: MinimizedDoc },
        { id: 'responsive', label: 'Small Screens', component: ResponsiveDoc },
        { id: 'rtl', label: 'Right to Left', component: RtlDoc },
        { id: 'choose', label: 'Which One to Choose', component: ChooseDoc },
        { id: 'theming', label: 'Theming and Templates', component: ThemingDoc },
        { id: 'accessibility', label: 'Accessibility', component: AccessibilityDoc }
    ];
}
