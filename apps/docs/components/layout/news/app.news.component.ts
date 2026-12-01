import News from '@/assets/data/news.json';
import { AppConfigService } from '@/service/appconfigservice';
import { CommonModule } from '@angular/common';
import { afterNextRender, ChangeDetectionStrategy, ChangeDetectorRef, Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SvgIcon } from '@exhaustive-ui/core/icon';
import { times } from '@exhaustive-ui/icons/round';

@Component({
    selector: 'app-news',
    standalone: true,
    templateUrl: './app.news.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule, RouterModule, SvgIcon]
})
export class AppNewsComponent {
    times = times;
    storageKey: string = 'exhaustive-ui';

    announcement: any;

    constructor(
        private configService: AppConfigService,
        private cd: ChangeDetectorRef
    ) {
        afterNextRender(() => {
            const itemString = localStorage.getItem(this.storageKey);

            if (itemString) {
                const item = JSON.parse(itemString);

                if (!item.hiddenNews || item.hiddenNews !== (News as any).id) {
                    this.configService.newsActive.set(true);
                    this.announcement = News;
                } else {
                    this.configService.newsActive.set(false);
                }
            } else {
                this.configService.newsActive.set(true);
                this.announcement = News;
            }
            this.cd.markForCheck();
        });
    }

    get isNewsActive(): boolean {
        return this.configService.newsActive();
    }

    hideNews() {
        this.configService.hideNews();
        const item = {
            hiddenNews: this.announcement.id
        };

        localStorage.setItem(this.storageKey, JSON.stringify(item));
    }
}
