import { AppMenuComponent } from '@/components/layout/menu/app.menu.component';
import { AppTopBarComponent } from '@/components/layout/topbar/app.topbar.component';
import { AppConfigService } from '@/service/appconfigservice';
import { CommonModule } from '@angular/common';
import { Component, computed, OnInit } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { DomHandler } from '@exhaustive-ui/core/dom';
import { ButtonModule } from '@exhaustive-ui/core/button';
import { Subscription } from 'rxjs';
import { AiSectionComponent } from './aisection.component';
import { FeaturedSectionComponent } from './featuredsection.component';
import { FeaturesSectionComponent } from './featuressection.component';
import { FooterSectionComponent } from './footersection.component';
import { HeroSectionComponent } from './herosection.component';
import { IconsSectionComponent } from './iconssection.component';
import { MigrateSectionComponent } from './migratesection.component';
import { ShowcaseSection } from './showcase.component';

@Component({
    selector: 'landing',
    standalone: true,
    templateUrl: './landing.component.html',
    imports: [
        CommonModule,
        AppTopBarComponent,
        AppMenuComponent,
        ButtonModule,
        HeroSectionComponent,
        ShowcaseSection,
        FeaturedSectionComponent,
        AiSectionComponent,
        FeaturesSectionComponent,
        IconsSectionComponent,
        MigrateSectionComponent,
        FooterSectionComponent
    ]
})
export class LandingComponent implements OnInit {
    subscription!: Subscription;

    isNewsActive = computed(() => this.configService.newsActive());

    isDarkMode = computed(() => this.configService.appState().darkTheme);

    isMenuActive = computed(() => this.configService.appState().menuActive);

    landingClass = computed(() => {
        return {
            'layout-dark': this.isDarkMode(),
            'layout-light': !this.isDarkMode(),
            'layout-news-active': this.isNewsActive()
        };
    });

    constructor(
        private configService: AppConfigService,
        private metaService: Meta,
        private titleService: Title
    ) {}

    hideMenu() {
        this.configService.hideMenu();
        DomHandler.unblockBodyScroll('blocked-scroll');
    }

    ngOnInit() {
        this.titleService.setTitle('ExhaustiveUI - Angular UI Component Library');
        this.metaService.updateTag({
            name: 'description',
            content: 'Exhaustive UI: accessible Angular components and directives, built on Signals, MIT licensed for good and maintained in the open.'
        });
    }
}
