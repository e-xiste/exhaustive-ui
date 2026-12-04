import { Component } from '@angular/core';
import { AppDoc } from '@/components/doc/app.doc';
import { ContributingDoc } from '@/doc/stability/contributing-doc';
import { DeveloperPreviewDoc } from '@/doc/stability/developerpreview-doc';
import { ExperimentalDoc } from '@/doc/stability/experimental-doc';
import { OverviewDoc } from '@/doc/stability/overview-doc';
import { StableDoc } from '@/doc/stability/stable-doc';
import { WhereToFindDoc } from '@/doc/stability/wheretofind-doc';

@Component({
    standalone: true,
    imports: [AppDoc],
    template: ` <app-doc docTitle="API Stability - ExhaustiveUI" header="API Stability" description="What each stability level of the ExhaustiveUI API means and what can change in a minor release." [docs]="docs"></app-doc> `
})
export class StabilityDemo {
    docs = [
        { id: 'overview', label: 'Overview', component: OverviewDoc },
        { id: 'stable', label: 'Stable', component: StableDoc },
        { id: 'developer-preview', label: 'Developer Preview', component: DeveloperPreviewDoc },
        { id: 'experimental', label: 'Experimental', component: ExperimentalDoc },
        { id: 'where-to-find', label: 'Where to Find the Level', component: WhereToFindDoc },
        { id: 'contributing', label: 'For Contributors', component: ContributingDoc }
    ];
}
